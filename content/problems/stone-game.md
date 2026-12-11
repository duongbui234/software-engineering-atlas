---
title: "Stone Game"
description: "Hai người lần lượt lấy đống đá ở hai đầu một hàng: từ minimax thử mọi nước, qua DP khoảng trên hiệu điểm, tới lập luận chẵn lẻ cho thấy người đi trước luôn thắng, kèm phép đo và các bẫy khi đề đổi điều kiện."
date: 2026-12-11
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: problem
lc: 877
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/stone-game/
  - https://docs.python.org/3/library/functools.html#functools.lru_cache
  - https://docs.python.org/3/library/sys.html#sys.setrecursionlimit
---

> [!tldr] Đọc nhanh
> - Hai người lần lượt lấy một đống đá ở **đầu trái hoặc đầu phải** của hàng; ai nhiều đá hơn thì thắng. Đề hỏi người đi trước (Alice) có thắng không khi cả hai chơi tối ưu.
> - Đừng theo dõi điểm của từng người. Theo dõi [[concepts/score-difference|hiệu điểm]] của người đang đi: lấy đống ở đầu nào thì được số đá đó, trừ đi hiệu điểm mà đối thủ đạt được trên phần còn lại. Đó là [[concepts/minimax|minimax]] viết gọn trong một công thức.
> - Phần còn lại luôn là một đoạn liền [l, r], nên chỉ có n(n + 1)/2 trạng thái: [[concepts/interval-dp|DP khoảng]] O(n²) thời gian, và một hàng O(n) bộ nhớ là đủ.
> - Với đúng điều kiện của đề (số đống chẵn, tổng lẻ), [[concepts/parity-strategy|chiến lược chẵn lẻ]] chứng minh Alice luôn thắng, nên `return true` là đáp án O(1). DP vẫn đáng học: nó cho biết Alice thắng cách biệt bao nhiêu, và vẫn đúng khi đề bỏ một trong hai điều kiện.
> - Bẫy: tin `return true` cho mọi biến thể. Với số đống lẻ, `[1, 5, 1]` làm người đi trước thua 3 điểm.

> [!info] Bối cảnh
> Bài LeetCode 877, thuộc [[posts/2026-12-11-neetcode-game-dp|ga 8: DP trò chơi]] trên **tuyến NeetCode: Quy hoạch động**. Đây là bài mở màn của ga: trò chơi hai người, thông tin đầy đủ, không may rủi, và câu hỏi "chơi tối ưu thì ai thắng". Bạn cần biết đệ quy và bảng DP hai chiều ở mức đã gặp trong [[concepts/interval-dp|Interval DP]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Người đi trước** (first player): người đi lượt đầu, ở đây là Alice.
> - **Lượt** (turn): một lần lấy đá; hai người đổi lượt cho nhau.
> - **Chơi tối ưu** (play optimally): ở mỗi lượt, chọn nước đi cho kết quả cuối tốt nhất cho mình, biết rằng đối thủ cũng làm vậy.
> - [[concepts/minimax|Minimax]]: cách tính giá trị một ván khi cả hai bên chơi tối ưu: mình chọn nước lớn nhất, giả định đối thủ đáp lại bằng nước tệ nhất cho mình.
> - [[concepts/score-difference|Hiệu điểm]] (score difference): điểm người đang đi trừ điểm đối thủ, tính từ lượt hiện tại tới hết ván.
> - **Đổi vai** (swap roles): sau một nước, người vừa là "đối thủ" thành "người đang đi". Hiệu điểm của họ đổi dấu khi nhìn từ phía mình.
> - **Hòa** (tie): hai bên bằng điểm. Đề cấm hòa bằng cách cho tổng số đá lẻ.
> - [[concepts/interval-dp|DP khoảng]] (interval DP): trạng thái là một đoạn liền [l, r]; đoạn ngắn tính trước để đoạn dài dùng lại.

## Hình dung trước: hai người ăn hàng kẹo hai đầu

Một dãy hộp kẹo xếp thẳng hàng trên bàn, mỗi hộp ghi số viên. Hai bạn thay phiên, mỗi lượt chỉ được nhấc hộp ở **một trong hai đầu** dãy. Ai gom nhiều viên hơn thì thắng. Bạn đi trước tự hỏi: "Nếu mình nhấc hộp bên trái, phần còn lại thuộc về bạn kia đi trước; bạn ấy sẽ hơn mình bao nhiêu viên trên phần đó?" Lấy số viên vừa nhấc trừ đi khoản hơn đó là mình được lợi bao nhiêu. Làm vậy cho cả hai đầu rồi chọn đầu lợi hơn.

Còn một mẹo nữa. Tô hộp ở vị trí chẵn màu đỏ, vị trí lẻ màu xanh. Khi số hộp chẵn, hai đầu luôn khác màu ở lượt của bạn đi trước, nên bạn ấy có thể gom trọn một màu, chọn màu nhiều kẹo hơn, và không bao giờ thua.

| Đời thường | Khái niệm |
|---|---|
| Dãy hộp kẹo, mỗi hộp ghi số viên | mảng `piles` |
| Chỉ nhấc được hộp ở hai đầu | phần còn lại luôn là một đoạn liền [l, r] |
| "Mình được lợi bao nhiêu so với bạn kia" | [[concepts/score-difference\|hiệu điểm]] |
| Nhấc xong thì bạn kia thành người chọn | đổi vai: trừ đi hiệu điểm của đối thủ |
| Thử cả hai đầu, chọn đầu lợi hơn | [[concepts/minimax\|minimax]] |
| Ghi lại kết quả cho từng đoạn để khỏi tính lại | [[concepts/interval-dp\|DP khoảng]] |
| Tô màu chẵn lẻ rồi gom trọn một màu | [[concepts/parity-strategy\|chiến lược chẵn lẻ]] |

```mermaid
flowchart TB
  A["đoạn piles[l..r],<br/>đến lượt mình"]
  B["lấy đống trái:<br/>piles[l] − dp[l+1][r]"]
  C["lấy đống phải:<br/>piles[r] − dp[l][r−1]"]
  D["dp[l][r] = số lớn hơn"]
  E["dp[0][n−1] > 0<br/>thì Alice thắng"]
  A --> B
  A --> C
  B --> D
  C --> D
  D --> E
```

## Vấn đề: lấy đá ở hai đầu, ai thắng?

Có một hàng n đống đá, đống thứ i có `piles[i]` viên. Alice đi trước, rồi Bob, rồi Alice… Mỗi lượt, người chơi lấy trọn một đống ở **đầu trái hoặc đầu phải** của hàng còn lại. Hết đá thì ai có nhiều viên hơn là người thắng. Giả sử cả hai chơi tối ưu, trả về `true` nếu Alice thắng.

Giới hạn: 2 ≤ n ≤ 500, **n chẵn**, 1 ≤ `piles[i]` ≤ 500, và **tổng số viên lẻ** nên không thể hòa. Đề gốc: [LeetCode 877](https://leetcode.com/problems/stone-game/).

Ví dụ của mình: với `[2, 1, 2, 4]`, Alice lấy 4 ở đầu phải. Bob còn `[2, 1, 2]`, lấy 2 ở một đầu nào cũng như nhau, còn `[1, 2]` hoặc `[2, 1]`; Alice lấy 2, Bob lấy 1. Alice có 6 viên, Bob có 3, Alice thắng cách 3.

Mình từng nghĩ chỉ cần tham lam: lượt nào cũng lấy đầu lớn hơn. Với `[1, 1, 3, 2]` thì sai. Tham lam bảo Alice lấy 2 ở đầu phải, thế là lộ đống 3 cho Bob; sau đó mỗi người một viên, Alice 3, Bob 4, Alice thua. Nếu Alice lấy đống 1 bên trái, Bob đứng trước `[1, 3, 2]` với hai đầu 1 và 2: lấy đầu nào thì đống 3 cũng lộ ra cho Alice. Alice được 4, Bob 3, Alice thắng. Muốn chắc chắn thì phải thử cả hai đầu và để đệ quy trả lời phần còn lại.

## Cơ chế

### Cách 1: minimax, thử cả hai đầu ở mọi lượt

Gọi `diff(l, r)` là hiệu điểm tốt nhất mà người đang đi đạt được trên đoạn `piles[l..r]`. Người đó có hai lựa chọn:

- lấy đống trái: được `piles[l]`, rồi đối thủ đi trước trên `[l + 1, r]` và hơn mình `diff(l + 1, r)`;
- lấy đống phải: được `piles[r]`, đối thủ hơn mình `diff(l, r − 1)` trên phần còn lại.

Vậy `diff(l, r) = max(piles[l] − diff(l + 1, r), piles[r] − diff(l, r − 1))`, và `diff(l, r) = 0` khi đoạn rỗng. Alice thắng khi `diff(0, n − 1) > 0`.

Một con số thay cho hai bảng điểm vì trò chơi là **tổng không đổi**: mọi viên đá vào tay người này thì không vào tay người kia. Lợi thế của mình chính là bất lợi của đối thủ, nên phép trừ làm luôn việc "đổi vai".

Không nhớ gì thì mỗi lời gọi sinh hai lời gọi con, tới khi đoạn rỗng: tổng cộng 2<sup>n+1</sup> − 1 lần gọi. Với n = 500, con số đó không có nghĩa.

### Cách 2: DP khoảng

Có hai cách tới cùng một đoạn: lấy trái rồi phải, hay phải rồi trái, đều để lại `[l + 1, r − 1]`. Cả cây đệ quy chỉ chạm tới n(n + 1)/2 đoạn khác nhau. Lưu `dp[l][r]` và tính theo độ dài tăng dần: đoạn độ dài 1 là `dp[i][i] = piles[i]`, đoạn dài hơn dùng hai đoạn ngắn hơn một đơn vị.

| Độ dài | Đoạn cần | Đã có vì |
|---|---|---|
| 1 | không | `dp[i][i] = piles[i]` |
| 2 | `[l+1, r]`, `[l, r−1]` dài 1 | tính ở lượt trước |
| k | hai đoạn dài k − 1 | tính ở lượt trước |

O(n²) thời gian, O(n²) bộ nhớ. Với n = 500 là 125 250 ô, mỗi ô hai phép trừ.

### Cách 3: một hàng là đủ

Ô `dp[l][r]` chỉ cần hai ô dài hơn kém một đơn vị. Giữ một mảng `dp` một chiều: trước lượt độ dài k, `dp[l]` đang là đáp án cho đoạn dài k − 1 bắt đầu tại l. Đi l từ trái sang, `dp[l + 1]` chưa bị ghi đè nên vẫn là đoạn `[l + 1, r]`, còn `dp[l]` cũ là `[l, r − 1]`. Ghi đè `dp[l]` bằng kết quả mới. O(n²) thời gian, O(n) bộ nhớ.

### Cách 4: chiến lược chẵn lẻ, `return true`

Đánh số đống từ 0. Gọi các đống chỉ số chẵn là "đỏ", chỉ số lẻ là "xanh". Khi n chẵn, đầu trái (chỉ số 0) đỏ và đầu phải (chỉ số n − 1) xanh: hai đầu **khác màu**.

- Alice muốn lấy hết đỏ: cô lấy đống 0. Hai đầu còn lại là 1 và n − 1, **đều xanh**, nên Bob buộc phải lấy một đống xanh.
- Sau nước của Bob, hàng lại có số đống chẵn và hai đầu lại khác màu, đúng như lúc đầu. Alice lại lấy đầu đỏ.
- Lặp lại tới hết: Alice gom trọn màu đỏ. Muốn gom xanh thì làm đối xứng từ đầu phải.

Alice đếm trước tổng đỏ và tổng xanh rồi chọn màu lớn hơn. Tổng cả hàng lẻ nên hai tổng màu không thể bằng nhau, và Alice thắng chắc. Vì đây là chiến lược **luôn có sẵn** cho Alice, chơi tối ưu chỉ có thể tốt hơn nữa, nên đáp án luôn là `true`.

Lập luận cần **cả hai** điều kiện của đề. Số đống lẻ thì hai đầu cùng màu ngay từ đầu, Alice không gom trọn được màu nào: `[1, 5, 1]` cho hiệu −3. Tổng chẵn thì hai màu có thể bằng nhau: `[3, 3]` hòa, hiệu 0. File code kiểm cả hai ca này.

```mermaid
flowchart TB
  A["n chẵn: đầu trái đỏ,<br/>đầu phải xanh"]
  B["Alice lấy đầu<br/>màu mình chọn"]
  C["còn lại hai đầu<br/>cùng màu kia"]
  D["Bob buộc lấy<br/>màu kia"]
  E["hai đầu lại<br/>khác màu"]
  F["hết đá: Alice có<br/>trọn một màu"]
  A --> B --> C --> D --> E
  E -->|"còn đá"| B
  E -->|"hết"| F
```

### So sánh

| Cách | Thời gian | Bộ nhớ phụ | Trả lời được gì |
|---|---|---|---|
| Minimax thuần | O(2ⁿ) | O(n) ngăn gọi | hiệu điểm, nhưng chỉ với n nhỏ |
| DP khoảng | O(n²) | O(n²) | hiệu điểm của mọi đoạn |
| DP một hàng | O(n²) | O(n) | hiệu điểm cả hàng |
| Chẵn lẻ | O(1) | O(1) | chỉ "Alice thắng", và chỉ khi n chẵn, tổng lẻ |

File TypeScript đo minimax thuần với DP một hàng trên cùng một hàng đá:

| Số đống | Minimax thuần: số lần gọi | Minimax thuần: thời gian | DP một hàng |
|---|---|---|---|
| 16 | 131 071 | 1,1 ms | 0,002 ms |
| 20 | 2 097 151 | 9,8 ms | 0,002 ms |
| 24 | 33 554 431 | 141,4 ms | 0,003 ms |

Mỗi lần thêm 4 đống, số lần gọi nhân 16, đúng 2<sup>n+1</sup> − 1. Ở giới hạn n = 500 của đề, minimax thuần không bao giờ xong, còn DP vẫn dưới một mili giây.

## Ví dụ chạy được

Mỗi file chạy bốn cách trên 22 ca. Năm ca viết tay có hiệu điểm tính bằng tay, gồm `[2, 9, 4, 3]`, `[3, 3]` (tổng chẵn, hòa) và `[1, 5, 1]` (số đống lẻ, người đi trước thua). Mười ca ngẫu nhiên, mỗi ca 100 hàng 2 tới 14 đống, so minimax thuần với hai bản DP và kiểm `hiệu > 0` khớp với `return true`. Bốn ca ngẫu nhiên lớn (tới 500 đống, mỗi đống tới 500 viên) so hai bản DP. Ba ca cuối so minimax thuần với DP trên hàng dài hơn; bản TypeScript và JavaScript dùng ba ca này để đo.

[TypeScript](../code/neetcode-stone-game/solution.ts) · [Python](../code/neetcode-stone-game/solution.py) · [Go](../code/neetcode-stone-game/solution.go) · [Java](../code/neetcode-stone-game/solution.java) · [JavaScript](../code/neetcode-stone-game/solution.js) · [PHP](../code/neetcode-stone-game/solution.php) · [Rust](../code/neetcode-stone-game/solution.rs)

```ts
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
function diffNaive(piles: number[], l = 0, r = piles.length - 1): number {
  if (l > r) return 0;
  const takeLeft = piles[l] - diffNaive(piles, l + 1, r);
  const takeRight = piles[r] - diffNaive(piles, l, r - 1);
  return Math.max(takeLeft, takeRight);
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
function diffTable(piles: number[]): number {
  const n = piles.length;
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = piles[i];
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
    }
  }
  return dp[0][n - 1];
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
// dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
// O(n²) thời gian, O(n) bộ nhớ.
function diffRow(piles: number[]): number {
  const n = piles.length;
  const dp = piles.slice();
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l] = Math.max(piles[l] - dp[l + 1], piles[r] - dp[l]);
    }
  }
  return dp[0];
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
function stoneGame(piles: number[]): boolean {
  return true;
}
```

```python
# Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
# Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
def diff_naive(piles, l=0, r=None):
    if r is None:
        r = len(piles) - 1
    if l > r:
        return 0
    take_left = piles[l] - diff_naive(piles, l + 1, r)
    take_right = piles[r] - diff_naive(piles, l, r - 1)
    return max(take_left, take_right)


# Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
# Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
def diff_table(piles):
    n = len(piles)
    dp = [[0] * n for _ in range(n)]
    for i in range(n):
        dp[i][i] = piles[i]
    for length in range(2, n + 1):
        for l in range(n - length + 1):
            r = l + length - 1
            dp[l][r] = max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1])
    return dp[0][n - 1]


# Cách 3, cùng công thức nhưng một hàng: khi xét độ dài length,
# dp[l] đang giữ đáp án cho đoạn [l, l + length - 2] và dp[l + 1] cho [l + 1, l + length - 1].
# O(n²) thời gian, O(n) bộ nhớ.
def diff_row(piles):
    n = len(piles)
    dp = piles[:]
    for length in range(2, n + 1):
        for l in range(n - length + 1):
            r = l + length - 1
            dp[l] = max(piles[l] - dp[l + 1], piles[r] - dp[l])
    return dp[0]


# Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
def stone_game(piles):
    return True
```

```go
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
func diffNaive(piles []int, l, r int) int {
	if l > r {
		return 0
	}
	takeLeft := piles[l] - diffNaive(piles, l+1, r)
	takeRight := piles[r] - diffNaive(piles, l, r-1)
	return max(takeLeft, takeRight)
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
func diffTable(piles []int) int {
	n := len(piles)
	dp := make([][]int, n)
	for i := range dp {
		dp[i] = make([]int, n)
		dp[i][i] = piles[i]
	}
	for length := 2; length <= n; length++ {
		for l := 0; l+length-1 < n; l++ {
			r := l + length - 1
			dp[l][r] = max(piles[l]-dp[l+1][r], piles[r]-dp[l][r-1])
		}
	}
	return dp[0][n-1]
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài length,
// dp[l] đang giữ đáp án cho đoạn [l, l+length-2] và dp[l+1] cho [l+1, l+length-1].
// O(n²) thời gian, O(n) bộ nhớ.
func diffRow(piles []int) int {
	n := len(piles)
	dp := append([]int(nil), piles...)
	for length := 2; length <= n; length++ {
		for l := 0; l+length-1 < n; l++ {
			r := l + length - 1
			dp[l] = max(piles[l]-dp[l+1], piles[r]-dp[l])
		}
	}
	return dp[0]
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
func stoneGame(piles []int) bool {
	return true
}
```

```java
    // Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
    // Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
    static int diffNaive(int[] piles, int l, int r) {
        if (l > r) return 0;
        int takeLeft = piles[l] - diffNaive(piles, l + 1, r);
        int takeRight = piles[r] - diffNaive(piles, l, r - 1);
        return Math.max(takeLeft, takeRight);
    }

    // Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
    // Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
    static int diffTable(int[] piles) {
        int n = piles.length;
        int[][] dp = new int[n][n];
        for (int i = 0; i < n; i++) dp[i][i] = piles[i];
        for (int len = 2; len <= n; len++) {
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
            }
        }
        return dp[0][n - 1];
    }

    // Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
    // dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
    // O(n²) thời gian, O(n) bộ nhớ.
    static int diffRow(int[] piles) {
        int n = piles.length;
        int[] dp = piles.clone();
        for (int len = 2; len <= n; len++) {
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                dp[l] = Math.max(piles[l] - dp[l + 1], piles[r] - dp[l]);
            }
        }
        return dp[0];
    }

    // Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
    static boolean stoneGame(int[] piles) {
        return true;
    }
```

```js
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
function diffNaive(piles, l = 0, r = piles.length - 1) {
  if (l > r) return 0;
  const takeLeft = piles[l] - diffNaive(piles, l + 1, r);
  const takeRight = piles[r] - diffNaive(piles, l, r - 1);
  return Math.max(takeLeft, takeRight);
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
function diffTable(piles) {
  const n = piles.length;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = piles[i];
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
    }
  }
  return dp[0][n - 1];
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
// dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
// O(n²) thời gian, O(n) bộ nhớ.
function diffRow(piles) {
  const n = piles.length;
  const dp = piles.slice();
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l] = Math.max(piles[l] - dp[l + 1], piles[r] - dp[l]);
    }
  }
  return dp[0];
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
function stoneGame(piles) {
  return true;
}
```

```php
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
function diffNaive(array $piles, int $l, int $r): int
{
    if ($l > $r) return 0;
    $takeLeft = $piles[$l] - diffNaive($piles, $l + 1, $r);
    $takeRight = $piles[$r] - diffNaive($piles, $l, $r - 1);
    return max($takeLeft, $takeRight);
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
function diffTable(array $piles): int
{
    $n = count($piles);
    $dp = array_fill(0, $n, array_fill(0, $n, 0));
    for ($i = 0; $i < $n; $i++) $dp[$i][$i] = $piles[$i];
    for ($len = 2; $len <= $n; $len++) {
        for ($l = 0; $l + $len - 1 < $n; $l++) {
            $r = $l + $len - 1;
            $dp[$l][$r] = max($piles[$l] - $dp[$l + 1][$r], $piles[$r] - $dp[$l][$r - 1]);
        }
    }
    return $dp[0][$n - 1];
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
// dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
// O(n²) thời gian, O(n) bộ nhớ.
function diffRow(array $piles): int
{
    $n = count($piles);
    $dp = $piles; // gán mảng trong PHP là chép (copy-on-write), piles không bị đổi
    for ($len = 2; $len <= $n; $len++) {
        for ($l = 0; $l + $len - 1 < $n; $l++) {
            $r = $l + $len - 1;
            $dp[$l] = max($piles[$l] - $dp[$l + 1], $piles[$r] - $dp[$l]);
        }
    }
    return $dp[0];
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
function stoneGame(array $piles): bool
{
    return true;
}
```

```rust
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..=r].
// l, r là i64 để đoạn rỗng (r = l - 1) không làm usize tràn xuống dưới 0.
fn diff_naive(piles: &[i32], l: i64, r: i64) -> i32 {
    if l > r {
        return 0;
    }
    let take_left = piles[l as usize] - diff_naive(piles, l + 1, r);
    let take_right = piles[r as usize] - diff_naive(piles, l, r - 1);
    take_left.max(take_right)
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
fn diff_table(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut dp = vec![vec![0i32; n]; n];
    for i in 0..n {
        dp[i][i] = piles[i];
    }
    for len in 2..=n {
        for l in 0..=n - len {
            let r = l + len - 1;
            dp[l][r] = (piles[l] - dp[l + 1][r]).max(piles[r] - dp[l][r - 1]);
        }
    }
    dp[0][n - 1]
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
// dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
// O(n²) thời gian, O(n) bộ nhớ.
fn diff_row(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut dp = piles.to_vec();
    for len in 2..=n {
        for l in 0..=n - len {
            let r = l + len - 1;
            dp[l] = (piles[l] - dp[l + 1]).max(piles[r] - dp[l]);
        }
    }
    dp[0]
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
fn stone_game(_piles: &[i32]) -> bool {
    true
}
```

```text
$ node solution.ts
n=16: minimax thuần 131071 lần gọi, 1.1 ms; DP một hàng 0.002 ms
n=20: minimax thuần 2097151 lần gọi, 9.8 ms; DP một hàng 0.002 ms
n=24: minimax thuần 33554431 lần gọi, 141.4 ms; DP một hàng 0.003 ms
22/22 ca đúng
```

Bản JavaScript in cùng bốn dòng (số mili giây đổi theo lần chạy). Python, Go, Java, PHP và Rust không đo, chỉ in `22/22 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Tham lam lấy đầu lớn hơn.** Lấy đống lớn nhất trước mắt có thể mở ra đống lớn hơn cho đối thủ, như `[1, 1, 3, 2]`: tham lam thua 1, chơi đúng thắng 1. Phải so cả hai đầu **sau khi trừ** phần đối thủ lấy được trên phần còn lại.
- **Theo dõi hai bảng điểm riêng.** Viết `alice(l, r)` và `bob(l, r)` gọi chéo nhau vẫn đúng nhưng dễ nhầm lượt. Vì trò chơi là tổng không đổi, một con số hiệu điểm làm đủ việc, và công thức không cần biết đang là lượt ai.
- **Tin `return true` cho mọi biến thể.** Lập luận chẵn lẻ cần n chẵn **và** tổng lẻ. Bỏ điều kiện thứ nhất, `[1, 5, 1]` làm Alice thua 3; bỏ điều kiện thứ hai, `[3, 3]` hòa. DP thì đúng ở cả hai.
- **Nhầm chiến lược chẵn lẻ với chơi tối ưu.** Gom trọn một màu chỉ bảo đảm Alice thắng, không bảo đảm thắng đậm nhất. Với `[2, 1, 2, 4]`, màu đỏ là 4 và màu xanh là 5, nên chiến lược màu chỉ thắng cách 1; DP cho hiệu 3.
- **Bản một hàng đi sai chiều.** Công thức đọc `dp[l + 1]` (đoạn cũ) và `dp[l]` (đoạn cũ). Đi l từ trái sang thì `dp[l + 1]` chưa bị ghi đè; đi từ phải sang là đọc phải giá trị của lượt mới.
- **Python: `lru_cache` và giới hạn đệ quy.** Viết DP khoảng bằng đệ quy có `@lru_cache` thì độ sâu tới n. Mình chạy thử trên Python 3.12: n = 500 chạy được dưới giới hạn mặc định 1000, n = 1200 ném `RecursionError`. Bản trong file tính bằng vòng lặp nên không phụ thuộc giới hạn này.
- **Rust: đoạn rỗng với `usize`.** Viết `diff(l, r)` với chỉ số `usize` thì gọi `diff(l, r − 1)` khi r = 0 làm phép trừ tràn và panic ở bản debug. Bản của mình dùng `i64` cho l, r trong hàm đệ quy.
- **Tràn số không phải vấn đề ở đây.** Tổng tối đa là 500 · 500 = 250 000, vừa trong số nguyên 32 bit của mọi ngôn ngữ.

## Câu hỏi tự kiểm tra

> [!question]- Tính `dp` cho `[3, 7, 2, 4]`. Alice thắng cách bao nhiêu?
> Độ dài 1: 3, 7, 2, 4. Độ dài 2: `[3,7]` = max(3 − 7, 7 − 3) = 4, `[7,2]` = 5, `[2,4]` = 2. Độ dài 3: `[3,7,2]` = max(3 − 5, 2 − 4) = −2, `[7,2,4]` = max(7 − 2, 4 − 5) = 5. Độ dài 4: max(3 − 5, 4 − (−2)) = 6. Alice lấy 4 trước và thắng cách 6.

> [!question]- Vì sao công thức là `piles[l] − dp[l + 1][r]` mà không phải `piles[l] + dp[l + 1][r]`?
> `dp[l + 1][r]` là hiệu điểm của người đi trước trên đoạn đó, và sau khi mình lấy `piles[l]` thì người đi trước trên đoạn đó là đối thủ. Lợi thế của đối thủ là bất lợi của mình, nên phải trừ.

> [!question]- Với `[1, 5, 1]`, vì sao chiến lược chẵn lẻ không cứu được Alice?
> Số đống lẻ nên hai đầu (chỉ số 0 và 2) cùng màu đỏ. Lấy đầu nào thì Bob cũng được chọn giữa hai đầu khác màu, và Bob lấy 5. Alice được 2, Bob được 5, hiệu −3.

> [!question]- Đề đổi: n có thể lẻ, hỏi Alice hơn Bob tối đa bao nhiêu viên. Cách nào còn dùng được?
> DP khoảng hoặc DP một hàng, không đổi gì: công thức không dùng tính chẵn lẻ của n. Đáp án là `dp[0][n − 1]`, có thể âm. `return true` thì không còn đúng.

> [!question]- Minimax thuần với n = 30 gọi hàm bao nhiêu lần?
> 2<sup>31</sup> − 1, khoảng 2,1 tỉ lần. DP chỉ có 30 · 31 / 2 = 465 ô.

## Tham khảo

- [LeetCode 877: Stone Game](https://leetcode.com/problems/stone-game/)
- [Python docs: `functools.lru_cache`](https://docs.python.org/3/library/functools.html#functools.lru_cache)
- [Python docs: `sys.setrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.setrecursionlimit) (giới hạn mặc định 1000)
- Bài trong cùng ga: [[problems/stone-game-ii|Stone Game II]], [[problems/stone-game-iii|Stone Game III]]
