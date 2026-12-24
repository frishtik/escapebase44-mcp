# Does exporting your Base44 app to GitHub back up your orders?

**No. Our Base44 shop took an order for 115 postcards. Every file on GitHub still matched the empty shop.**

At EscapeBase44 we connected a test print shop to GitHub using Base44’s own [two-way sync](https://docs.base44.com/developers/app-code/local-development/github). The repository included the order form, the table definition and the code that decided how much paper to load.

## GitHub got the print calculation

We set the shop to fit eight postcards on a sheet. When we opened order PD-715 in the shop and clicked **Job slip**, the shop called for 15 sheets.

We changed the rule in Base44 to ten postcards per sheet. GitHub recorded the edit. We opened the same order. Now we needed 12 sheets.

Then we took a second order for 61 postcards and changed the code back. Here’s what we saw each time we opened a slip.

| What we did in Base44 | PD-715 · 115 cards | PD-716 · 61 cards | What changed in GitHub |
| --- | ---: | ---: | --- |
| Placed the first order | 15 sheets | | No files |
| Changed the rule to ten per sheet | 12 sheets | | The print function¹ |
| Placed the second order | | 7 sheets | No files |
| Changed the rule back to eight | 15 sheets | 8 sheets | The print function |

¹ Base44 also updated two dependency files in a separate commit 18 seconds earlier. We checked [all three new commits](./sync-results.json). Neither order created one.

## So where are the orders?

Base44’s `PrintOrder` table had both orders, right down to the number of postcards. We checked every file in GitHub and in Base44’s ZIP export. Neither order number appeared anywhere.

We could read the formula in GitHub. To calculate a slip, the app first needs to know who signed in, which orders they can see and how many postcards they bought. **Base44 keeps the backend that answers those questions.**

If you need a spreadsheet, Base44 lets you [export a table separately as CSV](https://docs.base44.com/Building-your-app/Managing-your-app-data#exporting-data). Now suppose you’ve put the code on your own server. [Where does the next order go?](https://docs.base44.com/documentation/building-your-app/developer-tools#running-it-elsewhere)

## The exported shop still saved orders on Base44

In [a separate test with the same shop code](./README.md), we ran the ZIP on our laptop in remote mode and ordered 56 postcards. The order turned up in the original shop on Base44.

At EscapeBase44, we reverse-engineered the backend Base44 leaves out of the export and built a replacement that runs on your server. You get its source code too.

We moved the shop with EscapeBase44. The print function matched the original byte for byte. **Then we deleted the original Base44 app.** The same customer signed in again and placed [a new order](./new-order.png). We found it in our own database and opened the artwork from our own server.

## Check the comparison

We ran the GitHub test on December 24, 2026 with two fictional orders in an unpublished TanStack Start app on Base44’s Builder plan. We ordered through the preview, read the slips there and checked the records in the dashboard and through the data API. We tested changes from Base44 to GitHub.

At six points we compared the extracted Base44 ZIP with the corresponding GitHub revision. All 114 paths and file contents matched each time. We checked the commit history separately. After disconnecting sync and removing this test app, we could still read all 114 files in the private repository.

- [Order times, job slips, revision history and six comparisons](./sync-results.json)
- [SHA-256 checksums for every file in the four revisions](./sync-files.csv). Compare the last three columns for `src/lib/server-fns.js` and `base44/entities/PrintOrder.jsonc`.
- [Check the published measurements locally](./check-sync.mjs) with `node check-sync.mjs` in this directory. The check uses just the CSV and JSON. The source files stay private.
- [Compare two code ZIPs on your own computer](./compare-exports.md#did-a-test-booking-change-the-zip). No upload required.
- [Check a Base44 ZIP in Firefox](../../tools/base44-export-check/README.md). Look for an order number or an exact copy of a file, even if it was renamed.
