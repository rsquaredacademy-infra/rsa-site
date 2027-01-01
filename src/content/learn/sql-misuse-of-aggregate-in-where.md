---
title: "Why does SQL say \"misuse of aggregate\" when I use SUM in WHERE?"
description: "WHERE checks one row at a time, so it can't use SUM, COUNT or AVG. Filter groups with HAVING, or compare rows with an overall average in a subquery."
slug: sql-misuse-of-aggregate-in-where
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sql-misuse-of-aggregate-in-where/cover.png
course:
  name: Summarize by group
  url: https://app.rsquaredacademy.com/intro-sql/summarise-by-group
draft: false
---

# Why does SQL say "misuse of aggregate" when I use SUM in WHERE?

`WHERE` checks one row at a time, before any totals exist, so it can't use `SUM`, `COUNT` or `AVG`. To keep only the groups whose total passes a test, put the condition in `HAVING`, after `GROUP BY`:

```sql
SELECT team, SUM(hours) AS total_hours
FROM shifts
GROUP BY team
HAVING SUM(hours) > 10;
```

On the small table below, that returns the one team with more than 10 hours.

## See it happen

The examples use a small made-up table of five volunteer shifts in two teams. Paste these lines into any SQL editor to create it and try every query yourself:

```sql
CREATE TABLE shifts (shift_id INTEGER, team TEXT, hours INTEGER);
INSERT INTO shifts VALUES
  (1, 'Trail', 4),
  (2, 'Trail', 6),
  (3, 'Trail', 5),
  (4, 'River', 2),
  (5, 'River', 3);
```

The Trail team worked 15 hours in all, and the River team 5. Asking for teams over 10 hours with `WHERE`:

```sql
SELECT team, SUM(hours)
FROM shifts
WHERE SUM(hours) > 10
GROUP BY team;
```

Result: **an error.** SQLite says `misuse of aggregate: SUM()`.

With `HAVING` (the query at the top):

| team | total_hours |
|---|---|
| Trail | 15 |

## Why

SQL works through a query in steps. `WHERE` comes first: it is checked for each row of the table, one row at a time, and only rows where it is true go on. Then `GROUP BY` puts the remaining rows into groups, and `SUM(hours)` is worked out for each group. `HAVING` comes after that, so it can test the group's total.

When `WHERE` runs, there is no group yet and no total to compare, so SQL stops with an error.

`WHERE` and `HAVING` can work together. `WHERE` removes rows before the totals, and `HAVING` removes groups after them. For example, `WHERE hours >= 3` first drops the 2-hour shift, so River's total becomes 3.

## Try this yourself

Practice `GROUP BY` and filtering groups with `HAVING` in our free lesson: [Summarize by group](https://app.rsquaredacademy.com/intro-sql/summarise-by-group?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sql-misuse-of-aggregate).

## Where the fix can go wrong

Not every "misuse of aggregate" is about groups. Sometimes you want single rows compared with an overall figure, such as every shift longer than the average shift. `HAVING` is the wrong fix there. Work out the average in a small query inside the main one, in brackets:

```sql
SELECT shift_id, team, hours
FROM shifts
WHERE hours > (SELECT AVG(hours) FROM shifts)
ORDER BY shift_id;
```

The average shift is 4.0 hours, so this returns **2 rows**: shift 2 (6 hours) and shift 3 (5 hours).

- Keep conditions about single rows in `WHERE`, before grouping. Only conditions about a group's total belong in `HAVING`.

## In other databases

- **PostgreSQL:** the manual says it plainly: "the WHERE clause must not contain aggregate functions" ([PostgreSQL aggregate functions](https://www.postgresql.org/docs/current/tutorial-agg.html)).
- **MySQL:** any function can be used in `WHERE` "except for aggregate (group) functions" ([MySQL SELECT](https://dev.mysql.com/doc/refman/8.4/en/select.html)).
- **SQLite:** `WHERE` is evaluated for each row, and an aggregate in `HAVING` is evaluated across all rows in the group ([SQLite SELECT](https://www.sqlite.org/lang_select.html)).

## What to remember

`WHERE` filters rows before totals exist; `HAVING` filters groups after them. To compare rows with an overall total or average, put that total in a subquery inside `WHERE`.
