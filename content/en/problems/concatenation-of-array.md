---
title: "Concatenation of Array"
description: "Join an array to itself: from the built-in concatenation and a growing push loop to preallocating 2n slots and writing ans[i] and ans[i + n] in one loop, with a measurement and each language's array-copying traps."
date: 2026-12-11
tags: [algorithms, neetcode, arrays]
type: problem
lc: 1929
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/concatenation-of-array/
  - https://go.dev/ref/spec#Appending_and_copying_slices
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(int%5B%5D,int)
  - https://www.php.net/manual/en/function.array-merge.php
  - https://www.php.net/manual/en/language.operators.array.php
  - https://doc.rust-lang.org/std/vec/struct.Vec.html#method.with_capacity
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Array
---

> [!tldr] Quick read
> - Given an array `nums` of length n, build `ans` of length 2n: `nums` followed by `nums` again. Every correct approach is O(n), because writing the 2n result slots already costs that much.
> - The key idea is [[en/concepts/index-mapping|index mapping]]: slot i of `nums` goes to exactly two slots of `ans`, i and i + n. Knowing both places up front, one loop fills both halves.
> - With the length 2n known, [[en/concepts/preallocation|preallocate]] once instead of letting the array grow through several reallocations. A push loop is still [[en/concepts/amortized-o1|amortized]] O(1) per push, but slower for large n.
> - The general case is k copies: slot j of the result comes from `nums[j % n]`.
> - The real traps are in how each language copies arrays: Go's `append` can write into `nums`' own array, `+` on PHP arrays is a union rather than a concatenation, and JS `push(...nums)` blows the stack on large arrays.

> [!info] Context
> This is LeetCode problem 1929, on [[en/posts/2026-12-11-neetcode-array-string-scans|station 11: Array and String Scans]] of **the NeetCode Line: Arrays and Strings**. It is the easiest problem on the line, and a good place to practise thinking in indices: instead of asking "how do I join these", ask "which input slot does this result slot come from". You only need arrays and `for` loops.

> [!abstract]- Quick glossary for this post (click to open)
> - **Index**: the position of a slot in an array, starting from 0. An array of length n has indices 0 to n − 1.
> - [[en/concepts/index-mapping|Index mapping]]: a formula saying which input slot each result slot comes from, here `ans[i] = ans[i + n] = nums[i]`.
> - [[en/concepts/preallocation|Preallocation]]: asking for enough memory for the whole result up front, because its length is already known.
> - **Reallocation**: when a dynamic array is full, it asks for a larger block and copies every element over.
> - [[en/concepts/amortized-o1|Amortized O(1)]]: an occasional operation is expensive (a reallocation), but spread over all operations each one is still O(1).
> - **Remainder** `%`: `7 % 3` is 1. It wraps an index back to the start of the array.
> - **Slice** (Go): a "window" onto an underlying array, with a length `len` and a capacity `cap`. Several slices can share one underlying array.

## Picture it first: a two-session attendance sheet

A teacher has a list of n students and needs one attendance sheet for the whole day: the morning session takes rows 1 to n, the afternoon session takes rows n + 1 to 2n, names in the same order. She has a few options. The fastest is to photocopy the list twice and staple the copies together. The second is to copy each name by hand into a small notebook; when the notebook runs out of pages, she buys a thicker one and copies everything over again. The third is to print a sheet with exactly 2n empty rows, then read each name once and write it in two places: row i and row i + n.

| Everyday | Concept |
|---|---|
| The list of n students | the array `nums` |
| The attendance sheet with 2n rows | the result array `ans` |
| Photocopy the list twice and staple | built-in concatenation (`concat`, `nums + nums`, `array_merge`) |
| Notebook runs out, buy a thicker one and copy everything | a growing dynamic array, reallocation, [[en/concepts/amortized-o1\|amortized O(1)]] |
| Print a sheet with exactly 2n rows | [[en/concepts/preallocation\|preallocation]] |
| The name on row i of the list goes to row i and row i + n | [[en/concepts/index-mapping\|index mapping]] |
| Attendance for k sessions: row j gets name j % n | k copies, `ans[j] = nums[j % n]` |

```mermaid
flowchart TB
  A["ans = new array<br/>of length 2n"] --> B["i = 0"]
  B --> C["i < n?"]
  C -->|"yes"| D["x = nums[i]"]
  D --> E["ans[i] = x"]
  E --> F["ans[i + n] = x"]
  F --> G["i = i + 1"]
  G --> C
  C -->|"no"| H["return ans"]
```

## The problem: one array, twice in a row

Given an integer array `nums` of length n, return an array `ans` of length 2n such that for every i from 0 to n − 1, both `ans[i]` and `ans[i + n]` equal `nums[i]`. In other words, `ans` is `nums` written twice in a row. Limits: 1 ≤ n ≤ 1000, each element from 1 to 1000. [The original LeetCode 1929](https://leetcode.com/problems/concatenation-of-array/)

My own example: `nums = [4, 9, 4]` gives `ans = [4, 9, 4, 4, 9, 4]`.

I used to think there was nothing to say about this problem: call the concatenation function and you are done. On LeetCode that is true. But writing it in seven languages, I hit three different array-copying bugs, none of which announced itself, and all three came from the question "which block of memory does the result live in".

## How it works

### Approach 1: built-in concatenation

Every language has a way to join: `nums.concat(nums)` in JS, `nums + nums` in Python, `append` into a new slice in Go, `Arrays.copyOf` plus `System.arraycopy` in Java, `array_merge` in PHP, `nums.repeat(2)` in Rust. All of them create a new array of length 2n and copy the n elements twice.

- **Time:** O(n).
- **Memory:** O(n) for the result, nothing extra.

The built-in is usually the fastest, because it copies in bulk inside the runtime's own code. But it hides the question of whether the result shares memory with `nums`; the traps below are three places where the answer surprised me.

### Approach 2: push onto a growing array

Start from an empty array, walk `nums` twice, pushing each element onto the end. A dynamic array holds a block of memory with some capacity; when it is full, it asks for a larger block by a fixed factor (each runtime picks its own) and copies everything over. One push can cost O(n), but because the capacity grows geometrically, the total number of elements copied over the whole run stays proportional to 2n, so each push is amortized O(1).

- **Time:** O(n) in total.
- **Memory:** O(n), plus a temporary old block at each reallocation. Java's `ArrayList<Integer>` also boxes every number into an `Integer` object, and then has to copy back into an `int[]`.

### Approach 3: preallocation and index mapping

The result length is known to be 2n, so ask for exactly 2n slots up front. Then walk `nums` **once**: read `nums[i]` once and write it to both `ans[i]` and `ans[i + n]`. This is [[en/concepts/index-mapping|index mapping]]: instead of thinking "join two arrays", think "which slot does each result slot come from".

| i | `nums[i]` | written to |
|---|---|---|
| 0 | 4 | `ans[0]`, `ans[3]` |
| 1 | 9 | `ans[1]`, `ans[4]` |
| 2 | 4 | `ans[2]`, `ans[5]` |

- **Time:** O(n), one loop of n steps, two writes per step.
- **Memory:** O(n) for the result, O(1) extra. No reallocation at all.

### The general case: k copies

Ask the question backwards: where does result slot j come from? From `nums[j % n]`, because every n slots the index wraps back to 0. This formula handles k copies with the same loop; k = 2 is the original problem. It costs one remainder per slot, and in return you never think about "halves". It is also how you read a circular array: the element after the last slot is slot 0.

### Comparison

| Approach | Time | Extra memory | Note |
|---|---|---|---|
| Built-in concatenation | O(n) | O(1) | usually fastest, bulk copy |
| Growing push | amortized O(n) | temporary old blocks | reallocates a few times |
| [[en/concepts/preallocation\|Preallocation]] + [[en/concepts/index-mapping\|index mapping]] | O(n) | O(1) | one allocation, one loop |
| k copies, `nums[j % n]` | O(kn) | O(1) | the generalization |

### Measurement

The problem only goes up to n = 1000, and at that size every approach takes under a millisecond. To see a difference, the TypeScript file measures n = 2,000,000, averaging 10 runs after 3 warm-up runs, on Node.js 24:

| Approach | Time |
|---|---|
| `nums.concat(nums)` | about 10 ms |
| growing push | about 55 ms |
| preallocation, `new Array(2n).fill(0)` then write | about 33 ms |

Preallocation beats push by about 1.7×, as expected: there is no reallocation. But `concat` beats both, which I did not expect. My understanding is that `concat` copies in bulk inside V8's C++ code, while my loop runs element by element in JavaScript, and also writes 2n zeros with `fill` before writing the real values. The lesson: preallocation beats push, but not a built-in copy. The milliseconds change with the machine and the run; the ratios stayed stable over the few runs I did.

## Runnable example

Each file runs all four approaches (TypeScript, JavaScript, Python, Go, Java, PHP and Rust; Rust adds a `with_capacity` + `extend_from_slice` variant) on 4 hand-written arrays (including a one-element array and the boundary values 1 and 1000) and 10 random arrays of length up to 1000. Each result is checked against the problem's definition, also for k = 3 copies, and `nums` is checked to be unmodified. The TypeScript and JavaScript files also print the `new Array` trap and the measurement; Python, Go and PHP print their own traps. Program output stays in Vietnamese: `ca đúng` means "cases correct", and the trap lines are explained in the traps section.

[TypeScript](../code/neetcode-concatenation-of-array/solution.ts) · [Python](../code/neetcode-concatenation-of-array/solution.py) · [Go](../code/neetcode-concatenation-of-array/solution.go) · [Java](../code/neetcode-concatenation-of-array/solution.java) · [JavaScript](../code/neetcode-concatenation-of-array/solution.js) · [PHP](../code/neetcode-concatenation-of-array/solution.php) · [Rust](../code/neetcode-concatenation-of-array/solution.rs)

```ts
// Task: return ans of length 2n with ans[i] = nums[i] and ans[i + n] = nums[i].

// Approach 1: built-in concatenation. O(n) time, allocates only the result.
function concatBuiltin(nums: number[]): number[] {
    return nums.concat(nums)
}

// Approach 2: push each element onto a growing array, two passes.
// Each push is amortized O(1); now and then the array must reallocate and copy.
function concatPush(nums: number[]): number[] {
    const ans: number[] = []
    for (let pass = 0; pass < 2; pass++) {
        for (const x of nums) ans.push(x)
    }
    return ans
}

// Approach 3: preallocate 2n slots, one loop writes two slots at once.
function concatIndex(nums: number[]): number[] {
    const n = nums.length
    const ans = new Array<number>(2 * n).fill(0) // fill so no empty slots (holes) remain
    for (let i = 0; i < n; i++) {
        ans[i] = nums[i]
        ans[i + n] = nums[i]
    }
    return ans
}

// General case: k copies. Slot j of the result comes from nums[j % n].
function repeatK(nums: number[], k: number): number[] {
    const n = nums.length
    const ans = new Array<number>(k * n).fill(0)
    for (let j = 0; j < k * n; j++) ans[j] = nums[j % n]
    return ans
}
```

```python
# Task: return ans of length 2n with ans[i] = nums[i] and ans[i + n] = nums[i].

# Approach 1: built-in concatenation. Builds a new list of length 2n, O(n).
def concat_builtin(nums: list[int]) -> list[int]:
    return nums + nums  # nums * 2 works too


# Approach 2: append each element to a growing list, two passes.
def concat_push(nums: list[int]) -> list[int]:
    ans: list[int] = []
    for _ in range(2):
        for x in nums:
            ans.append(x)
    return ans


# Approach 3: preallocate 2n slots, one loop writes two slots at once.
def concat_index(nums: list[int]) -> list[int]:
    n = len(nums)
    ans = [0] * (2 * n)
    for i in range(n):
        ans[i] = nums[i]
        ans[i + n] = nums[i]
    return ans


# General case: k copies. Slot j of the result comes from nums[j % n].
def repeat_k(nums: list[int], k: int) -> list[int]:
    n = len(nums)
    return [nums[j % n] for j in range(k * n)]
```

```go
// Task: return ans of length 2n with ans[i] = nums[i] and ans[i + n] = nums[i].

// Approach 1: built-in append, but into a new slice so nums' array is never touched.
func concatBuiltin(nums []int) []int {
	ans := make([]int, 0, 2*len(nums))
	ans = append(ans, nums...)
	return append(ans, nums...)
}

// Approach 2: append each element to an empty, growing slice, two passes.
func concatPush(nums []int) []int {
	var ans []int
	for pass := 0; pass < 2; pass++ {
		for _, x := range nums {
			ans = append(ans, x)
		}
	}
	return ans
}

// Approach 3: preallocate 2n slots, one loop writes two slots at once.
func concatIndex(nums []int) []int {
	n := len(nums)
	ans := make([]int, 2*n)
	for i, x := range nums {
		ans[i] = x
		ans[i+n] = x
	}
	return ans
}

// General case: k copies. Slot j of the result comes from nums[j % n].
func repeatK(nums []int, k int) []int {
	n := len(nums)
	ans := make([]int, k*n)
	for j := range ans {
		ans[j] = nums[j%n]
	}
	return ans
}
```

```java
// Task: return ans of length 2n with ans[i] = nums[i] and ans[i + n] = nums[i].

// Approach 1: built-in copying. copyOf allocates 2n slots and copies the first half, arraycopy copies the second.
static int[] concatBuiltin(int[] nums) {
    int n = nums.length;
    int[] ans = Arrays.copyOf(nums, 2 * n);
    System.arraycopy(nums, 0, ans, n, n);
    return ans;
}

// Approach 2: add each element to a growing ArrayList, two passes, then convert to int[].
static int[] concatPush(int[] nums) {
    List<Integer> list = new ArrayList<>();
    for (int pass = 0; pass < 2; pass++) {
        for (int x : nums) list.add(x); // each x is boxed into an Integer
    }
    int[] ans = new int[list.size()];
    for (int i = 0; i < ans.length; i++) ans[i] = list.get(i);
    return ans;
}

// Approach 3: preallocate 2n slots, one loop writes two slots at once.
static int[] concatIndex(int[] nums) {
    int n = nums.length;
    int[] ans = new int[2 * n];
    for (int i = 0; i < n; i++) {
        ans[i] = nums[i];
        ans[i + n] = nums[i];
    }
    return ans;
}

// General case: k copies. Slot j of the result comes from nums[j % n].
static int[] repeatK(int[] nums, int k) {
    int n = nums.length;
    int[] ans = new int[k * n];
    for (int j = 0; j < k * n; j++) ans[j] = nums[j % n];
    return ans;
}
```

```js
// Task: return ans of length 2n with ans[i] = nums[i] and ans[i + n] = nums[i].

// Approach 1: built-in concatenation. O(n) time, allocates only the result.
function concatBuiltin(nums) {
    return nums.concat(nums)
}

// Approach 2: push each element onto a growing array, two passes.
// Each push is amortized O(1); now and then the array must reallocate and copy.
function concatPush(nums) {
    const ans = []
    for (let pass = 0; pass < 2; pass++) {
        for (const x of nums) ans.push(x)
    }
    return ans
}

// Approach 3: preallocate 2n slots, one loop writes two slots at once.
function concatIndex(nums) {
    const n = nums.length
    const ans = new Array(2 * n).fill(0) // fill so no empty slots (holes) remain
    for (let i = 0; i < n; i++) {
        ans[i] = nums[i]
        ans[i + n] = nums[i]
    }
    return ans
}

// General case: k copies. Slot j of the result comes from nums[j % n].
function repeatK(nums, k) {
    const n = nums.length
    const ans = new Array(k * n).fill(0)
    for (let j = 0; j < k * n; j++) ans[j] = nums[j % n]
    return ans
}
```

```php
// Task: return ans of length 2n with ans[i] = nums[i] and ans[i + n] = nums[i].

// Approach 1: array_merge renumbers integer keys from 0, so the second half follows the first.
function concatBuiltin(array $nums): array {
    return array_merge($nums, $nums);
}

// Approach 2: add each element to a growing array, two passes.
function concatPush(array $nums): array {
    $ans = [];
    for ($pass = 0; $pass < 2; $pass++) {
        foreach ($nums as $x) $ans[] = $x;
    }
    return $ans;
}

// Approach 3: preallocate 2n slots, one loop writes two slots at once.
function concatIndex(array $nums): array {
    $n = count($nums);
    $ans = array_fill(0, 2 * $n, 0); // create every key 0..2n-1 in order
    for ($i = 0; $i < $n; $i++) {
        $ans[$i] = $nums[$i];
        $ans[$i + $n] = $nums[$i];
    }
    return $ans;
}

// General case: k copies. Slot j of the result comes from nums[j % n].
function repeatK(array $nums, int $k): array {
    $n = count($nums);
    $ans = [];
    for ($j = 0; $j < $k * $n; $j++) $ans[] = $nums[$j % $n];
    return $ans;
}
```

```rust
// Task: return ans of length 2n with ans[i] = nums[i] and ans[i + n] = nums[i].

// Approach 1: built-in. repeat(2) copies the slice twice into a new Vec.
fn concat_builtin(nums: &[i32]) -> Vec<i32> {
    nums.repeat(2)
}

// Approach 2: push each element onto an empty, growing Vec, two passes.
fn concat_push(nums: &[i32]) -> Vec<i32> {
    let mut ans = Vec::new();
    for _ in 0..2 {
        for &x in nums {
            ans.push(x);
        }
    }
    ans
}

// Approach 3: preallocate 2n slots, one loop writes two slots at once.
fn concat_index(nums: &[i32]) -> Vec<i32> {
    let n = nums.len();
    let mut ans = vec![0; 2 * n];
    for i in 0..n {
        ans[i] = nums[i];
        ans[i + n] = nums[i];
    }
    ans
}

// Same preallocation idea, but let Vec do the copying: with_capacity, then extend_from_slice.
fn concat_capacity(nums: &[i32]) -> Vec<i32> {
    let mut ans = Vec::with_capacity(2 * nums.len());
    ans.extend_from_slice(nums);
    ans.extend_from_slice(nums);
    ans
}

// General case: k copies. Slot j of the result comes from nums[j % n].
fn repeat_k(nums: &[i32], k: usize) -> Vec<i32> {
    let n = nums.len();
    (0..k * n).map(|j| nums[j % n]).collect()
}
```

Every file prints `14/14 ca đúng`. The real output of each file:

```text
$ node solution.ts
new Array(3).map(...): length 3, ô 0 có mặt? false
n=2000000, trung bình 10 lần: concat 10.5 ms; push 53.9 ms; cấp phát trước 32.8 ms
14/14 ca đúng

$ python3 solution.py
[[]] * 2 rồi grid[0].append(1): [[1], [1]]
14/14 ca đúng

$ go run solution.go
cap 6: append(nums, nums...) rồi sửa ô 0 của kết quả, nums = [99 2 3]
cap 3: append(nums, nums...) rồi sửa ô 0 của kết quả, nums = [1 2 3]
14/14 ca đúng

$ php solution.php
[1, 2, 1] + [1, 2, 1] = [1, 2, 1]
gán ô 1 rồi ô 0, implode cho: b,a
14/14 ca đúng
```

The Java, JavaScript and Rust files print `14/14 ca đúng` (JavaScript also prints the same two lines as TypeScript).

## Misconceptions and common traps

- **"Preallocation is always the fastest."** It beats the push loop, but the measurement above shows the built-in `concat` is faster still. A hand-written loop rarely beats a bulk copy.
- **Go: `append(nums, nums...)` can write into `nums`' array.** If `nums` has spare capacity (`cap > len`), `append` does not allocate; it keeps writing into the underlying array, and the result shares that memory. The Go file tries it: with `cap` 6, changing slot 0 of the result turns `nums` into `[99 2 3]`; with `cap` 3, `nums` stays `[1 2 3]`. The solution above always appends into a new slice.
- **PHP: `$nums + $nums` is not a concatenation.** The `+` operator on arrays is a union by key: any key already on the left is kept. The PHP file prints `[1, 2, 1] + [1, 2, 1] = [1, 2, 1]`. Use `array_merge`, which renumbers integer keys from 0.
- **PHP: array order is assignment order, not key order.** Assign `$y[1]` before `$y[0]` and `implode` gives `b,a`. That is why the preallocated version uses `array_fill(0, 2n, 0)` to create every key in order before writing.
- **JS: `nums.push(...nums)` blows the stack on large arrays.** The `...` operator turns every element into a function argument. On Node.js 24 on my machine, 100,000 elements worked and 200,000 threw `RangeError: Maximum call stack size exceeded`. With the problem's limit of 1000 it is fine, but don't carry the habit over to large arrays.
- **JS: `new Array(n)` is an array of empty slots.** Slots never assigned are "holes", and `map` and `forEach` skip them. The file prints that after `new Array(3).map(...)` the length is 3 but slot 0 is not present (`false`). Use `.fill(0)` or `Array.from({ length: n }, …)`.
- **Python: `[[]] * 2` copies references.** Multiplying a list copies references to the same elements. For integers that is harmless (numbers cannot change), but with inner lists both slots point to one list: the file prints `[[1], [1]]` after appending only to slot 0.
- **Modifying `nums` in place.** `nums.extend(nums)` in Python works correctly (I tried it) and LeetCode accepts it, but it changes the caller's array. Anyone still holding a reference to `nums` sees it doubled.
- **Java: `ArrayList<Integer>` for an integer problem.** Every `add` boxes an `int` into an `Integer`, and you still have to copy back into an `int[]`. `Arrays.copyOf(nums, 2 * n)` allocates 2n slots, copies the first half and leaves the second half as 0; then `System.arraycopy` copies the second half.
- **Rust: `Vec::with_capacity(2n)` only promises "at least 2n".** The docs say the capacity may be larger, so the file checks `capacity() >= 2n`, not equality. The two `extend_from_slice` calls after it do not reallocate.

## Self-check questions

> [!question]- For `nums = [5, 8]`, which slots does approach 3 write at each step?
> n = 2. Step i = 0 writes 5 into `ans[0]` and `ans[2]`; step i = 1 writes 8 into `ans[1]` and `ans[3]`. The result is `[5, 8, 5, 8]`.

> [!question]- You want three copies (`ans` of length 3n). What is the tidiest change to approach 3?
> Ask backwards: slot j comes from `nums[j % n]`, with j from 0 to 3n − 1. Or keep the loop over i and write three slots `i`, `i + n`, `i + 2n`.

> [!question]- Why is the push loop still O(n) even though it sometimes copies the whole array to a new block?
> The capacity grows geometrically, so each reallocation comes after a stretch proportional to the array's size. The total number of elements copied forms a shrinking geometric series, less than a constant times 2n. Spread out, each push is amortized O(1).

> [!question]- In Go, `ans := append(nums, nums...)` and then `ans[0] = 0`. When does `nums[0]` become 0 too?
> When `cap(nums) >= 2 * len(nums)`: `append` needs no allocation, keeps writing into the underlying array, and `ans` and `nums` share memory from slot 0. A slice made from a literal usually has `cap == len` and is safe, but a slice cut from a larger array can be caught.

> [!question]- In PHP, why does `$nums + $nums` give back exactly `$nums`?
> `+` is a union by key. Every key 0 to n − 1 of the right side is already on the left, so no element is added. Concatenation is `array_merge`.

## References

- [LeetCode 1929: Concatenation of Array](https://leetcode.com/problems/concatenation-of-array/)
- [The Go Programming Language Specification: Appending to and copying slices](https://go.dev/ref/spec#Appending_and_copying_slices). The part saying `append` allocates a new array only when the capacity is not enough.
- [Java SE 21: Arrays.copyOf(int[], int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(int%5B%5D,int))
- [PHP: array_merge](https://www.php.net/manual/en/function.array-merge.php) and [PHP: Array Operators](https://www.php.net/manual/en/language.operators.array.php)
- [Rust std: Vec::with_capacity](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.with_capacity)
- [MDN: Array() constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Array) (arrays with empty slots)
