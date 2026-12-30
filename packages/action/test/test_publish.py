import hashlib
import io
import json
import sys
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from publish import MARKER, decode_summary, publish


def archive(data, name="summary.json"):
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as bundle:
        bundle.writestr(name, json.dumps(data))
    return buffer.getvalue()


class PublisherTest(unittest.TestCase):
    def setUp(self):
        self.repository = "example/ripple"
        self.sha = "a" * 40
        self.base = "c" * 40
        self.summary = {"version":1, "pr":2, "head":self.sha,
                        "base":self.base, "bodyDigest":hashlib.sha256(b"intent").hexdigest(),
                        "verdict":"review", "routes":4, "checked":4, "possible":1, "intended":0}
        self.repo = {"id":17}
        self.event = {"repository":self.repo, "workflow_run":{"id":41, "run_attempt":1}}
        self.run = {"id":41, "event":"pull_request", "workflow_id":5, "status":"completed", "conclusion":"success",
                    "repository":self.repo, "head_repository":self.repo, "run_attempt":1,
                    "head_sha":self.sha, "head_branch":"feature", "run_number":10, "pull_requests":[{"number":2}]}
        self.pr = {"number":2, "state":"open", "body":"intent", "base":{"repo":self.repo, "sha":self.base, "ref":"main"},
                   "head":{"repo":self.repo, "sha":self.sha, "ref":"feature"}}
        self.artifacts = [{"name":"ripple-" + kind + "-1", "id":i, "expired":False, "size_in_bytes":256}
                          for i, kind in [(101,"report"), (102,"summary")]]
        self.comments = []
        self.writes = []
        self.newer = []

    def api(self, _api, path, method="GET", data=None):
        if method != "GET":
            self.writes.append((path, method, data["body"]))
            return
        return {
            "/actions/workflows/ripple.yml":{"id":5},
            "/actions/runs/41":self.run,
            "/pulls/2":self.pr,
            "/branches/main":{"commit":{"sha":self.base}},
            "/actions/runs/41/artifacts?per_page=100":{"artifacts":self.artifacts},
            f"/actions/workflows/ripple.yml/runs?event=pull_request&head_sha={self.sha}&per_page=100":
                {"total_count":1 + len(self.newer), "workflow_runs":[self.run, *self.newer]},
            "/issues/2/comments?per_page=100&page=1":self.comments,
        }[path]

    def publish(self):
        publish(self.event, "https://example.test", self.repository, self.api,
                lambda _, artifact: archive(self.summary) if artifact == 102 else self.fail("Wrong artifact"))

    def test_no_affected_screens_explains_that_no_checks_ran(self):
        self.summary.update(verdict="clear", routes=0, checked=0, possible=0)
        self.publish()
        body = self.writes[-1][2]
        self.assertIn("No affected screens", body)
        self.assertIn("No screen checks ran", body)
        self.assertIn("Routes checked: **0/0**", body)
        self.assertNotIn("No side effects found", body)

    def test_incomplete_or_unchecked_screens_keep_incomplete_verdict(self):
        for routes in (0, 4):
            with self.subTest(routes=routes):
                self.summary.update(verdict="incomplete", routes=routes, checked=0, possible=0)
                self.publish()
                body = self.writes[-1][2]
                self.assertIn("Check incomplete", body)
                self.assertNotIn("No affected screens", body)

    def test_zero_routes_with_findings_is_invalid(self):
        self.summary.update(verdict="clear", routes=0, checked=0, possible=0, intended=1)
        with self.assertRaises(RuntimeError):
            self.publish()
        self.assertIn("Check incomplete", self.writes[-1][2])

    def test_creates_then_updates_only_the_bot_comment_with_both_links(self):
        self.comments = [{"id":8,"body":MARKER+"\nSomeone else's text","user":{"login":"other"}}]
        self.publish()
        path, method, body = self.writes[-1]
        self.assertEqual((path, method), ("/issues/2/comments", "POST"))
        self.assertIn("Snapshot from run 41, attempt 1", body)
        self.assertIn("/actions/runs/41)", body)
        self.assertIn("/actions/runs/41/artifacts/101)", body)
        self.comments += [{"id":9,"body":body,"user":{"login":"github-actions[bot]"}}]
        self.publish()
        self.assertEqual(len(self.writes), 1)
        self.summary["verdict"] = "incomplete"
        self.summary["checked"] = 3
        self.publish()
        path, method, body = self.writes[-1]
        self.assertEqual((path, method), ("/issues/comments/9", "PATCH"))
        self.assertIn("Check incomplete", body)

    def test_passes_only_verified_evidence_to_hosting_and_links_after_deploy(self):
        self.repository = "Sugavanesh12/ripple"
        self.summary["base"] = self.pr["base"]["sha"] = "c" * 40
        collected = []
        download = lambda _, artifact: archive(self.summary)
        publish(self.event, "https://example.test", self.repository, self.api, download,
                collect=lambda *args: collected.append(args))
        self.assertEqual(collected, [(2, 41, self.sha, self.artifacts[0], {
            "head": self.sha, "base": "c" * 40, "attempt": 1, "bodyDigest": self.summary["bodyDigest"]
        })])
        self.assertEqual(self.writes, [])
        self.pr["base"]["sha"] = "d" * 40
        publish(self.event, "https://example.test", self.repository, self.api, download,
                collect=lambda *args: self.fail("Outdated base was published"))
        self.pr["base"]["sha"] = self.summary["base"]
        publish(self.event, "https://example.test", self.repository, self.api, download, hosted_pr="3")
        self.assertNotIn("See full evidence", self.writes[-1][2])
        publish(self.event, "https://example.test", self.repository, self.api, download, hosted_pr="2")
        self.assertIn("See full evidence](https://sugavanesh12.github.io/ripple/?report=reports/pr-2/report.json)",
                      self.writes[-1][2])

    def test_skips_verdict_if_base_moves_before_comment_write(self):
        self.summary["base"] = self.pr["base"]["sha"] = "c" * 40

        def api(*args):
            if args[1].startswith("/issues/2/comments?"):
                self.pr = {**self.pr, "base": {**self.pr["base"], "sha": "d" * 40}}
            return self.api(*args)

        publish(self.event, "https://example.test", self.repository, api,
                lambda _, artifact: archive(self.summary), hosted_pr="2")
        self.assertEqual(self.writes, [])

    def test_skips_if_retry_starts_during_comment_lookup(self):
        def api(*args):
            if args[1].startswith("/issues/2/comments?"):
                self.run = {**self.run, "run_attempt":2, "status":"in_progress", "conclusion":None}
            return self.api(*args)

        publish(self.event, "https://example.test", self.repository, api,
                lambda _, artifact: archive(self.summary))
        self.assertEqual(self.writes, [])

    def test_skips_if_new_run_starts_during_comment_lookup(self):
        self.comments = [{"id":9, "body":MARKER+"\nOld verdict", "user":{"login":"github-actions[bot]"}}]

        def api(*args):
            if args[1].startswith("/issues/2/comments?"):
                self.newer = [{**self.run, "id":42, "run_number":11, "status":"queued", "conclusion":None,
                               "pull_requests":[]}]
            return self.api(*args)

        publish(self.event, "https://example.test", self.repository, api,
                lambda _, artifact: archive(self.summary))
        self.assertEqual(self.writes, [])

    def test_stale_pr_metadata_cannot_authorize_new_evidence_or_comment(self):
        self.base = "d" * 40
        self.publish()
        self.assertEqual(self.writes, [])
        publish(self.event, "https://example.test", self.repository, self.api,
                lambda _, artifact: archive(self.summary),
                collect=lambda *args: self.fail("Stale evidence reached Pages"))

    def test_final_lookup_drift(self):
        for change in ("base", "attempt", "new run"):
            with self.subTest(change=change):
                self.setUp()
                looked_up_comments = False

                def api(*args):
                    nonlocal looked_up_comments
                    if args[1].startswith("/issues/2/comments?"):
                        looked_up_comments = True
                    response = self.api(*args)
                    if looked_up_comments and "/runs?event=" in args[1]:
                        looked_up_comments = False
                        if change == "base":
                            self.pr = {**self.pr, "base":{**self.pr["base"], "sha":"d" * 40}}
                        elif change == "attempt":
                            self.run = {**self.run, "run_attempt":2}
                        else:
                            self.newer = [{**self.run, "id":42, "run_number":11}]
                    return response

                publish(self.event, "https://example.test", self.repository, api,
                        lambda _, artifact: archive(self.summary))
                self.assertEqual(self.writes, [])

    def test_does_not_post_verdict_without_base_proof(self):
        del self.summary["base"]
        self.publish()
        self.assertEqual(self.writes, [])

    def test_skips_fork_stale_head_and_edited_description(self):
        self.run["head_repository"] = {"id":18}
        self.publish()
        self.run["head_repository"] = self.repo
        self.pr["head"]["sha"] = "b" * 40
        self.publish()
        self.pr["head"]["sha"] = self.sha
        self.pr["body"] = "edited after this run"
        self.publish()
        self.assertEqual(self.writes, [])

    def test_skips_older_run_on_same_head_and_canceled_run(self):
        self.newer = [{**self.run, "id":42, "run_number":11}]
        self.publish()
        self.newer.clear()
        self.run["conclusion"] = "cancelled"
        self.publish()
        self.assertEqual(self.writes, [])

    def test_tool_failure_with_no_artifacts_publishes_incomplete(self):
        self.artifacts.clear()
        self.run["conclusion"] = "failure"
        self.publish()
        self.assertIn("Check incomplete", self.writes[-1][2])
        self.assertIn("Report artifact unavailable", self.writes[-1][2])

    def test_malformed_summary_cannot_supply_comment_text(self):
        self.summary["verdict"] = "<script>unsafe</script>"
        with self.assertRaises(RuntimeError):
            self.publish()
        body = self.writes[-1][2]
        self.assertIn("Check incomplete", body)
        self.assertNotIn("unsafe", body)
        self.assertIn("/actions/runs/41/artifacts/101)", body)

    def test_rejects_zip_paths_markup_and_forged_totals(self):
        for payload in [
            archive(self.summary, "../summary.json"),
            archive({**self.summary, "verdict":"<script>"}),
            archive({**self.summary, "possible":True}),
            archive({**self.summary, "checked":5}),
            archive({**self.summary, "extra":"@someone"}),
            b"x" * 65537,
        ]:
            with self.subTest(length=len(payload)), self.assertRaises(ValueError):
                decode_summary(payload)


if __name__ == "__main__":
    unittest.main()
