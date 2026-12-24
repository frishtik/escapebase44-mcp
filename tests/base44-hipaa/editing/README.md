# Can I keep editing my Base44 app with AI after I move it to AWS?

**Yes. We deleted our original Base44 patient portal, booked a video visit on AWS and asked EscapeBase44’s AI builder to change the appointment screen.** One message added a filter. We published it and opened both appointments and both intake forms from the same account.

We built EscapeBase44. This was our own test on December 24, 2026. Every appointment and form was fictional.

## The editor showed no appointments. Where did they go?

Both bookings were still on AWS. The [live portal](./before-publish.png) showed our January 14 office visit and our January 21 video visit. The [editor](./empty.png) said “No appointments yet.”

That’s how EscapeBase44’s HIPAA option works. The AI edits a separate copy of the app. We checked the preview database. It had the definition of an appointment and one generated administrator account. It had zero saved visits.

We put two February appointments in the preview. That way we’d spot a mix-up even if both screens showed two visits. Then we sent this message.

> Please add two buttons above my appointments, All visits and Video visits. Start on All visits. When I choose Video visits I only want to see my video appointments. Keep the booking form and the buttons on each appointment working as they do now. Just change the screen.

![The request in the EscapeBase44 editor. The preview shows the February 17 video visit.](./editor.png)

The [preview](./preview.png) showed the February 17 video visit. The January 14 date under **Book a sample visit** is a slot the form offers. It was in the code before we saved a single appointment.

## What changed when we clicked Publish?

| What we opened | All visits | Video visits |
| --- | --- | --- |
| Preview after the edit | February 10 and 17 | February 17 |
| Live app before publishing | January 14 and 21 | No filter yet |
| Live app after publishing | January 14 and 21 | January 21 |
| Preview reopened after publishing | February 10 and 17 | February 17 |

Only one file changed in GitHub, the appointment screen. Both January confirmation numbers stayed the same. Neither February visit appeared in the live database. A third booking belonged to a different test account and stayed out of our list.

[Both visits on AWS](./all-visits.png) · [Video visits on a phone](./video-visit.png)

## Why couldn’t we just put the ZIP on AWS?

We took a [Base44 code export](https://docs.base44.com/documentation/building-your-app/developer-tools#exporting-your-code) before creating the test account and another after booking the office visit and uploading the first form. **Every one of the 114 files matched.** The ZIP included the code that asked Base44 to save the visit. It didn’t include the saved appointment, the PDF or the server that checks who can read them.

EscapeBase44 reverse-engineered that backend. The migration gave us the source code for its replacement in the same private GitHub repository as the portal. Our existing screens and the replacement backend ran on our own EC2 instance with MongoDB. The forms went to S3.

We reset the test account’s password on AWS and checked the copy. We cleared the original test app, deleted it and waited until both its page and its app record returned 404. Only then did we book the second visit, upload its form and open the AI editor.

## Who could open the forms and the reminder?

Both forms opened from the signed-in portal. S3 denied both unsigned requests. The email reminder worked differently. Amazon SES delivered a link with no appointment time in the email. **Anyone with that link could read the visit time without signing in.** The delivery log included the recipient’s address.

[Base44 says it can’t sign a Business Associate Agreement](https://docs.base44.com/Community-and-support/Privacy-and-security#hipaa-and-health-data). EscapeBase44 doesn’t sign one either. Keep protected health information out of the prototype, the move and the AI editor. Before using the app with patients, review permissions, messages and integrations, complete the [risk analysis and required agreements](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html) and check [AWS’s agreement](https://aws.amazon.com/compliance/hipaa-compliance/) and [eligible services](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/). This test doesn’t establish compliance.

[Can the app log tell me which form someone opened?](../audit/README.md) We ran a separate test with the same two fictional PDFs. We got the same link events each time, even when the reader opened neither form.

## Check the results

We used a new TanStack Start portal for this test. We reused the two sample forms from [the previous day’s test](../aws/README.md). We compared the files with the original uploads byte for byte. The six checks after publishing covered Chromium, Firefox and WebKit, each at desktop and phone sizes.

The editor’s first preview load briefly returned 502 and recovered. In a separate attempt to send a reminder, the live portal returned 502 before sign-in. No email went out then. We opened the portal again, sent one reminder and checked the inbox. All 15 subsequent page loads succeeded. We couldn’t establish what caused that failed request.

[12 portal visits, including the failed load](./sessions.csv) · [Database checks, files, timestamps and 15 follow-up reads](./results.json) · [First form](../aws/V-108.pdf) · [Second form](../aws/V-109.pdf)

In a local copy of this repository, run `node check.mjs` from this folder. The [checker](./check.mjs) compares the saved counts and timestamps with the session log and verifies the file checksums. It doesn’t repeat the migration. The temporary servers and private repository were removed after the test.
