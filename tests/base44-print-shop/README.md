# Does a Base44 export with `server.js` include Base44's backend?

**No.** In our shop, that file handles web requests for the app. Base44 keeps the backend that code calls.

We downloaded the ZIP of a Base44 print shop before it had a single order. We downloaded it again when the shop had three orders, a new customer and a PDF ready to print.

**All 114 files matched byte for byte.**

We build EscapeBase44. We ran the exported code both ways Base44 supports for development. Then we used EscapeBase44 to move the same shop to our own server. **We deleted the original Base44 app and took another order.**

We also [connected a second shop to Base44’s own GitHub sync](./github-sync.md). Two edits to the print calculation showed up in GitHub. Both orders stayed on Base44.

## Where did the order go?

Our test customer ordered 70 postcards and uploaded [Saturday's artwork](./saturday.pdf). Eight postcards fit on a sheet. Our app looked up the order and showed a job slip for nine sheets, with two spots left over.

**We ran the ZIP on our laptop.** The customer couldn't sign in. We registered the same email and got [an empty order history](./empty.png). We ordered 87 postcards. That order stayed on the laptop.

**We ran the ZIP in remote mode.** The original customer signed in and saw the order for 70 postcards. We placed a second order for 56 on the laptop. We went back to the [original shop on Base44](./original.png). There it was, order PD-103.

If you put your store on a new host and all the old orders show up, check where a new order lands. **If it lands in Base44, your store still runs on Base44.**

## Why did we need another backend?

Our ZIP included `server.js` and the function that calculates how many sheets to print. That code needs to know who's asking for the slip, whether the order belongs to them and how many postcards they bought. Base44's backend answered those questions. The ZIP didn't include that backend.

At EscapeBase44 we reverse-engineered it and built a replacement that runs on your own hosting. We compared the export with our private GitHub repository after the move. The storefront, the print slip function, the sign-in checks, `server.js` and the order definition all matched byte for byte. We got the code for the replacement backend too.

## We deleted the original Base44 app

We signed in to [the new shop](./moved.png) once while the original was still live. Then we removed all three test orders on Base44 and deleted the app there. The old address and Base44's app record both returned 404.

The customer signed in again, opened Saturday's artwork and placed a new order for 115 postcards with [Sunday's artwork](./sunday.pdf). We found that order in our own database. Then we restarted the server.

![The migrated shop after restarting. PD-104 for 115 postcards needs 15 sheets. The two earlier orders are below it.](./new-order.png)

All three slips worked. The two PDFs came from the new server and matched the uploads byte for byte. The owner had a separate order for 25 postcards. It was in the new database too. It never appeared in the customer's list.

[How much paper did the shop need?](./direct-access.md) We ran a separate database test with those four jobs. The customer needed 31 sheets. The shop needed 35. We could check the total directly in MongoDB with the application server turned off.

[Would the shop survive a restore?](./restore.md) We tried five combinations of backups and files on a local copy. In one test we deliberately swapped the two PDFs. Both links still worked and all 185 postcards with artwork would have come out wrong.

## What we tested

On December 23, 2026 we used a full-stack Base44 app with TanStack Start. We used Base44's [code export](https://docs.base44.com/documentation/building-your-app/developer-tools#exporting-your-code) and [local and remote development modes](https://docs.base44.com/developers/references/cli/commands/dev). The local mode gives you a test backend. Remote mode uses your live Base44 backend.

The [print slip failed](./remote.png) in both development modes on this shop. Its server function reported a missing app ID header. We repeated the checks in Chromium, Firefox and WebKit with SDK versions 0.8.70 and 0.8.71. Base44 updated the dependency files between the first two exports and the migration. The shop code stayed the same. The migration changed the development script in `package.json` and added the mobile build scripts.

We used an internal test checkout with EscapeBase44. We hosted the app, MongoDB and both PDFs on one Hetzner server. After restarting it, we signed in from six fresh browser sessions across the same three browsers at desktop and [phone size](./phone.png). Each session had access only to the new site. We checked the orders in the database separately.

We used one test app and simulated orders. We didn't test payment or send anything to a printer. Keep your own Base44 app available while you check the copy. On a standard move, existing password users need the original app the first time they sign in with their old password.

[Compare two exports and check the artwork](./compare-exports.md) · [Order history and print results for each check](./orders.csv) · [File checksums, versions and database counts](./results.json) · [What if a customer signs up during the move?](../base44-users-and-files/late-signup.md)
