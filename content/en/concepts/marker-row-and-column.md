---
title: "Marker Row And Column"
description: "Use the matrix's own row 0 and column 0 to remember which rows/columns must become zero, instead of a separate (row, col) set; one extra flag is needed for row 0, since cell (0,0) is already busy marking both row 0 and column 0."
tags: [algorithms, neetcode, matrices]
type: note
region: Algorithms Region
lang: en
---

I used to think this needed a `Set` of `(row, col)` coordinates holding zeros, scanned afterward to zero out each matching row and column. There's a way that needs no extra memory: scan the matrix once, and whenever `a[i][j] == 0`, mark it at `a[i][0]` and `a[0][j]` — the matrix becomes its own notebook. Cell `(0,0)` belongs to both row 0 and column 0 at once, so a separate flag `firstRowZero` has to remember whether row 0 originally held a zero, since the marking step can overwrite it. An easier-to-read variant keeps two flags, `firstRowZero` and `firstColZero`, captured before marking (the station post's code does this); both ways use only O(1) extra memory. After scanning the rest of the matrix by the marks in row 0/column 0 (skipping row 0 and column 0 themselves), column 0 is applied, then row 0 using the saved flag.

Read more in [[en/posts/2026-11-28-neetcode-matrices|MISC-06]].
