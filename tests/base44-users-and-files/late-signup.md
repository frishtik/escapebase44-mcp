# What if someone signs up on Base44 while I'm moving my app?

We used EscapeBase44 to move our own Base44 app. **After the new app was live**, we signed up on the old one and saved a record. We wanted to know if that person could then sign in to the new site with the same password and find what they'd saved.

They could. We had to bring over the latest data first.

## What we saw on each site

On December 23, 2026, we moved an app with one owner and 3,000 test records to Vercel, MongoDB Atlas and Amazon S3.

We registered a regular member on Base44, verified their email and saved a record under that account. We checked the new database. Neither the account nor the record was there.

| When we checked | Base44 | New app |
| --- | --- | --- |
| The new app went live | 1 account, 3,000 records | 1 account, 3,000 records |
| Someone signed up and saved a record on Base44 | 2 accounts, 3,001 records | 1 account, 3,000 records |
| We ran the final transfer | 2 accounts, 3,001 records | 2 accounts, 3,001 records |
| The member saved a second record on the new app | 2 accounts, 3,001 records | 2 accounts, 3,002 records |

## When to switch

Keep using Base44 while you check the copy. When you're ready to switch, look for **Final data transfer from Base44** on your app's page in EscapeBase44. It's available once on eligible standard migrations, before you connect your custom domain.

![The final transfer option on the app's page](./transfer.png)

Finish any uploads and pause work in both apps. That's when we chose **Bring over latest data**, then **Start transfer**.

![The confirmation asks you to finish uploads and pause work in both apps](./confirm.png)

![Data transfer complete. Two new records.](./complete.png)

The two new records were the member account and the record they saved. We checked the member's ID and role, then the record's ID, contents and author. They matched. The IDs, authors and both data fields also matched on all 3,000 original records.

The member signed in to the new app with their original password and saved a second record. When we checked Base44, only their first record was there. Anything you add on Base44 after the final transfer stays there.

## Could the member still sign in after we removed them from Base44?

Yes. For that first sign-in, the new app checked the password with Base44. Afterward, we deleted the test record and membership on Base44 and signed in to the new app again with a fresh client. Both records were there under the same account.

Keep the original app available until each password user has signed in to the new one once. If someone should lose access, remove them from the new app too.

[What happens if Base44 is already offline?](./README.md#what-if-the-original-app-is-already-offline) · [All five database checks and the sign-in results](./late-signup.json)

## How we tested it

We build EscapeBase44. We used a zero-dollar test order in our development wizard. The Base44 app, deployment and final transfer were live. The member used the Base44 JavaScript SDK. This test covers one email and password signup and one new record. We didn't test conflicting edits, new uploads or social sign-in. The HIPAA option doesn't offer this transfer.
