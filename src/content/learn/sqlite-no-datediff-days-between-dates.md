---
title: "How do I get the days between two dates in SQLite? (There's no DATEDIFF)"
description: "SQLite has no DATEDIFF or DATE_SUB. Subtract julianday() values to count days, and use date(d, '-7 days') to go back in time. Watch for a silent NULL."
slug: sqlite-no-datediff-days-between-dates
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sqlite-no-datediff-days-between-dates/cover.png
course:
  name: Keep the rows you need
  url: https://app.rsquaredacademy.com/intro-sql/keep-the-rows-you-need
draft: false
---

# How do I get the days between two dates in SQLite? (There's no DATEDIFF)

SQLite has no `DATEDIFF`. Turn each date into a day number with `julianday()` and subtract:

```sql
SELECT loan_id, member,
       julianday(returned_on) - julianday(borrowed_on) AS days_kept
FROM loans
ORDER BY loan_id;
```

To go back or forward from a date, which other databases do with `DATE_SUB` or `DATE_ADD`, use `date()` with a modifier such as `'-7 days'`.

## See it happen

The examples use a small made-up table of four library loans. Paste these lines into any SQL editor to create it and try every query yourself:

```sql
CREATE TABLE loans (loan_id INTEGER, member TEXT, borrowed_on TEXT, returned_on TEXT);
INSERT INTO loans VALUES
  (1, 'Anil',  '2026-05-01', '2026-05-06'),
  (2, 'Priya', '2026-05-10', '2026-05-20'),
  (3, 'Zoya',  '2026-05-15', '2026-05-18'),
  (4, 'Kabir', '2026-05-18', '2026-05-21');
```

The query many people try first:

```sql
SELECT loan_id, DATEDIFF(returned_on, borrowed_on)
FROM loans;
```

Result: **an error**, `no such function: DATEDIFF`.

With `julianday()` (the query at the top):

| loan_id | member | days_kept |
|---|---|---|
| 1 | Anil | 5.0 |
| 2 | Priya | 10.0 |
| 3 | Zoya | 3.0 |
| 4 | Kabir | 3.0 |

Now the loans that started in the 7 days before May 20:

```sql
SELECT loan_id, member, borrowed_on
FROM loans
WHERE borrowed_on >= date('2026-05-20', '-7 days')
ORDER BY loan_id;
```

Result: **2 rows**, Zoya and Kabir. `date('2026-05-20', '-7 days')` is `2026-05-13`.

## Why

SQLite's documentation lists seven date and time functions: `date`, `time`, `datetime`, `julianday`, `unixepoch`, `strftime` and `timediff`. `DATEDIFF` and `DATE_SUB` come from other databases, such as MySQL, and are not among them. Both give `no such function` when we run them in SQLite.

`julianday()` gives each date a number that counts days. Subtract two of those numbers and you get the days between the dates. The result is a decimal number (`5.0`), because a date with a time of day gives a fraction of a day.

## Try this yourself

Dates in our free SQL course are written as text in single quotes, `'2026-10-30'`. See how to filter on them in [Keep the rows you need](https://app.rsquaredacademy.com/intro-sql/keep-the-rows-you-need?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sqlite-no-datediff).

## Where the fix can go wrong

A typo in the modifier doesn't give an error. The whole `date()` call quietly returns `NULL`:

```sql
SELECT date('2026-05-20', '-7 dayz');
```

Result: `NULL`. Used in a filter, `WHERE borrowed_on >= date('2026-05-20', '-7 dayz')` matches **0 rows**, with no message. If a date filter suddenly returns nothing, check the spelling of the modifier first.

- `date('now', ...)` works in UTC, not your local time. Add the `'localtime'` modifier if you need local dates.
- `timediff()` exists only from SQLite 3.43.0 and `unixepoch()` from 3.38.0. `julianday()` works in older versions too.

## In other databases

- **MySQL:** `DATEDIFF(a, b)` returns the days from `b` to `a`, and `DATE_SUB(date, INTERVAL 7 DAY)` goes back 7 days ([MySQL date and time functions](https://dev.mysql.com/doc/refman/8.4/en/date-and-time-functions.html)).
- **PostgreSQL:** subtract two dates directly. `returned_on - borrowed_on` gives a whole number of days, and two timestamps give an interval ([PostgreSQL date/time operators](https://www.postgresql.org/docs/current/functions-datetime.html)).
- **SQLite:** the full list of functions and modifiers ([SQLite date and time functions](https://www.sqlite.org/lang_datefunc.html)), plus when [unixepoch()](https://www.sqlite.org/releaselog/3_38_0.html) and [timediff()](https://www.sqlite.org/releaselog/3_43_0.html) were added.

## What to remember

In SQLite, count days with `julianday(a) - julianday(b)` and move a date with `date(d, '-7 days')`. Check modifier spelling: a typo returns `NULL`, not an error.
