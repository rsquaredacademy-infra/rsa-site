---
title: "Why does == np.nan find no rows in pandas?"
description: "On our float column, == np.nan gave False for every row, so the filter kept no rows. Use isna() to find missing values. It catches None too, not ''."
slug: pandas-equals-nan-empty-isna
language: python
kicker: PANDAS
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/pandas-equals-nan-empty-isna/cover.png
course:
  name: A taste of pandas
  url: https://app.rsquaredacademy.com/intro-python/a-taste-of-pandas
draft: false
---

# Why does == np.nan find no rows in pandas?

On our float column `pm25`, `== np.nan` gave `False` for all five rows, the missing ones included, so `sensors[sensors["pm25"] == np.nan]` kept no rows. Use `isna()` to find missing values:

```python
print(sensors[sensors["pm25"].isna()])
```

`isna()` gives `True` for each missing value, and the filter keeps those rows.

## See it happen

The example uses a small made-up table of five air-quality sensors. Two have no `pm25` reading. One has no zone, one has an empty zone `""`, and one has the text `"nan"` as its zone. Paste this into Python to try it yourself:

```python
import numpy as np
import pandas as pd

sensors = pd.DataFrame({
    "sensor": ["S1", "S2", "S3", "S4", "S5"],
    "pm25": [34.0, np.nan, 48.5, np.nan, 29.0],
    "zone": ["Park", None, "Harbor", "", "nan"],
})
print(sensors[sensors["pm25"] == np.nan])
```

Result on pandas 3.1.2 and 2.2.3:

```text
Empty DataFrame
Columns: [sensor, pm25, zone]
Index: []
```

Two rows have a missing `pm25`, and the filter found neither. `sensors[sensors["zone"] == None]` gave the same empty result.

With `isna()` (the line at the top), on pandas 3.1.2:

```text
  sensor  pm25 zone
1     S2   NaN  NaN
3     S4   NaN     
```

Both missing readings are found. On pandas 2.2.3 the zone of S2 prints as `None` instead of `NaN`.

## Why

In our run, even `np.nan == np.nan` printed `False`. The pandas guide on missing data says: "comparisons with np.nan always return False."

In our run, `sensors["pm25"] == np.nan` was a column of five `False` values, and a filter of all `False` keeps no rows. The guide adds that such a comparison "does not provide the same information as isna() or notna()."

`isna()` asks the right question: is this value missing? The guide says "isna() or notna() will also consider None a missing value."

## Try this yourself

Read a sales file into a pandas table and total it by category in [A taste of pandas](https://app.rsquaredacademy.com/intro-python/a-taste-of-pandas?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=pandas-equals-nan-empty-isna), a free lesson in our Introduction to Python course.

## Where the fix can go wrong

`isna()` finds missing values, not blank-looking text. On the zone column it finds only S2:

```python
print(sensors[sensors["zone"].isna()])
```

```text
  sensor  pm25 zone
1     S2   NaN  NaN
```

S4's empty text `""` and S5's text `"nan"` are ordinary strings. The pandas reference says: "NA values, such as None or numpy.NaN, gets mapped to True values. Everything else gets mapped to False values."

If those strings mean "no zone" in your data, turn them into real missing values first:

```python
clean = sensors["zone"].replace(["", "nan"], np.nan)
print(list(sensors.loc[clean.isna(), "sensor"]))
```

Result: `['S2', 'S4', 'S5']`.

- `isnull()` is the same method under another name: "DataFrame.isnull is an alias for DataFrame.isna." In our run both gave the same result.
- For the opposite, use `notna()`. `sensors[sensors["pm25"].notna()]` kept S1, S3 and S5.

## In other versions

- **pandas 2.2.3 and 3.1.2:** we ran this example on both, and every filter kept the same rows. Two things print differently. The `zone` column's type is `object` on 2.2.3 and `str` on 3.1.2. The missing zone of S2 prints as `None` on 2.2.3 and as `NaN` on 3.1.2.
- **pandas 3.0 release notes:** "Starting with pandas 3.0, a dedicated string data type is enabled by default", and for it "The missing value sentinel is always NaN (np.nan)" ([what's new in 3.0.0](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html)).
- **pandas documentation:** comparisons with missing values ([working with missing data](https://pandas.pydata.org/docs/user_guide/missing_data.html)), `isna()` ([DataFrame.isna](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isna.html)) and `isnull()` ([DataFrame.isnull](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isnull.html)).

## What to remember

In our run, `== np.nan` found none of the missing `pm25` values, so the filter came back empty. Use `isna()` to find missing values, and turn empty or placeholder text into real missing values first.
