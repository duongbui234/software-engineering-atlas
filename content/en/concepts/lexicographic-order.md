---
title: "Lexicographic Order"
description: "Comparing two words the way a dictionary does: the first differing letter decides, and if one word runs out first, it comes first."
tags: [algorithms, string]
type: note
region: Algorithms Region
lang: en
---

**Lexicographic order** compares two words by walking left to right to the first position where they differ; the word with the smaller letter in the alphabet is the smaller word. If one word runs out of letters before any difference appears, the shorter word (the prefix) comes first: `app` < `apple`.

This order is transitive, so checking that a list is sorted only takes comparing each adjacent pair. [[en/problems/verifying-an-alien-dictionary|Verifying an Alien Dictionary]] uses exactly that with an alien alphabet, while [[en/problems/alien-dictionary|Alien Dictionary]] goes the other way: from a sorted list, it recovers the alphabet.

Read more in [[en/posts/2026-11-26-neetcode-topological-sort|station 3: Topological Sort]].
