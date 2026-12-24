# Does a separate database keep patient data off Base44?

**A separate database alone wasn't enough.** Our clinic app saved the patient form in Knack. The code Base44 wrote for uploading an intake PDF still called Base44's file service. The reminder and summary buttons still called Base44 functions.

We build EscapeBase44. We ran this test on our own Base44 prototype with made-up records.

Want to keep the whole portal and run it on AWS? We [moved a second app with EscapeBase44](./aws/README.md), deleted the original on Base44 and booked another appointment. The same account could see both visits and open both private PDFs. We checked what Amazon SES actually delivered to the inbox.

Can you keep building with AI after you move? [We added a video visit filter to a fresh portal](./editing/README.md). The editor started with zero appointments. The portal on AWS still had both of ours.

[Download the two-page test and fillable worksheet](https://raw.githubusercontent.com/frishtik/escapebase44-mcp/master/tests/base44-hipaa/clinic-review.pdf) · [See all 12 local runs and the delivery checks](./results.json)

## Where the form and the PDF went

On October 12, 2026 we watched the requests from the browser while adding a patient on a regular Knack trial. The request with the name, date of birth, insurance and diagnosis went straight to Knack. Opening the record also sent the page address to Base44 analytics. That address included the Knack record ID.

Then we asked Base44 to add an intake PDF, an appointment reminder and a summary of session notes.

On December 22 we ran those screens and functions locally in Chromium, Firefox and WebKit. We used the app's Base44 SDK version 0.8.52 and simulated the services. We collected the requests before they could reach a real account.

| Action | What the app sent |
| --- | --- |
| Attach the intake form | All 1,565 bytes of the PDF to Base44's private file endpoint. The Knack update held only the file reference. |
| View the form | That reference to Base44 for a temporary link. The browser opened the link the test service returned. |
| Email a reminder | The address, name and appointment date to the reminder function. The name and date went into the message. |
| Summarize the visits | The name and the notes loaded on the page to the summary function. Its AI prompt included each note's date, therapist and text. |

We checked the entire file against the original. We also selected a text file first. The form rejected it before making an upload request. [Base44 documents how private uploads and temporary links work.](https://docs.base44.com/developers/references/sdk/docs/type-aliases/integrations#uploadprivatefile)

Knack's [feature checklist](https://docs.knack.com/docs/before-you-migrate-reviewing-your-apps-features) calls out files, reminders and AI summaries separately. We'd already checked where the form went. As soon as we added a button to attach a PDF, we had to check where the file went too.

## The oldest note disappeared from the prompt

With 100 notes, the prompt went back to January 29, 2025. We added one more, dated December 30, 2026. Now the prompt went back to February 5, 2025.

The January note was still there. The page asked for the 100 newest notes and never requested the next page. We stopped at the prompt, before a model saw it. The prompt described the notes as chronological and supplied them newest first.

The same page chose the date for the reminder. With one or two upcoming visits, it chose the right one. We tried a deliberately extreme case with 101 future dates. January 1, 2032 was the next visit. The reminder said January 2.

That's how this particular app was written. Moving the app leaves that behavior in place. An owner who needs a complete history should check that the oldest visit reaches the summary and that the reminder uses the next appointment.

## What changes with EscapeBase44's HIPAA option?

We kept the intake screens and the reminder function Base44 wrote. Then we ran them against the backend EscapeBase44 supplies. We wanted to know what would happen the next time someone filled out the form.

**The form still called Knack.** Moving the app leaves its direct connections to other services in place. But when we attached a PDF, the app saved it through the new backend in our test storage. Our simulated Knack service got just the reference. We pressed **View Intake Form** and checked all 1,565 bytes against the original.

Then we pressed **Email Reminder**. We tried the same appointment with both mail settings.

| What we checked | Ordinary email | HIPAA option |
| --- | --- | --- |
| What arrived in the test inbox? | The reminder, including the name and appointment date | The app name and a link |
| Where could the recipient read the date? | In the email | On the app's server after pressing **Open message** |
| Did the app's email log include the recipient address? | Yes | Yes |

Opening the link in a fresh browser showed a notice. We could read the reminder after pressing the button, without signing in. Anyone who has that link can open the message.

We restarted the server. The original message link still worked and the PDF matched the original again.

[All six runs in this Knack test](./connected.json) used a made-up patient, a local server and database, a test inbox and simulated Knack and S3 services. We ran each setting in Chromium, Firefox and WebKit. We checked the bytes the preview opened, without testing how each browser displays a PDF. We didn't migrate a live clinic or test Knack Health. The [AWS deployment and email delivery results](./aws/README.md) are from the second app.

## Before you use real records

[Base44 says it can't sign a Business Associate Agreement (BAA).](https://docs.base44.com/Community-and-support/Privacy-and-security#hipaa-and-health-data) EscapeBase44 doesn't sign one either. Keep protected health information (PHI) out of both the prototype and the migration.

If you want to keep the app, EscapeBase44's paid HIPAA option moves the app and its backend to your own AWS or Google Cloud account. The migration leaves your app's direct calls to other services in place. A form that writes to Knack still writes to Knack. EscapeBase44 shows the one-time migration price and a separate estimate for monthly hosting before you pay.

Use the [worksheet on page two](./clinic-review.pdf) with your privacy lead. Record just the service names. Include file previews, mailboxes, summaries, logs and backups. [HHS explains the agreements, risk analysis and safeguards required when using cloud services.](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html) This test doesn't establish HIPAA compliance.
