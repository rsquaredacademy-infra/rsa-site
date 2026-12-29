---
title: "Why does one missing value turn my pandas integers into floats?"
description: "A missing value is stored as NaN, a float, so pandas turns the whole integer column into float64. Use the nullable \"Int64\" type to keep whole numbers."
slug: pandas-nan-turns-integers-into-floats
language: python
kicker: PANDAS
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/pandas-nan-turns-integers-into-floats/cover.png
course:
  name: Introduction to Python
  url: https://app.rsquaredacademy.com/intro-python
draft: false
---

# Why does one missing value turn my pandas integers into floats?

pandas marks a missing number as `NaN`, and `NaN` is a float. A plain integer column can't hold it, so pandas turns the whole column into `float64`: 12 becomes 12.0. To keep whole numbers and still allow a gap, use the nullable integer type `"Int64"`, with a capital I:

```python
df["benches"] = df["benches"].astype("Int64")
```

## See it happen

The example uses a small made-up table of four parks and how many benches each has. One count is missing. Paste this into Python to try it yourself:

```python
import pandas as pd

df = pd.DataFrame({
    "park": ["Cedar", "Maple", "Oak", "Pine"],
    "benches": [12, 8, None, 15],
})
print(df)
print(df["benches"].dtype)
```

Result:

```text
    park  benches
0  Cedar     12.0
1  Maple      8.0
2    Oak      NaN
3   Pine     15.0
float64
```

Without the missing count, the same column is `int64`. One gap changes the type of every value.

Turning it back with `astype(int)` fails:

```python
df["benches"].astype(int)
```

Result: **an error**, `IntCastingNaNError: Cannot convert non-finite values (NA or inf) to integer`.

Use `"Int64"` instead:

```python
df["benches"].astype("Int64")
```

Result: `12, 8, <NA>, 15`, with the type `Int64`. The counts are whole numbers again, and the missing one is shown as `<NA>`.

## Why

A standard pandas integer column stores plain whole numbers and has no way to mark one as missing. pandas uses `NaN` for a missing number, and `NaN` is a floating-point value. So when a column of integers has a gap, pandas stores the whole column as floats.

`"Int64"` is a different type. It keeps whole numbers and marks a gap with `pd.NA` instead of `NaN`. The capital I matters: `"int64"`, in lower case, is the plain integer type and raises the same error as `int`.

## Try this yourself

Work with real pandas tables in our free [Introduction to Python](https://app.rsquaredacademy.com/intro-python?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=pandas-nan-integers-floats) course.

## Where the fix can go wrong

A common shortcut is `df["benches"].fillna(0).astype(int)`. It gives you integers, `12, 8, 0, 15`, but it also says the Oak park has 0 benches, which nobody knows. Every figure you calculate afterwards changes:

| | `"Int64"` (gap kept) | `fillna(0)` (gap made 0) |
|---|---|---|
| Values counted | 3 | 4 |
| Average benches | 11.67 | 8.75 |

Fill a gap with 0 only when 0 is the true value. Otherwise keep it missing with `"Int64"`.

- When you read a file, you can choose `"Int64"` for the column straight away: `pd.read_csv("parks.csv", dtype={"benches": "Int64"})`.

## In other versions

- **pandas 2.2.3 and 3.1.2:** we ran this example on both. The types, values and averages are the same. Only the error message is longer in 3.1.2, which adds a hint to cast to a type such as `'Int64'`.
- **pandas 3.0:** `NaN` and `NA` are now treated alike in the nullable and PyArrow-backed floating types; this doesn't change the integer column above ([pandas 3.0 release notes](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html)).
- **pandas documentation:** [nullable integer data type](https://pandas.pydata.org/docs/user_guide/integer_na.html) and [IntCastingNaNError](https://pandas.pydata.org/docs/reference/api/pandas.errors.IntCastingNaNError.html).

## What to remember

One missing value turns a pandas integer column into floats, because `NaN` is a float. Use `astype("Int64")`, capital I, to keep whole numbers with a gap, and fill gaps with 0 only when 0 is true.
