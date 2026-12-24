# We moved a Base44 patient portal to AWS and deleted the original

We booked the first visit on Base44. We booked the second after the Base44 app was gone. **The same account could open both appointments and both intake forms.**

We built this test portal at EscapeBase44 and moved it with our HIPAA option on December 23, 2026. We used two fictional visits for that account and kept a third under the owner's account to test access. The server, database, file storage and emails were real.

We tried [editing another portal with AI after leaving Base44](../editing/README.md) the next day. We published a new filter and checked both bookings and both PDFs again.

| On Base44 | On our AWS account, after booking again |
| --- | --- |
| ![The office visit on Base44, with a form to book the video visit below it.](./before-phone.png) | ![Both visits in the migrated app. Each has its own intake form and reminder.](./after-phone.png) |

## What was missing from the Base44 ZIP?

We downloaded the [code export](https://docs.base44.com/documentation/building-your-app/developer-tools#exporting-your-code), signed up, booked the office visit and attached [this PDF](./V-108.pdf). Then we downloaded the code again.

**All 114 files matched byte for byte.** The ZIP had the code for the booking form and the reminder. It had neither the saved appointment nor the uploaded PDF. The code still relied on Base44 to sign us in, save the visit, decide who could read it and send the email.

We reverse-engineered that backend and built a replacement. EscapeBase44 moved the existing portal and both accounts to our own AWS account. The app and MongoDB ran on Amazon EC2. The files went to Amazon S3. We got the source code for the replacement backend in the same private GitHub repository as the portal.

Compare the appointment screen [on Base44](./before.png) and [on AWS](./moved.png). Even the screenshots matched byte for byte. We checked the code for that screen and the reminder function too. Both were unchanged.

## Could the portal take a new booking without Base44?

We reset the test account's password once on the new server, signed in and opened the original form. We then removed the test records and deleted the original app on Base44. Both the old portal and the Base44 app record returned 404.

We signed in again on AWS and booked the video visit with [a second PDF](./V-109.pdf). We reloaded the page and checked the database separately. It held three appointments. Our account saw just its own two. The third belonged to the portal owner.

Both forms opened through the portal. We checked every byte against the two uploads. Without a signed link, S3 denied access to each file.

## What arrived in the inbox?

On Base44 we could read the date and time of the office visit in the email.

We pressed [Email reminder for the video visit](./reminder.png) on AWS. Amazon SES delivered the app name and a link. We checked the subject and the email body. Neither included the appointment date, time or reference.

The message stayed on the portal's server. We followed the link in a fresh browser and pressed **Open message**. There was the appointment for January 21 at 2:15 pm. Anyone with that link could read it without signing in. The email log still included the recipient's address.

## What we checked

- [14 browser sessions](./appointments.csv), including six fresh sign-ins after deleting the original in Chromium, Firefox and WebKit at desktop and phone sizes. Both appointments appeared in each of those six sessions, and we retrieved both PDFs from the links the portal issued. We observed no browser requests to Base44 in those sessions. We repeated this set after correcting the test to let the portal finish loading an image from S3 in Firefox.
- [Database counts, file checksums, code comparisons and email results](./results.json). The two slots and sample forms were fixed in advance. We checked the records those bookings created. The visits used the portal's own database. The [separate Knack experiment](../README.md) tested a different app.
- We used a full-stack Base44 app with TanStack Start. The SDK version in the project went from 0.8.70 to 0.8.71 between the export test and the migration. The migration changed development and mobile build scripts. We removed the temporary AWS resources after the test.

## Before you use patient data

[Base44 says it can't sign a Business Associate Agreement (BAA).](https://docs.base44.com/Community-and-support/Privacy-and-security#hipaa-and-health-data) EscapeBase44 doesn't sign one either. Keep protected health information out of the prototype and the migration.

Under this setup the practice signs its [own agreement with AWS](https://aws.amazon.com/compliance/hipaa-compliance/). Check the [AWS services it covers](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/), who can see a visit, what each message reveals and where your integrations send information. This test shows how one app ran. Your practice still needs to [assess risk, put safeguards in place and complete the required agreements](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html).

[Download the clinic worksheet](../clinic-review.pdf)
