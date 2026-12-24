# How do I check a Base44 app backup with uploaded files?

**Open a file from its order.** You can have every order and every file and still send the wrong artwork to the printer.

At EscapeBase44 we tried five ways to restore a local copy of our test shop. In one test we deliberately swapped the two PDFs. The order count matched, the file count matched and both links worked.

## Which PDF should the printer open?

One customer ordered 70 postcards for [Saturday](./saturday.pdf) and 115 for [Sunday](./sunday.pdf). Another order didn't need artwork. The shop owner had a separate order the customer couldn't see.

We backed up the shop once before the Sunday order and again after it. Then we stopped the app and the database and removed the original working copy. We started with an empty database and an empty file store each time.

| What we restored | Orders in the database | Saturday order opened | Sunday order opened |
| --- | ---: | --- | --- |
| Earlier database and earlier files | 3 | Saturday PDF | No Sunday order yet |
| Latest database alone | 4 | File missing | File missing |
| Latest database and earlier files | 4 | Saturday PDF | File missing |
| Latest database with the two PDFs deliberately swapped | 4 | **Sunday PDF** | **Saturday PDF** |
| Latest database and matching files | 4 | Saturday PDF | Sunday PDF |

Even the list of file checksums matched in the fourth test. We’d have printed 70 Sunday cards and 115 Saturday cards. **All 185 would have been wrong.**

In the last test, the same customer signed back in, opened both originals and placed another order for 47 postcards. That brought the shop to five orders and 313 postcards. The owner's order stayed out of the customer's list.

## What should I save before leaving Base44?

[Base44’s CSV export](https://docs.base44.com/Building-your-app/Managing-your-app-data#exporting-data) gives you one table at a time. For an order with artwork, keep the order ID, the attachment it refers to and a copy of the actual PDF. Check that the right artwork opens from that order. Do that while you still have the original.

If your goal is to keep taking orders without Base44, you need the backend too. That's the part that signs in the customer, checks which orders they can see and saves the next one. We reverse-engineered it at EscapeBase44. Our migration moves your existing app, accounts, data, files and functions onto your own hosting with the source code for that backend.

[What happened to a new order after we deleted the original Base44 test app](./README.md#we-deleted-the-original-base44-app)

## What we ran

On December 24, 2026, we recreated the [four fictional jobs](./direct-access.md) locally with the print shop's order definition and access rules. We tested restores from our own backups. We used the EscapeBase44 backend, the Base44 JavaScript SDK 0.8.70, MongoDB 7.0.50, MongoDB Database Tools 100.20.1 and Caddy 2.11.9. No real customer records, payments or print jobs.

We took a hard-linked copy of the file store and a compressed database dump after the writes finished. We started a new MongoDB process for each restore. We kept the same app address and order IDs. We signed in as the same customer on every copy. We checked every field on each restored order and compared the exact bytes served through each order's artwork link with the originals.

We chose the missing, older and swapped files deliberately to test what each check would catch. The correct pair worked in both runs. We did not test Base44’s own restore feature, a live switch during incoming orders or a different vendor’s backup service.

[Both runs and every file result](./restore.json) · [Check the recorded results locally](./check-restore.mjs)
