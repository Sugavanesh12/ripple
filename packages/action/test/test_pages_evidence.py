import hashlib
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
import urllib.error
from unittest.mock import Mock
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from pages_evidence import DEMO_REPOSITORY, KEEP, MANIFEST, report_files, retain, stage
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

    def test_comment_has_stable_link_for_deployed_demo_only(self):
        link = "https://sugavanesh12.github.io/ripple/?report=reports/pr-7/report.json"
        self.assertIn(f"[See full evidence]({link})", render(None, DEMO_REPOSITORY, 41, 101, 7))
        self.assertNotIn("See full evidence", render(None, DEMO_REPOSITORY, 41, 101))
        self.assertNotIn("See full evidence", render(None, "another/project", 41, 101, 7))


if __name__ == "__main__":
    unittest.main()
