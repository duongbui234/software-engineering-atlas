---
title: "Greatest Common Divisor Traversal"
description: "Kiểm tra mọi cặp chỉ số có đi tới nhau qua các bước có GCD lớn hơn 1, bằng cách gộp chỉ số theo thừa số nguyên tố thay vì thử từng cặp."
date: 2026-12-05
tags: [algorithms, neetcode, graph, union-find, math]
type: problem
level: advanced
draft: false
lc: 2709
sources:
  - https://leetcode.com/problems/greatest-common-divisor-traversal/
  - https://cp-algorithms.com/algebra/prime-sieve-linear.html
  - https://cp-algorithms.com/data_structures/disjoint_set_union.html
---

> [!tldr] Đọc nhanh
> - Mỗi chỉ số là một đỉnh. Hai chỉ số có cạnh khi hai giá trị có [[concepts/euclidean-algorithm|GCD]] lớn hơn 1, tức là chung ít nhất một thừa số nguyên tố. Đề hỏi đồ thị đó có đúng một [[concepts/connected-component|thành phần liên thông]] hay không.
> - Thử mọi cặp rồi gộp bằng [[concepts/disjoint-set-union|Union-Find]] là đúng, nhưng tốn n(n−1)/2 lần tính GCD: 5·10⁹ lần khi n = 10⁵.
> - Thay vì nối hai chỉ số với nhau, nối mỗi chỉ số với **thừa số nguyên tố** của nó. Một bảng `owner[p]` nhớ chỉ số đầu tiên chứa p, mọi chỉ số sau chứa p chỉ cần gộp với chỉ số đó.
> - [[concepts/smallest-prime-factor-sieve|Sàng ước nguyên tố nhỏ nhất]] phân tích mỗi số trong O(log V). Trên 10⁴ số ngẫu nhiên, cách thử mọi cặp mất 6,3 giây, cách theo thừa số mất 2 ms.
> - Bẫy biên: một phần tử thì luôn `true`; có số 1 mà n > 1 thì luôn `false`, vì 1 không có thừa số nguyên tố nào.

> [!info] Bối cảnh
> Bài LeetCode 2709 (Hard), thuộc [[posts/2026-11-27-neetcode-union-find|ga 4: Union-Find]] trên [[series/neetcode-grph|tuyến NeetCode: Đồ thị]]. Ga đó gộp nhóm khi cạnh được cho sẵn. Ở bài này cạnh không được cho: mình phải tự nhận ra cạnh từ số học, và mẹo là đừng bao giờ liệt kê hết các cạnh. Bạn chỉ cần biết mảng, vòng lặp và phép chia lấy dư.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **GCD** (ước chung lớn nhất) của a và b là số lớn nhất chia hết cả hai. GCD lớn hơn 1 nghĩa là a và b chung ít nhất một số nguyên tố. Cách tính: [[concepts/euclidean-algorithm|thuật toán Euclid]].
> - **Thừa số nguyên tố** của 60 là 2, 3 và 5, vì 60 = 2² · 3 · 5. Mình chỉ quan tâm *tập* thừa số, không quan tâm số mũ.
> - [[concepts/disjoint-set-union|DSU]] (Union-Find) giữ các nhóm rời nhau, với `find` trả gốc của nhóm và `union` gộp hai nhóm. Ở đây nó còn đếm số nhóm còn lại.
> - **Sàng** là cách tính trước một bảng cho mọi số từ 2 đến V bằng cách gạch bội số. Bảng `spf[x]` lưu ước nguyên tố nhỏ nhất của x.
> - V là giá trị lớn nhất trong mảng, tối đa 10⁵.

## Hình dung trước: câu lạc bộ theo thừa số

Mỗi phần tử của mảng là một người. Mỗi số nguyên tố là một câu lạc bộ. Người mang giá trị 15 vào câu lạc bộ 3 và câu lạc bộ 5; người mang 7 chỉ vào câu lạc bộ 7. Hai người quen nhau trực tiếp khi họ chung một câu lạc bộ, và tin nhắn được chuyển qua người quen của người quen. Câu hỏi là tin nhắn từ bất kỳ ai có tới được bất kỳ ai khác không.

Không cần cho mọi cặp thành viên bắt tay nhau: mỗi câu lạc bộ chỉ cần một **trưởng nhóm** là người đến đầu tiên, và ai đến sau thì kết nối với trưởng nhóm. Các thành viên của cùng một câu lạc bộ vẫn nối với nhau qua trưởng nhóm.

| Đời thường | Khái niệm |
|---|---|
| Một người | một chỉ số i trong `nums` |
| Một câu lạc bộ | một số nguyên tố p |
| Người vào câu lạc bộ p | p chia hết `nums[i]` |
| Hai người chung một câu lạc bộ | `gcd(nums[i], nums[j]) > 1` |
| Trưởng nhóm của câu lạc bộ p | `owner[p]`, chỉ số đầu tiên chứa p |
| Kết nối với trưởng nhóm | `union(owner[p], i)` |
| Sổ tra nhanh "số này vào những câu lạc bộ nào" | sàng `spf` |
| Người mang số 1, không vào câu lạc bộ nào | chỉ số bị cô lập, đáp án `false` |

Với mảng `[15, 7, 21, 25]`, ba câu lạc bộ 3, 5 và 7 nối cả bốn người thành một nhóm, dù 7 và 25 không chung thừa số nào:

```mermaid
flowchart LR
  A["i=0: 15"] --- P3(("3"))
  A --- P5(("5"))
  B["i=1: 7"] --- P7(("7"))
  C["i=2: 21"] --- P3
  C --- P7
  D["i=3: 25"] --- P5
```

## Vấn đề: mọi cặp chỉ số có đi tới nhau không

Cho mảng `nums` có từ 1 đến 10⁵ phần tử, mỗi phần tử từ 1 đến 10⁵. Từ chỉ số i được bước sang chỉ số j (i ≠ j) khi `gcd(nums[i], nums[j]) > 1`. Trả về `true` nếu với **mọi** cặp i < j đều có một dãy bước đi từ i tới j, ngược lại trả về `false`.

Ví dụ của mình: `[10, 7, 21]` cho `false`, vì 10 không chung thừa số với 7 hay 21. `[5, 10, 7, 14]` cho `true`: 5–10 qua thừa số 5, 7–14 qua 7, và 10–14 qua 2 nối hai nhóm lại. Đề gốc ở [LeetCode 2709](https://leetcode.com/problems/greatest-common-divisor-traversal/).

"Mọi cặp đi tới nhau" chính là "đồ thị liên thông". Vì vậy câu trả lời chỉ phụ thuộc số nhóm cuối cùng: bằng 1 là `true`.

## Cơ chế

### Cách 1: thử mọi cặp, O(n² log V)

Duyệt mọi cặp i < j, tính GCD bằng thuật toán Euclid, gộp hai chỉ số khi GCD lớn hơn 1. Cuối cùng kiểm tra DSU còn đúng một nhóm. Cách này đúng và dễ kiểm, nên mình giữ nó làm lời giải đối chiếu trong mọi file.

Chi phí là n(n−1)/2 lần GCD, mỗi lần O(log V). Với n = 10⁵ là khoảng 5·10⁹ lần, không thể qua giới hạn thời gian.

### Cách 2: gộp theo thừa số nguyên tố, O(V log log V + n log V)

Hai số có GCD lớn hơn 1 khi và chỉ khi chung một số nguyên tố p. Vậy thay vì hỏi từng cặp, mình hỏi từng số "bạn chứa những p nào", rồi nối qua p:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  S["sàng spf[x]<br/>cho x từ 2 tới V"] --> L["lấy chỉ số i tiếp theo"]
  L --> Q1["nums[i] = 1?<br/>có: trả false"]
  Q1 -->|"không"| F["p = spf[v]<br/>thừa số nhỏ nhất còn lại"]
  F --> U["owner[p] trống: ghi i<br/>có rồi: union(owner[p], i)"]
  U --> D["chia v cho p tới hết"]
  D -->|"v > 1"| F
  D -->|"v = 1"| L
  L -->|"hết mảng"| E["còn đúng 1 nhóm?"]
```

Từng bước:

| Bước | Việc làm | Vì sao |
|---|---|---|
| 1 | Sàng `spf` tới V = max(nums) | để phân tích mỗi số mà không thử chia |
| 2 | Với mỗi i, lặp `p = spf[v]` rồi chia v cho p tới khi hết p | mỗi vòng lấy ra một thừa số nguyên tố **khác nhau** |
| 3 | Nếu `owner[p]` chưa có ai, ghi i vào; nếu có, `union(owner[p], i)` | mọi chỉ số chứa p cùng nhóm với chỉ số đầu tiên chứa p |
| 4 | Gặp `nums[i] = 1` khi n > 1, trả `false` ngay | 1 không có thừa số, chỉ số đó không có cạnh nào |
| 5 | Trả `groups == 1` | liên thông khi chỉ còn một nhóm |

Vì sao chỉ cần nối với `owner[p]`? Giả sử k chỉ số cùng chứa p. Cách 1 nối k(k−1)/2 cặp; cách 2 nối k − 1 lần, mỗi lần với cùng một chỉ số. Sau k − 1 lần gộp, cả k chỉ số đã ở chung nhóm, nên các cạnh còn lại không đổi kết quả. Số lần `union` tổng cộng không vượt quá tổng số thừa số khác nhau của các phần tử.

Với V ≤ 10⁵, một số có nhiều nhất 6 thừa số nguyên tố khác nhau, vì 2 · 3 · 5 · 7 · 11 · 13 = 30 030 còn nhân thêm 17 thì vượt 10⁵. Vậy mỗi chỉ số gây tối đa 6 lần `union`.

**Độ phức tạp.** Sàng tốn O(V log log V), mỗi số được phân tích trong O(log V) phép chia, và DSU có [[concepts/path-compression|nén đường]] cùng [[concepts/union-by-size|gộp theo kích thước]] gần như O(1) mỗi thao tác. Tổng cộng O(V log log V + n log V) thời gian, O(n + V) bộ nhớ.

### Đo hai cách

Bản TypeScript có cờ `--do` để đo trên n số ngẫu nhiên trong [2, 10⁵] (Node 24, một máy):

| n | Thử mọi cặp | Gộp theo thừa số |
|---|---|---|
| 1 000 | 60,5 ms | 0,6 ms |
| 3 000 | 545,0 ms | 0,9 ms |
| 10 000 | 6 295,8 ms | 2,0 ms |
| 100 000 | không chạy (ước khoảng 10 phút) | 16,8 ms |

Thời gian của cách thử mọi cặp tăng khoảng 9–12 lần mỗi khi n tăng chừng 3 lần, đúng dáng O(n²). Cách theo thừa số gần như chỉ phụ thuộc chi phí sàng.

## Ví dụ chạy được

[TypeScript](../code/neetcode-greatest-common-divisor-traversal/solution.ts) · [Python](../code/neetcode-greatest-common-divisor-traversal/solution.py) · [Go](../code/neetcode-greatest-common-divisor-traversal/solution.go) · [Java](../code/neetcode-greatest-common-divisor-traversal/solution.java) · [JavaScript](../code/neetcode-greatest-common-divisor-traversal/solution.js) · [PHP](../code/neetcode-greatest-common-divisor-traversal/solution.php) · [Rust](../code/neetcode-greatest-common-divisor-traversal/solution.rs)

Mỗi file có cả hai cách và một lớp DSU (tìm gốc không đệ quy, nén đường, gộp theo kích thước, đếm số nhóm). Mười ca kiểm tra:
- bảy mảng nhỏ, mỗi mảng kiểm cả hai cách: `[15, 7, 21, 25]` → true, `[10, 7, 21]` → false, `[9]` → true, `[1, 1]` → false, `[4, 1, 8]` → false, `[6, 35]` → false (hai hợp số không chung thừa số), `[5, 10, 7, 14]` → true (nối gián tiếp qua 2);
- 300 mảng ngẫu nhiên (n ≤ 60, giá trị ≤ 60, sinh bằng bộ sinh MINSTD với hạt 2709), hai cách phải cho cùng đáp án;
- 10⁵ số chẵn → true, và cùng mảng đó với một phần tử thay bằng số nguyên tố 99 991 → false.

Các tab dưới đây là cách 2 trong từng file:

```ts
function canTraverseAllPairs(nums: number[]): boolean {
  const n = nums.length
  if (n === 1) return true
  let maxV = 0
  for (const v of nums) maxV = Math.max(maxV, v)
  const spf = new Int32Array(maxV + 1)
  for (let i = 2; i <= maxV; i++) {
    if (spf[i] !== 0) continue
    for (let j = i; j <= maxV; j += i) if (spf[j] === 0) spf[j] = i
  }
  const owner = new Int32Array(maxV + 1).fill(-1)
  const dsu = new DisjointSet(n)
  for (let i = 0; i < n; i++) {
    let v = nums[i]
    if (v === 1) return false
    while (v > 1) {
      const p = spf[v]
      if (owner[p] === -1) owner[p] = i
      else dsu.union(owner[p], i)
      while (v % p === 0) v /= p
    }
  }
  return dsu.groups === 1
}
```

```python
def can_traverse_all_pairs(nums):
    n = len(nums)
    if n == 1:
        return True
    max_v = max(nums)
    spf = [0] * (max_v + 1)
    for i in range(2, max_v + 1):
        if spf[i] == 0:
            for j in range(i, max_v + 1, i):
                if spf[j] == 0:
                    spf[j] = i
    owner = [-1] * (max_v + 1)
    dsu = DisjointSet(n)
    for i, v in enumerate(nums):
        if v == 1:
            return False
        while v > 1:
            p = spf[v]
            if owner[p] == -1:
                owner[p] = i
            else:
                dsu.union(owner[p], i)
            while v % p == 0:
                v //= p
    return dsu.groups == 1
```

```go
func canTraverseAllPairs(nums []int) bool {
	n := len(nums)
	if n == 1 {
		return true
	}
	maxV := 0
	for _, v := range nums {
		maxV = max(maxV, v)
	}
	spf := make([]int, maxV+1)
	for i := 2; i <= maxV; i++ {
		if spf[i] != 0 {
			continue
		}
		for j := i; j <= maxV; j += i {
			if spf[j] == 0 {
				spf[j] = i
			}
		}
	}
	owner := make([]int, maxV+1)
	for i := range owner {
		owner[i] = -1
	}
	d := newDisjointSet(n)
	for i, v := range nums {
		if v == 1 {
			return false
		}
		for v > 1 {
			p := spf[v]
			if owner[p] == -1 {
				owner[p] = i
			} else {
				d.union(owner[p], i)
			}
			for v%p == 0 {
				v /= p
			}
		}
	}
	return d.groups == 1
}
```

```java
static boolean canTraverseAllPairs(int[] nums) {
    int n = nums.length;
    if (n == 1) return true;
    int maxV = 0;
    for (int v : nums) maxV = Math.max(maxV, v);
    int[] spf = new int[maxV + 1];
    for (int i = 2; i <= maxV; i++) {
        if (spf[i] != 0) continue;
        for (int j = i; j <= maxV; j += i) if (spf[j] == 0) spf[j] = i;
    }
    int[] owner = new int[maxV + 1];
    Arrays.fill(owner, -1);
    DisjointSet dsu = new DisjointSet(n);
    for (int i = 0; i < n; i++) {
        int v = nums[i];
        if (v == 1) return false;
        while (v > 1) {
            int p = spf[v];
            if (owner[p] == -1) owner[p] = i;
            else dsu.union(owner[p], i);
            while (v % p == 0) v /= p;
        }
    }
    return dsu.groups == 1;
}
```

```javascript
function canTraverseAllPairs(nums) {
  const n = nums.length
  if (n === 1) return true
  let maxV = 0
  for (const v of nums) maxV = Math.max(maxV, v)
  const spf = new Int32Array(maxV + 1)
  for (let i = 2; i <= maxV; i++) {
    if (spf[i] !== 0) continue
    for (let j = i; j <= maxV; j += i) if (spf[j] === 0) spf[j] = i
  }
  const owner = new Int32Array(maxV + 1).fill(-1)
  const dsu = new DisjointSet(n)
  for (let i = 0; i < n; i++) {
    let v = nums[i]
    if (v === 1) return false
    while (v > 1) {
      const p = spf[v]
      if (owner[p] === -1) owner[p] = i
      else dsu.union(owner[p], i)
      while (v % p === 0) v /= p
    }
  }
  return dsu.groups === 1
}
```

```php
function canTraverseAllPairs(array $nums): bool {
    $n = count($nums);
    if ($n === 1) return true;
    $maxV = max($nums);
    $spf = array_fill(0, $maxV + 1, 0);
    for ($i = 2; $i <= $maxV; $i++) {
        if ($spf[$i] !== 0) continue;
        for ($j = $i; $j <= $maxV; $j += $i) if ($spf[$j] === 0) $spf[$j] = $i;
    }
    $owner = array_fill(0, $maxV + 1, -1);
    $dsu = new DisjointSet($n);
    foreach ($nums as $i => $v) {
        if ($v === 1) return false;
        while ($v > 1) {
            $p = $spf[$v];
            if ($owner[$p] === -1) $owner[$p] = $i;
            else $dsu->union($owner[$p], $i);
            while ($v % $p === 0) $v = intdiv($v, $p);
        }
    }
    return $dsu->groups === 1;
}
```

```rust
fn can_traverse_all_pairs(nums: &[i32]) -> bool {
    let n = nums.len();
    if n == 1 {
        return true;
    }
    let max_v = *nums.iter().max().unwrap() as usize;
    let mut spf = vec![0usize; max_v + 1];
    for i in 2..=max_v {
        if spf[i] != 0 {
            continue;
        }
        for j in (i..=max_v).step_by(i) {
            if spf[j] == 0 {
                spf[j] = i;
            }
        }
    }
    let mut owner: Vec<Option<usize>> = vec![None; max_v + 1];
    let mut dsu = DisjointSet::new(n);
    for (i, &value) in nums.iter().enumerate() {
        if value == 1 {
            return false;
        }
        let mut v = value as usize;
        while v > 1 {
            let p = spf[v];
            match owner[p] {
                None => owner[p] = Some(i),
                Some(first) => dsu.union(first, i),
            }
            while v % p == 0 {
                v /= p;
            }
        }
    }
    dsu.groups == 1
}
```


```text
10/10 ca đúng
```

Cả bảy file in cùng một dòng. Khi chạy `node solution.ts --do`, bản TypeScript in thêm các dòng đo ở bảng phía trên.

## Hiểu lầm và bẫy hay gặp

- **"Phải dựng đồ thị rồi BFS."** Dựng đồ thị theo cặp vẫn là n²/2 cạnh có thể có. Cái cần là số nhóm, không cần cạnh cụ thể, nên DSU qua thừa số bỏ qua hẳn bước liệt kê cạnh.
- **Nối mọi cặp cùng chứa p.** Nếu 5·10⁴ số chẵn, nối từng cặp qua thừa số 2 lại thành O(n²). Chỉ nối với `owner[p]` là đủ.
- **Quên số 1.** 1 chia hết cho không số nguyên tố nào, nên chỉ số chứa 1 không có cạnh. Với n > 1 đáp án luôn `false`, kể cả `[1, 1]`: gcd(1, 1) = 1, không lớn hơn 1.
- **Quên n = 1.** Không có cặp nào để kiểm, nên `[1]` hay `[9]` đều là `true`. Code trả `true` trước khi xét số 1.
- **Tưởng hai hợp số luôn đi được.** 6 = 2 · 3 và 35 = 5 · 7 không chung thừa số, nên `[6, 35]` là `false`.
- **Đếm cả số mũ.** Với 8 = 2³, vòng trong chia hết mọi thừa số 2 trước khi lấy `spf` tiếp theo. Nếu chỉ chia một lần, `spf[4] = 2` lại trả về 2 và mình gộp thừa với chính `owner[2]`; kết quả vẫn đúng nhưng tốn thêm vòng.
- **Java: tràn `int` khi sàng bắt đầu từ i·i.** Cách sàng quen thuộc gạch từ `i * i`, mà với i > 46 340 thì `i * i` vượt 2³¹ − 1 và thành số âm. File Java ở đây gạch từ `j = i` nên không gặp, còn nếu bắt đầu từ i·i thì cần ép kiểu `long`.
- **Python và PHP: `find` đệ quy.** Một chuỗi gộp dài có thể làm `find` đệ quy vượt giới hạn 1 000 tầng của Python. Mọi file ở đây tìm gốc bằng vòng lặp rồi nén đường ở lượt thứ hai.
- **Go: `max` có sẵn từ Go 1.21.** Với Go cũ hơn phải tự viết hàm `max`.
- **Rust: dùng `Option<usize>` cho `owner`.** Chỉ số kiểu `usize` không có giá trị −1, nên ô trống là `None` thay vì một số đặc biệt.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao "mọi cặp i < j đi tới nhau" tương đương với "DSU còn đúng một nhóm"?
> Đi tới nhau qua nhiều bước chính là cùng thành phần liên thông. Mọi cặp cùng thành phần nghĩa là chỉ có một thành phần.

> [!question]- Có k chỉ số cùng chứa thừa số 3. Cách 2 gọi `union` bao nhiêu lần cho thừa số này, và vì sao là đủ?
> k − 1 lần, mỗi lần giữa `owner[3]` và một chỉ số mới. Sau đó cả k chỉ số đã chung nhóm với `owner[3]`, nên mọi cặp trong k chỉ số đều cùng nhóm.

> [!question]- Không dùng sàng, chỉ chia thử từ 2 tới √v cho từng số thì có qua không?
> Có. √10⁵ ≈ 316, nên 10⁵ số tốn khoảng 3·10⁷ phép chia, vẫn trong giới hạn. Sàng chỉ làm phần phân tích nhanh hơn (O(log v) mỗi số) và đổi lại O(V) bộ nhớ.

> [!question]- Vì sao `[5, 10, 7, 14]` là `true` dù 5 và 7 không chung thừa số?
> 5 nối 10 qua thừa số 5, 7 nối 14 qua 7, và 10 nối 14 qua 2. Đường 5 → 10 → 14 → 7 đi qua hai bước trung gian.

## Tham khảo

- [Greatest Common Divisor Traversal (LeetCode 2709)](https://leetcode.com/problems/greatest-common-divisor-traversal/)
- [cp-algorithms: Linear Sieve](https://cp-algorithms.com/algebra/prime-sieve-linear.html), về bảng ước nguyên tố nhỏ nhất
- [cp-algorithms: Disjoint Set Union](https://cp-algorithms.com/data_structures/disjoint_set_union.html)
- [[posts/2026-11-27-neetcode-union-find|Ga 4: Union-Find]] và [[concepts/euclidean-algorithm|thuật toán Euclid]]
