# Base44 Export Check by EscapeBase44

Did yesterday's new order change your code export? This Firefox extension checks one Base44 project ZIP or compares two. It can also compare a Base44 ZIP with a GitHub source download. You don't need to unzip the files, send them anywhere or sign in.

[Our test shop](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-print-shop/github-sync.md) took an order for 115 postcards. Every one of the 114 files still matched the empty shop. When we changed how many postcards fit on a sheet, GitHub did get the change. We could see the new calculation in the code. The order stayed in the database.

## What to check

Use a test app with fictional records. Compare an export you saved before a change with one you saved afterwards. You can look for a test label such as `PD-715` or check whether an attachment appears as a complete file, even if someone renamed it.

With one ZIP, expand **All files** to see what came with the project. The table definition count covers JSON and JSONC files in [Base44’s default entities folder](https://docs.base44.com/developers/backend/resources/entities/entity-schemas#basic-schema-structure). Projects with a custom folder may keep them elsewhere. A definition tells the app what fields an order has. The orders themselves live in a database.

The checker compares relative paths and file contents byte for byte. For a GitHub ZIP it ignores the single folder that encloses the project. A rename counts as one removal and one addition. A match could be sample data. Text must match exactly in UTF-8. Encoded text and converted files can escape either check. The results tell you what's in the ZIP. They can't certify a live backup or tell you where tomorrow's order will go.

The [Base44 export documentation](https://docs.base44.com/documentation/building-your-app/developer-tools#running-it-elsewhere) explains why exported code can still depend on Base44. EscapeBase44 is the independent, paid service we built to move an existing app with its replacement backend. The extension is free. It can’t perform a migration.

## Privacy

The extension reads only files you choose. It uses a local worker for the comparison, never runs the selected project and makes no requests to a server. No telemetry, browser history access, account, stored report or background scan. A link to the print shop example opens GitHub only if you follow it. A printout omits the selected file names, internal paths and test text. Your browser controls print headers and footers.

Use a regular, unencrypted project ZIP with a package.json in the project root. The extension supports stored and deflated files. Each ZIP is limited to 32 MiB, 96 MiB after expansion and 5,000 entries. A sample file can be up to 32 MiB. The checker reports an error if any file cannot be read.

## Build and review

Use Linux, macOS or Windows with Node 24 and npm 11. Run these commands in the folder containing this README and package-lock.json.

```sh
npm ci --ignore-scripts
npm run build
npm test
```

The Firefox desktop add-on contains the files **inside** `dist`. The minimum version is Firefox 142. No keys or services are required for the build. npm installs zip.js, two fonts, esbuild and [the comparison functions](https://jsr.io/@escapebase44/base44-code-export@1.0.0) from public registries. Every version is locked. The installed package makes no use of npm or JSR.

The manifest and toolbar action are in `src/manifest.json` and `src/launch.js`. The page uses `src/page.js`. `src/selection.js` reads your chosen files after checking their sizes. The dedicated comparison worker in `src/worker.js` and `src/read.js` receives just the bytes. The build bundles the page and the worker separately. The build uses the native edition of zip.js and explicitly disables its optional external codec loader. The extension supports no external codecs. The build checks that the replacement happened and that no dynamic imports remain. The package contains the code and font licenses in NOTICE.txt.

`npm test` checks that the file size limits work before the read, then checks the comparison, sample matches, invalid inputs and permissions. To generate a few small fictional ZIPs for interactive tests, run `python3 test/examples.py` in a fresh copy of this directory. Use Python 3.10 or later. The example folder contains no real app code or customer data.

1. Compare `before.zip` with `after.zip`. All three files match.
2. Compare `before.zip` with `changed.zip`. One file changed, one disappeared and one was added.
3. In that comparison search for `PD-715` and choose `artwork.txt` as the original file. One file contains the text in the second ZIP. Each ZIP has an exact copy of the artwork under a different name.
4. Clear the inputs. Try opening `artwork.txt` as a ZIP. The checker refuses it and shows no results.

The code is MIT licensed. The name and logo identify the publisher.
