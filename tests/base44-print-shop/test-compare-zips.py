"""Run with python3 -I -S -B test-compare-zips.py. Every input is invented."""

import io
from pathlib import Path
import stat
import subprocess
import sys
import tempfile
import unittest
import warnings
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

SCRIPT = Path(__file__).with_name("compare-zips.py").resolve()


def make(rows, root="", stored=False):
    out = io.BytesIO()
    with ZipFile(out, "w") as z:
        if root:
            z.writestr(root, b"")
        z.comment = b"PRIVATE archive comment"
        for name, data in rows:
            info = ZipInfo(root + name, (2020 if stored else 2026, 1, 2, 3, 4, 6))
            info.compress_type = ZIP_STORED if stored else ZIP_DEFLATED
            if data is None:
                info.create_system = 3
                info.external_attr = (stat.S_IFLNK | 0o777) << 16
                data = b"PRIVATE target"
            z.writestr(info, data)
    return out.getvalue()


class ZipTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.home = Path(temp.name)
        self.before = self.home / "before.zip"
        self.after = self.home / "after.zip"
        self.before.write_bytes(make([("PRIVATE.txt", b"PRIVATE")]))
        # If the helper accidentally imports from the project directory, fail.
        (self.home / "zipfile.py").write_text("raise RuntimeError('PRIVATE')")

    def run_check(self, *args, error=False):
        files = set(self.home.iterdir())
        run = subprocess.run(
            [sys.executable, "-I", "-S", "-B", str(SCRIPT), *args],
            capture_output=True, cwd=self.home, text=True, check=False,
        )
        self.assertNotIn("PRIVATE", run.stdout + run.stderr)
        self.assertNotIn(str(self.home), run.stdout + run.stderr)
        self.assertEqual(run.returncode, 2 if error else 0)
        self.assertEqual(set(self.home.iterdir()), files)
        if error:
            self.assertNotIn("matched", run.stdout)
            self.assertNotIn("Files differ", run.stdout)
        else:
            self.assertFalse(run.stderr)
        return run.stdout

    def test_114_identical_files_despite_metadata_order_and_compression(self):
        items = [(f"src/PRIVATE-{i}.txt", str(i).encode()) for i in range(114)]
        self.before.write_bytes(make(items, stored=True))
        self.after.write_bytes(make(reversed(items)))
        self.assertNotEqual(self.before.read_bytes(), self.after.read_bytes())
        self.assertIn("All 114 files matched", self.run_check())

    def test_wrapper_is_explicit_on_either_or_both_sides(self):
        entries = [("PRIVATE/é.bin", bytes(range(256))), (".empty", b"")]
        self.before.write_bytes(make(entries))
        self.after.write_bytes(make(entries, "PRIVATE-main/"))
        self.assertIn("No paths in common", self.run_check())
        self.assertIn("All 2 files matched", self.run_check("--github", "after"))
        self.before.write_bytes(make(entries, "PRIVATE-tag/"))
        self.assertIn("All 2 files matched", self.run_check("--github", "both"))
        self.after.write_bytes(make(entries))
        self.assertIn("All 2 files matched", self.run_check("--github", "before"))

    def test_equal_counts_can_hide_both_a_rename_and_one_changed_byte(self):
        common = b"0" * 131072
        self.before.write_bytes(make([("page", common + b"A"), ("a", b""), ("x", b"")]))
        self.after.write_bytes(make([("page", common + b"B"), ("A", b""), ("x", b"")]))
        self.assertIn("1 added, 1 removed, 1 changed, 1 unchanged", self.run_check())

    def test_empty_file_addition_and_removal_count_even_without_changed_bytes(self):
        one = make([("PRIVATE", b"x")])
        two = make([("PRIVATE", b"x"), ("extra", b"")])
        self.before.write_bytes(one)
        self.after.write_bytes(two)
        self.assertIn("1 added, 0 removed, 0 changed, 1 unchanged", self.run_check())
        self.before.write_bytes(two)
        self.after.write_bytes(one)
        self.assertIn("0 added, 1 removed, 0 changed, 1 unchanged", self.run_check())

    def test_size_guard_and_outer_file_link(self):
        with self.after.open("wb") as f:
            f.truncate(64 * 1024 * 1024 + 1)
        self.run_check(error=True)
        self.after.unlink()
        try:
            self.after.symlink_to(self.before)
        except OSError:
            self.skipTest("This account cannot create a symbolic link")
        self.run_check(error=True)

    def test_reject_ambiguous_and_unsupported_inputs(self):
        self.run_check(error=True)
        self.run_check("--github", "PRIVATE", error=True)
        for name in ["PRIVATE/", "../PRIVATE", "/PRIVATE", "PRIVATE\\file", ".git/PRIVATE",
                     "PRIVATE/./x", "PRIVATE//x", "C:/PRIVATE"]:
            self.after.write_bytes(make([(name, b"")]))
            self.run_check(error=True)
        self.after.write_bytes(make([("PRIVATE", None)]))
        self.run_check(error=True)
        self.after.write_bytes(make([("a/PRIVATE", b""), ("b/PRIVATE", b"")]))
        self.run_check("--github", "after", error=True)
        self.after.write_bytes(make([]))
        self.run_check(error=True)
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            self.after.write_bytes(make([("PRIVATE", b"1"), ("PRIVATE", b"2")]))
        self.run_check(error=True)

    def test_reject_corrupt_copies_even_when_the_bad_file_was_only_added(self):
        content = b"PRIVATE marker contents"
        original = make([("PRIVATE.txt", b""), ("PRIVATE.bin", content)], stored=True)
        corrupt = original.replace(content, b"x" * len(content))
        self.assertNotEqual(original, corrupt)
        for value in [corrupt, original[:-65], b"PRIVATE"]:
            self.after.write_bytes(value)
            self.run_check(error=True)


if __name__ == "__main__":
    unittest.main()
