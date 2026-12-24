# Did anyone open the intake form?

Both links worked. The file store sent us both PDFs. We hadn't opened either one.

We built a [patient portal in Base44](../editing/README.md), moved it to AWS with EscapeBase44 and kept editing it with AI. When we checked the two intake forms after that edit, we knew exactly what we’d done. Could someone else work it out from the logs?

We ran a separate experiment locally with the same two fictional forms. We asked for both links five times, starting with a fresh copy of the test clinic each time.

| Session | Links issued | Files downloaded | Bytes checked | Files opened in the PDF reader |
| --- | ---: | --- | ---: | --- |
| 1 | 2 | Neither | 0 | Neither |
| 2 | 2 | Office visit | 2,042 | Office visit |
| 3 | 2 | Video visit | 2,045 | Video visit |
| 4 | 2 | Both | 4,087 | Neither |
| 5 | 2 | Both | 4,087 | Both |

**What changed between the last two sessions?** In both we compared the bytes we got with the originals. In the fifth we also had a PDF reader draw each page and extract the confirmation number and appointment time. The two sets of app events and storage requests looked the same. We needed the reader’s own results to tell the two sessions apart.

## Which question can you answer?

If the question is whether the app made a link, look for the link request in the app. If the question is whether the file was delivered, look for the download at the service that stores it. Even a complete download doesn't tell you that somebody read the form.

Try this on your own portal with two made-up appointments. Ask for both forms. Download one. Give a colleague the records you would normally have and ask which file came through. Leave the private links out of the report.

## What we measured

We’re the team behind EscapeBase44. On December 24, 2026 we used the file and logging components of our backend with MongoDB and a local storage simulator. We recorded the requests at the simulator. This wasn't a test of AWS logging. There was no real patient, account or login. We didn't measure who could sign in or establish HIPAA compliance.

Each run produced 12 app audit entries, including both successful link requests. Poppler 26.08.0 rendered each opened page in grayscale at 320 by 216 pixels. The [results](./sessions.json) contain the two link references we requested, downloads, byte counts and checksums. The form labels come from the test, so the table doesn't imply every log contains those labels.

Run `node check.mjs` in this directory to compare the saved results with the [office form](../aws/V-108.pdf) and [video form](../aws/V-109.pdf). The [check](./check.mjs) reads the files locally and compares the saved page fingerprints. It doesn't repeat the portal test or open the PDFs in a viewer.
