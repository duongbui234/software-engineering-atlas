---
title: "Exchange Argument"
description: "A way to prove a greedy choice is safe: take any optimal answer, swap a few elements so it does exactly what greedy does, and show the answer gets no worse."
tags: [algorithms, neetcode, greedy]
type: note
region: Algorithms Region
lang: en
---

The **exchange argument** is the most common way to prove that a [[en/concepts/greedy-choice|greedy choice]] cannot lose the answer. I do not need to know what the optimal answer looks like. I only need to show this: take **any** optimal answer; if it differs from the greedy choice, swap a few elements so that it matches, and after the swap it is still valid and costs no more. Repeat at every step and you arrive at exactly the greedy answer.

In [[en/problems/boats-to-save-people|Boats to Save People]], if the heaviest person H does not share a boat with the lightest person L, move H's companion into L's boat: the boat {H, L} fits by assumption, and the companion's new boat still fits because L's old partner is no heavier than H. In [[en/problems/lemonade-change|Lemonade Change]], one `5 + 5 + 5` change is swapped for `10 + 5`, and the later use of that ten is swapped back for three fives.

When no swap keeps the answer intact, greedy is usually wrong, as with coins {1, 3, 4} in [[en/problems/coin-change|Coin Change]].

Read more in [[en/posts/2026-11-28-neetcode-greedy-grouping|MISC-04]].
