---
title: "Combinations"
description: "Sinh mọi cách chọn k số trong 1..n bằng khuôn quay lui, và cắt nhánh khi phía sau không còn đủ số: cây giảm từ tổng các C(n, d) xuống đúng C(n + 1, k) nút."
date: 2026-12-08
tags: [algorithms, neetcode, backtracking]
type: problem
lc: 77
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/combinations/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
  - https://docs.python.org/3/library/itertools.html#itertools.combinations
  - https://www.php.net/manual/en/function.key.php
---

> [!tldr] Đọc nhanh
> - Khuôn của ga dùng nguyên: nhánh con bắt đầu từ `i + 1`, và chỉ **ghi khi `path` đủ k số**. Mỗi tổ hợp được sinh đúng một lần, theo thứ tự tăng dần.
> - Cắt nhánh theo số còn thiếu: còn thiếu `need = k − path.length` số thì số chọn ở tầng này không được vượt `n − need + 1`, vì sau nó phải còn đủ `need − 1` số.
> - Không cắt, cây có Σ C(n, d) nút với d từ 0 đến k. Có cắt, cây còn đúng C(n + 1, k) nút. Ở n = 20, k = 19: từ 1.048.575 lời gọi xuống 210.
> - Đầu ra có C(n, k) tổ hợp, mỗi tổ hợp dài k, nên không cách nào nhanh hơn O(k · C(n, k)). Cắt nhánh chỉ bỏ phần công phí đi vào ngõ cụt.

> [!info] Bối cảnh
> Bài LeetCode 77, thuộc [[posts/2026-11-28-neetcode-subsets-combinations|ga MISC-01: Quay lui: tập con và tổ hợp]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài này là Subsets với một điều kiện ghi khác: chỉ ghi ở tầng k. Chính điều kiện đó mở ra một kiểu cắt nhánh mà Subsets không có. Bạn chỉ cần biết mảng, vòng lặp và hàm đệ quy.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tổ hợp chập k của n** là một cách chọn k số khác nhau trong 1..n, không quan tâm thứ tự. Có C(n, k) = n! / (k! · (n − k)!) tổ hợp như vậy.
> - [[concepts/backtracking|Backtracking]] (quay lui) là thử một lựa chọn, đi tiếp, rồi gỡ nó ra để thử lựa chọn khác.
> - [[concepts/choice-tree|Choice Tree]] (cây lựa chọn) là cây mà mỗi nút là một lời giải dở dang, ở đây là một dãy tăng các số đã chọn.
> - [[concepts/start-index|Start Index]] là chỉ số đầu tiên vòng lặp ở một nút được xét, để `[2, 5]` không bị sinh lại thành `[5, 2]`.
> - [[concepts/search-space-pruning|Search Space Pruning]] (cắt không gian tìm kiếm) là bỏ cả một nhóm ứng viên khi chứng minh được không ứng viên nào trong nhóm là đáp án.
> - [[concepts/bitmask|Bitmask]] dùng bit j của một số nguyên để nói "có lấy số j + 1 hay không".
> - **path** là danh sách các số đang được giữ trên đường từ gốc tới nút hiện tại.

## Hình dung trước: chọn k người từ một hàng đánh số

n người đứng thành hàng, đeo số 1 đến n. Mình cần lập mọi đội k người. Để không lập cùng một đội hai lần, mình luôn chọn theo thứ tự số tăng dần: chọn người đầu, rồi chỉ nhìn về phía sau người đó để chọn người tiếp. Khi đội đủ k người, ghi lại rồi trả người cuối về hàng để thử người khác. Một người tinh ý hơn còn để ý: nếu đội còn thiếu 3 người mà phía sau người đang xét chỉ còn 1 người, thì chọn người này chắc chắn không lập được đội. Khỏi đi tiếp.

| Đời thường | Khái niệm |
|---|---|
| Hàng người đeo số 1..n | Các số được chọn |
| Đội đang lập | `path` |
| Chỉ nhìn về phía sau người vừa chọn | [[concepts/start-index\|Start Index]]: nhánh con bắt đầu từ `i + 1` |
| Đội đủ k người thì ghi lại | Ghi khi `path.length === k` |
| Trả người cuối về hàng để thử người khác | Gỡ lựa chọn (`pop`) |
| Còn thiếu `need` người, phía sau không đủ thì thôi | Cắt nhánh: `i ≤ n − need + 1` |
| Viết tên mọi đội ra giấy | Đầu ra C(n, k) tổ hợp, không cắt bớt được |

Cây lựa chọn của n = 4, k = 2 khi có cắt nhánh. Nút `[4]` ở tầng đầu bị cắt, vì sau số 4 không còn số nào để ghép:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  R["[ ] thiếu 2"]
  A["[1]"]
  B["[2]"]
  C["[3]"]
  X["[4] bị cắt"]
  D["[1,2]<br/>[1,3]<br/>[1,4]"]
  G["[2,3]<br/>[2,4]"]
  I["[3,4]"]
  R --> A
  R --> B
  R --> C
  R -.-> X
  A --> D
  B --> G
  C --> I
```

Mỗi ô lá ghi các tổ hợp dưới cùng một nút cha, tổng cộng sáu tổ hợp. Không cắt, cây có thêm nút `[4]`, một nút cụt không sinh ra gì.

## Vấn đề: mọi cách chọn k số trong 1..n

Cho hai số nguyên n và k với 1 ≤ k ≤ n ≤ 20. Trả về mọi tổ hợp k số khác nhau lấy từ 1..n, theo thứ tự bất kỳ. Chẳng hạn n = 4, k = 2 cho sáu tổ hợp: `[1, 2]`, `[1, 3]`, `[1, 4]`, `[2, 3]`, `[2, 4]`, `[3, 4]`. [Đề gốc LeetCode 77](https://leetcode.com/problems/combinations/)

Đầu ra lớn nhất là C(20, 10) = 184.756 tổ hợp, mỗi tổ hợp 10 số.

Mình từng nghĩ cứ viết k vòng lặp lồng nhau là xong, như hai vòng cho k = 2. Nhưng k là đầu vào, không biết trước được số vòng. Đệ quy chính là "số vòng lặp lồng nhau thay đổi được": mỗi tầng đệ quy là một vòng lặp.

## Cơ chế

### Cách 1: mặt nạ bit

Mọi tập con của 1..n ứng với một số `mask` từ 0 đến 2ⁿ − 1. Giữ những mask có đúng k bit bật. Đơn giản, nhưng luôn tốn 2ⁿ bước dù đầu ra nhỏ: n = 20, k = 19 chỉ có 20 tổ hợp mà vẫn phải duyệt 1.048.576 mask. Thời gian O(n · 2ⁿ), hoặc O(2ⁿ) cộng phần ghi nếu đếm bit bằng lệnh của máy (`Integer.bitCount`, `count_ones`).

### Cách 2: quay lui theo khuôn

Hàm `walk(start)`:
1. Nếu `path` đã đủ k số, ghi một **bản chép** và trả về.
2. Với mỗi `i` từ `start` đến n: thêm `i` vào `path`, gọi `walk(i + 1)`, bỏ `i` ra.

Nhánh con bắt đầu từ `i + 1` nên mọi `path` là dãy tăng, và mỗi tổ hợp xuất hiện đúng một lần. Cây này gồm mọi dãy tăng dài tối đa k, nên có Σ C(n, d) nút với d từ 0 đến k. Khi k gần n, con số đó tiến tới 2ⁿ: phần lớn nút là ngõ cụt, như `[18]` khi cần 19 số.

### Cách 3: quay lui có cắt nhánh

Ở một nút đang có `path.length` số, còn thiếu `need = k − path.length` số. Nếu chọn `i` ở tầng này thì các số sau phải lấy trong `i + 1..n`, tức `n − i` số. Cần `n − i ≥ need − 1`, nghĩa là:

```text
i ≤ n − need + 1
```

Đổi cận trên của vòng lặp từ `n` thành `n − need + 1` là đủ. Mọi nút còn lại trên cây đều dẫn tới ít nhất một tổ hợp, nên không còn ngõ cụt.

Đếm nút của cây đã cắt: ở độ sâu d, nút là một dãy tăng d số mà phần tử cuối đủ chỗ cho `k − d` số sau, tức số cuối ≤ n − k + d. Có C(n − k + d, d) dãy như vậy. Cộng theo d từ 0 tới k, đẳng thức "cây gậy khúc côn cầu" (hockey stick) của tam giác Pascal cho:

```text
Σ C(n − k + d, d) = C(n + 1, k)
```

| Cách | Số bước | Bộ nhớ phụ ngoài đầu ra |
|---|---|---|
| Mặt nạ bit | 2ⁿ mask, mỗi mask đọc n bit | O(n) |
| Quay lui | Σ C(n, d), d = 0..k | O(k) ngăn xếp |
| Quay lui có cắt nhánh | C(n + 1, k) | O(k) ngăn xếp |

Cả ba đều phải ghi đầu ra O(k · C(n, k)), nên đó là cận dưới chung.

### Đo: cắt nhánh tiết kiệm bao nhiêu

Đoạn đo trong `solution.ts` trên Node 24 đếm số lần gọi `walk` và đo thời gian sinh đủ danh sách:

| n, k | Số tổ hợp | Không cắt | Có cắt |
|---|---|---|---|
| 20, 10 | 184.756 | 616.666 lời gọi, 8,9 ms | 352.716 lời gọi, 7,2 ms |
| 20, 16 | 4.845 | 1.047.225 lời gọi, 6,2 ms | 20.349 lời gọi, 0,2 ms |
| 20, 19 | 20 | 1.048.575 lời gọi, 6,3 ms | 210 lời gọi, dưới 0,1 ms |

Số lời gọi khớp đúng công thức: 616.666 = (2²⁰ + C(20, 10)) / 2, còn 352.716 = C(21, 10). Khi k ở giữa, phần lớn thời gian là chép 184.756 tổ hợp ra, nên cắt nhánh chỉ lợi chút ít. Khi k gần n, cây không cắt gần như là cả 2ⁿ tập con, còn cây đã cắt chỉ còn vài trăm nút.

## Ví dụ chạy được

[TypeScript](../code/neetcode-combinations/solution.ts) · [Python](../code/neetcode-combinations/solution.py) · [Go](../code/neetcode-combinations/solution.go) · [Java](../code/neetcode-combinations/solution.java) · [JavaScript](../code/neetcode-combinations/solution.js) · [PHP](../code/neetcode-combinations/solution.php) · [Rust](../code/neetcode-combinations/solution.rs)

```ts
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
function combineBitmask(n: number, k: number): number[][] {
    const result: number[][] = []
    for (let mask = 0; mask < 1 << n; mask++) {
        const pick: number[] = []
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) pick.push(j + 1)
        }
        if (pick.length === k) result.push(pick)
    }
    return result
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
function combineBasic(n: number, k: number): number[][] {
    const result: number[][] = []
    const path: number[] = []
    function walk(start: number): void {
        if (path.length === k) {
            result.push([...path]) // chép, vì path còn bị sửa tiếp
            return
        }
        for (let i = start; i <= n; i++) {
            path.push(i)     // chọn
            walk(i + 1)      // đi sâu
            path.pop()       // gỡ lựa chọn
        }
    }
    walk(1)
    return result
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - path.length số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
function combine(n: number, k: number): number[][] {
    const result: number[][] = []
    const path: number[] = []
    function walk(start: number): void {
        const need = k - path.length
        if (need === 0) {
            result.push([...path])
            return
        }
        for (let i = start; i <= n - need + 1; i++) {
            path.push(i)
            walk(i + 1)
            path.pop()
        }
    }
    walk(1)
    return result
}
```

```python
# Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
def combine_bitmask(n: int, k: int) -> list[list[int]]:
    result = []
    for mask in range(1 << n):
        pick = [j + 1 for j in range(n) if mask & (1 << j)]
        if len(pick) == k:
            result.append(pick)
    return result


# Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
def combine_basic(n: int, k: int) -> list[list[int]]:
    result = []
    path = []

    def walk(start: int) -> None:
        if len(path) == k:
            result.append(path[:])  # chép, vì path còn bị sửa tiếp
            return
        for i in range(start, n + 1):
            path.append(i)  # chọn
            walk(i + 1)     # đi sâu
            path.pop()      # gỡ lựa chọn

    walk(1)
    return result


# Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - len(path) số,
# nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
def combine(n: int, k: int) -> list[list[int]]:
    result = []
    path = []

    def walk(start: int) -> None:
        need = k - len(path)
        if need == 0:
            result.append(path[:])
            return
        for i in range(start, n - need + 2):  # range không lấy đầu mút phải, nên + 2
            path.append(i)
            walk(i + 1)
            path.pop()

    walk(1)
    return result
```

```go
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
func combineBitmask(n, k int) [][]int {
	result := [][]int{}
	for mask := 0; mask < 1<<n; mask++ {
		pick := []int{}
		for j := 0; j < n; j++ {
			if mask&(1<<j) != 0 {
				pick = append(pick, j+1)
			}
		}
		if len(pick) == k {
			result = append(result, pick)
		}
	}
	return result
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
func combineBasic(n, k int) [][]int {
	result := [][]int{}
	path := []int{}
	var walk func(start int)
	walk = func(start int) {
		if len(path) == k {
			// Chép sang mảng mới: append(result, path) sẽ giữ chung mảng nền với path.
			result = append(result, append([]int(nil), path...))
			return
		}
		for i := start; i <= n; i++ {
			path = append(path, i)    // chọn
			walk(i + 1)               // đi sâu
			path = path[:len(path)-1] // gỡ lựa chọn
		}
	}
	walk(1)
	return result
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - len(path) số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
func combine(n, k int) [][]int {
	result := [][]int{}
	path := make([]int, 0, k)
	var walk func(start int)
	walk = func(start int) {
		need := k - len(path)
		if need == 0 {
			result = append(result, append([]int(nil), path...))
			return
		}
		for i := start; i <= n-need+1; i++ {
			path = append(path, i)
			walk(i + 1)
			path = path[:len(path)-1]
		}
	}
	walk(1)
	return result
}
```

```java
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
static List<List<Integer>> combineBitmask(int n, int k) {
    List<List<Integer>> result = new ArrayList<>();
    for (int mask = 0; mask < 1 << n; mask++) {
        if (Integer.bitCount(mask) != k) continue; // đếm bit bật, bỏ sớm
        List<Integer> pick = new ArrayList<>();
        for (int j = 0; j < n; j++) {
            if ((mask & (1 << j)) != 0) pick.add(j + 1);
        }
        result.add(pick);
    }
    return result;
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
static List<List<Integer>> combineBasic(int n, int k) {
    List<List<Integer>> result = new ArrayList<>();
    walkBasic(n, k, 1, new ArrayList<>(), result);
    return result;
}

static void walkBasic(int n, int k, int start, List<Integer> path, List<List<Integer>> result) {
    if (path.size() == k) {
        result.add(new ArrayList<>(path)); // chép, vì path còn bị sửa tiếp
        return;
    }
    for (int i = start; i <= n; i++) {
        path.add(i);                  // chọn
        walkBasic(n, k, i + 1, path, result); // đi sâu
        path.remove(path.size() - 1); // gỡ lựa chọn theo chỉ số, không phải remove(Integer)
    }
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - path.size() số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
static List<List<Integer>> combine(int n, int k) {
    List<List<Integer>> result = new ArrayList<>();
    walk(n, k, 1, new ArrayList<>(), result);
    return result;
}

static void walk(int n, int k, int start, List<Integer> path, List<List<Integer>> result) {
    int need = k - path.size();
    if (need == 0) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (int i = start; i <= n - need + 1; i++) {
        path.add(i);
        walk(n, k, i + 1, path, result);
        path.remove(path.size() - 1);
    }
}
```

```js
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
function combineBitmask(n, k) {
    const result = []
    for (let mask = 0; mask < 1 << n; mask++) {
        const pick = []
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) pick.push(j + 1)
        }
        if (pick.length === k) result.push(pick)
    }
    return result
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
function combineBasic(n, k) {
    const result = []
    const path = []
    function walk(start) {
        if (path.length === k) {
            result.push([...path]) // chép, vì path còn bị sửa tiếp
            return
        }
        for (let i = start; i <= n; i++) {
            path.push(i)     // chọn
            walk(i + 1)      // đi sâu
            path.pop()       // gỡ lựa chọn
        }
    }
    walk(1)
    return result
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - path.length số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
function combine(n, k) {
    const result = []
    const path = []
    function walk(start) {
        const need = k - path.length
        if (need === 0) {
            result.push([...path])
            return
        }
        for (let i = start; i <= n - need + 1; i++) {
            path.push(i)
            walk(i + 1)
            path.pop()
        }
    }
    walk(1)
    return result
}
```

```php
<?php
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
function combineBitmask(int $n, int $k): array {
    $result = [];
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        $pick = [];
        for ($j = 0; $j < $n; $j++) {
            if ($mask & (1 << $j)) $pick[] = $j + 1;
        }
        if (count($pick) === $k) $result[] = $pick;
    }
    return $result;
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
function combineBasic(int $n, int $k): array {
    $result = [];
    $path = [];
    $walk = function (int $start) use (&$walk, &$result, &$path, $n, $k): void {
        if (count($path) === $k) {
            $result[] = $path; // mảng PHP được chép khi gán, nên đây đã là bản chụp
            return;
        }
        for ($i = $start; $i <= $n; $i++) {
            $path[] = $i;     // chọn
            $walk($i + 1);    // đi sâu
            array_pop($path); // gỡ lựa chọn
        }
    };
    $walk(1);
    return $result;
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - count(path) số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
function combine(int $n, int $k): array {
    $result = [];
    $path = [];
    $walk = function (int $start) use (&$walk, &$result, &$path, $n, $k): void {
        $need = $k - count($path);
        if ($need === 0) {
            $result[] = $path;
            return;
        }
        for ($i = $start; $i <= $n - $need + 1; $i++) {
            $path[] = $i;
            $walk($i + 1);
            array_pop($path);
        }
    };
    $walk(1);
    return $result;
}
```

```rust
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
fn combine_bitmask(n: i32, k: i32) -> Vec<Vec<i32>> {
    (0u32..1 << n)
        .filter(|mask| mask.count_ones() == k as u32) // đếm bit bật, bỏ sớm
        .map(|mask| (0..n).filter(|j| mask & (1 << j) != 0).map(|j| j + 1).collect())
        .collect()
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
fn combine_basic(n: i32, k: i32) -> Vec<Vec<i32>> {
    fn walk(n: i32, k: usize, start: i32, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == k {
            result.push(path.clone()); // bắt buộc clone: không đẩy được &mut vào kết quả
            return;
        }
        for i in start..=n {
            path.push(i);                     // chọn
            walk(n, k, i + 1, path, result);  // đi sâu
            path.pop();                       // gỡ lựa chọn
        }
    }
    let mut result = Vec::new();
    walk(n, k as usize, 1, &mut Vec::new(), &mut result);
    result
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - path.len() số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {
    fn walk(n: i32, k: usize, start: i32, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        let need = (k - path.len()) as i32;
        if need == 0 {
            result.push(path.clone());
            return;
        }
        for i in start..=n - need + 1 {
            path.push(i);
            walk(n, k, i + 1, path, result);
            path.pop();
        }
    }
    let mut result = Vec::new();
    walk(n, k as usize, 1, &mut Vec::with_capacity(k as usize), &mut result);
    result
}
```

Mỗi file kiểm 7 ca, so sánh không phụ thuộc thứ tự (sắp xếp danh sách tổ hợp trước khi so). Năm ca cố định gồm (4, 2), (1, 1), (5, 5), (4, 1) và (5, 3). Ca thứ sáu sinh n = 20, k = 10 và kiểm đủ 184.756 tổ hợp, mỗi tổ hợp tăng dần, không trùng. Ca thứ bảy đòi ba cách khớp nhau và số tổ hợp bằng C(n, k) với mọi 1 ≤ k ≤ n ≤ 10. Kết quả của cả bảy ngôn ngữ:

```text
7/7 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
n=20, k=10: 184756 tổ hợp; không cắt 616666 lời gọi, 8.9 ms; có cắt 352716 lời gọi, 7.2 ms
n=20, k=16: 4845 tổ hợp; không cắt 1047225 lời gọi, 6.2 ms; có cắt 20349 lời gọi, 0.2 ms
n=20, k=19: 20 tổ hợp; không cắt 1048575 lời gọi, 6.3 ms; có cắt 210 lời gọi, 0.0 ms
```

## Hiểu lầm và bẫy hay gặp

- **Ghi thẳng `path` thay vì bản chép.** Trong TypeScript, JavaScript, Python và Java, mọi phần tử của kết quả trỏ về cùng một danh sách, và khi đệ quy xong nó rỗng. PHP thì không cần chép: mảng được chép khi gán. Rust bắt buộc `clone()`.
- **Go: `append(result, path)` giữ chung mảng nền.** Bản Go cấp sẵn `path` dung lượng k, nên mọi lần `append` sau đều ghi đè lên cùng vùng nhớ, và mọi tổ hợp đã lưu đổi theo. Phải chép bằng `append([]int(nil), path...)`.
- **Lệch một ở cận cắt nhánh.** `i ≤ n − need` bỏ mất nhánh hợp lệ cuối cùng: n = 4, k = 2 chỉ còn `[1, 2]`, `[1, 3]`, `[2, 3]`. Cận đúng là `n − need + 1`. Python thêm một lần lệch nữa vì `range` không lấy đầu mút phải: `range(start, n − need + 2)`.
- **Bắt đầu nhánh con từ `start + 1` thay vì `i + 1`.** Lỗi gõ quen tay này sinh cả dãy không tăng, như `[3, 2]`, và tổ hợp trùng.
- **Viết k vòng lặp lồng nhau.** Chỉ được khi k cố định. Với k là đầu vào, mỗi tầng đệ quy đóng vai một vòng lặp.
- **Java `path.remove(i)` với `List<Integer>`.** Đối số kiểu `int` gọi bản xóa **theo chỉ số**, còn `Integer` gọi bản xóa **theo giá trị**. Bản Java gỡ bằng `path.remove(path.size() - 1)`, luôn là theo chỉ số. Viết `path.remove(i)` với ý "bỏ số i" sẽ xóa nhầm phần tử thứ i, hoặc ném `IndexOutOfBoundsException`.
- **PHP: đặt tên hàm trùng hàm có sẵn.** Hàm phụ đặt tên `key` gây lỗi `Cannot redeclare key()`, vì PHP đã có [`key()`](https://www.php.net/manual/en/function.key.php) cho mảng và tên hàm không phân biệt hoa thường. Bản PHP đặt tên `comboKey`.
- **Rust: closure không tự gọi lại được.** Một closure cũng không thể vừa mượn `&mut path` vừa đẩy vào `result` mà qua được borrow checker một cách gọn gàng. Bản Rust dùng một `fn` lồng nhận `path` và `result` dưới dạng `&mut` tường minh.

## Câu hỏi tự kiểm tra

> [!question]- Với n = 5, k = 3, ở gốc cây có cắt, vòng lặp thử những số nào?
> Còn thiếu 3 số, nên cận là 5 − 3 + 1 = 3. Gốc thử 1, 2 và 3. Chọn 4 thì phía sau chỉ còn 5, không đủ hai số.

> [!question]- Vì sao cây không cắt của n = 20, k = 19 có 1.048.575 nút, gần bằng 2²⁰?
> Cây gồm mọi dãy tăng dài tối đa 19, tức mọi tập con của 20 số trừ tập đủ 20. Có 2²⁰ − 1 = 1.048.575 tập như vậy. Chỉ 20 trong số đó là đáp án.

> [!question]- Cách cắt nhánh này có giúp Subsets không?
> Không. Subsets ghi ở mọi nút, nên không nút nào là ngõ cụt; điều kiện "phải đủ k số" không tồn tại. Cắt nhánh chỉ có ích khi đáp án nằm ở một tầng cố định hoặc có điều kiện có thể biết trước là không đạt được.

> [!question]- Có cần sắp xếp hay bỏ trùng như Subsets II không?
> Không. Các số 1..n đã tăng dần và khác nhau, nên khuôn với nhánh con từ `i + 1` đã sinh mỗi tổ hợp đúng một lần.

## Tham khảo

- [LeetCode 77, Combinations](https://leetcode.com/problems/combinations/)
- [Jeff Erickson, Algorithms, chương 2: Backtracking](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf)
- [Python itertools.combinations](https://docs.python.org/3/library/itertools.html#itertools.combinations), sinh tổ hợp theo đúng thứ tự từ điển như cách 3
- [PHP manual, hàm `key()`](https://www.php.net/manual/en/function.key.php)
