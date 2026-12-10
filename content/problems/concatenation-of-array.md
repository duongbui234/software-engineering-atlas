---
title: "Concatenation of Array"
description: "Nối một mảng với chính nó: từ hàm nối có sẵn và vòng push lớn dần, tới cấp phát trước 2n ô rồi ghi ans[i] và ans[i + n] trong một vòng lặp, kèm phép đo và các bẫy chép mảng của từng ngôn ngữ."
date: 2026-12-11
tags: [algorithms, neetcode, arrays]
type: problem
lc: 1929
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/concatenation-of-array/
  - https://go.dev/ref/spec#Appending_and_copying_slices
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(int%5B%5D,int)
  - https://www.php.net/manual/en/function.array-merge.php
  - https://www.php.net/manual/en/language.operators.array.php
  - https://doc.rust-lang.org/std/vec/struct.Vec.html#method.with_capacity
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Array
---

> [!tldr] Đọc nhanh
> - Đề cho mảng `nums` dài n, muốn mảng `ans` dài 2n gồm `nums` rồi lại `nums`. Mọi cách đúng đều O(n), vì riêng việc ghi 2n ô kết quả đã tốn chừng đó.
> - Ý chính là [[concepts/index-mapping|ánh xạ chỉ số]]: ô i của `nums` đi tới đúng hai ô của `ans`, là i và i + n. Biết trước cả hai chỗ thì một vòng lặp ghi xong cả hai nửa.
> - Biết trước độ dài 2n thì [[concepts/preallocation|cấp phát trước]] một lần, khỏi để mảng lớn dần qua nhiều lần cấp phát lại. Vòng push vẫn O(1) [[concepts/amortized-o1|khấu hao]] mỗi lần, nhưng chậm hơn ở n lớn.
> - Mở rộng ra k bản sao: ô j của kết quả lấy từ `nums[j % n]`.
> - Bẫy thật nằm ở cách mỗi ngôn ngữ chép mảng: `append` của Go có thể ghi vào mảng của `nums`, `+` trên mảng PHP là phép hợp chứ không phải phép nối, `push(...nums)` của JS vỡ ngăn xếp khi mảng lớn.

> [!info] Bối cảnh
> Đây là bài LeetCode 1929, thuộc [[posts/2026-12-11-neetcode-array-string-scans|ga 11: Quét mảng và chuỗi]] trên **tuyến NeetCode: Mảng và chuỗi**. Bài dễ nhất tuyến, nhưng là chỗ tốt để tập nghĩ theo chỉ số: thay vì hỏi "nối thế nào", hỏi "ô này của kết quả lấy từ ô nào của đầu vào". Bạn chỉ cần biết mảng và vòng lặp `for`.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Chỉ số** (index): số thứ tự của một ô trong mảng, bắt đầu từ 0. Mảng dài n có chỉ số 0 tới n − 1.
> - [[concepts/index-mapping|Ánh xạ chỉ số]] (index mapping): công thức nói ô nào của kết quả lấy từ ô nào của đầu vào, ở đây là `ans[i] = ans[i + n] = nums[i]`.
> - [[concepts/preallocation|Cấp phát trước]] (preallocation): xin đủ bộ nhớ cho cả mảng kết quả ngay từ đầu, vì đã biết độ dài.
> - **Cấp phát lại** (reallocation): mảng động đầy chỗ thì xin một vùng lớn hơn và chép mọi phần tử sang.
> - [[concepts/amortized-o1|Amortized O(1)]] (khấu hao): thỉnh thoảng có một lần đắt (cấp phát lại), nhưng chia đều cho mọi lần thì vẫn là O(1).
> - **Phép chia lấy dư** `%`: `7 % 3` là 1. Dùng nó để quay vòng chỉ số về đầu mảng.
> - **Slice** (Go): một "cửa sổ" nhìn vào một mảng bên dưới, có độ dài `len` và sức chứa `cap`. Nhiều slice có thể chung một mảng bên dưới.

## Hình dung trước: tờ điểm danh hai buổi

Cô giáo có danh sách n học sinh và cần một tờ điểm danh cho cả ngày: buổi sáng chiếm dòng 1 tới n, buổi chiều chiếm dòng n + 1 tới 2n, cùng thứ tự tên. Cô có vài cách. Cách nhanh nhất là đem danh sách đi photo hai lần rồi ghép lại. Cách thứ hai là chép tay từng tên vào một cuốn sổ nhỏ; sổ hết trang thì mua cuốn dày hơn và chép lại toàn bộ sang. Cách thứ ba là in sẵn một tờ có đúng 2n dòng trống, rồi đọc từng tên một lần và ghi nó vào hai chỗ: dòng i và dòng i + n.

| Đời thường | Khái niệm |
|---|---|
| Danh sách n học sinh | mảng `nums` |
| Tờ điểm danh 2n dòng | mảng kết quả `ans` |
| Photo danh sách hai lần rồi ghép | hàm nối có sẵn (`concat`, `nums + nums`, `array_merge`) |
| Sổ hết trang, mua cuốn dày hơn rồi chép lại | mảng động lớn dần, cấp phát lại, [[concepts/amortized-o1\|O(1) khấu hao]] |
| In sẵn tờ đúng 2n dòng | [[concepts/preallocation\|cấp phát trước]] |
| Tên ở dòng i của danh sách ghi vào dòng i và dòng i + n | [[concepts/index-mapping\|ánh xạ chỉ số]] |
| Điểm danh k buổi: dòng j ghi tên thứ j % n | k bản sao, `ans[j] = nums[j % n]` |

```mermaid
flowchart TB
  A["ans = mảng mới<br/>dài 2n"] --> B["i = 0"]
  B --> C["i < n?"]
  C -->|"có"| D["x = nums[i]"]
  D --> E["ans[i] = x"]
  E --> F["ans[i + n] = x"]
  F --> G["i = i + 1"]
  G --> C
  C -->|"không"| H["trả về ans"]
```

## Vấn đề: một mảng, hai lần liền nhau

Cho mảng số nguyên `nums` dài n. Trả về mảng `ans` dài 2n sao cho với mọi i từ 0 tới n − 1, `ans[i]` và `ans[i + n]` đều bằng `nums[i]`. Nói cách khác, `ans` là `nums` viết hai lần liền nhau. Giới hạn: 1 ≤ n ≤ 1000, mỗi phần tử từ 1 tới 1000. [Đề gốc LeetCode 1929](https://leetcode.com/problems/concatenation-of-array/)

Ví dụ của mình: `nums = [4, 9, 4]` cho `ans = [4, 9, 4, 4, 9, 4]`.

Mình từng nghĩ bài này không có gì để nói: gọi hàm nối là xong. Đúng là trên LeetCode thì vậy. Nhưng khi viết đủ bảy ngôn ngữ, mình gặp ba lỗi chép mảng khác nhau mà không lỗi nào báo trước, và cả ba đều đến từ câu hỏi "mảng kết quả nằm ở vùng nhớ nào".

## Cơ chế

### Cách 1: hàm nối có sẵn

Mỗi ngôn ngữ có một cách nối: `nums.concat(nums)` trong JS, `nums + nums` trong Python, `append` vào một slice mới trong Go, `Arrays.copyOf` cộng `System.arraycopy` trong Java, `array_merge` trong PHP, `nums.repeat(2)` trong Rust. Tất cả tạo một mảng mới dài 2n và chép n phần tử hai lần.

- **Thời gian:** O(n).
- **Bộ nhớ:** O(n) cho kết quả, không có gì thêm.

Hàm có sẵn thường nhanh nhất vì nó chép theo khối trong mã của runtime. Nhưng nó giấu đi câu hỏi kết quả có dùng chung vùng nhớ với `nums` không; phần bẫy bên dưới là ba chỗ câu trả lời làm mình bất ngờ.

### Cách 2: push vào mảng lớn dần

Bắt đầu từ mảng rỗng, đi qua `nums` hai lượt, mỗi phần tử push vào cuối. Mảng động giữ một vùng nhớ có sức chứa nhất định; đầy thì xin một vùng lớn hơn theo một hệ số cố định (mỗi runtime chọn hệ số riêng) và chép hết sang. Một lần push có thể tốn O(n), nhưng vì sức chứa tăng theo cấp số nhân, tổng số phần tử bị chép trên cả quá trình vẫn tỉ lệ với 2n, nên mỗi push là O(1) khấu hao.

- **Thời gian:** O(n) tổng cộng.
- **Bộ nhớ:** O(n), cộng một vùng cũ tạm thời mỗi lần cấp phát lại. Riêng Java dùng `ArrayList<Integer>` thì mỗi số còn bị đóng hộp thành một đối tượng `Integer`, rồi phải chép về `int[]`.

### Cách 3: cấp phát trước và ánh xạ chỉ số

Độ dài kết quả đã biết là 2n, nên xin đúng 2n ô ngay từ đầu. Rồi đi qua `nums` **một** lượt: đọc `nums[i]` một lần và ghi nó vào cả `ans[i]` lẫn `ans[i + n]`. Đây là [[concepts/index-mapping|ánh xạ chỉ số]]: thay vì nghĩ "nối hai mảng", mình nghĩ "ô nào của kết quả lấy từ ô nào".

| i | `nums[i]` | ghi vào |
|---|---|---|
| 0 | 4 | `ans[0]`, `ans[3]` |
| 1 | 9 | `ans[1]`, `ans[4]` |
| 2 | 4 | `ans[2]`, `ans[5]` |

- **Thời gian:** O(n), một vòng lặp n bước, mỗi bước hai lần ghi.
- **Bộ nhớ:** O(n) cho kết quả, O(1) thêm. Không có lần cấp phát lại nào.

### Tổng quát: k bản sao

Hỏi ngược lại: ô j của kết quả lấy từ đâu? Từ `nums[j % n]`, vì cứ n ô thì chỉ số quay về 0. Công thức này cho k bản sao với cùng một vòng lặp, k = 2 là bài gốc. Nó tốn một phép chia lấy dư mỗi ô, đổi lại không phải nghĩ tới từng "nửa". Đây cũng là cách đọc một mảng vòng: phần tử sau ô cuối là ô 0.

### So sánh

| Cách | Thời gian | Bộ nhớ thêm | Ghi chú |
|---|---|---|---|
| Hàm nối có sẵn | O(n) | O(1) | thường nhanh nhất, chép theo khối |
| Push lớn dần | O(n) khấu hao | các vùng cũ tạm thời | cấp phát lại vài lần |
| [[concepts/preallocation\|Cấp phát trước]] + [[concepts/index-mapping\|ánh xạ chỉ số]] | O(n) | O(1) | một lần cấp phát, một vòng lặp |
| k bản sao, `nums[j % n]` | O(kn) | O(1) | tổng quát hóa |

### Phép đo

Đề chỉ cho n tới 1000, cỡ đó cách nào cũng dưới một mili giây. Để thấy khác biệt, bản TypeScript đo với n = 2 000 000, lấy trung bình 10 lần sau 3 lần làm nóng, trên Node.js 24:

| Cách | Thời gian |
|---|---|
| `nums.concat(nums)` | khoảng 10 ms |
| push lớn dần | khoảng 55 ms |
| cấp phát trước, `new Array(2n).fill(0)` rồi ghi | khoảng 33 ms |

Cấp phát trước nhanh hơn push khoảng 1,7 lần, đúng như dự đoán: không có lần cấp phát lại nào. Nhưng `concat` còn nhanh hơn cả hai, và mình không ngờ điều đó. Mình hiểu là `concat` chép theo khối trong mã C++ của V8, còn vòng lặp của mình chạy từng phần tử trong JavaScript, lại còn ghi 2n số 0 bằng `fill` trước khi ghi giá trị thật. Bài học: cấp phát trước thắng push, nhưng không thắng một hàm chép có sẵn. Số mili giây đổi theo máy và lần chạy; tỉ lệ thì ổn định qua vài lần mình chạy.

## Ví dụ chạy được

Mỗi file chạy cả bốn cách (TypeScript, JavaScript, Python, Go, Java, PHP và Rust; Rust thêm biến thể `with_capacity` + `extend_from_slice`) trên 4 mảng viết tay (gồm mảng một phần tử và các giá trị biên 1, 1000) và 10 mảng ngẫu nhiên dài tới 1000. Mỗi kết quả được so với định nghĩa của đề, cả với k = 3 bản sao, và kiểm tra `nums` không bị sửa. Bản TypeScript và JavaScript in thêm bẫy `new Array` và phép đo; Python, Go và PHP in thêm bẫy của chúng.

[TypeScript](../code/neetcode-concatenation-of-array/solution.ts) · [Python](../code/neetcode-concatenation-of-array/solution.py) · [Go](../code/neetcode-concatenation-of-array/solution.go) · [Java](../code/neetcode-concatenation-of-array/solution.java) · [JavaScript](../code/neetcode-concatenation-of-array/solution.js) · [PHP](../code/neetcode-concatenation-of-array/solution.php) · [Rust](../code/neetcode-concatenation-of-array/solution.rs)

```ts
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: hàm nối có sẵn. O(n) thời gian, chỉ cấp phát mảng kết quả.
function concatBuiltin(nums: number[]): number[] {
    return nums.concat(nums)
}

// Cách 2: đẩy từng phần tử vào mảng đang lớn dần, hai lượt.
// Mỗi push là O(1) khấu hao; mảng thỉnh thoảng phải cấp phát lại và chép.
function concatPush(nums: number[]): number[] {
    const ans: number[] = []
    for (let pass = 0; pass < 2; pass++) {
        for (const x of nums) ans.push(x)
    }
    return ans
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
function concatIndex(nums: number[]): number[] {
    const n = nums.length
    const ans = new Array<number>(2 * n).fill(0) // fill để không còn ô trống (hole)
    for (let i = 0; i < n; i++) {
        ans[i] = nums[i]
        ans[i + n] = nums[i]
    }
    return ans
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
function repeatK(nums: number[], k: number): number[] {
    const n = nums.length
    const ans = new Array<number>(k * n).fill(0)
    for (let j = 0; j < k * n; j++) ans[j] = nums[j % n]
    return ans
}
```

```python
# Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

# Cách 1: phép nối có sẵn. Tạo list mới dài 2n, O(n).
def concat_builtin(nums: list[int]) -> list[int]:
    return nums + nums  # nums * 2 cũng được


# Cách 2: append từng phần tử vào list đang lớn dần, hai lượt.
def concat_push(nums: list[int]) -> list[int]:
    ans: list[int] = []
    for _ in range(2):
        for x in nums:
            ans.append(x)
    return ans


# Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
def concat_index(nums: list[int]) -> list[int]:
    n = len(nums)
    ans = [0] * (2 * n)
    for i in range(n):
        ans[i] = nums[i]
        ans[i + n] = nums[i]
    return ans


# Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
def repeat_k(nums: list[int], k: int) -> list[int]:
    n = len(nums)
    return [nums[j % n] for j in range(k * n)]
```

```go
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: append có sẵn, nhưng vào một slice mới để không đụng mảng của nums.
func concatBuiltin(nums []int) []int {
	ans := make([]int, 0, 2*len(nums))
	ans = append(ans, nums...)
	return append(ans, nums...)
}

// Cách 2: append từng phần tử vào slice rỗng đang lớn dần, hai lượt.
func concatPush(nums []int) []int {
	var ans []int
	for pass := 0; pass < 2; pass++ {
		for _, x := range nums {
			ans = append(ans, x)
		}
	}
	return ans
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
func concatIndex(nums []int) []int {
	n := len(nums)
	ans := make([]int, 2*n)
	for i, x := range nums {
		ans[i] = x
		ans[i+n] = x
	}
	return ans
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
func repeatK(nums []int, k int) []int {
	n := len(nums)
	ans := make([]int, k*n)
	for j := range ans {
		ans[j] = nums[j%n]
	}
	return ans
}
```

```java
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: hàm chép có sẵn. copyOf cấp 2n ô và chép nửa đầu, arraycopy chép nửa sau.
static int[] concatBuiltin(int[] nums) {
    int n = nums.length;
    int[] ans = Arrays.copyOf(nums, 2 * n);
    System.arraycopy(nums, 0, ans, n, n);
    return ans;
}

// Cách 2: add từng phần tử vào ArrayList đang lớn dần, hai lượt, rồi đổi về int[].
static int[] concatPush(int[] nums) {
    List<Integer> list = new ArrayList<>();
    for (int pass = 0; pass < 2; pass++) {
        for (int x : nums) list.add(x); // mỗi x được đóng hộp thành Integer
    }
    int[] ans = new int[list.size()];
    for (int i = 0; i < ans.length; i++) ans[i] = list.get(i);
    return ans;
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
static int[] concatIndex(int[] nums) {
    int n = nums.length;
    int[] ans = new int[2 * n];
    for (int i = 0; i < n; i++) {
        ans[i] = nums[i];
        ans[i + n] = nums[i];
    }
    return ans;
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
static int[] repeatK(int[] nums, int k) {
    int n = nums.length;
    int[] ans = new int[k * n];
    for (int j = 0; j < k * n; j++) ans[j] = nums[j % n];
    return ans;
}
```

```js
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: hàm nối có sẵn. O(n) thời gian, chỉ cấp phát mảng kết quả.
function concatBuiltin(nums) {
    return nums.concat(nums)
}

// Cách 2: đẩy từng phần tử vào mảng đang lớn dần, hai lượt.
// Mỗi push là O(1) khấu hao; mảng thỉnh thoảng phải cấp phát lại và chép.
function concatPush(nums) {
    const ans = []
    for (let pass = 0; pass < 2; pass++) {
        for (const x of nums) ans.push(x)
    }
    return ans
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
function concatIndex(nums) {
    const n = nums.length
    const ans = new Array(2 * n).fill(0) // fill để không còn ô trống (hole)
    for (let i = 0; i < n; i++) {
        ans[i] = nums[i]
        ans[i + n] = nums[i]
    }
    return ans
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
function repeatK(nums, k) {
    const n = nums.length
    const ans = new Array(k * n).fill(0)
    for (let j = 0; j < k * n; j++) ans[j] = nums[j % n]
    return ans
}
```

```php
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: array_merge đánh số lại khóa số từ 0, nên nửa sau nối tiếp nửa đầu.
function concatBuiltin(array $nums): array {
    return array_merge($nums, $nums);
}

// Cách 2: thêm từng phần tử vào mảng đang lớn dần, hai lượt.
function concatPush(array $nums): array {
    $ans = [];
    for ($pass = 0; $pass < 2; $pass++) {
        foreach ($nums as $x) $ans[] = $x;
    }
    return $ans;
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
function concatIndex(array $nums): array {
    $n = count($nums);
    $ans = array_fill(0, 2 * $n, 0); // tạo đủ khóa 0..2n-1 theo thứ tự
    for ($i = 0; $i < $n; $i++) {
        $ans[$i] = $nums[$i];
        $ans[$i + $n] = $nums[$i];
    }
    return $ans;
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
function repeatK(array $nums, int $k): array {
    $n = count($nums);
    $ans = [];
    for ($j = 0; $j < $k * $n; $j++) $ans[] = $nums[$j % $n];
    return $ans;
}
```

```rust
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: hàm có sẵn. repeat(2) chép slice hai lần vào một Vec mới.
fn concat_builtin(nums: &[i32]) -> Vec<i32> {
    nums.repeat(2)
}

// Cách 2: push từng phần tử vào Vec rỗng đang lớn dần, hai lượt.
fn concat_push(nums: &[i32]) -> Vec<i32> {
    let mut ans = Vec::new();
    for _ in 0..2 {
        for &x in nums {
            ans.push(x);
        }
    }
    ans
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
fn concat_index(nums: &[i32]) -> Vec<i32> {
    let n = nums.len();
    let mut ans = vec![0; 2 * n];
    for i in 0..n {
        ans[i] = nums[i];
        ans[i + n] = nums[i];
    }
    ans
}

// Cùng ý cấp phát trước, nhưng để Vec tự chép: with_capacity rồi extend_from_slice.
fn concat_capacity(nums: &[i32]) -> Vec<i32> {
    let mut ans = Vec::with_capacity(2 * nums.len());
    ans.extend_from_slice(nums);
    ans.extend_from_slice(nums);
    ans
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
fn repeat_k(nums: &[i32], k: usize) -> Vec<i32> {
    let n = nums.len();
    (0..k * n).map(|j| nums[j % n]).collect()
}
```

Mọi file in `14/14 ca đúng`. Kết quả thật của từng file:

```text
$ node solution.ts
new Array(3).map(...): length 3, ô 0 có mặt? false
n=2000000, trung bình 10 lần: concat 10.5 ms; push 53.9 ms; cấp phát trước 32.8 ms
14/14 ca đúng

$ python3 solution.py
[[]] * 2 rồi grid[0].append(1): [[1], [1]]
14/14 ca đúng

$ go run solution.go
cap 6: append(nums, nums...) rồi sửa ô 0 của kết quả, nums = [99 2 3]
cap 3: append(nums, nums...) rồi sửa ô 0 của kết quả, nums = [1 2 3]
14/14 ca đúng

$ php solution.php
[1, 2, 1] + [1, 2, 1] = [1, 2, 1]
gán ô 1 rồi ô 0, implode cho: b,a
14/14 ca đúng
```

Bản Java, JavaScript và Rust in `14/14 ca đúng` (JavaScript in thêm hai dòng giống TypeScript).

## Hiểu lầm và bẫy hay gặp

- **"Cấp phát trước luôn nhanh nhất."** Nó thắng vòng push, nhưng phép đo ở trên cho thấy `concat` có sẵn còn nhanh hơn. Một vòng lặp tự viết khó thắng một hàm chép theo khối.
- **Go: `append(nums, nums...)` có thể ghi vào mảng của `nums`.** Nếu `nums` còn dư sức chứa (`cap > len`), `append` không cấp phát mà ghi tiếp vào mảng bên dưới, và kết quả dùng chung vùng nhớ đó. File Go chạy thử: với `cap` 6, sửa ô 0 của kết quả làm `nums` thành `[99 2 3]`; với `cap` 3 thì `nums` vẫn là `[1 2 3]`. Lời giải ở trên luôn `append` vào một slice mới.
- **PHP: `$nums + $nums` không phải phép nối.** Toán tử `+` trên mảng là phép hợp theo khóa: khóa nào đã có ở vế trái thì giữ nguyên. File PHP in `[1, 2, 1] + [1, 2, 1] = [1, 2, 1]`. Dùng `array_merge`, hàm này đánh số lại khóa số từ 0.
- **PHP: thứ tự trong mảng là thứ tự gán, không phải thứ tự khóa.** Gán `$y[1]` trước `$y[0]` thì `implode` cho `b,a`. Vì vậy bản cấp phát trước dùng `array_fill(0, 2n, 0)` để tạo đủ khóa theo thứ tự trước khi ghi.
- **JS: `nums.push(...nums)` vỡ ngăn xếp khi mảng lớn.** Toán tử `...` biến mỗi phần tử thành một đối số của hàm. Trên Node.js 24 ở máy mình, 100 000 phần tử chạy được, 200 000 thì ném `RangeError: Maximum call stack size exceeded`. Với giới hạn 1000 của đề thì không sao, nhưng đừng mang thói quen này sang mảng lớn.
- **JS: `new Array(n)` là mảng toàn ô trống.** Các ô chưa từng được gán là "hole", và `map`, `forEach` bỏ qua chúng. File in `new Array(3).map(...): length 3, ô 0 có mặt? false`. Dùng `.fill(0)` hoặc `Array.from({ length: n }, …)`.
- **Python: `[[]] * 2` chép tham chiếu.** Nhân một list là chép tham chiếu tới cùng các phần tử. Với số nguyên thì vô hại (số không đổi được), nhưng với list con thì hai ô trỏ cùng một list: file in `[[1], [1]]` sau khi chỉ thêm vào ô 0.
- **Sửa thẳng `nums`.** `nums.extend(nums)` trong Python chạy đúng (mình đã thử) và LeetCode chấp nhận, nhưng nó sửa mảng của người gọi. Ai còn giữ tham chiếu tới `nums` sẽ thấy nó dài gấp đôi.
- **Java: `ArrayList<Integer>` cho bài số nguyên.** Mỗi `add` đóng hộp một `int` thành `Integer`, rồi còn phải chép về `int[]`. `Arrays.copyOf(nums, 2 * n)` cấp 2n ô, chép nửa đầu và để nửa sau là 0, sau đó `System.arraycopy` chép nửa sau.
- **Rust: `Vec::with_capacity(2n)` chỉ hứa "ít nhất 2n".** Tài liệu nói sức chứa có thể lớn hơn, nên file kiểm `capacity() >= 2n`, không kiểm bằng. `extend_from_slice` hai lần sau đó không cấp phát lại.

## Câu hỏi tự kiểm tra

> [!question]- Với `nums = [5, 8]`, cách 3 ghi những ô nào ở mỗi bước?
> n = 2. Bước i = 0 ghi 5 vào `ans[0]` và `ans[2]`; bước i = 1 ghi 8 vào `ans[1]` và `ans[3]`. Kết quả `[5, 8, 5, 8]`.

> [!question]- Muốn ba bản sao (`ans` dài 3n), sửa cách 3 thế nào cho gọn?
> Đổi sang hỏi ngược: ô j lấy từ `nums[j % n]`, chạy j từ 0 tới 3n − 1. Hoặc giữ vòng i và ghi ba ô `i`, `i + n`, `i + 2n`.

> [!question]- Vì sao vòng push vẫn là O(n) dù có lúc phải chép cả mảng sang vùng mới?
> Sức chứa tăng theo cấp số nhân, nên mỗi lần cấp phát lại cách lần trước một khoảng tỉ lệ với cỡ mảng. Tổng số phần tử bị chép là một cấp số nhân giảm dần, nhỏ hơn một hằng số nhân 2n. Chia đều ra mỗi push là O(1) khấu hao.

> [!question]- Đoạn Go `ans := append(nums, nums...)` rồi `ans[0] = 0`. Khi nào `nums[0]` cũng thành 0?
> Khi `cap(nums) >= 2 * len(nums)`: `append` không cần cấp phát, ghi tiếp vào mảng bên dưới, và `ans` cùng `nums` chung vùng nhớ từ ô 0. Slice tạo bằng literal thường có `cap == len` nên không dính, nhưng slice cắt ra từ mảng lớn hơn thì có thể dính.

> [!question]- Trong PHP, vì sao `$nums + $nums` trả lại đúng `$nums`?
> `+` là phép hợp theo khóa. Mọi khóa 0 tới n − 1 của vế phải đã có ở vế trái, nên không phần tử nào được thêm. Phép nối là `array_merge`.

## Tham khảo

- [LeetCode 1929: Concatenation of Array](https://leetcode.com/problems/concatenation-of-array/)
- [The Go Programming Language Specification: Appending to and copying slices](https://go.dev/ref/spec#Appending_and_copying_slices). Phần nói `append` chỉ cấp phát mảng mới khi sức chứa không đủ.
- [Java SE 21: Arrays.copyOf(int[], int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(int%5B%5D,int))
- [PHP: array_merge](https://www.php.net/manual/en/function.array-merge.php) và [PHP: Array Operators](https://www.php.net/manual/en/language.operators.array.php)
- [Rust std: Vec::with_capacity](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.with_capacity)
- [MDN: Array() constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Array) (mảng có ô trống)
