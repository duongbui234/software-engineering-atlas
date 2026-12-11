---
title: "Stone Game III"
description: "Hai người lần lượt lấy 1, 2 hoặc 3 viên đá từ đầu hàng, có viên mang giá trị âm: đổi câu hỏi thành hiệu điểm của người đang đi, rồi đi từ minimax hàm mũ tới bảng O(n) chỉ giữ bốn ô, kèm phép đo và các bẫy khởi tạo, tham lam và độ sâu đệ quy."
date: 2026-12-11
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: problem
lc: 1406
level: advanced
draft: false
sources:
  - https://leetcode.com/problems/stone-game-iii/
  - https://docs.python.org/3/library/sys.html#sys.setrecursionlimit
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html#overflow
---

> [!tldr] Đọc nhanh
> - Hai người lần lượt lấy 1, 2 hoặc 3 viên đá **ở đầu hàng**; giá trị có thể âm. Đề hỏi ai thắng khi cả hai chơi tối ưu.
> - Đừng theo dõi hai số điểm. Chỉ cần một số: [[concepts/score-difference|hiệu điểm]] của người đang đi so với đối thủ, tính trên phần đá còn lại từ viên i. Đến lượt đối thủ thì hiệu điểm của họ là của mình đổi dấu.
> - Công thức: `dp[i] = max(v[i] + … + v[i+k−1] − dp[i+k])` với k = 1, 2, 3, và `dp[n] = 0`. Dấu của `dp[0]` cho đáp án: dương là Alice, âm là Bob, bằng 0 là hòa.
> - Từ [[concepts/minimax|minimax]] không nhớ (3ⁿ nhánh) xuống bảng O(n), rồi xuống bốn ô O(1) bộ nhớ vì `dp[i]` chỉ nhìn ba ô phía sau.
> - Bẫy chính: khởi tạo `best = 0` thay vì âm vô cùng. Với hàng `[-2]`, Alice buộc phải lấy viên −2, nhưng bản sai trả "Tie".

> [!info] Bối cảnh
> Bài LeetCode 1406, thuộc [[posts/2026-12-11-neetcode-game-dp|ga 8: DP trò chơi]] trên **tuyến NeetCode: Quy hoạch động**. Đây là bài neo của ga: hai bài Stone Game trước cùng ý "hiệu điểm của người đang đi", nhưng bài này có trạng thái gọn nhất, chỉ một chỉ số i. Bạn cần biết mảng, vòng lặp và đã thấy một công thức truy hồi; phần còn lại có trong từ điển ngay dưới.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Chơi tối ưu**: mỗi người, ở mỗi lượt, chọn nước đi cho kết quả cuối tốt nhất cho mình, biết rằng đối thủ cũng làm vậy.
> - **[[concepts/minimax|Minimax]]**: cách phân tích trò chơi hai người: mình chọn nước làm kết quả lớn nhất, đối thủ chọn nước làm kết quả của mình nhỏ nhất.
> - **[[concepts/score-difference|Hiệu điểm]]**: điểm người đang đi trừ điểm đối thủ, chỉ tính trên phần đá còn lại.
> - **Đổi vai**: sau khi mình lấy đá, đối thủ đứng trước đúng loại bài toán mình vừa đứng, chỉ ngắn hơn. Hiệu điểm của họ là hiệu điểm của mình đổi dấu.
> - **[[concepts/suffix-sum|Tổng hậu tố]]**: tổng các viên từ i tới cuối hàng.
> - **Trạng thái**: thông tin tối thiểu để tính phần còn lại của trò chơi. Ở đây chỉ là i, vị trí viên đầu tiên chưa ai lấy.
> - **[[concepts/memoized-dfs|Đệ quy có nhớ]]**: đệ quy như bình thường, nhưng lưu kết quả từng trạng thái để không tính lại.

## Hình dung trước: hàng thẻ thưởng và thẻ phạt

Trên bàn có một hàng thẻ, mỗi thẻ ghi một số: thẻ dương là tiền thưởng, thẻ âm là tiền phạt. Hai người lần lượt rút 1, 2 hoặc 3 thẻ ở đầu hàng, không được bỏ lượt. Ai đứng trước một đoạn hàng còn lại cũng chỉ quan tâm một câu: "từ đây trở đi, mình hơn đối thủ được bao nhiêu?". Người tính giỏi không nghĩ từ đầu hàng. Họ bắt đầu từ cuối: còn đúng một thẻ thì người tới lượt hơn đúng bằng giá trị thẻ đó; còn hai thẻ thì so hai lựa chọn; cứ thế lùi dần lên đầu.

| Đời thường | Khái niệm |
|---|---|
| Hàng thẻ thưởng (dương) và thẻ phạt (âm) | mảng `stoneValue`, giá trị trong [−1000, 1000] |
| Đoạn hàng còn lại, bắt đầu từ thẻ thứ i | [[concepts/suffix-sum\|hậu tố]] `v[i..n−1]`, trạng thái i |
| "Từ đây mình hơn đối thủ bao nhiêu" | [[concepts/score-difference\|hiệu điểm]] `dp[i]` |
| Rút k thẻ rồi nhường lượt | lấy `v[i] + … + v[i+k−1]`, trừ đi `dp[i+k]` của đối thủ |
| Cả hai đều tính kỹ trước khi rút | chơi tối ưu, [[concepts/minimax\|minimax]] |
| Bắt đầu nghĩ từ cuối hàng | lập bảng từ `i = n − 1` lùi về 0 |
| Chỉ cần nhớ kết quả của 3 đoạn ngắn hơn | giữ 4 ô, chỉ số `i % 4` |
| Hàng hết thẻ | `dp[n] = 0` |

```mermaid
flowchart TB
  A["dp[n] = 0<br/>hàng đã hết"] --> B["i = n − 1"]
  B --> C["thử k = 1, 2, 3:<br/>tổng k viên đầu<br/>trừ dp[i + k]"]
  C --> D["dp[i] = lớn nhất<br/>trong các lựa chọn"]
  D --> E["i = 0 chưa?"]
  E -->|"chưa"| F["i = i − 1"]
  F --> C
  E -->|"rồi"| G["dấu của dp[0]:<br/>dương Alice, âm Bob,<br/>0 là hòa"]
```

Phép so sánh dừng ở chỗ: người chơi thật có thể đoán, còn ở đây cả hai đều tính trọn mọi khả năng. Đề nói "chơi tối ưu", nên mọi lời giải đều giả định không ai đi sai.

## Vấn đề: ai thắng khi có viên đá âm

Có một hàng n viên đá, viên thứ i mang giá trị `stoneValue[i]`. Alice đi trước, rồi hai người thay phiên. Mỗi lượt, người chơi phải lấy 1, 2 hoặc 3 viên **đầu tiên** của phần còn lại và cộng giá trị của chúng vào điểm mình. Trò chơi kết thúc khi hết đá; điểm ai cao hơn thì thắng. Cả hai chơi tối ưu; trả về `"Alice"`, `"Bob"` hoặc `"Tie"`. Giới hạn: 1 ≤ n ≤ 5 · 10⁴ và −1000 ≤ `stoneValue[i]` ≤ 1000. [Đề gốc LeetCode 1406](https://leetcode.com/problems/stone-game-iii/)

Ví dụ của mình:
- `[1, 1, 1, 9]` cho `"Bob"`. Alice lấy 1, 2 hay 3 viên đầu thì Bob vẫn với tới viên 9. Tốt nhất Alice lấy cả ba viên 1 (được 3), Bob lấy 9.
- `[2, -10, 5]` cho `"Alice"`. Alice chỉ lấy viên 2; Bob buộc phải đụng viên −10. Bob lấy luôn cả −10 và 5 (được −5) vẫn tốt hơn lấy riêng −10 rồi để Alice lấy 5.
- `[-1, -2, -3]` cho `"Tie"`. Alice lấy −1 và −2 (được −3), Bob buộc lấy −3.

Mình từng nghĩ "lấy càng nhiều đá càng tốt", vì ở các bài Stone Game khác mọi viên đều dương. Ở đây có viên âm, nên lấy thêm một viên có thể là tự nhận phạt. Mình cũng từng nghĩ có thể tham lam: mỗi lượt lấy đoạn đầu có tổng lớn nhất. Hàng `[-3, 4, -2, -3]` cho thấy cách đó sai: tham lam lấy `-3, 4` (tổng 1), rồi hai người lần lượt nhận −2 và −3, kết quả hòa. Nhưng Alice thắng được nếu lấy cả ba viên đầu (tổng −1) và để Bob nhận −3.

## Cơ chế

### Từ hai số điểm xuống một số hiệu điểm

Cách tự nhiên là theo dõi điểm của cả hai và lượt của ai. Nhưng tổng điểm của phần còn lại là cố định, nên người tới lượt muốn điểm mình cao nhất cũng chính là muốn **hiệu** (mình trừ đối thủ) lớn nhất. Gọi `dp[i]` là hiệu điểm tốt nhất mà người đang đi đạt được khi còn các viên từ i tới cuối.

Nếu người đó lấy k viên, họ được `v[i] + … + v[i+k−1]`. Sau đó đối thủ đứng trước phần còn lại từ i + k, và theo đúng định nghĩa, đối thủ sẽ hơn họ `dp[i+k]`. Vậy hiệu điểm của nước đi này là tổng k viên trừ `dp[i+k]`:

```text
dp[n] = 0
dp[i] = max over k in {1, 2, 3}, i + k ≤ n of
        (v[i] + ... + v[i+k−1]) − dp[i+k]
```

Không cần biến "lượt của ai": đổi vai chính là dấu trừ. Đáp án đọc từ dấu của `dp[0]`. Nếu cần điểm thật, Alice được `(S + dp[0]) / 2` với S là tổng mọi viên, vì điểm Alice cộng điểm Bob bằng S còn hiệu là `dp[0]`.

Cùng ý đó còn một cách viết khác dùng [[concepts/suffix-sum|tổng hậu tố]] `suffix[i] = v[i] + … + v[n−1]`: gọi `best[i]` là **điểm** (không phải hiệu) tối đa của người đang đi; người đó được mọi thứ còn lại trừ phần đối thủ lấy, nên `best[i] = max(suffix[i] − best[i+k])`. Hai cách tương đương; mình dùng hiệu điểm vì không cần mảng hậu tố.

### Cách 1: minimax đầy đủ, không nhớ

Viết thẳng công thức trên thành đệ quy: thử ba lựa chọn, mỗi lựa chọn gọi đệ quy cho phần còn lại. Đây là [[concepts/minimax|minimax]] trong dạng gọn nhất: "max của mình" và "min của đối thủ" gộp thành một max nhờ đổi dấu.

Không nhớ gì thì cùng một i bị tính lại rất nhiều lần. Số lời gọi T(n) = T(n−1) + T(n−2) + T(n−3), tăng như dãy tribonacci, khoảng 1,84 lần mỗi viên thêm vào. Với n = 28 đã mất cỡ 140 ms; với n = 5 · 10⁴ thì không bao giờ xong.

### Cách 2: đệ quy có nhớ

Thêm một mảng `memo[i]`; tính xong `dp[i]` thì lưu, lần sau trả ngay. Mỗi i được tính một lần, mỗi lần thử 3 lựa chọn, nên O(n) thời gian và O(n) bộ nhớ. Đây là [[concepts/memoized-dfs|đệ quy có nhớ]].

Vấn đề còn lại là độ sâu đệ quy: gọi `go(0)` sẽ đi xuống tới `go(n)` trước khi trả về, nên ngăn xếp gọi hàm sâu n tầng. Với n = 5 · 10⁴, mình đo được: Node.js ném `RangeError`, Python ném `RecursionError` (giới hạn mặc định 1000 tầng), Java ném `StackOverflowError`; Go, Rust và PHP (khi tắt Xdebug) chạy xong.

### Cách 3: lập bảng từ cuối lên

`dp[i]` chỉ phụ thuộc `dp[i+1]`, `dp[i+2]`, `dp[i+3]`, nên tính theo thứ tự i giảm dần là đủ: lúc tính `dp[i]`, ba ô phía sau đã có. Không đệ quy, không lo ngăn xếp. O(n) thời gian, O(n) bộ nhớ.

Mình theo dõi `[1, 1, 1, 9]`:

```mermaid
flowchart TB
  S4["dp[4] = 0"]
  S3["dp[3]: lấy 9 → 9 − 0 = 9"]
  S2["dp[2]: 1 − 9 = −8<br/>hoặc 10 − 0 = 10<br/>→ 10"]
  S1["dp[1]: 1 − 10 = −9<br/>2 − 9 = −7<br/>11 − 0 = 11 → 11"]
  S0["dp[0]: 1 − 11 = −10<br/>2 − 10 = −8<br/>3 − 9 = −6 → −6"]
  R["dp[0] âm: Bob thắng,<br/>hơn Alice 6 điểm"]
  S4 --> S3 --> S2 --> S1 --> S0 --> R
```

Ở `dp[0]`, cả ba lựa chọn đều âm. Lựa chọn "ít tệ nhất" là lấy cả ba viên 1, mất 6 điểm. Đây là lý do `best` phải bắt đầu từ âm vô cùng: nếu bắt đầu từ 0, `dp[0]` sẽ thành 0 và đáp án sai thành "Tie".

### Cách 4: chỉ giữ bốn ô

Vì `dp[i]` chỉ nhìn ba ô phía sau, mình chỉ cần giữ bốn giá trị: `dp[i]` và ba ô kế. Đặt `dp[i]` ở ô `i % 4` thì ô của `dp[i+4]`, không còn ai cần, bị ghi đè đúng lúc. Lúc bắt đầu, cả bốn ô bằng 0, nên ô của `dp[n]` đúng là 0. O(n) thời gian, O(1) bộ nhớ. Đây là cách mình dùng cho hàm trả lời chính.

### So sánh

| Cách | Thời gian | Bộ nhớ thêm | Ghi chú |
|---|---|---|---|
| minimax không nhớ | O(1,84ⁿ) | O(n) ngăn xếp | chỉ dùng làm đáp án mẫu với n nhỏ |
| [[concepts/memoized-dfs\|đệ quy có nhớ]] | O(n) | O(n) mảng nhớ + O(n) ngăn xếp | tràn ngăn xếp ở n = 5 · 10⁴ trong Node.js, Python, Java |
| lập bảng từ cuối lên | O(n) | O(n) | không đệ quy |
| bốn ô `i % 4` | O(n) | O(1) | bản dùng cho hàm `stoneGameIII` |

Phép đo trong file TypeScript (giá trị ngẫu nhiên trong [−1000, 1000], một lần chạy, Node.js 24):

| n | minimax không nhớ | lập bảng |
|---|---|---|
| 20 | 4,2 ms | 0,016 ms |
| 24 | 12,8 ms | 0,002 ms |
| 28 | 140,2 ms | 0,003 ms |
| 50 000 | không chạy nổi | 0,71 ms (bốn ô: 0,63 ms) |

Từ n = 24 lên 28, minimax chậm đi khoảng 11 lần, khớp với 1,84⁴ ≈ 11,4. Số ms dao động giữa các lần chạy, và ở n nhỏ phần lớn thời gian đo được là chi phí khởi động; mình chỉ đọc tỉ lệ.

## Ví dụ chạy được

Mỗi file chạy cả bốn cách trên 6 ca viết tay (`[5]`, `[-2]`, `[0]`, `[1, 1, 1, 9]`, `[2, -10, 5]`, `[-1, -2, -3]`) và 12 ca ngẫu nhiên, mỗi ca 300 hàng dài 1 tới 12 viên, giá trị trong [−5, 5] để hay ra hòa. Đáp án mẫu được viết theo kiểu khác hẳn: theo dõi **điểm thật của Alice**, Alice chọn để điểm mình lớn nhất còn Bob chọn để điểm Alice nhỏ nhất, rồi mới suy ra hiệu. Ca cuối so bảng với bốn ô trên một hàng 5 · 10⁴ viên. File còn in hai bản sai (khởi tạo 0 và tham lam) và thử đệ quy có nhớ ở n = 5 · 10⁴.

[TypeScript](../code/neetcode-stone-game-iii/solution.ts) · [Python](../code/neetcode-stone-game-iii/solution.py) · [Go](../code/neetcode-stone-game-iii/solution.go) · [Java](../code/neetcode-stone-game-iii/solution.java) · [JavaScript](../code/neetcode-stone-game-iii/solution.js) · [PHP](../code/neetcode-stone-game-iii/solution.php) · [Rust](../code/neetcode-stone-game-iii/solution.rs)

```ts
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
function diffBrute(v: number[], i = 0): number {
  if (i >= v.length) return 0;
  let best = -Infinity; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
  let taken = 0;
  for (let k = 0; k < 3 && i + k < v.length; k++) {
    taken += v[i + k];
    best = Math.max(best, taken - diffBrute(v, i + k + 1));
  }
  return best;
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
function diffMemo(v: number[]): number {
  const memo: (number | undefined)[] = new Array(v.length);
  const go = (i: number): number => {
    if (i >= v.length) return 0;
    const cached = memo[i];
    if (cached !== undefined) return cached;
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < v.length; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - go(i + k + 1));
    }
    memo[i] = best;
    return best;
  };
  return go(0);
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
function diffTable(v: number[]): number {
  const n = v.length;
  const dp = new Array<number>(n + 1).fill(0); // dp[n] = 0: hết đá, hiệu điểm 0
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[i + k + 1]);
    }
    dp[i] = best;
  }
  return dp[0];
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
function diffRolling(v: number[]): number {
  const n = v.length;
  const dp = [0, 0, 0, 0];
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[(i + k + 1) % 4]);
    }
    dp[i % 4] = best;
  }
  return dp[0];
}

function stoneGameIII(stoneValue: number[]): string {
  const d = diffRolling(stoneValue);
  return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie";
}
```

```python
# Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.
import math


# Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
def diff_brute(v: list[int], i: int = 0) -> int:
    if i >= len(v):
        return 0
    best = -math.inf  # phải là âm vô cùng: có thể mọi lựa chọn đều âm
    taken = 0
    for k in range(min(3, len(v) - i)):
        taken += v[i + k]
        best = max(best, taken - diff_brute(v, i + k + 1))
    return best


# Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
def diff_memo(v: list[int]) -> int:
    memo: list[int | None] = [None] * len(v)

    def go(i: int) -> int:
        if i >= len(v):
            return 0
        if memo[i] is not None:
            return memo[i]
        best = -math.inf
        taken = 0
        for k in range(min(3, len(v) - i)):
            taken += v[i + k]
            best = max(best, taken - go(i + k + 1))
        memo[i] = best
        return best

    return go(0)


# Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
def diff_table(v: list[int]) -> int:
    n = len(v)
    dp = [0] * (n + 1)  # dp[n] = 0: hết đá, hiệu điểm 0
    for i in range(n - 1, -1, -1):
        best = -math.inf
        taken = 0
        for k in range(min(3, n - i)):
            taken += v[i + k]
            best = max(best, taken - dp[i + k + 1])
        dp[i] = best
    return dp[0]


# Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
def diff_rolling(v: list[int]) -> int:
    n = len(v)
    dp = [0, 0, 0, 0]
    for i in range(n - 1, -1, -1):
        best = -math.inf
        taken = 0
        for k in range(min(3, n - i)):
            taken += v[i + k]
            best = max(best, taken - dp[(i + k + 1) % 4])
        dp[i % 4] = best
    return dp[0]


def stone_game_iii(stone_value: list[int]) -> str:
    d = diff_rolling(stone_value)
    return "Alice" if d > 0 else "Bob" if d < 0 else "Tie"
```

```go
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.
// Tổng tuyệt đối tối đa 5·10⁴ · 1000 = 5·10⁷, vừa trong int.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
func diffBrute(v []int, i int) int {
	if i >= len(v) {
		return 0
	}
	best := math.MinInt // phải là âm vô cùng: có thể mọi lựa chọn đều âm
	taken := 0
	for k := 0; k < 3 && i+k < len(v); k++ {
		taken += v[i+k]
		best = max(best, taken-diffBrute(v, i+k+1))
	}
	return best
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
func diffMemo(v []int) int {
	memo := make([]int, len(v))
	seen := make([]bool, len(v))
	var goFrom func(i int) int
	goFrom = func(i int) int {
		if i >= len(v) {
			return 0
		}
		if seen[i] {
			return memo[i]
		}
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < len(v); k++ {
			taken += v[i+k]
			best = max(best, taken-goFrom(i+k+1))
		}
		memo[i], seen[i] = best, true
		return best
	}
	return goFrom(0)
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
func diffTable(v []int) int {
	n := len(v)
	dp := make([]int, n+1) // dp[n] = 0: hết đá, hiệu điểm 0
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < n; k++ {
			taken += v[i+k]
			best = max(best, taken-dp[i+k+1])
		}
		dp[i] = best
	}
	return dp[0]
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
func diffRolling(v []int) int {
	n := len(v)
	var dp [4]int
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < n; k++ {
			taken += v[i+k]
			best = max(best, taken-dp[(i+k+1)%4])
		}
		dp[i%4] = best
	}
	return dp[0]
}

func stoneGameIII(stoneValue []int) string {
	d := diffRolling(stoneValue)
	if d > 0 {
		return "Alice"
	} else if d < 0 {
		return "Bob"
	}
	return "Tie"
}
```

```java
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.
// Tổng tuyệt đối tối đa 5·10⁴ · 1000 = 5·10⁷, vừa trong int.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
static int diffBrute(int[] v, int i) {
    if (i >= v.length) return 0;
    int best = Integer.MIN_VALUE; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
    int taken = 0;
    for (int k = 0; k < 3 && i + k < v.length; k++) {
        taken += v[i + k];
        best = Math.max(best, taken - diffBrute(v, i + k + 1));
    }
    return best;
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
static int diffMemo(int[] v) {
    Integer[] memo = new Integer[v.length]; // null nghĩa là chưa tính
    return memoFrom(v, 0, memo);
}

static int memoFrom(int[] v, int i, Integer[] memo) {
    if (i >= v.length) return 0;
    if (memo[i] != null) return memo[i];
    int best = Integer.MIN_VALUE;
    int taken = 0;
    for (int k = 0; k < 3 && i + k < v.length; k++) {
        taken += v[i + k];
        best = Math.max(best, taken - memoFrom(v, i + k + 1, memo));
    }
    memo[i] = best;
    return best;
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
static int diffTable(int[] v) {
    int n = v.length;
    int[] dp = new int[n + 1]; // dp[n] = 0: hết đá, hiệu điểm 0
    for (int i = n - 1; i >= 0; i--) {
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 0; k < 3 && i + k < n; k++) {
            taken += v[i + k];
            best = Math.max(best, taken - dp[i + k + 1]);
        }
        dp[i] = best;
    }
    return dp[0];
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
static int diffRolling(int[] v) {
    int n = v.length;
    int[] dp = new int[4];
    for (int i = n - 1; i >= 0; i--) {
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 0; k < 3 && i + k < n; k++) {
            taken += v[i + k];
            best = Math.max(best, taken - dp[(i + k + 1) % 4]);
        }
        dp[i % 4] = best;
    }
    return dp[0];
}

static String stoneGameIII(int[] stoneValue) {
    int d = diffRolling(stoneValue);
    return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie";
}
```

```js
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
function diffBrute(v, i = 0) {
  if (i >= v.length) return 0;
  let best = -Infinity; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
  let taken = 0;
  for (let k = 0; k < 3 && i + k < v.length; k++) {
    taken += v[i + k];
    best = Math.max(best, taken - diffBrute(v, i + k + 1));
  }
  return best;
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
function diffMemo(v) {
  const memo = new Array(v.length);
  const go = (i) => {
    if (i >= v.length) return 0;
    const cached = memo[i];
    if (cached !== undefined) return cached;
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < v.length; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - go(i + k + 1));
    }
    memo[i] = best;
    return best;
  };
  return go(0);
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
function diffTable(v) {
  const n = v.length;
  const dp = new Array(n + 1).fill(0); // dp[n] = 0: hết đá, hiệu điểm 0
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[i + k + 1]);
    }
    dp[i] = best;
  }
  return dp[0];
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
function diffRolling(v) {
  const n = v.length;
  const dp = [0, 0, 0, 0];
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[(i + k + 1) % 4]);
    }
    dp[i % 4] = best;
  }
  return dp[0];
}

function stoneGameIII(stoneValue) {
  const d = diffRolling(stoneValue);
  return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie";
}
```

```php
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
function diffBrute(array $v, int $i = 0): int
{
    $n = count($v);
    if ($i >= $n) return 0;
    $best = PHP_INT_MIN; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
    $taken = 0;
    for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
        $taken += $v[$i + $k];
        $best = max($best, $taken - diffBrute($v, $i + $k + 1));
    }
    return $best;
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
function diffMemo(array $v): int
{
    $memo = [];
    $go = function (int $i) use (&$go, &$memo, $v): int {
        if ($i >= count($v)) return 0;
        if (isset($memo[$i])) return $memo[$i];
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < count($v); $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $go($i + $k + 1));
        }
        return $memo[$i] = $best;
    };
    return $go(0);
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
function diffTable(array $v): int
{
    $n = count($v);
    $dp = array_fill(0, $n + 1, 0); // dp[n] = 0: hết đá, hiệu điểm 0
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $dp[$i + $k + 1]);
        }
        $dp[$i] = $best;
    }
    return $dp[0];
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
function diffRolling(array $v): int
{
    $n = count($v);
    $dp = [0, 0, 0, 0];
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $dp[($i + $k + 1) % 4]);
        }
        $dp[$i % 4] = $best;
    }
    return $dp[0];
}

function stoneGameIII(array $stoneValue): string
{
    $d = diffRolling($stoneValue);
    return $d > 0 ? "Alice" : ($d < 0 ? "Bob" : "Tie");
}
```

```rust
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.
// Tổng tuyệt đối tối đa 5·10⁴ · 1000 = 5·10⁷, vừa trong i32.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
fn diff_brute(v: &[i32], i: usize) -> i32 {
    if i >= v.len() {
        return 0;
    }
    let mut best = i32::MIN; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
    let mut taken = 0;
    for k in 0..3.min(v.len() - i) {
        taken += v[i + k];
        best = best.max(taken - diff_brute(v, i + k + 1));
    }
    best
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
fn diff_memo(v: &[i32]) -> i32 {
    fn go(v: &[i32], i: usize, memo: &mut Vec<Option<i32>>) -> i32 {
        if i >= v.len() {
            return 0;
        }
        if let Some(d) = memo[i] {
            return d;
        }
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(v.len() - i) {
            taken += v[i + k];
            best = best.max(taken - go(v, i + k + 1, memo));
        }
        memo[i] = Some(best);
        best
    }
    let mut memo = vec![None; v.len()];
    go(v, 0, &mut memo)
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
fn diff_table(v: &[i32]) -> i32 {
    let n = v.len();
    let mut dp = vec![0i32; n + 1]; // dp[n] = 0: hết đá, hiệu điểm 0
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(n - i) {
            taken += v[i + k];
            best = best.max(taken - dp[i + k + 1]);
        }
        dp[i] = best;
    }
    dp[0]
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
fn diff_rolling(v: &[i32]) -> i32 {
    let n = v.len();
    let mut dp = [0i32; 4];
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(n - i) {
            taken += v[i + k];
            best = best.max(taken - dp[(i + k + 1) % 4]);
        }
        dp[i % 4] = best;
    }
    dp[0]
}

pub fn stone_game_iii(stone_value: Vec<i32>) -> String {
    let d = diff_rolling(&stone_value);
    if d > 0 {
        "Alice".to_string()
    } else if d < 0 {
        "Bob".to_string()
    } else {
        "Tie".to_string()
    }
}
```

```text
$ node solution.ts
khởi tạo best = 0 với [-2]: Tie (đúng là Bob)
tham lam với [-3, 4, -2, -3]: Tie (đúng là Alice)
n=20: không nhớ 4.2 ms; lập bảng 0.016 ms
n=24: không nhớ 12.8 ms; lập bảng 0.002 ms
n=28: không nhớ 140.2 ms; lập bảng 0.003 ms
n=50000: lập bảng 0.71 ms; 4 ô 0.63 ms
n=50000: đệ quy có nhớ lỗi RangeError
19/19 ca đúng
```

JavaScript in cùng các dòng đó. Python và Java in hai dòng bẫy, rồi `RecursionError` và `StackOverflowError` ở dòng đệ quy có nhớ; Go, Rust và PHP in "đệ quy có nhớ chạy xong". Cả bảy file kết thúc bằng `19/19 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Khởi tạo `best = 0`.** Trông vô hại vì "tệ nhất thì hòa", nhưng người tới lượt **không được bỏ lượt**: họ buộc phải lấy ít nhất một viên. Khi mọi lựa chọn đều âm, đáp án đúng là âm. File code chạy bản sai trên `[-2]` và nhận "Tie" thay vì "Bob".
- **Tham lam theo tổng trước mắt.** Lấy đoạn đầu có tổng lớn nhất bỏ qua việc mình để lại gì cho đối thủ. Phản ví dụ đã chạy: `[-3, 4, -2, -3]`, tham lam ra hòa, chơi tối ưu thì Alice thắng.
- **Theo dõi hai số điểm và cờ "lượt của ai".** Đúng, nhưng trạng thái phình gấp đôi và dễ sai dấu. Hiệu điểm gộp hai người vào một hàm duy nhất.
- **Lấy âm vô cùng bằng `MIN` rồi đem đi trừ.** Lời giải ở đây chỉ dùng `MIN` làm giá trị khởi đầu cho `max`, không bao giờ trừ từ nó. Nếu lỡ viết `taken - best` khi `best` còn là `MIN`: Java và Go tràn số âm thầm (mình chạy `5 - Integer.MIN_VALUE` ra −2147483643), còn Rust bản debug panic. Python và JavaScript dùng `-inf` thật nên không tràn.
- **Độ sâu đệ quy khi n = 5 · 10⁴.** Đệ quy có nhớ tràn ngăn xếp trong Node.js (`RangeError`), Python (`RecursionError`) và Java (`StackOverflowError`). Trong Python 3.12, `sys.setrecursionlimit(200000)` đủ để bản đệ quy chạy xong (mình đã thử), nhưng bảng từ cuối lên vẫn là cách an toàn. Go mở rộng ngăn xếp tự động, Rust dùng ngăn xếp 8 MB của luồng chính và chạy xong.
- **PHP với Xdebug.** Bản đệ quy chạy xong khi tắt Xdebug, nhưng với Xdebug bật, script bị dừng ở độ sâu 512 với lỗi "possible infinite loop". Chạy bằng `php -d xdebug.mode=off`.
- **Phạm vi số.** Tổng tuyệt đối tối đa 5 · 10⁴ · 1000 = 5 · 10⁷, vừa trong số nguyên 32 bit, nên `int` và `i32` đủ.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao một hàm `dp[i]` duy nhất đủ cho cả hai người, không cần biết lượt của ai?
> Trò chơi đối xứng: người tới lượt ở vị trí i đứng trước đúng cùng một bài toán, dù đó là Alice hay Bob. Hiệu điểm của đối thủ là hiệu của mình đổi dấu, nên "đối thủ chọn để mình thiệt nhất" chính là dấu trừ trước `dp[i+k]`.

> [!question]- Tính `dp` cho `[3, -1, -1]` và cho biết ai thắng.
> `dp[3] = 0`, `dp[2] = −1`, `dp[1] = max(−1 − (−1), −2 − 0) = 0`, `dp[0] = max(3 − 0, 2 − (−1), 1 − 0) = 3`. Alice thắng: lấy viên 3 rồi để Bob đứng trước hai viên −1, hoặc lấy 3 và −1 rồi để Bob nhận −1; cả hai đều hơn 3 điểm.

> [!question]- Bản lập bảng khởi tạo `best = 0` trả gì cho `[-1, -2, -3]`, và vì sao lần này nó vẫn đúng?
> Bản đúng cho `dp[0] = 0` (hòa). Bản sai: `dp[2] = max(0, −3) = 0`, `dp[1] = max(0, −2 − 0, −5) = 0`, `dp[0] = max(0, …) = 0`, cũng hòa. Đúng nhờ may: đáp án thật tình cờ cũng bằng 0, nên giá trị 0 lấy từ lúc khởi tạo trùng với nó. Ở ca `[-2]`, đáp án thật là −2, nên bản sai lộ ra.

> [!question]- Vì sao bốn ô là đủ, mà ba ô thì không?
> Lúc tính `dp[i]` cần đọc `dp[i+1]`, `dp[i+2]`, `dp[i+3]` và ghi `dp[i]`: bốn giá trị cùng sống. Với ba ô, ô `i % 3` trùng với ô của `dp[i+3]`, vốn vẫn đang cần đọc.

> [!question]- Nếu đề cho lấy tới 5 viên mỗi lượt thì sửa gì?
> Vòng k chạy tới 5, và giữ 6 ô (`i % 6`). Thời gian thành O(5n), vẫn tuyến tính.

## Tham khảo

- LeetCode: [1406. Stone Game III](https://leetcode.com/problems/stone-game-iii/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (danh sách và nhóm bài)
- Tài liệu Python, [`sys.setrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.setrecursionlimit): giới hạn độ sâu đệ quy
- Đặc tả Java (JLS 21), [§15.18.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2): phép cộng trừ số nguyên tràn thì quấn vòng, không báo lỗi
- Tham chiếu Rust, [Overflow](https://doc.rust-lang.org/reference/expressions/operator-expr.html#overflow): tràn số nguyên panic ở bản debug
