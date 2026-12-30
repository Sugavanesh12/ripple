"""Publish fixed-format Ripple summaries from a completed read-only workflow."""

import hashlib
import io
import json
import os
import re
import urllib.error
import urllib.request
from urllib.parse import quote
import zipfile

WORKFLOW = "ripple.yml"
MARKER = "<!-- ripple-report:v1 -->"
ARTIFACT_LIMIT = 64 * 1024
VERDICTS = {
    "clear": "No side effects found",
    "review": "Review possible side effects",
    "incomplete": "Check incomplete",
}


def integer(value, minimum=1, maximum=2**53 - 1):
    return type(value) is int and minimum <= value <= maximum


def decode_summary(archive):
    if len(archive) > ARTIFACT_LIMIT:
        raise ValueError("Oversized summary archive")
    with zipfile.ZipFile(io.BytesIO(archive)) as bundle:
        entries = bundle.infolist()
        if len(entries) != 1 or entries[0].filename != "summary.json":
            raise ValueError("Unexpected summary archive entries")
        if entries[0].file_size > ARTIFACT_LIMIT:
            raise ValueError("Oversized summary document")
        with bundle.open(entries[0]) as stream:
            data = json.loads(stream.read(ARTIFACT_LIMIT + 1))
    keys = {"version", "pr", "head", "bodyDigest", "verdict", "routes", "checked", "possible", "intended"}
    if (type(data) is not dict or data.keys() not in (keys, keys | {"base"}) or not integer(data["version"], 1, 1)
            or not integer(data["pr"]) or not isinstance(data["head"], str)
            or not re.fullmatch("[0-9a-f]{40}", data["head"])
            or ("base" in data and (not isinstance(data["base"], str)
                                    or not re.fullmatch("[0-9a-f]{40}", data["base"])))
            or not isinstance(data["bodyDigest"], str) or not re.fullmatch("[0-9a-f]{64}", data["bodyDigest"])
            or not isinstance(data["verdict"], str) or data["verdict"] not in VERDICTS
            or not all(integer(data[key], 0, 100000) for key in ("routes", "checked", "possible", "intended"))
            or data["checked"] > data["routes"]
            or (data["routes"] == 0 and (data["possible"] or data["intended"]))
            or (data["verdict"] != "incomplete" and data["checked"] != data["routes"])
            or (data["verdict"] == "clear" and data["possible"])
            or (data["verdict"] == "review" and not data["possible"])):
        raise ValueError("Invalid Ripple summary")
    return data


def github_json(api, path, method="GET", data=None):
    request = urllib.request.Request(
        api + path, method=method, data=None if data is None else json.dumps(data).encode(),
        headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"],
                 "Accept": "application/vnd.github+json", "Content-Type": "application/json",
                 "X-GitHub-Api-Version": "2022-11-28"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def download_artifact(api, artifact_id, limit):
    request = urllib.request.Request(
        f"{api}/actions/artifacts/{artifact_id}/zip",
        headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"]})
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=30) as response:
            return response.read(limit + 1)
    except urllib.error.HTTPError as exc:
        location = exc.headers.get("Location", "")
        if exc.code not in (301, 302, 303, 307, 308) or not location.startswith("https://"):
            raise
    # GitHub returns a signed download URL. The write-scoped token stays with GitHub's API.
    with urllib.request.urlopen(location, timeout=30) as response:
        return response.read(limit + 1)


def download_summary(api, artifact_id):
    return download_artifact(api, artifact_id, ARTIFACT_LIMIT)


def render(summary, repository, run_id, artifact_id, hosted_pr=None, *, attempt=None):
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository) or not integer(run_id) or (attempt is not None and not integer(attempt)):
        raise ValueError("Invalid run URL inputs")
    # The rendered text comes only from fixed labels and validated integers.
    # No artifact strings are passed to Markdown or HTML.
    root = f"https://github.com/{repository}/actions/runs/{run_id}"
    verdict = summary["verdict"] if summary else "incomplete"
    no_screens = verdict == "clear" and summary["routes"] == 0
    title = "No affected screens" if no_screens else VERDICTS[verdict]
    lines = [MARKER, f"### Ripple · {title}", ""]
    if attempt is not None:
        lines += [f"Snapshot from run {run_id}, attempt {attempt}", ""]
    if no_screens:
        lines += ["No screen checks ran.", ""]
    if summary:
        lines += [
            f"Routes checked: **{summary['checked']}/{summary['routes']}**",
            f"Possible side effects: **{summary['possible']}** · On intended route: **{summary['intended']}**",
            "",
        ]
    else:
        lines += ["Ripple did not produce a usable summary. See the workflow run for details.", ""]
    artifact = f"[Report and screenshots]({root}/artifacts/{artifact_id})" if integer(artifact_id) else "Report artifact unavailable"
    if repository.casefold() == "sugavanesh12/ripple" and integer(hosted_pr):
        hosted = f"https://sugavanesh12.github.io/ripple/?report=reports/pr-{hosted_pr}/report.json"
        artifact = f"[See full evidence]({hosted}) · {artifact}"
    return "\n".join(lines + [f"[Workflow run]({root}) · {artifact}"])


def same_pr(pr, repo_id, number, head, branch):
    return (pr.get("number") == number and pr.get("state") == "open"
            and (pr["head"].get("repo") or {}).get("id") == repo_id
            and pr["base"]["repo"]["id"] == repo_id
            and pr["head"]["sha"] == head and pr["head"]["ref"] == branch)


def latest_replay_matches(request, api, run, repo_id, number):
    listing = request(api, f"/actions/workflows/{WORKFLOW}/runs?event=pull_request&head_sha={run['head_sha']}&per_page=100")
    runs = listing["workflow_runs"]
    if not isinstance(runs, list) or not integer(listing["total_count"], 0, 100) or listing["total_count"] != len(runs):
        return False

    # An edited description can queue a new run before GitHub associates it with the PR.
    candidates = [
        r for r in runs if r["head_sha"] == run["head_sha"] and r["head_branch"] == run["head_branch"]
        and (r.get("head_repository") or {}).get("id") == repo_id
        and (not r["pull_requests"] or any(p["number"] == number for p in r["pull_requests"]))
    ]
    if not candidates or any(not integer(r["run_number"]) for r in candidates):
        return False
    at_or_after_source = [r for r in candidates if r["run_number"] >= run["run_number"]]
    if len(at_or_after_source) != 1:
        return False
    latest = at_or_after_source[0]
    return (all(latest.get(key) == run[key] for key in ("id", "run_number", "run_attempt", "status", "conclusion"))
            and any(p["number"] == number for p in latest["pull_requests"]))


def matches_branch_tip(api, request, pr, summary):
    ref = pr["base"]["ref"]
    if not ref or not summary.get("base") or summary["base"] != pr["base"]["sha"]:
        return False
    branch = request(api, "/branches/" + quote(ref, safe=""))
    return branch["commit"]["sha"] == summary["base"]


def publish(event, api, repository, request=github_json, download=download_summary, *, collect=None, hosted_pr=None):
    source = event["workflow_run"]
    repo_id = event["repository"]["id"]
    if not integer(source.get("id")):
        return
    run_id = source["id"]
    workflow_id = request(api, f"/actions/workflows/{WORKFLOW}")["id"]
    run = request(api, f"/actions/runs/{run_id}")
    if (run.get("id") != run_id or run["workflow_id"] != workflow_id or run["event"] != "pull_request"
            or run["status"] != "completed" or run["conclusion"] in ("cancelled", "skipped")
            or run["repository"]["id"] != repo_id
            or (run.get("head_repository") or {}).get("id") != repo_id
            or run["run_attempt"] != source["run_attempt"]):
        return
    associations = run["pull_requests"]
    if len(associations) != 1 or not integer(associations[0].get("number")):
        return
    number = associations[0]["number"]
    pr = request(api, f"/pulls/{number}")
    if not same_pr(pr, repo_id, number, run["head_sha"], run["head_branch"]):
        return
    artifacts = request(api, f"/actions/runs/{run_id}/artifacts?per_page=100")["artifacts"]
    def artifact(kind):
        name = f"ripple-{kind}-{run['run_attempt']}"
        matches = [a for a in artifacts if a["name"] == name and not a["expired"] and integer(a["id"])]
        return matches[0] if len(matches) == 1 else None

    evidence = artifact("report")
    summary_artifact = artifact("summary")
    summary = None
    if summary_artifact and integer(summary_artifact["size_in_bytes"], 1, ARTIFACT_LIMIT):
        try:
            summary = decode_summary(download(api, summary_artifact["id"]))
        except (ValueError, TypeError, RuntimeError, OSError, EOFError, zipfile.BadZipFile):
            print("Ripple summary artifact rejected")
    if summary:
        if summary["pr"] != number or summary["head"] != run["head_sha"]:
            raise ValueError("Summary does not match the verified run")
        if summary["bodyDigest"] != hashlib.sha256((pr["body"] or "").encode()).hexdigest():
            return
    if run["conclusion"] == "success" and (not summary or not evidence):
        print("Successful source run lacked a valid summary or report artifact")
    if run["conclusion"] != "success" or not evidence:
        summary = None

    if not latest_replay_matches(request, api, run, repo_id, number):
        return

    if collect is not None:
        current = request(api, f"/pulls/{number}")
        if (summary and same_pr(current, repo_id, number, run["head_sha"], run["head_branch"])
                and current["body"] == pr["body"]):
            if not matches_branch_tip(api, request, current, summary):
                return
            proof = {"head": run["head_sha"], "base": summary["base"],
                     "attempt": run["run_attempt"], "bodyDigest": summary["bodyDigest"]}
            collect(number, run_id, run["head_sha"], evidence, proof)
        return

    comment = None
    page = 1
    while True:
        comments = request(api, f"/issues/{number}/comments?per_page=100&page={page}")
        comment = next((c for c in comments if c["user"]["login"] == "github-actions[bot]"
                        and c["body"].startswith(MARKER + "\n")), None)
        if comment or len(comments) < 100:
            break
        page += 1
    current = request(api, f"/pulls/{number}")
    if not same_pr(current, repo_id, number, run["head_sha"], run["head_branch"]) or current["body"] != pr["body"]:
        return
    if summary and summary.get("base") != current["base"]["sha"]:
        return
    if not latest_replay_matches(request, api, run, repo_id, number):
        return
    data = {"body": render(summary, repository, run_id, evidence["id"] if evidence else None,
                           number if summary and str(number) == hosted_pr else None, attempt=run["run_attempt"])}
    # Confirm the source attempt independently of a potentially lagging workflow list.
    detail = request(api, f"/actions/runs/{run_id}")
    if any(detail.get(key) != run[key] for key in (
        "id", "workflow_id", "run_number", "run_attempt", "head_sha", "head_branch", "status", "conclusion"
    )):
        return
    if not latest_replay_matches(request, api, run, repo_id, number):
        return
    final_pr = request(api, f"/pulls/{number}")
    if (not same_pr(final_pr, repo_id, number, run["head_sha"], run["head_branch"])
            or final_pr["body"] != pr["body"] or final_pr["base"]["sha"] != pr["base"]["sha"]):
        return
    if summary and not matches_branch_tip(api, request, final_pr, summary):
        return
    if comment:
        if comment["body"] != data["body"]:
            request(api, f"/issues/comments/{comment['id']}", "PATCH", data)
    else:
        request(api, f"/issues/{number}/comments", "POST", data)
    if run["conclusion"] == "success" and (not summary_artifact or not evidence or not summary):
        raise RuntimeError("Ripple did not publish a valid report and summary")


if __name__ == "__main__":
    repository = os.environ["GITHUB_REPOSITORY"]
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository):
        raise ValueError("Invalid repository")
    with open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8") as event_file:
        publish(json.load(event_file), "https://api.github.com/repos/" + repository, repository,
                hosted_pr=os.environ.get("RIPPLE_HOSTED_PR"))
