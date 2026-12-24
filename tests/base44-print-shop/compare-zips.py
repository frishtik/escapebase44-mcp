"""Compare two trusted local code downloads. Never extract or run their contents."""

from io import BytesIO
from pathlib import Path
import stat
import sys
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

USAGE = "python3 -I -S -B compare-zips.py [--github before|after|both]"
MIB = 1024 * 1024


class InputProblem(Exception):
    """Only fixed, shareable diagnostics go here."""


def archive(name):
    path = Path(name)
    if path.is_symlink() or not path.is_file():
        raise InputProblem("Use two regular files named before.zip and after.zip.")
    if path.stat().st_size > 64 * MIB:
        raise InputProblem("An archive exceeds 64 MiB.")
    return ZipFile(path)


def project(zipped, github):
    entries = zipped.infolist()
    if len(entries) > 10_000 or sum(item.file_size for item in entries) > 256 * MIB:
        raise InputProblem("An archive exceeds 10,000 entries or 256 MiB expanded.")
    files = {}
    seen = set()
    root = None
    for item in entries:
        directory = item.is_dir()
        parts = item.filename.removesuffix("/").split("/")
        kind = stat.S_IFMT(item.external_attr >> 16)
        if (item.orig_filename != item.filename or "\\" in item.filename
                or any(p in ("", ".", "..", ".git") or ":" in p for p in parts)
                or item.flag_bits & 1 or item.compress_type not in (ZIP_STORED, ZIP_DEFLATED)
                or kind not in (0, stat.S_IFDIR if directory else stat.S_IFREG)
                or (directory and item.file_size)):
            raise InputProblem("Use ordinary, unencrypted source archives without links.")
        if github:
            if root is None:
                root = parts[0]
            if parts[0] != root or (len(parts) == 1 and not directory):
                raise InputProblem("Check --github. Each selected ZIP needs one outer folder.")
            parts = parts[1:]
        name = "/".join(parts)
        if name in seen:
            raise InputProblem("Duplicate archive entry. Download a fresh copy.")
        seen.add(name)
        if not directory:
            files[name] = item
    if not files:
        raise InputProblem("Each ZIP needs at least one file.")
    return files


def compare(first, second, github=None):
    before = project(first, github in ("before", "both"))
    after = project(second, github in ("after", "both"))
    added = len(after.keys() - before.keys())
    removed = len(before.keys() - after.keys())
    changed = 0
    for path in before.keys() | after.keys():
        # Finish every stream, including additions and removals, so a bad CRC
        # stops the comparison even when a difference is already certain.
        different = False
        with (first.open(before[path]) if path in before else BytesIO()) as left, \
             (second.open(after[path]) if path in after else BytesIO()) as right:
            while True:
                a, b = left.read(65536), right.read(65536)
                if not a and not b:
                    break
                if a != b:
                    different = True
        if different and path in before and path in after:
            changed += 1
    return added, removed, changed, len(before) - removed - changed


def main(args):
    if args and (len(args) != 2 or args[0] != "--github"
                 or args[1] not in ("before", "after", "both")):
        print(USAGE)
        return 0 if args == ["--help"] else 2
    try:
        with archive("before.zip") as one, archive("after.zip") as two:
            added, removed, changed, same = compare(one, two, args[1] if args else None)
    except InputProblem as error:
        print(error, file=sys.stderr)
        return 2
    except Exception:
        # Errors from ZIP readers and the OS may contain file names.
        print("Could not read both ZIPs. Check the downloads and try again.", file=sys.stderr)
        return 2
    if added or removed or changed:
        result = (f"Files differ. {added} added, {removed} removed, "
                  f"{changed} changed, {same} unchanged.")
    else:
        result = "One file matched by path and content." if same == 1 else (
            f"All {same} files matched by path and content."
        )
    if not same and not changed:
        print(result, "No paths in common. Check the outer folders.")
    else:
        print(result, "A file comparison cannot verify a backup of live records.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
