---
title: "Why does SUM return NULL instead of 0 in SQL?"
description: "When no rows match, or every value is NULL, SUM() returns NULL. Wrap it as COALESCE(SUM(x), 0) to get 0. SQLite also has TOTAL(), which gives 0.0."
slug: sql-sum-returns-null-not-zero
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sql-sum-returns-null-not-zero/cover.png
course:
  name: Summarize a table
  url: https://app.rsquaredacademy.com/intro-sql/summarize-a-table
draft: false
---

# Why does SUM return NULL instead of 0 in SQL?

`SUM()` returns `NULL` when it has no values to add: either no rows match, or every value in the column is `NULL`. Wrap it in `COALESCE()` to get `0` instead:

```sql
SELECT COALESCE(SUM(books_given), 0)
FROM donations
WHERE branch = 'South';
```

`COALESCE()` returns its first argument that isn't `NULL`, so a missing total becomes `0`.

## See it happen

The examples use a small made-up table of five book donations to a library. Both South donations have no book count yet, and there is no West branch in the table. Paste these lines into a SQL editor to create it and try every query yourself:

```sql
CREATE TABLE donations (donation_id INTEGER, branch TEXT, books_given INTEGER);
INSERT INTO donations VALUES
  (1, 'North', 8),
  (2, 'North', 7),
  (3, 'South', NULL),
  (4, 'South', NULL),
  (5, 'East',  12);
```

Add up the books for one branch:

```sql
SELECT COUNT(*), SUM(books_given), COALESCE(SUM(books_given), 0), TOTAL(books_given)
FROM donations
WHERE branch = 'South';
```

We ran it in SQLite for three branches:

| branch | COUNT(*) | SUM | COALESCE(SUM, 0) | TOTAL |
|---|---|---|---|---|
| West | 0 | NULL | 0 | 0.0 |
| South | 2 | NULL | 0 | 0.0 |
| North | 2 | 15 | 15 | 15.0 |

West has no rows and South has only `NULL` values, so `SUM` gives `NULL` for both. `COUNT(*)` still counts rows: 0 for West and 2 for South.

A `NULL` total also spreads. `SUM(books_given) + 10` gave `NULL` for West and South, and `25` for North.

## Why

`SUM` adds the values it finds, and with nothing to add there is no number to return. SQLite's documentation says: "If there are no non-NULL input rows then sum() returns NULL but total() returns 0.0."

PostgreSQL works the same way. Its manual says "sum of no rows returns null, not zero as one might expect", and that "except for count, these functions return a null value when no rows are selected."

## Try this yourself

Practice `SUM`, `COUNT` and `AVG` on a shop's orders in [Summarize a table](https://app.rsquaredacademy.com/intro-sql/summarize-a-table?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sql-sum-returns-null-not-zero), a free lesson in our Intro to SQL course.

## Where the fix can go wrong

Now total the books per branch:

```sql
SELECT branch, COALESCE(SUM(books_given), 0)
FROM donations
GROUP BY branch
ORDER BY branch;
```

| branch | COALESCE(SUM(books_given), 0) |
|---|---|
| East | 12 |
| North | 15 |
| South | 0 |

South now shows `0`. In our run West, with no donations, got no output row at all, so `COALESCE` had no West total to turn into `0`.

- `TOTAL()` comes from SQLite. Its documentation calls it non-standard.
- `TOTAL()` always returns a floating-point number: "The result of total() is always a floating point value." In our run it gave `15.0` for North, where `COALESCE(SUM(books_given), 0)` gave the whole number `15`.

## In other databases

- **PostgreSQL:** `sum` of no rows is `null`, and `COALESCE` "returns the first of its arguments that is not null" ([PostgreSQL aggregate functions](https://www.postgresql.org/docs/current/functions-aggregate.html), [PostgreSQL COALESCE](https://www.postgresql.org/docs/current/functions-conditional.html)).
- **MySQL:** "If the return set has no rows, SUM() returns NULL." `COALESCE()` "Returns the first non-NULL value in the list, or NULL if there are no non-NULL values." ([MySQL aggregate functions](https://dev.mysql.com/doc/refman/9.2/en/aggregate-functions.html), [MySQL comparison functions](https://dev.mysql.com/doc/refman/9.0/en/comparison-operators.html)).
- **SQLite:** `sum()` and `total()` ([SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html#sumunc)) and `coalesce()` ([SQLite core functions](https://www.sqlite.org/lang_corefunc.html#coalesce)).

## What to remember

`SUM()` gives `NULL` when there is nothing to add. Use `COALESCE(SUM(x), 0)` to get `0` (SQLite, PostgreSQL and MySQL all document `COALESCE`). In our `GROUP BY branch` query, West had no rows, so it got no output row and no total.
