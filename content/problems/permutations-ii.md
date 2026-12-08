---
title: "Permutations II"
description: "Liệt kê mọi hoán vị khác nhau của một mảng có số lặp, bằng cách sắp xếp rồi buộc các bản giống nhau đi theo thứ tự trái sang phải, hoặc bằng bảng đếm số lần xuất hiện."
date: 2026-12-08
tags: [algorithms, neetcode, backtracking]
type: problem
lc: 47
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/permutations-ii/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://docs.python.org/3/library/collections.html#collections.Counter
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(int)
  - https://go.dev/ref/spec#Map_types
---

> [!tldr] Đọc nhanh
> - Mảng có số lặp thì khuôn [[problems/permutations|Permutations]] sinh ra nhiều dãy giống hệt nhau. Với `[1, 1, 2, 2, 3, 3, 4, 4]`, cây có 40.320 lá nhưng chỉ 2.520 dãy khác nhau.
> - Sắp xếp để các bản giống nhau đứng cạnh nhau. Rồi đặt một quy ước: trong một nhóm bằng nhau, bản bên phải chỉ được chọn khi bản bên trái đã nằm trong `path`. Điều kiện bỏ là `a[i] == a[i − 1] && !used[i − 1]`. Mỗi dãy khác nhau sinh đúng một lần, không có nhánh cụt.
> - Cách thứ hai không cần sắp xếp: đếm số lần xuất hiện, mỗi tầng thử mỗi **giá trị** khác nhau một lần. Cây đi qua đúng các nút như cách trên.
> - Đo với 8 số trên: vét cạn rồi lọc bằng Set gọi đệ quy 109.601 lần, quy ước trái sang phải chỉ 7.365 lần. Biến thể `used[i − 1]` (bỏ `!`) vẫn đúng nhưng gọi 16.201 lần.

> [!info] Bối cảnh
> Bài LeetCode 47, thuộc [[posts/2026-11-28-neetcode-permutations-search|ga MISC-02: Quay lui: hoán vị và tìm kiếm]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Đây là bài [[problems/permutations|Permutations]] thêm một điều kiện: mảng có thể có số lặp. Mẹo bỏ trùng mình đã gặp ở [[problems/subsets-ii|Subsets II]], nhưng ở đây không có chỉ số bắt đầu nên phải viết lại điều kiện. Bạn chỉ cần biết mảng, sắp xếp và hàm đệ quy.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/backtracking|Quay lui]] là thử một lựa chọn, đi sâu, rồi gỡ nó ra để thử lựa chọn khác.
> - [[concepts/choice-tree|Cây lựa chọn]] có gốc là dãy rỗng; mỗi tầng chọn phần tử cho một vị trí.
> - [[concepts/used-marker|Used Marker]] là mảng cờ `used[i]` ghi phần tử thứ i đang nằm trong `path` hay không.
> - [[concepts/duplicate-skipping|Duplicate Skipping]] là sắp xếp để các bản bằng nhau đứng cạnh nhau, rồi bỏ một bản bằng cách so với phần tử ngay trước.
> - [[concepts/frequency-counting|Frequency Counting]] là đếm mỗi giá trị xuất hiện bao nhiêu lần, rồi làm việc trên bảng đếm.
> - **Hoán vị khác nhau của mảng có lặp.** Mảng n phần tử, giá trị thứ j lặp kⱼ lần, có n! / (k₁! · k₂! · …) hoán vị khác nhau. Ví dụ `[1, 1, 2]` có 3! / 2! = 3.

## Hình dung trước: xếp ghế cho hai cặp song sinh

Mình xếp khách vào một dãy ghế như ở [[problems/permutations|Permutations]], nhưng lần này có cặp song sinh mặc đồ giống hệt nhau. Nhìn từ xa, hai người đổi chỗ cho nhau thì tấm ảnh vẫn y như cũ. Muốn mỗi tấm ảnh chỉ chụp một lần, mình đặt luật: trong một cặp song sinh, **người anh luôn ngồi trước** người em. Người em chỉ được mời ngồi khi người anh đã ngồi rồi.

| Đời thường | Khái niệm |
|---|---|
| Dãy ghế xếp từ trái sang phải | Mỗi tầng chọn phần tử cho một vị trí |
| Hai anh em song sinh mặc giống nhau | Hai bản của cùng một giá trị, `a[i − 1] == a[i]` |
| Cho anh em đứng cạnh nhau trong hàng chờ | Sắp xếp mảng |
| Thẻ "đã ngồi" | `used[i]` |
| Người em chỉ ngồi khi anh đã ngồi | Bỏ `i` khi `a[i] == a[i − 1]` và `!used[i − 1]` |
| Chỉ đếm "còn mấy người mặc áo đỏ" | Bảng đếm số lần xuất hiện |
| Một tấm ảnh | Một hoán vị khác nhau |

Cây của `[1, 1, 2]`, viết hai bản số 1 là `1a` và `1b`. Hai nhánh bị bỏ là hai chỗ người em định ngồi trước người anh:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 10, "rankSpacing": 30, "padding": 6}}}%%
flowchart TB
  R["[ ]"]
  A["[1a]"]
  B["1b: bỏ<br/>1a chưa ngồi"]
  C["[2]"]
  A1["[1a, 1b]<br/>→ [1, 1, 2]"]
  A2["[1a, 2]<br/>→ [1, 2, 1]"]
  C1["[2, 1a]<br/>→ [2, 1, 1]"]
  C2["2, 1b: bỏ"]
  R --> A
  R --> B
  R --> C
  A --> A1
  A --> A2
  C --> C1
  C --> C2
```

## Vấn đề: hoán vị khi có số lặp

Cho mảng `nums` dài từ 1 đến 8, mỗi phần tử nằm trong khoảng −10 đến 10 và **có thể lặp**. Trả về mọi hoán vị khác nhau của nó, thứ tự tùy ý. Chẳng hạn `[3, 3, 0, 3]` có đúng 4 hoán vị khác nhau, khác ở vị trí của số 0. Với `[2, 2, 2]` chỉ có một. [Đề gốc LeetCode 47](https://leetcode.com/problems/permutations-ii/)

Mình từng nghĩ cứ chạy lời giải Permutations rồi cho kết quả qua một Set là xong. Cách đó đúng. Nhưng nó vẫn đi hết cây n! lá rồi mới vứt bản trùng. Với 8 số chia đều thành bốn cặp, 37.800 trong 40.320 lá bị vứt.

## Cơ chế

### Cách 1: vét cạn rồi lọc bằng tập khóa

Chạy đúng khuôn [[concepts/used-marker|Used Marker]] của bài Permutations. Ở lá, đổi `path` thành một khóa (chuỗi `"1,2,1"`, tuple trong Python), và chỉ ghi khi khóa chưa có trong Set.

Cây vẫn có e · n! nút và n! lá. Mỗi lá tốn O(n) để tạo khóa. Thời gian O(n · n!), và Set giữ thêm U khóa dài n, với U là số hoán vị khác nhau.

### Cách 2: sắp xếp và buộc thứ tự trong nhóm

Hai dãy trùng nhau chỉ khác ở chỗ các bản giống nhau đổi vai cho nhau. Nếu mình buộc các bản của cùng một giá trị luôn xuất hiện trong `path` theo đúng thứ tự chỉ số, thì mỗi dãy khác nhau chỉ còn đúng một cách gán bản. Đó là luật "anh ngồi trước em".

Sau khi sắp xếp, các bản bằng nhau đứng liền nhau. Ở bước xét chỉ số i:
- `a[i] == a[i − 1]` nghĩa là i là bản đứng sau trong nhóm;
- `!used[i − 1]` nghĩa là bản đứng trước **chưa** nằm trong `path`.

Đặt i vào lúc này là để em ngồi trước anh, nên bỏ. Đây là [[concepts/duplicate-skipping|Duplicate Skipping]], nhưng điều kiện không còn là `i > start` như ở Subsets II, vì hoán vị không có chỉ số bắt đầu. Dấu `used` của bản bên trái đóng vai đó.

Luật này không bao giờ tạo nhánh cụt. Ở mọi nút, bản đầu tiên chưa dùng của mỗi nhóm luôn được phép chọn, nên mọi tiền tố đều đi được tới lá. Số nút vì vậy bằng đúng số tiền tố khác nhau, và có U lá.

- **Thời gian:** mỗi nút lặp n chỉ số, mỗi lá chép O(n). Số nút không quá n · U + 1, nên O(n² · U). Khi mọi số khác nhau thì U = n! và bài quay về Permutations.
- **Bộ nhớ phụ:** O(n) cho `used`, `path` và ngăn xếp, chưa kể kết quả.

### Vì sao `used[i − 1]` cũng đúng nhưng chậm hơn

Nếu bỏ dấu `!`, luật thành "em ngồi trước anh": bản bên phải bị bỏ khi bản bên trái **đã** dùng. Mỗi dãy khác nhau vẫn sinh đúng một lần, chỉ theo thứ tự gán ngược lại. Nhưng nếu nhánh nào đó chọn bản bên trái trước, bản bên phải bị khóa vĩnh viễn. Nhánh đó đi tiếp vài tầng rồi mới cụt vì không còn gì để đặt. Với 8 số trên, số lần gọi tăng từ 7.365 lên 16.201.

### Cách 3: bảng đếm số lần xuất hiện

Thay vì nhìn từng bản, nhìn từng **giá trị**. Bảng `count` ghi mỗi giá trị còn lại mấy bản. Ở mỗi tầng, thử mỗi giá trị có `count > 0` đúng một lần: giảm đếm, đi sâu, tăng lại.

Hai bản của cùng một giá trị không bao giờ là hai nhánh anh em, nên không cần sắp xếp và không cần điều kiện bỏ. Cây đi qua đúng 7.365 nút như cách 2. Mỗi nút lặp qua d giá trị khác nhau thay vì n chỉ số, với d ≤ n. Bảng đếm tốn O(d).

| Cách | Thời gian | Bộ nhớ phụ (chưa kể kết quả) |
|---|---|---|
| Vét cạn + Set | O(n · n!) | O(n · U) cho Set |
| Sắp xếp + `!used[i − 1]` | O(n² · U) | O(n) |
| Bảng đếm | O(n · d · U) | O(n + d) |

### Đo số nút

Bản TypeScript đếm số lần gọi hàm đệ quy với `[1, 1, 2, 2, 3, 3, 4, 4]`, có 8! / 2⁴ = 2.520 hoán vị khác nhau:

| Cách | Lần gọi | Lá | Thời gian |
|---|---|---|---|
| Vét cạn + Set | 109.601 | 40.320 | 10,4 ms |
| Bỏ khi bản trái chưa dùng (`!used[i − 1]`) | 7.365 | 2.520 | 2,1 ms |
| Bỏ khi bản trái đang dùng (`used[i − 1]`) | 16.201 | 2.520 | 1,8 ms |
| Bảng đếm | 7.365 | 2.520 | |

Ở cỡ đề tối đa (n = 8), cả ba cách đều xong trong vài mili giây. Thời gian ở đây quá nhỏ để so, nên mình so số lần gọi.

## Ví dụ chạy được

[TypeScript](../code/neetcode-permutations-ii/solution.ts) · [Python](../code/neetcode-permutations-ii/solution.py) · [Go](../code/neetcode-permutations-ii/solution.go) · [Java](../code/neetcode-permutations-ii/solution.java) · [JavaScript](../code/neetcode-permutations-ii/solution.js) · [PHP](../code/neetcode-permutations-ii/solution.php) · [Rust](../code/neetcode-permutations-ii/solution.rs)

```ts
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
function permuteUniqueBrute(nums: number[]): number[][] {
    const seen = new Set<string>()
    const result: number[][] = []
    const path: number[] = []
    const used = new Array<boolean>(nums.length).fill(false)
    function walk(): void {
        if (path.length === nums.length) {
            const key = path.join(',')
            if (!seen.has(key)) {
                seen.add(key)
                result.push([...path])
            }
            return
        }
        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue
            used[i] = true
            path.push(nums[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
function permuteUnique(nums: number[]): number[][] {
    const a = [...nums].sort((x, y) => x - y) // so số, không so chuỗi
    const result: number[][] = []
    const path: number[] = []
    const used = new Array<boolean>(a.length).fill(false)
    function walk(): void {
        if (path.length === a.length) {
            result.push([...path])
            return
        }
        for (let i = 0; i < a.length; i++) {
            if (used[i]) continue
            // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if (i > 0 && a[i] === a[i - 1] && !used[i - 1]) continue
            used[i] = true
            path.push(a[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
function permuteUniqueCount(nums: number[]): number[][] {
    const count = new Map<number, number>()
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1)
    const values = [...count.keys()]
    const result: number[][] = []
    const path: number[] = []
    function walk(): void {
        if (path.length === nums.length) {
            result.push([...path])
            return
        }
        for (const v of values) {
            const c = count.get(v)!
            if (c === 0) continue
            count.set(v, c - 1)
            path.push(v)
            walk()
            path.pop()
            count.set(v, c) // trả lại một bản
        }
    }
    walk()
    return result
}
```

```python
from collections import Counter


# Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
def permute_unique_brute(nums: list[int]) -> list[list[int]]:
    seen: set[tuple[int, ...]] = set()
    result: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(nums)

    def walk() -> None:
        if len(path) == len(nums):
            key = tuple(path)  # list không băm được, tuple thì được
            if key not in seen:
                seen.add(key)
                result.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            walk()
            path.pop()
            used[i] = False

    walk()
    return result


# Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
def permute_unique(nums: list[int]) -> list[list[int]]:
    a = sorted(nums)
    result: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(a)

    def walk() -> None:
        if len(path) == len(a):
            result.append(path[:])
            return
        for i in range(len(a)):
            if used[i]:
                continue
            # Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if i > 0 and a[i] == a[i - 1] and not used[i - 1]:
                continue
            used[i] = True
            path.append(a[i])
            walk()
            path.pop()
            used[i] = False

    walk()
    return result


# Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
def permute_unique_count(nums: list[int]) -> list[list[int]]:
    count = Counter(nums)
    values = list(count)
    result: list[list[int]] = []
    path: list[int] = []

    def walk() -> None:
        if len(path) == len(nums):
            result.append(path[:])
            return
        for v in values:
            if count[v] == 0:
                continue
            count[v] -= 1
            path.append(v)
            walk()
            path.pop()
            count[v] += 1  # trả lại một bản

    walk()
    return result
```

```go
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
func permuteUniqueBrute(nums []int) [][]int {
	seen := map[string]bool{}
	result := [][]int{}
	path := []int{}
	used := make([]bool, len(nums))
	var walk func()
	walk = func() {
		if len(path) == len(nums) {
			key := fmt.Sprint(path) // slice không làm khóa map được, chuỗi thì được
			if !seen[key] {
				seen[key] = true
				result = append(result, slices.Clone(path))
			}
			return
		}
		for i := range nums {
			if used[i] {
				continue
			}
			used[i] = true
			path = append(path, nums[i])
			walk()
			path = path[:len(path)-1]
			used[i] = false
		}
	}
	walk()
	return result
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
func permuteUnique(nums []int) [][]int {
	a := slices.Clone(nums) // không sửa mảng của người gọi
	sort.Ints(a)
	result := [][]int{}
	path := []int{}
	used := make([]bool, len(a))
	var walk func()
	walk = func() {
		if len(path) == len(a) {
			result = append(result, slices.Clone(path))
			return
		}
		for i := range a {
			if used[i] {
				continue
			}
			// Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
			if i > 0 && a[i] == a[i-1] && !used[i-1] {
				continue
			}
			used[i] = true
			path = append(path, a[i])
			walk()
			path = path[:len(path)-1]
			used[i] = false
		}
	}
	walk()
	return result
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
func permuteUniqueCount(nums []int) [][]int {
	count := map[int]int{}
	values := []int{} // giữ thứ tự riêng, vì duyệt map trong Go có thứ tự ngẫu nhiên
	for _, x := range nums {
		if count[x] == 0 {
			values = append(values, x)
		}
		count[x]++
	}
	result := [][]int{}
	path := []int{}
	var walk func()
	walk = func() {
		if len(path) == len(nums) {
			result = append(result, slices.Clone(path))
			return
		}
		for _, v := range values {
			if count[v] == 0 {
				continue
			}
			count[v]--
			path = append(path, v)
			walk()
			path = path[:len(path)-1]
			count[v]++ // trả lại một bản
		}
	}
	walk()
	return result
}
```

```java
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
static List<List<Integer>> permuteUniqueBrute(int[] nums) {
    Set<List<Integer>> seen = new HashSet<>(); // List có equals và hashCode theo nội dung
    List<List<Integer>> result = new ArrayList<>();
    walkBrute(nums, new boolean[nums.length], new ArrayList<>(), seen, result);
    return result;
}
static void walkBrute(int[] nums, boolean[] used, List<Integer> path, Set<List<Integer>> seen, List<List<Integer>> result) {
    if (path.size() == nums.length) {
        List<Integer> copy = new ArrayList<>(path);
        if (seen.add(copy)) result.add(copy);
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        path.add(nums[i]);
        walkBrute(nums, used, path, seen, result);
        path.remove(path.size() - 1); // xóa theo vị trí, không phải theo giá trị
        used[i] = false;
    }
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
static List<List<Integer>> permuteUnique(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    List<List<Integer>> result = new ArrayList<>();
    walk(a, new boolean[a.length], new ArrayList<>(), result);
    return result;
}
static void walk(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> result) {
    if (path.size() == a.length) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;
        used[i] = true;
        path.add(a[i]);
        walk(a, used, path, result);
        path.remove(path.size() - 1);
        used[i] = false;
    }
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
static List<List<Integer>> permuteUniqueCount(int[] nums) {
    Map<Integer, Integer> count = new LinkedHashMap<>();
    for (int x : nums) count.merge(x, 1, Integer::sum);
    List<List<Integer>> result = new ArrayList<>();
    walkCount(nums.length, count, new ArrayList<>(), result);
    return result;
}
static void walkCount(int n, Map<Integer, Integer> count, List<Integer> path, List<List<Integer>> result) {
    if (path.size() == n) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (Map.Entry<Integer, Integer> e : count.entrySet()) {
        int c = e.getValue();
        if (c == 0) continue;
        e.setValue(c - 1); // sửa giá trị qua entry không làm hỏng vòng lặp
        path.add(e.getKey());
        walkCount(n, count, path, result);
        path.remove(path.size() - 1);
        e.setValue(c); // trả lại một bản
    }
}
```

```js
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
function permuteUniqueBrute(nums) {
    const seen = new Set()
    const result = []
    const path = []
    const used = new Array(nums.length).fill(false)
    function walk() {
        if (path.length === nums.length) {
            const key = path.join(',')
            if (!seen.has(key)) {
                seen.add(key)
                result.push([...path])
            }
            return
        }
        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue
            used[i] = true
            path.push(nums[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
function permuteUnique(nums) {
    const a = [...nums].sort((x, y) => x - y) // so số, không so chuỗi
    const result = []
    const path = []
    const used = new Array(a.length).fill(false)
    function walk() {
        if (path.length === a.length) {
            result.push([...path])
            return
        }
        for (let i = 0; i < a.length; i++) {
            if (used[i]) continue
            // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if (i > 0 && a[i] === a[i - 1] && !used[i - 1]) continue
            used[i] = true
            path.push(a[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
function permuteUniqueCount(nums) {
    const count = new Map()
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1)
    const values = [...count.keys()]
    const result = []
    const path = []
    function walk() {
        if (path.length === nums.length) {
            result.push([...path])
            return
        }
        for (const v of values) {
            const c = count.get(v)
            if (c === 0) continue
            count.set(v, c - 1)
            path.push(v)
            walk()
            path.pop()
            count.set(v, c) // trả lại một bản
        }
    }
    walk()
    return result
}
```

```php
<?php
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
function permuteUniqueBrute(array $nums): array {
    $seen = [];
    $result = [];
    $path = [];
    $used = array_fill(0, count($nums), false);
    $walk = function () use (&$walk, &$seen, &$result, &$path, &$used, $nums): void {
        if (count($path) === count($nums)) {
            $key = implode(',', $path);
            if (!isset($seen[$key])) {
                $seen[$key] = true;
                $result[] = $path; // mảng PHP được chép khi gán, không cần chép tay
            }
            return;
        }
        for ($i = 0; $i < count($nums); $i++) {
            if ($used[$i]) continue;
            $used[$i] = true;
            $path[] = $nums[$i];
            $walk();
            array_pop($path);
            $used[$i] = false;
        }
    };
    $walk();
    return $result;
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
function permuteUnique(array $nums): array {
    $a = $nums;
    sort($a); // sort sửa tại chỗ và đánh lại chỉ số 0..n-1
    $result = [];
    $path = [];
    $used = array_fill(0, count($a), false);
    $walk = function () use (&$walk, &$result, &$path, &$used, $a): void {
        if (count($path) === count($a)) {
            $result[] = $path;
            return;
        }
        for ($i = 0; $i < count($a); $i++) {
            if ($used[$i]) continue;
            // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if ($i > 0 && $a[$i] === $a[$i - 1] && !$used[$i - 1]) continue;
            $used[$i] = true;
            $path[] = $a[$i];
            $walk();
            array_pop($path);
            $used[$i] = false;
        }
    };
    $walk();
    return $result;
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
function permuteUniqueCount(array $nums): array {
    $count = array_count_values($nums);
    $values = array_keys($count);
    $n = count($nums);
    $result = [];
    $path = [];
    $walk = function () use (&$walk, &$count, &$result, &$path, $values, $n): void {
        if (count($path) === $n) {
            $result[] = $path;
            return;
        }
        foreach ($values as $v) {
            if ($count[$v] === 0) continue;
            $count[$v]--;
            $path[] = $v;
            $walk();
            array_pop($path);
            $count[$v]++; // trả lại một bản
        }
    };
    $walk();
    return $result;
}
```

```rust
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
fn permute_unique_brute(nums: &[i32]) -> Vec<Vec<i32>> {
    fn walk(nums: &[i32], used: &mut Vec<bool>, path: &mut Vec<i32>,
            seen: &mut HashSet<Vec<i32>>, result: &mut Vec<Vec<i32>>) {
        if path.len() == nums.len() {
            if seen.insert(path.clone()) { // insert trả false nếu đã có
                result.push(path.clone());
            }
            return;
        }
        for i in 0..nums.len() {
            if used[i] { continue; }
            used[i] = true;
            path.push(nums[i]);
            walk(nums, used, path, seen, result);
            path.pop();
            used[i] = false;
        }
    }
    let mut result = Vec::new();
    walk(nums, &mut vec![false; nums.len()], &mut Vec::new(), &mut HashSet::new(), &mut result);
    result
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
fn permute_unique(nums: Vec<i32>) -> Vec<Vec<i32>> {
    fn walk(a: &[i32], used: &mut Vec<bool>, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == a.len() {
            result.push(path.clone());
            return;
        }
        for i in 0..a.len() {
            if used[i] { continue; }
            // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if i > 0 && a[i] == a[i - 1] && !used[i - 1] { continue; }
            used[i] = true;
            path.push(a[i]);
            walk(a, used, path, result);
            path.pop();
            used[i] = false;
        }
    }
    let mut a = nums;
    a.sort_unstable();
    let mut result = Vec::new();
    walk(&a, &mut vec![false; a.len()], &mut Vec::new(), &mut result);
    result
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
fn permute_unique_count(nums: &[i32]) -> Vec<Vec<i32>> {
    fn walk(n: usize, counts: &mut Vec<(i32, usize)>, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == n {
            result.push(path.clone());
            return;
        }
        for k in 0..counts.len() {
            if counts[k].1 == 0 { continue; }
            counts[k].1 -= 1;
            path.push(counts[k].0);
            walk(n, counts, path, result);
            path.pop();
            counts[k].1 += 1; // trả lại một bản
        }
    }
    let mut map = BTreeMap::new();
    for &x in nums { *map.entry(x).or_insert(0usize) += 1; }
    // Chép ra Vec để vừa đọc vừa sửa trong vòng lặp mà không vướng borrow checker.
    let mut counts: Vec<(i32, usize)> = map.into_iter().collect();
    let mut result = Vec::new();
    walk(nums.len(), &mut counts, &mut Vec::new(), &mut result);
    result
}
```

Mỗi file kiểm 8 ca. Bảy ca cố định gồm `[1, 1, 2]`, `[1, 2, 3]`, `[1]`, `[2, 2, 2]`, `[1, 1, 2, 2]`, `[3, 3, 0, 3]` và một mảng có số âm. Ở mỗi ca, cả ba cách phải trả đúng tập hoán vị mong đợi. Ca thứ tám dùng `[-1, 2, -1, 2, 1, -1, 2, 1]`, có 8! / (3! · 3! · 2!) = 560 hoán vị khác nhau: cách 2 phải trả đủ 560 dãy không lặp và khớp hai cách còn lại. Kết quả của cả bảy ngôn ngữ:

```text
8/8 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
vét cạn + tập khóa: 109601 lần gọi, 40320 lá, 2520 khác nhau, 10.4 ms
bỏ khi bản trái chưa dùng: 7365 lần gọi, 2520 lá, 2520 khác nhau, 2.1 ms
bỏ khi bản trái đang dùng: 16201 lần gọi, 2520 lá, 2520 khác nhau, 1.8 ms
đếm số lần xuất hiện: 7365 lần gọi
```

## Hiểu lầm và bẫy hay gặp

- **Quên sắp xếp.** Điều kiện `a[i] == a[i − 1]` chỉ thấy bản trùng khi chúng đứng liền nhau. Với `[1, 2, 1]` không sắp xếp, mình thu được 6 dãy, mỗi dãy lặp hai lần.
- **Bỏ vế `!used[i − 1]`, chỉ so `a[i] == a[i − 1]`.** Bản thứ hai của một nhóm không bao giờ được chọn, kể cả khi bản thứ nhất đã nằm trong `path`. Với `[1, 1, 2]` kết quả là danh sách rỗng.
- **Nghĩ phải sắp xếp đúng thứ tự tăng dần.** Chỉ cần các bản bằng nhau đứng cạnh nhau. `sort()` mặc định của JavaScript so theo chuỗi, nên `[10, -10, 2, -10]` thành `[-10, -10, 10, 2]`. Thứ tự sai, nhưng các bản bằng nhau vẫn liền nhau, và `[10, -10, 2, -10, 10]` vẫn cho đúng 30 dãy. File JavaScript vẫn so số cho rõ ý.
- **Dùng `used[i − 1]` và tưởng nó sai.** Nó đúng, chỉ chậm hơn vì có nhánh cụt (16.201 so với 7.365 lần gọi ở trên).
- **Khóa của Set.** Python không cho `list` vào `set` (`TypeError: unhashable type: 'list'`), nên dùng `tuple`. Go không cho slice làm khóa map, nên file Go đổi `path` thành chuỗi bằng `fmt.Sprint`. Java dùng được `List` làm khóa vì `equals` và `hashCode` tính theo nội dung, nhưng phải cho vào một bản chép, không phải `path` đang còn đổi.
- **Java `path.remove(a[i])` với `a[i]` kiểu `int`.** Java chọn `remove(int index)`, tức xóa theo **vị trí**, không theo giá trị. Muốn bỏ phần tử cuối thì viết rõ `path.remove(path.size() - 1)`.
- **Go duyệt map theo thứ tự ngẫu nhiên.** Cách 3 vẫn đúng, nhưng thứ tự các dãy đổi giữa các lần chạy. File Go giữ riêng một slice `values` theo thứ tự gặp để kết quả ổn định.
- **Rust và borrow checker.** Vừa duyệt vừa sửa một `HashMap` trong vòng lặp không biên dịch được. File Rust chép bảng đếm ra một `Vec<(i32, usize)>` rồi sửa theo chỉ số.

## Câu hỏi tự kiểm tra

> [!question]- `[1, 1, 1, 2]` có bao nhiêu hoán vị khác nhau?
> 4! / 3! = 4. Số 2 đứng ở một trong bốn vị trí, ba vị trí còn lại là số 1.

> [!question]- Vì sao điều kiện bỏ dùng `!used[i − 1]` chứ không phải `i > start` như Subsets II?
> Hoán vị không có chỉ số bắt đầu: tầng nào cũng xét lại từ 0. Nếu bản i − 1 không nằm trong `path`, thì nó hoặc đã được thử làm anh em bên trái ở chính tầng này, hoặc sẽ phải đứng sau bản i. Cả hai trường hợp đều cho dãy trùng hoặc vi phạm thứ tự, nên bỏ i.

> [!question]- Cách bảng đếm có cần sắp xếp không?
> Không. Mỗi tầng thử mỗi giá trị một lần, nên hai bản của cùng một giá trị không bao giờ là hai nhánh anh em. Thứ tự các giá trị chỉ đổi thứ tự kết quả.

> [!question]- Với luật `!used[i − 1]`, cây có nhánh cụt không?
> Không. Ở mọi nút, bản đầu tiên chưa dùng của mỗi nhóm luôn được chọn, nên mọi tiền tố đều đi được tới lá. Vì vậy số lần gọi (7.365) đúng bằng số tiền tố khác nhau.

## Tham khảo

- [LeetCode 47, Permutations II](https://leetcode.com/problems/permutations-ii/)
- [Jeff Erickson, Algorithms, chương 2: Backtracking](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf)
- [MDN: Array.prototype.sort, thứ tự mặc định so theo chuỗi](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) · [Python collections.Counter](https://docs.python.org/3/library/collections.html#collections.Counter) · [Java List.remove(int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(int)) · [Go spec: map types](https://go.dev/ref/spec#Map_types)
