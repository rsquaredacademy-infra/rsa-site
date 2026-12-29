---
title: "Why does pandas groupby leave out rows with a missing key?"
description: "groupby drops rows whose group key is NaN, so totals come up short. Pass dropna=False to keep them as their own group, or label them first."
slug: pandas-groupby-drops-missing-keys
language: python
kicker: PANDAS
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/pandas-groupby-drops-missing-keys/cover.png
course:
  name: A taste of pandas
  url: https://app.rsquaredacademy.com/intro-python/a-taste-of-pandas
draft: false
---

# Why does pandas groupby leave out rows with a missing key?

By default, `groupby()` drops every row whose group key is missing (`NaN` or `None`), so those rows are in no group and your totals come up short. Pass `dropna=False` to keep them as a group of their own:

```python
df.groupby("region", dropna=False)["rain_mm"].sum()
```

## See it happen

The example uses a small made-up table of four rainfall readings. One reading has no region. Paste this into Python to try it yourself:

```python
import pandas as pd

df = pd.DataFrame({
    "region": ["Coast", "Hills", None, "Coast"],
    "rain_mm": [14, 22, 30, 6],
})
print(df["rain_mm"].sum())
```

Result: `72` mm in all.

Total by region:

```python
df.groupby("region")["rain_mm"].sum()
```

Result:

```text
region
Coast    20
Hills    22
```

The groups add up to 42 mm, not 72. The 30 mm reading with no region is gone, and there's no warning.

With `dropna=False`:

```python
df.groupby("region", dropna=False)["rain_mm"].sum()
```

Result:

```text
region
Coast    20
Hills    22
NaN      30
```

Now the groups add up to 72 mm again.

pandas also prints a `Name: rain_mm, dtype: int64` line under each result, left out here.

## Why

`dropna` is a setting of `groupby()`, and its default is `True`. With `True`, rows whose group key is missing are dropped. With `False`, the missing keys become a group of their own, and all of them go into that one group.

SQLite does the opposite. `GROUP BY` keeps rows with a `NULL` key and puts them together in one `NULL` group. Run the same table through SQLite and you get Coast 20, Hills 22 and a `NULL` group with 30. If you move from SQL to pandas, this is easy to miss.

## Try this yourself

Group a table and add up a column in our free Python lesson: [A taste of pandas](https://app.rsquaredacademy.com/intro-python/a-taste-of-pandas?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=pandas-groupby-drops-missing).

## Where the fix can go wrong

A group called `NaN` is hard to read in a report. If the table is for people, give the missing key a name first and then group:

```python
df.fillna({"region": "Unknown"}).groupby("region")["rain_mm"].sum()
```

Result: Coast 20, Hills 22, Unknown 30.

- Check your totals. If the sum of the groups is smaller than the column's total, some keys are missing.
- Don't confuse `dropna` with `observed`. pandas 3.0 changed the default of `observed`, which is about category levels with no rows. The `dropna` default is still `True`.

## In other versions

- **pandas 2.2.3 and 3.1.2:** we ran this example on both, with the same groups and totals.
- **pandas 3.0:** the default of `observed` in `groupby()` changed to `True` ([pandas 3.0 release notes](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html)).
- **pandas documentation:** `dropna` and how missing keys are grouped ([DataFrame.groupby](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html)).
- **SQLite:** "For the purposes of grouping rows, NULL values are considered equal" ([SQLite SELECT](https://www.sqlite.org/lang_select.html)).

## What to remember

`groupby()` drops rows with a missing key unless you pass `dropna=False`. Compare the sum of the groups with the column total, and name missing keys before a report.
