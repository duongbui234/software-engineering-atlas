---
title: "Sort Colors"
description: "Sắp một mảng chỉ có 0, 1, 2 ngay tại chỗ: đếm rồi ghi lại trong hai lượt, hoặc chia cờ Hà Lan trong một lượt với ba con trỏ, và vì sao không được tiến i sau khi đổi với hi."
date: 2026-12-09
tags: [algorithms, neetcode, sorting, two-pointers]
type: problem
lc: 75
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/sort-colors/
  - https://algs4.cs.princeton.edu/23quicksort/
  - https://en.wikipedia.org/wiki/Dutch_national_flag_problem
---

> [!tldr] Đọc nhanh
> - Mảng chỉ có ba giá trị 0, 1, 2 (đỏ, trắng, xanh). Sắp ngay trên mảng, không dùng hàm sắp có sẵn.
> - Cách dễ nhất là **đếm rồi ghi lại**: một lượt đếm số 0, 1, 2, lượt sau ghi đè mảng. O(n) thời gian, O(1) bộ nhớ phụ, nhưng đi mảng hai lần.
> - Cách một lượt là **cờ Hà Lan** của Dijkstra với ba con trỏ `lo`, `i`, `hi`: gặp 0 thì đổi về đầu, gặp 2 thì đổi ra cuối, gặp 1 thì để yên.
> - Bẫy duy nhất: sau khi đổi với `hi`, **không được tiến `i`**, vì số vừa đổi về chưa được xét. Bản tiến `i` biến `[1, 2, 0]` thành `[1, 0, 2]`.

> [!info] Bối cảnh
> Đây là bài LeetCode 75, thuộc [[posts/2026-12-09-neetcode-in-place-sorting|ga 08: Sắp xếp và đổi chỗ tại chỗ]] trên **tuyến NeetCode: Mảng và chuỗi**. Bài này là phiên bản thu nhỏ của bước chia ba phần trong quicksort ở [[problems/sort-an-array|Sort an Array]], với chốt cố định là 1. Bạn chỉ cần biết mảng, vòng lặp và phép đổi chỗ hai phần tử.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tại chỗ** (in-place) là sửa ngay mảng đầu vào, chỉ dùng thêm vài biến.
> - [[concepts/counting-array|Mảng đếm]] (counting array) là mảng nhỏ đánh chỉ số bằng chính giá trị. Ở đây nó chỉ có ba ô, đếm số 0, số 1 và số 2.
> - [[concepts/three-way-partition|Phân hoạch ba phần]] là chia mảng thành ba khúc nhỏ hơn, bằng và lớn hơn một chốt trong một lượt. Dijkstra gọi nó là bài toán "cờ Hà Lan" vì lá cờ có ba sọc đỏ, trắng, xanh.
> - [[concepts/loop-invariant|Bất biến vòng lặp]] là điều đúng trước và sau mỗi vòng. Ở đây nó nói mỗi khúc của mảng đang chứa gì.
> - [[concepts/two-pointers|Hai con trỏ]] là hai chỉ số đi trên cùng một mảng. Bài này dùng tới ba.

## Hình dung trước: xếp áo ba màu trên giá treo

Một nhân viên cửa hàng có một giá treo dài, áo đỏ, trắng, xanh treo lẫn lộn. Nhân viên phải dồn áo đỏ về đầu giá, xanh về cuối giá, trắng ở giữa. Mỗi lần chỉ được đổi chỗ hai móc áo cho nhau.

Nhân viên dùng hai tấm bìa và một ngón tay. Tấm bìa trái đánh dấu chỗ hết khu đỏ, tấm bìa phải đánh dấu chỗ bắt đầu khu xanh, ngón tay chỉ vào chiếc áo đang xem. Gặp áo đỏ thì đổi nó với chiếc ngay sau bìa trái, rồi dời bìa trái và ngón tay. Gặp áo xanh thì đổi nó với chiếc ngay trước bìa phải, rồi dời bìa phải. Ngón tay **chưa được đi tiếp**, vì chiếc áo vừa đổi về từ cuối giá chưa ai nhìn. Gặp áo trắng thì để yên và đi tiếp. Khi ngón tay chạm bìa phải thì xong.

| Đời thường | Khái niệm |
|---|---|
| Áo đỏ, trắng, xanh | Giá trị 0, 1, 2 |
| Tấm bìa trái: hết khu đỏ | Con trỏ `lo` |
| Ngón tay: áo đang xem | Con trỏ `i` |
| Tấm bìa phải: đầu khu xanh | Con trỏ `hi` |
| Đổi chỗ hai móc áo | Đổi hai phần tử |
| Chiếc vừa đổi về từ cuối giá chưa ai nhìn | Không tiến `i` sau khi đổi với `hi` |
| Ngón tay chạm bìa phải | Điều kiện dừng `i > hi` |

```mermaid
flowchart TB
  A["Ngón tay i<br/>chạm bìa phải hi?"]
  Z["Xong"]
  B["Áo đỏ (0)?"]
  C["Đổi với lo<br/>dời lo và i"]
  D["Áo xanh (2)?"]
  E["Đổi với hi, dời hi<br/>i đứng yên"]
  F["Áo trắng (1):<br/>dời i"]
  A -- "đã vượt" --> Z
  A -- "chưa" --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
```

## Vấn đề: sắp ba màu ngay tại chỗ

Cho mảng `nums` dài từ 1 tới 300, mỗi phần tử là 0, 1 hoặc 2. Sắp mảng **tại chỗ** để mọi số 0 đứng trước, rồi tới mọi số 1, rồi mọi số 2. Không dùng hàm sắp có sẵn. Câu hỏi nâng cao: làm trong một lượt với O(1) bộ nhớ phụ. [Đề gốc LeetCode 75](https://leetcode.com/problems/sort-colors/)

Với `[2, 0, 2, 1, 1, 0]` đáp án là `[0, 0, 1, 1, 2, 2]`. Với `[2, 0, 1]` đáp án là `[0, 1, 2]`.

Mình từng nghĩ hai con trỏ (đầu và cuối) là đủ, giống phân hoạch của quicksort. Nhưng hai con trỏ chỉ chia được thành hai khúc. Ba giá trị cần ba khúc, nên cần thêm một biên nữa.

## Cơ chế

### Cách 1: gọi hàm sắp (để so)

Gọi hàm sắp có sẵn thì xong ngay, O(n log n). Đề cấm cách này, và nó cũng bỏ phí thông tin "chỉ có ba giá trị".

### Cách 2: đếm rồi ghi lại

1. Đi mảng một lượt, đếm vào `count[0]`, `count[1]`, `count[2]`.
2. Ghi đè mảng: `count[0]` số 0, rồi `count[1]` số 1, rồi `count[2]` số 2.

Thời gian O(n), hai lượt. Bộ nhớ phụ O(1), vì mảng đếm luôn chỉ có ba ô. Đây là counting sort với khoảng giá trị bằng 3. Cách này đúng và đơn giản, nhưng không trả lời câu hỏi nâng cao "một lượt". Nó cũng chỉ dùng được khi phần tử *là* giá trị: nếu mỗi phần tử là một bản ghi có khóa màu (đơn hàng kèm mức ưu tiên), ghi lại số 0 không khôi phục được bản ghi.

### Cách 3: cờ Hà Lan, một lượt

Ba con trỏ chia mảng thành bốn khúc. [[concepts/loop-invariant|Bất biến]] đúng trước mỗi vòng:

| Khúc | Chứa |
|---|---|
| `nums[0..lo)` | toàn 0 |
| `nums[lo..i)` | toàn 1 |
| `nums[i..hi]` | chưa xét |
| `nums(hi..n)` | toàn 2 |

Khởi đầu `lo = 0`, `i = 0`, `hi = n − 1`: khúc "chưa xét" là cả mảng, ba khúc kia rỗng, nên bất biến đúng. Mỗi vòng xét `nums[i]`:

- **0:** đổi `nums[i]` với `nums[lo]`. Ô `lo` là số 1 đầu tiên của khúc giữa (hoặc chính `i` khi khúc giữa rỗng), nên sau khi đổi, số 0 vào cuối khúc đỏ, số 1 vào cuối khúc trắng. Tiến cả `lo` và `i`.
- **2:** đổi `nums[i]` với `nums[hi]`, lùi `hi`. Số đổi về ô `i` đến từ khúc chưa xét, chưa ai biết nó là gì. Vì vậy `i` **đứng yên** để vòng sau xét nó.
- **1:** đã đúng chỗ (cuối khúc trắng), chỉ tiến `i`.

Mỗi vòng hoặc tiến `i`, hoặc lùi `hi`, nên khúc chưa xét co ít nhất một ô mỗi vòng. Vòng lặp dừng khi `i > hi`, lúc khúc chưa xét rỗng, và bất biến khi đó nói mảng đã sắp. Tổng số vòng tối đa là n, số lần đổi chỗ tối đa cũng là n.

```mermaid
flowchart TB
  S["[1, 2, 0]<br/>lo=0, i=0, hi=2"]
  A["nums[0]=1: tiến i<br/>lo=0, i=1, hi=2"]
  B["nums[1]=2: đổi với hi<br/>[1, 0, 2], hi=1, i vẫn 1"]
  C["nums[1]=0: đổi với lo<br/>[0, 1, 2], lo=1, i=2"]
  D["i=2 > hi=1: dừng<br/>[0, 1, 2]"]
  S --> A --> B --> C --> D
```

Ca `[1, 2, 0]` cho thấy vì sao `i` phải đứng yên. Ở bước thứ hai, số 0 từ cuối mảng đổi về ô 1. Nếu `i` tiến lên 2 thì vòng lặp dừng ngay (`i > hi`), số 0 bị kẹt ở giữa và kết quả là `[1, 0, 2]`.

| Cách | Thời gian | Số lượt | Bộ nhớ phụ | Dùng được với bản ghi? |
|---|---|---|---|---|
| Hàm sắp có sẵn | O(n log n) | nhiều | tùy ngôn ngữ | có |
| Đếm rồi ghi lại | O(n) | 2 | O(1) | không |
| Cờ Hà Lan | O(n) | 1 | O(1) | có, nhưng không ổn định |

Với n ≤ 300, cả hai cách O(n) chỉ tốn vài trăm phép tính, nên bài này không có khác biệt đáng đo về thời gian. Khác biệt thật là số lượt và việc cách 3 di chuyển cả phần tử chứ không viết lại giá trị.

## Ví dụ chạy được

[TypeScript](../code/neetcode-sort-colors/solution.ts) · [Python](../code/neetcode-sort-colors/solution.py) · [Go](../code/neetcode-sort-colors/solution.go) · [Java](../code/neetcode-sort-colors/solution.java) · [JavaScript](../code/neetcode-sort-colors/solution.js) · [PHP](../code/neetcode-sort-colors/solution.php) · [Rust](../code/neetcode-sort-colors/solution.rs)

```ts
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
function sortColorsCounting(nums: number[]): void {
    const count = [0, 0, 0]
    for (const x of nums) count[x]++
    let k = 0
    for (let color = 0; color < 3; color++) {
        for (let c = 0; c < count[color]; c++) nums[k++] = color
    }
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi] chưa xét, nums(hi..n) toàn 2.
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
function sortColors(nums: number[]): void {
    let lo = 0, i = 0, hi = nums.length - 1
    while (i <= hi) {
        if (nums[i] === 0) {
            ;[nums[lo], nums[i]] = [nums[i], nums[lo]]
            lo++
            i++
        } else if (nums[i] === 2) {
            ;[nums[i], nums[hi]] = [nums[hi], nums[i]]
            hi--
        } else {
            i++
        }
    }
}
```

```python
# Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
# theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
def sort_colors_counting(nums: list[int]) -> None:
    count = [0, 0, 0]
    for x in nums:
        count[x] += 1
    k = 0
    for color in range(3):
        for _ in range(count[color]):
            nums[k] = color
            k += 1


# Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
#   nums[0:lo] toàn 0, nums[lo:i] toàn 1, nums[i:hi+1] chưa xét, nums[hi+1:] toàn 2.
# Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
# KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
def sort_colors(nums: list[int]) -> None:
    lo, i, hi = 0, 0, len(nums) - 1
    while i <= hi:
        if nums[i] == 0:
            nums[lo], nums[i] = nums[i], nums[lo]
            lo += 1
            i += 1
        elif nums[i] == 2:
            nums[i], nums[hi] = nums[hi], nums[i]
            hi -= 1
        else:
            i += 1
```

```go
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
func sortColorsCounting(nums []int) {
	var count [3]int
	for _, x := range nums {
		count[x]++
	}
	k := 0
	for color := 0; color < 3; color++ {
		for c := 0; c < count[color]; c++ {
			nums[k] = color
			k++
		}
	}
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//
//	nums[0:lo] toàn 0, nums[lo:i] toàn 1, nums[i:hi+1] chưa xét, nums[hi+1:] toàn 2.
//
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
func sortColors(nums []int) {
	lo, i, hi := 0, 0, len(nums)-1
	for i <= hi {
		switch nums[i] {
		case 0:
			nums[lo], nums[i] = nums[i], nums[lo]
			lo++
			i++
		case 2:
			nums[i], nums[hi] = nums[hi], nums[i]
			hi--
		default:
			i++
		}
	}
}
```

```java
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
static void sortColorsCounting(int[] nums) {
    int[] count = new int[3];
    for (int x : nums) count[x]++;
    int k = 0;
    for (int color = 0; color < 3; color++) {
        for (int c = 0; c < count[color]; c++) nums[k++] = color;
    }
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi] chưa xét, nums(hi..n) toàn 2.
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
static void sortColors(int[] nums) {
    int lo = 0, i = 0, hi = nums.length - 1;
    while (i <= hi) {
        if (nums[i] == 0) {
            int t = nums[lo]; nums[lo] = nums[i]; nums[i] = t;
            lo++;
            i++;
        } else if (nums[i] == 2) {
            int t = nums[i]; nums[i] = nums[hi]; nums[hi] = t;
            hi--;
        } else {
            i++;
        }
    }
}
```

```js
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
function sortColorsCounting(nums) {
    const count = [0, 0, 0]
    for (const x of nums) count[x]++
    let k = 0
    for (let color = 0; color < 3; color++) {
        for (let c = 0; c < count[color]; c++) nums[k++] = color
    }
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi] chưa xét, nums(hi..n) toàn 2.
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
function sortColors(nums) {
    let lo = 0, i = 0, hi = nums.length - 1
    while (i <= hi) {
        if (nums[i] === 0) {
            ;[nums[lo], nums[i]] = [nums[i], nums[lo]]
            lo++
            i++
        } else if (nums[i] === 2) {
            ;[nums[i], nums[hi]] = [nums[hi], nums[i]]
            hi--
        } else {
            i++
        }
    }
}
```

```php
<?php
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
function sortColorsCounting(array &$nums): void {
    $count = [0, 0, 0];
    foreach ($nums as $x) $count[$x]++;
    $k = 0;
    for ($color = 0; $color < 3; $color++) {
        for ($c = 0; $c < $count[$color]; $c++) $nums[$k++] = $color;
    }
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi] chưa xét, nums(hi..n) toàn 2.
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
// Tham số phải là &$nums: không có & thì PHP sửa một bản sao, mảng gốc giữ nguyên.
function sortColors(array &$nums): void {
    $lo = 0; $i = 0; $hi = count($nums) - 1;
    while ($i <= $hi) {
        if ($nums[$i] === 0) {
            [$nums[$lo], $nums[$i]] = [$nums[$i], $nums[$lo]];
            $lo++;
            $i++;
        } elseif ($nums[$i] === 2) {
            [$nums[$i], $nums[$hi]] = [$nums[$hi], $nums[$i]];
            $hi--;
        } else {
            $i++;
        }
    }
}
```

```rust
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
fn sort_colors_counting(nums: &mut Vec<i32>) {
    let mut count = [0usize; 3];
    for &x in nums.iter() {
        count[x as usize] += 1;
    }
    let mut k = 0;
    for color in 0..3 {
        for _ in 0..count[color] {
            nums[k] = color as i32;
            k += 1;
        }
    }
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi) chưa xét, nums[hi..n) toàn 2.
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: lùi hi rồi đổi ra cuối,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
// `hi` là biên mở (usize không âm được): với mảng 1 phần tử, hi = len - 1 rồi hi -= 1 sẽ tràn.
fn sort_colors(nums: &mut Vec<i32>) {
    let (mut lo, mut i, mut hi) = (0usize, 0usize, nums.len());
    while i < hi {
        match nums[i] {
            0 => {
                nums.swap(lo, i);
                lo += 1;
                i += 1;
            }
            2 => {
                hi -= 1;
                nums.swap(i, hi);
            }
            _ => i += 1,
        }
    }
}
```

Mỗi file kiểm 10 ca. Tám ca cố định gồm ví dụ của đề, mảng một phần tử, mảng một màu, mảng đã sắp, mảng sắp ngược và ca bẫy `[1, 2, 0]`. Ca thứ chín sinh 300 mảng ngẫu nhiên dài tới 300 bằng cùng bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi cả hai cách khớp với hàm sắp có sẵn (chỉ dùng để kiểm). Ca thứ mười chạy bản sai tiến `i` sau khi đổi với `hi`, và kiểm rằng nó cho đúng kết quả sai đã phân tích. Kết quả của cả bảy ngôn ngữ:

```text
bản tiến i sau khi đổi với hi: [1, 2, 0] thành [1, 0, 2]
10/10 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Tiến `i` sau khi đổi với `hi`.** Số đổi về chưa được xét. `[1, 2, 0]` thành `[1, 0, 2]`. Lỗi này chỉ lộ ra khi số đổi về là 0 hoặc 2, nên vài ca thử nhỏ có thể vẫn qua.
- **Dừng khi `i < hi` thay vì `i <= hi`.** Ô `hi` cũng chưa xét. Với `[2, 0]`: đổi xong được `[0, 2]`, `hi = 0`, và nếu dừng khi `i < hi` thì số 0 ở ô 0 chưa từng được xét. Ở ca này nó tình cờ đúng chỗ, nhưng `[1, 0]` thì không: `i` tiến lên 1, `i < hi` là `1 < 1` sai, vòng lặp dừng và mảng giữ nguyên `[1, 0]`.
- **Lo rằng đổi với `lo` cũng cần đứng yên.** Không cần: ô `lo` đã được `i` đi qua, nên nó là 1 (hoặc chính ô `i` khi `lo = i`). Đổi về thì `i` nhận một số 1, đúng chỗ.
- **"Đếm rồi ghi lại" luôn thay được cờ Hà Lan.** Chỉ khi phần tử chính là giá trị. Khi sắp các bản ghi theo khóa 0/1/2, chỉ có đổi chỗ mới giữ được bản ghi.
- **Nghĩ cờ Hà Lan là ổn định.** Không: đổi một số 2 ở đầu ra cuối có thể nhảy qua các số 2 khác. Nếu cần ổn định, dùng counting sort với ba danh sách.
- **Rust: `hi` kiểu `usize` không âm được.** Với mảng một phần tử là 2, `hi = len − 1 = 0`, rồi `hi -= 1` làm tràn số và chương trình panic ở bản debug. Bản Rust dùng biên mở `hi = len` và lùi `hi` trước khi đổi.
- **PHP: quên `&` ở tham số.** `function sortColors(array $nums)` sửa một bản sao, mảng gốc giữ nguyên và mọi test đều sai. Phải là `array &$nums`.
- **Python: viết `nums = sorted(nums)` trong hàm.** Lệnh đó chỉ gán tên `nums` cục bộ vào danh sách mới, danh sách của người gọi không đổi. Muốn sửa tại chỗ thì `nums[:] = …` hoặc đổi từng phần tử.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao sau khi đổi với `lo` thì tiến được `i`, còn sau khi đổi với `hi` thì không?
> Ô `lo` nằm trong vùng `i` đã đi qua, nên nó là 1 (hoặc chính ô `i`). Ô `hi` nằm trong vùng chưa xét, nên số đổi về có thể là 0, 1 hay 2 và phải được xét lại.

> [!question]- Chạy cờ Hà Lan trên `[2, 0, 1]`. Ghi `lo`, `i`, `hi` và mảng sau từng bước.
> Đầu: `lo=0, i=0, hi=2`. `nums[0]=2`: đổi với ô 2 thành `[1, 0, 2]`, `hi=1`. `nums[0]=1`: `i=1`. `nums[1]=0`: đổi với ô 0 thành `[0, 1, 2]`, `lo=1, i=2`. `i > hi`: dừng.

> [!question]- Số lần đổi chỗ tối đa của cờ Hà Lan là bao nhiêu?
> Mỗi lần đổi đi kèm một bước tiến `i` (gặp 0) hoặc một bước lùi `hi` (gặp 2). Hai việc đó cộng lại tối đa n lần, nên tối đa n lần đổi.

> [!question]- Nếu có bốn màu 0, 1, 2, 3 thì sao?
> Cờ Hà Lan chỉ chia được ba khúc trong một lượt. Với bốn màu có thể chạy hai lượt (lượt một tách {0, 1} khỏi {2, 3}, lượt hai chia từng nửa), hoặc dùng đếm rồi ghi lại với bốn ô.

## Tham khảo

- [LeetCode 75: Sort Colors](https://leetcode.com/problems/sort-colors/)
- [Wikipedia: Dutch national flag problem](https://en.wikipedia.org/wiki/Dutch_national_flag_problem), bài toán Dijkstra nêu trong sách *A Discipline of Programming* (1976)
- [Sedgewick và Wayne, Algorithms 4th ed., mục 2.3](https://algs4.cs.princeton.edu/23quicksort/), phân hoạch ba phần
