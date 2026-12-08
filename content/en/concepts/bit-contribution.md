---
title: "Bit Contribution"
description: "Count each bit separately: ask how many times bit b contributes to the total, multiply by 2ᵇ, then add the bits up."
tags: [algorithms, bits]
type: note
region: Algorithms Region
lang: en
---

When a problem asks for the total of a bitwise operation (XOR, OR, AND) over a huge number of groups, listing every group often takes 2ⁿ steps. **Counting contributions bit by bit** changes the question: bits do not affect each other, so for each bit b I only need to count how many groups have bit b in their result, then add `number of groups · 2ᵇ`. For the XOR total over all subsets, any bit present in the array is set in exactly half of the subsets, so the answer is `OR · 2ⁿ⁻¹`. This works because XOR, OR and AND treat each bit column on its own; it does not carry over directly to addition, where a carry spills into the next column.

Read more in [[en/problems/sum-of-all-subset-xor-totals|Sum of All Subset XOR Totals]].
