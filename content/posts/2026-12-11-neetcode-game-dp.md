---
title: "DP trò chơi: Stone Game, Stone Game II và Stone Game III"
description: "Ga 8 của tuyến NeetCode Quy hoạch động: hai người chơi tối ưu lần lượt bốc đá, và mình chỉ cần lưu một con số cho mỗi trạng thái, là hiệu điểm của người đang đi so với đối thủ."
date: 2026-12-11T20:00:00+07:00
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: learn
level: advanced
series: neetcode-dp
part: 8
draft: false
sources:
  - https://leetcode.com/problems/stone-game-iii/
  - https://leetcode.com/problems/stone-game-ii/
  - https://leetcode.com/problems/stone-game/
  - https://en.wikipedia.org/wiki/Minimax
  - https://en.wikipedia.org/wiki/Negamax
  - https://en.wikipedia.org/wiki/Zero-sum_game
---

> [!tldr] Đọc nhanh
> - Pattern: trò chơi hai người, cả hai **chơi tối ưu**, lần lượt lấy đá. Thay vì lưu điểm của từng người, mình lưu [[concepts/score-difference|hiệu điểm]]: người đang đi hơn đối thủ bao nhiêu trên phần còn lại. Một trạng thái, một con số.
> - Công thức chung: hiệu điểm = phần mình lấy **trừ** hiệu điểm của đối thủ trên phần còn lại, vì sang lượt sau hai người đổi vai. Đây chính là [[concepts/minimax|minimax]] viết gọn.
> - Bài neo Stone Game III: mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy. `diff[i] = max(lấy k đống − diff[i + k])`, điền từ cuối dãy về, O(n). Dấu của `diff[0]` cho người thắng.
> - Stone Game II: số đống được lấy tùy vào M, nên trạng thái là (i, M). Điểm của người đang đi là [[concepts/suffix-sum|tổng hậu tố]] trừ phần đối thủ lấy được.
> - Stone Game: lấy ở hai đầu, số đống chẵn, tổng lẻ. Bảng khoảng giải được, nhưng [[concepts/parity-strategy|chiến lược chẵn lẻ]] cho thấy người đi trước luôn thắng, nên đáp án là `true`.

> [!info] Bối cảnh
> Ga 8, ga cuối của [[series/neetcode-dp|tuyến NeetCode: Quy hoạch động]]. Ở [[posts/2026-11-27-neetcode-interval-dp|ga 7]], mình đặt trạng thái là một đoạn con; ở [[posts/2026-11-27-neetcode-state-machine-dp|ga 6]], mình để đệ quy có nhớ tự tìm thứ tự tính. Ga này thêm một người thứ hai cũng chơi giỏi như mình. Bạn cần biết đệ quy và [[concepts/memoization|ghi nhớ kết quả]]; còn lại có trong từ điển ngay dưới.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Chơi tối ưu**: mỗi người, ở mỗi lượt, chọn nước đi tốt nhất cho chính mình, biết rằng đối thủ cũng làm vậy.
> - **Người đi trước**: Alice trong cả ba bài. Bob đi lượt thứ hai.
> - **Trạng thái**: những gì cần biết để chơi tiếp từ một thời điểm: còn lại những đống nào, và với Stone Game II là giá trị M.
> - **Trò chơi tổng không đổi**: tổng điểm của hai người luôn bằng tổng số đá, nên một người được thêm bao nhiêu thì người kia mất bấy nhiêu. Vì thế "tối đa điểm mình" và "tối đa hiệu điểm" là một.
> - **Tổng hậu tố**: tổng các phần tử từ vị trí i tới cuối mảng. Xem [[concepts/suffix-sum|Suffix Sum]] và [[concepts/prefix-sum|Prefix Sum]].
> - **Đổi vai**: sau khi mình đi, đối thủ đứng đúng ở chỗ mình vừa đứng: cũng là "người đang đi" trên phần còn lại.

## Hình dung trước: dãy phong bì trên bàn

Trên bàn có một dãy phong bì, mỗi phong bì ghi một số tiền; vài phong bì là phiếu phạt, ghi số âm. Hai người lần lượt bốc 1, 2 hoặc 3 phong bì ở đầu dãy. Ai cũng khôn: trước khi bốc, mình nghĩ "nếu mình lấy chừng này thì bạn sẽ đáp lại tốt nhất ra sao". Thay vì nhớ mỗi người cầm bao nhiêu tiền, mình chỉ nhớ một câu: **mình đang hơn bạn bao nhiêu**. Khi tới lượt bạn, bạn cũng chỉ hỏi "mình hơn bạn bao nhiêu", nên con số của bạn chính là con số của mình với dấu ngược lại. Để không phải nghĩ trước vô tận, mình tính ngược từ cuối dãy: dãy còn một phong bì thì dễ, rồi còn hai, còn ba…

| Đời thường | Khái niệm |
|---|---|
| Dãy phong bì, có phiếu phạt số âm | mảng `values` |
| Bốc 1, 2 hoặc 3 phong bì ở đầu dãy | một nước đi, k ∈ {1, 2, 3} |
| "Mình hơn bạn bao nhiêu" thay vì "mình có bao nhiêu" | [[concepts/score-difference\|hiệu điểm]] |
| Tới lượt bạn, con số của bạn là con số của mình với dấu ngược lại | đổi vai: trừ `diff[i + k]` |
| Cả hai đều đoán trước nước đáp tốt nhất của người kia | [[concepts/minimax\|minimax]] |
| Tính ngược từ khi dãy còn một phong bì | điền bảng từ cuối dãy về đầu |
| Biết tổng tiền còn trên bàn thì biết phần của mình từ phần của bạn | [[concepts/suffix-sum\|tổng hậu tố]] |
| Lấy ở hai đầu một dãy chẵn: người đi trước giữ được toàn bộ ô chẵn hoặc toàn bộ ô lẻ | [[concepts/parity-strategy\|chiến lược chẵn lẻ]] |

```mermaid
flowchart TB
  A["dãy còn lại<br/>từ đống i"] --> B["thử lấy k đống<br/>k = 1, 2, 3"]
  B --> C["phần mình lấy:<br/>tổng k đống"]
  C --> D["đổi vai: đối thủ<br/>đạt diff[i + k]"]
  D --> E["giá trị của nước này:<br/>lấy − diff[i + k]"]
  E --> F["diff[i] = giá trị<br/>lớn nhất trong các k"]
```

Phép so sánh dừng ở chỗ con người không tính hết được: trên bàn thật, mình đoán; trong bài này, máy thử mọi nước, và nhờ bảng `diff` mỗi trạng thái chỉ thử một lần.

## Vấn đề: đối thủ cũng thông minh

Stone Game III cho một dãy từ 1 tới 5 · 10⁴ đống, mỗi đống có giá trị từ −1000 tới 1000. Alice đi trước; mỗi lượt, người chơi lấy 1, 2 hoặc 3 đống đầu dãy còn lại và cộng giá trị của chúng vào điểm của mình. Cả hai chơi tối ưu. Cần trả `"Alice"`, `"Bob"` hoặc `"Tie"`.

Mình từng nghĩ cứ tham lam là được: mỗi lượt lấy số đống cho tổng lớn nhất ngay. Với dãy `[4, -2, 7, 1]`, tham lam lấy cả ba đống đầu (tổng 9, lớn nhất trong ba lựa chọn 4, 2, 9) và tình cờ ra đúng. Nhưng với `[1, 2, 3, 7]`, tham lam lấy ba đống đầu được 6 và để lại 7 cho Bob; lấy ít hơn thì Bob vẫn có cách lấy 7 cùng phần còn lại. Hóa ra không cách nào của Alice thắng được, và chỉ thấy điều đó khi tính luôn nước đáp của Bob. Ý chính của ga: **giá trị một nước đi phụ thuộc vào nước đáp tốt nhất của đối thủ**, và nước đáp đó lại phụ thuộc vào nước đáp của mình…

## Cơ chế

### Bài neo Stone Game III: hiệu điểm trên một hậu tố

Gọi `diff[i]` là hiệu điểm tốt nhất mà người đang đi đạt được khi dãy chỉ còn từ đống i tới hết. Không quan trọng người đang đi là Alice hay Bob: cả hai chơi cùng luật và cùng tối ưu, nên trạng thái chỉ là i.

| Bước | Làm gì |
|---|---|
| 1 | `diff[n] = 0`: hết đá, không ai hơn ai |
| 2 | với i từ n − 1 về 0: thử k = 1, 2, 3 (miễn i + k ≤ n) |
| 3 | lấy k đống được `taken`; đối thủ thành người đang đi trên phần từ i + k, đạt `diff[i + k]` |
| 4 | hiệu của mình với nước này là `taken − diff[i + k]`; `diff[i]` là giá trị lớn nhất |
| 5 | `diff[0] > 0`: Alice thắng; `< 0`: Bob thắng; `= 0`: hòa |

Vì sao trừ? Sau nước của mình, đối thủ hơn mình `diff[i + k]` trên phần còn lại. Cộng thêm `taken` mình vừa lấy, mình hơn đối thủ `taken − diff[i + k]` trên toàn bộ phần từ i. Mỗi ô đọc tối đa ba ô phía sau, nên tổng O(n) thời gian; chỉ cần ba ô cuối là đủ, nên bộ nhớ có thể giảm còn O(1).

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-game-dp/score-difference.html" title="Điền bảng hiệu điểm từ cuối dãy cho bốn đống 4, −2, 7, 1" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Bốn đống 4, −2, 7, 1: điền diff từ cuối về đầu, mỗi ô là phần lấy trừ ô của đối thủ, và diff[0] = 8 nói Alice thắng 9 điểm so với 1.</span><a href="../diagrams/neetcode-game-dp/score-difference.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Hiệu điểm chính là minimax

Cách cổ điển để giải trò chơi hai người là [[concepts/minimax|minimax]]: ở lượt Alice lấy giá trị lớn nhất, ở lượt Bob lấy giá trị nhỏ nhất, tính theo điểm của Alice. Trò chơi ở đây có tổng không đổi: mọi viên đá thuộc về đúng một người. Vì thế "Bob tối thiểu điểm của Alice" và "Bob tối đa điểm của Bob" là cùng một việc, và nếu luôn tính theo người đang đi thì max và min gộp làm một: `max(taken − diff[i + k])`. Lối viết này hay được gọi là negamax.

File code kiểm điều đó bằng một bản minimax đầy đủ, không nhớ gì, tính riêng điểm của từng người: trên 800 dãy ngẫu nhiên, kết quả khớp với `diff`. Bản đầy đủ đó chỉ chạy nổi với dãy ngắn, vì nó đi lại cùng một trạng thái rất nhiều lần:

| Cách tính Stone Game III trên 24 đống | Số lời gọi hàm |
|---|---|
| đệ quy trơn, không nhớ | 3 045 153 |
| đệ quy có nhớ theo i | 70 |

Số trạng thái chỉ là 25 (i từ 0 tới 24); 70 lời gọi gồm cả những lần đọc lại ô đã nhớ. Đệ quy trơn tăng theo cấp số nhân vì mỗi lời gọi sinh tới ba lời gọi con.

### Stone Game II: trạng thái (i, M) và tổng hậu tố

Ở Stone Game II, từ 1 tới 100 đống, mỗi đống từ 1 tới 10⁴ viên; người đang đi lấy X đống đầu với 1 ≤ X ≤ 2M, rồi M thành max(M, X), M bắt đầu bằng 1. Cần trả số đá nhiều nhất Alice lấy được.

Số nước được đi phụ thuộc vào M, nên trạng thái phải là cặp (i, M). Bài hỏi điểm chứ không hỏi hiệu, và ở đây [[concepts/suffix-sum|tổng hậu tố]] giúp: phần còn lại có `suffix[i]` viên, nên điểm của người đang đi bằng `suffix[i]` trừ điểm tốt nhất của đối thủ trên phần còn lại.

```text
best(i, M) = suffix[i]                                   nếu i + 2M ≥ n (lấy hết)
best(i, M) = max over X = 1..2M của suffix[i] − best(i + X, max(M, X))
```

Có O(n²) trạng thái (M không vượt quá n), mỗi trạng thái thử tối đa 2M nước, nên tổng O(n³), dư sức với n ≤ 100. Đây là cùng ý "lấy trừ phần của đối thủ", chỉ khác ở chỗ đơn vị là điểm thay vì hiệu.

### Stone Game: bảng khoảng, rồi một lý lẽ chẵn lẻ

Ở Stone Game, có từ 2 tới 500 đống (số chẵn), mỗi đống từ 1 tới 500 viên, tổng số viên là lẻ; mỗi lượt lấy một đống ở **đầu hoặc cuối** dãy. Phần còn lại luôn là một đoạn liền, nên trạng thái là đoạn (l, r), đúng kiểu [[concepts/interval-dp|DP khoảng]] của ga 7:

```text
d[l][r] = max(piles[l] − d[l + 1][r], piles[r] − d[l][r − 1])
```

O(n²) thời gian và bộ nhớ. Nhưng bài này có đáp án luôn là `true`, và lý do là [[concepts/parity-strategy|chiến lược chẵn lẻ]]. Tô các đống xen kẽ hai màu theo chỉ số chẵn và lẻ. Khi số đống còn lại là chẵn, hai đầu dãy luôn khác màu, nên người đi trước được chọn màu. Sau khi lấy, số đống còn lại là lẻ và hai đầu cùng một màu, là màu người đi trước không chọn, nên người kia buộc phải lấy màu đó. Vậy Alice lấy được toàn bộ một màu, chọn màu nào cũng được. Tổng lẻ nên hai màu không bằng nhau, và Alice chọn màu nặng hơn. Lý lẽ này chỉ chứng minh Alice thắng; muốn biết thắng cách bao nhiêu điểm thì vẫn cần bảng khoảng.

### Khuôn chung

```text
1. Trạng thái = những gì cần để chơi tiếp
   (i; (i, M); đoạn (l, r)), không cần biết đang là lượt ai.
2. Giá trị trạng thái = hiệu điểm (hoặc điểm)
   tốt nhất của người đang đi.
3. Thử mọi nước: phần lấy được TRỪ giá trị của
   trạng thái mới, vì đối thủ thành người đang đi.
4. Tính các trạng thái "ít đá hơn" trước:
   từ cuối dãy về, hoặc đệ quy có nhớ.
```

### Ba bài, ba kiểu trạng thái

| Bài | Điểm khác |
|---|---|
| [[problems/stone-game-iii\|Stone Game III]] | Bài neo. Trạng thái là i, nước đi là lấy 1–3 đống đầu, giá trị âm có thể xuất hiện. `diff[i] = max(taken − diff[i + k])`, O(n); dấu của `diff[0]` cho người thắng hoặc hòa. |
| [[problems/stone-game-ii\|Stone Game II]] | Số nước đi phụ thuộc M, nên trạng thái là (i, M). Hỏi điểm của Alice, nên dùng tổng hậu tố: `suffix[i] − best(i + X, max(M, X))`. O(n³). |
| [[problems/stone-game\|Stone Game]] | Lấy ở hai đầu nên trạng thái là đoạn (l, r), giải bằng DP khoảng O(n²). Số đống chẵn và tổng lẻ nên chiến lược chẵn lẻ cho đáp án luôn là `true`. |

## Ví dụ chạy được

Mỗi file giải cả ba bài, rồi tự chạy 23 ca. Mười ca viết tay gồm dãy Alice thắng, Bob thắng, hòa, dãy chỉ một đống âm, và các dãy nhỏ cho Stone Game và Stone Game II. Mười hai ca chạy 200 dãy ngẫu nhiên mỗi ca và so với **minimax đầy đủ** (không nhớ, tính riêng điểm từng người) làm đáp án mẫu; với Stone Game, file còn kiểm rằng mọi dãy chẵn đống có tổng lẻ đều cho người đi trước hiệu dương. Ca cuối so đệ quy trơn với đệ quy có nhớ và in số lời gọi ở trên. Bộ sinh số ngẫu nhiên là cùng một công thức Park–Miller ở cả bảy ngôn ngữ.

Tải [TypeScript](../code/neetcode-game-dp/station.ts), [Python](../code/neetcode-game-dp/station.py), [Go](../code/neetcode-game-dp/station.go), [Java](../code/neetcode-game-dp/station.java), [JavaScript](../code/neetcode-game-dp/station.js), [PHP](../code/neetcode-game-dp/station.php) hoặc [Rust](../code/neetcode-game-dp/station.rs). Các tab chỉ hiện bài neo.

```ts
// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
function stoneGameIII(values: number[]): string {
  const n = values.length;
  const diff = new Array<number>(n + 1).fill(0); // diff[n] = 0: hết đá, hòa
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 1; k <= 3 && i + k <= n; k++) {
      taken += values[i + k - 1];
      // mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
      best = Math.max(best, taken - diff[i + k]);
    }
    diff[i] = best;
  }
  if (diff[0] > 0) return "Alice";
  if (diff[0] < 0) return "Bob";
  return "Tie";
}
```

```python
# 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
# diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
def stone_game_iii(values: list[int]) -> str:
    n = len(values)
    diff = [0] * (n + 1)  # diff[n] = 0: hết đá, hòa
    for i in range(n - 1, -1, -1):
        best = float("-inf")
        taken = 0
        for k in range(1, 4):
            if i + k > n:
                break
            taken += values[i + k - 1]
            # mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
            best = max(best, taken - diff[i + k])
        diff[i] = best
    if diff[0] > 0:
        return "Alice"
    if diff[0] < 0:
        return "Bob"
    return "Tie"
```

```go
// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
func stoneGameIII(values []int) string {
	n := len(values)
	diff := make([]int, n+1) // diff[n] = 0: hết đá, hòa
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 1; k <= 3 && i+k <= n; k++ {
			taken += values[i+k-1]
			// mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i+k] trên phần còn lại
			best = max(best, taken-diff[i+k])
		}
		diff[i] = best
	}
	if diff[0] > 0 {
		return "Alice"
	}
	if diff[0] < 0 {
		return "Bob"
	}
	return "Tie"
}
```

```java
// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
static String stoneGameIII(int[] values) {
    int n = values.length;
    int[] diff = new int[n + 1]; // diff[n] = 0: hết đá, hòa
    for (int i = n - 1; i >= 0; i--) {
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 1; k <= 3 && i + k <= n; k++) {
            taken += values[i + k - 1];
            // mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
            best = Math.max(best, taken - diff[i + k]);
        }
        diff[i] = best;
    }
    if (diff[0] > 0) return "Alice";
    if (diff[0] < 0) return "Bob";
    return "Tie";
}
```

```js
// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
function stoneGameIII(values) {
  const n = values.length;
  const diff = new Array(n + 1).fill(0); // diff[n] = 0: hết đá, hòa
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 1; k <= 3 && i + k <= n; k++) {
      taken += values[i + k - 1];
      // mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
      best = Math.max(best, taken - diff[i + k]);
    }
    diff[i] = best;
  }
  if (diff[0] > 0) return "Alice";
  if (diff[0] < 0) return "Bob";
  return "Tie";
}
```

```php
// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
function stoneGameIII(array $values): string
{
    $n = count($values);
    $diff = array_fill(0, $n + 1, 0); // diff[n] = 0: hết đá, hòa
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 1; $k <= 3 && $i + $k <= $n; $k++) {
            $taken += $values[$i + $k - 1];
            // mình lấy $taken, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
            $best = max($best, $taken - $diff[$i + $k]);
        }
        $diff[$i] = $best;
    }
    if ($diff[0] > 0) return "Alice";
    if ($diff[0] < 0) return "Bob";
    return "Tie";
}
```

```rust
// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
fn stone_game_iii(values: &[i32]) -> String {
    let n = values.len();
    let mut diff = vec![0i32; n + 1]; // diff[n] = 0: hết đá, hòa
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 1..=3 {
            if i + k > n {
                break;
            }
            taken += values[i + k - 1];
            // mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
            best = best.max(taken - diff[i + k]);
        }
        diff[i] = best;
    }
    match diff[0] {
        d if d > 0 => "Alice".to_string(),
        d if d < 0 => "Bob".to_string(),
        _ => "Tie".to_string(),
    }
}
```

```text
$ node station.ts
24 đống, Stone Game III: đệ quy trơn 3045153 lời gọi, có nhớ 70 lời gọi
23/23 ca đúng
```

Python, Go, Java, JavaScript, PHP và Rust in đúng hai dòng này.

## Hiểu lầm và bẫy hay gặp

- **"Mỗi lượt cứ lấy nhiều nhất có thể."** Tham lam bỏ qua nước đáp của đối thủ. Với `[1, 2, 3, 7]`, lấy ba đống đầu được 6 nhưng để lại 7; thực ra mọi nước của Alice đều thua, và chỉ tính hết nước đáp mới thấy.
- **Lưu điểm của Alice và Bob trong hai bảng riêng.** Làm được, nhưng phải nhớ đang là lượt ai và đổi max với min mỗi tầng. Hiệu điểm gộp hai bảng làm một và không cần biết lượt ai.
- **Cộng thay vì trừ.** `taken + diff[i + k]` nghĩa là coi đối thủ như đồng đội. Mình thử sửa đúng một dấu đó trong bản sao file TypeScript: 6 trên 23 ca báo sai.
- **Khởi tạo `best = 0` ở Stone Game III.** Giá trị có thể âm, và người đang đi **bắt buộc** phải lấy ít nhất một đống. Với `[-3]`, đáp án là `diff[0] = −3` (Bob thắng); khởi tạo 0 sẽ ra hòa. Phải bắt đầu từ âm vô cùng (`-Infinity`, `math.MinInt`, `Integer.MIN_VALUE`, `PHP_INT_MIN`, `i32::MIN`).
- **Stone Game II thiếu M trong trạng thái.** Cùng vị trí i nhưng M khác thì tập nước đi khác, nên nhớ theo i là sai. Và nhớ điều kiện `i + 2M ≥ n`: khi đó lấy hết là tối ưu vì mọi đống đều dương.
- **"Stone Game trả `true` là ăn gian."** Đó là một chứng minh, không phải mẹo: nó chỉ đúng khi số đống chẵn **và** tổng lẻ. Đổi một trong hai điều kiện (ví dụ cho phép hòa) thì phải giải bằng bảng khoảng.
- **Python: đệ quy sâu.** Bản đệ quy có nhớ cho Stone Game III với 5 · 10⁴ đống vượt giới hạn đệ quy mặc định 1000 của Python. Điền bảng từ cuối dãy bằng vòng lặp tránh được chuyện đó.

## Câu hỏi tự kiểm tra

> [!question]- Stone Game III với `[2, -1, 3]`: điền `diff` từ cuối và cho biết ai thắng.
> `diff[3] = 0`. `diff[2] = 3`. `diff[1] = max(−1 − 3, 2 − 0) = 2`. `diff[0] = max(2 − 2, 1 − 3, 4 − 0) = 4`. Alice lấy cả ba đống và thắng cách 4 điểm.

> [!question]- Vì sao công thức là `taken − diff[i + k]` mà không phải `taken + diff[i + k]`?
> Sau nước của mình, đối thủ là người đang đi trên phần còn lại và hơn mình `diff[i + k]`. Hiệu của mình là phần vừa lấy trừ đi khoảng mà đối thủ hơn mình ở phần sau.

> [!question]- Ở Stone Game II, vì sao trạng thái cần cả M chứ không chỉ i?
> M quyết định được lấy tối đa bao nhiêu đống. Hai lần đứng ở cùng i với M khác nhau có tập nước đi khác nhau, nên giá trị khác nhau.

> [!question]- Dãy `[5, 1, 2, 9]` cho Stone Game: Alice nên chọn màu nào theo chiến lược chẵn lẻ?
> Chỉ số chẵn: 5 + 2 = 7; chỉ số lẻ: 1 + 9 = 10. Alice chọn màu lẻ, lấy đống cuối (9) trước, và luôn giữ được 10 điểm so với 7.

> [!question]- Nếu Stone Game cho phép số đống lẻ, lý lẽ chẵn lẻ còn dùng được không?
> Không. Với số đống lẻ, hai đầu dãy cùng màu ngay từ đầu, nên người đi trước không được chọn màu. Khi đó phải giải bằng bảng khoảng `d[l][r]`.

## Tham khảo

- LeetCode: [1406. Stone Game III](https://leetcode.com/problems/stone-game-iii/), [1140. Stone Game II](https://leetcode.com/problems/stone-game-ii/), [877. Stone Game](https://leetcode.com/problems/stone-game/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (danh sách và nhóm bài)
- Wikipedia, [Minimax](https://en.wikipedia.org/wiki/Minimax), [Negamax](https://en.wikipedia.org/wiki/Negamax) (gộp max và min làm một khi tính theo người đang đi) và [Zero-sum game](https://en.wikipedia.org/wiki/Zero-sum_game)
- Stephen K. Park, Keith W. Miller, "Random number generators: good ones are hard to find", *Communications of the ACM* 31(10), 1988 (bộ sinh số dùng trong file kiểm tra)
