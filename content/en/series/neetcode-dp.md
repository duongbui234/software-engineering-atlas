---
title: "The NeetCode Line: Dynamic Programming"
description: "Eight stations covering one-dimensional recurrences, knapsack, grids, state machines, intervals, and game DP."
series: neetcode-dp
code: DP
region: Algorithms Region
draft: false
lang: en
stations:
  - name: "One-Dimensional Recurrences"
    concepts: ["DP State", "Recurrence Relation", "Memoization", "Rolling State"]
  - name: "Expanding Palindromes"
    concepts: ["Palindrome Center", "Palindrome Radius"]
  - name: "Knapsack and Coin Change"
    concepts: ["Knapsack State", "Knapsack Update Order", "0/1 Knapsack", "Unbounded Knapsack", "Coin Combinations", "Signed Subset-Sum Reduction", "Four-Square Theorem"]
  - name: "Word Break and Increasing Subsequences"
    concepts: ["Prefix Reachability", "Increasing Subsequence", "LIS Minimum Tail", "Lower Bound"]
  - name: "Grids and Two Strings"
    concepts: ["Grid Path DP", "Two-Sequence DP", "LCS Table", "Edit Operations"]
  - name: "State Machines and Memoized Search"
    concepts: ["State Machine DP", "Memoized DFS"]
  - name: "Interval DP and Pattern Matching"
    concepts: ["Interval DP", "Last Split Choice", "Pattern Matching DP"]
  - name: "Game DP"
    concepts: ["Score Difference", "Minimax", "Parity Strategy", "Suffix Sum"]
---

## If you are just starting

This line needs recursion and hash maps. Tree traversal on [[en/series/neetcode-link|the Linked Structures line]] helps you see each problem's recursion tree.

## One station, many problems

Each **station** is a *pattern*, a solving technique that repeats across several problems. The station's post teaches the technique through one anchor problem, then shows where each other problem uses it differently. Each published solution has **its own page** in [[en/problems/index|the NeetCode 250 problem set]], solved in depth in seven languages (TypeScript, Python, Go, Java, JavaScript, PHP, Rust), with complexity, measurements and common traps.

## Why this order

- **Stations 1–2** build the habit: write the recurrence, then store sub-results instead of recomputing them.
- **Stations 3–4** are take-or-skip problems: knapsack, coin change, word break, increasing subsequences.
- **Stations 5–7** go two-dimensional: tables over a grid or over two strings, buy-and-sell states, and DP over sub-ranges.
- **Station 8** is game DP: two players who both play optimally, where each state only stores the score difference of the player to move over the opponent, from taking stones at either end of a row to the state (i, M).

## Versions and sources

The solutions really run on **Node.js 24** (running `.ts` files directly), **Python 3.12**, **Go 1.25**, **Java 21** (`java File.java`, no `javac` needed), **PHP 8.2** and **Rust 1.99** (`rustc -O`, standard library only). A few problems have no Rust option on LeetCode (those built on node identity, like Clone Graph), so their pages have six languages. Timings change with the machine and the run; the ratios between approaches stay stable.

The problems belong to LeetCode; each problem page only restates the problem in my own words and links to it. The list and its groups come from the public data of [NeetCode 250](https://neetcode.io/practice/practice/neetcode250); grouping problems into stations is my own. The solutions, measurements and diagrams are my own.
