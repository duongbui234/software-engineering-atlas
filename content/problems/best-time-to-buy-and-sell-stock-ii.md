---
title: "Best Time to Buy and Sell Stock II"
description: "Mua bán bao nhiêu lần cũng được, giữ tối đa một cổ phiếu: máy trạng thái hai nhãn cho đáp án, và tổng mọi bước tăng giữa hai ngày liền nhau cũng vậy."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, greedy]
type: problem
level: intermediate
draft: false
lc: 122
sources:
  - https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/
  - https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/Algorithms-JeffE.pdf
---

> [!tldr] Đọc nhanh
> - Mỗi ngày mình ở một trong hai trạng thái: **đang giữ** một cổ phiếu hoặc **tay không**. [[concepts/state-machine-dp|Máy trạng thái]] giữ lời tốt nhất cho mỗi trạng thái, cập nhật trong O(1) mỗi ngày, tổng O(n) thời gian và O(1) bộ nhớ.
> - Không có giới hạn số lần giao dịch, nên lời lớn nhất bằng **tổng mọi bước tăng** `max(0, p[i] − p[i−1])`. Đó là lời giải [[concepts/greedy-choice|tham lam]] một dòng.
> - Lý do: một lần mua ở ngày a, bán ở ngày b lời đúng bằng tổng các bước thay đổi từ a tới b, và tổng đó không vượt quá tổng các bước tăng trong khoảng. Các lần giao dịch không chồng nhau, nên cộng lại vẫn không vượt quá tổng mọi bước tăng.
> - Vét cạn mọi lựa chọn mua, bán, bỏ qua tốn 2ⁿ⁺¹ − 1 lời gọi: 33 554 431 lời gọi chỉ với 24 ngày.

> [!info] Bối cảnh
> Bài LeetCode 122 (Medium) thuộc [[posts/2026-11-27-neetcode-state-machine-dp|ga DP-06: DP có trạng thái]] trên **tuyến NeetCode: Quy hoạch động**. Bài neo của ga, [[problems/best-time-to-buy-and-sell-stock-with-cooldown|Best Time to Buy and Sell Stock with Cooldown]], có ba nhãn vì phải nghỉ một ngày sau khi bán. Bài này bỏ ngày nghỉ, nên chỉ còn hai nhãn, và lộ ra một lời giải tham lam. [[problems/best-time-to-buy-and-sell-stock|Bài gốc]] chỉ cho mua bán một lần. Bạn chỉ cần biết mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Giao dịch** là một lần mua rồi bán sau đó. Đề cho phép bán rồi mua lại ngay trong cùng một ngày.
> - [[concepts/state-machine-dp|State Machine DP]]: thêm vào chỉ số ngày một nhãn nhỏ (giữ hay không giữ) và viết luật chuyển giữa các nhãn.
> - [[concepts/rolling-state|Trạng thái cuộn]]: chỉ giữ các con số của ngày hôm trước, vì ngày sau không đọc xa hơn.
> - [[concepts/greedy-choice|Tham lam]]: mỗi bước chọn cái tốt nhất trước mắt, chỉ đúng khi có lập luận chứng minh.
> - **Bước tăng** giữa ngày i − 1 và ngày i là `p[i] − p[i−1]` khi số này dương.

## Hình dung trước: được trả công cho mỗi mét leo dốc

Giá cổ phiếu theo ngày giống một con đường núi lên xuống. Mình mang một ba lô hàng và được trả công cho mỗi mét leo lên khi đang đeo ba lô, mất tiền cho mỗi mét xuống dốc nếu vẫn đeo. Mình được đặt ba lô xuống hoặc nhấc lên bất cứ lúc nào, miễn mỗi lúc chỉ mang một ba lô. Người khôn đeo ba lô trên mọi đoạn lên dốc và đặt xuống trước mọi đoạn xuống dốc. Công nhận được là tổng mọi đoạn lên.

| Đời thường | Khái niệm |
|---|---|
| Con đường núi lên xuống theo ngày | dãy `prices` |
| Đang đeo ba lô | trạng thái `hold` |
| Đã đặt ba lô xuống | trạng thái `cash` |
| Nhấc ba lô lên, đặt ba lô xuống | mua (`−giá`), bán (`+giá`) |
| Chỉ mang một ba lô mỗi lúc | giữ tối đa một cổ phiếu |
| Công cho mỗi mét leo lên | lời = tổng các bước tăng |

```mermaid
flowchart TB
  C["tay không (cash)<br/>hoặc đứng yên"]
  H["đang giữ (hold)<br/>hoặc đứng yên"]
  C -- "mua: trừ giá hôm nay" --> H
  H -- "bán: cộng giá hôm nay" --> C
```

## Vấn đề: nhiều lần mua bán, mỗi lúc một cổ phiếu

Cho mảng `prices` dài 1 đến 3 · 10⁴, với `prices[i]` từ 0 đến 10⁴ là giá của ngày i. Mỗi ngày được mua hoặc bán, nhưng lúc nào cũng chỉ giữ tối đa một cổ phiếu; được bán rồi mua lại trong cùng ngày. Trả về lời lớn nhất. Đề gốc: [LeetCode 122](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/).

Ví dụ của mình: `[3, 8, 2, 6, 7, 1]` cho 10: mua 3 bán 8 (lời 5), mua 2 bán 7 (lời 5). Dãy giảm dần `[9, 7, 4, 1]` cho 0, vì không mua là tốt nhất.

Mình từng nghĩ phải tìm các cặp "đáy, đỉnh" rồi chọn cặp nào. Hóa ra không cần chọn: không có giới hạn số lần giao dịch, nên mọi đoạn lên đều đáng lấy, và mọi đoạn xuống đều nên tránh.

## Cơ chế

### Cách 1: vét cạn mọi lựa chọn

Hàm `go(day, holding)` trả về lời lớn nhất từ ngày `day` trở đi. Mỗi ngày có hai nhánh: bỏ qua, hoặc làm (đang giữ thì bán, tay không thì mua). Cây gọi có 2ⁿ⁺¹ − 1 nút với n ngày. Cách này chỉ dùng làm thước đo đúng cho mảng ngắn.

### Cách 2: máy trạng thái hai nhãn

Cuối mỗi ngày chỉ cần hai con số:

- `hold`: lời lớn nhất nếu cuối ngày đang giữ một cổ phiếu;
- `cash`: lời lớn nhất nếu cuối ngày tay không.

Luật chuyển cho giá `p` của hôm nay, dùng giá trị của hôm qua:

- `hold = max(hold, cash − p)`: giữ tiếp, hoặc hôm nay mua;
- `cash = max(cash, hold + p)`: tiếp tục tay không, hoặc hôm nay bán.

Khởi tạo `hold = −prices[0]` (mua ngay ngày đầu) và `cash = 0`. Đáp án là `cash` cuối cùng, vì giữ cổ phiếu tới hết thì không thu về được gì. Hai con số mỗi ngày cho O(n) thời gian, O(1) bộ nhớ.

So với bài có ngày nghỉ: ở đó trạng thái "vừa bán" không được nối thẳng sang "đang giữ". Ở đây không có ràng buộc đó, nên "vừa bán" và "tay không" gộp thành một nhãn `cash`.

### Cách 3: tham lam, cộng mọi bước tăng

```mermaid
flowchart TB
  A["3 → 8: +5, lấy"]
  B["8 → 2: −6, bỏ"]
  C["2 → 6: +4, lấy"]
  D["6 → 7: +1, lấy"]
  E["7 → 1: −6, bỏ"]
  F["tổng: 5 + 4 + 1 = 10"]
  A --> B --> C --> D --> E --> F
```

Vì sao tổng các bước tăng là lời lớn nhất? Hai nửa:

1. **Không thể hơn.** Một giao dịch mua ngày a bán ngày b lời `p[b] − p[a]`, bằng tổng các bước `p[i] − p[i−1]` với i từ a + 1 tới b. Tổng đó không vượt quá tổng các bước dương trong cùng khoảng. Vì chỉ giữ một cổ phiếu mỗi lúc, các khoảng (a, b] của những giao dịch khác nhau không chồng lên nhau. Cộng lại, tổng lời không vượt quá tổng mọi bước dương của cả dãy.
2. **Đạt được.** Với mỗi ngày i có `p[i] > p[i−1]`, mua ngày i − 1 và bán ngày i. Các giao dịch này không chồng nhau (nếu hai ngày tăng liền nhau thì bán rồi mua lại cùng ngày, hoặc gộp thành một giao dịch từ đáy tới đỉnh). Tổng lời đúng bằng tổng các bước dương.

Hai nửa gặp nhau, nên tham lam đúng. Lập luận này chỉ đứng được vì số giao dịch không bị giới hạn: khi đề cho tối đa k giao dịch, có thể phải bỏ bớt bước tăng nhỏ, và mình quay lại máy trạng thái với thêm chỉ số k.

### Đo

```text
vét cạn n=16: 131071 lời gọi, 1.7 ms
vét cạn n=20: 2097151 lời gọi, 10.7 ms
vét cạn n=24: 33554431 lời gọi, 175.0 ms
máy trạng thái n=30000: 0.202 ms mỗi lần
tham lam n=30000: 0.069 ms mỗi lần
```

Đó là `node solution.ts --do` trên Node 24, giá ngẫu nhiên từ 0 đến 10⁴. Số lời gọi của vét cạn đúng bằng 2ⁿ⁺¹ − 1, nên 30 000 ngày là không thể. Máy trạng thái và tham lam đều O(n); tham lam nhanh hơn chừng ba lần trong lần đo này vì chỉ làm một phép trừ và một phép so mỗi ngày.

## Ví dụ chạy được

[TypeScript](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.ts) · [Python](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.py) · [Go](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.go) · [Java](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.java) · [JavaScript](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.js) · [PHP](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.php) · [Rust](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.rs)

Mỗi file chạy cả ba cách trên sáu ca tự viết (ví dụ ở trên, dãy giảm, dãy tăng, một ngày, toàn 0, dãy lên xuống nhỏ), một ca gộp 300 mảng ngẫu nhiên dài tới 12 nơi ba cách phải trùng nhau, và một ca 30 000 ngày xen kẽ 0 và 10 000 với đáp án 150 000 000 (vét cạn không chạy ca này). Bản TypeScript có thêm tham số `stats` để đếm lời gọi khi đo.

```ts
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
function maxProfitBrute(prices: number[], stats = { calls: 0 }): number {
  const go = (day: number, holding: boolean): number => {
    stats.calls++
    if (day === prices.length) return 0
    const skip = go(day + 1, holding)
    const act = holding ? prices[day] + go(day + 1, false) : -prices[day] + go(day + 1, true)
    return Math.max(skip, act)
  }
  return go(0, false)
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
function maxProfitStates(prices: number[]): number {
  let hold = -prices[0] // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
  let cash = 0 // lời tốt nhất nếu cuối ngày tay không
  for (const price of prices) {
    const prevHold = hold
    hold = Math.max(hold, cash - price)
    cash = Math.max(cash, prevHold + price)
  }
  return cash
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
function maxProfitGreedy(prices: number[]): number {
  let profit = 0
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1]
  }
  return profit
}
```

```python
# Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
def max_profit_brute(prices: list[int]) -> int:
    def go(day: int, holding: bool) -> int:
        if day == len(prices):
            return 0
        skip = go(day + 1, holding)
        act = prices[day] + go(day + 1, False) if holding else -prices[day] + go(day + 1, True)
        return max(skip, act)

    return go(0, False)


# Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
def max_profit_states(prices: list[int]) -> int:
    hold = -prices[0]  # lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
    cash = 0  # lời tốt nhất nếu cuối ngày tay không
    for price in prices:
        hold, cash = max(hold, cash - price), max(cash, hold + price)
    return cash


# Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
def max_profit_greedy(prices: list[int]) -> int:
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))
```

```go
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
func maxProfitBrute(prices []int) int {
	var goFrom func(day int, holding bool) int
	goFrom = func(day int, holding bool) int {
		if day == len(prices) {
			return 0
		}
		skip := goFrom(day+1, holding)
		var act int
		if holding {
			act = prices[day] + goFrom(day+1, false)
		} else {
			act = -prices[day] + goFrom(day+1, true)
		}
		return max(skip, act)
	}
	return goFrom(0, false)
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
func maxProfitStates(prices []int) int {
	hold := -prices[0] // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
	cash := 0          // lời tốt nhất nếu cuối ngày tay không
	for _, price := range prices {
		hold, cash = max(hold, cash-price), max(cash, hold+price)
	}
	return cash
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
func maxProfitGreedy(prices []int) int {
	profit := 0
	for i := 1; i < len(prices); i++ {
		if prices[i] > prices[i-1] {
			profit += prices[i] - prices[i-1]
		}
	}
	return profit
}
```

```java
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
static int maxProfitBrute(int[] prices) {
    return go(prices, 0, false);
}

static int go(int[] prices, int day, boolean holding) {
    if (day == prices.length) return 0;
    int skip = go(prices, day + 1, holding);
    int act = holding ? prices[day] + go(prices, day + 1, false)
                      : -prices[day] + go(prices, day + 1, true);
    return Math.max(skip, act);
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
static int maxProfitStates(int[] prices) {
    int hold = -prices[0]; // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
    int cash = 0;          // lời tốt nhất nếu cuối ngày tay không
    for (int price : prices) {
        int prevHold = hold;
        hold = Math.max(hold, cash - price);
        cash = Math.max(cash, prevHold + price);
    }
    return cash;
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
static int maxProfitGreedy(int[] prices) {
    int profit = 0;
    for (int i = 1; i < prices.length; i++) {
        if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
    }
    return profit;
}
```

```javascript
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
function maxProfitBrute(prices) {
  const go = (day, holding) => {
    if (day === prices.length) return 0
    const skip = go(day + 1, holding)
    const act = holding ? prices[day] + go(day + 1, false) : -prices[day] + go(day + 1, true)
    return Math.max(skip, act)
  }
  return go(0, false)
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
function maxProfitStates(prices) {
  let hold = -prices[0] // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
  let cash = 0 // lời tốt nhất nếu cuối ngày tay không
  for (const price of prices) {
    const prevHold = hold
    hold = Math.max(hold, cash - price)
    cash = Math.max(cash, prevHold + price)
  }
  return cash
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
function maxProfitGreedy(prices) {
  let profit = 0
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1]
  }
  return profit
}
```

```php
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
function maxProfitBrute(array $prices): int
{
    $go = function (int $day, bool $holding) use (&$go, $prices): int {
        if ($day === count($prices)) return 0;
        $skip = $go($day + 1, $holding);
        $act = $holding ? $prices[$day] + $go($day + 1, false) : -$prices[$day] + $go($day + 1, true);
        return max($skip, $act);
    };
    return $go(0, false);
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
function maxProfitStates(array $prices): int
{
    $hold = -$prices[0]; // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
    $cash = 0;           // lời tốt nhất nếu cuối ngày tay không
    foreach ($prices as $price) {
        [$hold, $cash] = [max($hold, $cash - $price), max($cash, $hold + $price)];
    }
    return $cash;
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
function maxProfitGreedy(array $prices): int
{
    $profit = 0;
    for ($i = 1; $i < count($prices); $i++) {
        if ($prices[$i] > $prices[$i - 1]) $profit += $prices[$i] - $prices[$i - 1];
    }
    return $profit;
}
```

```rust
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
fn max_profit_brute(prices: &[i32]) -> i32 {
    fn go(prices: &[i32], day: usize, holding: bool) -> i32 {
        if day == prices.len() {
            return 0;
        }
        let skip = go(prices, day + 1, holding);
        let act = if holding {
            prices[day] + go(prices, day + 1, false)
        } else {
            -prices[day] + go(prices, day + 1, true)
        };
        skip.max(act)
    }
    go(prices, 0, false)
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
fn max_profit_states(prices: &[i32]) -> i32 {
    let mut hold = -prices[0]; // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
    let mut cash = 0; // lời tốt nhất nếu cuối ngày tay không
    for &price in prices {
        (hold, cash) = (hold.max(cash - price), cash.max(hold + price));
    }
    cash
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
fn max_profit_greedy(prices: &[i32]) -> i32 {
    prices.windows(2).map(|w| (w[1] - w[0]).max(0)).sum()
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **"Phải tìm các cặp đáy và đỉnh rồi chọn."** Không có giới hạn số giao dịch, nên không cần chọn: mọi đoạn lên đều được lấy. Cách đáy–đỉnh chỉ là cách gộp các bước tăng liền nhau thành một giao dịch, cho cùng con số.
- **"Mua bán mỗi ngày là gian lận đề bài."** Đề cho phép bán rồi mua lại trong cùng ngày, và giữ tối đa một cổ phiếu vẫn đúng. Tổng các bước tăng chỉ là con số; cách thực hiện có thể là các giao dịch đáy–đỉnh.
- **Dùng tham lam cho các biến thể.** Khi có phí giao dịch, ngày nghỉ hay giới hạn k lần, cộng mọi bước tăng sẽ sai. Máy trạng thái mở rộng được cho các biến thể đó.
- **Thứ tự cập nhật hai biến.** Ở bài này, đọc nhầm giá trị mới không làm sai đáp án, vì mua rồi bán trong cùng ngày lời 0. Ở bài có ngày nghỉ, đọc nhầm giá trị mới sẽ cho phép mua ngay sau khi bán. Python, Go, PHP và Rust gán hai biến cùng lúc (`hold, cash = …`); TypeScript, JavaScript và Java cần một biến tạm.
- **Khởi tạo `hold = 0`.** Như vậy là giả vờ đang giữ một cổ phiếu miễn phí. Dùng `−prices[0]` hoặc âm vô cùng.
- **Tràn số.** Lời lớn nhất là (3 · 10⁴ / 2) · 10⁴ = 1,5 · 10⁸, vừa trong số nguyên 32 bit. Trong Rust, `i32` đủ; phép cộng tràn sẽ panic ở bản debug chứ không âm thầm sai.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao một giao dịch dài không bao giờ lời hơn tổng các bước tăng bên trong nó?
> Lời của giao dịch mua ngày a bán ngày b bằng tổng mọi bước thay đổi từ a tới b, cả tăng lẫn giảm. Bỏ các bước giảm (âm) đi thì tổng chỉ có thể lớn hơn hoặc bằng.

> [!question]- Nếu đề chỉ cho tối đa hai giao dịch, tham lam còn đúng không?
> Không. Với `[1, 5, 3, 9, 7, 8]`, tổng các bước tăng là 4 + 6 + 1 = 11, cần ba giao dịch. Hai giao dịch tốt nhất là mua 1 bán 5 và mua 3 bán 9, được 4 + 6 = 10. Phải dùng máy trạng thái có thêm số giao dịch còn lại.

> [!question]- Máy trạng thái của bài này khác bài có ngày nghỉ ở đâu?
> Bài có ngày nghỉ cần ba nhãn, vì "vừa bán" không được chuyển thẳng sang "đang giữ". Bỏ ràng buộc đó thì "vừa bán" và "tay không" gộp thành một nhãn `cash`.

## Tham khảo

- [Best Time to Buy and Sell Stock II (LeetCode 122)](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/)
- [Best Time to Buy and Sell Stock with Cooldown (LeetCode 309)](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/)
- [Jeff Erickson, *Algorithms*, chương 4 (thuật toán tham lam)](https://jeffe.cs.illinois.edu/teaching/algorithms/book/Algorithms-JeffE.pdf)
