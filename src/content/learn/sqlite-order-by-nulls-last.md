---
title: "How do I put NULL values last in SQLite ORDER BY?"
description: "SQLite sorts NULL before every other value, so ASC lists it first. Add NULLS LAST to move it to the end. In our test, empty text '' stayed first."
slug: sqlite-order-by-nulls-last
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sqlite-order-by-nulls-last/cover.png
course:
  name: Sort the rows
  url: https://app.rsquaredacademy.com/intro-sql/sort-the-rows
draft: false
---

# How do I put NULL values last in SQLite ORDER BY?

Add `NULLS LAST` after the sort direction:

```sql
SELECT book_id, title, pages
FROM books
ORDER BY pages ASC NULLS LAST;
```

SQLite treats `NULL` as smaller than every other value, so a plain `ASC` sort lists it first. `NULLS LAST` moves it to the end.

SQLite added `NULLS FIRST` and `NULLS LAST` in version 3.30.0, and we ran every query here on SQLite 3.49.1.

## See it happen

The examples use a small made-up table of five library books. Botany has no page count and no shelf code. Deltas has an empty shelf code, `''`. Paste these lines into a SQL editor to create it and try every query yourself:

```sql
CREATE TABLE books (book_id INTEGER, title TEXT, pages INTEGER, shelf_code TEXT);
INSERT INTO books VALUES
  (1, 'Atlas',     210, 'B2'),
  (2, 'Botany',    NULL, NULL),
  (3, 'Comets',    145, 'A1'),
  (4, 'Deltas',    320, ''),
  (5, 'Estuaries', 180, 'A3');
```

In the result tables, `NULL` marks a missing value and `''` marks empty text. Your SQL editor may show both as blank cells.

Sort the books by page count, shortest first:

```sql
SELECT book_id, title, pages
FROM books
ORDER BY pages ASC;
```

| book_id | title | pages |
|---|---|---|
| 2 | Botany | NULL |
| 3 | Comets | 145 |
| 5 | Estuaries | 180 |
| 1 | Atlas | 210 |
| 4 | Deltas | 320 |

Botany comes first, although it has no page count at all.

With `NULLS LAST` (the query at the top):

| book_id | title | pages |
|---|---|---|
| 3 | Comets | 145 |
| 5 | Estuaries | 180 |
| 1 | Atlas | 210 |
| 4 | Deltas | 320 |
| 2 | Botany | NULL |

## Why

SQLite's documentation says: "SQLite considers NULL values to be smaller than any other values for sorting purposes."

So `ASC` puts `NULL` first and `DESC` puts it last. In our run, `ORDER BY pages DESC` listed Botany last.

The same page gives the way out: `ASC NULLS LAST` or `DESC NULLS FIRST` changes where `NULL` goes.

## Try this yourself

Practice `ORDER BY` with `ASC` and `DESC` on a shop's product table in [Sort the rows](https://app.rsquaredacademy.com/intro-sql/sort-the-rows?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sqlite-order-by-nulls-last), a free lesson in our Intro to SQL course.

## Where the fix can go wrong

In our run, `NULLS LAST` moved Botany's `NULL` shelf code to the end, but Deltas, with the empty shelf code `''`, stayed before the other shelf codes:

```sql
SELECT book_id, title, shelf_code
FROM books
ORDER BY shelf_code ASC NULLS LAST;
```

| book_id | title | shelf_code |
|---|---|---|
| 4 | Deltas | '' |
| 3 | Comets | A1 |
| 5 | Estuaries | A3 |
| 1 | Atlas | B2 |
| 2 | Botany | NULL |

If your blank cells hold `''` as well as `NULL`, sort both last with a `CASE` expression:

```sql
SELECT book_id, title, shelf_code
FROM books
ORDER BY CASE WHEN shelf_code IS NULL OR shelf_code = '' THEN 1 ELSE 0 END,
         shelf_code ASC;
```

| book_id | title | shelf_code |
|---|---|---|
| 3 | Comets | A1 |
| 5 | Estuaries | A3 |
| 1 | Atlas | B2 |
| 2 | Botany | NULL |
| 4 | Deltas | '' |

The `CASE` gives blank rows a 1 and the others a 0, and 0 sorts before 1.

`NULLS LAST` needs SQLite 3.30.0 or later. Check your version with `SELECT sqlite_version();`. Ours printed `3.49.1`.

## In other databases

- **PostgreSQL:** the manual describes the opposite default: "null values sort as if larger than any non-null value; that is, NULLS FIRST is the default for DESC order, and NULLS LAST otherwise." `NULLS FIRST` and `NULLS LAST` work there too ([PostgreSQL sorting rows](https://www.postgresql.org/docs/current/queries-order.html)).
- **MySQL:** the manual says "NULL values are presented first if you do ORDER BY ... ASC and last if you do ORDER BY ... DESC", the same default as SQLite ([MySQL working with NULL values](https://dev.mysql.com/doc/refman/9.0/en/working-with-null.html)).
- **SQLite:** how `ORDER BY` treats `NULL` ([SQLite ORDER BY](https://www.sqlite.org/lang_select.html#orderby)) and the release that added `NULLS FIRST` and `NULLS LAST` ([SQLite 3.30.0](https://www.sqlite.org/releaselog/3_30_0.html)).

## What to remember

In SQLite, `NULL` sorts first under `ASC`. Add `NULLS LAST` to move it to the end. In our test it didn't move the empty text `''`, so sort that with a `CASE` expression.
