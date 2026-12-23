# Can my users keep their passwords when I leave Base44?

**Yes, on a standard EscapeBase44 migration.** The first time someone signs in to the new app, it checks their password with Base44. After that, the new app can verify it on its own.

Keep the original app available until everyone who uses a password has signed in once on the new app.

If you take the original app down earlier, someone who hasn't signed in yet can reset their password on the new app. With EscapeBase44's HIPAA option, existing password users reset once. That option skips the check with Base44.

## We tested this with an ordinary user

We build EscapeBase44. On December 21, 2026 we ran the following test on our own published Base44 notes app. The new backend ran locally. We used a fresh client for every sign-in.

1. We registered a member, verified the email and saved a note on Base44. The account had the regular user role.
2. We moved the database and signed in to the copy with the same email and password. The account ID and role matched. The note had the same ID, text and author.
3. We wrote a second note on the copy. The member saw two notes there. A fresh sign-in to Base44 still showed just one.
4. We removed the test note and the test membership from the original app. Then we turned off the copy's connection to Base44 for password checks and restarted the backend.
5. The same password still worked. Both notes came back unchanged under the same account.

Removing the member from Base44 didn't revoke access on the copy. If someone leaves your team after the move, remove them on the new app.

## What if the original app is already offline?

A password reset on the new app got our member back into the same account, with the same note. They didn't have to register again.

On December 22, 2026 we saved a new test note on Base44 and moved the database with EscapeBase44. We made three separate local copies of that database so the first sign-in on one couldn't affect the others.

| First sign-in | What worked | Notes after restart |
| --- | --- | ---: |
| The published Base44 app answered | Original password | 2 |
| We simulated an outage on the first check | One reset on the copy | 2 |
| We switched off the Base44 check | One reset on the copy | 2 |

In the last two cases, the old password failed first. We requested a reset on each copy and used the link in its test inbox. In all three copies, the member ID and role matched. The note had the same ID, text and author. We then saved a second note in each copy.

We restarted each copy and signed in again without access to Base44. Both notes opened on each one. Back on Base44 the original password still worked, and only the first note was there.

The outage was a local service returning HTTP 503. The third test used the password setting for HIPAA migrations. We didn't cancel a plan, interrupt the live app, test email delivery or deploy a healthcare app.

[Compare the three sign-in results](./first-sign-in.json)

We also checked [what failed in Base44’s 2026 incident history](./status.md). You can compare a failed sign-in with a failure in the editor, file uploads or a connected service.

## Can an old record still open its attachment?

We tested two more apps of ours.

- **A record with a photo.** We reset the administrator's password on the copy. The administrator signed in and opened the original record. The photo loaded from a new address and every byte matched the old one. A second record saved on the copy survived a restart. Base44 still held one record. We deliberately included files whose names the app builds at runtime. The folder for those files still pointed to Base44. If your app constructs file links, check those separately.
- **A file manager.** We compared four public uploads before and after the move, **11,295,585 bytes** in total. All four matched byte for byte. We registered a member on the copy, attached one of those files to a new record and opened it. Then we uploaded a new text file. We restarted the backend, signed in again and opened both. We also tried signing in on the original, unpublished Base44 file manager. It accepted registration but refused sign-in. Only the published notes app above tested keeping a password.

## What if someone signs up after the move?

We tried this on a [live migration with 3,000 test records](./late-signup.md). A member signed up on the old site after the new one went live. We ran EscapeBase44's final data transfer. The member signed in on the new site with the same password and opened the record they'd just saved on Base44.

## What the local tests cover

The notes, photos and file manager tests above used synthetic data. We used the Base44 JavaScript SDK 0.8.70 for the member and upload tests, the EscapeBase44 migration and backend code, a local MongoDB database and a local S3 emulator. We checked the backend through the app's API. Password reset messages went to a local test outbox. These checks cover email and password sign-in and public files. The Vercel test was separate. We didn't test social sign-in or private files.

[Read the December 21 results](./results.json) · [Base44's documentation on app authentication](https://docs.base44.com/developers/references/sdk/docs/interfaces/auth)
