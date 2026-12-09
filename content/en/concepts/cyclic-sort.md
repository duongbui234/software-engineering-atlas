---
title: "Cyclic Sort"
description: "When values fall in a known range, use the indices themselves as the markers: value v belongs in cell v − 1, and every swap sends at least one value home."
tags: [algorithms, sorting]
type: note
region: Algorithms Region
lang: en
---

I used to think that to know "which numbers are present" I needed a separate [[en/concepts/hash-set|hash set]] or [[en/concepts/counting-array|counting array]]. When every value that matters lies in `[1, n]` and the array has exactly n cells, the input array already is that table: **value v belongs in cell v − 1**. Cyclic sort walks each cell i and, as long as `a[i]` is in range and its home `a[a[i] − 1]` does not already hold that value, swaps `a[i]` home. Out-of-range values (negatives, 0, anything above n) and duplicates stay where they are.

The `while` inside the `for` is still O(n): every swap puts at least one value in its home, and a value at home is never swapped away again, so there are at most n swaps in total. The stop test must compare **the value at home** (`a[a[i] − 1] !== a[i]`), not the index (`a[i] − 1 !== i`); comparing indices makes two duplicates swap back and forth forever. After the placing pass, the first cell with `a[i] ≠ i + 1` gives the smallest missing positive.

Read more in [[en/posts/2026-12-09-neetcode-in-place-sorting|Sorting and In-place Rearrangement]] and [[en/problems/first-missing-positive|First Missing Positive]].
