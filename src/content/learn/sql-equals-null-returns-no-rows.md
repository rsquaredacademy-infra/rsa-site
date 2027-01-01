---
title: "Why does = NULL return no rows in SQL?"
description: "Use IS NULL instead of = NULL in SQL. See why comparisons with NULL return no rows, how <> and NOT IN hit the same trap, and how to fix them."
slug: sql-equals-null-returns-no-rows
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sql-equals-null-returns-no-rows/cover.png
course:
  name: Where values are missing
  url: https://app.rsquaredacademy.com/intro-sql/where-values-are-missing
draft: false
---

# Why does = NULL return no rows in SQL?

Replace `= NULL` with `IS NULL` to find rows with missing values, and replace `<> NULL` with `IS NOT NULL` to find rows that have a value. In SQL, `NULL` stands for an unknown value, so `= NULL` is never true and `WHERE` drops every row.

```sql
SELECT parcel_id, delivered_on
FROM parcels
WHERE delivered_on IS NULL
ORDER BY parcel_id;
```

On the small table below, that query returns the 3 parcels that have no delivery date yet.

## See it happen

The examples use a small made-up table of six parcels. Some have no delivery date yet, and one has no customer name. Paste these lines into any SQL editor to create it and try every query yourself:

```sql
CREATE TABLE parcels (parcel_id TEXT, customer TEXT, delivered_on TEXT);
INSERT INTO parcels VALUES
  ('P-101', 'Asha', '2026-03-02'),
  ('P-102', 'Ben',  NULL),
  ('P-103', 'Asha', NULL),
  ('P-104', 'Chen', '2026-03-04'),
  ('P-105', NULL,   '2026-03-05'),
  ('P-106', 'Dev',  NULL);
```

| parcel_id | customer | delivered_on |
|---|---|---|
| P-101 | Asha | 2026-03-02 |
| P-102 | Ben | NULL |
| P-103 | Asha | NULL |
| P-104 | Chen | 2026-03-04 |
| P-105 | NULL | 2026-03-05 |
| P-106 | Dev | NULL |

Three parcels have no `delivered_on`. If you filter for them with `= NULL`:

```sql
SELECT parcel_id, delivered_on
FROM parcels
WHERE delivered_on = NULL
ORDER BY parcel_id;
```

Result: **0 rows** (empty).

Switch `= NULL` to `IS NULL`:

```sql
SELECT parcel_id, delivered_on
FROM parcels
WHERE delivered_on IS NULL
ORDER BY parcel_id;
```

Result: **3 rows**.

| parcel_id | delivered_on |
|---|---|
| P-102 | NULL |
| P-103 | NULL |
| P-106 | NULL |

## Why

`NULL` means "unknown." It is not zero and not an empty text string; it marks a missing value.

A comparison with something unknown is neither true nor false. Even when `delivered_on` is `NULL`, `delivered_on = NULL` evaluates to `NULL` (unknown), because SQL cannot tell whether two unknown values are equal.

`WHERE` keeps only rows where the condition is true. Rows that evaluate to false or unknown are dropped, so `= NULL` drops every row. `IS NULL` checks whether a cell is missing and always returns true or false.

## Try this yourself

Practice finding, counting, and labeling missing values in our free lesson: [Where values are missing](https://app.rsquaredacademy.com/intro-sql/where-values-are-missing?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sql-equals-null).

## The same trap in two other places

### `<> 'value'` leaves out rows with NULL

Suppose you want every parcel except the one delivered on 2026-03-02:

```sql
SELECT parcel_id, delivered_on
FROM parcels
WHERE delivered_on <> '2026-03-02'
ORDER BY parcel_id;
```

Result: **2 rows** (`P-104` and `P-105`), not 5. The three parcels with `NULL` in `delivered_on` disappear because `NULL <> '2026-03-02'` is unknown. To include them, add `OR delivered_on IS NULL` inside parentheses: `WHERE (delivered_on <> '2026-03-02' OR delivered_on IS NULL)`, which returns all **5 rows**.

### `NOT IN` with a NULL in the list

In real work the list after `NOT IN` usually comes from a subquery, such as `NOT IN (SELECT customer FROM blocked_customers)`, and one missing value in that column is enough to empty the result. Here is the same thing with the list written out:

```sql
SELECT parcel_id, customer
FROM parcels
WHERE customer NOT IN ('Asha', NULL)
ORDER BY parcel_id;
```

Result: **0 rows**. SQL evaluates `customer <> 'Asha' AND customer <> NULL`. Because `customer <> NULL` is unknown, the `AND` is never true, so every row is dropped. That includes the rows with a known customer name. Removing `NULL` from the list returns **3 rows** (`P-102`, `P-104` and `P-106`), while still leaving out `P-105`, the parcel with no customer name.

## In other databases

This behavior is the same in SQLite, PostgreSQL, and MySQL. In all three, ordinary comparison operators (`=`, `<>`, `!=`) yield `NULL` when either operand is `NULL`, `WHERE` keeps only rows that evaluate to true, and `IS NULL` and `IS NOT NULL` test for missing values. See the official documentation for [SQLite](https://www.sqlite.org/lang_expr.html), [PostgreSQL](https://www.postgresql.org/docs/current/functions-comparison.html), and [MySQL](https://dev.mysql.com/doc/refman/9.0/en/working-with-null.html).

## What to remember

Use `IS NULL` and `IS NOT NULL` to test for missing values, and check for `NULL` whenever you filter with `<>` or `NOT IN`.
