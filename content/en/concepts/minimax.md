---
title: "Minimax"
description: "Solve a two-player game by assuming both play optimally: one side maximizes and the other minimizes the same number."
tags: [algorithms, neetcode, game-theory]
type: note
region: Algorithms Region
lang: en
---

**Minimax** computes the value of a state by trying every move: on my turn take the largest value, on the opponent's turn take the smallest, counted as my score. When the two scores add up to a constant, counting from the player to move merges max and min into one (the negamax style), and that is exactly the [[en/concepts/score-difference|score difference]]. Plain minimax walks into the same state many times; memoizing on the state turns it into dynamic programming. It is different from the [[en/concepts/minimax-path|minimax path]], which is a path-finding problem, not a game.

I use it for [[en/problems/stone-game|Stone Game]], [[en/problems/stone-game-ii|Stone Game II]] and [[en/problems/stone-game-iii|Stone Game III]]. Read more in [[en/posts/2026-12-11-neetcode-game-dp|station DP-08: Game DP]].
