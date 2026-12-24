# Will my Base44 app save the same job twice when it comes back online?

Say you have ten bolts. Someone takes one for job 452, then comes back for another. You record both on your phone while you're offline. Same job, same part, same quantity.

The first save reaches the server, but the connection cuts out before the phone gets a reply. The phone sends it again, then sends the second save.

**The warehouse has eight bolts left. The app shows eight. There are two entries for the job. Is it right?**

In one of our tests it was wrong. Both entries came from the first withdrawal.

## Two withdrawals and a retry

At EscapeBase44 we built a small stockroom simulation for this test. We gave the two withdrawals separate paper slips, A and B. The form had no field for the slip. We used it to check the result independently.

| What the server did with A, A again, B | Saved | Bolts left |
| --- | --- | ---: |
| Counted each save once | A and B | 8 |
| Counted every delivery | A, A and B | 7 |
| Treated identical details as one save | A | 9 |
| Kept the first two deliveries | A and A | 8 |

The device said it had nothing left to send in all four cases. The last three were mistakes we built into the simulation on purpose. **In the last one, the stock count was right and the second withdrawal was missing.**

## What to check before you take a Base44 app into the field

[Base44 says its store apps don't support full offline mode](https://docs.base44.com/documentation/building-your-app/preparing-your-app-for-app-stores#faqs). If you’re having offline support added, ask for this test on a copy of your app.

1. Record two withdrawals for the same job with identical details while disconnected. Give each a separate reference in your test log.
2. Reconnect and interrupt the first reply after the server saves the record. Check the server at that point.
3. Close and reopen the app. Let it finish sending the entries.
4. Check the saved records from a second device. Can you match each action to exactly one entry? Can you still do it after another sync?

If all you have is two identical rows and no way to match them to the original actions, you can't tell whether the app passed.

## What we ran

We make EscapeBase44, a paid service that moves an existing Base44 app and gives it a backend on hosting you own. Offline mode is a separate option. This exercise tests how to check a sync. It doesn't measure the behavior of Base44, our add-on or any other product.

On December 24, 2026 we ran eight cases twice in Chromium, Firefox and WebKit. We loaded a test form, stopped the local server, disconnected the browser and verified the device couldn't reach the server. We reopened the tab after the connection returned, in the same browser session. This doesn't test starting the app without a connection.

We logged each save's reference on the device and checked the committed records from a second database connection. The reference stayed the same on a retry. The form contents were identical on all 132 deliveries. We also ran uninterrupted saves, a single action with a retry, a lost reply for the second action and a connection cut before the first write.

[All 48 trials](./checks.csv) · [Recorded states and saved values](./sessions.json) · [How to check the results](./check.mjs)

Run `node check.mjs` from this directory. It reads the saved observations and checks the paper slips, attempts, waiting entries, saved rows and stock. It doesn't start a browser or contact a service.

To try the free [offline checker](https://jsr.io/@escapebase44/base44-offline@1.0.0) against these results, run `deno run --allow-read=sessions.json,checks.csv replay.ts` in this folder. The [replay](./replay.ts) compares each action with its saved row and the queue observed on the device.
