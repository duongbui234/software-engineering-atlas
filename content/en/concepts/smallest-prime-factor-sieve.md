---
title: "Smallest Prime Factor Sieve"
description: "Precompute the smallest prime factor of every number up to V so that factoring one number takes O(log V)."
tags: [algorithms, math]
type: note
region: Algorithms Region
lang: en
---

I use this sieve when many numbers below one bound V must be factored. The table `spf[x]` holds the smallest prime factor of x: walk i from 2, and if `spf[i]` is still empty then i is prime, so write i into every multiple of i that has no value yet. Building the table takes O(V log log V) time and O(V) memory.

To factor v, repeat `p = spf[v]` and divide v by p until no p is left. Each division at least halves v, so it takes O(log v) steps instead of trial division up to √v.

Read more in [[en/problems/greatest-common-divisor-traversal|Greatest Common Divisor Traversal]], where the table merges indices by prime factor on [[en/posts/2026-11-27-neetcode-union-find|the Union-Find station]].

Source [cp-algorithms: Linear Sieve](https://cp-algorithms.com/algebra/prime-sieve-linear.html).
