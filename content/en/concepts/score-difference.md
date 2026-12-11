---
title: "Score Difference"
description: "In a two-player game where both play optimally, store the score difference of the player to move over the opponent instead of each player's score, so each state needs just one number."
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: note
region: Algorithms Region
lang: en
---

The **score difference** is the score of the player to move minus the opponent's score on the rest of the game. Because the two players swap roles after every move, the value of a move is what I take **minus** the opponent's score difference in the new state: `diff[i] = max(taken − diff[i + k])`. I do not need to know whose turn it is, and I do not need two tables for two players. The sign of the score difference in the starting state says who wins, or whether it is a tie.

I use it for [[en/problems/stone-game-iii|Stone Game III]] and [[en/problems/stone-game|Stone Game]]. Read more in [[en/posts/2026-12-11-neetcode-game-dp|station DP-08: Game DP]].
