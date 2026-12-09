---
title: "Sort an Array"
description: "Tự viết thuật toán sắp xếp không dùng hàm có sẵn: merge sort, heap sort, quicksort chốt ngẫu nhiên ba phần và counting sort, và vì sao quicksort chốt cố định sụp về O(n²) trên mảng đã sắp hay toàn số trùng."
date: 2026-12-09
tags: [algorithms, neetcode, sorting]
type: problem
lc: 912
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/sort-an-array/
  - https://algs4.cs.princeton.edu/23quicksort/
  - https://algs4.cs.princeton.edu/22mergesort/
  - https://algs4.cs.princeton.edu/24pq/
---

> [!tldr] Đọc nhanh
> - Đề cấm hàm sắp có sẵn và đòi O(n log n) với bộ nhớ phụ càng nhỏ càng tốt. Có bốn lời giải đáng biết: **merge sort**, **heap sort**, **quicksort** và **counting sort**.
> - Merge sort luôn O(n log n) và giữ thứ tự của phần tử bằng nhau, nhưng cần mảng phụ O(n). Heap sort cũng luôn O(n log n) mà chỉ cần O(1) bộ nhớ phụ, nhưng đổi chỗ phần tử bằng nhau.
> - Quicksort chốt **cố định** sụp về O(n²) trên mảng đã sắp. Chốt **ngẫu nhiên** chữa được chuyện đó, nhưng vẫn sụp trên mảng toàn số trùng nếu chỉ chia hai phần. Phải chia ba phần: nhỏ hơn, bằng, lớn hơn chốt.
> - Giá trị chỉ từ −50 000 tới 50 000, nên counting sort chạy O(n + 100 001) mà không cần phép so sánh nào. Đo với n = 50 000, nó nhanh hơn bốn tới năm lần so với ba cách kia.

> [!info] Bối cảnh
> Đây là bài LeetCode 912, thuộc [[posts/2026-12-09-neetcode-in-place-sorting|ga 08: Sắp xếp và đổi chỗ tại chỗ]] trên **tuyến NeetCode: Mảng và chuỗi**. Đề này là bài tổng ôn: nó gom các thuật toán sắp xếp kinh điển vào một bài. Bạn chỉ cần biết mảng, vòng lặp và hàm đệ quy. Heap được nhắc lại ngắn ở dưới.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Sắp xếp tại chỗ** (in-place) là sắp ngay trên mảng đầu vào, chỉ dùng thêm vài biến hoặc một ngăn xếp gọi nhỏ.
> - [[concepts/stable-sort|Sắp xếp ổn định]] (stable sort) là cách sắp giữ nguyên thứ tự ban đầu của các phần tử bằng nhau.
> - **Chốt** (pivot) là giá trị quicksort chọn để chia mảng: nhỏ hơn chốt sang trái, lớn hơn sang phải.
> - [[concepts/heap|Heap]] là cây nhị phân đầy đủ cất trong một mảng, nút cha ở ô `i` có con ở ô `2i + 1` và `2i + 2`. Ở max-heap, cha luôn lớn hơn hoặc bằng con, nên phần tử lớn nhất nằm ở ô 0.
> - [[concepts/heapify|Heapify]] là dựng heap từ một mảng bất kỳ trong O(n), bằng cách vun từng nút từ dưới lên.
> - [[concepts/recursion-depth-limit|Giới hạn độ sâu đệ quy]] là số tầng gọi hàm lồng nhau tối đa mà ngôn ngữ cho phép trước khi báo lỗi tràn ngăn xếp.

## Hình dung trước: thủ thư xếp lại chồng phiếu

Một thủ thư nhận một chồng phiếu mượn sách lộn xộn, mỗi phiếu ghi một số, và phải xếp chúng theo số tăng dần. Thủ thư không có máy xếp. Có bốn cách làm quen tay:

- **Chia cho hai phụ tá.** Chia chồng làm đôi, mỗi phụ tá tự xếp nửa của mình (và cũng chia tiếp cho phụ tá khác). Khi hai nửa đã xếp quay về, thủ thư trộn chúng bằng cách liên tục rút phiếu nhỏ hơn trong hai phiếu trên cùng. Đó là merge sort. Thủ thư cần thêm một khay trống để đặt phiếu đã trộn.
- **Luôn rút phiếu lớn nhất ra cuối.** Thủ thư xếp chồng phiếu thành một "giải đấu loại" trên bàn, phiếu lớn nhất luôn đứng đầu. Mỗi lượt rút phiếu đầu ra cuối hàng, rồi sắp xếp lại giải đấu. Đó là heap sort, không cần khay phụ.
- **Chọn một phiếu mốc.** Rút ngẫu nhiên một phiếu, chia chồng thành ba đống: nhỏ hơn, bằng, lớn hơn số mốc. Đống "bằng" đã xong, hai đống kia làm lại từ đầu. Đó là quicksort.
- **Kệ có sẵn ngăn cho mỗi số.** Nếu số trên phiếu chỉ từ −50 000 tới 50 000, thủ thư dựng một kệ có 100 001 ngăn, bỏ từng phiếu vào ngăn của nó, rồi đọc kệ từ trái sang. Đó là counting sort.

| Đời thường | Khái niệm |
|---|---|
| Chia chồng cho hai phụ tá, rồi trộn | Merge sort, [[concepts/divide-and-conquer-merge\|chia để trị rồi trộn]] |
| Khay trống để đặt phiếu đã trộn | Mảng phụ O(n) |
| Giải đấu loại, phiếu lớn nhất đứng đầu | Max-[[concepts/heap\|heap]] |
| Rút phiếu đầu ra cuối hàng | Đổi `nums[0]` với ô cuối, vun lại |
| Phiếu mốc rút ngẫu nhiên | Chốt ngẫu nhiên |
| Ba đống nhỏ hơn, bằng, lớn hơn | [[concepts/three-way-partition\|Phân hoạch ba phần]] |
| Kệ 100 001 ngăn | Mảng đếm, counting sort |

```mermaid
flowchart TB
  A["Chồng phiếu"]
  B["Số trong<br/>khoảng nhỏ?"]
  C["counting sort"]
  D["Cần giữ thứ tự<br/>phiếu trùng?"]
  E["merge sort"]
  F["Không có<br/>khay phụ?"]
  G["heap sort"]
  H["quicksort<br/>ba phần"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
  F -- "có" --> G
  F -- "không" --> H
```

## Vấn đề: sắp mảng mà không dùng hàm có sẵn

Cho mảng số nguyên `nums` dài từ 1 tới 5 · 10⁴ phần tử, mỗi phần tử từ −5 · 10⁴ tới 5 · 10⁴. Trả về mảng đã sắp tăng dần. Đề cấm gọi hàm sắp có sẵn của ngôn ngữ, đòi thời gian O(n log n) và bộ nhớ phụ nhỏ nhất có thể. [Đề gốc LeetCode 912](https://leetcode.com/problems/sort-an-array/)

Với `[5, 2, 3, 1]` đáp án là `[1, 2, 3, 5]`. Với `[5, 1, 1, 2, 0, 0]` đáp án là `[0, 0, 1, 1, 2, 5]`: giá trị trùng phải giữ đủ số lần.

Mình từng nghĩ "cứ viết quicksort là xong, nó nhanh nhất". Nộp quicksort chốt cố định thì bị quá thời gian: bộ test của bài cố ý có mảng đã sắp và mảng rất nhiều số trùng. Bài này thật ra hỏi: *mỗi thuật toán sụp ở đâu, và chữa thế nào?*

## Cơ chế

Mọi cách sắp bằng phép so sánh đều cần ít nhất khoảng n log₂ n phép so trong trường hợp xấu nhất ([[concepts/sorting-lower-bound|cận dưới của sắp xếp]]). Vì thế ba cách đầu chỉ đua nhau về hằng số và bộ nhớ. Chỉ counting sort vượt được cận đó, nhờ không so sánh.

### Cách 1: merge sort

Chia đoạn `[lo, hi)` làm đôi ở `mid`, sắp từng nửa bằng đệ quy, rồi **trộn**. Hai con trỏ `i` và `j` đứng ở đầu hai nửa. Mỗi bước, con trỏ nào trỏ vào số nhỏ hơn thì chép số đó sang mảng phụ `buf` rồi tiến lên. Một nửa hết thì chép phần còn lại của nửa kia.

- Cây đệ quy cao log₂ n tầng, mỗi tầng trộn tổng cộng n phần tử, nên thời gian là O(n log n) **trong mọi trường hợp**.
- Bộ nhớ phụ O(n) cho `buf`. Cấp `buf` một lần rồi dùng chung cho mọi lần trộn; cấp mới ở mỗi lần trộn thì tốn thời gian cấp phát.
- So `nums[i] <= nums[j]` (có dấu bằng) thì khi hai số bằng nhau, số ở nửa trái đi trước, nên merge sort [[concepts/stable-sort|ổn định]].

### Cách 2: heap sort

1. [[concepts/heapify|Heapify]]: vun mọi nút có con, từ ô `n/2 − 1` lùi về 0, để mảng thành max-heap. Bước này O(n), không phải O(n log n), vì phần lớn các nút nằm sát lá và chỉ chìm được vài tầng.
2. Lặp `end` từ `n − 1` về 1: đổi `nums[0]` (lớn nhất trong heap) với `nums[end]`, rồi cho `nums[0]` chìm xuống trong heap đã co còn `end` ô.

Sau mỗi lượt, đuôi `nums[end..n)` đã sắp và mọi số trong đó lớn hơn hoặc bằng mọi số còn trong heap. Đó là [[concepts/loop-invariant|bất biến vòng lặp]] của heap sort. Thời gian O(n log n) trong mọi trường hợp, bộ nhớ phụ O(1). Cái giá là không ổn định, và các bước nhảy từ `i` tới `2i + 1` làm hỏng tính cục bộ của bộ nhớ đệm.

### Cách 3: quicksort, và ba cách nó sụp

Chọn một chốt, chia đoạn thành phần nhỏ hơn và lớn hơn chốt, rồi sắp từng phần. Khi chốt chia đều, cây đệ quy cao log₂ n và thời gian là O(n log n). Khi chốt chia lệch, mọi thứ hỏng:

- **Chốt cố định trên mảng đã sắp.** Lấy phần tử cuối làm chốt cho `[1, 2, …, n]`: mỗi lần chia chỉ bớt được đúng chốt, nên có n tầng và tổng n²/2 phép so. Mảng đã sắp lại là input rất hay gặp.
- **Chốt ngẫu nhiên, nhưng chỉ chia hai phần.** Chốt ngẫu nhiên làm "chia lệch mãi" gần như không thể xảy ra với mảng đã sắp. Nhưng với mảng toàn số 7, phân hoạch Lomuto đưa mọi số "không nhỏ hơn chốt" về một phía. Mỗi lần chia vẫn chỉ bớt một phần tử, chốt nào cũng thế.
- **Đệ quy quá sâu.** n tầng đệ quy làm tràn ngăn xếp gọi: Python dừng ở 1000 tầng với `RecursionError`, Java và Rust báo tràn ngăn xếp khi n đủ lớn.

Lời giải giữ cả ba cách chữa:

1. **Chốt ngẫu nhiên**, để không input cố định nào ép được chia lệch.
2. **Phân hoạch ba phần** (cờ Hà Lan, [[concepts/three-way-partition|Three-way Partition]]) với ba con trỏ: `[lo, lt)` nhỏ hơn chốt, `[lt, i)` bằng chốt, `[i, gt]` chưa xét, `(gt, hi]` lớn hơn chốt. Khúc "bằng chốt" đã ở đúng chỗ và không bao giờ được đệ quy lại, nên mảng toàn số 7 xong sau một lượt.
3. **Đệ quy vào khúc nhỏ, lặp cho khúc lớn.** Khúc được đệ quy luôn có kích thước tối đa bằng nửa đoạn hiện tại, nên ngăn xếp gọi sâu tối đa log₂ n tầng, kể cả khi chốt xui.

Thời gian kỳ vọng O(n log n), bộ nhớ phụ O(log n) cho ngăn xếp gọi. Quicksort cũng không ổn định.

```mermaid
flowchart TB
  S["chốt p ngẫu nhiên<br/>lt = i = lo, gt = hi"]
  Q["i ≤ gt?"]
  R["đệ quy khúc nhỏ<br/>lặp khúc lớn"]
  C1["nums[i] < p?"]
  L["đổi với lt<br/>lt++, i++"]
  C2["nums[i] > p?"]
  G["đổi với gt<br/>gt--, i giữ"]
  E["bằng p: i++"]
  N["xét ô kế"]
  S --> Q
  Q -- "không" --> R
  Q -- "có" --> C1
  C1 -- "có" --> L
  C1 -- "không" --> C2
  C2 -- "có" --> G
  C2 -- "không" --> E
  L --> N
  G --> N
  E --> N
```

`i` đứng yên khi đổi với `gt` vì số vừa đổi về từ cuối đoạn chưa được xét. Đổi với `lt` thì tiến `i` được, vì số ở `lt` đã xét rồi và bằng chốt (hoặc chính là `nums[i]` khi `lt = i`). Đây cũng là bẫy chính của bài [[problems/sort-colors|Sort Colors]] cùng ga.

### Cách 4: counting sort

Giá trị nằm trong một khoảng 100 001 số, nên đếm số lần mỗi giá trị xuất hiện vào mảng `count` (dịch chỉ số thêm 50 000 để số âm có ô), rồi đi `count` từ trái sang và ghi lại. Thời gian O(n + K) với K = 100 001, bộ nhớ phụ O(K). Không có phép so sánh nào, nên cận n log n không áp vào nó. Cách này hợp vì khoảng giá trị nhỏ cỡ n. Nếu giá trị tới 10⁹ thì mảng đếm không còn dùng được.

| Cách | Thời gian | Bộ nhớ phụ | Ổn định? | Điểm yếu |
|---|---|---|---|---|
| Merge sort | O(n log n) mọi trường hợp | O(n) | có | mảng phụ |
| Heap sort | O(n log n) mọi trường hợp | O(1) | không | chậm vì nhảy khắp mảng |
| Quicksort ngẫu nhiên, ba phần | O(n log n) kỳ vọng | O(log n) | không | xui thì O(n²), cực hiếm |
| Counting sort | O(n + K) | O(K) | có (khi sắp kèm dữ liệu) | cần khoảng giá trị nhỏ |

Đề đòi "bộ nhớ phụ nhỏ nhất", nên heap sort là câu trả lời chặt nhất: O(1) và vẫn O(n log n) trong mọi trường hợp.

### Đo: chốt cố định, chốt ngẫu nhiên hai phần và ba phần

Đoạn đo trong `solution.ts`, Node 24, n = 5000, đếm số phép so của bước phân hoạch (một lần chạy):

| Input | Chốt cố định | Chốt ngẫu nhiên, 2 phần | Ba phần |
|---|---|---|---|
| ngẫu nhiên | 68 299 phép so, 4,5 ms | 68 892 phép so, 2,9 ms | 0,5 ms |
| đã sắp | 12 497 500 phép so, 36,4 ms | 72 233 phép so, 1,9 ms | 0,3 ms |
| toàn số 7 | 12 497 500 phép so, 16,7 ms | 12 497 500 phép so, 15,4 ms | 0,0 ms |

12 497 500 = 5000 · 4999 / 2, đúng con số của trường hợp xấu nhất. Chốt ngẫu nhiên chữa được mảng đã sắp nhưng không chữa được số trùng. Chia ba phần chữa cả hai. Thời gian ở các dòng đầu còn gồm cả lúc máy JavaScript chưa tối ưu hàm, nên số phép so đáng tin hơn số mili giây.

Cũng file đó đo bốn cách trên 50 000 số ngẫu nhiên, trung bình 20 lần:

| Cách | Thời gian mỗi lần |
|---|---|
| Merge sort | khoảng 7,3 ms |
| Heap sort | khoảng 7,6 ms |
| Quicksort ba phần | khoảng 6,1 ms |
| Counting sort | khoảng 1,2 ms |
| `Array.prototype.sort` (để so) | khoảng 9,3 ms |

## Ví dụ chạy được

[TypeScript](../code/neetcode-sort-an-array/solution.ts) · [Python](../code/neetcode-sort-an-array/solution.py) · [Go](../code/neetcode-sort-an-array/solution.go) · [Java](../code/neetcode-sort-an-array/solution.java) · [JavaScript](../code/neetcode-sort-an-array/solution.js) · [PHP](../code/neetcode-sort-an-array/solution.php) · [Rust](../code/neetcode-sort-an-array/solution.rs)

```ts
// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
function mergeSort(nums: number[]): number[] {
    const buf = new Array<number>(nums.length)
    const sort = (lo: number, hi: number): void => { // sắp nums[lo..hi)
        if (hi - lo < 2) return
        const mid = (lo + hi) >> 1
        sort(lo, mid)
        sort(mid, hi)
        let i = lo, j = mid, k = lo
        while (i < mid && j < hi) buf[k++] = nums[i] <= nums[j] ? nums[i++] : nums[j++] // <= giữ ổn định
        while (i < mid) buf[k++] = nums[i++]
        while (j < hi) buf[k++] = nums[j++]
        for (k = lo; k < hi; k++) nums[k] = buf[k]
    }
    sort(0, nums.length)
    return nums
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
function heapSort(nums: number[]): number[] {
    const n = nums.length
    const siftDown = (i: number, size: number): void => {
        while (true) {
            const l = 2 * i + 1, r = l + 1
            let big = i
            if (l < size && nums[l] > nums[big]) big = l
            if (r < size && nums[r] > nums[big]) big = r
            if (big === i) return
            ;[nums[i], nums[big]] = [nums[big], nums[i]]
            i = big
        }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n) // heapify O(n)
    for (let end = n - 1; end > 0; end--) {
        ;[nums[0], nums[end]] = [nums[end], nums[0]]
        siftDown(0, end)
    }
    return nums
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
function quickSort(nums: number[]): number[] {
    const sort = (lo: number, hi: number): void => { // sắp nums[lo..hi]
        while (lo < hi) {
            const pivot = nums[lo + Math.floor(Math.random() * (hi - lo + 1))]
            let lt = lo, i = lo, gt = hi
            while (i <= gt) {
                const x = nums[i]
                if (x < pivot) { nums[i] = nums[lt]; nums[lt] = x; lt++; i++ }
                else if (x > pivot) { nums[i] = nums[gt]; nums[gt] = x; gt-- } // i đứng yên: ô vừa đổi về chưa xét
                else i++
            }
            // [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
            if (lt - lo < hi - gt) { sort(lo, lt - 1); lo = gt + 1 }
            else { sort(gt + 1, hi); hi = lt - 1 }
        }
    }
    sort(0, nums.length - 1)
    return nums
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
function countingSort(nums: number[]): number[] {
    const OFFSET = 50000
    const count = new Int32Array(2 * OFFSET + 1)
    for (const x of nums) count[x + OFFSET]++
    let k = 0
    for (let v = 0; v < count.length; v++) {
        for (let c = count[v]; c > 0; c--) nums[k++] = v - OFFSET
    }
    return nums
}
```

```python
import random


# Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
# Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
def merge_sort(nums: list[int]) -> list[int]:
    buf = [0] * len(nums)

    def sort(lo: int, hi: int) -> None:  # sắp nums[lo:hi]
        if hi - lo < 2:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid, hi)
        i, j, k = lo, mid, lo
        while i < mid and j < hi:
            if nums[i] <= nums[j]:  # <= giữ ổn định
                buf[k] = nums[i]
                i += 1
            else:
                buf[k] = nums[j]
                j += 1
            k += 1
        buf[k:k + mid - i] = nums[i:mid]
        k += mid - i
        buf[k:k + hi - j] = nums[j:hi]
        nums[lo:hi] = buf[lo:hi]

    sort(0, len(nums))
    return nums


# Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
# về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
def heap_sort(nums: list[int]) -> list[int]:
    n = len(nums)

    def sift_down(i: int, size: int) -> None:
        while True:
            l, r, big = 2 * i + 1, 2 * i + 2, i
            if l < size and nums[l] > nums[big]:
                big = l
            if r < size and nums[r] > nums[big]:
                big = r
            if big == i:
                return
            nums[i], nums[big] = nums[big], nums[i]
            i = big

    for i in range(n // 2 - 1, -1, -1):  # heapify O(n)
        sift_down(i, n)
    for end in range(n - 1, 0, -1):
        nums[0], nums[end] = nums[end], nums[0]
        sift_down(0, end)
    return nums


# Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
# Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
# Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
def quick_sort(nums: list[int]) -> list[int]:
    def sort(lo: int, hi: int) -> None:  # sắp nums[lo..hi]
        while lo < hi:
            pivot = nums[random.randint(lo, hi)]
            lt, i, gt = lo, lo, hi
            while i <= gt:
                x = nums[i]
                if x < pivot:
                    nums[i], nums[lt] = nums[lt], x
                    lt += 1
                    i += 1
                elif x > pivot:
                    nums[i], nums[gt] = nums[gt], x
                    gt -= 1  # i đứng yên: ô vừa đổi về chưa xét
                else:
                    i += 1
            # [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
            if lt - lo < hi - gt:
                sort(lo, lt - 1)
                lo = gt + 1
            else:
                sort(gt + 1, hi)
                hi = lt - 1

    sort(0, len(nums) - 1)
    return nums


# Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
# xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
def counting_sort(nums: list[int]) -> list[int]:
    OFFSET = 50000
    count = [0] * (2 * OFFSET + 1)
    for x in nums:
        count[x + OFFSET] += 1
    k = 0
    for v, c in enumerate(count):
        for _ in range(c):
            nums[k] = v - OFFSET
            k += 1
    return nums
```

```go
// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
func mergeSort(nums []int) []int {
	buf := make([]int, len(nums))
	var sort func(lo, hi int) // sắp nums[lo:hi]
	sort = func(lo, hi int) {
		if hi-lo < 2 {
			return
		}
		mid := (lo + hi) / 2
		sort(lo, mid)
		sort(mid, hi)
		i, j, k := lo, mid, lo
		for i < mid && j < hi {
			if nums[i] <= nums[j] { // <= giữ ổn định
				buf[k] = nums[i]
				i++
			} else {
				buf[k] = nums[j]
				j++
			}
			k++
		}
		k += copy(buf[k:], nums[i:mid])
		copy(buf[k:], nums[j:hi])
		copy(nums[lo:hi], buf[lo:hi])
	}
	sort(0, len(nums))
	return nums
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
func heapSort(nums []int) []int {
	n := len(nums)
	siftDown := func(i, size int) {
		for {
			l, r, big := 2*i+1, 2*i+2, i
			if l < size && nums[l] > nums[big] {
				big = l
			}
			if r < size && nums[r] > nums[big] {
				big = r
			}
			if big == i {
				return
			}
			nums[i], nums[big] = nums[big], nums[i]
			i = big
		}
	}
	for i := n/2 - 1; i >= 0; i-- { // heapify O(n)
		siftDown(i, n)
	}
	for end := n - 1; end > 0; end-- {
		nums[0], nums[end] = nums[end], nums[0]
		siftDown(0, end)
	}
	return nums
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
func quickSort(nums []int) []int {
	var sort func(lo, hi int) // sắp nums[lo..hi]
	sort = func(lo, hi int) {
		for lo < hi {
			pivot := nums[lo+rand.Intn(hi-lo+1)]
			lt, i, gt := lo, lo, hi
			for i <= gt {
				x := nums[i]
				if x < pivot {
					nums[i], nums[lt] = nums[lt], x
					lt++
					i++
				} else if x > pivot {
					nums[i], nums[gt] = nums[gt], x
					gt-- // i đứng yên: ô vừa đổi về chưa xét
				} else {
					i++
				}
			}
			// [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
			if lt-lo < hi-gt {
				sort(lo, lt-1)
				lo = gt + 1
			} else {
				sort(gt+1, hi)
				hi = lt - 1
			}
		}
	}
	sort(0, len(nums)-1)
	return nums
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
func countingSort(nums []int) []int {
	const offset = 50000
	var count [2*offset + 1]int
	for _, x := range nums {
		count[x+offset]++
	}
	k := 0
	for v, c := range count {
		for ; c > 0; c-- {
			nums[k] = v - offset
			k++
		}
	}
	return nums
}
```

```java
// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
static int[] mergeSort(int[] nums) {
    mergeSortRange(nums, new int[nums.length], 0, nums.length);
    return nums;
}

static void mergeSortRange(int[] nums, int[] buf, int lo, int hi) { // sắp nums[lo..hi)
    if (hi - lo < 2) return;
    int mid = (lo + hi) >>> 1;
    mergeSortRange(nums, buf, lo, mid);
    mergeSortRange(nums, buf, mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) buf[k++] = nums[i] <= nums[j] ? nums[i++] : nums[j++]; // <= giữ ổn định
    while (i < mid) buf[k++] = nums[i++];
    while (j < hi) buf[k++] = nums[j++];
    System.arraycopy(buf, lo, nums, lo, hi - lo);
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
static int[] heapSort(int[] nums) {
    int n = nums.length;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(nums, i, n); // heapify O(n)
    for (int end = n - 1; end > 0; end--) {
        int t = nums[0]; nums[0] = nums[end]; nums[end] = t;
        siftDown(nums, 0, end);
    }
    return nums;
}

static void siftDown(int[] nums, int i, int size) {
    while (true) {
        int l = 2 * i + 1, r = l + 1, big = i;
        if (l < size && nums[l] > nums[big]) big = l;
        if (r < size && nums[r] > nums[big]) big = r;
        if (big == i) return;
        int t = nums[i]; nums[i] = nums[big]; nums[big] = t;
        i = big;
    }
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
static int[] quickSort(int[] nums) {
    quickSortRange(nums, 0, nums.length - 1);
    return nums;
}

static void quickSortRange(int[] nums, int lo, int hi) { // sắp nums[lo..hi]
    while (lo < hi) {
        int pivot = nums[ThreadLocalRandom.current().nextInt(lo, hi + 1)];
        int lt = lo, i = lo, gt = hi;
        while (i <= gt) {
            int x = nums[i];
            if (x < pivot) { nums[i] = nums[lt]; nums[lt] = x; lt++; i++; }
            else if (x > pivot) { nums[i] = nums[gt]; nums[gt] = x; gt--; } // i đứng yên: ô vừa đổi về chưa xét
            else i++;
        }
        // [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
        if (lt - lo < hi - gt) { quickSortRange(nums, lo, lt - 1); lo = gt + 1; }
        else { quickSortRange(nums, gt + 1, hi); hi = lt - 1; }
    }
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
static int[] countingSort(int[] nums) {
    final int OFFSET = 50000;
    int[] count = new int[2 * OFFSET + 1];
    for (int x : nums) count[x + OFFSET]++;
    int k = 0;
    for (int v = 0; v < count.length; v++) {
        for (int c = count[v]; c > 0; c--) nums[k++] = v - OFFSET;
    }
    return nums;
}
```

```js
// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
function mergeSort(nums) {
    const buf = new Array(nums.length)
    const sort = (lo, hi) => { // sắp nums[lo..hi)
        if (hi - lo < 2) return
        const mid = (lo + hi) >> 1
        sort(lo, mid)
        sort(mid, hi)
        let i = lo, j = mid, k = lo
        while (i < mid && j < hi) buf[k++] = nums[i] <= nums[j] ? nums[i++] : nums[j++] // <= giữ ổn định
        while (i < mid) buf[k++] = nums[i++]
        while (j < hi) buf[k++] = nums[j++]
        for (k = lo; k < hi; k++) nums[k] = buf[k]
    }
    sort(0, nums.length)
    return nums
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
function heapSort(nums) {
    const n = nums.length
    const siftDown = (i, size) => {
        while (true) {
            const l = 2 * i + 1, r = l + 1
            let big = i
            if (l < size && nums[l] > nums[big]) big = l
            if (r < size && nums[r] > nums[big]) big = r
            if (big === i) return
            ;[nums[i], nums[big]] = [nums[big], nums[i]]
            i = big
        }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n) // heapify O(n)
    for (let end = n - 1; end > 0; end--) {
        ;[nums[0], nums[end]] = [nums[end], nums[0]]
        siftDown(0, end)
    }
    return nums
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
function quickSort(nums) {
    const sort = (lo, hi) => { // sắp nums[lo..hi]
        while (lo < hi) {
            const pivot = nums[lo + Math.floor(Math.random() * (hi - lo + 1))]
            let lt = lo, i = lo, gt = hi
            while (i <= gt) {
                const x = nums[i]
                if (x < pivot) { nums[i] = nums[lt]; nums[lt] = x; lt++; i++ }
                else if (x > pivot) { nums[i] = nums[gt]; nums[gt] = x; gt-- } // i đứng yên: ô vừa đổi về chưa xét
                else i++
            }
            // [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
            if (lt - lo < hi - gt) { sort(lo, lt - 1); lo = gt + 1 }
            else { sort(gt + 1, hi); hi = lt - 1 }
        }
    }
    sort(0, nums.length - 1)
    return nums
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
function countingSort(nums) {
    const OFFSET = 50000
    const count = new Int32Array(2 * OFFSET + 1)
    for (const x of nums) count[x + OFFSET]++
    let k = 0
    for (let v = 0; v < count.length; v++) {
        for (let c = count[v]; c > 0; c--) nums[k++] = v - OFFSET
    }
    return nums
}
```

```php
<?php
// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ $buf cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
function mergeSort(array $nums): array {
    $buf = $nums;
    mergeSortRange($nums, $buf, 0, count($nums));
    return $nums;
}

function mergeSortRange(array &$nums, array &$buf, int $lo, int $hi): void { // sắp nums[lo..hi)
    if ($hi - $lo < 2) return;
    $mid = intdiv($lo + $hi, 2);
    mergeSortRange($nums, $buf, $lo, $mid);
    mergeSortRange($nums, $buf, $mid, $hi);
    $i = $lo; $j = $mid; $k = $lo;
    while ($i < $mid && $j < $hi) $buf[$k++] = $nums[$i] <= $nums[$j] ? $nums[$i++] : $nums[$j++]; // <= giữ ổn định
    while ($i < $mid) $buf[$k++] = $nums[$i++];
    while ($j < $hi) $buf[$k++] = $nums[$j++];
    for ($k = $lo; $k < $hi; $k++) $nums[$k] = $buf[$k];
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
function heapSort(array $nums): array {
    $n = count($nums);
    for ($i = intdiv($n, 2) - 1; $i >= 0; $i--) siftDown($nums, $i, $n); // heapify O(n)
    for ($end = $n - 1; $end > 0; $end--) {
        [$nums[0], $nums[$end]] = [$nums[$end], $nums[0]];
        siftDown($nums, 0, $end);
    }
    return $nums;
}

function siftDown(array &$nums, int $i, int $size): void {
    while (true) {
        $l = 2 * $i + 1; $r = $l + 1; $big = $i;
        if ($l < $size && $nums[$l] > $nums[$big]) $big = $l;
        if ($r < $size && $nums[$r] > $nums[$big]) $big = $r;
        if ($big === $i) return;
        [$nums[$i], $nums[$big]] = [$nums[$big], $nums[$i]];
        $i = $big;
    }
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
function quickSort(array $nums): array {
    quickSortRange($nums, 0, count($nums) - 1);
    return $nums;
}

function quickSortRange(array &$nums, int $lo, int $hi): void { // sắp nums[lo..hi]
    while ($lo < $hi) {
        $pivot = $nums[random_int($lo, $hi)];
        $lt = $lo; $i = $lo; $gt = $hi;
        while ($i <= $gt) {
            $x = $nums[$i];
            if ($x < $pivot) { $nums[$i] = $nums[$lt]; $nums[$lt] = $x; $lt++; $i++; }
            elseif ($x > $pivot) { $nums[$i] = $nums[$gt]; $nums[$gt] = $x; $gt--; } // i đứng yên: ô vừa đổi về chưa xét
            else $i++;
        }
        // [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
        if ($lt - $lo < $hi - $gt) { quickSortRange($nums, $lo, $lt - 1); $lo = $gt + 1; }
        else { quickSortRange($nums, $gt + 1, $hi); $hi = $lt - 1; }
    }
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
function countingSort(array $nums): array {
    $OFFSET = 50000;
    $count = array_fill(0, 2 * $OFFSET + 1, 0);
    foreach ($nums as $x) $count[$x + $OFFSET]++;
    $k = 0;
    foreach ($count as $v => $c) {
        for (; $c > 0; $c--) $nums[$k++] = $v - $OFFSET;
    }
    return $nums;
}
```

```rust
use std::time::{SystemTime, UNIX_EPOCH};

// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
fn merge_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sort(nums: &mut [i32], buf: &mut [i32]) {
        let n = nums.len();
        if n < 2 {
            return;
        }
        let mid = n / 2;
        sort(&mut nums[..mid], &mut buf[..mid]);
        sort(&mut nums[mid..], &mut buf[mid..]);
        let (mut i, mut j, mut k) = (0, mid, 0);
        while i < mid && j < n {
            if nums[i] <= nums[j] { // <= giữ ổn định
                buf[k] = nums[i];
                i += 1;
            } else {
                buf[k] = nums[j];
                j += 1;
            }
            k += 1;
        }
        buf[k..k + mid - i].copy_from_slice(&nums[i..mid]);
        k += mid - i;
        buf[k..k + n - j].copy_from_slice(&nums[j..n]);
        nums.copy_from_slice(&buf[..n]);
    }
    let mut buf = vec![0; nums.len()];
    sort(&mut nums, &mut buf);
    nums
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
fn heap_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sift_down(nums: &mut [i32], mut i: usize, size: usize) {
        loop {
            let (l, r) = (2 * i + 1, 2 * i + 2);
            let mut big = i;
            if l < size && nums[l] > nums[big] {
                big = l;
            }
            if r < size && nums[r] > nums[big] {
                big = r;
            }
            if big == i {
                return;
            }
            nums.swap(i, big);
            i = big;
        }
    }
    let n = nums.len();
    for i in (0..n / 2).rev() { // heapify O(n)
        sift_down(&mut nums, i, n);
    }
    for end in (1..n).rev() {
        nums.swap(0, end);
        sift_down(&mut nums, 0, end);
    }
    nums
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
// Thư viện chuẩn của Rust không có bộ sinh số ngẫu nhiên, nên dùng xorshift tự viết.
fn quick_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sort(nums: &mut [i32], rng: &mut u64) {
        let mut s = nums; // khúc đang sắp, co lại sau mỗi vòng
        while s.len() > 1 {
            *rng ^= *rng << 13;
            *rng ^= *rng >> 7;
            *rng ^= *rng << 17;
            let pivot = s[(*rng % s.len() as u64) as usize];
            let (mut lt, mut i, mut gt) = (0usize, 0usize, s.len()); // gt là biên mở: (gt-1) là ô chưa xét cuối
            while i < gt {
                if s[i] < pivot {
                    s.swap(i, lt);
                    lt += 1;
                    i += 1;
                } else if s[i] > pivot {
                    gt -= 1;
                    s.swap(i, gt); // i đứng yên: ô vừa đổi về chưa xét
                } else {
                    i += 1;
                }
            }
            // [0, lt) < chốt, [lt, gt) = chốt, [gt, len) > chốt
            let (left, rest) = s.split_at_mut(lt);
            let right = &mut rest[gt - lt..];
            if left.len() < right.len() {
                sort(left, rng);
                s = right;
            } else {
                sort(right, rng);
                s = left;
            }
        }
    }
    let mut rng = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos() as u64 | 1;
    sort(&mut nums, &mut rng);
    nums
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
fn counting_sort(mut nums: Vec<i32>) -> Vec<i32> {
    const OFFSET: i32 = 50000;
    let mut count = vec![0usize; (2 * OFFSET + 1) as usize];
    for &x in &nums {
        count[(x + OFFSET) as usize] += 1;
    }
    let mut k = 0;
    for (v, &c) in count.iter().enumerate() {
        for _ in 0..c {
            nums[k] = v as i32 - OFFSET;
            k += 1;
        }
    }
    nums
}
```

Mỗi file kiểm 9 ca. Tám ca cố định gồm một phần tử, hai phần tử, toàn số trùng, mảng đã sắp, mảng sắp ngược và hai đầu mút ±50 000. Ca thứ chín sinh 300 mảng ngẫu nhiên bằng cùng bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi cả bốn cách khớp với hàm sắp có sẵn (chỉ dùng để kiểm). Kết quả của cả bảy ngôn ngữ:

```text
9/9 ca đúng
```

Bản Python còn chạy thử quicksort chốt cố định trên 5000 số đã sắp, để thấy bẫy đệ quy:

```text
chốt cố định, n=5000 đã sắp: RecursionError (giới hạn 1000)
chốt ngẫu nhiên ba phần, n=5000 đã sắp: chạy xong
9/9 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **"Quicksort luôn nhanh nhất."** Chỉ đúng khi chốt chia đều. Với chốt cố định, mảng đã sắp cần 12,5 triệu phép so ở n = 5000 thay vì khoảng 70 nghìn.
- **Chốt ngẫu nhiên là đủ.** Không: với mảng toàn số trùng, phân hoạch hai phần vẫn O(n²) dù chốt chọn thế nào. Bảng đo ở trên cho thấy đúng 12 497 500 phép so.
- **Tiến `i` sau khi đổi với `gt`.** Số vừa đổi về chưa xét, tiến `i` sẽ bỏ sót nó và mảng ra sai.
- **Merge sort cấp mảng mới ở mỗi lần trộn.** Vẫn O(n log n), nhưng tổng lượng cấp phát là O(n log n) và chậm thấy rõ. Cấp một `buf` duy nhất.
- **Dùng `<` thay vì `<=` khi trộn.** Kết quả vẫn sắp đúng, nhưng mất tính ổn định: hai số bằng nhau có thể đổi thứ tự.
- **Heapify từ đầu mảng.** Vun từ ô 0 tiến lên thì sai, vì khi vun một nút, hai cây con của nó phải là heap rồi. Phải đi từ `n/2 − 1` lùi về 0.
- **Python: đệ quy sâu.** Giới hạn mặc định là 1000 tầng. Quicksort chốt cố định trên 5000 số đã sắp báo `RecursionError`. Tăng `sys.setrecursionlimit` chỉ che lỗi; đệ quy vào khúc nhỏ mới chữa tận gốc.
- **JavaScript: `sort()` không có hàm so sánh.** Hàm sắp có sẵn so theo chuỗi, nên `[10, 9, -1]` thành `[-1, 10, 9]`. Bài này cấm hàm sắp có sẵn, nhưng file kiểm vẫn dùng nó làm chuẩn so, nên phải truyền `(a, b) => a - b`.
- **Java: `(lo + hi) / 2` tràn số.** Với n ≤ 5 · 10⁴ thì không tràn, nhưng thói quen tốt là `(lo + hi) >>> 1`.
- **Go: hàm đệ quy dạng closure.** Phải khai báo `var sort func(lo, hi int)` trước rồi mới gán, vì một closure không gọi được chính nó trong lúc đang được định nghĩa.
- **PHP: mảng truyền theo giá trị.** Hàm phụ phải nhận `array &$nums`, nếu không nó sửa một bản sao và mảng gốc giữ nguyên.
- **Rust: không có bộ sinh số ngẫu nhiên trong thư viện chuẩn.** Bản Rust dùng xorshift tự viết. Còn để vừa đệ quy khúc này vừa giữ khúc kia, nó tách lát cắt bằng `split_at_mut`, vì borrow checker không cho hai tham chiếu `&mut` vào cùng một lát.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao heapify chỉ tốn O(n) chứ không phải O(n log n)?
> Một nút ở độ cao h chìm tối đa h bước. Có khoảng n/2 nút ở độ cao 0, n/4 ở độ cao 1, n/8 ở độ cao 2… Tổng n · (0/2 + 1/4 + 2/8 + …) bị chặn bởi n, nên heapify là O(n).

> [!question]- Mảng toàn số 7 dài n. Quicksort chốt ngẫu nhiên hai phần và ba phần tốn bao nhiêu phép so?
> Hai phần: mỗi lần chia chỉ bớt một phần tử, tổng n(n − 1)/2. Ba phần: lượt đầu đưa cả mảng vào khúc "bằng chốt", n − 1 phép so là xong.

> [!question]- Vì sao đệ quy vào khúc nhỏ hơn giữ ngăn xếp gọi sâu tối đa log₂ n?
> Khúc nhỏ hơn có kích thước tối đa bằng nửa đoạn đang sắp. Mỗi tầng đệ quy mới vì thế xử lý một đoạn không quá nửa đoạn của tầng trên, và chỉ có thể chia đôi như vậy log₂ n lần. Khúc lớn được xử lý bằng vòng lặp ở cùng tầng, nên không tăng độ sâu.

> [!question]- Nếu giá trị trải từ −10⁹ tới 10⁹, counting sort còn dùng được không?
> Không: mảng đếm cần 2 · 10⁹ + 1 ô. Có thể nén giá trị (chỉ giữ các giá trị xuất hiện), nhưng như thế lại phải sắp các giá trị đó, tức quay về sắp bằng so sánh. Radix sort theo từng nhóm bit là một lối khác.

> [!question]- Đề hỏi bộ nhớ phụ nhỏ nhất. Chọn cách nào, và đánh đổi gì?
> Heap sort: O(1) bộ nhớ phụ, O(n log n) trong mọi trường hợp. Đổi lại, nó không ổn định và thường chậm hơn quicksort một chút, vì nhảy khắp mảng.

## Tham khảo

- [LeetCode 912: Sort an Array](https://leetcode.com/problems/sort-an-array/)
- [Sedgewick và Wayne, Algorithms 4th ed., mục 2.3 Quicksort](https://algs4.cs.princeton.edu/23quicksort/), gồm phân hoạch ba phần của Dijkstra
- [Sedgewick và Wayne, mục 2.2 Mergesort](https://algs4.cs.princeton.edu/22mergesort/)
- [Sedgewick và Wayne, mục 2.4 Priority Queues](https://algs4.cs.princeton.edu/24pq/), gồm heap sort
