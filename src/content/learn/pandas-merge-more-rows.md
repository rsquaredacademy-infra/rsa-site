---
title: "Why does pandas merge give me more rows than I started with?"
description: "A key that appears twice in the other table makes merge repeat your row, and missing keys match each other. Catch repeated keys with validate=\"many_to_one\" and drop missing keys first."
slug: pandas-merge-more-rows
language: python
kicker: PANDAS
datePublished: 2026-12-22
dateModified: 2026-12-22
cover: /learn/pandas-merge-more-rows/cover.png
course:
  name: Introduction to Python
  url: https://app.rsquaredacademy.com/intro-python
draft: true
---

# Why does pandas merge give me more rows than I started with?

When a key appears more than once in the table you merge in, `merge()` repeats your row once for every match. Missing keys also match each other in pandas. To catch repeated keys, ask pandas to check that the lookup table has one row per key:

```python
pd.merge(guests, rooms, on="badge_id", how="left", validate="many_to_one")
```

If a key repeats, this stops with an error instead of quietly adding rows. `validate` doesn't flag a missing key that appears only once on each side, so drop or fill missing keys in both tables first.

## See it happen

The example uses two small made-up tables: three conference guests, and a room list that was meant to give each badge one room. Paste this into Python to try it yourself:

```python
import pandas as pd

guests = pd.DataFrame({
    "badge_id": [101, 102, None],
    "name": ["Asha", "Ben", "Cara"],
})
rooms = pd.DataFrame({
    "badge_id": [101, 101, None, None],
    "room": ["Hall A", "Hall B", "Lab 1", "Lab 2"],
})
merged = pd.merge(guests, rooms, on="badge_id", how="left")
print(len(guests), len(merged))
```

Result: `3 5`. Three guests went in and five rows came out:

| badge_id | name | room |
|---|---|---|
| 101.0 | Asha | Hall A |
| 101.0 | Asha | Hall B |
| 102.0 | Ben | NaN |
| NaN | Cara | Lab 1 |
| NaN | Cara | Lab 2 |

Asha appears twice because badge 101 is in the room list twice. Cara appears twice because her badge is missing, and pandas matched it to both rows of the room list that have a missing badge.

## Why

A merge pairs each row with every row in the other table that has the same key. If a key appears twice in both tables, or once in one and twice in the other, every combination becomes a row. `how="left"` keeps every guest, but it doesn't stop a guest from being repeated.

pandas also matches missing keys with each other: when both key columns have missing values, those rows are paired. SQLite doesn't. In SQLite, `NULL = NULL` isn't true, so a `NULL` key matches nothing. The same two tables in a SQLite `LEFT JOIN` give 4 rows: Asha twice, Ben and Cara once each, and Cara gets no room.

## Try this yourself

Work with real pandas tables in our free [Introduction to Python](https://app.rsquaredacademy.com/intro-python?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=pandas-merge-more-rows) course.

## Where the fix can go wrong

`validate="many_to_one"` tells you the room list has repeated keys:

```text
MergeError: Merge keys are not unique in right dataset; not a many-to-one merge
```

To make the merge work, fix the room list so each badge appears once, and drop rows with no badge:

```python
clean = rooms.dropna(subset=["badge_id"]).drop_duplicates(subset=["badge_id"])
pd.merge(guests, clean, on="badge_id", how="left", validate="many_to_one")
```

Result: **3 rows**, one per guest. Asha gets Hall A, and Ben and Cara get no room.

- `drop_duplicates` keeps the first row for each key, here Hall A. That is a choice about your data. Check which row is the right one (the latest, the correct one) before you drop the others.
- Count the rows before and after every merge. If the count grows on a merge that should only add columns, a key repeats.

## In other versions

- **pandas 2.2.3 and 3.1.2:** we ran this example on both, with the same rows and the same error. In 3.1.2 the error message also lists the repeated keys.
- **pandas documentation:** repeated keys give "the Cartesian product of the associated data" ([merging guide](https://pandas.pydata.org/docs/user_guide/merging.html)); missing keys "will be matched against each other" and `validate` ([pandas.merge](https://pandas.pydata.org/docs/reference/api/pandas.merge.html)).
- **SQLite:** operators give `NULL` when an operand is `NULL`, so `NULL = NULL` isn't true ([SQLite expressions](https://www.sqlite.org/lang_expr.html)).

## What to remember

More rows after a merge means a key repeats in the other table, or missing keys matched each other. Use `validate="many_to_one"` to catch repeated keys, drop or fill missing keys in both tables, and fix the lookup table before you merge.
