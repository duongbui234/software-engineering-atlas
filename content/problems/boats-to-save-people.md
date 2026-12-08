---
title: "Boats to Save People"
description: "Xếp người lên các thuyền chở tối đa hai người dưới một giới hạn cân nặng, bằng cách cho người nặng nhất xuống thuyền trước và kéo theo người nhẹ nhất nếu vừa tải."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, two-pointers, sorting]
type: problem
lc: 881
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/boats-to-save-people/
  - https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://go.dev/blog/slices-intro
---

> [!tldr] Đọc nhanh
> - Mỗi thuyền chở **tối đa hai người** và tổng cân không quá `limit`. Sắp xếp, đặt một con trỏ ở người nhẹ nhất và một ở người nặng nhất. Người nặng nhất luôn xuống thuyền; người nhẹ nhất đi cùng nếu vừa tải. O(n log n) thời gian.
> - Người nặng nhất là phần tử **bị ép**: nếu cả người nhẹ nhất cũng không đi cùng được thì không ai đi cùng được, nên anh ta phải đi một mình. Nếu vừa tải, một [[concepts/exchange-argument|lý lẽ đổi chỗ]] cho thấy ghép với người nhẹ nhất không bao giờ tốn thêm thuyền.
> - Ghép hai người nhẹ nhất với nhau là sai: `[1, 1, 2, 2]` với `limit = 3` ra 3 thuyền, trong khi `{1, 2}, {1, 2}` chỉ cần 2.
> - Cân nặng nằm trong `1..limit` với `limit ≤ 30.000`, nên có thể đếm thay vì sắp xếp: O(n + limit).
> - Vét cạn mọi cách ghép cặp tăng nhanh hơn hàm mũ: 5,4 triệu lời gọi ở n = 14, trong khi hai con trỏ chỉ đi 7 bước.

> [!info] Bối cảnh
> Bài LeetCode 881, thuộc [[posts/2026-11-28-neetcode-greedy-grouping|ga MISC-04: Tham lam theo nhóm]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Ga này tìm phần tử chỉ có một lựa chọn hợp lệ rồi làm lựa chọn đó ngay. Ở bài này phần tử đó là người nặng nhất. Bạn chỉ cần biết mảng và sắp xếp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/greedy-choice|Lựa chọn tham lam]]: chọn ngay ở bước hiện tại rồi không xét lại, kèm một lý lẽ rằng lựa chọn đó không làm mất đáp án.
> - [[concepts/exchange-argument|Lý lẽ đổi chỗ]] (exchange argument): lấy một đáp án tối ưu bất kỳ, đổi vài phần tử để nó làm đúng điều tham lam làm, và chỉ ra rằng đáp án không tệ đi.
> - [[concepts/two-pointers|Hai con trỏ]]: hai chỉ số đi từ hai đầu của mảng đã sắp xếp, mỗi bước loại ít nhất một phần tử.
> - [[concepts/sort-then-scan|Sắp rồi quét]]: sắp xếp trước để một lượt quét gặp các giá trị theo thứ tự.
> - [[concepts/counting-array|Mảng đếm]]: mảng dùng chính giá trị làm chỉ số, hợp khi tập giá trị nhỏ và biết trước.

## Hình dung trước: xếp khách lên cabin cáp treo

Mình trực ở ga cáp treo. Mỗi cabin chở tối đa hai khách và có giới hạn cân. Hàng khách đứng sẵn, và mình muốn dùng ít cabin nhất. Mình gọi khách nặng nhất lên trước: khách này chọn bạn đi cùng khó nhất. Mình nhìn sang khách nhẹ nhất. Nếu hai người cộng lại vừa giới hạn, họ đi chung. Nếu không, khách nặng nhất đi một mình, vì người nhẹ nhất mà còn không vừa thì không ai vừa.

| Đời thường | Khái niệm |
|---|---|
| Hàng khách xếp theo cân nặng | Mảng `people` đã sắp xếp |
| Cabin chở tối đa hai khách, có giới hạn cân | Thuyền, `limit` |
| Khách nặng nhất được gọi trước | Con trỏ `j` ở cuối mảng |
| Khách nhẹ nhất đứng chờ ghép | Con trỏ `i` ở đầu mảng |
| Hai người vừa giới hạn thì đi chung | `p[i] + p[j] ≤ limit` thì `i++` |
| Khách nặng nhất luôn lên cabin | `j--`, `boats++` |
| Bảng đếm khách theo từng mức cân | [[concepts/counting-array\|Mảng đếm]] `count[w]` |

```mermaid
flowchart TB
  A["Còn khách?<br/>i ≤ j"]
  B["Gọi khách nặng nhất p[j]"]
  C["p[i] + p[j] ≤ limit?"]
  D["Khách nhẹ nhất đi cùng<br/>i++"]
  E["Khách nặng nhất đi một mình"]
  F["Cabin rời ga<br/>j--, boats++"]
  A -- "có" --> B --> C
  C -- "có" --> D --> F
  C -- "không" --> E --> F
```

## Vấn đề: ít thuyền nhất cho mọi người

Cho mảng `people` gồm n cân nặng và số `limit`. Mỗi thuyền chở **tối đa hai người** cùng lúc, và tổng cân của những người trên thuyền không vượt `limit`. Trả về số thuyền ít nhất để chở hết mọi người. Giới hạn: 1 ≤ n ≤ 5 · 10⁴, 1 ≤ `people[i]` ≤ `limit` ≤ 3 · 10⁴. Vì mỗi người nặng không quá `limit`, ai cũng ít nhất đi một mình được, nên luôn có đáp án. [Đề gốc LeetCode 881](https://leetcode.com/problems/boats-to-save-people/)

Ví dụ: cân nặng `[3, 2, 2, 1]` với `limit = 3` cần 3 thuyền: `{3}`, `{2}` và `{1, 2}`. Cân nặng `[3, 5, 3, 4]` với `limit = 5` cần 4 thuyền, vì không cặp nào vừa tải.

Mình từng nghĩ nên ghép hai người nhẹ nhất trước, để "tiết kiệm chỗ". Nhưng với `[1, 1, 2, 2]` và `limit = 3`, ghép `{1, 1}` xong thì còn `{2, 2}` nặng 4, phải tách ra hai thuyền: tổng 3 thuyền. Ghép `{1, 2}` hai lần chỉ cần 2. Người nhẹ là tài nguyên quý: ai cũng đi chung được với họ, nên dùng họ cho người khó ghép nhất.

## Cơ chế

### Vì sao bắt đầu từ người nặng nhất

Gọi H là người nặng nhất, L là người nhẹ nhất. Có hai trường hợp:

1. **`L + H > limit`.** Mọi người khác đều nặng ít nhất bằng L, nên không ai đi chung được với H. Trong **mọi** cách chia, H đi một mình. Cho H đi một mình ngay là lựa chọn bị ép, không mất gì.
2. **`L + H ≤ limit`.** Lấy một cách chia tối ưu bất kỳ. Nếu H và L đã chung thuyền, xong. Nếu không, H đi với X (hoặc một mình), L đi với Y (hoặc một mình). Đổi chỗ: cho L lên thuyền của H, và X sang thuyền cũ của L. Thuyền `{H, L}` vừa tải theo giả thiết. Thuyền `{X, Y}` cũng vừa, vì Y ≤ H nên `X + Y ≤ X + H ≤ limit`. Nếu H vốn đi một mình thì thuyền cũ của L chỉ mất một người. Số thuyền không tăng.

Đó là [[concepts/exchange-argument|lý lẽ đổi chỗ]]: mọi đáp án tối ưu đều có thể sửa thành một đáp án tối ưu làm đúng điều tham lam làm. Sau bước đó, H (và có thể L) rời hàng, phần còn lại là cùng bài toán trên mảng nhỏ hơn.

Lý lẽ dựa vào chữ "tối đa hai người": bên cạnh H chỉ còn một chỗ, nên câu hỏi duy nhất là ai ngồi chỗ đó.

### Cách 1: vét cạn mọi cách ghép

Người đầu tiên trong danh sách đi một mình, hoặc đi chung với một người j nào đó vừa tải. Gọi đệ quy cho phần còn lại và lấy số thuyền ít nhất. Số lời gọi bằng tổng số cách ghép cặp trên mọi tập con được xét, tăng nhanh hơn 2ⁿ khi ai cũng ghép được với ai. Bộ nhớ là ngăn xếp sâu O(n) cộng các bản sao mảng ở mỗi tầng.

### Cách 2: sắp xếp rồi hai con trỏ

Sắp tăng dần, đặt `i = 0` (nhẹ nhất) và `j = n − 1` (nặng nhất). Mỗi vòng, người `j` xuống một thuyền mới; nếu `p[i] + p[j] ≤ limit` thì người `i` đi cùng và `i` tiến lên. Vòng dừng khi `i > j`.

Chạy `[3, 2, 2, 1]`, `limit = 3`. Sau khi sắp: `[1, 2, 2, 3]`.

| Vòng | i, j | p[i] + p[j] | Thuyền |
|---|---|---|---|
| 1 | 0, 3 | 1 + 3 = 4 > 3 | `{3}` một mình |
| 2 | 0, 2 | 1 + 2 = 3 | `{1, 2}`, i lên 1 |
| 3 | 1, 1 | cùng một người | `{2}` một mình |

Khi `i == j` chỉ còn một người. Phép so có thể đúng (nếu `2 · p[i] ≤ limit`) và đẩy `i` lên, nhưng vẫn chỉ đếm một thuyền, nên kết quả đúng.

Mỗi vòng loại ít nhất một người, nên vòng lặp chạy tối đa n lần. Thời gian O(n log n) do sắp xếp. Bộ nhớ O(1) nếu sắp tại chỗ, O(n) nếu sắp một bản sao như code dưới đây.

### Cách 3: đếm theo cân nặng

Cân nặng chỉ nằm trong `1..limit`, với `limit ≤ 30.000`. Thay vì sắp xếp, đếm `count[w]` là số người nặng w, rồi chạy hai con trỏ trên các **mức cân**: `hi` lùi tới mức nặng nhất còn người, `lo` tiến tới mức nhẹ nhất còn người. Mỗi con trỏ chỉ đi một chiều qua `limit` mức, nên tổng thời gian O(n + limit), bộ nhớ O(limit).

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét cạn | nhanh hơn hàm mũ | O(n) ngăn xếp, cộng bản sao mảng |
| Sắp xếp + hai con trỏ | O(n log n) | O(1) tới O(n) |
| Đếm + hai con trỏ | O(n + limit) | O(limit) |

### Đo: vét cạn so với hai con trỏ

Đoạn đo trong `solution.ts` trên Node 24, với n người nặng 1 và `limit = 2` (ai cũng ghép được với ai):

| n | Lời gọi của vét cạn | Thời gian | Bước của hai con trỏ |
|---|---|---|---|
| 10 | 21.362 | 2,1 ms | 5 |
| 12 | 315.516 | 7,2 ms | 6 |
| 14 | 5.383.622 | 95,6 ms | 7 |

Mỗi khi thêm hai người, vét cạn gọi gấp khoảng 15 đến 17 lần. Ở n = 5 · 10⁴ thì không thể chạy xong.

## Ví dụ chạy được

[TypeScript](../code/neetcode-boats-to-save-people/solution.ts) · [Python](../code/neetcode-boats-to-save-people/solution.py) · [Go](../code/neetcode-boats-to-save-people/solution.go) · [Java](../code/neetcode-boats-to-save-people/solution.java) · [JavaScript](../code/neetcode-boats-to-save-people/solution.js) · [PHP](../code/neetcode-boats-to-save-people/solution.php) · [Rust](../code/neetcode-boats-to-save-people/solution.rs)

```ts
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
function bruteForce(people: number[], limit: number): number {
    if (people.length === 0) return 0
    const [first, ...rest] = people
    let best = 1 + bruteForce(rest, limit) // đi một mình
    for (let j = 0; j < rest.length; j++) {
        if (first + rest[j] <= limit) {
            const others = rest.filter((_, k) => k !== j)
            best = Math.min(best, 1 + bruteForce(others, limit))
        }
    }
    return best
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
function numRescueBoats(people: number[], limit: number): number {
    const p = [...people].sort((a, b) => a - b) // so sánh số, không phải chuỗi
    let i = 0
    let j = p.length - 1
    let boats = 0
    while (i <= j) {
        if (p[i] + p[j] <= limit) i++ // người nhẹ nhất đi chung
        j-- // người nặng nhất luôn đi
        boats++
    }
    return boats
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
function numRescueBoatsCounting(people: number[], limit: number): number {
    const count = new Array<number>(limit + 1).fill(0)
    for (const w of people) count[w]++
    let lo = 1
    let hi = limit
    let left = people.length
    let boats = 0
    while (left > 0) {
        while (count[hi] === 0) hi--
        count[hi]-- // người nặng nhất còn lại
        left--
        boats++
        if (left === 0) break
        while (count[lo] === 0) lo++
        if (lo + hi <= limit) { // người nhẹ nhất còn lại đi chung
            count[lo]--
            left--
        }
    }
    return boats
}
```

```python
# Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
def brute_force(people: list[int], limit: int) -> int:
    if not people:
        return 0
    first, rest = people[0], people[1:]
    best = 1 + brute_force(rest, limit)  # đi một mình
    for j, w in enumerate(rest):
        if first + w <= limit:
            best = min(best, 1 + brute_force(rest[:j] + rest[j + 1:], limit))
    return best


# Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
# và kéo theo người nhẹ nhất nếu vừa tải.
def num_rescue_boats(people: list[int], limit: int) -> int:
    p = sorted(people)  # không sửa danh sách của người gọi
    i, j = 0, len(p) - 1
    boats = 0
    while i <= j:
        if p[i] + p[j] <= limit:
            i += 1  # người nhẹ nhất đi chung
        j -= 1  # người nặng nhất luôn đi
        boats += 1
    return boats


# Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
def num_rescue_boats_counting(people: list[int], limit: int) -> int:
    count = [0] * (limit + 1)
    for w in people:
        count[w] += 1
    lo, hi = 1, limit
    left = len(people)
    boats = 0
    while left > 0:
        while count[hi] == 0:
            hi -= 1
        count[hi] -= 1  # người nặng nhất còn lại
        left -= 1
        boats += 1
        if left == 0:
            break
        while count[lo] == 0:
            lo += 1
        if lo + hi <= limit:  # người nhẹ nhất còn lại đi chung
            count[lo] -= 1
            left -= 1
    return boats
```

```go
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
func bruteForce(people []int, limit int) int {
	if len(people) == 0 {
		return 0
	}
	first, rest := people[0], people[1:]
	best := 1 + bruteForce(rest, limit) // đi một mình
	for j := range rest {
		if first+rest[j] <= limit {
			// tạo lát cắt mới: append(rest[:j], ...) sẽ ghi đè lên rest
			others := append(append([]int{}, rest[:j]...), rest[j+1:]...)
			best = min(best, 1+bruteForce(others, limit))
		}
	}
	return best
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
func numRescueBoats(people []int, limit int) int {
	p := slices.Clone(people) // không sửa lát cắt của người gọi
	slices.Sort(p)
	i, j, boats := 0, len(p)-1, 0
	for i <= j {
		if p[i]+p[j] <= limit {
			i++ // người nhẹ nhất đi chung
		}
		j-- // người nặng nhất luôn đi
		boats++
	}
	return boats
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
func numRescueBoatsCounting(people []int, limit int) int {
	count := make([]int, limit+1)
	for _, w := range people {
		count[w]++
	}
	lo, hi, left, boats := 1, limit, len(people), 0
	for left > 0 {
		for count[hi] == 0 {
			hi--
		}
		count[hi]-- // người nặng nhất còn lại
		left--
		boats++
		if left == 0 {
			break
		}
		for count[lo] == 0 {
			lo++
		}
		if lo+hi <= limit { // người nhẹ nhất còn lại đi chung
			count[lo]--
			left--
		}
	}
	return boats
}
```

```java
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
static int bruteForce(int[] people, int limit) {
    if (people.length == 0) return 0;
    int[] rest = Arrays.copyOfRange(people, 1, people.length);
    int best = 1 + bruteForce(rest, limit); // đi một mình
    for (int j = 0; j < rest.length; j++) {
        if (people[0] + rest[j] <= limit) {
            int[] others = new int[rest.length - 1];
            for (int k = 0, m = 0; k < rest.length; k++) if (k != j) others[m++] = rest[k];
            best = Math.min(best, 1 + bruteForce(others, limit));
        }
    }
    return best;
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
static int numRescueBoats(int[] people, int limit) {
    int[] p = people.clone(); // Arrays.sort sắp tại chỗ: không sửa mảng của người gọi
    Arrays.sort(p);
    int i = 0, j = p.length - 1, boats = 0;
    while (i <= j) {
        if (p[i] + p[j] <= limit) i++; // người nhẹ nhất đi chung
        j--; // người nặng nhất luôn đi
        boats++;
    }
    return boats;
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
static int numRescueBoatsCounting(int[] people, int limit) {
    int[] count = new int[limit + 1];
    for (int w : people) count[w]++;
    int lo = 1, hi = limit, left = people.length, boats = 0;
    while (left > 0) {
        while (count[hi] == 0) hi--;
        count[hi]--; // người nặng nhất còn lại
        left--;
        boats++;
        if (left == 0) break;
        while (count[lo] == 0) lo++;
        if (lo + hi <= limit) { // người nhẹ nhất còn lại đi chung
            count[lo]--;
            left--;
        }
    }
    return boats;
}
```

```js
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
function bruteForce(people, limit) {
    if (people.length === 0) return 0
    const [first, ...rest] = people
    let best = 1 + bruteForce(rest, limit) // đi một mình
    for (let j = 0; j < rest.length; j++) {
        if (first + rest[j] <= limit) {
            const others = rest.filter((_, k) => k !== j)
            best = Math.min(best, 1 + bruteForce(others, limit))
        }
    }
    return best
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
function numRescueBoats(people, limit) {
    const p = [...people].sort((a, b) => a - b) // thiếu hàm so sánh thì 10 đứng trước 2
    let i = 0
    let j = p.length - 1
    let boats = 0
    while (i <= j) {
        if (p[i] + p[j] <= limit) i++ // người nhẹ nhất đi chung
        j-- // người nặng nhất luôn đi
        boats++
    }
    return boats
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
function numRescueBoatsCounting(people, limit) {
    const count = new Array(limit + 1).fill(0)
    for (const w of people) count[w]++
    let lo = 1
    let hi = limit
    let left = people.length
    let boats = 0
    while (left > 0) {
        while (count[hi] === 0) hi--
        count[hi]-- // người nặng nhất còn lại
        left--
        boats++
        if (left === 0) break
        while (count[lo] === 0) lo++
        if (lo + hi <= limit) { // người nhẹ nhất còn lại đi chung
            count[lo]--
            left--
        }
    }
    return boats
}
```

```php
<?php
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
function bruteForce(array $people, int $limit): int {
    if (count($people) === 0) return 0;
    $first = $people[0];
    $rest = array_slice($people, 1);
    $best = 1 + bruteForce($rest, $limit); // đi một mình
    foreach ($rest as $j => $w) {
        if ($first + $w <= $limit) {
            $others = $rest;
            array_splice($others, $j, 1); // mảng PHP truyền theo giá trị: $rest không đổi
            $best = min($best, 1 + bruteForce($others, $limit));
        }
    }
    return $best;
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
function numRescueBoats(array $people, int $limit): int {
    sort($people); // sắp bản sao: mảng được truyền theo giá trị
    $i = 0;
    $j = count($people) - 1;
    $boats = 0;
    while ($i <= $j) {
        if ($people[$i] + $people[$j] <= $limit) $i++; // người nhẹ nhất đi chung
        $j--; // người nặng nhất luôn đi
        $boats++;
    }
    return $boats;
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
function numRescueBoatsCounting(array $people, int $limit): int {
    $count = array_fill(0, $limit + 1, 0);
    foreach ($people as $w) $count[$w]++;
    $lo = 1;
    $hi = $limit;
    $left = count($people);
    $boats = 0;
    while ($left > 0) {
        while ($count[$hi] === 0) $hi--;
        $count[$hi]--; // người nặng nhất còn lại
        $left--;
        $boats++;
        if ($left === 0) break;
        while ($count[$lo] === 0) $lo++;
        if ($lo + $hi <= $limit) { // người nhẹ nhất còn lại đi chung
            $count[$lo]--;
            $left--;
        }
    }
    return $boats;
}
```

```rust
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
fn brute_force(people: &[i32], limit: i32) -> i32 {
    let Some((&first, rest)) = people.split_first() else {
        return 0;
    };
    let mut best = 1 + brute_force(rest, limit); // đi một mình
    for j in 0..rest.len() {
        if first + rest[j] <= limit {
            let mut others = rest.to_vec();
            others.remove(j);
            best = best.min(1 + brute_force(&others, limit));
        }
    }
    best
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
fn num_rescue_boats(people: &[i32], limit: i32) -> i32 {
    let mut p = people.to_vec();
    p.sort_unstable();
    // dùng i32 có dấu cho j: với usize, j - 1 khi j = 0 sẽ tràn
    let (mut i, mut j, mut boats) = (0i32, p.len() as i32 - 1, 0);
    while i <= j {
        if p[i as usize] + p[j as usize] <= limit {
            i += 1; // người nhẹ nhất đi chung
        }
        j -= 1; // người nặng nhất luôn đi
        boats += 1;
    }
    boats
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
fn num_rescue_boats_counting(people: &[i32], limit: i32) -> i32 {
    let mut count = vec![0usize; limit as usize + 1];
    for &w in people {
        count[w as usize] += 1;
    }
    let (mut lo, mut hi) = (1usize, limit as usize);
    let (mut left, mut boats) = (people.len(), 0);
    while left > 0 {
        while count[hi] == 0 {
            hi -= 1;
        }
        count[hi] -= 1; // người nặng nhất còn lại
        left -= 1;
        boats += 1;
        if left == 0 {
            break;
        }
        while count[lo] == 0 {
            lo += 1;
        }
        if (lo + hi) as i32 <= limit {
            // người nhẹ nhất còn lại đi chung
            count[lo] -= 1;
            left -= 1;
        }
    }
    boats
}
```

Mỗi file kiểm 9 ca. Bảy ca cố định gồm hai ví dụ ở trên, một người duy nhất, `[1, 1, 2, 2]` (bẫy ghép hai người nhẹ) và `[10, 9, 2, 1]` với `limit = 11` (bẫy sắp xếp theo chuỗi). Ca thứ tám đòi ba cách khớp nhau trên 300 mảng ngẫu nhiên tới 8 người. Ca thứ chín đòi cách 2 và cách 3 khớp nhau trên 50.000 người với `limit = 30.000`. Kết quả của cả bảy ngôn ngữ:

```text
9/9 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
n=10: vét cạn 21362 lời gọi, 2.1 ms; hai con trỏ 5 bước
n=12: vét cạn 315516 lời gọi, 7.2 ms; hai con trỏ 6 bước
n=14: vét cạn 5383622 lời gọi, 95.6 ms; hai con trỏ 7 bước
```

## Hiểu lầm và bẫy hay gặp

- **Ghép hai người nhẹ nhất với nhau.** `[1, 1, 2, 2]`, `limit = 3`: ghép `{1, 1}` để lại `{2}`, `{2}`, tổng 3 thuyền thay vì 2. Người nhẹ phải dành cho người nặng.
- **Nghĩ một thuyền chở được ba người nếu vừa cân.** Đề giới hạn hai người. Với `[1, 1, 1]` và `limit = 3`, đáp án là 2, không phải 1.
- **Dừng vòng lặp ở `i < j`.** Khi còn đúng một người ở giữa, `i < j` sai và người đó bị bỏ quên. Điều kiện phải là `i <= j`.
- **JavaScript `sort()` không có hàm so sánh.** Nó so các số như chuỗi, nên `[10, 9, 2, 1]` thành `[1, 10, 2, 9]`. Hai con trỏ chạy trên thứ tự đó cho 3 thuyền thay vì 2 với `limit = 11`. Luôn viết `sort((a, b) => a - b)`.
- **Sắp tại chỗ làm đổi mảng của người gọi.** `people.sort()` trong Python, `Arrays.sort` trong Java hay `slices.Sort` trong Go đều sửa mảng gốc. Code ở đây sắp một bản sao. PHP truyền mảng theo giá trị nên `sort` chỉ đổi bản sao trong hàm, nhưng `sort` trả về `true`, không trả về mảng: `$p = sort($people)` là lỗi.
- **Go `append(rest[:j], rest[j+1:]...)` ghi đè lên `rest`.** Hai lát cắt chung mảng nền, nên lời gọi tiếp theo trong vòng lặp đọc phải dữ liệu đã bị dịch. Bản vét cạn tạo lát cắt mới trước khi nối.
- **Rust chỉ số `usize` trừ về âm.** Với một người, `j = 0` rồi `j -= 1` tràn: panic ở bản debug, quay vòng thành số rất lớn ở bản release. Bản Rust dùng `i32` cho hai con trỏ.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao chọn người nặng nhất làm mốc chứ không phải người nhẹ nhất?
> Người nhẹ nhất đi chung được với nhiều người, nên không biết nên ghép với ai. Người nặng nhất có ít lựa chọn nhất: hoặc đi với người nhẹ nhất, hoặc đi một mình. Lựa chọn của anh ta bị ép, nên làm trước là an toàn.

> [!question]- `[5, 1, 4, 2]` với `limit = 6` cần mấy thuyền?
> Sắp thành `[1, 2, 4, 5]`. 5 đi với 1 (tổng 6), 4 đi với 2 (tổng 6). Hai thuyền.

> [!question]- Trong lý lẽ đổi chỗ, vì sao thuyền `{X, Y}` mới chắc chắn vừa tải?
> X từng đi với H nên `X + H ≤ limit`. Y không nặng hơn H, vì H là người nặng nhất. Vậy `X + Y ≤ X + H ≤ limit`.

> [!question]- Khi nào cách đếm nhanh hơn cách sắp xếp?
> Khi `limit` nhỏ so với `n log n`. Ở giới hạn của đề, n = 5 · 10⁴ và `limit` = 3 · 10⁴, nên đếm tốn khoảng 8 · 10⁴ bước, còn sắp xếp khoảng 8 · 10⁵ phép so. Nếu `limit` lên tới 10⁹ thì mảng đếm quá lớn và phải quay về sắp xếp.

## Tham khảo

- [LeetCode 881, Boats to Save People](https://leetcode.com/problems/boats-to-save-people/)
- [Kleinberg và Tardos, Greedy Algorithms I (slide của Kevin Wayne)](https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf), phần lý lẽ đổi chỗ
- [MDN, Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
- [Go blog, Go Slices: usage and internals](https://go.dev/blog/slices-intro)
