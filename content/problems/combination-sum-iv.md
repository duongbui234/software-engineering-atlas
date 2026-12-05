---
title: "Combination Sum IV"
description: "Đếm số dãy có thứ tự cộng đúng đích bằng DP theo tổng, với vòng tổng ở ngoài và các ô trung gian có thể vượt 64 bit."
date: 2026-12-05T10:00:00+07:00
tags: [algorithms, neetcode, dynamic-programming, knapsack]
type: problem
lc: 377
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/combination-sum-iv/
  - https://leetcode.com/problems/coin-change-ii/
  - https://cses.fi/problemset/task/1635
---

> [!tldr] Đọc nhanh
> - Tên bài có chữ "combination" nhưng đề đếm **dãy có thứ tự**: `1 + 2` và `2 + 1` là hai đáp án khác nhau.
> - Gọi `ways[t]` là số dãy cộng đúng `t`. Chọn số **cuối** của dãy là `x` thì phần trước là một dãy cộng `t − x`, nên `ways[t] = Σ ways[t − x]`.
> - Vòng tổng nằm ngoài, vòng các số nằm trong. Đảo hai vòng như [[problems/coin-change-ii|Coin Change II]] thì thu được số tổ hợp, không phải số dãy.
> - Đáp án vừa 32 bit, nhưng một ô không dẫn tới đích có thể lớn cỡ 2⁹⁸. Chặn mỗi phép cộng ở 2³¹ − 1 giữ đáp án đúng ở mọi ngôn ngữ.

> [!info] Bối cảnh
> Bài LeetCode 377 thuộc [[posts/2026-11-27-neetcode-knapsack|ga DP-03: Ba lô và đổi tiền]] trên **tuyến NeetCode: Quy hoạch động**. Ga đó đã so hai thứ tự vòng lặp trên Coin Change II. Bài này lấy đúng thứ tự còn lại và cho thấy nó đếm thứ khác. Bạn chỉ cần mảng, vòng lặp và đệ quy.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Dãy có thứ tự** (ordered sequence): danh sách các số mà vị trí có ý nghĩa, nên `[1, 2]` khác `[2, 1]`.
> - **Tổ hợp** (combination): chỉ quan tâm mỗi số xuất hiện mấy lần. Xem [[concepts/coin-combinations|Coin Combinations]].
> - [[concepts/unbounded-knapsack|Ba lô không giới hạn]]: mỗi món dùng lại được bao nhiêu lần cũng được.
> - [[concepts/memoization|Memoization]]: lưu đáp án của một bài con để lần sau đọc lại thay vì tính lại.
> - **Tràn số** (overflow): kết quả phép tính lớn hơn kiểu số chứa được. Có ngôn ngữ quấn vòng âm thầm, có ngôn ngữ dừng chương trình.

## Hình dung trước: xếp các bậc lên cầu thang

Một cầu thang cao `t` bậc. Mỗi bước bạn được nhảy một trong vài độ cao cho sẵn, ví dụ 1, 2 hoặc 3 bậc. Hỏi có bao nhiêu cách leo tới đỉnh. Leo `1` rồi `2` khác leo `2` rồi `1`, vì bạn đứng ở bậc khác nhau giữa chừng. Đó chính là đếm dãy có thứ tự.

| Đời thường | Khái niệm |
|---|---|
| Chiều cao cầu thang | `target` |
| Các độ cao nhảy được | `nums` |
| Một cách leo, ghi theo thứ tự các bước | Một dãy có thứ tự |
| Bước cuối cùng đặt chân lên đỉnh | Số cuối `x` của dãy |
| Số cách leo tới bậc `t` | `ways[t]` |
| Bậc chưa ai leo tới vẫn được ghi số rất lớn | Ô trung gian tràn số |

```mermaid
flowchart TB
  A["Đứng ở bậc t"]
  B["Bước cuối dài x"]
  C["Trước đó đứng ở bậc t − x"]
  D["Cộng số cách tới<br/>mọi bậc t − x"]
  A --> B --> C --> D
```

## Vấn đề: đếm dãy, không phải tập

Cho một mảng `nums` gồm 1 đến 200 số nguyên dương **phân biệt**, mỗi số từ 1 đến 1000, và một đích `target` từ 1 đến 1000. Mỗi số dùng lại bao nhiêu lần cũng được. Đếm số dãy có thứ tự gồm các phần tử của `nums` có tổng đúng bằng `target`. Đề bảo đảm đáp án vừa số nguyên có dấu 32 bit.

Ví dụ của mình: `nums = [2, 5, 7]`, `target = 10`. Chỉ có `2 + 2 + 2 + 2 + 2` và `5 + 5`, nên đáp án là 2. Với `nums = [3, 4]`, `target = 12`, có `3 + 3 + 3 + 3` và `4 + 4 + 4`, cũng là 2, vì `3·a + 4·b = 12` chỉ có hai nghiệm không âm và mỗi nghiệm chỉ dùng một loại số. Với `nums = [1, 2, 3]`, `target = 4`, có 7 dãy: `1111`, `112`, `121`, `211`, `22`, `13`, `31`.

Đề gốc ở [LeetCode 377](https://leetcode.com/problems/combination-sum-iv/). Đề còn hỏi thêm: nếu `nums` có số âm thì sao? Mình trả lời ở phần bẫy.

## Cơ chế

### Cách 1: vét cạn theo số hạng đầu

Thử từng `x` làm số hạng đầu, rồi đếm các dãy cộng đúng `target − x`. Khi phần còn lại bằng 0, có đúng một dãy (dãy rỗng). Cây gọi phân nhánh theo `len(nums)` ở mỗi tầng và sâu tới `target / min(nums)` tầng. Với `[1, 2, 3]` và đích 27, cây có 8 646 064 lá, đúng bằng số dãy, vì mỗi lá là một dãy.

### Cách 2: đệ quy có nhớ

Hai nhánh khác nhau thường dẫn tới cùng phần còn lại. `1 + 2` và `2 + 1` đều để lại `target − 3`. Lưu `count(r)` lần đầu tính, lần sau đọc lại. Có tối đa `target` phần còn lại khác nhau, mỗi cái thử `n` số, nên tốn `O(target · n)` thời gian và `O(target)` bộ nhớ cộng ngăn xếp sâu tới `target / min(nums)` tầng.

### Cách 3: bảng từ tổng 0 lên

Đặt `ways[0] = 1` (dãy rỗng). Với mỗi tổng `t` từ 1 tới `target`, cộng `ways[t − x]` cho mọi `x ≤ t`. Phép cộng đúng vì mỗi dãy cộng `t` có **đúng một** số cuối. Nhóm các dãy theo số cuối chia chúng thành các phần không giao nhau, và bỏ số cuối `x` biến phần đó thành mọi dãy cộng `t − x`.

| t | 0 | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|---:|
| `ways[t]` với `[1, 2, 3]` | 1 | 1 | 2 | 4 | 7 |
| cách tính | dãy rỗng | `w0` | `w1 + w0` | `w2 + w1 + w0` | `w3 + w2 + w1` |

Thời gian `O(target · n)`, bộ nhớ `O(target)`. Với giới hạn đề, nhiều nhất 200 000 phép cộng.

### Thứ tự hai vòng quyết định đếm cái gì

[[problems/coin-change-ii|Coin Change II]] dùng cùng mảng nhưng đặt vòng các số ở ngoài. Khi đó mỗi số được xét xong hẳn trước khi sang số kế tiếp, nên một tập chỉ được tạo theo một thứ tự duy nhất: các số theo thứ tự trong mảng. Đặt vòng tổng ở ngoài thì ở mỗi tổng, số cuối được chọn tự do, nên mọi hoán vị đều được đếm.

```mermaid
flowchart TB
  A["Cùng mảng ways, ways[0] = 1"]
  B["Vòng số ngoài,<br/>vòng tổng trong"]
  C["Đếm tập: 2 + 3 = 3 + 2<br/>(Coin Change II)"]
  D["Vòng tổng ngoài,<br/>vòng số trong"]
  E["Đếm dãy: 2 + 3 ≠ 3 + 2<br/>(bài này)"]
  A --> B --> C
  A --> D --> E
```

Với `[2, 3]` và đích 5: thứ tự Coin Change II cho 1, thứ tự của bài này cho 2.

### Ô trung gian lớn hơn cả 64 bit

Lấy `nums` là 99 bội số 10, 20, …, 990 cộng thêm 111, đích 999. Tổng 999 tận cùng bằng 9, mà các bội số 10 không đổi chữ số tận cùng, nên mọi dãy phải chứa các số 111 có tổng tận cùng bằng 9. Chỉ chín số 111 làm được việc đó, và chín số 111 đã đủ 999. Đáp án là 1.

Nhưng bảng vẫn phải điền `ways[990]`, số dãy các bội số 10 cộng ra 990. Con số đó khoảng 2⁹⁸, lớn hơn cả `long` 64 bit. Bản TypeScript đếm được 302 ô vượt 2³¹ − 1 trong ca này.

Ô lớn đó không làm sai đáp án. Mọi số hạng góp vào `ways[target]` đều không âm, nên mỗi số hạng nhỏ hơn hoặc bằng đáp án. Áp dụng lại cho từng số hạng: mọi ô mà đích thật sự đọc tới đều không vượt đáp án. Các ô tràn chỉ góp vào những ô khác không dẫn tới đích. Hệ quả:

- Ngôn ngữ quấn vòng âm thầm (Java `int`, Go `int`, Rust bản release) vẫn trả đúng, dù các ô trung gian là rác.
- Ngôn ngữ bắt tràn số thì dừng chương trình: Rust bản debug báo `attempt to add with overflow`, C++ trên LeetCode báo lỗi tràn số có dấu.
- Đệ quy có nhớ chỉ đi qua các phần còn lại mà đích cần, nên không bao giờ gặp ô tràn. Trong ca trên, nó lưu 504 ô và ô lớn nhất bằng 1.

Mình vẫn chặn mỗi phép cộng ở `L = 2³¹ − 1` cho mọi ngôn ngữ. Vì các số không âm, `min(L, min(L, a) + min(L, b)) = min(L, a + b)`, nên ô nào có giá trị thật không quá `L` thì giữ đúng giá trị thật. Lập luận này giống hệt Coin Change II.

## Ví dụ chạy được

Các tab gồm đệ quy có nhớ và bảng. File tải về còn có vét cạn, và tự kiểm 8 ca: 7 ca nhỏ (đối chiếu cả ba cách khi đích không quá 20) và ca bội số 10 ở trên.

[TypeScript](../code/neetcode-combination-sum-iv/solution.ts) · [Python](../code/neetcode-combination-sum-iv/solution.py) · [Go](../code/neetcode-combination-sum-iv/solution.go) · [Java](../code/neetcode-combination-sum-iv/solution.java) · [JavaScript](../code/neetcode-combination-sum-iv/solution.js) · [PHP](../code/neetcode-combination-sum-iv/solution.php) · [Rust](../code/neetcode-combination-sum-iv/solution.rs)

```ts
// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
function countMemo(nums: number[], target: number, seen = new Map<number, number>()): number {
  if (target === 0) return 1
  const cached = seen.get(target)
  if (cached !== undefined) return cached
  let ways = 0
  for (const x of nums) if (x <= target) ways += countMemo(nums, target - x, seen)
  seen.set(target, ways)
  return ways
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
function combinationSum4(nums: number[], target: number): number {
  const ways = Array<number>(target + 1).fill(0)
  ways[0] = 1
  for (let total = 1; total <= target; total++) {
    for (const x of nums) {
      if (x <= total) ways[total] = Math.min(LIMIT, ways[total] + ways[total - x])
    }
  }
  return ways[target]
}
```

```python
# Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
def count_memo(nums, target, seen=None):
    if seen is None:
        seen = {}
    if target == 0:
        return 1
    if target in seen:
        return seen[target]
    ways = sum(count_memo(nums, target - x, seen) for x in nums if x <= target)
    seen[target] = ways
    return ways

# Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
def combination_sum4(nums, target):
    ways = [1] + [0] * target
    for total in range(1, target + 1):
        for x in nums:
            if x <= total:
                ways[total] = min(LIMIT, ways[total] + ways[total - x])
    return ways[target]
```

```go
// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
func countMemo(nums []int, target int, seen map[int]int) int {
	if target == 0 {
		return 1
	}
	if v, ok := seen[target]; ok {
		return v
	}
	ways := 0
	for _, x := range nums {
		if x <= target {
			ways += countMemo(nums, target-x, seen)
		}
	}
	seen[target] = ways
	return ways
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
func combinationSum4(nums []int, target int) int {
	ways := make([]int, target+1)
	ways[0] = 1
	for total := 1; total <= target; total++ {
		for _, x := range nums {
			if x <= total {
				ways[total] = min(limit, ways[total]+ways[total-x])
			}
		}
	}
	return ways[target]
}
```

```java
// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
static int countMemo(int[] nums, int target, Map<Integer, Integer> seen) {
    if (target == 0) return 1;
    Integer cached = seen.get(target);
    if (cached != null) return cached;
    int ways = 0;
    for (int x : nums) if (x <= target) ways += countMemo(nums, target - x, seen);
    seen.put(target, ways);
    return ways;
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
static int combinationSum4(int[] nums, int target) {
    int[] ways = new int[target + 1];
    ways[0] = 1;
    for (int total = 1; total <= target; total++) {
        for (int x : nums) {
            if (x <= total) {
                ways[total] = (int) Math.min(LIMIT, (long) ways[total] + ways[total - x]);
            }
        }
    }
    return ways[target];
}
```

```js
// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
function countMemo(nums, target, seen = new Map()) {
  if (target === 0) return 1
  if (seen.has(target)) return seen.get(target)
  let ways = 0
  for (const x of nums) if (x <= target) ways += countMemo(nums, target - x, seen)
  seen.set(target, ways)
  return ways
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
function combinationSum4(nums, target) {
  const ways = Array(target + 1).fill(0)
  ways[0] = 1
  for (let total = 1; total <= target; total++) {
    for (const x of nums) {
      if (x <= total) ways[total] = Math.min(LIMIT, ways[total] + ways[total - x])
    }
  }
  return ways[target]
}
```

```php
// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
function countMemo(array $nums, int $target, array &$seen): int
{
    if ($target === 0) return 1;
    if (isset($seen[$target])) return $seen[$target];
    $ways = 0;
    foreach ($nums as $x) if ($x <= $target) $ways += countMemo($nums, $target - $x, $seen);
    return $seen[$target] = $ways;
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
function combinationSum4(array $nums, int $target): int
{
    $ways = array_fill(0, $target + 1, 0);
    $ways[0] = 1;
    for ($total = 1; $total <= $target; $total++) {
        foreach ($nums as $x) {
            if ($x <= $total) $ways[$total] = min(LIMIT, $ways[$total] + $ways[$total - $x]);
        }
    }
    return $ways[$target];
}
```

```rust
// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
fn count_memo(nums: &[i32], target: i32, seen: &mut HashMap<i32, i32>) -> i32 {
    if target == 0 {
        return 1;
    }
    if let Some(&v) = seen.get(&target) {
        return v;
    }
    let mut ways = 0;
    for &x in nums {
        if x <= target {
            ways += count_memo(nums, target - x, seen);
        }
    }
    seen.insert(target, ways);
    ways
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {
    let t = target as usize;
    let mut ways = vec![0_i32; t + 1];
    ways[0] = 1;
    for total in 1..=t {
        for &x in &nums {
            let x = x as usize;
            if x <= total {
                ways[total] = ways[total].saturating_add(ways[total - x]);
            }
        }
    }
    ways[t]
}
```

Bản TypeScript in thêm số ô tràn và thời gian (Node 24, trung vị 5 lần chạy):

```text
8/8 ca đúng
Bảng đầy đủ: 302 ô vượt 2^31 - 1, ô lớn nhất khoảng 2^98
Đệ quy có nhớ: 504 ô, giá trị lớn nhất 1
[1, 2, 3], đích 27 (8646064 dãy): vét cạn 107.3 ms, bảng 0.001 ms
```

Bản Python in thêm một dòng về giới hạn đệ quy:

```text
8/8 ca đúng
đệ quy có nhớ, [1], đích 1000: RecursionError
```

Go, Java, JavaScript, PHP và Rust in `8/8 ca đúng`. Chạy bằng `node solution.ts`, `python3 solution.py`, `go run solution.go`, `java solution.java`, `node solution.js`, `php solution.php` hoặc `rustc --edition 2021 -O solution.rs -o /tmp/c4 && /tmp/c4`.

## Hiểu lầm và bẫy hay gặp

- **"Combination" nên đặt vòng số ở ngoài.** Mình từng nghĩ tên bài nói đếm tổ hợp, hóa ra đề đếm dãy. Với `[1, 2, 3]` và đích 4, thứ tự Coin Change II cho 4, còn đáp án đúng là 7.
- **Đáp án vừa 32 bit nên ô nào cũng vừa.** Sai: ô `ways[990]` trong ca bội số 10 khoảng 2⁹⁸. Đáp án vẫn đúng ở ngôn ngữ quấn vòng, nhưng Rust bản debug dừng với `attempt to add with overflow`. Mình chạy thử bản cộng thường: build debug dừng, build `-O` in `8/8`. Chặn ở `2³¹ − 1` hoặc dùng `saturating_add` thì an toàn ở cả hai.
- **Python không tràn nên khỏi lo.** Python dùng số nguyên tùy độ lớn, nên bảng không chặn vẫn đúng, chỉ chậm hơn vì cộng số lớn. Bẫy của Python nằm ở đệ quy: với `nums = [1]` và đích 1000, đệ quy có nhớ sâu 1000 tầng, và mỗi tầng tốn hai khung (hàm và biểu thức `sum`), nên vượt [[concepts/recursion-depth-limit|giới hạn đệ quy]] mặc định là 1000. Dùng bảng, hoặc `sys.setrecursionlimit`.
- **JavaScript mất chính xác ở ô lớn.** `Number` chỉ chính xác tới 2⁵³. Ô 2⁹⁸ bị làm tròn, nhưng như lập luận ở trên, ô đó không góp vào đáp án. Chặn ở `2³¹ − 1` giữ mọi phép cộng dưới 2³², nên không mất chính xác ở đâu cả.
- **PHP đổi sang float khi tràn.** Phép cộng hai `int` vượt `PHP_INT_MAX` cho ra `float`. Bản chặn ở `2³¹ − 1` không bao giờ chạm mốc đó.
- **Số âm (câu hỏi thêm của đề).** Nếu `nums` có cả `1` và `−1`, dãy `1, −1, 1, −1, …` dài tùy ý và vẫn quay về cùng tổng, nên số dãy là vô hạn. Phải giới hạn độ dài dãy, và ô DP khi đó cần thêm chiều "độ dài": `ways[k][t]`.

## Câu hỏi tự kiểm tra

> [!question]- Với `[2, 3]` và đích 5, hai thứ tự vòng lặp cho kết quả gì, và vì sao?
> Vòng tổng ngoài cho 2 (`2 + 3` và `3 + 2`). Vòng số ngoài cho 1, vì số 2 được xử lý xong trước, nên tập {2, 3} chỉ được tạo theo thứ tự 2 rồi 3.

> [!question]- Vì sao một ô tràn số không làm sai `ways[target]` trong Java?
> Mỗi số hạng cộng vào `ways[target]` không âm nên không vượt đáp án, và lập luận lặp lại cho từng ô mà đích đọc tới. Ô tràn chỉ nằm trên các nhánh không dẫn tới đích.

> [!question]- Vì sao đệ quy có nhớ không gặp ô tràn mà bảng lại gặp?
> Đệ quy đi từ đích xuống, nên chỉ tính các phần còn lại mà đích cần. Bảng điền mọi tổng từ 1 tới `target`, kể cả những tổng không dẫn tới đích.

> [!question]- Ô DP cần thêm gì nếu `nums` có số âm?
> Thêm độ dài dãy (hoặc số bước tối đa), vì không có giới hạn đó thì số dãy có thể vô hạn.

## Tham khảo

- [LeetCode 377, đề gốc](https://leetcode.com/problems/combination-sum-iv/)
- [LeetCode 518, Coin Change II](https://leetcode.com/problems/coin-change-ii/), cùng mảng nhưng đếm tổ hợp
- [CSES Coin Combinations I](https://cses.fi/problemset/task/1635), bài đếm dãy có thứ tự tương tự
