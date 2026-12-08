---
title: "Greedy Choice"
description: "At each step take the option that looks best right now and never revisit it; correct only when an argument shows the choice cannot lose the optimal answer."
tags: [algorithms, neetcode, greedy]
type: note
region: Algorithms Region
lang: en
---

Greedy means that at each step I take what looks best right now and move on, without retrying old choices the way [[en/concepts/backtracking|backtracking]] does. It is fast because it makes one pass, but it is only correct when there is an argument that the local choice never rules out the best answer. Take change for 6 with coins {1, 3, 4}: greedy takes 4 + 1 + 1 (three coins) while 3 + 3 needs only two, which is why [[en/problems/coin-change|Coin Change]] needs DP.

Read more in [[en/posts/2026-11-28-neetcode-greedy-array|MISC-03]].

Sometimes greedy is right and provable: [[en/problems/integer-break|Integer Break]] cuts only into pieces of 3 (plus one or two pieces of 2), and [[en/problems/best-time-to-buy-and-sell-stock-ii|Best Time to Buy and Sell Stock II]] adds up every rise between two consecutive days.

The usual proof is an [[en/concepts/exchange-argument|exchange argument]], as in [[en/problems/boats-to-save-people|Boats to Save People]] and [[en/problems/lemonade-change|Lemonade Change]]. [[en/problems/candy|Candy]] gives each child exactly its lower bound from two scans, and [[en/problems/dota2-senate|Dota2 Senate]] bans the opponent who acts soonest.
