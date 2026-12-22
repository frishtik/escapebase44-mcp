# What stopped working when Base44 went down in 2026?

Your users could sign in on December 14 and still get no answer from your agent. [Base44 said the disruption affected agents on WhatsApp](https://status.base44.com/incidents/90de668b-2cab-40dd-a89e-945a05cd952f?date=2026-12-22). Its other services kept working.

We build EscapeBase44. We checked every entry in Base44’s public incident history from January 1 through the morning of December 22, 2026, to find out what an app owner can tell from it.

**28 notices on 23 dates.** Five dates had two notices each. These include maintenance and problems with third-party services. A notice can cover just the editor or preview. The count alone can’t tell you how often your live app went down.

**18 notices show zero minutes.** Each of those has a single update. For example, [the September 9 notice](https://status.base44.com/incidents/da9b537a-1ecc-4d32-88c6-1c58de183183) says some users couldn’t load apps. The history shows the same start and end time. That leaves the actual interruption length unknown.

## What to check in your app

1. Try the same task on the published app and in the preview. Check the part that failed on [Base44’s status page](https://status.base44.com/).
2. For a broken sign-in, try both a fresh login and an existing session. Opening a screen in a browser that’s already signed in tells you very little about a new login.
3. Open a known record and its attachment. File delivery and database access can fail independently. Use test data if you also need to check saving.
4. If you’ve moved the app off Base44, test a returning member and someone signing in on the new app for the first time. On a standard EscapeBase44 move, people need the original app available for the first password check to keep using the same password. In our [test with three copies](./README.md#what-if-the-original-app-is-already-offline), resetting the password on the copy restored access to the same account while we simulated an outage.

## All 28 notices

The dates link to the original notices. The minutes and update counts come from the history lists for [January to March](https://status.base44.com/history?date=2026-03-31), [April to June](https://status.base44.com/history?date=2026-06-30), [July to September](https://status.base44.com/history?date=2026-09-30) and [October to December](https://status.base44.com/history?date=2026-12-22). We used the date and time shown in Israel. For maintenance we used the scheduled window.

| Date | Start | What the notice covered | Minutes listed | Updates |
| --- | ---: | --- | ---: | ---: |
| [Dec 14](https://status.base44.com/incidents/90de668b-2cab-40dd-a89e-945a05cd952f?date=2026-12-22) | 8:36 AM | WhatsApp messages to and from agents | 16 | 2 |
| [Nov 18](https://status.base44.com/incidents/7e38d13c-14e7-4ec6-9312-34296627da39?date=2026-12-22) | 4:00 AM | Domain management maintenance window | 60 | 1 |
| [Oct 13](https://status.base44.com/incidents/aeb1445f-a207-4281-983a-e9f253278319) | 11:49 PM | Service restored after a database change | 0 | 1 |
| [Oct 13](https://status.base44.com/incidents/754d0070-0bea-4fba-80bc-adcdac39934c) | 9:14 PM | Slow responses across the platform | 0 | 1 |
| [Sep 9](https://status.base44.com/incidents/da9b537a-1ecc-4d32-88c6-1c58de183183) | 12:01 PM | Some users could not load previews and live apps | 0 | 1 |
| [Aug 20](https://status.base44.com/incidents/45e3ff85-8a06-4162-b12c-a700af404797?date=2026-09-30) | 9:25 PM | Service disruption | 0 | 1 |
| [Aug 17](https://status.base44.com/incidents/6ceeb71b-cb7f-493f-81fa-6824217e39f5) | 7:33 AM | Higher preview error rate | 0 | 1 |
| [Jul 27](https://status.base44.com/incidents/b1400390-23f8-4bc1-809c-08c7f3cd564c?date=2026-09-30) | 8:43 PM | Pages loading slowly | 0 | 1 |
| [Jul 16](https://status.base44.com/incidents/0c7645db-2a67-4974-a98a-24edce232bc8?date=2026-09-30) | 8:17 PM | Creating and updating apps | 0 | 1 |
| [Jul 16](https://status.base44.com/incidents/c068caab-0271-4d41-a579-682e1f1ce2d2?date=2026-09-30) | 8:13 PM | Creating and updating apps | 0 | 1 |
| [Jul 6](https://status.base44.com/incidents/9533055c-1afd-4b4a-987d-7cd83c21bead?date=2026-09-30) | 10:51 PM | Slower service, including login and file uploads | 0 | 1 |
| [Jun 17](https://status.base44.com/incidents/44d9bcbc-09b5-431a-bfce-8eceaed345e5) | 9:26 AM | Superagent and builder disruption | 0 | 1 |
| [Jun 17](https://status.base44.com/incidents/cb42371e-109b-4db8-8267-9ab987520313) | 9:16 AM | Superagent and sandbox disruption | 0 | 1 |
| [Jun 16](https://status.base44.com/incidents/5bb82e20-1721-465e-9423-dbb82f66a7a3) | 8:38 PM | AI calls in the editor and live apps | 118 | 2 |
| [Jun 16](https://status.base44.com/incidents/33998e13-19f7-4f2c-bda0-801186c72e06) | 8:13 PM | Preview unavailable | 0 | 1 |
| [Jun 3](https://status.base44.com/incidents/03be3e37-742c-41e3-b831-0548997fb7d3) | 9:42 PM | Functions and Deno runtime disruption | 0 | 1 |
| [Jun 3](https://status.base44.com/incidents/fccd5a91-44bc-43e0-9615-647b05b6f75a) | 4:21 PM | Slower builder | 0 | 1 |
| [Jun 2](https://status.base44.com/incidents/7a5f0fc6-bbac-4f6a-9743-e04f79800709) | 3:41 PM | Heavy database load | 0 | 1 |
| [May 28](https://status.base44.com/incidents/7b2562d0-49e7-4687-8ff3-6d7100c97f99) | 10:54 PM | AI provider problems | 5 | 3 |
| [May 19](https://status.base44.com/incidents/af96399b-e39e-4723-ab70-0aebe7dd6e59) | 4:38 PM | Preview unavailable | 0 | 1 |
| [Apr 9](https://status.base44.com/incidents/0b030c84-a202-45db-b039-98a0420b8cfc) | 1:54 PM | File uploads and downloads | 170 | 3 |
| [Mar 3](https://status.base44.com/incidents/d720ec92-2ff8-4f04-8de0-f5878159fafb) | 6:05 PM | Access to the platform | 0 | 1 |
| [Feb 20](https://status.base44.com/incidents/19692df1-df11-40a5-af5a-5b5121b3e090) | 4:44 AM | Slow replies in builder chat | 56 | 2 |
| [Feb 17](https://status.base44.com/incidents/689d6e3d-0a62-449a-ae00-80a93c81af03) | 12:12 PM | Builder access | 13 | 2 |
| [Feb 3](https://status.base44.com/incidents/579f8309-0738-48bf-b71c-0fc4a475d3cf) | 2:47 PM | Severe slowdown including deployed apps | 174 | 6 |
| [Jan 26](https://status.base44.com/incidents/6631cec8-5dfd-4ec4-a214-80bfe6f52520) | 9:28 AM | Deploying new backend functions | 28 | 2 |
| [Jan 15](https://status.base44.com/incidents/b001a3bf-65b3-4fba-a498-18822964599a) | 2:10 AM | Loading checkpoints | 43 | 3 |
| [Jan 8](https://status.base44.com/incidents/59e58268-871e-4e40-8cf0-54071396e57b) | 6:08 PM | Builder disruption | 0 | 1 |

We kept separate notices on the same day, including two about editing apps on July 16. The history and detail views sometimes round differently. February 3, for instance, shows 174 minutes in the list and 173 on the detail page. We didn’t add these times together or use them to estimate uptime.
