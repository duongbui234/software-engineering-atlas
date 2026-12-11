---
title: "Suffix Sum"
description: "The sum of the elements from index i to the end of the array; knowing what remains, my share follows from the opponent's share."
tags: [algorithms, neetcode, arrays]
type: note
region: Algorithms Region
lang: en
---

The **suffix sum** `suffix[i]` is the sum from index i to the end, computed once from the end of the array: `suffix[i] = suffix[i + 1] + a[i]`. It mirrors the [[en/concepts/prefix-sum|prefix sum]]. In a game that takes stones from the front of a row, what remains is always a suffix, so the best score of the player to move is `suffix[i]` minus the opponent's best score on the rest, with no separate table per player.

I use it for [[en/problems/stone-game-ii|Stone Game II]]. Read more in [[en/posts/2026-12-11-neetcode-game-dp|station DP-08: Game DP]].
