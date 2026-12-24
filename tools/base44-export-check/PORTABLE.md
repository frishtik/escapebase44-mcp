# Base44 Export Check in a browser

The web version and the Firefox extension use the same ZIP reader and compare the same bytes. The single HTML file contains the checker, fonts, icons and licenses. It works without an account, a browser extension or an internet connection.

## Build the HTML file

Run these commands in `tools/base44-export-check` with Node 24 and npm 11.

```sh
npm ci --ignore-scripts
npm run build
npm test
node portable.mjs
```

Open `base44-export-check.html` in your browser. You can disconnect before you open it. The [extension examples](README.md#build-and-review) work here too. The HTML file stays outside the Firefox package.

## What leaves the page?

Opening the hosted version requests one HTML document. Checking files works entirely on your device. The page reads only selected files and sends their bytes to a worker in your browser. It doesn't send requests to Base44, EscapeBase44 or an analytics service during the check. The print summary omits your file names, internal paths and test text.

The links to GitHub and the migration price open external pages if you follow them. The price link includes a fixed code indicating the checker referred the visit. It contains no file details or individual identifier. Saving the checker downloads another copy of the page.

## What we tested

On December 24, 2026 we tested the page in Chromium, Firefox and WebKit. We loaded the page, went offline and compared fictional exports, then repeated the checks from a saved HTML file that we opened with networking already off. We checked that the three browsers downloaded the same file we served. We also used the comparison code with our own Base44 and GitHub exports.

A project ZIP can tell you what the code says. If you need to know where the app actually stores an order, [check the running shop](../../tests/base44-print-shop/github-sync.md).
