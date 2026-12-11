---
title: "The NeetCode Line: Mixed Techniques"
description: "Nine stations covering backtracking, greedy algorithms, intervals, math, geometry, and bit manipulation."
series: neetcode-misc
code: MISC
region: Algorithms Region
draft: false
lang: en
stations:
  - name: "Backtracking: Subsets and Combinations"
    concepts: ["Backtracking", "Choice Tree", "Start Index", "Duplicate Skipping", "Bit Contribution"]
  - name: "Backtracking: Permutations and Search"
    concepts: ["Used Marker", "Visit-and-Restore", "Conflict Sets", "Symmetry Pruning"]
  - name: "Greedy on Arrays"
    concepts: ["Greedy Choice", "Kadane's Algorithm", "Farthest Reach", "Jump Layers", "Restart Argument", "Circular Subarray"]
  - name: "Greedy Grouping"
    concepts: ["Smallest-First Grouping", "Last Occurrence Boundary", "Safe Candidate Filter", "Open Count Range", "Exchange Argument", "Two-Pass Neighbor Constraints", "Next Opponent Ban"]
  - name: "Intervals"
    concepts: ["Interval Overlap", "Interval Merging", "Earliest End First", "Sweep Line", "Difference Array"]
  - name: "Matrices"
    concepts: ["In-Place Transpose", "Boundary Shrinking", "Marker Row And Column", "Axis-Aligned Square Counting"]
  - name: "Arithmetic"
    concepts: ["Digit Decomposition", "Carry Propagation", "Digit-Square Cycle", "Binary Exponentiation", "Overflow Guard", "Bijective Numeration", "String Commutation", "Subtractive Notation"]
  - name: "Bit Manipulation"
    concepts: ["XOR Cancellation", "Clear Lowest Set Bit", "Bit Count Recurrence", "Fixed-Width Bits", "Bitwise Carry", "Common Bit Prefix", "Bit Deposit"]
  - name: "Backtracking with Buckets"
    concepts: ["Bucket Filling", "Empty Bucket Pruning", "Largest-First Ordering", "Subset Bitmask DP"]
---

## If you are just starting

The stations on this line are fairly independent of each other; backtracking uses recursion, intervals use sorting.

## One station, many problems

Each **station** is a *pattern*, a solving technique that repeats across several problems. The station's post teaches the technique through one anchor problem, then shows where each other problem uses it differently. Each published solution has **its own page** in [[en/problems/index|the NeetCode 250 problem set]], solved in depth in seven languages (TypeScript, Python, Go, Java, JavaScript, PHP, Rust), with complexity, measurements and common traps.

## Why this order

- **Stations 1–2** are backtracking: try, go deeper, then undo the choice.
- **Stations 3–5** are greedy and intervals: proving why a local choice is still optimal, sorting by start or by end.
- **Stations 6–8** are small tricks: walking a matrix, arithmetic without overflow, and working bit by bit.
- **Station 9** drops each item into one of k buckets with the same target; largest-first ordering, empty bucket pruning and skipping buckets with the same load cut the node count sharply, while subset bitmask DP solves it steadily in O(n · 2ⁿ).

## Versions and sources

The solutions really run on **Node.js 24** (running `.ts` files directly), **Python 3.12**, **Go 1.25**, **Java 21** (`java File.java`, no `javac` needed), **PHP 8.2** and **Rust 1.99** (`rustc -O`, standard library only). A few problems have no Rust option on LeetCode (those built on node identity, like Clone Graph), so their pages have six languages. Timings change with the machine and the run; the ratios between approaches stay stable.

The problems belong to LeetCode; each problem page only restates the problem in my own words and links to it. The list and its groups come from the public data of [NeetCode 250](https://neetcode.io/practice/practice/neetcode250); grouping problems into stations is my own. The solutions, measurements and diagrams are my own.
