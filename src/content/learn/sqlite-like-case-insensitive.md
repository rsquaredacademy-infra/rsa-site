---
title: "Does LIKE ignore upper and lower case in SQLite?"
description: "By default, SQLite's LIKE ignores case only for the plain letters A to Z. A letter such as Ü must match its case. Use GLOB when case should count."
slug: sqlite-like-case-insensitive
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sqlite-like-case-insensitive/cover.png
course:
  name: Combine conditions
  url: https://app.rsquaredacademy.com/intro-sql/combine-conditions
draft: false
---

# Does LIKE ignore upper and lower case in SQLite?

Yes, but by default only for the plain English letters A to Z. In our run, `name LIKE 'bach'` matched `Bach`, `bach` and `BACH`. By default, a letter outside that range, such as `Ü`, must match its case exactly. When case should count, use `GLOB` instead:

```sql
SELECT entry_id, name
FROM composers
WHERE name GLOB 'Bach'
ORDER BY entry_id;
```

## See it happen

The examples use a small made-up table of five name entries, written in different cases. Paste these lines into a SQL editor to create it and try every query yourself:

```sql
CREATE TABLE composers (entry_id INTEGER, name TEXT);
INSERT INTO composers VALUES
  (1, 'Bach'),
  (2, 'bach'),
  (3, 'BACH'),
  (4, 'Über'),
  (5, 'über');
```

First, a plain English name:

```sql
SELECT entry_id, name
FROM composers
WHERE name LIKE 'bach'
ORDER BY entry_id;
```

Result: **3 rows**, `Bach`, `bach` and `BACH`. Case doesn't matter.

Now a name that starts with `Ü`:

```sql
SELECT entry_id, name
FROM composers
WHERE name LIKE 'über'
ORDER BY entry_id;
```

Result: **1 row**, `über`. The entry `Über` is left out, because its first letter is a capital.

With `GLOB 'Bach'` (the query at the top), the result is **1 row**, `Bach`.

## Why

SQLite's documentation says: "SQLite only understands upper/lower case for ASCII characters by default. The LIKE operator is case sensitive by default for unicode characters that are beyond the ASCII range."

ASCII covers the plain letters A to Z and a to z. Letters with accents or umlauts, such as `Ü`, are outside it.

`GLOB` matches case. The same page says: "GLOB is case sensitive, unlike LIKE." In our run, `name GLOB 'B*'` matched `Bach` and `BACH`, but not `bach`.

## Try this yourself

Practice `LIKE` patterns with `%` on a shop's product names in [Combine conditions](https://app.rsquaredacademy.com/intro-sql/combine-conditions?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sqlite-like-case-insensitive), a free lesson in our Intro to SQL course.

## Where the fix can go wrong

One workaround people try is to lower both sides. In the SQLite build we ran, it still missed `Über`:

```sql
SELECT entry_id, name
FROM composers
WHERE LOWER(name) LIKE 'über'
ORDER BY entry_id;
```

Result: **1 row**, `über`. In the SQLite build we ran, `SELECT lower('Über');` returned `Über`, unchanged. The SQLite documentation for `lower()` says: "To do case conversions on non-ASCII characters, load the ICU extension." With the ICU extension, `LIKE` also folds case for all Unicode letters.

- In our run, `WHERE name ILIKE 'bach'` stopped with `near "ILIKE": syntax error`.
- SQLite has a setting called `PRAGMA case_sensitive_like`, but its documentation says: "This pragma is deprecated and exists for backwards compatibility only. New applications should avoid using this pragma."

## In other databases

- **PostgreSQL:** "The key word ILIKE can be used instead of LIKE to make the match case-insensitive according to the active locale." The manual adds: "This is not in the SQL standard but is a PostgreSQL extension." `LIKE` there also follows the column's collation, and some collations are case-insensitive ([PostgreSQL pattern matching](https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE)).
- **MySQL:** text searches follow the collation. The manual says: "The default character set and collation are utf8mb4 and utf8mb4_0900_ai_ci, so nonbinary string comparisons are case-insensitive by default." ([MySQL case sensitivity in string searches](https://dev.mysql.com/doc/refman/8.4/en/case-sensitivity.html)).
- **SQLite:** `LIKE`, `GLOB` and the ICU note ([SQLite LIKE and GLOB](https://www.sqlite.org/lang_expr.html#like)), `lower()` ([SQLite core functions](https://www.sqlite.org/lang_corefunc.html#lower)) and the deprecated setting ([PRAGMA case_sensitive_like](https://www.sqlite.org/pragma.html#pragma_case_sensitive_like)).

## What to remember

By default, SQLite's `LIKE` ignores case for A to Z only. Use `GLOB` when case should count, and without the ICU extension don't rely on `LIKE` or `LOWER()` to fold accented capitals such as `Ü`.
