---
title: "Parity Strategy"
description: "When taking from either end of a row with an even number of elements, the first player can always keep every even-index element or every odd-index element."
tags: [algorithms, neetcode, game-theory]
type: note
region: Algorithms Region
lang: en
---

The **parity strategy** colors the elements alternately by index. When the number of remaining elements is even, the two ends have different colors, so the first player picks a color; after that move, both ends have the other color, so the opponent must take that color. So the first player collects a whole color of their choice. If the two colors have different totals, the first player always wins. The argument only says who wins, not by how many points; for the margin you still need [[en/concepts/interval-dp|interval DP]].

I use it for [[en/problems/stone-game|Stone Game]]. Read more in [[en/posts/2026-12-11-neetcode-game-dp|station DP-08: Game DP]].
