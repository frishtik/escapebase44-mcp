# My Base44 report returned 5,100 rows. Why were 53 orders missing?

In our test app, the first report missed **$1,311.27** in orders and counted **$1,304.99** twice. The total looked almost right. It was off by $6.28.

We build EscapeBase44. On December 22, 2026 we ran this test on our own Base44 app and a local copy made with EscapeBase44. Every amount in this example is made up. Each record holds a different number from 0 to 5,099. We treated the numbers as cents so we could work out the right total without trusting either report.

**All 5,100 orders together come to $130,024.50.** Both apps returned that amount when we asked for the sum directly.

## Why counting rows missed the problem

We asked for the newest orders first, 250 per page. After page one, we asked the app to skip the first 250 rows. Then 500, then 750, and so on.

The 5,100 test orders shared just 62 different creation times. Every page break in this report cut through a group with the same time.

Sorting by that date alone lets orders with the same time trade places. The report could skip an order on one page and count another twice. We caught it by comparing the IDs.

| First test on Base44 | Rows received | Different orders | Missing | Total |
| --- | ---: | ---: | ---: | ---: |
| Newest first, skip by position | 5,100 | 5,047 | 53 | $130,018.22 |
| Run it again | 5,100 | 5,067 | 33 | $130,020.23 |
| Sort by a unique value, skip by position | 5,100 | 5,100 | 0 | $130,024.50 |
| Newest first, continue with a cursor | 5,100 | 5,100 | 0 | $130,024.50 |

A cursor tells the app where the last page ended. In both 250-row runs with a cursor, each order came back exactly once. We left the data alone throughout the test. [Base44 recommends cursors for reading many pages.](https://docs.base44.com/developers/references/sdk/getting-started/work-with-data#paging-with-a-cursor)

## What changed when we moved the database?

We used EscapeBase44 to copy the database to a local MongoDB server. We ran the same report against the backend EscapeBase44 supplies. We asked for 250 orders at a time, newest first, skipping ahead by position as before. Both runs returned every order exactly once. The new backend uses the record ID to break ties when two orders have the same date.

**The first page still stopped at 5,000.** We asked for 10,000 orders. Both apps gave us 5,000 and indicated there were more. A report adding up just those 5,000 showed $129,975 newest first and $124,975 oldest first. Reading the next page gave us the correct total both ways.

So if your only problem is a wrong total, check how the report reads the table. Try the same report with a cursor or ask the database for the [sum](https://docs.base44.com/developers/references/sdk/docs/type-aliases/entities#aggregate). Our original app got the right answer both ways.

If you need your own server or database, EscapeBase44 moves the app and its data to your own hosting for a one-time fee. The calculation in your app stays the same. Before you switch over, run one report your business relies on and compare which orders it includes, down to each ID.

## Check the numbers yourself

In a second test we kept track of each amount and tried two more page sizes. That lets you check the results without any real order IDs or customer records.

**Different orders in each report.** Each report below returned 5,100 rows.

| Second test, newest first | Base44, skip by position | Base44, cursor | Local copy, skip by position | Local copy, cursor |
| --- | ---: | ---: | ---: | ---: |
| 250 per page, first run | 5,063 | 5,100 | 5,100 | 5,100 |
| 250 per page, repeat | 5,062 | 5,100 | 5,100 | 5,100 |
| 500 per page | 5,078 | 5,100 | 5,100 | 5,100 |
| 100 per page | 5,019 | 5,100 | 5,100 | 5,100 |

[Check all 18 reports, including the 81 missing orders](./reconcile.md) · [Open the counts from the second test (CSV)](./copies-per-amount.csv) · [Read both sets of results](./results.json)

In the CSV, each row is one order. The first column gives its value in cents. Orders in the same creation group have the same timestamp. Columns C through T count how often a report returned that order. A zero means it was missing. A two means the report counted it twice.

Look at the orders for **$48.20** and **$48.26**. They share a timestamp (group 59). In column C, the $48.20 order appears twice. The last two columns show its positions, 247 on page one and 265 on page two. The $48.26 order never appears. In column D, the local copy returns each one once.

Try `=COUNTIF(C2:C5101,0)` in a spreadsheet. It gives 37 missing orders. `=SUMPRODUCT(A2:A5101,C2:C5101)/100` gives $130,026.22. The report was just $1.72 high.

[What if you combine the two reports?](./repeat.md) Thirty orders looked new even though nobody placed one. Seven were missing from both lists.

## What we tested

Both tests used the same public visitor access and the same Base44 JavaScript SDK, version 0.8.70. We checked each ID, value, group and creation time. We checked the new app after a restart and read the original again. All 5,100 records matched.

We tested a single table of synthetic records, including many with the same timestamp. The differences above concern how a report read the records. The records themselves stayed intact. Your data, sort order and page size can give different results.

The second app ran locally. We deliberately paused between requests to Base44. The results list time spent on calls and elapsed time including any pauses for each report. We didn't test cloud speed, scheduled imports, the dashboard's CSV export or how many users an app can handle.
