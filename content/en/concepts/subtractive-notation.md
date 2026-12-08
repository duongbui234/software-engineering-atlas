---
title: "Subtractive Notation"
description: "The Roman numeral convention where a smaller symbol right before a larger one is subtracted, so 4 is written IV instead of IIII."
tags: [algorithms, math]
type: note
region: Algorithms Region
lang: en
---

Roman numerals are not positional: X is always 10, wherever it stands. Most of a numeral is just the sum of its symbols, written from largest to smallest. **Subtractive notation** is the only exception: a smaller symbol right before a larger one is subtracted. Standard form allows only six such pairs: IV (4), IX (9), XL (40), XC (90), CD (400), CM (900). Because every "small then large" spot in standard form is one of those pairs, a reader only needs to compare each symbol with the next one: smaller means subtract, anything else means add. That comparison trusts the input to be in standard form; it reads `IM` as 999 even though 999 is written `CMXCIX`.

Read more in [[en/problems/roman-to-integer|Roman to Integer]].
