---
title: "Why does SQLite allow a column that isn't in GROUP BY?"
description: "SQLite fills a column that isn't grouped or aggregated from an arbitrary row of each group. Most other databases reject it. Drop or aggregate the column."
slug: sqlite-column-not-in-group-by
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sqlite-column-not-in-group-by/cover.png
course:
  name: Summarize by group
  url: https://app.rsquaredacademy.com/intro-sql/summarise-by-group
draft: false
---

# Why does SQLite allow a column that isn't in GROUP BY?

SQLite runs the query and fills that column from an arbitrary row of each group. There is no error, and the value may not belong with the total next to it. Most other databases stop with an error. To fix the query, drop the column, or put it inside an aggregate such as `COUNT()`:

```sql
SELECT river, COUNT(gauge_name) AS n_readings, SUM(level_cm) AS total_cm
FROM readings
GROUP BY river
ORDER BY river;
```

## See it happen

The examples use a small made-up table of five water-level readings from gauges on two rivers. Paste these lines into a SQL editor to create it and try every query yourself:

```sql
CREATE TABLE readings (reading_id INTEGER, river TEXT, gauge_name TEXT, level_cm INTEGER);
INSERT INTO readings VALUES
  (1, 'Narmada', 'Bharuch',     120),
  (2, 'Narmada', 'Hoshangabad', 245),
  (3, 'Narmada', 'Mandla',      180),
  (4, 'Kaveri',  'Mettur',      310),
  (5, 'Kaveri',  'Musiri',      195);
```

The query many people write first:

```sql
SELECT river, gauge_name, SUM(level_cm) AS total_cm
FROM readings
GROUP BY river
ORDER BY river;
```

Result in SQLite 3.49.1, with no error:

| river | gauge_name | total_cm |
|---|---|---|
| Kaveri | Mettur | 505 |
| Narmada | Bharuch | 545 |

The total for Narmada, 545, adds up all three Narmada gauges. The row still names one gauge, Bharuch, as if the total belonged to it.

With `COUNT(gauge_name)` instead (the query at the top):

| river | n_readings | total_cm |
|---|---|---|
| Kaveri | 2 | 505 |
| Narmada | 3 | 545 |

`COUNT(gauge_name)` counts the readings that have a gauge name. Our table has one reading per gauge, so here that is also the number of gauges.

## Why

`GROUP BY river` makes one row per river, but each river has several gauge names. Here `gauge_name` is neither grouped nor aggregated. We call such a column a bare column. SQLite's documentation says: "a bare column will take on the value of an arbitrary row from the aggregate's input."

The same page notes: "Most other SQL database engines disallow bare columns. If you include a bare column in a query, other database engines will usually raise an error." So a query that runs in SQLite can fail when you move it to PostgreSQL or MySQL.

## Try this yourself

Practice `GROUP BY` and one summary row per group in [Summarize by group](https://app.rsquaredacademy.com/intro-sql/summarise-by-group?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sqlite-column-not-in-group-by), a free lesson in our Intro to SQL course.

## Where the fix can go wrong

Adding the column to `GROUP BY` means it is no longer a bare column, but it changes the question. `GROUP BY river, gauge_name` gives **5 rows**, one per gauge, and the river totals are gone.

If you want the gauge with the highest level on each river, SQLite has a special case. With a single `MAX()` or `MIN()`, its documentation says "all bare columns in the result set take values from an input row which also contains the minimum or maximum":

```sql
SELECT river, gauge_name, MAX(level_cm) AS peak_cm
FROM readings
GROUP BY river
ORDER BY river;
```

| river | gauge_name | peak_cm |
|---|---|---|
| Kaveri | Mettur | 310 |
| Narmada | Hoshangabad | 245 |

That result is right in SQLite, but the query still has a bare column, so it can fail in other databases (see below).

The form below has no bare column, so it doesn't rely on SQLite's bare-column rule. It finds each river's highest level first, then joins back to the rows that have it. In our SQLite 3.49.1 run it found the same peak gauges:

```sql
SELECT r.river, r.gauge_name, r.level_cm AS peak_cm
FROM readings AS r
JOIN (
  SELECT river, MAX(level_cm) AS peak_cm
  FROM readings
  GROUP BY river
) AS m
  ON r.river = m.river AND r.level_cm = m.peak_cm
ORDER BY r.river;
```

| river | gauge_name | peak_cm |
|---|---|---|
| Kaveri | Mettur | 310 |
| Narmada | Hoshangabad | 245 |

The query in brackets is the `GROUP BY` you already know: one row per river with its highest level. The `JOIN` then keeps the readings that match both the river and that level.

If two gauges on a river tie for the highest level, you get both. When we added a second Kaveri reading at 310 (gauge Erode), the join returned both Kaveri rows: Mettur 310 and Erode 310.

## In other databases

- **PostgreSQL:** the manual says it "recognizes functional dependency (allowing columns to be omitted from GROUP BY) only when a table's primary key is included in the GROUP BY list." ([PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html)).
- **PostgreSQL `any_value()`:** it "Returns an arbitrary value from the non-null input values." ([PostgreSQL aggregate functions](https://www.postgresql.org/docs/current/functions-aggregate.html)).
- **MySQL:** "If the ONLY_FULL_GROUP_BY SQL mode is enabled (which it is by default), MySQL rejects queries" with such columns, unless they depend on the grouped columns. `ANY_VALUE()` lets you keep the column on purpose ([MySQL handling of GROUP BY](https://dev.mysql.com/doc/refman/9.6/en/group-by-handling.html)). `ONLY_FULL_GROUP_BY` has been on by default since MySQL 5.7 ([upgrading to MySQL 5.7](https://dev.mysql.com/doc/mysql-installation-excerpt/5.7/en/upgrading-from-previous-series.html)).
- **SQLite:** bare columns and the `MIN()`/`MAX()` rule ([SQLite bare columns](https://www.sqlite.org/lang_select.html#bareagg)).

## What to remember

In SQLite, a column that isn't in `GROUP BY` and isn't aggregated takes its value from an arbitrary row of the group. Drop it or aggregate it, so the query means what it says and doesn't rely on SQLite's bare-column rule.
