---
title: "Binary Exponentiation"
description: "Compute a power by squaring the base and halving the exponent."
tags: ["algorithms"]
type: note
region: Algorithms Region
lang: en
---

I square the base as I move to each subsequent bit, yielding `x`, `x^2`, `x^4`, and `x^8`. A set bit selects a factor to multiply into the result, as in `x^13 = x^8 × x^4 × x`. Each round halves the remaining exponent, so the number of rounds grows logarithmically.

Read more in [[en/posts/2026-12-01-neetcode-arithmetic|Arithmetic]].
