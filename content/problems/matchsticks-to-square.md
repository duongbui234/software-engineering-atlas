---
title: "Matchsticks to Square"
description: "Ghép mọi que diêm thành một hình vuông là bài chia k nhóm bằng nhau với k = 4: ba phép loại sớm riêng của bài, đổ que vào 4 cạnh có cắt nhánh, nhớ theo mặt nạ bit và DP trên tập con O(n·2ⁿ), kèm số nút đếm thật trên một bộ 15 que không ghép được."
date: 2026-12-11
tags: [algorithms, neetcode, backtracking, bitmask]
type: problem
lc: 473
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/matchsticks-to-square/
  - https://leetcode.com/problems/partition-to-k-equal-sum-subsets/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
---

> [!tldr] Đọc nhanh
> - Dùng hết mọi que, không bẻ que, ghép thành hình vuông: tức là chia các que thành **4 nhóm có tổng bằng nhau**. Đây đúng là [[problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] với k = 4 và `cạnh = chu vi / 4`.
> - Ba phép loại sớm, mỗi cái O(n): ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
> - [[concepts/bucket-filling|Đổ que vào 4 cạnh]] có cắt nhánh: [[concepts/largest-first-ordering|que dài trước]], bỏ cạnh trùng độ dài với cạnh trước, [[concepts/empty-bucket-pruning|chỉ thử một cạnh rỗng]]. Trên một bộ 15 que không ghép được, cách này tốn 60 656 nút.
> - Nhớ theo [[concepts/bitmask|mặt nạ bit]] "que nào đã dùng" hoặc [[concepts/subset-bitmask-dp|DP trên tập con]]: O(n·2ⁿ), với n ≤ 15 là khoảng nửa triệu bước, trên cùng bộ đó chỉ 20 841 và 6 224 nút.

> [!info] Bối cảnh
> Bài LeetCode 473, thuộc [[posts/2026-12-11-neetcode-bucket-backtracking|ga 9: Quay lui chia nhóm]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài neo của ga là [[problems/partition-to-k-equal-sum-subsets|LeetCode 698]]; trang này tập trung vào chỗ bài que diêm khác bài đó. Bạn cần biết [[concepts/backtracking|quay lui]] và phép AND, OR trên số nguyên.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Chu vi** (perimeter): tổng độ dài mọi que. **Cạnh** (side) là `chu vi / 4`, độ dài mỗi cạnh của hình vuông cần ghép.
> - **Giỏ** (bucket): ở bài này mỗi cạnh của hình vuông là một giỏ, và **mục tiêu mỗi giỏ** (per-bucket target) là độ dài cạnh.
> - **Nhánh**, **cắt nhánh** (branch, prune): mỗi lựa chọn "que này ghép vào cạnh nào" mở một nhánh; cắt nhánh là bỏ qua nhánh chứng minh được là vô ích.
> - **Nút**: một lần gọi đệ quy, tức một trạng thái đã ghé. Mình đếm nút để so các cách mà không phụ thuộc máy.
> - [[concepts/bitmask|Mặt nạ bit]] (bitmask): số nguyên mà bit i bật nghĩa là que thứ i đã dùng. n ≤ 15 cho 2¹⁵ = 32 768 mặt nạ.
> - [[concepts/symmetry-pruning|Cắt nhánh đối xứng]]: bốn cạnh của hình vuông không có tên riêng, nên hai cách ghép chỉ khác nhau ở thứ tự cạnh là một.

## Hình dung trước: xếp que diêm thành khung ảnh vuông

Bạn đổ một hộp que diêm dài ngắn khác nhau ra bàn, muốn xếp thành một khung ảnh vuông, nối que đầu với đầu, không bẻ que nào và không thừa que nào. Trước khi xếp, bạn có thể biết ngay vài trường hợp vô vọng: chưa tới 4 que thì không đủ 4 cạnh; tổng chiều dài không chia đều làm 4; hay có một que dài hơn cả một cạnh.

Nếu qua được ba câu hỏi đó, bạn xếp que dài nhất trước, vì nó kén chỗ nhất. Hai cạnh đang dài bằng nhau thì nối vào cạnh nào cũng như nhau. Và thử nối que vào một cạnh còn trống mà không thành thì cạnh trống khác cũng không thành.

| Đời thường | Khái niệm |
|---|---|
| Que diêm, chiều dài của nó | `sticks[i]` |
| Bốn cạnh của khung | 4 giỏ, mảng `len` |
| Mỗi cạnh dài đúng một mức | `side = chu vi / 4` |
| Ba câu hỏi trước khi xếp | ba phép loại sớm |
| Nối que vào một cạnh, hỏng thì gỡ ra | [[concepts/bucket-filling\|đổ vào giỏ]] + [[concepts/backtracking\|quay lui]] |
| Xếp que dài nhất trước | [[concepts/largest-first-ordering\|xếp vật lớn trước]] |
| Hai cạnh dài bằng nhau thì chỉ thử một | bỏ cạnh trùng độ dài ([[concepts/symmetry-pruning\|đối xứng]]) |
| Cạnh trống này hỏng thì cạnh trống kia cũng hỏng | [[concepts/empty-bucket-pruning\|cắt nhánh giỏ rỗng]] |
| Ghi sổ "đã dùng những que nào" | [[concepts/bitmask\|mặt nạ bit]] `mask` |

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 14, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  A["đầu vào: các que"] --> B["ít hơn 4 que?"]
  B -->|"có"| F["false"]
  B -->|"không"| C["chu vi chia hết<br/>cho 4?"]
  C -->|"không"| F
  C -->|"có"| D["que dài nhất<br/>dài hơn cạnh?"]
  D -->|"có"| F
  D -->|"không"| E["tìm kiếm: chia que<br/>vào 4 cạnh"]
  E --> G["true hoặc false"]
```

## Vấn đề: bốn cạnh bằng nhau từ những que không đều

Cho mảng `matchsticks`, mỗi phần tử là độ dài một que. Hỏi có dùng **hết** mọi que, mỗi que đúng một lần và không bẻ, để ghép thành một hình vuông không. Giới hạn: 1 ≤ n ≤ 15, mỗi que dài từ 1 tới 10⁸. [Đề gốc LeetCode 473](https://leetcode.com/problems/matchsticks-to-square/)

Ví dụ của mình: `[3, 3, 2, 2, 2, 2, 1, 1]` cho `true`: chu vi 16, cạnh 4, bốn cạnh `{3, 1}`, `{3, 1}`, `{2, 2}`, `{2, 2}`. `[2, 2, 2, 2, 2, 2]` cho `false`: chu vi 12, cạnh 3, nhưng que dài 2 không cộng ra 3 được. `[8, 1, 1, 1, 1, 4, 4]` cho `false` ngay: cạnh 5 mà có que dài 8.

Mình từng nghĩ bài này cần hình học gì đó. Hóa ra không: một hình vuông chỉ cần bốn cạnh bằng nhau, và mỗi cạnh là tổng các que nối vào nó. Vậy câu hỏi là "chia được n số thành 4 nhóm tổng bằng nhau không", đúng bài 698 với k = 4.

## Cơ chế

### Ba phép loại sớm của bài que diêm

Bài 698 có hai phép loại sớm; bài này có ba, vì đề không hứa n ≥ k:

1. **Ít hơn 4 que.** Ba que không thể thành bốn cạnh khác rỗng. Nói cho chặt thì hai phép kiểm sau đã bao luôn trường hợp này: nếu chu vi là `4 · cạnh` và không que nào dài hơn cạnh, thì 3 que cộng lại nhiều nhất `3 · cạnh`, không đủ. Mình vẫn kiểm `n < 4` riêng vì nó rẻ và nói đúng ý đề.
2. **Chu vi không chia hết cho 4.** Không có độ dài cạnh nguyên.
3. **Có que dài hơn cạnh.** Que đó không nằm vừa cạnh nào.

Chu vi lớn nhất là 15 · 10⁸ = 1,5 · 10⁹, vẫn vừa số nguyên 32 bit có dấu (tới khoảng 2,1 · 10⁹), nên Java và Rust dùng `int`/`i32` được; nhưng nếu bạn viết `cur + sticks[i]` trên một biến đã gần chu vi thì phải cẩn thận. Ở đây `cur` không bao giờ vượt `side`, nên tổng lớn nhất là `2 · side`, an toàn.

### Cách 1: đổ que vào 4 cạnh, ngây thơ

Mảng `len` có 4 phần tử. `place(i)` thử nối `sticks[i]` vào từng cạnh còn chỗ, gọi `place(i + 1)`, hỏng thì gỡ ra. Khi `i = n` thì xong: không cạnh nào vượt `side` mà tổng là `4 · side`, nên cả bốn cạnh đều đủ. Thời gian tệ nhất O(4ⁿ), với n = 15 là khoảng 10⁹ nhánh; bộ nhớ O(n).

### Cách 2: có cắt nhánh

Giống hệt cách 2 của bài 698: sắp que giảm dần, bỏ cạnh có độ dài bằng cạnh trước nó, và sau khi gỡ que ra khỏi một cạnh mà cạnh đó trở về rỗng thì dừng. Với k = 4, cắt nhánh đối xứng bỏ được tới 4! = 24 cách đặt tên cạnh cho mỗi cách ghép.

### Cách 3: ghép xong từng cạnh một, nhớ theo mặt nạ

Trạng thái là `mask` (que nào đã dùng) và `cur` (độ dài cạnh đang ghép). Cạnh đủ `side` thì `cur` về 0 và sang cạnh mới. Vì ba cạnh đã xong đều dài đúng `side`, `cur = tổng(mask) % side`, nên `mask` đủ làm khóa nhớ cho mảng `dead`. O(n · 2ⁿ) thời gian, O(2ⁿ) bộ nhớ.

### Cách 4: DP trên tập con

`dp[mask]` là độ dài cạnh đang ghép dở sau khi dùng đúng các que trong `mask`, hoặc −1. `dp[0] = 0`; duyệt `mask` tăng dần, thêm que i nếu `dp[mask] + sticks[i] ≤ side`, ghi `(dp[mask] + sticks[i]) % side` vào `dp[mask | 1 << i]`. Đáp án: `dp[full] = 0`. Đây là [[concepts/subset-bitmask-dp|DP trên tập con]], O(n · 2ⁿ), không phụ thuộc dữ liệu.

### So sánh

| Cách | Thời gian | Bộ nhớ thêm | Ghi chú |
|---|---|---|---|
| đổ vào 4 cạnh, ngây thơ | O(4ⁿ) | O(n) | đúng, nhưng tới 10⁹ nhánh với n = 15 |
| đổ vào 4 cạnh, có cắt nhánh | tệ nhất vẫn hàm mũ | O(n) | thường nhanh nhất với bộ "có" |
| ghép từng cạnh, nhớ theo mặt nạ | O(n · 2ⁿ) | O(2ⁿ) | chỉ ghé các mặt nạ cần |
| [[concepts/subset-bitmask-dp\|DP trên tập con]] | O(n · 2ⁿ) | O(2ⁿ) | duyệt đủ 32 768 mặt nạ |

File TypeScript đếm nút trên hai bộ "không ghép được" khó, cả hai qua được ba phép loại sớm. Bộ 15 que mình tìm bằng cách thử ngẫu nhiên, chọn bộ làm cách 2 tốn nhiều nút nhất:

| Bộ | ngây thơ | cắt nhánh | mặt nạ + nhớ | DP tập con (mặt nạ đi tới được) |
|---|---|---|---|---|
| 12 que, cạnh 53 | 291 169 nút | 1 988 nút | 2 763 nút | 971 |
| 15 que, cạnh 219 | không chạy (tới 4¹⁵ nhánh) | 60 656 nút | 20 841 nút | 6 224 |

Bộ 12 que ở đây chính là bộ 12 số của trang 698 với k = 4, nên số nút giống hệt. Ở bộ 15 que, cắt nhánh vẫn tốn gấp 3 lần cách nhớ theo mặt nạ và gấp 10 lần số mặt nạ DP đi tới được. Mọi cách đều chạy dưới 7 ms ở đây, nên mình đọc số nút chứ không đọc mili giây.

## Ví dụ chạy được

Mỗi file chạy bốn cách trên 6 ca viết tay (gồm ba ca cho ba phép loại sớm và một ca que dài 10⁸), 10 lượt × 300 bộ ngẫu nhiên nhỏ (n ≤ 8) so với đáp án mẫu thử mọi cách gán 4ⁿ, và 2 lượt × 20 bộ 15 que: nửa cắt ra từ bốn cạnh dài 60 (phải ra `true`), nửa ngẫu nhiên; ba cách nhanh phải cho cùng kết quả. Bản TypeScript và JavaScript in thêm bảng đếm nút.

[TypeScript](../code/neetcode-matchsticks-to-square/solution.ts) · [Python](../code/neetcode-matchsticks-to-square/solution.py) · [Go](../code/neetcode-matchsticks-to-square/solution.go) · [Java](../code/neetcode-matchsticks-to-square/solution.java) · [JavaScript](../code/neetcode-matchsticks-to-square/solution.js) · [PHP](../code/neetcode-matchsticks-to-square/solution.php) · [Rust](../code/neetcode-matchsticks-to-square/solution.rs)

```ts
let nodes = 0; // đếm nút (một lần gọi đệ quy, hay một mặt nạ DP đi tới được), chỉ để so các cách

// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
function sideLength(sticks: number[]): number {
  if (sticks.length < 4) return -1;
  const perimeter = sticks.reduce((a, b) => a + b, 0);
  if (perimeter % 4 !== 0) return -1;
  const side = perimeter / 4;
  return Math.max(...sticks) > side ? -1 : side;
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
function naive(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const len = [0, 0, 0, 0];
  const place = (i: number): boolean => {
    nodes++;
    if (i === sticks.length) return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
    for (let s = 0; s < 4; s++) {
      if (len[s] + sticks[i] > side) continue;
      len[s] += sticks[i];
      if (place(i + 1)) return true;
      len[s] -= sticks[i]; // gỡ lựa chọn
    }
    return false;
  };
  return place(0);
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
function pruned(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const xs = [...sticks].sort((a, b) => b - a); // giảm dần; sort() không đối số so theo chuỗi
  const len = [0, 0, 0, 0];
  const place = (i: number): boolean => {
    nodes++;
    if (i === xs.length) return true;
    for (let s = 0; s < 4; s++) {
      if (len[s] + xs[i] > side) continue;
      if (s > 0 && len[s] === len[s - 1]) continue; // cùng độ dài với cạnh trước: nhánh y hệt
      len[s] += xs[i];
      if (place(i + 1)) return true;
      len[s] -= xs[i];
      if (len[s] === 0) break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
    }
    return false;
  };
  return place(0);
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
function byMask(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n);
  // cur là độ dài cạnh đang ghép, luôn bằng tổng(mask) % side, nên mask đủ làm khóa nhớ.
  const fill = (mask: number, cur: number): boolean => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + sticks[i] > side) continue;
      const next = cur + sticks[i] === side ? 0 : cur + sticks[i]; // đủ cạnh thì sang cạnh mới
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
function subsetDp(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // đếm số mặt nạ đi tới được
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + sticks[i];
      if (s <= side) dp[mask | (1 << i)] = s % side;
    }
  }
  return dp[(1 << n) - 1] === 0;
}
```

```python
def side_length(sticks: list[int]) -> int:
    """Ba phép loại sớm: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh."""
    if len(sticks) < 4:
        return -1
    perimeter = sum(sticks)
    if perimeter % 4:
        return -1
    side = perimeter // 4
    return -1 if max(sticks) > side else side


# Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
def naive(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    length = [0, 0, 0, 0]

    def place(i: int) -> bool:
        if i == len(sticks):
            return True  # chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
        for s in range(4):
            if length[s] + sticks[i] > side:
                continue
            length[s] += sticks[i]
            if place(i + 1):
                return True
            length[s] -= sticks[i]  # gỡ lựa chọn
        return False

    return place(0)


# Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
def pruned(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    xs = sorted(sticks, reverse=True)
    length = [0, 0, 0, 0]

    def place(i: int) -> bool:
        if i == len(xs):
            return True
        for s in range(4):
            if length[s] + xs[i] > side:
                continue
            if s > 0 and length[s] == length[s - 1]:
                continue  # cùng độ dài với cạnh trước: nhánh y hệt
            length[s] += xs[i]
            if place(i + 1):
                return True
            length[s] -= xs[i]
            if length[s] == 0:
                break  # một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
        return False

    return place(0)


# Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
def by_mask(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    n = len(sticks)
    full = (1 << n) - 1
    dead = bytearray(1 << n)

    # cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
    def fill(mask: int, cur: int) -> bool:
        if mask == full:
            return True
        if dead[mask]:
            return False
        for i in range(n):
            if mask >> i & 1 or cur + sticks[i] > side:
                continue
            nxt = 0 if cur + sticks[i] == side else cur + sticks[i]
            if fill(mask | 1 << i, nxt):
                return True
        dead[mask] = 1
        return False

    return fill(0, 0)


# Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
def subset_dp(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    n = len(sticks)
    dp = [-1] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] < 0:
            continue
        for i in range(n):
            if mask >> i & 1:
                continue
            s = dp[mask] + sticks[i]
            if s <= side:
                dp[mask | 1 << i] = s % side
    return dp[-1] == 0
```

```go
// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
func sideLength(sticks []int) int {
	if len(sticks) < 4 {
		return -1
	}
	perimeter := 0
	for _, x := range sticks {
		perimeter += x
	}
	if perimeter%4 != 0 || slices.Max(sticks) > perimeter/4 {
		return -1
	}
	return perimeter / 4
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
func naive(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	var length [4]int
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(sticks) {
			return true // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
		}
		for s := 0; s < 4; s++ {
			if length[s]+sticks[i] > side {
				continue
			}
			length[s] += sticks[i]
			if place(i + 1) {
				return true
			}
			length[s] -= sticks[i] // gỡ lựa chọn
		}
		return false
	}
	return place(0)
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
func pruned(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	xs := slices.Clone(sticks) // sắp trên bản sao: slice chung mảng nền với người gọi
	slices.SortFunc(xs, func(a, b int) int { return b - a })
	var length [4]int
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(xs) {
			return true
		}
		for s := 0; s < 4; s++ {
			if length[s]+xs[i] > side {
				continue
			}
			if s > 0 && length[s] == length[s-1] {
				continue // cùng độ dài với cạnh trước: nhánh y hệt
			}
			length[s] += xs[i]
			if place(i + 1) {
				return true
			}
			length[s] -= xs[i]
			if length[s] == 0 {
				break // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
			}
		}
		return false
	}
	return place(0)
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
func byMask(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	n := len(sticks)
	dead := make([]bool, 1<<n)
	// cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
	var fill func(mask, cur int) bool
	fill = func(mask, cur int) bool {
		if mask == 1<<n-1 {
			return true
		}
		if dead[mask] {
			return false
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 || cur+sticks[i] > side {
				continue
			}
			next := cur + sticks[i]
			if next == side {
				next = 0 // đủ cạnh thì sang cạnh mới
			}
			if fill(mask|1<<i, next) {
				return true
			}
		}
		dead[mask] = true
		return false
	}
	return fill(0, 0)
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
func subsetDp(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	n := len(sticks)
	dp := make([]int, 1<<n)
	for i := range dp {
		dp[i] = -1
	}
	dp[0] = 0
	for mask := 0; mask < 1<<n; mask++ {
		if dp[mask] < 0 {
			continue
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 {
				continue
			}
			if s := dp[mask] + sticks[i]; s <= side {
				dp[mask|1<<i] = s % side
			}
		}
	}
	return dp[1<<n-1] == 0
}
```

```java
// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
// Chu vi tối đa 15 · 10^8 = 1,5 · 10^9 vẫn vừa int 32 bit có dấu (tới khoảng 2,1 · 10^9).
static int sideLength(int[] sticks) {
    if (sticks.length < 4) return -1;
    int perimeter = Arrays.stream(sticks).sum();
    if (perimeter % 4 != 0) return -1;
    int side = perimeter / 4;
    return Arrays.stream(sticks).max().getAsInt() > side ? -1 : side;
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
static boolean naive(int[] sticks) {
    int side = sideLength(sticks);
    return side >= 0 && place(sticks, 0, new int[4], side);
}

static boolean place(int[] sticks, int i, int[] len, int side) {
    if (i == sticks.length) return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
    for (int s = 0; s < 4; s++) {
        if (len[s] + sticks[i] > side) continue;
        len[s] += sticks[i];
        if (place(sticks, i + 1, len, side)) return true;
        len[s] -= sticks[i]; // gỡ lựa chọn
    }
    return false;
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
static boolean pruned(int[] sticks) {
    int side = sideLength(sticks);
    if (side < 0) return false;
    int[] xs = sticks.clone();
    Arrays.sort(xs); // int[] chỉ sắp tăng dần, nên đảo lại tại chỗ
    for (int l = 0, r = xs.length - 1; l < r; l++, r--) { int t = xs[l]; xs[l] = xs[r]; xs[r] = t; }
    return placePruned(xs, 0, new int[4], side);
}

static boolean placePruned(int[] xs, int i, int[] len, int side) {
    if (i == xs.length) return true;
    for (int s = 0; s < 4; s++) {
        if (len[s] + xs[i] > side) continue;
        if (s > 0 && len[s] == len[s - 1]) continue; // cùng độ dài với cạnh trước: nhánh y hệt
        len[s] += xs[i];
        if (placePruned(xs, i + 1, len, side)) return true;
        len[s] -= xs[i];
        if (len[s] == 0) break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
    }
    return false;
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
static boolean byMask(int[] sticks) {
    int side = sideLength(sticks);
    return side >= 0 && fill(sticks, 0, 0, side, new boolean[1 << sticks.length]);
}

// cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
static boolean fill(int[] sticks, int mask, int cur, int side, boolean[] dead) {
    int n = sticks.length;
    if (mask == (1 << n) - 1) return true;
    if (dead[mask]) return false;
    for (int i = 0; i < n; i++) {
        if ((mask & (1 << i)) != 0 || cur + sticks[i] > side) continue;
        int next = cur + sticks[i] == side ? 0 : cur + sticks[i]; // đủ cạnh thì sang cạnh mới
        if (fill(sticks, mask | (1 << i), next, side, dead)) return true;
    }
    dead[mask] = true;
    return false;
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
static boolean subsetDp(int[] sticks) {
    int side = sideLength(sticks);
    if (side < 0) return false;
    int n = sticks.length;
    int[] dp = new int[1 << n];
    Arrays.fill(dp, -1);
    dp[0] = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (dp[mask] < 0) continue;
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0) continue;
            int s = dp[mask] + sticks[i];
            if (s <= side) dp[mask | (1 << i)] = s % side;
        }
    }
    return dp[(1 << n) - 1] == 0;
}
```

```js
let nodes = 0; // đếm nút (một lần gọi đệ quy, hay một mặt nạ DP đi tới được), chỉ để so các cách

// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
function sideLength(sticks) {
  if (sticks.length < 4) return -1;
  const perimeter = sticks.reduce((a, b) => a + b, 0);
  if (perimeter % 4 !== 0) return -1;
  const side = perimeter / 4;
  return Math.max(...sticks) > side ? -1 : side;
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
function naive(sticks) {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const len = [0, 0, 0, 0];
  const place = (i) => {
    nodes++;
    if (i === sticks.length) return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
    for (let s = 0; s < 4; s++) {
      if (len[s] + sticks[i] > side) continue;
      len[s] += sticks[i];
      if (place(i + 1)) return true;
      len[s] -= sticks[i]; // gỡ lựa chọn
    }
    return false;
  };
  return place(0);
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
function pruned(sticks) {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const xs = [...sticks].sort((a, b) => b - a); // giảm dần; sort() không đối số so theo chuỗi
  const len = [0, 0, 0, 0];
  const place = (i) => {
    nodes++;
    if (i === xs.length) return true;
    for (let s = 0; s < 4; s++) {
      if (len[s] + xs[i] > side) continue;
      if (s > 0 && len[s] === len[s - 1]) continue; // cùng độ dài với cạnh trước: nhánh y hệt
      len[s] += xs[i];
      if (place(i + 1)) return true;
      len[s] -= xs[i];
      if (len[s] === 0) break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
    }
    return false;
  };
  return place(0);
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
function byMask(sticks) {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n);
  // cur là độ dài cạnh đang ghép, luôn bằng tổng(mask) % side, nên mask đủ làm khóa nhớ.
  const fill = (mask, cur) => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + sticks[i] > side) continue;
      const next = cur + sticks[i] === side ? 0 : cur + sticks[i]; // đủ cạnh thì sang cạnh mới
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
function subsetDp(sticks) {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // đếm số mặt nạ đi tới được
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + sticks[i];
      if (s <= side) dp[mask | (1 << i)] = s % side;
    }
  }
  return dp[(1 << n) - 1] === 0;
}
```

```php
// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
function sideLength(array $sticks): int {
    if (count($sticks) < 4) return -1;
    $perimeter = array_sum($sticks);
    if ($perimeter % 4 !== 0) return -1;
    $side = intdiv($perimeter, 4);
    return max($sticks) > $side ? -1 : $side;
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
function naive(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $len = [0, 0, 0, 0];
    $place = function (int $i) use (&$place, &$len, $sticks, $side): bool {
        if ($i === count($sticks)) return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
        for ($s = 0; $s < 4; $s++) {
            if ($len[$s] + $sticks[$i] > $side) continue;
            $len[$s] += $sticks[$i];
            if ($place($i + 1)) return true;
            $len[$s] -= $sticks[$i]; // gỡ lựa chọn
        }
        return false;
    };
    return $place(0);
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
function pruned(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    rsort($sticks); // mảng PHP truyền theo giá trị, sắp ở đây không đụng mảng của người gọi
    $len = [0, 0, 0, 0];
    $place = function (int $i) use (&$place, &$len, $sticks, $side): bool {
        if ($i === count($sticks)) return true;
        for ($s = 0; $s < 4; $s++) {
            if ($len[$s] + $sticks[$i] > $side) continue;
            if ($s > 0 && $len[$s] === $len[$s - 1]) continue; // cùng độ dài với cạnh trước: nhánh y hệt
            $len[$s] += $sticks[$i];
            if ($place($i + 1)) return true;
            $len[$s] -= $sticks[$i];
            if ($len[$s] === 0) break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
        }
        return false;
    };
    return $place(0);
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
function byMask(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $n = count($sticks);
    $full = (1 << $n) - 1;
    $dead = [];
    // cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
    $fill = function (int $mask, int $cur) use (&$fill, &$dead, $sticks, $n, $full, $side): bool {
        if ($mask === $full) return true;
        if (isset($dead[$mask])) return false;
        for ($i = 0; $i < $n; $i++) {
            if (($mask & (1 << $i)) || $cur + $sticks[$i] > $side) continue;
            $next = $cur + $sticks[$i] === $side ? 0 : $cur + $sticks[$i]; // đủ cạnh thì sang cạnh mới
            if ($fill($mask | (1 << $i), $next)) return true;
        }
        $dead[$mask] = true;
        return false;
    };
    return $fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
function subsetDp(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $n = count($sticks);
    $dp = array_fill(0, 1 << $n, -1);
    $dp[0] = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        if ($dp[$mask] < 0) continue;
        for ($i = 0; $i < $n; $i++) {
            if ($mask & (1 << $i)) continue;
            $s = $dp[$mask] + $sticks[$i];
            if ($s <= $side) $dp[$mask | (1 << $i)] = $s % $side;
        }
    }
    return $dp[(1 << $n) - 1] === 0;
}
```

```rust
// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
// Chu vi tối đa 15 · 10^8 vẫn vừa i32 (tới khoảng 2,1 · 10^9).
fn side_length(sticks: &[i32]) -> Option<i32> {
    if sticks.len() < 4 {
        return None;
    }
    let perimeter: i32 = sticks.iter().sum();
    if perimeter % 4 != 0 || *sticks.iter().max().unwrap() > perimeter / 4 {
        return None;
    }
    Some(perimeter / 4)
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
fn naive(sticks: &[i32]) -> bool {
    fn place(sticks: &[i32], i: usize, len: &mut [i32; 4], side: i32) -> bool {
        if i == sticks.len() {
            return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
        }
        for s in 0..4 {
            if len[s] + sticks[i] > side {
                continue;
            }
            len[s] += sticks[i];
            if place(sticks, i + 1, len, side) {
                return true;
            }
            len[s] -= sticks[i]; // gỡ lựa chọn
        }
        false
    }
    match side_length(sticks) {
        Some(side) => place(sticks, 0, &mut [0; 4], side),
        None => false,
    }
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
fn pruned(sticks: &[i32]) -> bool {
    fn place(xs: &[i32], i: usize, len: &mut [i32; 4], side: i32) -> bool {
        if i == xs.len() {
            return true;
        }
        for s in 0..4 {
            if len[s] + xs[i] > side {
                continue;
            }
            if s > 0 && len[s] == len[s - 1] {
                continue; // cùng độ dài với cạnh trước: nhánh y hệt
            }
            len[s] += xs[i];
            if place(xs, i + 1, len, side) {
                return true;
            }
            len[s] -= xs[i];
            if len[s] == 0 {
                break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
            }
        }
        false
    }
    let Some(side) = side_length(sticks) else { return false };
    let mut xs = sticks.to_vec(); // sticks là &[i32] mượn, muốn sắp thì chép ra Vec riêng
    xs.sort_unstable_by(|a, b| b.cmp(a));
    place(&xs, 0, &mut [0; 4], side)
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
fn by_mask(sticks: &[i32]) -> bool {
    // cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
    fn fill(sticks: &[i32], mask: usize, cur: i32, side: i32, dead: &mut [bool]) -> bool {
        let n = sticks.len();
        if mask == (1 << n) - 1 {
            return true;
        }
        if dead[mask] {
            return false;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 || cur + sticks[i] > side {
                continue;
            }
            let next = if cur + sticks[i] == side { 0 } else { cur + sticks[i] };
            if fill(sticks, mask | (1 << i), next, side, dead) {
                return true;
            }
        }
        dead[mask] = true;
        false
    }
    let Some(side) = side_length(sticks) else { return false };
    fill(sticks, 0, 0, side, &mut vec![false; 1 << sticks.len()])
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
fn subset_dp(sticks: &[i32]) -> bool {
    let Some(side) = side_length(sticks) else { return false };
    let n = sticks.len();
    let mut dp = vec![-1i32; 1 << n];
    dp[0] = 0;
    for mask in 0..1usize << n {
        if dp[mask] < 0 {
            continue;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 {
                continue;
            }
            let s = dp[mask] + sticks[i];
            if s <= side {
                dp[mask | (1 << i)] = s % side;
            }
        }
    }
    dp[(1 << n) - 1] == 0
}
```

```text
$ node solution.ts
12 que: ngây thơ false, 291169 nút, 6.8 ms; cắt nhánh false, 1988 nút, 0.1 ms; mặt nạ + nhớ false, 2763 nút, 0.2 ms; DP tập con false, 971 nút, 0.1 ms
15 que: cắt nhánh false, 60656 nút, 1.5 ms; mặt nạ + nhớ false, 20841 nút, 1.0 ms; DP tập con false, 6224 nút, 0.6 ms
18/18 ca đúng
```

Bản JavaScript in cùng ba dòng (mili giây đổi theo lần chạy, số nút thì không). Python, Go, Java, PHP và Rust chỉ in `18/18 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Tưởng `n < 4` cần một nhánh riêng mới đúng.** Thật ra nếu đã kiểm chu vi chia hết cho 4 và không que nào dài hơn cạnh thì ít hơn 4 que tự bị loại (3 que cộng lại tối đa `3 · cạnh`). Phép kiểm riêng chỉ để code dễ đọc; đừng bỏ hai phép kia rồi tin vào nó.
- **Quên kiểm chu vi chia hết cho 4.** `[5, 5, 5, 5, 1]` có chu vi 21; chia nguyên ra cạnh 5, bốn que 5 ghép đủ bốn cạnh và que 1 bị bỏ quên nếu code của bạn chỉ kiểm "đã ghép xong 4 cạnh" thay vì "đã dùng hết que".
- **Quên kiểm que dài hơn cạnh.** Thuật toán vẫn trả đúng (que đó không vừa cạnh nào), nhưng có thể duyệt cả cây trước khi nhận ra. Trong cách 4, thiếu phép kiểm này còn an toàn vì `s <= side` đã chặn.
- **JavaScript: `sort()` không đối số so theo chuỗi.** Que dài `10` sẽ đứng sau que dài `9`. Đáp án vẫn đúng nhưng mất hiệu quả của "que dài trước". Truyền `(a, b) => b - a`.
- **Tràn số.** Chu vi tới 1,5 · 10⁹ vừa `int` 32 bit, nhưng chỉ còn dư khoảng 0,6 · 10⁹. Một biến thể đề có que dài 10⁹ sẽ tràn; khi đó dùng `long`/`i64`.
- **Go và Rust: sắp mảng của người gọi.** `slices.Sort` sắp tại chỗ trên mảng nền dùng chung; Rust nhận `&[i32]` thì phải `to_vec()` mới sắp được. PHP truyền mảng theo giá trị nên `rsort` trong hàm không ảnh hưởng bên ngoài.
- **`1 << n` khi n = 15.** Chỉ 32 768 phần tử, nhỏ. Nhưng mảng `dp` tăng gấp đôi theo mỗi que thêm vào; cách 3 và 4 dùng được vì đề giới hạn n ≤ 15.
- **PHP: đệ quy và Xdebug.** Độ sâu chỉ 15, nhưng Xdebug làm mỗi lần gọi chậm hẳn. Chạy với `php -d xdebug.mode=off`.

## Câu hỏi tự kiểm tra

> [!question]- `[1, 1, 1, 1]` trả gì? Còn `[1, 1, 1]`?
> `[1, 1, 1, 1]` trả `true`: cạnh 1, mỗi que một cạnh. `[1, 1, 1]` trả `false` vì ít hơn 4 que (chu vi 3 cũng không chia hết cho 4).

> [!question]- Vì sao bài que diêm là bài 698 với k = 4, và có chỗ nào không khớp?
> Hình vuông cần bốn cạnh bằng nhau, mỗi cạnh là tổng một nhóm que, mọi que dùng đúng một lần: chính là chia thành 4 nhóm tổng bằng nhau. Chỗ khác: bài 698 hứa k ≤ n, bài này không, nên phải tự kiểm n ≥ 4; và que dài tới 10⁸ nên phải để ý tràn số.

> [!question]- Trong cách 2, nếu đổi thứ tự thành que ngắn trước thì kết quả và số nút thay đổi thế nào?
> Kết quả không đổi: thứ tự xếp không ảnh hưởng đúng sai. Số nút thường tăng mạnh, vì que ngắn vừa được nhiều cạnh, mở nhiều nhánh, và bế tắc chỉ lộ ra khi tới các que dài ở cuối.

> [!question]- Mảng `dead` trong cách 3 có thể thay bằng một tập hợp (set) không, và khi nào nên làm vậy?
> Được. Mảng 2ⁿ phần tử nhanh và gọn khi n ≤ 15. Một set chỉ lưu các mặt nạ đã ghé, đáng dùng khi số mặt nạ đi tới được nhỏ hơn nhiều so với 2ⁿ, như bộ 15 que ở trên: DP chỉ đi tới 6 224 trên 32 768 mặt nạ. Với n ≤ 15 thì mảng vẫn đơn giản hơn.

## Tham khảo

- [LeetCode 473: Matchsticks to Square](https://leetcode.com/problems/matchsticks-to-square/)
- [LeetCode 698: Partition to K Equal Sum Subsets](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/), bài tổng quát.
- [MDN: `Array.prototype.sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
