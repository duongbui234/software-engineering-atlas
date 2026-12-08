---
title: "Next Opponent Ban"
description: "In a turn-based game where each turn removes one opponent, remove the opponent who acts soonest; keep each side in a queue of indices and push whoever just acted to the back with index + n."
tags: [algorithms, neetcode, greedy]
type: note
region: Algorithms Region
lang: en
---

When two sides act in a fixed order and each turn may remove one member of the other side, the best move is to remove the opponent who **acts soonest**, counted from my seat and wrapping around. The exchange argument: if I remove someone later, the soonest opponent is still there and can do anything the other one could, only earlier. It fits neatly in two [[en/concepts/queue|queues]] of indices: compare the two fronts; the smaller index acts first and removes the other, then rejoins the back of its queue with index `+ n` (its turn in the next round). Each comparison removes one person, so the total is O(n). It is a [[en/concepts/greedy-choice|greedy choice]].

Read more in [[en/problems/dota2-senate|Dota2 Senate]], on [[en/posts/2026-11-28-neetcode-greedy-grouping|station MISC-04]].
