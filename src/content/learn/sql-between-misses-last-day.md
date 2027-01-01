---
title: "Why does BETWEEN miss the last day in SQL?"
description: "BETWEEN '2026-03-01' AND '2026-03-31' leaves out visits later on March 31 when the column has times. Use >= the first day and < the next day instead."
slug: sql-between-misses-last-day
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sql-between-misses-last-day/cover.png
course:
  name: Combine conditions
  url: https://app.rsquaredacademy.com/intro-sql/combine-conditions
draft: false
---

# Why does BETWEEN miss the last day in SQL?

When the column holds a date and a time, `BETWEEN '2026-03-01' AND '2026-03-31'` stops at the very start of March 31, so the visits later that day are left out. Ask for everything from the first day up to, but not including, the next day:

```sql
SELECT visit_id, visitor, visited_at
FROM visits
WHERE visited_at >= '2026-03-01'
  AND visited_at <  '2026-04-01'
ORDER BY visit_id;
```

On the small table below, that returns all 4 March visits.

## See it happen

The examples use a small made-up table of five museum visits, each with a date and a time. Paste these lines into any SQL editor to create it and try every query yourself:

```sql
CREATE TABLE visits (visit_id INTEGER, visitor TEXT, visited_at TEXT);
INSERT INTO visits VALUES
  (1, 'Meera', '2026-03-01 09:15:00'),
  (2, 'Rohan', '2026-03-18 14:20:00'),
  (3, 'Tanya', '2026-03-31 00:00:00'),
  (4, 'Dev',   '2026-03-31 16:45:00'),
  (5, 'Lina',  '2026-04-01 08:00:00');
```

Ask for the March visits with `BETWEEN`:

```sql
SELECT visit_id, visitor, visited_at
FROM visits
WHERE visited_at BETWEEN '2026-03-01' AND '2026-03-31'
ORDER BY visit_id;
```

Result: **2 rows.** Both visits on March 31 are missing.

| visit_id | visitor | visited_at |
|---|---|---|
| 1 | Meera | 2026-03-01 09:15:00 |
| 2 | Rohan | 2026-03-18 14:20:00 |

Ask instead for everything from March 1 up to April 1, not including April 1:

```sql
SELECT visit_id, visitor, visited_at
FROM visits
WHERE visited_at >= '2026-03-01'
  AND visited_at <  '2026-04-01'
ORDER BY visit_id;
```

Result: **4 rows**, every March visit and nothing from April.

| visit_id | visitor | visited_at |
|---|---|---|
| 1 | Meera | 2026-03-01 09:15:00 |
| 2 | Rohan | 2026-03-18 14:20:00 |
| 3 | Tanya | 2026-03-31 00:00:00 |
| 4 | Dev | 2026-03-31 16:45:00 |

## Why

`x BETWEEN y AND z` means the same as `x >= y AND x <= z`. Both ends are included, so the last value allowed is `'2026-03-31'` itself.

SQLite has no separate type for dates and times. Here `visited_at` is text, and text is compared character by character. `'2026-03-31 16:45:00'` starts with `'2026-03-31'` and then carries on, so it comes after `'2026-03-31'` and fails `<= '2026-03-31'`. That holds even for midnight: in SQLite, `'2026-03-31 00:00:00' <= '2026-03-31'` is false.

`< '2026-04-01'` has no such gap. Every time on March 31 is earlier than April 1, whatever the time part says.

## Try this yourself

Practice `BETWEEN`, `AND` and `OR` in our free lesson: [Combine conditions](https://app.rsquaredacademy.com/intro-sql/combine-conditions?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sql-between-last-day).

## Where the fix can go wrong

Comparing timestamps as text only works when every value is written the same way: year, month and day with leading zeros (`2026-03-01`, not `2026-3-1`), then the time. Check a few rows before you trust a date filter on a text column.

## In other databases

- **PostgreSQL:** `BETWEEN` includes both ends, and dates and timestamps can be compared with each other ([PostgreSQL comparison](https://www.postgresql.org/docs/current/functions-comparison.html), [PostgreSQL dates and times](https://www.postgresql.org/docs/current/functions-datetime.html)).
- **MySQL:** `BETWEEN` includes both ends, and the manual says a date compared with a date and time gets the time `'00:00:00'`. So a visit at 16:45 on March 31 should still be left out; we did not run MySQL ([MySQL BETWEEN](https://dev.mysql.com/doc/refman/8.4/en/comparison-operators.html), [MySQL date conversion](https://dev.mysql.com/doc/refman/8.4/en/date-and-time-type-conversion.html)).
- **SQLite:** `BETWEEN` ([SQLite expressions](https://www.sqlite.org/lang_expr.html)), and how dates are stored and text is compared ([SQLite data types](https://www.sqlite.org/datatype3.html)).

In MySQL, the manual says a date compared with a date and time gets the time `'00:00:00'`, so a visit at exactly midnight on March 31 should be included (we did not run MySQL). SQLite, comparing text, leaves even that visit out.

## What to remember

For a date range on a column with times, use `>=` the first day and `<` the day after the last. Don't use `BETWEEN` with a bare end date.
