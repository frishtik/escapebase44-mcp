# Did the export include the right PDF?

A file named `saturday.pdf` can contain Sunday's artwork.

We built two small examples with the [Saturday](./saturday.pdf) and
[Sunday](./sunday.pdf) PDFs from our print shop. Both start with the wrong
artwork under Saturday's file name. In one example we change a caption to
"Approved". In the other we replace the artwork.

| What we changed | Files changed | Files containing "Approved" | Exact copies of Saturday's PDF |
| --------------- | ------------: | --------------------------: | -----------------------------: |
| Caption         |             1 |                           1 |                              0 |
| Artwork         |             1 |                           0 |                              1 |

You can run [the example](./compare-artwork.ts) with Deno in this directory.

```sh
deno run --no-config --allow-read=saturday.pdf,sunday.pdf compare-artwork.ts
```

The example uses the
[EscapeBase44 code export checker](https://jsr.io/@escapebase44/base44-code-export)
to compare file contents. We made up the two sets of files above so you can
check the result. We didn't publish our app's source code.

In the [actual Base44 test](./README.md), all 114 files in the code export
matched before and after the shop received three orders. We found no copy of the
uploaded PDF in the ZIP. After we moved the shop with EscapeBase44 and deleted
the original Base44 app, the same customer opened that PDF and uploaded another
one.

## Did a test booking change the ZIP?

We downloaded the code for
[our test portal](../base44-hipaa/aws/README.md#what-was-missing-from-the-base44-zip),
booked a fictional appointment with an intake PDF and downloaded the code again.
**All 114 files matched.**

You can repeat that check with a test app. Save the two downloads as
`before.zip` and `after.zip` next to [compare-zips.py](./compare-zips.py). Use a
new folder and your own trusted test exports. Run this there with Python 3.9 or
later.

```sh
python3 -I -S -B compare-zips.py
```

If the second ZIP is a [GitHub download](./github-sync.md), add
`--github after`. Use `--github before` for the first ZIP or `--github both` for
two GitHub downloads. That removes one enclosing folder from the selected file
names in memory.

The script compares relative paths and file contents, ignoring ZIP timestamps,
compression and order. It prints counts only. It never extracts files to disk,
runs the app or connects to a service. No extra packages are needed.

We also compared the four GitHub downloads from the
[print shop sync test](./github-sync.md). Two different commits held identical
files. We changed how many cards fit on a sheet and then changed it back. The
second order came in between. You can check all 114 rows in the
[file comparison](./sync-files.csv). Compare the second and fourth sets of
checksums.

If the files match, nothing in them distinguishes the two moments. If they
differ, a code edit alone could explain it. To check whether a saved record and
its file work together, [test a restore](./restore.md).

Use regular ZIPs with stored or deflated files. Each archive can be up to 64
MiB, 256 MiB expanded and 10,000 entries. Empty archives, duplicate paths,
links, encrypted entries and `.git` directories are rejected.

[Seven tests with invented archives](./test-compare-zips.py) cover changes,
renames and broken downloads. Run them with
`python3 -I -S -B test-compare-zips.py` in this directory.

## Compare two extracted projects

Put [compare-folders.ts](./compare-folders.ts) next to two folders named
`before` and `after`. Use the actual project root on both sides. For example, if
one archive wraps the project in a folder named `shop-main`, use that folder as
`after`. Use fresh extracts of your own projects. The script rejects empty
folders, symbolic links and Git's `.git` directory.

```sh
deno run --no-config --no-prompt --allow-read=before,after compare-folders.ts
```

The first run downloads the library. The script reads both folders into memory
and prints just the counts. It never runs your app. A changed count of zero
means the files common to both copies match. Check added and removed files too.
None of these counts tells you whether you can restore the live shop from the
files.
