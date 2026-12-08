---
title: "Two-Pass Neighbor Constraints"
description: "When each element is constrained by its left and right neighbors, handle the left rule in a forward pass, the right rule in a backward pass, and take the max."
tags: [algorithms, neetcode, greedy]
type: note
region: Algorithms Region
lang: en
---

A rule like "higher than a neighbor means more than that neighbor" chains through everything before and after, so one scan is not enough. Split the rule in two: the left-to-right pass looks only at the left neighbor and records the minimum `left[i]`; the right-to-left pass looks only at the right neighbor and records `right[i]`. Each number is a lower bound every valid answer must reach, and `max(left[i], right[i])` satisfies both rules, so the total is the smallest possible. O(n) time; for slope-shaped constraints it shrinks to O(1) memory by counting the lengths of rising and falling runs. Same two-pass shape as [[en/concepts/prefix-and-suffix-products|Prefix and Suffix Products]].

Read more in [[en/problems/candy|Candy]], on [[en/posts/2026-11-28-neetcode-greedy-grouping|station MISC-04]].
