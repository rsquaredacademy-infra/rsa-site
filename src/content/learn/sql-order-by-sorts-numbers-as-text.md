---
title: "Why does ORDER BY sort numbers as 1, 10, 2 in SQL?"
description: "Your numbers are stored as text, so SQL sorts them like words. Sort with CAST(column AS INTEGER) to get 1, 2, 3, 10, and see where the fix can go wrong."
slug: sql-order-by-sorts-numbers-as-text
language: sql
kicker: SQL
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/sql-order-by-sorts-numbers-as-text/cover.png
course:
  name: Sort the rows
  url: https://app.rsquaredacademy.com/intro-sql/sort-the-rows
draft: false
---

# Why does ORDER BY sort numbers as 1, 10, 2 in SQL?

The column holds the numbers as text, so SQL sorts them like words: character by character, and `'1'` comes before `'2'` whatever follows it. Sort by the number instead with `CAST`:

```sql
SELECT chapter_no, title
FROM chapters
ORDER BY CAST(chapter_no AS INTEGER);
```

On the small table below, that puts chapters 1, 2, 3, 10 and 11 in order.

## See it happen

The examples use a small made-up table of five book chapters. The chapter numbers are stored as text. Paste these lines into any SQL editor to create it and try every query yourself:

```sql
CREATE TABLE chapters (chapter_no TEXT, title TEXT);
INSERT INTO chapters VALUES
  ('1',  'Getting started'),
  ('2',  'Reading files'),
  ('10', 'Joining tables'),
  ('11', 'Writing reports'),
  ('3',  'Filtering rows');
```

Sort by the chapter number as it is stored:

```sql
SELECT chapter_no, title
FROM chapters
ORDER BY chapter_no;
```

Result: **5 rows, but 10 and 11 come before 2.**

| chapter_no | title |
|---|---|
| 1 | Getting started |
| 10 | Joining tables |
| 11 | Writing reports |
| 2 | Reading files |
| 3 | Filtering rows |

Sort by the number instead:

```sql
SELECT chapter_no, title
FROM chapters
ORDER BY CAST(chapter_no AS INTEGER);
```

Result: **5 rows in number order.**

| chapter_no | title |
|---|---|
| 1 | Getting started |
| 2 | Reading files |
| 3 | Filtering rows |
| 10 | Joining tables |
| 11 | Writing reports |

## Why

SQL sorts numbers and text in different ways. Numbers are sorted by their value. Text is sorted character by character, the way words are put in a dictionary. `'10'` and `'2'` are compared on their first characters, `'1'` and `'2'`, so `'10'` comes first.

To see how a column is stored in SQLite, ask for its type:

```sql
SELECT DISTINCT typeof(chapter_no)
FROM chapters;
```

Result: `text`. `CAST(chapter_no AS INTEGER)` turns each value into a number just for the sort, so `ORDER BY` compares 2 with 10, not `'2'` with `'10'`. The table itself doesn't change.

## Try this yourself

Practice sorting rows with `ORDER BY`, `ASC` and `DESC` in our free lesson: [Sort the rows](https://app.rsquaredacademy.com/intro-sql/sort-the-rows?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=sql-order-by-numbers-as-text).

## Where the fix can go wrong

`CAST` in SQLite doesn't stop when a value isn't a clean whole number. It quietly gives you a number anyway:

```sql
SELECT CAST('10A' AS INTEGER), CAST('abc' AS INTEGER),
       CAST('2.9' AS INTEGER), CAST('2.9' AS REAL);
```

Result: `10`, `0`, `2` and `2.9`.

- `'10A'` becomes 10: SQLite keeps the number at the start and drops the rest.
- `'abc'` becomes 0, so text with no number at the start sorts as if it were zero.
- `'2.9'` becomes 2 as an integer. If the column has decimals, use `CAST(chapter_no AS REAL)`.

When you can, store numbers in a number column (`INTEGER` or `REAL`) when you create the table. Then every query sorts them correctly without a `CAST`.

## In other databases

- **PostgreSQL:** `ORDER BY CAST(chapter_no AS INTEGER)` works, and so does the short form `ORDER BY chapter_no::integer` ([PostgreSQL type casts](https://www.postgresql.org/docs/current/sql-expressions.html#SQL-SYNTAX-TYPE-CASTS)).
- **MySQL:** `CAST` takes `SIGNED` or `UNSIGNED` for whole numbers, not `INTEGER`: `ORDER BY CAST(chapter_no AS UNSIGNED)` ([MySQL cast functions](https://dev.mysql.com/doc/refman/8.4/en/cast-functions.html)).
- **SQLite:** how text and numbers are sorted, and what `CAST` does with text that isn't a number ([SQLite data types](https://www.sqlite.org/datatype3.html), [SQLite CAST](https://www.sqlite.org/lang_expr.html#castexpr)).

## What to remember

If numbers sort as 1, 10, 2, they are stored as text. Sort with `CAST(column AS INTEGER)`, or `REAL` for decimals, and check for values that aren't clean numbers.
