# What could our Base44 apps still do after we removed the originals?

Our print shop accepted a new order for 115 postcards. Our appointment portal
saved a new video visit and sent the reminder. The same accounts could see their
old orders and appointments.

We build EscapeBase44. On December 23, 2026, we moved two test apps to our own
hosting, including the backend we built to replace Base44's. We used fictional
records. These were our disposable test apps. Keep any app with real users
available while you check the copy.

## Was the order already in progress when we removed the shop?

No. Compare the start of the order in
[the session log](../base44-print-shop/orders.csv) with
[the removal and restart checks](../base44-print-shop/results.json). The times
below are UTC, shown to the second.

| Time     | What we observed                                                                                                       |
| -------- | ---------------------------------------------------------------------------------------------------------------------- |
| 09:08:37 | We started a session with the exported shop in remote mode. The order for 56 postcards, PD-103, showed up on Base44.   |
| 09:35:01 | The customer signed in on the migrated shop while the original was still available.                                    |
| 09:37:04 | The old shop and its Base44 app record both returned 404.                                                              |
| 09:37:28 | The session that placed PD-104 started. The order was missing from the list at the start and present after reload.     |
| 09:39:42 | We confirmed the new server had restarted.                                                                             |
| 09:40:09 | The first three of six fresh sessions started. All six opened both PDFs and returned a 15-sheet print slip for PD-104. |

We checked the order separately in our new database. The old shop had three
orders at migration. The new one held four. The new reference was PD-104. Eight
postcards fit on a sheet, so 14 sheets would fit 112 postcards. The last three
needed the fifteenth sheet.

The customer had already signed in on the new shop before we deleted the old
one. On a standard move, the new server checks an existing password with Base44
on the first sign-in. After that, it can check the password itself.
[We tested that separately](../base44-users-and-files/README.md).

## Did the appointment reminder start before the old portal went away?

No. The original portal and its Base44 app record returned 404 at 13:22:53. The
new booking session started at 13:23:04. Our next database check showed two
visits for the member and one for the owner. The reminder session started at
13:23:38. The email reached the test inbox at 13:23:45.

[Check the appointments](../base44-hipaa/aws/appointments.csv) ·
[Check the database counts and inbox times](../base44-hipaa/aws/results.json) ·
[See what anyone with the reminder link could read](../base44-hipaa/aws/README.md)

## Replay these checks

With Deno, run [replay.ts](./replay.ts) in this directory.

```sh
deno run --allow-read=../base44-print-shop,../base44-hipaa/aws replay.ts
```

The first run downloads
[the checker](https://jsr.io/@escapebase44/base44-lock-in). The script reads
four public files. It checks the recorded times, order references, visit counts
and print results. It takes the reported file and sign-in observations from the
published experiments. It doesn't run the apps again or call a server.

The tests don't cover an outage across Base44, a new payment, a real printer or
every outside service either app could call. The results describe the specific
actions in the two reports.
