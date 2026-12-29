---
title: "Why does ROUND(x, 2) drop the trailing zeros in SQL?"
description: "ROUND gives back a number, and numbers don't keep trailing zeros. Use printf('%.2f', x) in SQLite to show 19.00, and keep the number for sums and sorting."
slug: sql-round-drops-trailing-zeros
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sql-round-drops-trailing-zeros/cover.png
course:
  name: Calculate new columns
  url: https://app.rsquaredacademy.com/intro-sql/calculate-new-columns
draft: false
---

# Why does ROUND(x, 2) drop the trailing zeros in SQL?

`ROUND(x, 2)` rounds the value, but it gives back a number, and a number doesn't keep trailing zeros: 19.00 is the same number as 19.0. In SQLite, to show exactly two decimal places, format the value as text with `printf`:

```sql
SELECT sample_id, printf('%.2f', temp_c) AS temp_2dp
FROM readings
ORDER BY sample_id;
```

On the small table below, that shows 21.40, 19.00, 23.56 and 20.10.

## See it happen

The examples use a small made-up table of four temperature readings. Paste these lines into any SQL editor to create it and try every query yourself:

```sql
CREATE TABLE readings (sample_id TEXT, temp_c REAL);
INSERT INTO readings VALUES
  ('S1', 21.4),
  ('S2', 19.004),
  ('S3', 23.556),
  ('S4', 20.1);
```

Round to two decimal places:

```sql
SELECT sample_id, ROUND(temp_c, 2) AS temp_2dp
FROM readings
ORDER BY sample_id;
```

Result: **4 rows, but only S3 shows two decimal places.**

| sample_id | temp_2dp |
|---|---|
| S1 | 21.4 |
| S2 | 19.0 |
| S3 | 23.56 |
| S4 | 20.1 |

Format the value instead:

```sql
SELECT sample_id, printf('%.2f', temp_c) AS temp_2dp
FROM readings
ORDER BY sample_id;
```

Result: **4 rows, each with two decimal places.**

| sample_id | temp_2dp |
|---|---|
| S1 | 21.40 |
| S2 | 19.00 |
| S3 | 23.56 |
| S4 | 20.10 |

## Why

`ROUND(x, 2)` in SQLite returns a floating-point number rounded to two decimal places. A number stores a value, not a way of writing it. 20.1 and 20.10 are the same value, so the extra zero isn't kept. Ask SQLite for the type and you get `real`:

```sql
SELECT DISTINCT typeof(ROUND(temp_c, 2))
FROM readings;
```

`printf('%.2f', temp_c)` doesn't return a number. It writes the value out as text with exactly two digits after the point, so `typeof` gives `text`. In SQLite 3.38.0 and later, `format('%.2f', temp_c)` does the same thing; `printf` is the older name and still works.

## Try this yourself

Practice rounding results with `ROUND` in our free lesson: [Calculate new columns](https://app.rsquaredacademy.com/intro-sql/calculate-new-columns?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sql-round-trailing-zeros).

## Where the fix can go wrong

The formatted value is text, so it sorts like text. `'10.25'` comes before `'9.50'`, because `'1'` comes before `'9'`:

```sql
SELECT printf('%.2f', v) AS shown
FROM (SELECT 9.5 AS v UNION ALL SELECT 10.25)
ORDER BY shown;
```

Result: `10.25`, then `9.50`.

- Keep the number for sums, averages and sorting. Format it only in the final `SELECT`, the one whose output people read.
- `ROUND(x, -1)` doesn't round to the nearest ten in SQLite: a negative number of places counts as 0, so `ROUND(1234.5, -1)` gives `1235.0`.

## In other databases

- **PostgreSQL:** `round(v, 2)` on a `numeric` value returns a `numeric` rounded to two decimal places, and `to_char()` with `0` in the pattern always prints a digit there, trailing zeros included ([PostgreSQL math functions](https://www.postgresql.org/docs/current/functions-math.html), [PostgreSQL formatting](https://www.postgresql.org/docs/current/functions-formatting.html)).
- **MySQL:** what `ROUND(X, D)` returns depends on the data type of `X`, and `D` can be negative. `FORMAT(X, D)` returns text with `D` decimal places and thousands separators ([MySQL ROUND](https://dev.mysql.com/doc/refman/8.4/en/mathematical-functions.html), [MySQL FORMAT](https://dev.mysql.com/doc/refman/8.4/en/string-functions.html)).
- **SQLite:** `round`, `format` and `printf` are described in the [SQLite core functions](https://www.sqlite.org/lang_corefunc.html); the `format` name arrived in [SQLite 3.38.0](https://www.sqlite.org/releaselog/3_38_0.html).

## What to remember

`ROUND` changes the value; it doesn't decide how the value is written. To show a fixed number of decimal places, format the number as text in the last step, and keep the number itself for any calculation or sort.
