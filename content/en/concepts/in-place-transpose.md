---
title: "In-Place Transpose"
description: "Flip a square matrix across its diagonal by swapping a[i][j] with a[j][i] (only the upper triangle), no extra array needed; a 90° rotation is then just one more pass that reverses rows or columns."
tags: [algorithms, neetcode, matrices]
type: note
region: Algorithms Region
lang: en
---

I used to think rotating an image 90° meant building a whole new matrix and assigning `new[j][n-1-i] = old[i][j]`. There's a cheaper way: first flip the matrix across its main diagonal (transpose), by swapping each pair `a[i][j]` and `a[j][i]` for `i < j` only — the lower triangle is never touched, since swapping both directions would just flip it back. Once it's transposed, rotating clockwise 90° is just reversing each row; rotating counter-clockwise reverses each column instead of each row. Everything happens on the original array, with nothing extra allocated.

Read more in [[en/posts/2026-11-28-neetcode-matrices|MISC-06]].

A rectangular matrix cannot be swapped in place this way; see [[en/problems/transpose-matrix|Transpose Matrix]].
