import hashlib
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
import urllib.error
from unittest.mock import Mock, call, patch
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from pages_evidence import DEMO_REPOSITORY, KEEP, LIMIT, MANIFEST, report_files, retain, stage
from publish import render

ROOT = Path(__file__).resolve().parents[3]
FIXTURE = ROOT / "apps/report-ui/public/replay"


def fixture_zip(extra=None):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w", zipfile.ZIP_DEFLATED) as archive:
        for file in FIXTURE.rglob("*"):
            if file.is_file():
                archive.write(file, "run-Sample/" + file.relative_to(FIXTURE).as_posix())
        if extra:
            archive.writestr(extra, "<script>example</script>")
    return stream.getvalue()


class EvidenceTest(unittest.TestCase):
    def test_real_demo_artifact_only_yields_referenced_json_and_png(self):
        head = json.loads((FIXTURE / "report.json").read_bytes())["trace"]["head"]
        files = report_files(fixture_zip(), head)
        self.assertEqual(len(files), 21)
        self.assertEqual(files["report.json"], (FIXTURE / "report.json").read_bytes())
        for extra in ("run-Sample/site.html", "run-Sample/../index.html", "run-Sample/assets/extra.png"):
            with self.subTest(extra=extra), self.assertRaises(ValueError):
                report_files(fixture_zip(extra), head)
        with self.assertRaisesRegex(ValueError, "does not match"):
            report_files(fixture_zip(), "a" * 40)

    def test_latest_twenty_are_retained_replaced_and_copied_on_main_push(self):
        data = b"existing report"
        old = [{"pr": n, "run": n, "files": {"report.json": hashlib.sha256(data).hexdigest()}}
               for n in range(20, 0, -1)]
        served = {MANIFEST: json.dumps(old).encode(),
                  **{f"reports/pr-{n}/report.json": data for n in range(1, 21)}}

        def fetch(path, limit):
            self.assertLessEqual(len(served[path]), limit)
            return served[path]

        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory) / "first"
            self.assertEqual(retain(site, (21, 21, {"report.json": b"new"}), fetch), 21)
            index = json.loads((site / MANIFEST).read_bytes())
            self.assertEqual([row["pr"] for row in index], list(range(21, 1, -1)))
            self.assertFalse((site / "reports/pr-1").exists())
            self.assertEqual((site / "reports/pr-21/report.json").read_bytes(), b"new")
            served.update({p.relative_to(site).as_posix(): p.read_bytes()
                           for p in site.rglob("*") if p.is_file()})
            second = Path(directory) / "later"
            retain(second, None, fetch)
            self.assertEqual((second / MANIFEST).read_bytes(), (site / MANIFEST).read_bytes())
            self.assertIsNone(retain(Path(directory) / "stale", (21, 18, {"report.json": b"stale"}), fetch))
            self.assertEqual(retain(Path(directory) / "updated", (10, 22, {"report.json": b"updated"}), fetch), 10)

    def test_new_attempt_keeps_freshness_proof_and_cannot_be_replaced_by_old_attempt(self):
        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory)
            def missing(path, limit):
                raise urllib.error.HTTPError(path, 404, "missing", {}, None)
            proof = {"head": "a" * 40, "base": "c" * 40, "attempt": 2, "bodyDigest": "b" * 64}
            retain(site, (7, 12, {"report.json": b"new"}), missing, proof=proof)
            entry = json.loads((site / MANIFEST).read_bytes())[0]
            self.assertEqual({key: entry[key] for key in proof}, proof)
            def fetch(path, limit):
                return (site / path).read_bytes()
            copied = site / "next"
            self.assertIsNone(retain(copied, (7, 12, {"report.json": b"old"}),
                                     fetch, proof={**proof, "attempt": 1}))
            self.assertEqual((copied / "reports/pr-7/report.json").read_bytes(), b"new")
            self.assertEqual((copied / MANIFEST).read_bytes(), (site / MANIFEST).read_bytes())

    def test_index_bootstrap_and_checksum_failure(self):
        def missing(path, limit):
            raise urllib.error.HTTPError(path, 404, "missing", {}, None)

        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory)
            self.assertIsNone(stage(site, {}, "unused", "another/project", fetch=missing))
            self.assertFalse((site / MANIFEST).exists())
            self.assertEqual(retain(site, (7, 12, {"report.json": b"a"}), missing), 7)
            fetch = Mock(side_effect=[(site / MANIFEST).read_bytes(), b"different"])
            with self.assertRaisesRegex(ValueError, "checksum"):
                retain(site / "new", None, fetch)

    @patch("time.sleep")
    def test_transient_503_retries_only_failed_file_and_preserves_both_reports(self, sleep):
        old = {"report.json": b"old report", "assets/image.png": b"old image"}
        entry = {"pr": 16, "run": 100, "files": {
            name: hashlib.sha256(data).hexdigest() for name, data in old.items()}}
        manifest = json.dumps([entry]).encode()
        error = urllib.error.HTTPError("image", 503, "unavailable", {}, None)
        fetch = Mock(side_effect=[manifest, old["report.json"], error, old["assets/image.png"]])
        candidate = (18, 101, {"report.json": b"new report"})
        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory)
            self.assertEqual(retain(site, candidate, fetch), 18)
            index = json.loads((site / MANIFEST).read_bytes())
            self.assertEqual([row["pr"] for row in index], [18, 16])
            self.assertEqual(index[1], entry)
            self.assertEqual((site / "reports/pr-18/report.json").read_bytes(), b"new report")
            for name, data in old.items():
                self.assertEqual((site / "reports/pr-16" / name).read_bytes(), data)
        image = call("reports/pr-16/assets/image.png", LIMIT - len(old["report.json"]))
        self.assertEqual(fetch.call_args_list, [
            call(MANIFEST, 512 * 1024), call("reports/pr-16/report.json", LIMIT), image, image])
        sleep.assert_called_once_with(1)

    @patch("time.sleep")
    def test_index_recovers_after_two_transient_failures(self, sleep):
        unavailable = urllib.error.HTTPError(MANIFEST, 503, "unavailable", {}, None)
        fetch = Mock(side_effect=[unavailable, unavailable, b"[]"])
        with tempfile.TemporaryDirectory() as directory:
            stage(Path(directory), {}, "unused", DEMO_REPOSITORY, fetch=fetch)
            self.assertEqual((Path(directory) / MANIFEST).read_bytes(), b"[]")
        self.assertEqual(fetch.call_args_list, [call(MANIFEST, 512 * 1024)] * 3)
        self.assertEqual(sleep.call_args_list, [call(1), call(2)])

    @patch("time.sleep")
    def test_exhaustion_or_missing_index_after_503_cannot_replace_history(self, sleep):
        for codes in ((503, 503, 503), (503, 404), (503, "timeout", 404), (403,), (302,)):
            with self.subTest(codes=codes), tempfile.TemporaryDirectory() as directory:
                sleep.reset_mock()
                errors = [TimeoutError() if c == "timeout" else
                          urllib.error.HTTPError(MANIFEST, c, "error", {}, None) for c in codes]
                fetch = Mock(side_effect=errors)
                site = Path(directory)
                with self.assertRaises(urllib.error.HTTPError) as failure:
                    retain(site, (18, 101, {"report.json": b"new"}), fetch)
                self.assertEqual(failure.exception.code, codes[-1])
                self.assertEqual(fetch.call_count, len(codes))
                self.assertEqual(sleep.call_count, len(codes) - 1)
                self.assertFalse((site / MANIFEST).exists())

    @patch("time.sleep")
    def test_retained_file_still_requires_checksum_after_retry(self, sleep):
        entry = {"pr": 16, "run": 100, "files": {"report.json": hashlib.sha256(b"old").hexdigest()}}
        error = urllib.error.HTTPError("report", 503, "unavailable", {}, None)
        fetch = Mock(side_effect=[json.dumps([entry]).encode(), error, b"wrong"])
        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory)
            with self.assertRaisesRegex(ValueError, "checksum"):
                retain(site, None, fetch)
            self.assertEqual(fetch.call_count, 3)
            self.assertFalse((site / MANIFEST).exists())
        sleep.assert_called_once_with(1)

    @patch("time.sleep")
    def test_pages_read_and_connect_timeouts_have_the_same_retry_limit(self, sleep):
        wrapped = urllib.error.URLError(TimeoutError("connect timed out"))
        fetch = Mock(side_effect=[TimeoutError("read timed out"), wrapped, b"[]"])
        with tempfile.TemporaryDirectory() as directory:
            retain(Path(directory), None, fetch)
            self.assertEqual(fetch.call_count, 3)
            self.assertEqual(sleep.call_args_list, [call(1), call(2)])
        for error, count in ((TimeoutError(), 3), (urllib.error.URLError("not a timeout"), 1)):
            with self.subTest(error=error), tempfile.TemporaryDirectory() as directory:
                fetch = Mock(side_effect=error)
                with self.assertRaises(type(error)):
                    retain(Path(directory), None, fetch)
                self.assertEqual(fetch.call_count, count)
                self.assertFalse((Path(directory) / MANIFEST).exists())

    @patch("pages_evidence.LIMIT", 4)
    @patch("time.sleep")
    @patch("urllib.request.build_opener")
    def test_retry_cannot_exceed_remaining_report_size(self, opener, sleep):
        files = {"report.json": b"abc", "assets/image.png": b"xy"}
        entry = {"pr": 16, "run": 100, "files": {
            name: hashlib.sha256(data).hexdigest() for name, data in files.items()}}
        request = opener.return_value.open
        request.side_effect = [
            io.BytesIO(json.dumps([entry]).encode()), io.BytesIO(files["report.json"]),
            urllib.error.HTTPError("image", 503, "unavailable", {}, None),
            io.BytesIO(files["assets/image.png"])]
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaisesRegex(ValueError, "Deployed file exceeds"):
                retain(Path(directory), None)
            self.assertFalse((Path(directory) / MANIFEST).exists())
        self.assertEqual(request.call_count, 4)
        sleep.assert_called_once_with(1)

    def test_comment_has_stable_link_for_deployed_demo_only(self):
        link = "https://sugavanesh12.github.io/ripple/?report=reports/pr-7/report.json"
        self.assertIn(f"[See full evidence]({link})", render(None, DEMO_REPOSITORY, 41, 101, 7))
        self.assertNotIn("See full evidence", render(None, DEMO_REPOSITORY, 41, 101))
        self.assertNotIn("See full evidence", render(None, "another/project", 41, 101, 7))


if __name__ == "__main__":
    unittest.main()
