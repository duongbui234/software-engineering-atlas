---
title: "First Missing Positive"
description: "Tìm số nguyên dương nhỏ nhất không có trong mảng, trong O(n) thời gian và O(1) bộ nhớ phụ: đáp án chỉ nằm trong [1, n + 1], nên mỗi ô của chính mảng đủ làm chỗ đánh dấu cho một số."
date: 2026-12-09
tags: [algorithms, neetcode, arrays, in-place]
type: problem
lc: 41
level: advanced
draft: false
sources:
  - https://leetcode.com/problems/first-missing-positive/
  - https://docs.python.org/3/reference/simple_stmts.html#assignment-statements
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
---

> [!tldr] Đọc nhanh
> - Mảng n số thì đáp án luôn nằm trong `[1, n + 1]`: n số lấp được nhiều nhất n chỗ `1..n`. Số âm, số 0 và số lớn hơn n không bao giờ là thứ cần tìm.
> - Sắp xếp rồi đếm lên tốn O(n log n). Bỏ vào tập băm thì O(n) nhưng tốn O(n) bộ nhớ. Đề đòi O(n) **và** O(1) bộ nhớ phụ.
> - Cách chính: [[concepts/cyclic-sort|cyclic sort]]. Đổi chỗ để số v nằm ở ô `v − 1`, rồi tìm ô đầu tiên không giữ đúng số của nó. Mỗi lần đổi chỗ đặt xong ít nhất một số, nên tổng cộng không quá n lần đổi.
> - Bẫy lớn nhất là số trùng: điều kiện dừng phải hỏi "ô đích đã giữ đúng v chưa?", không phải "ô i có đúng chưa?". Hỏi sai thì vòng lặp quay mãi.

> [!info] Bối cảnh
> Đây là bài LeetCode 41, thuộc [[posts/2026-12-09-neetcode-in-place-sorting|ga 08: Sắp xếp và đổi chỗ tại chỗ]] trên **tuyến NeetCode: Mảng và chuỗi**. Ga này dạy cách sắp lại mảng ngay trên chính nó, không xin thêm mảng mới. Bài này dùng đúng ý đó: chỉ số của mảng làm "bảng băm" miễn phí. Bạn chỉ cần biết mảng, vòng lặp và phép đổi chỗ hai phần tử.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/hash-set|Hash Set]] (tập băm) trả lời "đã có số này chưa?" trong O(1) trung bình, đổi lại tốn bộ nhớ cho mỗi số.
> - [[concepts/sort-then-scan|Sort Then Scan]] là sắp xếp trước, rồi đi một lượt để đọc kết quả.
> - [[concepts/cyclic-sort|Cyclic Sort]] là đặt mỗi số v vào ô `v − 1` bằng cách đổi chỗ, khi giá trị nằm trong một khoảng biết trước.
> - [[concepts/space-time-tradeoff|Space-Time Tradeoff]] là đổi bộ nhớ lấy tốc độ hoặc ngược lại. Bài này ép bạn có cả hai mà không trả giá.
> - **Bộ nhớ phụ O(1)** nghĩa là ngoài mảng đầu vào chỉ được dùng vài biến. Sửa chính mảng đầu vào thì được phép.

## Hình dung trước: dãy tủ khóa có số

Một phòng thay đồ có đúng n tủ, đánh số 1 tới n. Có n người bước vào, mỗi người cầm một tấm thẻ ghi một số: có thẻ ghi 3, có thẻ ghi −1, có thẻ ghi 9000, có hai người cùng cầm thẻ số 2. Quản lý muốn biết: **số tủ nhỏ nhất không ai có thẻ** là số mấy?

Cách khéo không cần sổ ghi chép nào: mỗi người cầm thẻ số v trong `1..n` thì bỏ thẻ vào tủ số v. Nếu tủ v đang có thẻ của người khác thì hai người đổi thẻ cho nhau, và người kia lại đi tìm tủ cho thẻ mới. Thẻ âm, thẻ 0 hay thẻ lớn hơn n thì không có tủ, cứ để yên. Khi mọi người xong, quản lý đi dọc dãy tủ từ số 1: tủ đầu tiên không chứa đúng thẻ của nó là đáp án. Nếu tủ nào cũng đúng thì đáp án là n + 1.

| Đời thường | Khái niệm |
|---|---|
| Dãy n tủ đánh số 1..n | Các ô `0..n−1` của chính mảng |
| Thẻ ghi số v | Giá trị `nums[i]` |
| Bỏ thẻ v vào tủ v | Đặt v vào ô `v − 1` ([[concepts/cyclic-sort\|cyclic sort]]) |
| Đổi thẻ với người đang chiếm tủ | Đổi chỗ `nums[i]` và `nums[v − 1]` |
| Thẻ âm, 0 hoặc quá n | Giá trị ngoài `[1, n]`, bỏ qua |
| Tủ v đã có đúng thẻ v (thẻ trùng) | Dừng đổi chỗ, nếu không sẽ đổi mãi |
| Tủ đầu tiên chứa sai thẻ | Đáp án `i + 1` |
| Mọi tủ đều đúng | Đáp án `n + 1` |

```mermaid
flowchart TB
  A["Người ở tủ i<br/>đang cầm thẻ v"]
  B["v trong 1..n?"]
  C["Tủ v đã có<br/>đúng thẻ v?"]
  D["Đổi thẻ với tủ v,<br/>xét thẻ mới nhận"]
  E["Sang tủ i + 1"]
  A --> B
  B -- "không" --> E
  B -- "có" --> C
  C -- "có" --> E
  C -- "không" --> D
  D --> A
```

## Vấn đề: số dương nhỏ nhất vắng mặt

Cho mảng `nums` chưa sắp, độ dài n với 1 ≤ n ≤ 10⁵, mỗi phần tử là số nguyên 32 bit có dấu (từ −2³¹ tới 2³¹ − 1), có thể trùng nhau. Trả về số nguyên dương nhỏ nhất không xuất hiện trong mảng. Đề đòi thời gian O(n) và bộ nhớ phụ O(1). [Đề gốc LeetCode 41](https://leetcode.com/problems/first-missing-positive/)

Với `[3, 4, −1, 1]`, các số dương có mặt là 1, 3, 4, nên đáp án là 2. Với `[7, 8, 9]`, số 1 đã vắng, đáp án là 1. Với `[1, 2, 3]`, mọi số từ 1 tới 3 có đủ, đáp án là 4.

Mình từng nghĩ phải nhìn cả khoảng số khổng lồ từ 1 tới 2³¹. Hóa ra không cần. Mảng có n số thì lấp được nhiều nhất n chỗ trong `1, 2, …, n`. Vậy trong n + 1 số `1..n+1` chắc chắn có ít nhất một số vắng, và đáp án nằm trong `[1, n + 1]`. Một số lớn hơn n không bao giờ "chặn" được đáp án, nên vứt nó đi cũng không sao. Khoảng cần quan tâm vừa đúng bằng số ô của mảng, và đó là chìa khóa của cả bài.

## Cơ chế

### Cách 1: sắp xếp rồi đếm lên

Sắp mảng tăng dần, giữ biến `want = 1` là số dương nhỏ nhất chưa gặp. Đi từ trái sang: gặp đúng `want` thì tăng `want`. Số âm, số trùng và số lớn hơn `want` đều bỏ qua. Hết mảng thì `want` là đáp án.

Vì sao số lớn hơn `want` bỏ qua được? Mảng đã sắp, nên nếu gặp một số lớn hơn `want` mà chưa thấy `want`, thì `want` không còn xuất hiện ở phía sau nữa. Từ đó `want` không bao giờ tăng lại. Số trùng cũng tự xử lý: lần gặp thứ hai, `want` đã lớn hơn nó.

Thời gian O(n log n), bộ nhớ tùy hàm sắp (thường O(log n) tới O(n)). Đúng, nhưng chưa đạt O(n).

### Cách 2: tập băm

Bỏ mọi số vào một [[concepts/hash-set|tập băm]], rồi hỏi lần lượt 1, 2, 3, … Số đầu tiên không có trong tập là đáp án. Nhờ giới hạn `[1, n + 1]`, vòng hỏi chạy nhiều nhất n + 1 lần.

Thời gian O(n) trung bình, bộ nhớ O(n). Nhanh, nhưng phạm luật "bộ nhớ phụ O(1)".

### Cách 3: đặt mỗi số vào ô của nó (cyclic sort)

Ý tưởng của dãy tủ khóa. Mảng có n ô, đáp án chỉ cần biết số `1..n` nào có mặt, nên ô `v − 1` dùng làm chỗ cất số v. Với mỗi ô i, lặp:

1. Gọi `v = nums[i]`. Nếu v nằm ngoài `[1, n]` thì thôi, sang ô kế.
2. Nếu ô `v − 1` đã giữ đúng v (`nums[v − 1] == v`) thì cũng thôi. Trường hợp này gồm cả lúc i chính là `v − 1`, và lúc v là số trùng.
3. Còn lại thì đổi chỗ `nums[i]` với `nums[v − 1]`. Giờ v đã nằm đúng chỗ, và ô i nhận một số mới cần xét tiếp, nên quay lại bước 1 **mà không tăng i**.

Xong vòng đặt thì đi lại từ đầu: ô i đầu tiên có `nums[i] ≠ i + 1` cho đáp án `i + 1`. Nếu mọi ô đều đúng thì đáp án là `n + 1`.

Vòng `while` nằm trong vòng `for` trông như O(n²), nhưng không phải. Mỗi lần đổi chỗ đặt một số v vào đúng ô `v − 1` của nó. Số đó sẽ không bao giờ bị dời đi nữa, vì muốn dời thì ô `v − 1` phải đang giữ sai số. Có n ô, nên tổng số lần đổi chỗ trong cả bài không quá n. Cộng với n lượt của vòng `for`, tổng thời gian là O(n). Bộ nhớ phụ là vài biến, tức O(1).

Chạy tay với `[3, 4, −1, 1]` (n = 4):

| Bước | i | Việc làm | Mảng sau bước |
|---|---|---|---|
| 1 | 0 | 3 thuộc về ô 2, ô 2 đang giữ −1: đổi | `[−1, 4, 3, 1]` |
| 2 | 0 | −1 ngoài `[1, 4]`: sang ô kế | `[−1, 4, 3, 1]` |
| 3 | 1 | 4 thuộc về ô 3, ô 3 đang giữ 1: đổi | `[−1, 1, 3, 4]` |
| 4 | 1 | 1 thuộc về ô 0, ô 0 đang giữ −1: đổi | `[1, −1, 3, 4]` |
| 5 | 1 | −1 ngoài khoảng: sang ô kế | `[1, −1, 3, 4]` |
| 6 | 2, 3 | 3 và 4 đã đúng chỗ | `[1, −1, 3, 4]` |
| 7 | quét | ô 1 giữ −1, không phải 2 | đáp án **2** |

```mermaid
flowchart TB
  S["[3, 4, −1, 1]"]
  A["đổi 3 về ô 2<br/>[−1, 4, 3, 1]"]
  B["đổi 4 về ô 3<br/>[−1, 1, 3, 4]"]
  C["đổi 1 về ô 0<br/>[1, −1, 3, 4]"]
  D["quét: ô 1 không<br/>giữ 2"]
  E["đáp án 2"]
  S --> A --> B --> C --> D --> E
```

### Cách 4: đánh dấu bằng dấu âm

Một cách khác cũng O(n) và O(1): dùng **dấu** của `nums[v − 1]` làm cờ "số v có mặt", thay vì dời số v về ô đó. Số 0 và số âm không mang được cờ này, nên phải dọn trước:

1. Đổi mọi số ngoài `[1, n]` thành `n + 1`. Giờ mọi ô đều dương.
2. Với mỗi ô, lấy `v = |nums[i]|` (trị tuyệt đối, vì ô có thể đã bị đổi dấu). Nếu `v ≤ n` thì làm âm ô `v − 1`. Viết `−|…|` để số trùng không làm dấu lật về dương.
3. Ô đầu tiên còn dương ở vị trí i cho đáp án `i + 1`. Không có ô dương thì đáp án là `n + 1`.

Cách này không đổi chỗ, chỉ ghi đè. Nó đi ba lượt thẳng, nên dễ chứng minh hơn cách 3: không có vòng `while` nào cần lập luận về tổng số lần lặp.

| Cách | Thời gian | Bộ nhớ phụ | Sửa mảng đầu vào? |
|---|---|---|---|
| Sắp xếp rồi đếm | O(n log n) | O(log n) tới O(n) | tùy (bản trong bài sắp một bản sao) |
| Tập băm | O(n) trung bình | O(n) | không |
| Cyclic sort | O(n) | O(1) | có, đổi chỗ |
| Đánh dấu bằng dấu âm | O(n) | O(1) | có, ghi đè giá trị |

### Đo: bốn cách với n = 10⁵

Đoạn đo cuối `solution.ts`, Node 24. Đầu vào là một hoán vị ngẫu nhiên của `1..10⁵` có một số bị thay bằng −1. Mỗi cách chạy 20 lần trên bản sao của mảng, thời gian gồm cả bước sao chép:

| Cách | Thời gian mỗi lần |
|---|---|
| Sắp xếp rồi đếm | khoảng 26 ms |
| Tập băm | khoảng 6,4 ms |
| Cyclic sort | khoảng 2,3 ms |
| Đánh dấu bằng dấu âm | khoảng 0,9 ms |

Sắp xếp chậm nhất vì nó làm O(n log n) phép so qua một hàm so sánh. Tập băm phải băm và cấp phát cho 10⁵ khóa. Hai cách tại chỗ chỉ đọc ghi mảng số liền nhau. Dấu âm nhanh hơn cyclic sort ở lần đo này vì nó chỉ ghi đè, còn cyclic sort đổi chỗ qua lại giữa các ô xa nhau. Đây là một lần đo trên một máy, đừng đọc nó như một quy luật.

## Ví dụ chạy được

[TypeScript](../code/neetcode-first-missing-positive/solution.ts) · [Python](../code/neetcode-first-missing-positive/solution.py) · [Go](../code/neetcode-first-missing-positive/solution.go) · [Java](../code/neetcode-first-missing-positive/solution.java) · [JavaScript](../code/neetcode-first-missing-positive/solution.js) · [PHP](../code/neetcode-first-missing-positive/solution.php) · [Rust](../code/neetcode-first-missing-positive/solution.rs)

```ts
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
function firstMissingSort(nums: number[]): number {
    const a = [...nums].sort((x, y) => x - y)
    let want = 1
    for (const v of a) {
        if (v === want) want++
    }
    return want
}

// Cách 2: tập băm. Bỏ hết số vào Set rồi hỏi 1, 2, 3… tới n + 1.
function firstMissingSet(nums: number[]): number {
    const seen = new Set(nums)
    let want = 1
    while (seen.has(want)) want++
    return want
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
function firstMissingPositive(nums: number[]): number {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
            const j = nums[i] - 1
            ;[nums[i], nums[j]] = [nums[j], nums[i]]
        }
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] !== i + 1) return i + 1
    }
    return n + 1
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
function firstMissingSign(nums: number[]): number {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        if (nums[i] <= 0 || nums[i] > n) nums[i] = n + 1
    }
    for (let i = 0; i < n; i++) {
        const v = Math.abs(nums[i])
        if (v <= n) nums[v - 1] = -Math.abs(nums[v - 1])
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] > 0) return i + 1
    }
    return n + 1
}
```

```python
# Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
# gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
def first_missing_sort(nums: list[int]) -> int:
    want = 1
    for v in sorted(nums):
        if v == want:
            want += 1
    return want


# Cách 2: tập băm. Bỏ hết số vào set rồi hỏi 1, 2, 3… tới n + 1.
def first_missing_set(nums: list[int]) -> int:
    seen = set(nums)
    want = 1
    while want in seen:
        want += 1
    return want


# Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
# Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
# (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
def first_missing_positive(nums: list[int]) -> int:
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            j = nums[i] - 1  # tính j trước; viết nums[i], nums[nums[i]-1] = … sẽ gán sai ô
            nums[i], nums[j] = nums[j], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1


# Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
# rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
def first_missing_sign(nums: list[int]) -> int:
    n = len(nums)
    for i in range(n):
        if nums[i] <= 0 or nums[i] > n:
            nums[i] = n + 1
    for i in range(n):
        v = abs(nums[i])
        if v <= n:
            nums[v - 1] = -abs(nums[v - 1])
    for i in range(n):
        if nums[i] > 0:
            return i + 1
    return n + 1
```

```go
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
func firstMissingSort(nums []int) int {
	a := slices.Clone(nums)
	slices.Sort(a)
	want := 1
	for _, v := range a {
		if v == want {
			want++
		}
	}
	return want
}

// Cách 2: tập băm. Bỏ hết số vào map rồi hỏi 1, 2, 3… tới n + 1.
func firstMissingSet(nums []int) int {
	seen := make(map[int]struct{}, len(nums))
	for _, v := range nums {
		seen[v] = struct{}{}
	}
	want := 1
	for {
		if _, ok := seen[want]; !ok {
			return want
		}
		want++
	}
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng for quay mãi.
func firstMissingPositive(nums []int) int {
	n := len(nums)
	for i := 0; i < n; i++ {
		for nums[i] >= 1 && nums[i] <= n && nums[nums[i]-1] != nums[i] {
			j := nums[i] - 1
			nums[i], nums[j] = nums[j], nums[i]
		}
	}
	for i := 0; i < n; i++ {
		if nums[i] != i+1 {
			return i + 1
		}
	}
	return n + 1
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
func firstMissingSign(nums []int) int {
	n := len(nums)
	abs := func(x int) int {
		if x < 0 {
			return -x
		}
		return x
	}
	for i := range nums {
		if nums[i] <= 0 || nums[i] > n {
			nums[i] = n + 1
		}
	}
	for i := range nums {
		v := abs(nums[i])
		if v <= n {
			nums[v-1] = -abs(nums[v-1])
		}
	}
	for i := range nums {
		if nums[i] > 0 {
			return i + 1
		}
	}
	return n + 1
}
```

```java
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
static int firstMissingSort(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    int want = 1;
    for (int v : a) {
        if (v == want) want++;
    }
    return want;
}

// Cách 2: tập băm. Bỏ hết số vào HashSet rồi hỏi 1, 2, 3… tới n + 1.
static int firstMissingSet(int[] nums) {
    HashSet<Integer> seen = new HashSet<>();
    for (int v : nums) seen.add(v);
    int want = 1;
    while (seen.contains(want)) want++;
    return want;
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
static int firstMissingPositive(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int j = nums[i] - 1;
            int tmp = nums[i];
            nums[i] = nums[j];
            nums[j] = tmp;
        }
    }
    for (int i = 0; i < n; i++) {
        if (nums[i] != i + 1) return i + 1;
    }
    return n + 1;
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
static int firstMissingSign(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        if (nums[i] <= 0 || nums[i] > n) nums[i] = n + 1;
    }
    for (int i = 0; i < n; i++) {
        int v = Math.abs(nums[i]);
        if (v <= n) nums[v - 1] = -Math.abs(nums[v - 1]);
    }
    for (int i = 0; i < n; i++) {
        if (nums[i] > 0) return i + 1;
    }
    return n + 1;
}
```

```js
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
function firstMissingSort(nums) {
    // phải truyền hàm so sánh: sort() mặc định so chuỗi, "10" đứng trước "9"
    const a = [...nums].sort((x, y) => x - y)
    let want = 1
    for (const v of a) {
        if (v === want) want++
    }
    return want
}

// Cách 2: tập băm. Bỏ hết số vào Set rồi hỏi 1, 2, 3… tới n + 1.
function firstMissingSet(nums) {
    const seen = new Set(nums)
    let want = 1
    while (seen.has(want)) want++
    return want
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
function firstMissingPositive(nums) {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
            const j = nums[i] - 1 // tính j trước: đổi chỗ xong thì nums[i] đã khác
            ;[nums[i], nums[j]] = [nums[j], nums[i]]
        }
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] !== i + 1) return i + 1
    }
    return n + 1
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
function firstMissingSign(nums) {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        if (nums[i] <= 0 || nums[i] > n) nums[i] = n + 1
    }
    for (let i = 0; i < n; i++) {
        const v = Math.abs(nums[i])
        if (v <= n) nums[v - 1] = -Math.abs(nums[v - 1])
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] > 0) return i + 1
    }
    return n + 1
}
```

```php
<?php
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
function firstMissingSort(array $nums): int {
    sort($nums); // mảng PHP truyền theo giá trị, nên bản gốc bên ngoài không đổi
    $want = 1;
    foreach ($nums as $v) {
        if ($v === $want) $want++;
    }
    return $want;
}

// Cách 2: tập băm. Dùng khóa của mảng PHP làm tập, rồi hỏi 1, 2, 3… tới n + 1.
function firstMissingSet(array $nums): int {
    $seen = array_flip($nums);
    $want = 1;
    while (isset($seen[$want])) $want++;
    return $want;
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
function firstMissingPositive(array $nums): int {
    $n = count($nums);
    for ($i = 0; $i < $n; $i++) {
        while ($nums[$i] >= 1 && $nums[$i] <= $n && $nums[$nums[$i] - 1] !== $nums[$i]) {
            $j = $nums[$i] - 1;
            [$nums[$i], $nums[$j]] = [$nums[$j], $nums[$i]];
        }
    }
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] !== $i + 1) return $i + 1;
    }
    return $n + 1;
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
function firstMissingSign(array $nums): int {
    $n = count($nums);
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] <= 0 || $nums[$i] > $n) $nums[$i] = $n + 1;
    }
    for ($i = 0; $i < $n; $i++) {
        $v = abs($nums[$i]);
        if ($v <= $n) $nums[$v - 1] = -abs($nums[$v - 1]);
    }
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] > 0) return $i + 1;
    }
    return $n + 1;
}
```

```rust
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
fn first_missing_sort(nums: &[i32]) -> i32 {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut want = 1;
    for v in a {
        if v == want {
            want += 1;
        }
    }
    want
}

// Cách 2: tập băm. Bỏ hết số vào HashSet rồi hỏi 1, 2, 3… tới n + 1.
fn first_missing_set(nums: &[i32]) -> i32 {
    let seen: HashSet<i32> = nums.iter().copied().collect();
    let mut want = 1;
    while seen.contains(&want) {
        want += 1;
    }
    want
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
fn first_missing_positive(nums: &mut Vec<i32>) -> i32 {
    let n = nums.len();
    for i in 0..n {
        // so với n bằng i64 để không ép một số âm sang usize
        while nums[i] >= 1 && (nums[i] as i64) <= n as i64 && nums[nums[i] as usize - 1] != nums[i] {
            let j = nums[i] as usize - 1;
            nums.swap(i, j); // swap của slice, không cần biến tạm
        }
    }
    for i in 0..n {
        if nums[i] != i as i32 + 1 {
            return i as i32 + 1;
        }
    }
    n as i32 + 1
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
fn first_missing_sign(nums: &mut Vec<i32>) -> i32 {
    let n = nums.len() as i32;
    for x in nums.iter_mut() {
        if *x <= 0 || *x > n {
            *x = n + 1;
        }
    }
    for i in 0..nums.len() {
        let v = nums[i].abs();
        if v <= n {
            let k = (v - 1) as usize;
            nums[k] = -nums[k].abs();
        }
    }
    for (i, &x) in nums.iter().enumerate() {
        if x > 0 {
            return i as i32 + 1;
        }
    }
    n + 1
}
```

Mỗi file kiểm 11 ca. Mười ca cố định gồm đáp án là 1, đáp án là n + 1, mảng một phần tử, số trùng (`[1, 1]`, `[2, 2, 2, 1]`), mảng toàn số không dương, và hai cực trị 32 bit. Ca thứ mười một sinh 500 mảng ngẫu nhiên có số âm, số 0 và số trùng bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi bốn cách cho cùng đáp án. Kết quả của cả bảy ngôn ngữ:

```text
11/11 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên (một lần chạy):

```text
n=100000, sắp xếp: 26.17 ms mỗi lần, đáp án 48981
n=100000, tập băm: 6.38 ms mỗi lần, đáp án 48981
n=100000, đặt vào ô: 2.29 ms mỗi lần, đáp án 48981
n=100000, dấu âm: 0.94 ms mỗi lần, đáp án 48981
11/11 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Điều kiện dừng so với chỉ số i.** Viết `while nums[i] != i + 1` thì `[1, 1]` quay mãi: ở ô 1, số 1 thuộc về ô 0, ô 0 cũng đang giữ 1, đổi chỗ hai số 1 không thay đổi gì. Phải hỏi `nums[nums[i] − 1] != nums[i]`.
- **Python đổi chỗ trong một dòng.** `nums[i], nums[nums[i] - 1] = nums[nums[i] - 1], nums[i]` trông đúng nhưng sai. Python tính vế phải trước, rồi gán từ trái sang phải. Sau khi gán `nums[i]`, biểu thức `nums[nums[i] - 1]` ở vế trái đọc giá trị **mới** của `nums[i]` và ghi vào sai ô. Mình chạy thử: `[3, 4, −1, 1]`, `[2, 1]` và `[2, 3, 1]` đều quay mãi. Tính `j = nums[i] - 1` trước rồi mới đổi.
- **Tăng i sau mỗi lần đổi.** Số vừa nhận về ô i cũng cần được đặt chỗ. Dùng `if` thay cho `while` thì có số bị bỏ quên ở sai ô, và bước quét trả đáp án quá nhỏ.
- **Đánh dấu bằng dấu âm mà quên dọn số 0 và số âm.** Số 0 không mang dấu âm được, còn số âm có sẵn thì bị hiểu nhầm là "đã đánh dấu". Bước đổi chúng thành `n + 1` là bắt buộc. Ở Java, `Math.abs(Integer.MIN_VALUE)` vẫn âm vì giá trị dương tương ứng tràn khỏi `int`. Bước dọn cũng xóa luôn số này trước khi gọi `abs`.
- **Lật dấu thay vì làm âm.** Viết `nums[v − 1] = -nums[v − 1]` thì số trùng lật dấu hai lần và trở lại dương, như thể v vắng mặt. Luôn ghi `-abs(...)`.
- **Quên đáp án n + 1.** Với `[1, 2, 3]`, bước quét không tìm thấy ô sai. Hàm phải trả `n + 1`, không phải n hay −1.
- **Rust ép số âm sang `usize`.** `nums[i] as usize` với `nums[i] = −1` cho một số rất lớn, và chỉ số đó làm chương trình dừng vì vượt mảng. Phải kiểm `nums[i] >= 1` trước khi ép. Phép `&&` dừng sớm nên điều kiện sau không bị tính.
- **JavaScript `sort()` không có hàm so sánh.** Mặc định nó so theo chuỗi, nên `[10, 9, 1]` thành `[1, 10, 9]`, và cách 1 trả sai. Luôn truyền `(a, b) => a - b`.
- **Sửa mảng đầu vào trong code thật.** Hai cách O(1) phá thứ tự của mảng người gọi đưa vào. LeetCode cho phép. Trong một hàm thư viện, hãy ghi rõ điều đó hoặc làm trên bản sao, và khi đó bộ nhớ phụ không còn là O(1).

## Câu hỏi tự kiểm tra

> [!question]- Vì sao đáp án không bao giờ lớn hơn n + 1?
> Mảng có n phần tử, nên có mặt nhiều nhất n số khác nhau trong `1..n+1`. Trong n + 1 số đó chắc chắn có ít nhất một số vắng, và số vắng nhỏ nhất là đáp án.

> [!question]- Vòng while trong cyclic sort chạy tổng cộng bao nhiêu lần đổi chỗ, nhiều nhất?
> Không quá n. Mỗi lần đổi chỗ đặt một số v vào ô `v − 1`, và số đó không bị dời đi nữa. Có n ô nên có nhiều nhất n lần như vậy, dù vòng while nằm trong vòng for.

> [!question]- Chạy cách 4 trên `[2, 2]`. Mảng trông thế nào sau mỗi lượt, và đáp án là gì?
> Lượt 1 không đổi gì vì 2 nằm trong `[1, 2]`. Lượt 2: ô 0 có v = 2, làm âm ô 1 thành `[2, −2]`. Ô 1 có v = 2, ô 1 đã âm, giữ `−2`. Lượt 3: ô 0 còn dương, nên đáp án là **1**.

> [!question]- Nếu đề cho phép O(n) bộ nhớ phụ, bạn chọn cách nào, và vì sao?
> Tập băm. Nó không sửa đầu vào, dễ đọc, và vẫn O(n) trung bình. Hai cách tại chỗ chỉ đáng dùng khi bộ nhớ thật sự bị giới hạn, hoặc khi đề bắt buộc.

## Tham khảo

- [LeetCode 41: First Missing Positive](https://leetcode.com/problems/first-missing-positive/)
- [Python Language Reference: Assignment statements](https://docs.python.org/3/reference/simple_stmts.html#assignment-statements). Thứ tự gán từ trái sang phải giải thích bẫy đổi chỗ trong một dòng.
- [MDN: Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
