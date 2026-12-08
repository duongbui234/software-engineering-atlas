---
title: "Maximum Sum Circular Subarray"
description: "Tìm tổng lớn nhất của một đoạn liền trên mảng vòng: đoạn không vòng dùng Kadane, đoạn vòng là tổng cả mảng trừ đoạn liền nhỏ nhất, và mảng toàn âm là bẫy duy nhất."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, dynamic-programming]
type: problem
lc: 918
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/maximum-sum-circular-subarray/
  - https://en.wikipedia.org/wiki/Maximum_subarray_problem
---

> [!tldr] Đọc nhanh
> - Trên mảng vòng, đoạn tốt nhất có hai dạng: **không vòng** (nằm gọn trong mảng) hoặc **vòng** (một khúc cuối nối với một khúc đầu).
> - Dạng không vòng là [[problems/maximum-subarray|Maximum Subarray]] quen thuộc, giải bằng [[concepts/kadane-algorithm|Kadane]].
> - Dạng vòng là **phần bù** của một đoạn liền ở giữa: tổng cả mảng trừ đoạn liền nhỏ nhất. Chạy Kadane thêm một lần với `min` thay cho `max`. Một lượt, O(n) thời gian, O(1) bộ nhớ.
> - Bẫy duy nhất: khi mọi số đều âm, đoạn nhỏ nhất là cả mảng, `total − min = 0` ứng với đoạn **rỗng**. Lúc đó trả kết quả Kadane thường.

> [!info] Bối cảnh
> Bài LeetCode 918, thuộc [[posts/2026-11-28-neetcode-greedy-array|ga MISC-03: Tham lam trên mảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài này nối tiếp bài neo [[problems/maximum-subarray|Maximum Subarray]]: cùng câu hỏi, nhưng mảng nối đầu với đuôi thành vòng tròn. Bạn chỉ cần biết mảng, vòng lặp và ý chính của Kadane (tổng chạy âm thì bỏ).

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/kadane-algorithm|Kadane's Algorithm]] tìm tổng lớn nhất của một đoạn liền trong một lượt: giữ tổng của đoạn đang chạy, bỏ nó khi nó âm. Đảo dấu so sánh thì nó tìm tổng **nhỏ** nhất.
> - [[concepts/circular-subarray|Circular Subarray]] (đoạn trên mảng vòng) là đoạn được phép đi qua mép phải rồi tiếp từ đầu mảng, mỗi phần tử dùng tối đa một lần.
> - **Mảng vòng** (circular array) là mảng mà phần tử sau `nums[n − 1]` là `nums[0]`. Đi vòng bằng chỉ số `(i + k) % n`.
> - **Tiền tố** là khúc đầu `nums[0..i]`, **hậu tố** là khúc cuối `nums[j..n − 1]`.
> - **Phần bù** của một đoạn là mọi phần tử nằm ngoài nó. Trên vòng tròn, phần bù của một đoạn liền cũng là một đoạn liền.

## Hình dung trước: một vòng hồ có các trạm chấm điểm

Quanh một hồ có n trạm, mỗi trạm một tấm biển ghi điểm cộng hoặc trừ: cảnh đẹp cộng, khúc ngập rác trừ. Mình được chọn **một quãng đường liền**, đi không quá một vòng, và cộng điểm của mọi trạm trên quãng đó. Quãng có thể bắt đầu ở bất kỳ đâu, kể cả đi qua cổng chính, nơi tấm bản đồ in "trạm 0".

Nhìn trên tấm bản đồ in thẳng, quãng đi qua cổng chính bị cắt làm hai mẩu: một mẩu cuối bản đồ và một mẩu đầu bản đồ. Mẹo là nhìn phần **không** đi: đó là một khúc liền ở giữa bản đồ. Muốn quãng đi nhiều điểm nhất thì khúc bỏ qua phải ít điểm nhất.

| Đời thường | Khái niệm |
|---|---|
| Vòng hồ có n trạm, mỗi trạm một điểm số | Mảng vòng `nums` |
| Quãng không đi qua cổng chính | Đoạn không vòng: Kadane tìm `max` |
| Quãng đi qua cổng chính | Đoạn vòng: hậu tố nối tiền tố |
| Khúc bỏ qua, nằm liền ở giữa bản đồ | Đoạn liền nhỏ nhất: Kadane tìm `min` |
| Tổng điểm cả vòng hồ | `total` |
| Điểm quãng vòng = cả vòng trừ khúc bỏ qua | `total − minSub` |
| Hồ toàn khúc trừ điểm: vẫn phải đi ít nhất một trạm | Mảng toàn âm: trả `maxSub` |

```mermaid
flowchart TB
  A["Một lượt qua mảng<br/>tính total, maxSub, minSub"]
  B["maxSub < 0?<br/>(mọi số đều âm)"]
  C["Trả maxSub<br/>đoạn rỗng không hợp lệ"]
  D["Không vòng: maxSub<br/>vòng: total − minSub"]
  F["Trả số lớn hơn"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D --> F
```

## Vấn đề: tổng lớn nhất khi mảng nối đuôi vào đầu

Cho mảng số nguyên `nums` dài n, với 1 ≤ n ≤ 3 · 10⁴ và mỗi phần tử nằm trong [−3 · 10⁴, 3 · 10⁴]. Coi mảng là vòng tròn: sau phần tử cuối là phần tử đầu. Tìm tổng lớn nhất của một đoạn **liền, không rỗng** trên vòng đó, trong đó mỗi phần tử được dùng tối đa một lần (đoạn dài tối đa n). [Đề gốc LeetCode 918](https://leetcode.com/problems/maximum-sum-circular-subarray/)

Ví dụ `[8, −1, −9, 4, 5]`: nếu mảng thẳng, đoạn tốt nhất là `[4, 5]` với tổng 9. Trên vòng, `[4, 5, 8]` đi qua mép và được 17.

Mình từng nghĩ cứ nhân đôi mảng (`nums + nums`) rồi chạy Kadane là xong. Hóa ra Kadane trên mảng nhân đôi không biết giới hạn "tối đa n phần tử", nên có thể dùng một phần tử hai lần. Mục Bẫy có phản ví dụ.

## Cơ chế

### Hai dạng đoạn trên vòng tròn

Cắt vòng tròn ở mép giữa `nums[n − 1]` và `nums[0]`. Một đoạn liền trên vòng hoặc không đi qua vết cắt, hoặc đi qua nó:

```mermaid
flowchart TB
  A["Mảng 8, −1, −9, 4, 5<br/>total = 7"]
  B["Không vòng: [4, 5]<br/>tổng 9"]
  C["Vòng: [4, 5] nối [8]<br/>tổng 17"]
  D["Phần bị bỏ: [−1, −9]<br/>tổng −10, nhỏ nhất"]
  A --> B
  A --> C
  C -- "17 = 7 − (−10)" --> D
```

Dạng thứ nhất là bài Maximum Subarray gốc. Dạng thứ hai là một hậu tố `nums[j..n − 1]` nối với một tiền tố `nums[0..i]`, với `i < j`. Những phần tử không được chọn, `nums[i + 1..j − 1]`, tạo thành một đoạn liền ở giữa. Vì vậy:

```text
tổng đoạn vòng = total − tổng đoạn bị bỏ
```

Đoạn vòng lớn nhất ứng với đoạn bị bỏ nhỏ nhất. Đó là ý của [[concepts/circular-subarray|Circular Subarray]].

### Cách 1: vét cạn

Thử mọi điểm đầu `start`, kéo dài từ 1 tới n phần tử, lấy chỉ số `(start + k) % n`, cộng dồn và giữ max. Có n điểm đầu, mỗi điểm n độ dài, nên O(n²) thời gian, O(1) bộ nhớ. Với n = 3 · 10⁴ là 9 · 10⁸ phép cộng.

### Cách 2: tiền tố cộng hậu tố

Dạng không vòng lấy từ Kadane. Với dạng vòng, cố định điểm đầu `j` của hậu tố và chọn tiền tố tốt nhất nằm **trước** `j`:

- `leftMax[i]` là tổng tiền tố lớn nhất trong các tiền tố `nums[0..0]`, …, `nums[0..i]`. Tính một lượt từ trái.
- Đi `j` từ phải sang trái, cộng dồn `suffix = nums[j] + … + nums[n − 1]`, và thử `suffix + leftMax[j − 1]`.

Điều kiện `i ≤ j − 1` bảo đảm hai mẩu không chồng nhau, nên không phần tử nào bị dùng hai lần. O(n) thời gian, O(n) bộ nhớ cho mảng `leftMax`.

### Cách 3: Kadane hai chiều

Đổi góc nhìn theo phần bù thì không cần mảng phụ. Trong cùng một lượt, chạy hai bản Kadane:

```text
curMax = max(curMax + x, x);  bestMax = max(bestMax, curMax)
curMin = min(curMin + x, x);  bestMin = min(bestMin, curMin)
total += x
```

Đáp án là `max(bestMax, total − bestMin)`, trừ một trường hợp. Với `[8, −1, −9, 4, 5]`:

| x | curMax | bestMax | curMin | bestMin | total |
|---|---|---|---|---|---|
| 8 | 8 | 8 | 8 | 8 | 8 |
| −1 | 7 | 8 | −1 | −1 | 7 |
| −9 | −2 | 8 | −10 | −10 | −2 |
| 4 | 4 | 8 | −6 | −10 | 2 |
| 5 | 9 | 9 | −1 | −10 | 7 |

`bestMax = 9`, `total − bestMin = 7 − (−10) = 17`, đáp án 17.

**Trường hợp toàn số âm.** Với `[−4, −2, −7]`, `bestMin` là cả mảng (−13) và `total − bestMin = 0`. Số 0 đó ứng với "đi vòng mà không lấy trạm nào", tức đoạn rỗng, đề không cho phép. Nhận ra trường hợp này dễ: `bestMax < 0` khi và chỉ khi mọi số đều âm, và lúc đó đáp án là `bestMax` (ở đây −2). Khi có ít nhất một số không âm, `bestMax ≥ 0` nên dù đoạn nhỏ nhất là cả mảng, `max` vẫn chọn đúng.

Có một điểm nhỏ: đoạn bị bỏ có thể nằm sát mép (là một tiền tố hay hậu tố). Khi đó phần còn lại lại là đoạn không vòng, đã được `bestMax` đếm. Công thức không sai, chỉ đếm trùng một đoạn.

Lý lẽ an toàn vẫn là của ga: Kadane bỏ một tiền tố âm vì nó chỉ kéo tổng xuống. Bản `min` làm ngược lại: bỏ một tiền tố dương vì nó chỉ kéo tổng lên.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét cạn | O(n²) | O(1) |
| Tiền tố + hậu tố | O(n) | O(n) |
| Kadane hai chiều | O(n) | O(1) |

Còn một cách nữa không viết ra ở đây: tính tổng tiền tố trên mảng nhân đôi rồi dùng hàng đợi hai đầu đơn điệu giữ tiền tố nhỏ nhất trong cửa sổ dài n. Cách đó cũng O(n), nhưng dài hơn và dễ sai hơn.

### Đo: vét cạn so với Kadane hai chiều

Đoạn đo trong `solution.ts` trên Node 24, mảng ngẫu nhiên trong giới hạn đề (số in ra dao động giữa các lần chạy):

| n | Vét cạn | Kadane hai chiều |
|---|---|---|
| 10.000 | khoảng 135 ms | khoảng 0,3 ms |
| 30.000 | khoảng 1,25 s | khoảng 1,4 ms |

Ở giới hạn trên của đề, vét cạn chậm hơn gần nghìn lần.

## Ví dụ chạy được

[TypeScript](../code/neetcode-maximum-sum-circular-subarray/solution.ts) · [Python](../code/neetcode-maximum-sum-circular-subarray/solution.py) · [Go](../code/neetcode-maximum-sum-circular-subarray/solution.go) · [Java](../code/neetcode-maximum-sum-circular-subarray/solution.java) · [JavaScript](../code/neetcode-maximum-sum-circular-subarray/solution.js) · [PHP](../code/neetcode-maximum-sum-circular-subarray/solution.php) · [Rust](../code/neetcode-maximum-sum-circular-subarray/solution.rs)

```ts
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
function bruteForce(nums: number[]): number {
    const n = nums.length
    let best = -Infinity
    for (let start = 0; start < n; start++) {
        let sum = 0
        for (let len = 1; len <= n; len++) {
            sum += nums[(start + len - 1) % n]
            best = Math.max(best, sum)
        }
    }
    return best
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
function prefixSuffix(nums: number[]): number {
    const n = nums.length
    let run = nums[0], best = nums[0] // Kadane thường cho đoạn không vòng
    for (let i = 1; i < n; i++) {
        run = run < 0 ? nums[i] : run + nums[i]
        best = Math.max(best, run)
    }
    const leftMax = new Array<number>(n) // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
    let prefix = nums[0]
    leftMax[0] = prefix
    for (let i = 1; i < n; i++) {
        prefix += nums[i]
        leftMax[i] = Math.max(leftMax[i - 1], prefix)
    }
    let suffix = 0
    for (let j = n - 1; j >= 1; j--) {
        suffix += nums[j] // tổng nums[j..n-1]
        best = Math.max(best, suffix + leftMax[j - 1])
    }
    return best
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
function maxSubarraySumCircular(nums: number[]): number {
    let total = 0
    let curMax = 0, bestMax = nums[0]
    let curMin = 0, bestMin = nums[0]
    for (const x of nums) {
        curMax = Math.max(curMax + x, x)
        bestMax = Math.max(bestMax, curMax)
        curMin = Math.min(curMin + x, x)
        bestMin = Math.min(bestMin, curMin)
        total += x
    }
    // Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
    if (bestMax < 0) return bestMax
    return Math.max(bestMax, total - bestMin)
}
```

```python
# Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
def brute_force(nums: list[int]) -> int:
    n = len(nums)
    best = float("-inf")
    for start in range(n):
        s = 0
        for length in range(1, n + 1):
            s += nums[(start + length - 1) % n]
            best = max(best, s)
    return best


# Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
def prefix_suffix(nums: list[int]) -> int:
    n = len(nums)
    run = best = nums[0]  # Kadane thường cho đoạn không vòng
    for x in nums[1:]:
        run = x if run < 0 else run + x
        best = max(best, run)
    left_max = [0] * n  # left_max[i] = tổng tiền tố lớn nhất trong nums[0..i]
    prefix = nums[0]
    left_max[0] = prefix
    for i in range(1, n):
        prefix += nums[i]
        left_max[i] = max(left_max[i - 1], prefix)
    suffix = 0
    for j in range(n - 1, 0, -1):
        suffix += nums[j]  # tổng nums[j..n-1]
        best = max(best, suffix + left_max[j - 1])
    return best


# Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
def max_subarray_sum_circular(nums: list[int]) -> int:
    total = 0
    cur_max, best_max = 0, nums[0]
    cur_min, best_min = 0, nums[0]
    for x in nums:
        cur_max = max(cur_max + x, x)
        best_max = max(best_max, cur_max)
        cur_min = min(cur_min + x, x)
        best_min = min(best_min, cur_min)
        total += x
    # Toàn số âm: best_min là cả mảng, total - best_min = 0 ứng với đoạn rỗng, không hợp lệ.
    if best_max < 0:
        return best_max
    return max(best_max, total - best_min)
```

```go
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
func bruteForce(nums []int) int {
	n := len(nums)
	best := math.MinInt
	for start := 0; start < n; start++ {
		sum := 0
		for length := 1; length <= n; length++ {
			sum += nums[(start+length-1)%n]
			best = max(best, sum)
		}
	}
	return best
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
func prefixSuffix(nums []int) int {
	n := len(nums)
	run, best := nums[0], nums[0] // Kadane thường cho đoạn không vòng
	for _, x := range nums[1:] {
		if run < 0 {
			run = x
		} else {
			run += x
		}
		best = max(best, run)
	}
	leftMax := make([]int, n) // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
	prefix := nums[0]
	leftMax[0] = prefix
	for i := 1; i < n; i++ {
		prefix += nums[i]
		leftMax[i] = max(leftMax[i-1], prefix)
	}
	suffix := 0
	for j := n - 1; j >= 1; j-- {
		suffix += nums[j] // tổng nums[j..n-1]
		best = max(best, suffix+leftMax[j-1])
	}
	return best
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
func maxSubarraySumCircular(nums []int) int {
	total := 0
	curMax, bestMax := 0, nums[0]
	curMin, bestMin := 0, nums[0]
	for _, x := range nums {
		curMax = max(curMax+x, x)
		bestMax = max(bestMax, curMax)
		curMin = min(curMin+x, x)
		bestMin = min(bestMin, curMin)
		total += x
	}
	// Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
	if bestMax < 0 {
		return bestMax
	}
	return max(bestMax, total-bestMin)
}
```

```java
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
static int bruteForce(int[] nums) {
    int n = nums.length;
    int best = Integer.MIN_VALUE;
    for (int start = 0; start < n; start++) {
        int sum = 0;
        for (int len = 1; len <= n; len++) {
            sum += nums[(start + len - 1) % n];
            best = Math.max(best, sum);
        }
    }
    return best;
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
static int prefixSuffix(int[] nums) {
    int n = nums.length;
    int run = nums[0], best = nums[0]; // Kadane thường cho đoạn không vòng
    for (int i = 1; i < n; i++) {
        run = run < 0 ? nums[i] : run + nums[i];
        best = Math.max(best, run);
    }
    int[] leftMax = new int[n]; // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
    int prefix = nums[0];
    leftMax[0] = prefix;
    for (int i = 1; i < n; i++) {
        prefix += nums[i];
        leftMax[i] = Math.max(leftMax[i - 1], prefix);
    }
    int suffix = 0;
    for (int j = n - 1; j >= 1; j--) {
        suffix += nums[j]; // tổng nums[j..n-1]
        best = Math.max(best, suffix + leftMax[j - 1]);
    }
    return best;
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
static int maxSubarraySumCircular(int[] nums) {
    int total = 0;
    int curMax = 0, bestMax = nums[0];
    int curMin = 0, bestMin = nums[0];
    for (int x : nums) {
        curMax = Math.max(curMax + x, x);
        bestMax = Math.max(bestMax, curMax);
        curMin = Math.min(curMin + x, x);
        bestMin = Math.min(bestMin, curMin);
        total += x;
    }
    // Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
    if (bestMax < 0) return bestMax;
    return Math.max(bestMax, total - bestMin);
}
```

```js
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
function bruteForce(nums) {
    const n = nums.length
    let best = -Infinity
    for (let start = 0; start < n; start++) {
        let sum = 0
        for (let len = 1; len <= n; len++) {
            sum += nums[(start + len - 1) % n]
            best = Math.max(best, sum)
        }
    }
    return best
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
function prefixSuffix(nums) {
    const n = nums.length
    let run = nums[0], best = nums[0] // Kadane thường cho đoạn không vòng
    for (let i = 1; i < n; i++) {
        run = run < 0 ? nums[i] : run + nums[i]
        best = Math.max(best, run)
    }
    const leftMax = new Array(n) // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
    let prefix = nums[0]
    leftMax[0] = prefix
    for (let i = 1; i < n; i++) {
        prefix += nums[i]
        leftMax[i] = Math.max(leftMax[i - 1], prefix)
    }
    let suffix = 0
    for (let j = n - 1; j >= 1; j--) {
        suffix += nums[j] // tổng nums[j..n-1]
        best = Math.max(best, suffix + leftMax[j - 1])
    }
    return best
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
function maxSubarraySumCircular(nums) {
    let total = 0
    let curMax = 0, bestMax = nums[0]
    let curMin = 0, bestMin = nums[0]
    for (const x of nums) {
        curMax = Math.max(curMax + x, x)
        bestMax = Math.max(bestMax, curMax)
        curMin = Math.min(curMin + x, x)
        bestMin = Math.min(bestMin, curMin)
        total += x
    }
    // Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
    if (bestMax < 0) return bestMax
    return Math.max(bestMax, total - bestMin)
}
```

```php
<?php
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
function bruteForce(array $nums): int {
    $n = count($nums);
    $best = PHP_INT_MIN;
    for ($start = 0; $start < $n; $start++) {
        $sum = 0;
        for ($len = 1; $len <= $n; $len++) {
            $sum += $nums[($start + $len - 1) % $n];
            $best = max($best, $sum);
        }
    }
    return $best;
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
function prefixSuffix(array $nums): int {
    $n = count($nums);
    $run = $best = $nums[0]; // Kadane thường cho đoạn không vòng
    for ($i = 1; $i < $n; $i++) {
        $run = $run < 0 ? $nums[$i] : $run + $nums[$i];
        $best = max($best, $run);
    }
    $leftMax = [$nums[0]]; // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
    $prefix = $nums[0];
    for ($i = 1; $i < $n; $i++) {
        $prefix += $nums[$i];
        $leftMax[$i] = max($leftMax[$i - 1], $prefix);
    }
    $suffix = 0;
    for ($j = $n - 1; $j >= 1; $j--) {
        $suffix += $nums[$j]; // tổng nums[j..n-1]
        $best = max($best, $suffix + $leftMax[$j - 1]);
    }
    return $best;
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
function maxSubarraySumCircular(array $nums): int {
    $total = 0;
    $curMax = 0;
    $bestMax = $nums[0];
    $curMin = 0;
    $bestMin = $nums[0];
    foreach ($nums as $x) {
        $curMax = max($curMax + $x, $x);
        $bestMax = max($bestMax, $curMax);
        $curMin = min($curMin + $x, $x);
        $bestMin = min($bestMin, $curMin);
        $total += $x;
    }
    // Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
    if ($bestMax < 0) return $bestMax;
    return max($bestMax, $total - $bestMin);
}
```

```rust
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
fn brute_force(nums: &[i32]) -> i32 {
    let n = nums.len();
    let mut best = i32::MIN;
    for start in 0..n {
        let mut sum = 0;
        for len in 1..=n {
            sum += nums[(start + len - 1) % n];
            best = best.max(sum);
        }
    }
    best
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
fn prefix_suffix(nums: &[i32]) -> i32 {
    let n = nums.len();
    let (mut run, mut best) = (nums[0], nums[0]); // Kadane thường cho đoạn không vòng
    for &x in &nums[1..] {
        run = if run < 0 { x } else { run + x };
        best = best.max(run);
    }
    let mut left_max = vec![0; n]; // left_max[i] = tổng tiền tố lớn nhất trong nums[0..i]
    let mut prefix = nums[0];
    left_max[0] = prefix;
    for i in 1..n {
        prefix += nums[i];
        left_max[i] = left_max[i - 1].max(prefix);
    }
    let mut suffix = 0;
    for j in (1..n).rev() {
        suffix += nums[j]; // tổng nums[j..n-1]
        best = best.max(suffix + left_max[j - 1]);
    }
    best
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
fn max_subarray_sum_circular(nums: &[i32]) -> i32 {
    let mut total = 0;
    let (mut cur_max, mut best_max) = (0, nums[0]);
    let (mut cur_min, mut best_min) = (0, nums[0]);
    for &x in nums {
        cur_max = (cur_max + x).max(x);
        best_max = best_max.max(cur_max);
        cur_min = (cur_min + x).min(x);
        best_min = best_min.min(cur_min);
        total += x;
    }
    // Toàn số âm: best_min là cả mảng, total - best_min = 0 ứng với đoạn rỗng, không hợp lệ.
    if best_max < 0 {
        return best_max;
    }
    best_max.max(total - best_min)
}
```

Mỗi file kiểm 8 ca. Bảy ca cố định gồm mảng toàn âm, mảng một phần tử, ca đáp án đi vòng và ca đáp án không vòng. Ca thứ tám sinh 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định hạt giống) và đòi ba cách cho cùng kết quả. Cả bảy ngôn ngữ in:

```text
8/8 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên, chẳng hạn:

```text
n=3000: vét cạn 12.7 ms, Kadane 0.09 ms, khớp: true
n=10000: vét cạn 141.2 ms, Kadane 0.70 ms, khớp: true
n=30000: vét cạn 1267.1 ms, Kadane 1.23 ms, khớp: true
```

## Hiểu lầm và bẫy hay gặp

- **Quên ca toàn số âm.** `max(bestMax, total − bestMin)` trả 0 cho `[−4, −2, −7]`, trong khi đáp án là −2. Kiểm `bestMax < 0` trước.
- **Nhân đôi mảng rồi chạy Kadane.** Trên `[5, −3, 5, 5, −3, 5]`, Kadane trả 14 bằng cách cộng cả sáu số, tức dùng mỗi phần tử hai lần. Đáp án đúng là 10 (`5 + 5`, đi qua mép). Mảng nhân đôi chỉ đúng khi có thêm ràng buộc độ dài ≤ n, và đó là lý do cần hàng đợi đơn điệu.
- **Khởi tạo `bestMax` bằng 0.** Như ở bài neo, mảng toàn âm sẽ trả 0. Khởi tạo bằng `nums[0]`.
- **Lấy `total − bestMin` mà không lấy max với `bestMax`.** Nếu đoạn nhỏ nhất là một số dương duy nhất (mảng toàn dương như `[1, 2, 3]`), `total − bestMin = 5` còn đáp án là cả mảng, 6, do `bestMax` giữ.
- **Tràn số.** Tổng lớn nhất là 3 · 10⁴ · 3 · 10⁴ = 9 · 10⁸, vừa số nguyên có dấu 32 bit (tới khoảng 2,1 · 10⁹). Java `int` và Rust `i32` đủ. Nếu giới hạn đề lớn hơn thì cần 64 bit, và Rust ở bản debug sẽ panic khi tràn thay vì quay vòng.
- **Python `float("-inf")` trong bản vét cạn.** Giá trị khởi tạo là số thực, nhưng sau phần tử đầu tiên `max` trả số nguyên. Hàm vẫn trả `int` vì mảng không rỗng.
- **Số dư âm khi đi vòng ngược.** Chỉ số `(start + len − 1) % n` luôn không âm nên an toàn. Nếu đi vòng ngược (`i − 1`), Go, Java, JS, PHP và Rust đều trả số dư âm; chỉ Python trả số dư dương. Viết `(i − 1 + n) % n`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao đoạn vòng lớn nhất ứng với đoạn liền nhỏ nhất ở giữa?
> Đoạn vòng gồm mọi phần tử trừ một khúc liền ở giữa. Tổng của nó là `total` trừ tổng khúc đó. `total` cố định, nên khúc bị bỏ càng nhỏ thì đoạn vòng càng lớn.

> [!question]- Vì sao điều kiện "mọi số đều âm" tương đương với bestMax < 0?
> Nếu có một số x ≥ 0 thì đoạn `[x]` cho `bestMax ≥ 0`. Ngược lại, nếu mọi số đều âm thì mọi đoạn không rỗng có tổng âm, nên `bestMax < 0`.

> [!question]- Với [2, −1, 2, −1, 2], đáp án là bao nhiêu và là dạng nào?
> `total = 4` và đoạn nhỏ nhất là một số `−1`, nên dạng vòng được `4 − (−1) = 5`. Chẳng hạn bỏ số −1 thứ nhất: `[2, −1, 2]` ở cuối nối với `[2]` ở đầu. Kadane thường chỉ được 4 (cả mảng). Đáp án 5, dạng vòng.

> [!question]- Bản tiền tố + hậu tố dùng leftMax[j − 1] chứ không phải leftMax[j]. Vì sao?
> Hậu tố bắt đầu ở `j`. Nếu tiền tố được kéo tới `j`, phần tử `nums[j]` sẽ bị cộng hai lần.

## Tham khảo

- [LeetCode 918, Maximum Sum Circular Subarray](https://leetcode.com/problems/maximum-sum-circular-subarray/)
- [Maximum subarray problem, Wikipedia](https://en.wikipedia.org/wiki/Maximum_subarray_problem)
