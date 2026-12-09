---
title: "In-place sorting and rearrangement: Sort Colors, Sort an Array, First Missing Positive and Rotate Array"
description: "Station 8 of the NeetCode Arrays and Strings line: rearrange an array on top of itself with O(1) extra memory by writing down the sorted regions first, then swapping only in ways that keep those regions true."
date: 2026-12-09T10:00:00+07:00
tags: [algorithms, neetcode, sorting]
type: learn
level: intermediate
series: neetcode-arr
part: 8
draft: false
lang: en
sources:
  - https://leetcode.com/problems/sort-colors/
  - https://leetcode.com/problems/sort-an-array/
  - https://leetcode.com/problems/first-missing-positive/
  - https://leetcode.com/problems/rotate-array/
  - https://cs.fit.edu/~pkc/classes/writing/papers/bentley93engineering.pdf
---

> [!tldr] Quick read
> - Pattern: rearrange an array **in place**, using only a few index variables beyond the array. There is nowhere to park anything, so the only move is swapping two cells.
> - The shared method: first write down the **regions** of the array and what always holds in each ([[en/concepts/loop-invariant|loop invariant]]), then make every swap shrink the unscanned region while the other regions stay true.
> - Sort Colors (the anchor): three pointers split the array into a 0 region, a 1 region, an unscanned region and a 2 region ([[en/concepts/three-way-partition|three-way partition]]). One pass, O(n), O(1).
> - Sort an Array: needs O(n log n) on **every** input, including an array of all-equal values. Heap sort does it in place; two-way quicksort collapses to O(n²) on all-duplicate arrays, even with a random pivot.
> - First Missing Positive uses the indices as markers: value v goes to cell v − 1 ([[en/concepts/cyclic-sort|Cyclic Sort]]). Rotate Array rotates with three reversals ([[en/concepts/reversal-rotation|Reversal Rotation]]).

> [!info] Context
> Station 8 of [[en/series/neetcode-arr|the NeetCode line: Arrays and Strings]], the first station of the NeetCode 250 additions after [[en/posts/2026-11-23-neetcode-monotonic-stack|station 7: Monotonic Stack]]. [[en/posts/2026-11-23-neetcode-two-pointers|Station 4, two pointers]], walked two indices in from the ends of an array; this station uses up to three indices and has them *swap* elements instead of only reading them. All you need is loops, arrays and swapping two elements.

> [!abstract]- Quick glossary for this post (click to open)
> - **In place**: the algorithm edits the input array directly and uses only O(1) extra memory: a few variables, no helper array of size n.
> - **Loop invariant**: a statement that holds before and after every iteration. See [[en/concepts/loop-invariant|Loop Invariant]].
> - **Pivot**: the element quicksort picks to split the array into a part smaller than it and a part larger.
> - **Heap**: a binary tree stored in an array where every parent is greater than or equal to its children. See [[en/concepts/heap|Heap]] and [[en/concepts/heapify|Heapify]].
> - **Stable**: two equal elements keep their original order after sorting. See [[en/concepts/stable-sort|Stable Sort]].

## Picture it first: tidying a bookshelf with no table to put books on

I have to reorganize a long bookshelf, but there is no table or box to set books down on. The only thing I can do is pull out two books and swap them. To keep track, I clip a few paper clips onto the shelf as markers: left of this clip, the books are done; between these two clips, I have not looked yet. Every swap moves one clip, and the promise about each stretch of shelf still holds.

| Everyday life | Concept |
|---|---|
| No table to park books, only swap two at a time | in-place algorithm, O(1) extra memory |
| Paper clips marking the borders between stretches | the indices `lo`, `mid`, `hi` |
| The promise "left of this clip, every book is red" | [[en/concepts/loop-invariant\|loop invariant]] |
| Split books by three cover colors in one pass | [[en/concepts/three-way-partition\|three-way partition]]: Sort Colors |
| Numbered books, book v goes to slot v | [[en/concepts/cyclic-sort\|Cyclic Sort]]: First Missing Positive |
| Shift the whole row right by k slots by flipping it | [[en/concepts/reversal-rotation\|Reversal Rotation]]: Rotate Array |
| Sort the whole shelf by number in a guaranteed number of steps | heap sort: Sort an Array |

```mermaid
flowchart TB
  A["must edit the array<br/>in place"] --> B["only a few<br/>kinds of value?"]
  B -->|"yes"| C["partition<br/>into regions"]
  B -->|"no"| D["values lie<br/>in 1..n?"]
  D -->|"yes"| E["put v in cell v − 1"]
  D -->|"no"| F["only shift the<br/>whole block?"]
  F -->|"yes"| G["three reversals"]
  F -->|"no"| H["heap sort:<br/>O(n log n) every case"]
```

## The problem: with no spare room, it is easy to lose track

With a copy, every one of these problems is easy: copy the array out, sort the copy, copy it back. But all four problems ask me to edit the array on top of itself, or (First Missing Positive) to use O(1) extra memory. I used to think "in place" was just tidy memory saving. It turns out the hard part is elsewhere: every swap can pull an element I have **not looked at** into a spot I already walked past. Without knowing exactly which stretch is settled, I either skip that element or look at it twice.

So the whole station comes down to one habit: **write down the regions before writing the loop**.

## How it works

### Anchor problem Sort Colors: three pointers, four regions

The array holds only 0, 1 and 2 (three colors). I keep three indices and four regions:

```text
[0, lo)      all 0
[lo, mid)    all 1
[mid, hi]    unscanned
(hi, n)      all 2
```

Each step looks at `a[mid]`, the first element of the unscanned region:

| `a[mid]` | What to do | Why the regions stay correct |
|---|---|---|
| 0 | swap `a[lo]` with `a[mid]`, increment both `lo` and `mid` | the old `lo` cell belongs to the 1 region (or is `mid` itself), so what lands at `mid` is a 1 already scanned |
| 1 | increment `mid` | the 1 is already in place; the 1 region grows by one cell |
| 2 | swap `a[mid]` with `a[hi]`, decrement `hi`, **leave `mid` alone** | what lands at `mid` came from the unscanned region, so the next step has to look at it |

The unscanned region loses exactly one cell per step, so the loop runs exactly n steps. When `mid > hi`, the unscanned region is empty and the other three cover the array in the order 0, 1, 2. This is Dijkstra's "Dutch national flag" problem (three colors: red, white, blue).

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-in-place-sorting/three-pointer-walk.en.html" title="Three pointers sort three colors in a six-element array" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Sort Colors on <code>[2,0,2,1,1,0]</code>: each step looks at exactly one cell of the unscanned region, and six steps finish the job.</span><a href="../diagrams/neetcode-in-place-sorting/three-pointer-walk.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### The shared template

```text
1. Write the regions of the array and what always holds in each.
2. Initialize the indices so every "done" region is empty.
3. Each step: look at one element, swap it into its region,
   move the indices so the unscanned region shrinks and the others stay true.
4. When the unscanned region is empty, read the answer off the regions.
```

The other three problems follow the same habit; they differ only in how they split the regions and in the swap step.

### Four problems, four ways to split the regions

| Problem | What is different |
|---|---|
| [[en/problems/sort-colors\|Sort Colors]] | The anchor. Three pointers, four regions, one pass. A swap with `hi` does not advance `mid`. |
| [[en/problems/sort-an-array\|Sort an Array]] | Arbitrary values, O(n log n) needed on every input. Heap sort: heap region at the front, sorted region at the back; each step swaps the heap root to the back and sifts the new root down. |
| [[en/problems/first-missing-positive\|First Missing Positive]] | The indices are the markers: value v in `[1, n]` goes to cell v − 1. After the placing pass, the first cell with `a[i] ≠ i + 1` gives the answer. |
| [[en/problems/rotate-array\|Rotate Array]] | No comparisons at all, just moving whole blocks: reverse the whole array, reverse the first k elements, reverse the rest. |

**Sort an Array** forbids built-in sort functions and asks for O(n log n). I used to think quicksort with a random pivot was safe enough. It turns out a random pivot only defends against already-sorted input. On an array of all-equal values, Lomuto-style two-way partitioning pushes every element equal to the pivot to one side, so each round removes just one element, wherever the pivot lands. The station's measurement file logged 2134 ms for that quicksort on 50,000 copies of 7, against 1.5 ms for heap sort. There are two fixes: partition three ways like the anchor (the "equal to pivot" part never needs another look), or use an algorithm that guarantees O(n log n), such as heap sort or merge sort. Heap sort runs in place but is not [[en/concepts/stable-sort|stable]]; merge sort is stable but needs O(n) extra memory for the merge step. The problem page compares all three.

**First Missing Positive** asks for O(n) time and O(1) memory, which rules out a hash set. The key: for an array of length n, the answer lies in `[1, n + 1]`, because n cells hold at most n distinct positive numbers. So only values in `[1, n]` are worth keeping, and each of them already has a "home" cell in the array itself. The inner `while` looks like O(n²), but every swap sends at least one value home, so the total number of swaps is at most n.

**Rotate Array** rotates right by k steps. Reversing the whole array brings the tail to the front but flips both blocks backwards; reversing each block on its own turns them back the right way. Remember to take `k %= n` first, because k can exceed n.

## Runnable example

Each file solves all four problems and runs 18 cases of its own, including a one-color array, an array missing color 1, duplicates in First Missing Positive and `k > n` in Rotate Array. The TypeScript and JavaScript versions also time random-pivot two-way quicksort against heap sort on an all-equal array.

Download [TypeScript](../code/neetcode-in-place-sorting/station.ts), [Python](../code/neetcode-in-place-sorting/station.py), [Go](../code/neetcode-in-place-sorting/station.go), [Java](../code/neetcode-in-place-sorting/station.java), [JavaScript](../code/neetcode-in-place-sorting/station.js), [PHP](../code/neetcode-in-place-sorting/station.php) or [Rust](../code/neetcode-in-place-sorting/station.rs). The tabs show only the anchor problem.

```ts
function swap(a: number[], i: number, j: number): void {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// 75. Sort Colors (anchor): [0, lo) is 0, [lo, mid) is 1, [mid, hi] unscanned, (hi, n) is 2.
function sortColors(a: number[]): void {
  let lo = 0, mid = 0, hi = a.length - 1;
  while (mid <= hi) {
    if (a[mid] === 0) swap(a, lo++, mid++);
    else if (a[mid] === 1) mid++;
    else swap(a, mid, hi--); // don't advance mid: the value that just arrived is unscanned
  }
}
```
```py
def sort_colors(a: list[int]) -> None:  # 75, anchor
    # [0, lo) is 0, [lo, mid) is 1, [mid, hi] unscanned, (hi, n) is 2
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1  # don't advance mid: the value that just arrived is unscanned
```
```go
// 75. Sort Colors (anchor): [0, lo) is 0, [lo, mid) is 1, [mid, hi] unscanned, (hi, n) is 2.
func sortColors(a []int) {
	lo, mid, hi := 0, 0, len(a)-1
	for mid <= hi {
		switch a[mid] {
		case 0:
			a[lo], a[mid] = a[mid], a[lo]
			lo++
			mid++
		case 1:
			mid++
		default:
			a[mid], a[hi] = a[hi], a[mid]
			hi-- // don't advance mid: the value that just arrived is unscanned
		}
	}
}
```
```java
static void swap(int[] a, int i, int j) {
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
}

// 75. Sort Colors (anchor): [0, lo) is 0, [lo, mid) is 1, [mid, hi] unscanned, (hi, n) is 2.
static void sortColors(int[] a) {
    int lo = 0, mid = 0, hi = a.length - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a, lo++, mid++);
        else if (a[mid] == 1) mid++;
        else swap(a, mid, hi--); // don't advance mid: the value that just arrived is unscanned
    }
}
```
```js
function swap(a, i, j) {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// 75. Sort Colors (anchor): [0, lo) is 0, [lo, mid) is 1, [mid, hi] unscanned, (hi, n) is 2.
function sortColors(a) {
  let lo = 0, mid = 0, hi = a.length - 1;
  while (mid <= hi) {
    if (a[mid] === 0) swap(a, lo++, mid++);
    else if (a[mid] === 1) mid++;
    else swap(a, mid, hi--); // don't advance mid: the value that just arrived is unscanned
  }
}
```
```php
function swapAt(array &$a, int $i, int $j): void
{
    [$a[$i], $a[$j]] = [$a[$j], $a[$i]];
}

// 75. Sort Colors (anchor): [0, lo) is 0, [lo, mid) is 1, [mid, hi] unscanned, (hi, n) is 2.
function sortColors(array &$a): void
{
    $lo = 0;
    $mid = 0;
    $hi = count($a) - 1;
    while ($mid <= $hi) {
        if ($a[$mid] === 0) {
            swapAt($a, $lo++, $mid++);
        } elseif ($a[$mid] === 1) {
            $mid++;
        } else {
            swapAt($a, $mid, $hi--); // don't advance mid: the value that just arrived is unscanned
        }
    }
}
```
```rs
// 75. Sort Colors (anchor): [0, lo) is 0, [lo, mid) is 1, [mid, hi] unscanned, (hi, n) is 2.
fn sort_colors(a: &mut [i32]) {
    let (mut lo, mut mid, mut hi) = (0usize, 0usize, a.len());
    // hi is an open bound here: (hi − 1) is the last unscanned cell, so the usize never goes negative on an empty array
    while mid < hi {
        match a[mid] {
            0 => {
                a.swap(lo, mid);
                lo += 1;
                mid += 1;
            }
            1 => mid += 1,
            _ => {
                hi -= 1;
                a.swap(mid, hi); // don't advance mid: the value that just arrived is unscanned
            }
        }
    }
}
```

```text
$ node station.ts
n=50000 all 7s, random-pivot two-way quicksort: 2134.4 ms
n=50000 all 7s, heap sort: 1.5 ms
18/18 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Python, Go, Java, JavaScript, PHP and Rust also print `18/18 ca đúng`. The timings vary by machine; the gap of more than a thousand times does not.

## Misconceptions and common traps

- **Advancing `mid` after swapping with `hi`.** What just arrived came from the unscanned region and could be a 0 or a 2. Advancing `mid` skips it: `[1, 2, 0]` comes out as `[1, 0, 2]`. Conversely, a swap with `lo` *must* advance `mid`, because what arrives is a 1 already scanned.
- **"Sort Colors just needs counting."** Counting the 0s, 1s and 2s and writing them back is also O(n) and O(1), and it is correct for this problem. But it takes two passes and only works when the elements *are* the colors; when each element carries other data, I have to move the element itself, which means partitioning.
- **"A random pivot keeps quicksort at O(n log n)."** Only when the values are distinct. With many duplicates, two-way partitioning is still O(n²); see the measurement above.
- **Comparing the index instead of the value in First Missing Positive.** The test `a[i] − 1 !== i` makes `[1, 1]` swap back and forth forever. The question is "does this value's home already hold this value": `a[a[i] − 1] !== a[i]`.
- **Python: swapping with an index computed from the element being swapped.** `a[i], a[a[i] - 1] = a[a[i] - 1], a[i]` assigns `a[i]` first, then computes `a[i] - 1` for the second target from the *new* value, so it writes the wrong cell. Compute `j = a[i] - 1` into a variable first.
- **PHP: arrays are passed by value.** A function taking `array $a` edits a copy; to edit in place it must take `array &$a`.
- **Rust: `hi` is a `usize` and cannot go negative.** On an empty array, `len() - 1` overflows. The Rust version uses an open bound `hi = len()` and decrements `hi` before the swap.

## Self-check questions

> [!question]- In Sort Colors, why does a swap with `lo` advance `mid` while a swap with `hi` does not?
> The `lo` cell sits at the start of the 1 region (all scanned 1s), or is `mid` itself when that region is empty; so what lands at `mid` is known to be a 1. The `hi` cell sits at the end of the unscanned region, so nobody has looked at what lands there.

> [!question]- Run `[7, 7, 7, 7]` through two-way quicksort (elements smaller than the pivot go left). How many elements does each round remove?
> One. No element is smaller than the pivot, so the pivot ends up first and the right part still has n − 1 elements. About n²/2 comparisons in total.

> [!question]- Why is the answer to First Missing Positive never larger than n + 1?
> n cells hold at most n distinct positive numbers. If all of 1 through n are present the answer is n + 1; otherwise some number from 1 to n is missing.

> [!question]- Rotate `[1, 2, 3, 4, 5]` right by 2 with three reversals. Write the array after each reversal.
> Reverse the whole array: `[5, 4, 3, 2, 1]`. Reverse the first 2: `[4, 5, 3, 2, 1]`. Reverse the rest: `[4, 5, 1, 2, 3]`.

## References

- LeetCode: [75. Sort Colors](https://leetcode.com/problems/sort-colors/), [912. Sort an Array](https://leetcode.com/problems/sort-an-array/), [41. First Missing Positive](https://leetcode.com/problems/first-missing-positive/), [189. Rotate Array](https://leetcode.com/problems/rotate-array/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (problem list and grouping)
- Edsger W. Dijkstra, *A Discipline of Programming* (1976), the chapter on the Dutch national flag problem
- Jon L. Bentley, M. Douglas McIlroy, [*Engineering a Sort Function*](https://cs.fit.edu/~pkc/classes/writing/papers/bentley93engineering.pdf) (1993): why two-way partitioning is slow on data with many duplicates, and how to partition three ways
- Jon Bentley, *Programming Pearls*, column 2 (rotating an array with three reversals)
- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms*, chapter 6 (heap sort)
