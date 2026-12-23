# How do I get direct access to my Base44 app’s database?

If Base44 hosts your database, you can ask its API for your orders. You can’t paste your Base44 API key into MongoDB Compass and open the database.

**EscapeBase44 moves the app you already built to your own hosting.** Your records go into MongoDB on your server or in your own Atlas account. You get the source code for the backend that signs customers in, looks up their orders and checks which ones they can see.

Base44 also lets enterprise customers [connect their own MongoDB cluster](https://docs.base44.com/Enterprise/connecting-your-own-mongodb). You have to do that in an empty workspace. Base44 says you can’t move an existing app onto that cluster.

## How much paper does the shop need tomorrow?

A customer sees three orders for 70, 56 and 115 postcards. The person buying paper needs the total for the whole shop, including a job for 25 postcards the customer can’t see.

Each sheet holds eight postcards. Four jobs, 266 postcards. Divide by eight and round up and you’ll order 34 sheets.

**You’ll be one sheet short.** The shop prints each job separately. Five spare spots on one customer’s sheet don’t help with the next job.

| Job | Postcards | Sheets to print |
| --- | ---: | ---: |
| PD-101 | 70 | 9 |
| PD-103 | 56 | 7 |
| PD-104 | 115 | 15 |
| PD-900, placed by the owner | 25 | 4 |
| **Whole shop** | **266** | **35** |

## We stopped the app and asked the database again

In our [original print shop test](./README.md), we moved a working Base44 shop with EscapeBase44. We deleted the original on Base44 and the same customer ordered 115 more postcards. We checked the new order in the shop’s own database.

For this test we recreated those four fictional jobs locally with the same order definition, access rules and artwork. We used the Base44 SDK to sign in to EscapeBase44’s replacement backend. We used a separate MongoDB login for the person buying paper.

We started with three jobs. We saved [a spreadsheet copy](./initial-orders.csv). Then the customer ordered another 115 postcards through the app’s API and we opened all three reports again.

| Where we looked | Before the order | After the order |
| --- | ---: | ---: |
| Customer’s orders | 2 jobs, 16 sheets | 3 jobs, 31 sheets |
| Saved CSV | 3 jobs, 20 sheets | 3 jobs, 20 sheets |
| Live report in MongoDB | 3 jobs, 20 sheets | 4 jobs, 35 sheets |

We stopped the application server and opened a fresh connection to MongoDB. The report still returned **four orders, 266 postcards and 35 sheets**. Those were the only three fields it returned.

We tried to open the orders and the user accounts with that same reporting login. MongoDB refused both. It also refused to add, change or delete an order. We restarted the app, signed in again as the customer and checked all three orders and both PDFs. The two files matched the originals byte for byte.

## What the shop owner set up

We created a [MongoDB view](https://www.mongodb.com/docs/manual/core/views/#access-control) for this report and gave the reporting login permission to read it. That’s a separate permission from the customer’s access in the app. You decide which reports to create and who can open them. This one went to a trusted staff account. With so few orders, comparing totals can reveal the size of a new job.

We ran the local test twice on December 24, 2026, each time with an empty database and two new test accounts. We used MongoDB 7.0.50, the Python driver for direct access and the Base44 JavaScript SDK 0.8.70 for the app calls. We made the CSV from the first three jobs in the test database. We set up the reporting account ourselves for this test. We didn’t use real customer data, open Compass or send anything to a printer.

[Both test runs and access checks](./direct-access.json) · [Check with `node check-paper.mjs` in this directory](./check-paper.mjs) · [What went into GitHub](./github-sync.md)
