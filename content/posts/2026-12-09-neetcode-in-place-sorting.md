---
title: "Sắp xếp và đổi chỗ tại chỗ: Sort Colors, Sort an Array, First Missing Positive và Rotate Array"
description: "Ga 8 của tuyến NeetCode Mảng và chuỗi: sắp xếp lại một mảng ngay trên chính nó với O(1) bộ nhớ phụ, bằng cách viết ra các vùng đã xếp trước rồi chỉ đổi chỗ sao cho các vùng đó luôn đúng."
date: 2026-12-09T10:00:00+07:00
tags: [algorithms, neetcode, sorting]
type: learn
level: intermediate
series: neetcode-arr
part: 8
draft: false
sources:
  - https://leetcode.com/problems/sort-colors/
  - https://leetcode.com/problems/sort-an-array/
  - https://leetcode.com/problems/first-missing-positive/
  - https://leetcode.com/problems/rotate-array/
  - https://cs.fit.edu/~pkc/classes/writing/papers/bentley93engineering.pdf
---

> [!tldr] Đọc nhanh
> - Pattern: sắp xếp lại mảng **tại chỗ** (in place), chỉ dùng vài biến chỉ số ngoài mảng. Mình không có chỗ để tạm, nên chỉ được đổi chỗ hai ô với nhau.
> - Cách làm chung: viết ra trước các **vùng** của mảng và điều luôn đúng ở mỗi vùng ([[concepts/loop-invariant|bất biến vòng lặp]]), rồi mỗi bước đổi chỗ sao cho vùng chưa xét hẹp lại mà các vùng kia vẫn đúng.
> - Sort Colors (bài neo): ba con trỏ chia mảng thành vùng 0, vùng 1, vùng chưa xét và vùng 2 ([[concepts/three-way-partition|phân hoạch ba phần]]). Một lượt, O(n), O(1).
> - Sort an Array: cần O(n log n) ở **mọi** đầu vào, kể cả mảng toàn số bằng nhau. Heap sort làm được tại chỗ; quicksort chia hai phần thì sập về O(n²) trên mảng toàn số trùng, dù chọn chốt ngẫu nhiên.
> - First Missing Positive dùng chỉ số làm chỗ đánh dấu: giá trị v về ô v − 1 ([[concepts/cyclic-sort|Cyclic Sort]]). Rotate Array xoay bằng ba lần đảo ([[concepts/reversal-rotation|Reversal Rotation]]).

> [!info] Bối cảnh
> Ga 8 của [[series/neetcode-arr|tuyến NeetCode: Mảng và chuỗi]], ga đầu của phần NeetCode 250 thêm vào sau [[posts/2026-11-23-neetcode-monotonic-stack|ga 7: Ngăn xếp đơn điệu]]. [[posts/2026-11-23-neetcode-two-pointers|Ga 4, hai con trỏ]], đã cho hai chỉ số đi từ hai đầu mảng; ga này dùng tới ba chỉ số và để chúng *đổi chỗ* phần tử thay vì chỉ đọc. Bạn chỉ cần biết vòng lặp, mảng và phép đổi chỗ hai phần tử.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tại chỗ (in place)**: thuật toán sửa ngay mảng đầu vào và chỉ dùng thêm O(1) bộ nhớ: vài biến, không có mảng phụ cỡ n.
> - **Bất biến vòng lặp (loop invariant)**: một câu đúng trước và sau mỗi vòng. Xem [[concepts/loop-invariant|Loop Invariant]].
> - **Chốt (pivot)**: phần tử quicksort chọn để chia mảng thành phần nhỏ hơn và phần lớn hơn nó.
> - **Heap**: cây nhị phân xếp trong mảng, nút cha luôn lớn hơn hoặc bằng con. Xem [[concepts/heap|Heap]] và [[concepts/heapify|Heapify]].
> - **Ổn định (stable)**: hai phần tử bằng nhau giữ nguyên thứ tự ban đầu sau khi sắp. Xem [[concepts/stable-sort|Stable Sort]].

## Hình dung trước: dọn một kệ sách không có bàn để tạm

Mình phải dọn lại một kệ sách dài, nhưng không có bàn hay thùng nào để đặt sách tạm. Việc duy nhất làm được là rút hai cuốn ra và đổi chỗ chúng cho nhau. Để không bị rối, mình kẹp vài cái kẹp giấy lên kệ làm mốc: bên trái kẹp này là sách đã xếp xong, giữa hai kẹp là sách chưa xem. Mỗi lần đổi chỗ, mình dời một cái kẹp, và lời hứa về từng khúc kệ vẫn đúng.

| Đời thường | Khái niệm |
|---|---|
| Không có bàn để tạm, chỉ đổi chỗ hai cuốn | thuật toán tại chỗ, O(1) bộ nhớ phụ |
| Kẹp giấy đánh dấu ranh giới các khúc kệ | các chỉ số `lo`, `mid`, `hi` |
| Lời hứa "bên trái kẹp này toàn sách đỏ" | [[concepts/loop-invariant\|bất biến vòng lặp]] |
| Chia sách theo ba màu bìa trong một lượt | [[concepts/three-way-partition\|phân hoạch ba phần]]: Sort Colors |
| Sách có số thứ tự, cuốn số v về ô thứ v | [[concepts/cyclic-sort\|Cyclic Sort]]: First Missing Positive |
| Dời cả dãy sách sang phải k ô bằng cách lật ngược | [[concepts/reversal-rotation\|Reversal Rotation]]: Rotate Array |
| Xếp cả kệ theo số với số bước chắc chắn | heap sort: Sort an Array |

```mermaid
flowchart TB
  A["đề bắt sửa mảng<br/>tại chỗ"] --> B["giá trị chỉ có<br/>vài loại?"]
  B -->|"có"| C["phân hoạch<br/>theo vùng"]
  B -->|"không"| D["giá trị nằm<br/>trong 1..n?"]
  D -->|"có"| E["đặt v về ô v − 1"]
  D -->|"không"| F["chỉ cần dời<br/>vị trí cả khối?"]
  F -->|"có"| G["ba lần đảo"]
  F -->|"không"| H["heap sort:<br/>O(n log n) mọi ca"]
```

## Vấn đề: không có chỗ tạm thì dễ làm mất dấu

Có bản sao thì bài nào cũng dễ: chép mảng ra, xếp bản sao, chép ngược vào. Đề của cả bốn bài lại đòi sửa mảng ngay trên chính nó, hoặc (First Missing Positive) đòi O(1) bộ nhớ phụ. Mình từng nghĩ "tại chỗ" chỉ là tiết kiệm bộ nhớ cho đẹp. Hóa ra cái khó nằm ở chỗ khác: mỗi lần đổi chỗ, một phần tử **chưa xem** có thể bị kéo vào chỗ mình vừa đi qua. Nếu không biết chính xác khúc nào đã chắc chắn, mình sẽ bỏ sót nó hoặc xét nó hai lần.

Vậy nên cả ga xoay quanh một thói quen: **viết các vùng ra trước khi viết vòng lặp**.

## Cơ chế

### Bài neo Sort Colors: ba con trỏ, bốn vùng

Mảng chỉ có các số 0, 1, 2 (ba màu). Mình giữ ba chỉ số và bốn vùng:

```text
[0, lo)      toàn 0
[lo, mid)    toàn 1
[mid, hi]    chưa xét
(hi, n)      toàn 2
```

Mỗi bước nhìn `a[mid]`, phần tử đầu tiên của vùng chưa xét:

| `a[mid]` | Làm gì | Vì sao giữ đúng các vùng |
|---|---|---|
| 0 | đổi `a[lo]` với `a[mid]`, tăng cả `lo` và `mid` | ô `lo` cũ thuộc vùng 1 (hoặc trùng `mid`), nên thứ đổi về `mid` là một số 1 đã xét |
| 1 | tăng `mid` | số 1 đã nằm đúng chỗ, vùng 1 dài thêm một ô |
| 2 | đổi `a[mid]` với `a[hi]`, giảm `hi`, **giữ nguyên `mid`** | thứ đổi về `mid` lấy từ vùng chưa xét, nên phải xét nó ở bước sau |

Vùng chưa xét mất đúng một ô mỗi bước, nên vòng lặp chạy đúng n bước. Khi `mid > hi`, vùng chưa xét rỗng và ba vùng còn lại phủ kín mảng theo thứ tự 0, 1, 2. Bài toán này là "cờ Hà Lan" của Dijkstra (ba màu đỏ, trắng, xanh).

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-in-place-sorting/three-pointer-walk.html" title="Ba con trỏ xếp ba màu trên mảng sáu phần tử" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Sort Colors trên <code>[2,0,2,1,1,0]</code>: mỗi bước xét đúng một ô của vùng chưa xét, sáu bước là xong.</span><a href="../diagrams/neetcode-in-place-sorting/three-pointer-walk.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Khuôn chung

```text
1. Viết các vùng của mảng và điều luôn đúng ở mỗi vùng.
2. Khởi tạo các chỉ số sao cho mọi vùng "đã xong" đều rỗng.
3. Mỗi bước: xét một phần tử, đổi chỗ để nó vào đúng vùng,
   dời chỉ số sao cho vùng chưa xét hẹp lại và các vùng kia vẫn đúng.
4. Khi vùng chưa xét rỗng, đọc đáp án từ các vùng.
```

Ba bài còn lại dùng cùng thói quen, chỉ khác ở cách chia vùng và ở bước đổi chỗ.

### Bốn bài, bốn cách chia vùng

| Bài | Điểm khác |
|---|---|
| [[problems/sort-colors\|Sort Colors]] | Bài neo. Ba con trỏ, bốn vùng, một lượt. Đổi với `hi` thì không tăng `mid`. |
| [[problems/sort-an-array\|Sort an Array]] | Giá trị bất kỳ, cần O(n log n) ở mọi đầu vào. Heap sort: vùng heap ở đầu, vùng đã xếp ở cuối, mỗi bước đổi gốc heap về cuối rồi đẩy phần tử mới xuống. |
| [[problems/first-missing-positive\|First Missing Positive]] | Chỉ số là chỗ đánh dấu: giá trị v trong `[1, n]` về ô v − 1. Sau lượt đặt, ô đầu tiên có `a[i] ≠ i + 1` cho đáp án. |
| [[problems/rotate-array\|Rotate Array]] | Không so sánh gì cả, chỉ dời cả khối: đảo cả mảng, đảo k phần tử đầu, đảo phần còn lại. |

**Sort an Array** cấm dùng hàm sắp xếp có sẵn và đòi O(n log n). Mình từng nghĩ quicksort chọn chốt ngẫu nhiên là đủ an toàn. Hóa ra chốt ngẫu nhiên chỉ chống được đầu vào đã sắp sẵn. Với mảng toàn số bằng nhau, phân hoạch hai phần kiểu Lomuto dồn mọi phần tử bằng chốt về một phía, nên mỗi vòng chỉ bớt được một phần tử, dù chốt nằm ở đâu. File đo của ga ghi 2134 ms cho quicksort đó trên 50 000 số 7, so với 1,5 ms của heap sort. Có hai cách sửa: chia ba phần như bài neo (phần "bằng chốt" không phải xét lại), hoặc dùng một thuật toán chắc chắn O(n log n) như heap sort hay merge sort. Heap sort chạy tại chỗ nhưng không [[concepts/stable-sort|ổn định]]; merge sort ổn định nhưng cần thêm O(n) bộ nhớ cho bước trộn. Trang bài so cả ba.

**First Missing Positive** đòi O(n) thời gian và O(1) bộ nhớ, nên không dùng được hash set. Mấu chốt: mảng dài n thì đáp án nằm trong `[1, n + 1]`, vì n ô chỉ chứa được tối đa n số dương khác nhau. Do đó chỉ các giá trị trong `[1, n]` là đáng giữ, và mỗi giá trị đó có sẵn một ô "nhà" trong chính mảng. Vòng `while` bên trong trông như O(n²), nhưng mỗi lần đổi chỗ đưa ít nhất một giá trị về nhà, nên tổng số lần đổi không quá n.

**Rotate Array** xoay sang phải k bước. Đảo cả mảng đưa khúc cuối lên đầu nhưng làm ngược chiều cả hai khúc; đảo riêng từng khúc thì chúng về lại đúng chiều. Nhớ lấy `k %= n` trước, vì k có thể lớn hơn n.

## Ví dụ chạy được

Mỗi file giải cả bốn bài và tự chạy 18 ca, gồm mảng chỉ có một màu, mảng thiếu màu 1, số trùng trong First Missing Positive và `k > n` trong Rotate Array. Bản TypeScript và JavaScript còn đo quicksort chốt ngẫu nhiên chia hai phần so với heap sort trên mảng toàn số bằng nhau.

Tải [TypeScript](../code/neetcode-in-place-sorting/station.ts), [Python](../code/neetcode-in-place-sorting/station.py), [Go](../code/neetcode-in-place-sorting/station.go), [Java](../code/neetcode-in-place-sorting/station.java), [JavaScript](../code/neetcode-in-place-sorting/station.js), [PHP](../code/neetcode-in-place-sorting/station.php) hoặc [Rust](../code/neetcode-in-place-sorting/station.rs). Các tab chỉ hiện bài neo.

```ts
function swap(a: number[], i: number, j: number): void {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
function sortColors(a: number[]): void {
  let lo = 0, mid = 0, hi = a.length - 1;
  while (mid <= hi) {
    if (a[mid] === 0) swap(a, lo++, mid++);
    else if (a[mid] === 1) mid++;
    else swap(a, mid, hi--); // không tăng mid: số vừa đổi về chưa được xét
  }
}
```
```py
def sort_colors(a: list[int]) -> None:  # 75, bài neo
    # [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1  # không tăng mid: số vừa đổi về chưa được xét
```
```go
// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
func sortColors(a []int) {
	lo, mid, hi := 0, 0, len(a)-1
	for mid <= hi {
		switch a[mid] {
		case 0:
			a[lo], a[mid] = a[mid], a[lo]
			lo++
			mid++
		case 1:
			mid++
		default:
			a[mid], a[hi] = a[hi], a[mid]
			hi-- // không tăng mid: số vừa đổi về chưa được xét
		}
	}
}
```
```java
static void swap(int[] a, int i, int j) {
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
}

// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
static void sortColors(int[] a) {
    int lo = 0, mid = 0, hi = a.length - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a, lo++, mid++);
        else if (a[mid] == 1) mid++;
        else swap(a, mid, hi--); // không tăng mid: số vừa đổi về chưa được xét
    }
}
```
```js
function swap(a, i, j) {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
function sortColors(a) {
  let lo = 0, mid = 0, hi = a.length - 1;
  while (mid <= hi) {
    if (a[mid] === 0) swap(a, lo++, mid++);
    else if (a[mid] === 1) mid++;
    else swap(a, mid, hi--); // không tăng mid: số vừa đổi về chưa được xét
  }
}
```
```php
function swapAt(array &$a, int $i, int $j): void
{
    [$a[$i], $a[$j]] = [$a[$j], $a[$i]];
}

// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
function sortColors(array &$a): void
{
    $lo = 0;
    $mid = 0;
    $hi = count($a) - 1;
    while ($mid <= $hi) {
        if ($a[$mid] === 0) {
            swapAt($a, $lo++, $mid++);
        } elseif ($a[$mid] === 1) {
            $mid++;
        } else {
            swapAt($a, $mid, $hi--); // không tăng mid: số vừa đổi về chưa được xét
        }
    }
}
```
```rs
// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
fn sort_colors(a: &mut [i32]) {
    let (mut lo, mut mid, mut hi) = (0usize, 0usize, a.len());
    // hi ở đây là biên mở: (hi − 1) là ô chưa xét cuối cùng, để usize không âm khi mảng rỗng
    while mid < hi {
        match a[mid] {
            0 => {
                a.swap(lo, mid);
                lo += 1;
                mid += 1;
            }
            1 => mid += 1,
            _ => {
                hi -= 1;
                a.swap(mid, hi); // không tăng mid: số vừa đổi về chưa được xét
            }
        }
    }
}
```

```text
$ node station.ts
n=50000 toàn số 7, quicksort chốt ngẫu nhiên chia hai phần: 2134.4 ms
n=50000 toàn số 7, heap sort: 1.5 ms
18/18 ca đúng
```

Python, Go, Java, JavaScript, PHP và Rust cũng in `18/18 ca đúng`. Thời gian đo thay đổi theo máy; khoảng cách hơn nghìn lần thì không.

## Hiểu lầm và bẫy hay gặp

- **Tăng `mid` sau khi đổi với `hi`.** Thứ vừa đổi về lấy từ vùng chưa xét, có thể là 0 hay 2. Tăng `mid` là bỏ qua nó: `[1, 2, 0]` sẽ ra `[1, 0, 2]`. Ngược lại, đổi với `lo` thì *phải* tăng `mid`, vì thứ đổi về là số 1 đã xét.
- **"Sort Colors chỉ cần đếm."** Đếm số 0, 1, 2 rồi ghi lại cũng là O(n) và O(1), và đúng với đề. Nhưng nó cần hai lượt, và chỉ dùng được khi phần tử *chính là* màu; khi mỗi phần tử mang theo dữ liệu khác, mình phải di chuyển chính phần tử, tức là phải phân hoạch.
- **"Chốt ngẫu nhiên thì quicksort luôn O(n log n)."** Chỉ đúng khi các giá trị khác nhau. Với nhiều giá trị trùng, phân hoạch hai phần vẫn O(n²); xem phép đo ở trên.
- **So chỉ số thay vì giá trị ở First Missing Positive.** Điều kiện `a[i] − 1 !== i` làm `[1, 1]` đổi qua đổi lại mãi. Phải hỏi "nhà của giá trị này đã có đúng giá trị này chưa": `a[a[i] − 1] !== a[i]`.
- **Python: đổi chỗ với chỉ số tính từ chính phần tử đang đổi.** `a[i], a[a[i] - 1] = a[a[i] - 1], a[i]` gán `a[i]` trước, rồi mới tính `a[i] - 1` cho vế thứ hai bằng giá trị *mới*, nên ghi nhầm ô. Tính `j = a[i] - 1` ra biến trước.
- **PHP: mảng truyền theo giá trị.** Hàm nhận `array $a` sửa trên một bản sao; muốn sửa tại chỗ phải nhận `array &$a`.
- **Rust: `hi` kiểu `usize` không được âm.** Với mảng rỗng, `len() - 1` làm tràn số. Bản Rust dùng biên mở `hi = len()` và giảm `hi` trước khi đổi.

## Câu hỏi tự kiểm tra

> [!question]- Ở Sort Colors, vì sao đổi với `lo` thì được tăng `mid`, còn đổi với `hi` thì không?
> Ô `lo` nằm ở đầu vùng 1 (toàn số 1 đã xét), hoặc trùng `mid` khi vùng 1 rỗng; thứ đổi về `mid` vì thế đã biết là 1. Ô `hi` nằm ở cuối vùng chưa xét, nên thứ đổi về chưa ai xem.

> [!question]- Mảng `[7, 7, 7, 7]` qua quicksort chia hai phần (lấy phần tử nhỏ hơn chốt sang trái) thì mỗi vòng bớt được bao nhiêu phần tử?
> Một. Không phần tử nào nhỏ hơn chốt, nên chốt về đầu và phần bên phải còn n − 1 phần tử. Tổng cộng khoảng n²/2 phép so sánh.

> [!question]- Vì sao đáp án của First Missing Positive không bao giờ lớn hơn n + 1?
> n ô chứa được tối đa n số dương khác nhau. Nếu cả 1 tới n đều có mặt thì đáp án là n + 1; còn không, một số trong 1 tới n bị thiếu.

> [!question]- Xoay `[1, 2, 3, 4, 5]` sang phải 2 bước bằng ba lần đảo. Viết mảng sau mỗi lần đảo.
> Đảo cả mảng: `[5, 4, 3, 2, 1]`. Đảo 2 phần tử đầu: `[4, 5, 3, 2, 1]`. Đảo phần còn lại: `[4, 5, 1, 2, 3]`.

## Tham khảo

- LeetCode: [75. Sort Colors](https://leetcode.com/problems/sort-colors/), [912. Sort an Array](https://leetcode.com/problems/sort-an-array/), [41. First Missing Positive](https://leetcode.com/problems/first-missing-positive/), [189. Rotate Array](https://leetcode.com/problems/rotate-array/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (danh sách và nhóm bài)
- Edsger W. Dijkstra, *A Discipline of Programming* (1976), chương về bài toán cờ Hà Lan (the Dutch national flag)
- Jon L. Bentley, M. Douglas McIlroy, [*Engineering a Sort Function*](https://cs.fit.edu/~pkc/classes/writing/papers/bentley93engineering.pdf) (1993): vì sao phân hoạch hai phần chậm trên dữ liệu nhiều số trùng, và cách chia ba phần
- Jon Bentley, *Programming Pearls*, cột 2 (xoay mảng bằng ba lần đảo)
- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms*, chương 6 (heap sort)
