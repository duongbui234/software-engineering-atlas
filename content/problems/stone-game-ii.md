---
title: "Stone Game II"
description: "Hai người lần lượt lấy một số đống đầu hàng, giới hạn số đống tăng theo nước đi trước: đệ quy trên trạng thái (i, M) với tổng hậu tố, nhớ kết quả, bảng tính từ cuối, và cách viết theo hiệu điểm, kèm phép đo và các bẫy về khóa nhớ."
date: 2026-12-11
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: problem
lc: 1140
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/stone-game-ii/
  - https://docs.python.org/3/library/functools.html#functools.lru_cache
  - https://www.php.net/manual/en/language.references.pass.php
---

> [!tldr] Đọc nhanh
> - Lần này chỉ lấy từ **đầu trái**: mỗi lượt lấy trọn X đống đầu tiên, với 1 ≤ X ≤ 2M, rồi M thành max(M, X). M bắt đầu bằng 1. Đề hỏi Alice, đi trước, gom được tối đa bao nhiêu viên.
> - Ván đấu tới đâu được mô tả đủ bằng **trạng thái (i, M)**: còn lại các đống từ i trở đi, và giới hạn hiện tại là M. Không cần biết ai đã lấy gì trước đó.
> - Mẹo chính: [[concepts/suffix-sum|tổng hậu tố]] `suffix[i]` là số đá còn lại. Người đang đi được `suffix[i]` trừ đi phần tốt nhất đối thủ lấy được sau nước của mình, nên `best(i, M) = max over X của suffix[i] − best(i + X, max(M, X))`.
> - Khi i + 2M ≥ n thì lấy hết, nên M thực sự chỉ chạy tới khoảng n/2: có O(n²) trạng thái, mỗi trạng thái thử tới 2M nước, tổng O(n³). Với n ≤ 100 là cỡ một triệu phép tính.
> - Có thể viết theo [[concepts/score-difference|hiệu điểm]] như các bài khác trong ga, rồi đổi ra số đá của Alice bằng (tổng + hiệu) / 2. Bẫy hay gặp nằm ở bộ nhớ đệm: khóa sai, giá trị "chưa tính" trùng với một đáp án hợp lệ, hay cache dùng chung giữa hai input.

> [!info] Bối cảnh
> Bài LeetCode 1140, thuộc [[posts/2026-12-11-neetcode-game-dp|ga 8: DP trò chơi]] trên **tuyến NeetCode: Quy hoạch động**. Bài này giữ ý của [[problems/stone-game|Stone Game]] (người đang đi được phần còn lại trừ phần đối thủ) nhưng thêm một biến M vào trạng thái. Bạn cần biết đệ quy có nhớ như ở [[concepts/memoized-dfs|Memoized DFS]] và tổng tiền tố như ở [[concepts/prefix-sum|Prefix Sum]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Người đi trước** (first player): Alice, đi lượt đầu.
> - **Lượt** (turn): một lần lấy đá; Alice và Bob đổi lượt cho nhau.
> - **Chơi tối ưu** (play optimally): mỗi lượt chọn nước cho kết quả cuối tốt nhất, biết đối thủ cũng làm vậy. Xem [[concepts/minimax|Minimax]].
> - **Trạng thái (i, M)** (state (i, M)): bộ hai số đủ để biết phần còn lại của ván: đống đầu tiên còn lại là i, và mỗi lượt được lấy tới 2M đống.
> - [[concepts/suffix-sum|Tổng hậu tố]] (suffix sum): `suffix[i]` là tổng các đống từ i tới cuối. Tính một lần từ phải sang trái.
> - [[concepts/memoized-dfs|Đệ quy có nhớ]] (memoization): lưu kết quả của từng trạng thái lần đầu tính, lần sau trả lại ngay.
> - [[concepts/score-difference|Hiệu điểm]] (score difference): số đá người đang đi lấy được trừ số đá đối thủ lấy được, từ lượt này tới hết ván.

## Hình dung trước: bốc bánh ở đầu khay, phần được bốc tăng dần

Một khay bánh xếp thành hàng, mỗi đĩa có vài cái. Hai bạn thay phiên bốc **các đĩa đầu hàng**, bốc nguyên đĩa. Luật: mỗi lượt được bốc từ 1 tới 2M đĩa, và ai bốc X đĩa thì từ đó M thành max(M, X). Bốc nhiều thì được nhiều ngay, nhưng cũng nới giới hạn cho bạn kia. Bạn đi trước tự hỏi: "Nếu mình bốc X đĩa, phần còn lại trên khay là `suffix[i + X]`; bạn kia sẽ bốc tối đa bao nhiêu trong phần đó? Phần của mình là cả khay còn lại trừ đi phần của bạn ấy."

| Đời thường | Khái niệm |
|---|---|
| Hàng đĩa bánh, mỗi đĩa vài cái | mảng `piles` |
| Bánh còn trên khay từ đĩa i trở đi | [[concepts/suffix-sum\|tổng hậu tố]] `suffix[i]` |
| Đang ở đĩa i, được bốc tới 2M đĩa | trạng thái (i, M) |
| Bốc X đĩa thì giới hạn thành max(M, X) | chuyển sang trạng thái (i + X, max(M, X)) |
| "Phần của mình = cả khay − phần bạn kia" | `suffix[i] − best(i + X, max(M, X))` |
| Đủ lượt để bốc hết khay thì bốc hết | i + 2M ≥ n: trả `suffix[i]` |
| Ghi lại kết quả từng thế bàn để khỏi nghĩ lại | [[concepts/memoized-dfs\|đệ quy có nhớ]] |

```mermaid
flowchart TB
  A["trạng thái (i, M)"]
  B["i + 2M ≥ n?"]
  C["lấy hết: suffix[i]"]
  D["thử X = 1 … 2M"]
  E["đối thủ ở<br/>(i + X, max(M, X))"]
  F["mình được<br/>suffix[i] − best(đối thủ)"]
  G["best(i, M) =<br/>số lớn nhất"]
  A --> B
  B -->|"có"| C
  B -->|"không"| D
  D --> E --> F --> G
```

## Vấn đề: lấy các đống đầu hàng, giới hạn tăng dần

Có một hàng n đống đá, đống i có `piles[i]` viên. Alice và Bob thay phiên, Alice đi trước, và M ban đầu bằng 1. Mỗi lượt, người chơi lấy trọn **X đống đầu tiên còn lại**, với 1 ≤ X ≤ 2M, rồi M được cập nhật thành max(M, X). Hết đá thì dừng. Cả hai chơi tối ưu; trả về số viên tối đa Alice gom được.

Giới hạn: 1 ≤ n ≤ 100, 1 ≤ `piles[i]` ≤ 10⁴. Đề gốc: [LeetCode 1140](https://leetcode.com/problems/stone-game-ii/).

Ví dụ của mình: `[4, 6, 2, 8, 5]`. Alice lấy 1 đống (4). Bob, với M = 1, lấy 1 đống (6). Alice lấy 2 đống (2 và 8), M thành 2. Bob lấy đống cuối (5). Alice có 14, Bob 11. Nếu Alice tham lấy 2 đống ngay từ đầu (4 và 6), M thành 2 và Bob được lấy tới 4 đống, gom trọn 2 + 8 + 5 = 15; Alice chỉ còn 10.

Mình từng nghĩ phải nhớ cả điểm của Alice lẫn của Bob trong trạng thái. Hóa ra không cần: số đá còn lại là `suffix[i]`, và nó chia trọn giữa hai người. Biết một người lấy bao nhiêu là biết người kia.

## Cơ chế

### Cách 1: đệ quy thuần

Gọi `best(i, M)` là số đá tối đa người đang đi gom được từ đống i tới cuối, khi giới hạn là M:

- nếu i + 2M ≥ n, người đó lấy hết: `best(i, M) = suffix[i]`;
- ngược lại, thử mọi X từ 1 tới 2M. Sau nước đó đối thủ đứng ở (i + X, max(M, X)) và gom `best(i + X, max(M, X))`; mình được phần còn lại của `suffix[i]`.

`best(i, M) = max(suffix[i] − best(i + X, max(M, X)))` với X chạy từ 1 tới 2M. Đáp án là `best(0, 1)`.

Không nhớ gì thì cùng một trạng thái bị tính lại rất nhiều lần: Alice lấy 1 rồi Bob lấy 2, hay Alice lấy 2 rồi Bob lấy 1, đều dẫn tới (3, 2). Số lần gọi tăng theo hàm mũ.

### Cách 2: đệ quy có nhớ

Có bao nhiêu trạng thái? i chạy từ 0 tới n − 1. M chỉ có ý nghĩa khi i + 2M < n, tức M < n/2; M lớn hơn thì đã rơi vào nhánh "lấy hết" trước khi chạm bộ nhớ. Vậy chỉ có O(n²) trạng thái, mỗi trạng thái lặp tới 2M < n lần: O(n³) thời gian, O(n²) bộ nhớ. Với n = 100 là dưới một triệu phép tính.

Khóa nhớ: mảng hai chiều `memo[i][M]`, hoặc mảng phẳng `memo[i * (n + 1) + M]`. Đáp án luôn ≥ 1 vì mỗi đống có ít nhất một viên, nên 0 hay −1 dùng được làm dấu "chưa tính".

### Cách 3: bảng tính từ cuối

`best(i, M)` chỉ đọc các trạng thái có i lớn hơn. Điền bảng `dp[i][M]` với i đi từ n − 1 về 0 và M từ 1 tới n là đủ thứ tự. Cùng O(n³) thời gian, không có đệ quy nên không lo giới hạn độ sâu.

### Cách 4: viết theo hiệu điểm

Các bài khác trong ga dùng [[concepts/score-difference|hiệu điểm]]. Ở đây: `diff(i, M) = max(lấy_được − diff(i + X, max(M, X)))`, với `lấy_được = suffix[i] − suffix[i + X]`. Alice có `a`, Bob có `b`, `a + b = tổng`, `a − b = diff(0, 1)`, nên `a = (tổng + diff(0, 1)) / 2`. Hai cách viết cho cùng đáp án trên mọi ca thử. Khác biệt thực tế: hiệu điểm có thể âm hoặc bằng 0, nên dấu "chưa tính" phải là một giá trị không thể là đáp án (`null`, `None`, `Option`, `Integer.MIN_VALUE`, hay một mảng `seen` riêng).

```mermaid
flowchart TB
  S0["Alice: (0, 1)"]
  S1["Bob: (1, 1)"]
  S2["Bob: (2, 2)"]
  S3["Alice: (2, 1)<br/>lấy 2 và 8"]
  S4["Bob: (4, 2)<br/>lấy hết: 5"]
  S5["Bob lấy hết:<br/>2 + 8 + 5"]
  S0 -->|"X = 1: lấy 4"| S1
  S0 -->|"X = 2: lấy 4, 6"| S2
  S1 -->|"X = 1: lấy 6"| S3
  S3 -->|"X = 2"| S4
  S2 -->|"2M = 4 ≥ 3 đống"| S5
```

### So sánh

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Đệ quy thuần | hàm mũ | O(n) ngăn gọi | chỉ chạy được với n nhỏ |
| Đệ quy có nhớ | O(n³) | O(n²) | ngắn nhất để viết |
| Bảng từ cuối | O(n³) | O(n²) | không đệ quy |
| Theo hiệu điểm | O(n³) | O(n²) | cùng khuôn với các bài khác trong ga |

File TypeScript đếm số lần gọi của đệ quy thuần và đo thời gian, trên hàng ngẫu nhiên có mỗi đống tới 10⁴ viên:

| Số đống | Đệ quy thuần: số lần gọi | Đệ quy thuần: thời gian | Có nhớ |
|---|---|---|---|
| 20 | 20 431 | 0,7 ms | 0,01 ms |
| 26 | 794 375 | 8,3 ms | 0,01 ms |
| 32 | 34 542 605 | 288,0 ms | 0,02 ms |

Thêm 6 đống, số lần gọi nhân khoảng 40. Với n = 100, đệ quy thuần không bao giờ xong.

## Ví dụ chạy được

Mỗi file chạy bốn cách trên 22 ca. Năm ca viết tay có đáp án tính bằng tay, gồm một đống, hai đống mà M = 1 đã cho lấy hết, và `[4, 6, 2, 8, 5]` ở trên. Mười ca ngẫu nhiên, mỗi ca 100 hàng 1 tới 12 đống, đòi cả bốn cách cùng kết quả. Bốn ca ngẫu nhiên lớn (tới 100 đống, mỗi đống tới 10⁴ viên) so ba cách có nhớ. Ba ca cuối so đệ quy thuần với bản có nhớ; bản TypeScript và JavaScript dùng ba ca này để đo.

[TypeScript](../code/neetcode-stone-game-ii/solution.ts) · [Python](../code/neetcode-stone-game-ii/solution.py) · [Go](../code/neetcode-stone-game-ii/solution.go) · [Java](../code/neetcode-stone-game-ii/solution.java) · [JavaScript](../code/neetcode-stone-game-ii/solution.js) · [PHP](../code/neetcode-stone-game-ii/solution.php) · [Rust](../code/neetcode-stone-game-ii/solution.rs)

```ts
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
function suffixSums(piles: number[]): number[] {
  const suffix = new Array(piles.length + 1).fill(0);
  for (let i = piles.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
  return suffix;
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
function stonesNaive(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const best = (i: number, m: number): number => {
    if (i + 2 * m >= n) return suffix[i]; // lấy hết phần còn lại được thì lấy hết
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    return res;
  };
  return best(0, 1);
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// Mảng phẳng memo[i * (n + 1) + m], -1 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
function stonesMemo(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Array(n * (n + 1)).fill(-1);
  const best = (i: number, m: number): number => {
    if (i + 2 * m >= n) return suffix[i];
    const key = i * (n + 1) + m;
    if (memo[key] !== -1) return memo[key];
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    memo[key] = res;
    return res;
  };
  return best(0, 1);
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
function stonesTable(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let m = 1; m <= n; m++) {
      if (i + 2 * m >= n) {
        dp[i][m] = suffix[i];
        continue;
      }
      let res = 0;
      for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - dp[i + x][Math.max(m, x)]);
      dp[i][m] = res;
    }
  }
  return dp[0][1];
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. Cùng độ phức tạp, chỉ khác cách đặt câu hỏi.
function stonesByDiff(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Map<number, number>(); // hiệu có thể âm hoặc 0, nên không dùng -1 làm "chưa tính"
  const diff = (i: number, m: number): number => {
    if (i >= n) return 0;
    const key = i * (n + 1) + m; // x ≤ n - i nên m không vượt n
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let res = -Infinity;
    for (let x = 1; x <= 2 * m && i + x <= n; x++) {
      const taken = suffix[i] - suffix[i + x];
      res = Math.max(res, taken - diff(i + x, Math.max(m, x)));
    }
    memo.set(key, res);
    return res;
  };
  return (suffix[0] + diff(0, 1)) / 2;
}
```

```python
# suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
# chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
def suffix_sums(piles):
    suffix = [0] * (len(piles) + 1)
    for i in range(len(piles) - 1, -1, -1):
        suffix[i] = suffix[i + 1] + piles[i]
    return suffix


# Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
def stones_naive(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    def best(i, m):
        if i + 2 * m >= n:  # lấy hết phần còn lại được thì lấy hết
            return suffix[i]
        return max(suffix[i] - best(i + x, max(m, x)) for x in range(1, 2 * m + 1))

    return best(0, 1)


# Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
# lru_cache đặt trên hàm lồng nên mỗi lần gọi stones_memo có bộ nhớ đệm riêng.
# O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
def stones_memo(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    @lru_cache(maxsize=None)
    def best(i, m):
        if i + 2 * m >= n:
            return suffix[i]
        return max(suffix[i] - best(i + x, max(m, x)) for x in range(1, 2 * m + 1))

    return best(0, 1)


# Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
# Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
def stones_table(piles):
    n = len(piles)
    suffix = suffix_sums(piles)
    dp = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for m in range(1, n + 1):
            if i + 2 * m >= n:
                dp[i][m] = suffix[i]
                continue
            dp[i][m] = max(suffix[i] - dp[i + x][max(m, x)] for x in range(1, 2 * m + 1))
    return dp[0][1]


# Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
# Alice lấy (tổng + hiệu) / 2. Cùng độ phức tạp, chỉ khác cách đặt câu hỏi.
def stones_by_diff(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    @lru_cache(maxsize=None)
    def diff(i, m):
        if i >= n:
            return 0
        return max(
            (suffix[i] - suffix[i + x]) - diff(i + x, max(m, x))
            for x in range(1, min(2 * m, n - i) + 1)
        )

    return (suffix[0] + diff(0, 1)) // 2
```

```go
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
func suffixSums(piles []int) []int {
	suffix := make([]int, len(piles)+1)
	for i := len(piles) - 1; i >= 0; i-- {
		suffix[i] = suffix[i+1] + piles[i]
	}
	return suffix
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
func stonesNaive(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	var best func(i, m int) int
	best = func(i, m int) int {
		if i+2*m >= n { // lấy hết phần còn lại được thì lấy hết
			return suffix[i]
		}
		res := 0
		for x := 1; x <= 2*m; x++ {
			res = max(res, suffix[i]-best(i+x, max(m, x)))
		}
		return res
	}
	return best(0, 1)
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// memo là slice hai chiều, 0 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
func stonesMemo(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	memo := make([][]int, n)
	for i := range memo {
		memo[i] = make([]int, n+1)
	}
	var best func(i, m int) int
	best = func(i, m int) int {
		if i+2*m >= n {
			return suffix[i]
		}
		if memo[i][m] != 0 {
			return memo[i][m]
		}
		res := 0
		for x := 1; x <= 2*m; x++ {
			res = max(res, suffix[i]-best(i+x, max(m, x)))
		}
		memo[i][m] = res
		return res
	}
	return best(0, 1)
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
func stonesTable(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	dp := make([][]int, n+1)
	for i := range dp {
		dp[i] = make([]int, n+1)
	}
	for i := n - 1; i >= 0; i-- {
		for m := 1; m <= n; m++ {
			if i+2*m >= n {
				dp[i][m] = suffix[i]
				continue
			}
			res := 0
			for x := 1; x <= 2*m; x++ {
				res = max(res, suffix[i]-dp[i+x][max(m, x)])
			}
			dp[i][m] = res
		}
	}
	return dp[0][1]
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. Hiệu có thể âm hoặc 0, nên đánh dấu "đã tính" bằng mảng bool riêng.
func stonesByDiff(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	memo := make([][]int, n)
	seen := make([][]bool, n)
	for i := range memo {
		memo[i] = make([]int, n+1)
		seen[i] = make([]bool, n+1)
	}
	var diff func(i, m int) int
	diff = func(i, m int) int {
		if i >= n {
			return 0
		}
		if seen[i][m] {
			return memo[i][m]
		}
		res := math.MinInt
		for x := 1; x <= 2*m && i+x <= n; x++ {
			res = max(res, suffix[i]-suffix[i+x]-diff(i+x, max(m, x)))
		}
		memo[i][m], seen[i][m] = res, true
		return res
	}
	return (suffix[0] + diff(0, 1)) / 2
}
```

```java
    // suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
    // chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
    static int[] suffixSums(int[] piles) {
        int[] suffix = new int[piles.length + 1];
        for (int i = piles.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
        return suffix;
    }

    // Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
    static int naive(int[] suffix, int n, int i, int m) {
        if (i + 2 * m >= n) return suffix[i]; // lấy hết phần còn lại được thì lấy hết
        int res = 0;
        for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - naive(suffix, n, i + x, Math.max(m, x)));
        return res;
    }

    static int stonesNaive(int[] piles) {
        return naive(suffixSums(piles), piles.length, 0, 1);
    }

    // Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
    // memo là int[][], 0 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
    // O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
    static int memoBest(int[] suffix, int[][] memo, int n, int i, int m) {
        if (i + 2 * m >= n) return suffix[i];
        if (memo[i][m] != 0) return memo[i][m];
        int res = 0;
        for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - memoBest(suffix, memo, n, i + x, Math.max(m, x)));
        return memo[i][m] = res;
    }

    static int stonesMemo(int[] piles) {
        int n = piles.length;
        return memoBest(suffixSums(piles), new int[n][n + 1], n, 0, 1);
    }

    // Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
    // Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
    static int stonesTable(int[] piles) {
        int n = piles.length;
        int[] suffix = suffixSums(piles);
        int[][] dp = new int[n + 1][n + 1];
        for (int i = n - 1; i >= 0; i--) {
            for (int m = 1; m <= n; m++) {
                if (i + 2 * m >= n) {
                    dp[i][m] = suffix[i];
                    continue;
                }
                int res = 0;
                for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - dp[i + x][Math.max(m, x)]);
                dp[i][m] = res;
            }
        }
        return dp[0][1];
    }

    // Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
    // Alice lấy (tổng + hiệu) / 2. Hiệu có thể âm hoặc 0, nên "chưa tính" là Integer.MIN_VALUE.
    static int diff(int[] suffix, int[][] memo, int n, int i, int m) {
        if (i >= n) return 0;
        if (memo[i][m] != Integer.MIN_VALUE) return memo[i][m];
        int res = Integer.MIN_VALUE;
        for (int x = 1; x <= 2 * m && i + x <= n; x++) {
            res = Math.max(res, suffix[i] - suffix[i + x] - diff(suffix, memo, n, i + x, Math.max(m, x)));
        }
        return memo[i][m] = res;
    }

    static int stonesByDiff(int[] piles) {
        int n = piles.length;
        int[] suffix = suffixSums(piles);
        int[][] memo = new int[n][n + 1];
        for (int[] row : memo) Arrays.fill(row, Integer.MIN_VALUE);
        return (suffix[0] + diff(suffix, memo, n, 0, 1)) / 2;
    }
```

```js
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
function suffixSums(piles) {
  const suffix = new Array(piles.length + 1).fill(0);
  for (let i = piles.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
  return suffix;
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
function stonesNaive(piles) {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const best = (i, m) => {
    if (i + 2 * m >= n) return suffix[i]; // lấy hết phần còn lại được thì lấy hết
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    return res;
  };
  return best(0, 1);
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// Mảng phẳng memo[i * (n + 1) + m], -1 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
function stonesMemo(piles) {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Array(n * (n + 1)).fill(-1);
  const best = (i, m) => {
    if (i + 2 * m >= n) return suffix[i];
    const key = i * (n + 1) + m;
    if (memo[key] !== -1) return memo[key];
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    memo[key] = res;
    return res;
  };
  return best(0, 1);
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
function stonesTable(piles) {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const dp = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let m = 1; m <= n; m++) {
      if (i + 2 * m >= n) {
        dp[i][m] = suffix[i];
        continue;
      }
      let res = 0;
      for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - dp[i + x][Math.max(m, x)]);
      dp[i][m] = res;
    }
  }
  return dp[0][1];
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. Cùng độ phức tạp, chỉ khác cách đặt câu hỏi.
function stonesByDiff(piles) {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Map(); // hiệu có thể âm hoặc 0, nên không dùng -1 làm "chưa tính"
  const diff = (i, m) => {
    if (i >= n) return 0;
    const key = i * (n + 1) + m; // x ≤ n - i nên m không vượt n
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let res = -Infinity;
    for (let x = 1; x <= 2 * m && i + x <= n; x++) {
      const taken = suffix[i] - suffix[i + x];
      res = Math.max(res, taken - diff(i + x, Math.max(m, x)));
    }
    memo.set(key, res);
    return res;
  };
  return (suffix[0] + diff(0, 1)) / 2;
}
```

```php
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
function suffixSums(array $piles): array
{
    $n = count($piles);
    $suffix = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) $suffix[$i] = $suffix[$i + 1] + $piles[$i];
    return $suffix;
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
function naiveBest(array $suffix, int $n, int $i, int $m): int
{
    if ($i + 2 * $m >= $n) return $suffix[$i]; // lấy hết phần còn lại được thì lấy hết
    $res = 0;
    for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - naiveBest($suffix, $n, $i + $x, max($m, $x)));
    return $res;
}

function stonesNaive(array $piles): int
{
    return naiveBest(suffixSums($piles), count($piles), 0, 1);
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// memo truyền bằng tham chiếu (&): không có & thì mỗi lần gọi làm việc trên một bản chép.
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
function memoBest(array $suffix, array &$memo, int $n, int $i, int $m): int
{
    if ($i + 2 * $m >= $n) return $suffix[$i];
    $key = $i * ($n + 1) + $m;
    if (isset($memo[$key])) return $memo[$key];
    $res = 0;
    for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - memoBest($suffix, $memo, $n, $i + $x, max($m, $x)));
    return $memo[$key] = $res;
}

function stonesMemo(array $piles): int
{
    $memo = [];
    return memoBest(suffixSums($piles), $memo, count($piles), 0, 1);
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
function stonesTable(array $piles): int
{
    $n = count($piles);
    $suffix = suffixSums($piles);
    $dp = array_fill(0, $n + 1, array_fill(0, $n + 1, 0));
    for ($i = $n - 1; $i >= 0; $i--) {
        for ($m = 1; $m <= $n; $m++) {
            if ($i + 2 * $m >= $n) {
                $dp[$i][$m] = $suffix[$i];
                continue;
            }
            $res = 0;
            for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - $dp[$i + $x][max($m, $x)]);
            $dp[$i][$m] = $res;
        }
    }
    return $dp[0][1];
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. isset phân biệt "chưa tính" với hiệu bằng 0.
function diffBest(array $suffix, array &$memo, int $n, int $i, int $m): int
{
    if ($i >= $n) return 0;
    $key = $i * ($n + 1) + $m;
    if (isset($memo[$key])) return $memo[$key];
    $res = PHP_INT_MIN;
    for ($x = 1; $x <= 2 * $m && $i + $x <= $n; $x++) {
        $res = max($res, $suffix[$i] - $suffix[$i + $x] - diffBest($suffix, $memo, $n, $i + $x, max($m, $x)));
    }
    return $memo[$key] = $res;
}

function stonesByDiff(array $piles): int
{
    $suffix = suffixSums($piles);
    $memo = [];
    return intdiv($suffix[0] + diffBest($suffix, $memo, count($piles), 0, 1), 2);
}
```

```rust
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
fn suffix_sums(piles: &[i32]) -> Vec<i32> {
    let mut suffix = vec![0; piles.len() + 1];
    for i in (0..piles.len()).rev() {
        suffix[i] = suffix[i + 1] + piles[i];
    }
    suffix
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
fn naive_best(suffix: &[i32], n: usize, i: usize, m: usize) -> i32 {
    if i + 2 * m >= n {
        return suffix[i]; // lấy hết phần còn lại được thì lấy hết
    }
    (1..=2 * m)
        .map(|x| suffix[i] - naive_best(suffix, n, i + x, m.max(x)))
        .max()
        .unwrap()
}

fn stones_naive(piles: &[i32]) -> i32 {
    naive_best(&suffix_sums(piles), piles.len(), 0, 1)
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// memo là Vec<Vec<i32>> truyền bằng &mut, 0 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
fn memo_best(suffix: &[i32], memo: &mut Vec<Vec<i32>>, n: usize, i: usize, m: usize) -> i32 {
    if i + 2 * m >= n {
        return suffix[i];
    }
    if memo[i][m] != 0 {
        return memo[i][m];
    }
    let mut res = 0;
    for x in 1..=2 * m {
        res = res.max(suffix[i] - memo_best(suffix, memo, n, i + x, m.max(x)));
    }
    memo[i][m] = res;
    res
}

fn stones_memo(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut memo = vec![vec![0; n + 1]; n];
    memo_best(&suffix_sums(piles), &mut memo, n, 0, 1)
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
fn stones_table(piles: &[i32]) -> i32 {
    let n = piles.len();
    let suffix = suffix_sums(piles);
    let mut dp = vec![vec![0; n + 1]; n + 1];
    for i in (0..n).rev() {
        for m in 1..=n {
            if i + 2 * m >= n {
                dp[i][m] = suffix[i];
                continue;
            }
            let mut res = 0;
            for x in 1..=2 * m {
                res = res.max(suffix[i] - dp[i + x][m.max(x)]);
            }
            dp[i][m] = res;
        }
    }
    dp[0][1]
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. Hiệu có thể âm hoặc 0, nên memo giữ Option<i32>.
fn diff_best(suffix: &[i32], memo: &mut Vec<Vec<Option<i32>>>, n: usize, i: usize, m: usize) -> i32 {
    if i >= n {
        return 0;
    }
    if let Some(v) = memo[i][m] {
        return v;
    }
    let mut res = i32::MIN;
    let mut x = 1;
    while x <= 2 * m && i + x <= n {
        res = res.max(suffix[i] - suffix[i + x] - diff_best(suffix, memo, n, i + x, m.max(x)));
        x += 1;
    }
    memo[i][m] = Some(res);
    res
}

fn stones_by_diff(piles: &[i32]) -> i32 {
    let n = piles.len();
    let suffix = suffix_sums(piles);
    let mut memo = vec![vec![None; n + 1]; n];
    (suffix[0] + diff_best(&suffix, &mut memo, n, 0, 1)) / 2
}
```

```text
$ node solution.ts
n=20: đệ quy thuần 20431 lần gọi, 0.7 ms; có nhớ 0.01 ms
n=26: đệ quy thuần 794375 lần gọi, 8.3 ms; có nhớ 0.01 ms
n=32: đệ quy thuần 34542605 lần gọi, 288.0 ms; có nhớ 0.02 ms
22/22 ca đúng
```

Bản JavaScript in cùng bốn dòng (số mili giây đổi theo lần chạy). Python, Go, Java, PHP và Rust không đo, chỉ in `22/22 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Tham lấy nhiều đống ngay.** Lấy X lớn nới M cho đối thủ. Với `[4, 6, 2, 8, 5]`, lấy 2 đống đầu cho Alice 10 thay vì 14.
- **Quên rằng M lớn thì lấy hết.** Không có nhánh `i + 2M ≥ n`, vòng lặp X đọc `suffix[i + X]` ra ngoài mảng, và M có thể vượt n làm khóa nhớ vượt kích thước bảng.
- **Dấu "chưa tính" trùng đáp án.** Với cách đếm số đá, đáp án luôn ≥ 1 nên 0 hay −1 dùng được. Với cách hiệu điểm, 0 và số âm là đáp án hợp lệ; dùng chúng làm dấu thì không sai kết quả nhưng các trạng thái đó bị tính lại mỗi lần, và lợi ích của bộ nhớ đệm mất dần. Dùng `None`, `Option`, `Integer.MIN_VALUE` hay một mảng `seen` riêng.
- **Python: `@lru_cache` trên hàm ngoài cùng đọc biến toàn cục.** Cache nhớ theo (i, M), không theo `piles`. Mình chạy thử: gọi lần đầu với `[1, 2, 3]` ra 3, đổi `piles` thành `[5, 5, 5]` rồi gọi lại vẫn ra 3, trong khi đáp án đúng là 10. Đặt hàm có cache bên trong hàm giải, như file mẫu, để mỗi input có cache riêng; hoặc gọi `cache_clear()`.
- **PHP: quên `&` khi truyền mảng nhớ.** Mảng PHP truyền theo giá trị, nên mọi thứ hàm con ghi vào `$memo` bị bỏ khi hàm con trả về. Mình đo trên 26 đống: không có `&` thì 794 375 lần gọi, đúng bằng đệ quy thuần; có `&` thì 411 lần.
- **JavaScript: khóa chuỗi.** `` `${i},${m}` `` trong `Map` đúng nhưng chậm hơn. Mình đo 200 hàng 100 đống: khóa số `i * (n + 1) + m` trên mảng phẳng mất khoảng 47 tới 51 ms, khóa chuỗi khoảng 153 tới 161 ms.
- **Tràn số không phải vấn đề ở đây.** Tổng tối đa là 100 · 10⁴ = 10⁶, vừa trong số nguyên 32 bit.
- **Độ sâu đệ quy cũng không.** Mỗi lần gọi đệ quy tiến ít nhất một đống, nên sâu tối đa n = 100, dưới giới hạn mặc định của mọi ngôn ngữ ở đây.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao trạng thái chỉ cần (i, M) mà không cần điểm hiện tại của hai người?
> Nước đi tối ưu từ đây về sau chỉ phụ thuộc vào phần đá còn lại và giới hạn M. Điểm đã gom không ảnh hưởng tới luật hay tới phần còn lại, nên người đang đi chỉ cần tối đa hóa phần mình lấy được từ `suffix[i]`.

> [!question]- Với `[3, 1]`, Alice lấy được bao nhiêu và vì sao?
> 4. M = 1 cho phép lấy tới 2M = 2 đống, đúng bằng số đống còn lại, nên Alice lấy hết. Đây là nhánh i + 2M ≥ n.

> [!question]- Đổi `best` thành hiệu điểm `diff`. Alice có tổng 25 viên chia với Bob, và `diff(0, 1) = 3`. Alice có bao nhiêu?
> (25 + 3) / 2 = 14, Bob có 11. Đây đúng là ví dụ `[4, 6, 2, 8, 5]`.

> [!question]- Ước lượng số trạng thái và số phép tính với n = 100.
> i dưới 100, M dưới 50 (vì i + 2M < n): dưới 5000 trạng thái. Mỗi trạng thái thử tới 2M < 100 nước: dưới 500 000 phép tính.

> [!question]- Một bạn viết bản Python với `@lru_cache` đặt trên hàm ngoài cùng và chạy đúng ca đầu tiên, sai ca thứ hai. Vì sao?
> Cache nhớ kết quả theo tham số (i, M), không theo `piles`. Ca thứ hai có `piles` khác nhưng cùng (0, 1), nên cache trả kết quả của ca đầu. Đặt hàm có cache bên trong hàm giải, hoặc xóa cache giữa hai ca.

## Tham khảo

- [LeetCode 1140: Stone Game II](https://leetcode.com/problems/stone-game-ii/)
- [Python docs: `functools.lru_cache`](https://docs.python.org/3/library/functools.html#functools.lru_cache)
- [PHP manual: Passing by Reference](https://www.php.net/manual/en/language.references.pass.php)
- Bài trong cùng ga: [[problems/stone-game|Stone Game]], [[problems/stone-game-iii|Stone Game III]]
