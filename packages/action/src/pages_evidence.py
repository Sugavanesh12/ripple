"""Stage bounded demo report data alongside the trusted Pages application."""

import hashlib
import io
import json
import os
from pathlib import Path
import re
import sys
import time
import urllib.error
import urllib.request
import zipfile

from publish import NoRedirect, download_artifact, integer, publish

DEMO_REPOSITORY = "Sugavanesh12/ripple"
SITE = "https://sugavanesh12.github.io/ripple/"
KEEP = 20
LIMIT = 8 * 1024 * 1024
MANIFEST = "reports/index.json"
ROUTE = re.compile(r"/booking/step-[1-4]")
ASSET = re.compile(r"assets/[\w-]+\.png", re.ASCII)
DIGEST = re.compile(r"[a-f0-9]{64}")
PNG = b"\x89PNG\r\n\x1a\n"


def report_files(archive, head):
    if len(archive) > LIMIT:
        raise ValueError("Report archive is too large")
    with zipfile.ZipFile(io.BytesIO(archive)) as bundle:
        entries = bundle.infolist()
        if not 1 <= len(entries) <= 201 or sum(item.file_size for item in entries) > LIMIT:
            raise ValueError("Report archive exceeds its file or size limit")
        reports = [item.filename for item in entries
                   if re.fullmatch(r"(?:run-[A-Za-z0-9]+/)?report\.json", item.filename)]
        if len(reports) != 1:
            raise ValueError("Expected a single demo report")
        prefix = reports[0].removesuffix("report.json")
        files = {}
        for item in entries:
            name = item.filename.removeprefix(prefix)
            if (not item.filename.startswith(prefix) or name in files
                    or not (name == "report.json" or ASSET.fullmatch(name))
                    or (item.external_attr >> 28) == 10):
                raise ValueError("Unexpected report archive member")
            files[name] = bundle.read(item)

    report = json.loads(files["report.json"])
    if report["schemaVersion"] != 1 or report["trace"]["head"] != head:
        raise ValueError("Report does not match the verified demo run")
    routes = {row["route"] for row in report["trace"]["routes"]}
    if any(not ROUTE.fullmatch(route) for route in routes):
        raise ValueError("Report contains a non-demo route")
    if report["captures"]["head"]["revision"] != head:
        raise ValueError("Capture does not match the verified demo run")

    images = set()
    for side in ("base", "head"):
        for point in report["captures"][side]["checkpoints"]:
            if point.get("flowRoute", point["route"]) not in routes or not ROUTE.fullmatch(point["route"]):
                raise ValueError("Unexpected capture route")
            images.add(point["screenshot"])
    for finding in report["findings"]:
        if not ROUTE.fullmatch(finding["route"]):
            raise ValueError("Unexpected finding route")
        images.update(path for path in (finding["diffImage"], *finding.get("previews", {}).values()) if path)
        if finding["signal"] == "visual":
            images.update(path for path in (finding["baseEvidence"], finding["headEvidence"]) if path)
    if images != files.keys() - {"report.json"}:
        raise ValueError("Report image references differ from the archive")
    if any(not files[name].startswith(PNG) for name in images):
        raise ValueError("Invalid PNG header")
    return files


def public_file(path, limit=LIMIT):
    url = SITE + path + "?ripple=" + os.environ.get("GITHUB_RUN_ID", "local") + "-" + os.environ.get("GITHUB_RUN_ATTEMPT", "1")
    with urllib.request.build_opener(NoRedirect()).open(url, timeout=20) as response:
        data = response.read(limit + 1)
    if len(data) > limit:
        raise ValueError("Deployed file exceeds its size limit")
    return data


def fetch_retained(fetch, path, limit):
    """Retry only the unavailable Pages object, never the whole publication."""
    for attempt in range(1, 4):
        try:
            return fetch(path, limit)
        except (urllib.error.URLError, TimeoutError) as exc:
            if isinstance(exc, urllib.error.HTTPError):
                exc.close()
                # A missing index is a first deployment only on the initial request.
                if path == MANIFEST and attempt == 1 and exc.code == 404:
                    return b"[]"
                if exc.code != 503:
                    raise
                reason = "HTTP 503"
            else:
                # urllib wraps connection timeouts but reads can time out directly.
                if isinstance(exc, urllib.error.URLError) and not isinstance(exc.reason, TimeoutError):
                    raise
                reason = "timeout"
            if attempt == 3:
                raise
            delay = 2 ** (attempt - 1)
            print(f"Pages {reason} fetching {path}. Retrying in {delay}s.", file=sys.stderr)
            time.sleep(delay)


def retain(site, candidate, fetch=public_file, *, proof=None):
    records = json.loads(fetch_retained(fetch, MANIFEST, 512 * 1024))
    if type(records) is not list or len(records) > KEEP:
        raise ValueError("Invalid report index")
    seen = set()
    for entry in records:
        number, run, files = entry["pr"], entry["run"], entry["files"]
        if (not integer(number) or number in seen or not integer(run) or type(files) is not dict
                or "report.json" not in files or len(files) > 201
                or any((name != "report.json" and not ASSET.fullmatch(name))
                       or type(digest) is not str or not DIGEST.fullmatch(digest)
                       for name, digest in files.items())):
            raise ValueError("Invalid report index entry")
        seen.add(number)
        if any(key in entry for key in ("attempt", "head", "base", "bodyDigest")):
            if (not integer(entry.get("attempt"))
                    or not isinstance(entry.get("head"), str) or not re.fullmatch(r"[a-f0-9]{40}", entry["head"])
                    or not isinstance(entry.get("base"), str) or not re.fullmatch(r"[a-f0-9]{40}", entry["base"])
                    or not isinstance(entry.get("bodyDigest"), str) or not DIGEST.fullmatch(entry["bodyDigest"])):
                raise ValueError("Invalid report freshness metadata")

    contents = {}
    if candidate:
        number, run, contents = candidate
        previous = next((row for row in records if row["pr"] == number), None)
        previous_version = (previous["run"], previous.get("attempt", 0)) if previous else (0, 0)
        if previous_version <= (run, (proof or {}).get("attempt", 0)):
            entry = {"pr": number, "run": run, **(proof or {}), "files": {
                name: hashlib.sha256(data).hexdigest() for name, data in contents.items()
            }}
            records = [entry] + [row for row in records if row["pr"] != number]
        else:
            candidate = None
            contents = {}

    for entry in records[:KEEP]:
        prefix = f"reports/pr-{entry['pr']}/"
        remaining = LIMIT
        for name, digest in entry["files"].items():
            if candidate and entry["pr"] == candidate[0]:
                data = contents[name]
            else:
                data = fetch_retained(fetch, prefix + name, remaining)
            remaining -= len(data)
            if remaining < 0 or hashlib.sha256(data).hexdigest() != digest:
                raise ValueError("Deployed evidence failed its size or checksum check")
            path = site / (prefix + name)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
    index = site / MANIFEST
    index.parent.mkdir(parents=True, exist_ok=True)
    index.write_text(json.dumps(records[:KEEP], separators=(",", ":")), encoding="utf-8")
    return candidate[0] if candidate else None


def stage(site, event, api, repository, fetch=public_file):
    if repository.casefold() != DEMO_REPOSITORY.casefold():
        return None
    candidate = None
    proof = None

    def collect(number, run_id, head, artifact, revision):
        nonlocal candidate, proof
        if not integer(artifact.get("size_in_bytes"), 1, LIMIT):
            return
        try:
            files = report_files(download_artifact(api, artifact["id"], LIMIT), head)
        except (ValueError, KeyError, TypeError, AttributeError, RuntimeError, OSError, EOFError, zipfile.BadZipFile):
            print("Demo report artifact rejected")
            return
        candidate = number, run_id, files
        proof = revision

    if "workflow_run" in event:
        publish(event, api, repository, collect=collect)
    return retain(site, candidate, fetch, proof=proof)


if __name__ == "__main__":
    repository = os.environ["GITHUB_REPOSITORY"]
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
    number = stage(Path(sys.argv[1]), event, "https://api.github.com/repos/" + repository, repository)
    if number:
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
            print(f"hosted_pr={number}", file=output)
