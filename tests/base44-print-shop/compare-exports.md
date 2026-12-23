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
