---
title: "Why is if x == \"a\" or \"b\" always true in Python?"
description: "Python reads x == \"a\" or \"b\" as (x == \"a\") or \"b\", and a non-empty string counts as true. Use x in (\"a\", \"b\") or repeat the comparison."
slug: python-if-x-equals-a-or-b-always-true
language: python
kicker: PYTHON
datePublished: 2027-01-01
dateModified: 2027-01-01
cover: /learn/python-if-x-equals-a-or-b-always-true/cover.png
course:
  name: "Conditions: if, elif, else"
  url: https://app.rsquaredacademy.com/intro-python/conditions
draft: false
---

# Why is `if x == "a" or "b"` always true in Python?

Python doesn't read it as "x is a or b". It reads `(x == "a") or "b"`, and `"b"` on its own is a non-empty string, which counts as true. So the condition passes for every value of `x`. Check against both values with `in`:

```python
if ticket in ("student", "senior"):
    print("Discount applies")
```

## See it happen

The example checks three made-up ticket types for a discount that only students and seniors get. Paste this into Python to try it yourself:

```python
for ticket in ["student", "senior", "adult"]:
    if ticket == "student" or "senior":
        print(ticket, "gets the discount")
```

Result: all three get the discount, the adult too.

```text
student gets the discount
senior gets the discount
adult gets the discount
```

Look at what the condition gives back for each ticket:

| ticket | `ticket == "student" or "senior"` | passes `if`? |
|---|---|---|
| student | `True` | yes |
| senior | `'senior'` | yes |
| adult | `'senior'` | yes |

With `in`:

| ticket | `ticket in ("student", "senior")` |
|---|---|
| student | `True` |
| senior | `True` |
| adult | `False` |

## Why

`==` binds more tightly than `or`. Python's own parser shows how it splits the line:

```python
import ast
print(ast.dump(ast.parse('ticket == "student" or "senior"', mode="eval").body))
```

Result on Python 3.12:

```text
BoolOp(op=Or(), values=[Compare(left=Name(id='ticket', ctx=Load()), ops=[Eq()], comparators=[Constant(value='student')]), Constant(value='senior')])
```

An `or` with two parts: the comparison `ticket == "student"` and the plain string `"senior"`.

`x or y` first looks at `x`. If `x` is true, its value is returned. If not, Python returns `y`, whatever `y` is. So for the adult ticket, `ticket == "student"` is `False`, and the whole condition returns `"senior"`.

An `if` then asks whether `"senior"` counts as true. Only `False`, `None`, zero and empty strings or containers count as false. Every other value, including any non-empty string, counts as true. So the `if` always passes.

## Try this yourself

Practice `if`, `elif` and `else` with `and` and `or` in our free Python lesson: [Conditions: if, elif, else](https://app.rsquaredacademy.com/intro-python/conditions?utm_source=www&utm_medium=article&utm_campaign=learn&utm_content=python-x-equals-a-or-b).

## Where the fix can go wrong

- **Use a tuple or a set after `in`, not one long string.** `ticket in "student senior"` checks for a piece of text inside the string, so `"dent"` would pass. `"dent" in ("student", "senior")` is `False`, as it should be.
- **The same trap with `and`.** `ticket != "student" and "senior"` returns `"senior"` for an adult ticket, which also counts as true. Write `ticket not in ("student", "senior")`.
- Writing the comparison twice also works: `ticket == "student" or ticket == "senior"`. With more than two values, `in` is shorter and easier to read.

Python 3.12 gives no warning for `x == "a" or "b"`. It is valid code that does something other than what it seems to say.

## Python documentation

- How `or` works and which values count as false: [Boolean operations](https://docs.python.org/3/reference/expressions.html#boolean-operations).
- How `in` works for tuples and for strings: [Membership tests](https://docs.python.org/3/reference/expressions.html#membership-test-operations).
- The order in which operators bind: [Operator precedence](https://docs.python.org/3/reference/expressions.html#operator-precedence).

## What to remember

`x == "a" or "b"` is always true, because `"b"` counts as true on its own. Write `x in ("a", "b")`, or `x == "a" or x == "b"`.
