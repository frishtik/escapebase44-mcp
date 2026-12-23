# Our Base44 report was $1.77 short. It missed 81 orders.

We gave every fictional order a different value, from zero to 5,099 cents. The
5,100 orders add up to $130,024.50. Our report came back with 5,100 rows and a
total of $130,022.73.

**It left out $2,176.46 in orders and counted $2,174.69 twice.**

At EscapeBase44 we checked all 18 reports in the
[second test on December 22, 2026](./README.md#check-the-numbers-yourself). We
kept the data fixed and asked for the newest orders first. Many orders shared
the same timestamp. Skipping ahead by page size could put the same order on two
different pages.

| Rows per page on Base44 | Missing | Counted twice | Difference |
| ----------------------- | ------: | ------------: | ---------: |
| 100                     |      81 |            81 |     -$1.77 |
| 250                     |      37 |            37 |     +$1.72 |
| 250, repeat             |      38 |            38 |     -$6.30 |
| 500                     |      22 |            22 |     +$1.61 |

The five other Base44 reports got every order once. Four used a cursor to
continue from the end of the last page. One sorted by the unique value. All nine
reports against the local copy made with EscapeBase44 got every order once. Both
databases still held all 5,100 orders.

If a report is wrong, check which orders it counted before you pay for more
storage. If you need the app running on your own database, the
[print shop test](../base44-print-shop/README.md) shows where the next order
went after we moved the app and deleted the original on Base44.

## Check the $1.77 difference

In [the CSV](./copies-per-amount.csv), column A is cents and column Q is the
number of times the 100-row report counted each order.

- `=COUNTIF(Q2:Q5101,0)` gives 81 missing orders.
- `=SUMIF(Q2:Q5101,0,A2:A5101)/100` gives $2,176.46.
- `=SUMIF(Q2:Q5101,2,A2:A5101)/100` gives $2,174.69.

To check all 18 reports, run [replay.ts](./replay.ts) in this directory with
Deno.

```sh
deno run --no-config --allow-read=copies-per-amount.csv,results.json replay.ts
```

The script uses
[EscapeBase44's ID checker](https://jsr.io/@escapebase44/base44-database-limits)
and checks the totals against [the saved results](./results.json). Each amount
identifies exactly one fictional order in this file. For real orders, use unique
order IDs. Two customers can spend the same amount.
