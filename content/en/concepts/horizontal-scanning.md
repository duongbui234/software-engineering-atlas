---
title: "Horizontal Scanning"
description: "Take the first string as the candidate prefix, then shrink it against each string in turn until the strings run out or the prefix is empty."
tags: [algorithms, neetcode, strings]
type: note
region: Algorithms Region
lang: en
---

**Horizontal scanning** keeps a candidate prefix, starting as the whole first string. For each next string, I compare from the left up to the first mismatch and cut the prefix down to that point; an empty prefix ends the loop. In the worst case it is also O(S), but it reads each string in full before looking at the next, so a different string at the end of the list is found late: 998,001 comparisons in the example where [[en/concepts/vertical-scanning|vertical scanning]] needs 999. Keep the prefix length as an integer instead of slicing the string every round, so nothing gets copied for nothing.

I use it for [[en/problems/longest-common-prefix|Longest Common Prefix]]. Read more in [[en/posts/2026-12-11-neetcode-array-string-scans|station 11: Array and String Scans]].
