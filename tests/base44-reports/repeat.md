# A Base44 order appeared twice and disappeared on the next report

We didn't add, change or cancel a single order. Both reports came back with
5,100 rows.

**Compare the two lists and 30 orders look new.** If you print a shipping
label for every order that wasn't on the previous list, all 30 get a label.

We build EscapeBase44. We compared two saved reports from our
[December 22 Base44 test](./README.md#check-the-numbers-yourself). The
orders were fictional. No labels were printed.

## Look at the last order on page six

We asked for the newest orders first, 250 at a time. After each page we
skipped another 250 positions in the list.

| First report | Order value |
| --- | ---: |
| Page 6, next to last | $35.72 |
| Page 6, last | **$35.96** |
| Page 7, first | **$35.96** |
| Page 7, second | $36.02 |

**The same order turned up on both sides of the page break.** It shared a
creation time with 111 other orders. Sorting by that time alone lets two
orders trade places. We ran the report again. This time all 21 pages came
back without the $35.96 order.

In our [test spreadsheet](./copies-per-amount.csv), look at row 3,598.
Column A is the amount in cents. C and I tell you how often the order
appeared in each report. U and V give its positions in the first report,
1,500 and 1,501. We gave every order a different value so you can tell them
apart. Use order IDs in a real shop.

## What if you remove duplicates and keep both lists?

| Check | Orders |
| --- | ---: |
| Only in the first report | 31 |
| Only in the second | 30 |
| Present in either list, counted once | 5,093 |
| Missing from both | **7** |

Those seven add up to **$143.80**. Another nine orders appeared twice in
both reports. Try these formulas on the CSV.

- `=COUNTIFS(C2:C5101,0,I2:I5101,">0")` finds the 30 apparent additions.
- `=COUNTIFS(C2:C5101,">0",I2:I5101,0)` finds the 31 apparent removals.
- `=SUMIFS(A2:A5101,C2:C5101,0,I2:I5101,0)/100` adds up the seven missing orders.

## How did we get all 5,100?

We ran the same report with a
[cursor](https://docs.base44.com/developers/references/sdk/getting-started/work-with-data#paging-with-a-cursor).
Base44 picked up where the previous page ended. That took 21 pages.
Every order came back once. We repeated it and got the same result.

We also ran the original report twice against a local copy made with
EscapeBase44. All 5,100 orders came back once each time. The replacement
backend uses the record ID to break a tie. A single request still stopped
at 5,000 on both apps.

If you need direct access to your own database, EscapeBase44 moves the app
and its records to your hosting. We [stopped a print shop and ran a report
straight from MongoDB](../base44-print-shop/direct-access.md) with a separate
login that couldn't open any customer's order.

[Run all 18 checks and compare the two lists](./reconcile.md)
with our [offline report checker](https://jsr.io/@escapebase44/base44-database-limits@1.1.0).
