---
title: "Euclidean Algorithm"
description: "Find the greatest common divisor by replacing two numbers with the divisor and remainder until the remainder reaches zero."
tags: ["algorithms", "math"]
type: note
region: Algorithms Region
lang: en
---

The **Euclidean algorithm** finds the greatest common divisor of two positive integers. Each step replaces `(a, b)` with `(b, a % b)` until b is zero. The result is a. For example, `(20, 12) → (12, 8) → (8, 4) → (4, 0)` gives a GCD of 4.

If `a = q × b + r`, a number divides both a and b exactly when it divides both b and r. The replacement therefore preserves the set of common divisors. The remainder is smaller than the divisor, so the loop eventually stops. In at most two steps the divisor at least halves, so for two numbers bounded by V the algorithm takes O(1 + log V) steps and uses O(1) auxiliary space.

Read more in [[en/posts/2026-11-24-neetcode-linked-list|Linked List Pointers]], [[en/problems/insert-greatest-common-divisors-in-linked-list|Insert Greatest Common Divisors in Linked List]] and [[en/problems/greatest-common-divisor-of-strings|Greatest Common Divisor of Strings]].

Source [Euclid, Elements, Book VII, Proposition 2](https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html).

Rotating an array by following cycles takes exactly gcd(n, k) cycles: [[en/problems/rotate-array|Rotate Array]].
