---
title: "Candy"
description: "Chia kẹo ít nhất cho một hàng trẻ sao cho em điểm cao hơn hàng xóm luôn được nhiều kẹo hơn, bằng hai lượt quét: một lượt lo hàng xóm trái, một lượt lo hàng xóm phải."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, array]
type: problem
lc: 135
level: advanced
draft: false
sources:
  - https://leetcode.com/problems/candy/
  - https://doc.rust-lang.org/std/primitive.usize.html#method.saturating_sub
  - https://go.dev/ref/spec#The_zero_value
---

> [!tldr] Đọc nhanh
> - Mỗi em cần ít nhất 1 kẹo, và em nào điểm cao hơn **hàng xóm sát bên** thì phải nhiều kẹo hơn hàng xóm đó. Mỗi luật chỉ dính tới hai em cạnh nhau, nhưng chúng nối thành chuỗi dọc cả hàng.
> - Tách luật làm hai nửa. Lượt trái → phải chỉ lo hàng xóm trái: `left[i] = left[i − 1] + 1` khi điểm tăng, ngược lại 1. Lượt phải → trái lo hàng xóm phải theo cách đối xứng. Đáp án ở mỗi em là `max(left[i], right[i])`.
> - Hai con số đó là **cận dưới** mà mọi cách chia đúng phải đạt, và lấy max của chúng lại thỏa cả hai luật. Vì vậy tham lam này vừa đúng vừa ít nhất. O(n) thời gian, O(n) bộ nhớ.
> - Có bản một lượt O(1) bộ nhớ: đếm độ dài dốc lên và dốc xuống, chỉ nâng đỉnh khi dốc xuống dài hơn dốc lên.
> - Cách "sửa chỗ sai tới khi hết sai" đúng nhưng chậm: với hàng 20.000 em điểm giảm dần, nó quét 20.000 lượt, mất 1,6 giây. Hai lượt mất khoảng 1 ms.

> [!info] Bối cảnh
> Đây là bài LeetCode 135, thuộc [[posts/2026-11-28-neetcode-greedy-grouping|ga MISC-04: Tham lam theo nhóm]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Các bài khác trong ga tìm phần tử bị ép vào đúng một nhóm. Ở đây mỗi em bị ép một số kẹo tối thiểu từ hai phía, và mẹo là xử lý từng phía riêng. Bạn chỉ cần biết mảng và vòng lặp xuôi, ngược.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/greedy-choice|Lựa chọn tham lam]] là chọn ngay giá trị nhỏ nhất được phép ở từng bước, kèm lý lẽ rằng nó không làm mất đáp án.
> - [[concepts/two-pass-neighbor-constraints|Two-Pass Neighbor Constraints]] (ràng buộc hàng xóm hai lượt) là kỹ thuật của bài này: luật nào chỉ nhìn sang trái thì lo bằng lượt xuôi, luật nào nhìn sang phải thì lo bằng lượt ngược, rồi gộp bằng max.
> - [[concepts/prefix-and-suffix-products|Prefix and Suffix Products]] là một bài cùng dáng hai lượt: lượt xuôi gom thông tin bên trái, lượt ngược gom bên phải.
> - **Cận dưới** là con số mà đáp án đúng nào cũng không thể thấp hơn.
> - **Dốc lên, dốc xuống**: một đoạn liền các em có điểm tăng dần (hoặc giảm dần) liên tiếp.

## Hình dung trước: chia thưởng cho dãy cửa hàng trên một con phố

Một chuỗi cửa hàng nằm liền nhau trên một con phố. Cuối tháng, sếp chia thưởng theo một luật lạ: cửa hàng nào cũng được ít nhất một phần thưởng, và cửa hàng nào doanh thu cao hơn **cửa hàng sát bên** thì phải được nhiều phần hơn cửa hàng đó. So với cửa hàng cách hai căn thì không cần. Sếp muốn phát ít phần nhất.

Sếp đi dọc phố hai lần. Lần đi, ở mỗi cửa hàng sếp chỉ nhìn căn bên trái và ghi "ít nhất bao nhiêu phần để hơn căn trái". Lần về, sếp chỉ nhìn căn bên phải và ghi con số tương tự. Cuối cùng mỗi cửa hàng nhận con số lớn hơn trong hai lần ghi.

| Đời thường | Khái niệm |
|---|---|
| Dãy cửa hàng liền nhau | Mảng `ratings` |
| Doanh thu của một căn | `ratings[i]` |
| Số phần thưởng của một căn | `candies[i]` |
| Ít nhất một phần cho mỗi căn | `candies[i] ≥ 1` |
| Hơn căn sát bên thì nhiều phần hơn | Luật hàng xóm |
| Lần đi, chỉ nhìn căn trái | Lượt xuôi, `left[i]` |
| Lần về, chỉ nhìn căn phải | Lượt ngược, `right[i]` |
| Lấy số lớn hơn trong hai lần ghi | `max(left[i], right[i])` |

```mermaid
flowchart TB
  A["Mỗi căn bắt đầu<br/>với 1 phần"]
  B["Lần đi, trái → phải:<br/>hơn căn trái thì<br/>lấy số căn trái + 1"]
  C["Lần về, phải → trái:<br/>hơn căn phải thì<br/>ít nhất số căn phải + 1"]
  D["Mỗi căn giữ<br/>số lớn hơn"]
  E["Cộng lại:<br/>tổng phần ít nhất"]
  A --> B --> C --> D --> E
```

## Vấn đề: phát kẹo ít nhất mà không ai thấy thiệt

Có n em đứng thành hàng, 1 ≤ n ≤ 2 · 10⁴. Em thứ i có điểm `ratings[i]` từ 0 tới 2 · 10⁴. Phát kẹo sao cho:
- em nào cũng có ít nhất 1 viên;
- nếu điểm của em lớn hơn điểm của em đứng sát trái hoặc sát phải, em phải có nhiều kẹo hơn em đó.

Trả về tổng số kẹo ít nhất. [Đề gốc LeetCode 135](https://leetcode.com/problems/candy/)

Hai em **cùng điểm** không bị ràng buộc gì với nhau. Với hàng `[1, 2, 3, 3, 1]`, cách ít nhất là `1, 2, 3, 2, 1`, tổng 9: hai em điểm 3 nhận 3 và 2 viên.

Mình từng nghĩ chỉ cần đi một lượt từ trái sang: điểm tăng thì thêm một, điểm giảm thì về 1. Với `[2, 4, 6, 9, 7, 5, 3, 1]`, cách đó cho `1, 2, 3, 4, 1, 1, 1, 1`. Em điểm 7 có 1 viên, bằng em điểm 5 bên phải nó. Sai. Một dốc xuống dài bắt các em trên dốc **và cả đỉnh** phải có nhiều kẹo hơn, mà lượt xuôi không nhìn thấy điều đó trước khi đi qua.

## Cơ chế

### Cách 1: sửa chỗ sai tới khi hết sai

Phát mỗi em 1 viên. Quét từ trái sang phải: em nào điểm cao hơn hàng xóm mà kẹo không nhiều hơn, nâng lên đúng `kẹo hàng xóm + 1`. Lặp lại tới khi một lượt quét không đổi gì.

Kết quả là ít nhất, vì mỗi lần nâng chỉ nâng tới mức mà mọi cách chia đúng cũng phải đạt. Nhưng một lượt quét xuôi chỉ đẩy luật của dốc xuống đi được **một bậc**. Hàng giảm dần n em cần n lượt, mỗi lượt O(n), tổng O(n²). Bộ nhớ O(n).

### Cách 2: hai lượt, mỗi lượt lo một phía

Tách luật hàng xóm làm hai nửa độc lập:
- **Luật trái:** điểm em i lớn hơn em i − 1 thì kẹo cũng lớn hơn.
- **Luật phải:** điểm em i lớn hơn em i + 1 thì kẹo cũng lớn hơn.

Lượt xuôi tính `left[i]`: nếu `ratings[i] > ratings[i − 1]` thì `left[i] = left[i − 1] + 1`, ngược lại 1. Lượt ngược tính `right[i]` theo cách đối xứng. Đáp án là tổng `max(left[i], right[i])`.

Vì sao đúng và ít nhất:
- **Cận dưới.** `left[i]` bằng độ dài dốc lên kết thúc ở i. Một dốc lên dài k em buộc kẹo tăng ít nhất 1 mỗi bậc, nên em cuối dốc có ít nhất k viên. Mọi cách chia đúng đều có `kẹo[i] ≥ left[i]`, và tương tự `kẹo[i] ≥ right[i]`.
- **Đủ luật.** Nếu `ratings[i] > ratings[i − 1]` thì em i − 1 không cao hơn em bên phải nó, nên `right[i − 1] = 1` và kẹo của em i − 1 là `left[i − 1]`. Còn em i có ít nhất `left[i] = left[i − 1] + 1`. Luật trái thỏa. Luật phải đối xứng.

Mỗi em nhận đúng cận dưới của mình, và cận dưới đó lại thỏa mọi luật. Vì vậy tổng là nhỏ nhất. Đây là [[concepts/two-pass-neighbor-constraints|Two-Pass Neighbor Constraints]]. Code gộp hai mảng làm một: lượt ngược ghi `c[i] = max(c[i], c[i + 1] + 1)` lên mảng của lượt xuôi.

Bảng dưới chạy cho `[2, 4, 6, 9, 7, 5, 3, 1]`:

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| điểm | 2 | 4 | 6 | 9 | 7 | 5 | 3 | 1 |
| `left` | 1 | 2 | 3 | 4 | 1 | 1 | 1 | 1 |
| `right` | 1 | 1 | 1 | 5 | 4 | 3 | 2 | 1 |
| kẹo = max | 1 | 2 | 3 | **5** | 4 | 3 | 2 | 1 |

Tổng 21. Đỉnh điểm 9 nhận 5 viên, lấy từ dốc xuống dài hơn, không phải từ dốc lên.

### Cách 3: một lượt, O(1) bộ nhớ

Tổng kẹo của một dốc chỉ phụ thuộc độ dài của nó, nên có thể đếm khi đi. Giữ ba biến:
- `up`: số bậc tăng liên tiếp tới em hiện tại;
- `down`: số bậc giảm liên tiếp tới em hiện tại;
- `peak`: giá trị `up` ở đỉnh vừa qua. Đỉnh đang có `peak + 1` viên.

Ở mỗi em mới:
- **Điểm tăng:** `up += 1`, em mới nhận `up + 1` viên. Gán `peak = up`, `down = 0`.
- **Điểm bằng:** em mới nhận 1 viên. Đặt cả ba biến về 0, vì hai em cùng điểm không ràng buộc nhau.
- **Điểm giảm:** `down += 1`. Em mới ở đáy nhận 1 viên, và mỗi em trong số `down − 1` em trước nó trên dốc được thêm 1. Tổng thêm `down`. Đỉnh chỉ phải thêm 1 nữa khi `down > peak`, tức dốc xuống đã đòi đỉnh cao hơn mức dốc lên cho nó.

Code viết dòng cuối là `total += 1 + down − (peak ≥ down ? 1 : 0)`. Biểu thức đó bằng `down + (down > peak ? 1 : 0)`. Lượt này cho đúng tổng nhưng không cho ra mảng kẹo của từng em.

```mermaid
flowchart TB
  S["2 → 4 → 6 → 9: dốc lên<br/>up = 3, peak = 3, tổng 10"]
  A["9 → 7: down = 1<br/>+1, tổng 11"]
  B["7 → 5: down = 2<br/>+2, tổng 13"]
  C["5 → 3: down = 3<br/>+3, chưa vượt peak, tổng 16"]
  D["3 → 1: down = 4 > peak<br/>+4, nâng đỉnh +1, tổng 21"]
  S --> A --> B --> C --> D
```

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Sửa chỗ sai tới khi hết | O(n²) | O(n) |
| Hai lượt | O(n) | O(n) |
| Một lượt đếm dốc | O(n) | O(1) |

### Đo: sửa lặp so với hai lượt

Đoạn đo trong `solution.ts` trên Node 24, với hàng điểm giảm dần (ca xấu nhất của cách 1):

| n | Số lượt quét của cách 1 | Cách 1 | Hai lượt |
|---|---|---|---|
| 2.000 | 2.000 | 19,0 ms | 0,06 ms |
| 5.000 | 5.000 | 101,8 ms | 0,11 ms |
| 20.000 | 20.000 | 1.612,7 ms | 1,18 ms |

Số lượt quét bằng đúng n, và thời gian tăng theo n². Ở giới hạn của đề, cách 1 chậm hơn khoảng 1.400 lần.

## Ví dụ chạy được

[TypeScript](../code/neetcode-candy/solution.ts) · [Python](../code/neetcode-candy/solution.py) · [Go](../code/neetcode-candy/solution.go) · [Java](../code/neetcode-candy/solution.java) · [JavaScript](../code/neetcode-candy/solution.js) · [PHP](../code/neetcode-candy/solution.php) · [Rust](../code/neetcode-candy/solution.rs)

```ts
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
function candyBrute(ratings: number[]): number {
    const n = ratings.length
    const c = new Array<number>(n).fill(1)
    let changed = true
    while (changed) {
        changed = false
        for (let i = 0; i < n; i++) {
            if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) {
                c[i] = c[i - 1] + 1
                changed = true
            }
            if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) {
                c[i] = c[i + 1] + 1
                changed = true
            }
        }
    }
    return c.reduce((a, b) => a + b, 0)
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
function candy(ratings: number[]): number {
    const n = ratings.length
    const c = new Array<number>(n).fill(1)
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1
    }
    for (let i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1)
    }
    return c.reduce((a, b) => a + b, 0)
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
function candyOnePass(ratings: number[]): number {
    const n = ratings.length
    if (n === 0) return 0
    let total = 1, up = 0, down = 0, peak = 0
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) {
            up++; peak = up; down = 0
            total += 1 + up
        } else if (ratings[i] === ratings[i - 1]) {
            up = 0; down = 0; peak = 0
            total += 1
        } else {
            up = 0; down++
            // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            total += 1 + down - (peak >= down ? 1 : 0)
        }
    }
    return total
}
```

```python
# Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
# cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
def candy_brute(ratings: list[int]) -> int:
    n = len(ratings)
    c = [1] * n
    changed = True
    while changed:
        changed = False
        for i in range(n):
            if i > 0 and ratings[i] > ratings[i - 1] and c[i] <= c[i - 1]:
                c[i] = c[i - 1] + 1
                changed = True
            if i < n - 1 and ratings[i] > ratings[i + 1] and c[i] <= c[i + 1]:
                c[i] = c[i + 1] + 1
                changed = True
    return sum(c)


# Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
# lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
def candy(ratings: list[int]) -> int:
    n = len(ratings)
    c = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)


# Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
# peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
def candy_one_pass(ratings: list[int]) -> int:
    n = len(ratings)
    if n == 0:
        return 0
    total, up, down, peak = 1, 0, 0, 0
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            up += 1
            peak, down = up, 0
            total += 1 + up
        elif ratings[i] == ratings[i - 1]:
            up = down = peak = 0
            total += 1
        else:
            up = 0
            down += 1
            # cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            total += 1 + down - (1 if peak >= down else 0)
    return total
```

```go
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
func candyBrute(ratings []int) int {
	n := len(ratings)
	c := make([]int, n)
	for i := range c {
		c[i] = 1
	}
	changed := true
	for changed {
		changed = false
		for i := 0; i < n; i++ {
			if i > 0 && ratings[i] > ratings[i-1] && c[i] <= c[i-1] {
				c[i] = c[i-1] + 1
				changed = true
			}
			if i < n-1 && ratings[i] > ratings[i+1] && c[i] <= c[i+1] {
				c[i] = c[i+1] + 1
				changed = true
			}
		}
	}
	total := 0
	for _, v := range c {
		total += v
	}
	return total
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
func candy(ratings []int) int {
	n := len(ratings)
	c := make([]int, n)
	for i := range c {
		c[i] = 1 // make() cho toàn số 0, phải tự đặt 1
	}
	for i := 1; i < n; i++ {
		if ratings[i] > ratings[i-1] {
			c[i] = c[i-1] + 1
		}
	}
	for i := n - 2; i >= 0; i-- {
		if ratings[i] > ratings[i+1] {
			c[i] = max(c[i], c[i+1]+1)
		}
	}
	total := 0
	for _, v := range c {
		total += v
	}
	return total
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
func candyOnePass(ratings []int) int {
	n := len(ratings)
	if n == 0 {
		return 0
	}
	total, up, down, peak := 1, 0, 0, 0
	for i := 1; i < n; i++ {
		switch {
		case ratings[i] > ratings[i-1]:
			up++
			peak, down = up, 0
			total += 1 + up
		case ratings[i] == ratings[i-1]:
			up, down, peak = 0, 0, 0
			total++
		default:
			up = 0
			down++
			// cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
			total += 1 + down
			if peak >= down {
				total--
			}
		}
	}
	return total
}
```

```java
import java.util.Arrays;

// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
static int candyBrute(int[] ratings) {
    int n = ratings.length;
    int[] c = new int[n];
    Arrays.fill(c, 1);
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i < n; i++) {
            if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) {
                c[i] = c[i - 1] + 1;
                changed = true;
            }
            if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) {
                c[i] = c[i + 1] + 1;
                changed = true;
            }
        }
    }
    return Arrays.stream(c).sum();
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
static int candy(int[] ratings) {
    int n = ratings.length;
    int[] c = new int[n];
    Arrays.fill(c, 1); // new int[n] toàn số 0
    for (int i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
    }
    for (int i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
    }
    int total = 0;
    for (int v : c) total += v;
    return total;
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
static int candyOnePass(int[] ratings) {
    int n = ratings.length;
    if (n == 0) return 0;
    int total = 1, up = 0, down = 0, peak = 0;
    for (int i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) {
            up++; peak = up; down = 0;
            total += 1 + up;
        } else if (ratings[i] == ratings[i - 1]) {
            up = 0; down = 0; peak = 0;
            total += 1;
        } else {
            up = 0; down++;
            // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            total += 1 + down - (peak >= down ? 1 : 0);
        }
    }
    return total;
}
```

```js
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
function candyBrute(ratings) {
    const n = ratings.length
    const c = new Array(n).fill(1)
    let changed = true
    while (changed) {
        changed = false
        for (let i = 0; i < n; i++) {
            if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) {
                c[i] = c[i - 1] + 1
                changed = true
            }
            if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) {
                c[i] = c[i + 1] + 1
                changed = true
            }
        }
    }
    return c.reduce((a, b) => a + b, 0)
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
function candy(ratings) {
    const n = ratings.length
    const c = new Array(n).fill(1)
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1
    }
    for (let i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1)
    }
    return c.reduce((a, b) => a + b, 0)
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
function candyOnePass(ratings) {
    const n = ratings.length
    if (n === 0) return 0
    let total = 1, up = 0, down = 0, peak = 0
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) {
            up++; peak = up; down = 0
            total += 1 + up
        } else if (ratings[i] === ratings[i - 1]) {
            up = 0; down = 0; peak = 0
            total += 1
        } else {
            up = 0; down++
            // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            total += 1 + down - (peak >= down ? 1 : 0)
        }
    }
    return total
}
```

```php
<?php
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
function candyBrute(array $ratings): int {
    $n = count($ratings);
    $c = array_fill(0, $n, 1);
    $changed = true;
    while ($changed) {
        $changed = false;
        for ($i = 0; $i < $n; $i++) {
            if ($i > 0 && $ratings[$i] > $ratings[$i - 1] && $c[$i] <= $c[$i - 1]) {
                $c[$i] = $c[$i - 1] + 1;
                $changed = true;
            }
            if ($i < $n - 1 && $ratings[$i] > $ratings[$i + 1] && $c[$i] <= $c[$i + 1]) {
                $c[$i] = $c[$i + 1] + 1;
                $changed = true;
            }
        }
    }
    return array_sum($c);
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
function candy(array $ratings): int {
    $n = count($ratings);
    $c = array_fill(0, $n, 1);
    for ($i = 1; $i < $n; $i++) {
        if ($ratings[$i] > $ratings[$i - 1]) $c[$i] = $c[$i - 1] + 1;
    }
    for ($i = $n - 2; $i >= 0; $i--) {
        if ($ratings[$i] > $ratings[$i + 1]) $c[$i] = max($c[$i], $c[$i + 1] + 1);
    }
    return array_sum($c);
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
function candyOnePass(array $ratings): int {
    $n = count($ratings);
    if ($n === 0) return 0;
    $total = 1; $up = 0; $down = 0; $peak = 0;
    for ($i = 1; $i < $n; $i++) {
        if ($ratings[$i] > $ratings[$i - 1]) {
            $up++; $peak = $up; $down = 0;
            $total += 1 + $up;
        } elseif ($ratings[$i] === $ratings[$i - 1]) {
            $up = 0; $down = 0; $peak = 0;
            $total += 1;
        } else {
            $up = 0; $down++;
            // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            $total += 1 + $down - ($peak >= $down ? 1 : 0);
        }
    }
    return $total;
}
```

```rust
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
fn candy_brute(ratings: &[i32]) -> i32 {
    let n = ratings.len();
    let mut c = vec![1i32; n];
    let mut changed = true;
    while changed {
        changed = false;
        for i in 0..n {
            if i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1] {
                c[i] = c[i - 1] + 1;
                changed = true;
            }
            if i + 1 < n && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1] {
                c[i] = c[i + 1] + 1;
                changed = true;
            }
        }
    }
    c.iter().sum()
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
fn candy(ratings: &[i32]) -> i32 {
    let n = ratings.len();
    let mut c = vec![1i32; n];
    for i in 1..n {
        if ratings[i] > ratings[i - 1] {
            c[i] = c[i - 1] + 1;
        }
    }
    // saturating_sub: `n - 1` với usize sẽ tràn (panic) khi mảng rỗng
    for i in (0..n.saturating_sub(1)).rev() {
        if ratings[i] > ratings[i + 1] {
            c[i] = c[i].max(c[i + 1] + 1);
        }
    }
    c.iter().sum()
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
fn candy_one_pass(ratings: &[i32]) -> i32 {
    if ratings.is_empty() {
        return 0;
    }
    let (mut total, mut up, mut down, mut peak) = (1, 0, 0, 0);
    for i in 1..ratings.len() {
        if ratings[i] > ratings[i - 1] {
            up += 1;
            peak = up;
            down = 0;
            total += 1 + up;
        } else if ratings[i] == ratings[i - 1] {
            up = 0;
            down = 0;
            peak = 0;
            total += 1;
        } else {
            up = 0;
            down += 1;
            // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            total += 1 + down - if peak >= down { 1 } else { 0 };
        }
    }
    total
}
```

Mỗi file kiểm 9 ca. Tám ca cố định gồm một em, hai em cùng điểm, dốc lên, dốc xuống, núi có đỉnh lệch, và hàng có hai em cùng điểm ở giữa. Ca thứ chín sinh 300 hàng ngẫu nhiên dài tới 12 em, điểm từ 0 tới 4, bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi ba cách cho cùng tổng. Kết quả của cả bảy ngôn ngữ:

```text
9/9 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
n=2000: vét cạn 2000 lượt, 19.0 ms; hai lượt 0.06 ms
n=5000: vét cạn 5000 lượt, 101.8 ms; hai lượt 0.11 ms
n=20000: vét cạn 20000 lượt, 1612.7 ms; hai lượt 1.18 ms
```

## Hiểu lầm và bẫy hay gặp

- **Chỉ đi một lượt xuôi.** Lượt xuôi không thấy dốc xuống phía trước. Với `[2, 4, 6, 9, 7, 5, 3, 1]` nó cho em điểm 7 và em điểm 5 cùng 1 viên.
- **Lượt ngược ghi đè thay vì lấy max.** Viết `c[i] = c[i + 1] + 1` làm mất kết quả của lượt xuôi. Với `[1, 3, 4, 5, 2]`, em điểm 5 bị hạ từ 4 xuống 2 viên, ít hơn em điểm 4 bên trái (3 viên).
- **Nghĩ hai em cùng điểm phải cùng số kẹo.** Đề không đòi. Với `[1, 2, 3, 3, 1]`, ép bằng nhau cho tổng 10 thay vì 9.
- **So với cả em cách hai chỗ.** Luật chỉ dính hàng xóm sát bên. So rộng hơn sẽ phát thừa.
- **Cách 3 quên đặt lại khi điểm bằng.** Không đặt `peak = 0` thì một dốc xuống sau đó sẽ tưởng còn đỉnh cũ để dựa, và tổng bị thiếu.
- **Rust: `n − 2` với `usize` khi n = 1.** Ở bản debug nó panic vì tràn. Ở bản `-O`, phép trừ quay vòng thành số rất lớn, và lần đọc mảng đầu tiên panic vì chỉ số ngoài mảng. Bản Rust dùng `(0..n.saturating_sub(1)).rev()`.
- **Go `make([]int, n)` và Java `new int[n]` cho toàn số 0.** Phải tự đặt mỗi ô về 1 trước lượt xuôi, nếu không em đầu hàng có 0 viên.
- **Tổng có vừa số nguyên 32 bit không?** Lớn nhất là hàng tăng dần 2 · 10⁴ em, tổng n(n + 1)/2 ≈ 2 · 10⁸, vẫn vừa `int`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao mọi cách chia đúng đều có kẹo[i] ≥ left[i]?
> `left[i]` là độ dài dốc lên kết thúc ở i. Trên dốc đó mỗi em phải nhiều kẹo hơn em trước ít nhất 1, và em đầu dốc có ít nhất 1 viên. Vậy em thứ k của dốc có ít nhất k viên.

> [!question]- Với [1, 5, 4, 3, 2], mỗi em nhận bao nhiêu kẹo, và tổng là bao nhiêu?
> `left = 1, 2, 1, 1, 1`, `right = 1, 4, 3, 2, 1`. Lấy max được `1, 4, 3, 2, 1`, tổng 11. Đỉnh điểm 5 nhận 4 viên vì sau nó có ba bậc giảm.

> [!question]- Ở cách 3, vì sao đỉnh chỉ được nâng khi down > peak?
> Đỉnh đã có `peak + 1` viên nhờ dốc lên. Dốc xuống dài `down` em sau đỉnh đòi đỉnh có ít nhất `down + 1` viên. Chỉ khi `down > peak` thì đòi hỏi đó mới vượt mức đỉnh đang có.

> [!question]- Đổi luật thành "điểm cao hơn thì ít kẹo hơn", lời giải đổi thế nào?
> Đảo chiều so sánh ở cả hai lượt: em i nhận `left[i − 1] + 1` khi điểm của em **thấp** hơn em bên trái. Khung hai lượt và phép lấy max giữ nguyên.

## Tham khảo

- [LeetCode 135: Candy](https://leetcode.com/problems/candy/)
- [Rust std: usize::saturating_sub](https://doc.rust-lang.org/std/primitive.usize.html#method.saturating_sub)
- [The Go Programming Language Specification: The zero value](https://go.dev/ref/spec#The_zero_value)
