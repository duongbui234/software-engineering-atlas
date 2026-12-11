---
title: "Partition to K Equal Sum Subsets"
description: "Chia một mảng số dương thành k nhóm có tổng bằng nhau: từ đổ từng số vào giỏ (k^n nhánh), tới cắt nhánh bằng số lớn trước và giỏ trùng tải, rồi nhớ theo mặt nạ bit và DP trên tập con O(n·2ⁿ), kèm số nút đếm thật trên một bộ không chia được."
date: 2026-12-11
tags: [algorithms, neetcode, backtracking, bitmask]
type: problem
lc: 698
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/partition-to-k-equal-sum-subsets/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(int%5B%5D)
  - https://pkg.go.dev/slices#Clone
  - https://www.php.net/manual/en/function.rsort.php
---

> [!tldr] Đọc nhanh
> - Tổng phải chia hết cho k, và mỗi nhóm phải có tổng đúng bằng `target = tổng / k`. Hai phép loại sớm rẻ nhất: tổng không chia hết cho k, hoặc có số lớn hơn `target`.
> - [[concepts/bucket-filling|Đổ vào giỏ]]: lần lượt từng số, thử bỏ vào một trong k giỏ còn chỗ, bế tắc thì gỡ ra. Đúng nhưng tệ nhất k^n nhánh.
> - Ba lần cắt nhánh làm nó nhanh hẳn: [[concepts/largest-first-ordering|xếp số lớn trước]] để bế tắc lộ ra sớm, bỏ qua giỏ có cùng tải với giỏ trước, và [[concepts/empty-bucket-pruning|chỉ thử một giỏ rỗng]]. Trên một bộ 12 số không chia được, số nút giảm từ 291 169 xuống 1 988.
> - Khi n ≤ 16, có thể nhớ theo [[concepts/bitmask|mặt nạ bit]] "số nào đã dùng": lấp từng giỏ một, hoặc [[concepts/subset-bitmask-dp|DP trên tập con]]. Cả hai O(n·2ⁿ), không bao giờ nổ như quay lui.

> [!info] Bối cảnh
> Bài LeetCode 698, thuộc [[posts/2026-12-11-neetcode-bucket-backtracking|ga 9: Quay lui chia nhóm]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Đây là bài neo của ga: [[problems/matchsticks-to-square|Matchsticks to Square]] chính là bài này với k = 4. Bạn cần biết [[concepts/backtracking|quay lui]] (thử, đi sâu, gỡ lựa chọn) và phép AND, OR trên số nguyên.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Giỏ** (bucket): một trong k nhóm đang được xếp. **Tải** của giỏ là tổng các số đã bỏ vào.
> - **Mục tiêu mỗi giỏ** (per-bucket target): `target = tổng / k`. Giỏ có tải đúng bằng target là **giỏ đầy**.
> - **Nhánh**, **cắt nhánh** (branch, prune): mỗi lựa chọn "bỏ số này vào giỏ nào" mở một nhánh của cây tìm kiếm; cắt nhánh là bỏ qua một nhánh mà mình chứng minh được là vô ích.
> - **Nút**: một lần gọi hàm đệ quy, tức một trạng thái đã ghé. Mình đếm nút để so các cách mà không phụ thuộc tốc độ máy.
> - [[concepts/bitmask|Mặt nạ bit]] (bitmask): số nguyên mà bit i bật nghĩa là số thứ i đã được dùng. Với n ≤ 16 có 2¹⁶ = 65 536 mặt nạ.
> - [[concepts/symmetry-pruning|Cắt nhánh đối xứng]]: hai nhánh chỉ khác nhau ở tên giỏ thì chỉ cần duyệt một.

## Hình dung trước: chia quà vào k túi nặng bằng nhau

Bạn có một đống quà nặng nhẹ khác nhau và k cái túi, cần chia sao cho túi nào cũng nặng đúng bằng nhau. Cách tự nhiên: cầm từng món, bỏ vào một túi chưa quá nặng; nếu tới món cuối mà không túi nào nhận nổi thì lấy món vừa bỏ ra, thử túi khác.

Người có kinh nghiệm làm khác ba điểm. Họ cầm món **nặng nhất** trước, vì món nặng khó nhét nhất và nếu không nhét được thì biết ngay. Khi hai túi đang nặng y như nhau, bỏ vào túi nào cũng như nhau, nên chỉ thử một. Và với các túi còn rỗng: thử bỏ món vào một túi rỗng mà không thành thì túi rỗng khác cũng vậy.

| Đời thường | Khái niệm |
|---|---|
| Món quà, cân nặng của nó | `nums[i]` |
| k cái túi | k giỏ, mảng `load` |
| Mỗi túi phải nặng đúng một mức | `target = tổng / k` |
| Cầm từng món, bỏ vào một túi | [[concepts/bucket-filling\|đổ vào giỏ]] |
| Món không vừa túi nào thì lấy món trước ra | [[concepts/backtracking\|quay lui]] |
| Cầm món nặng nhất trước | [[concepts/largest-first-ordering\|xếp số lớn trước]] |
| Hai túi nặng bằng nhau thì chỉ thử một | bỏ giỏ trùng tải ([[concepts/symmetry-pruning\|đối xứng]]) |
| Túi rỗng này hỏng thì túi rỗng kia cũng hỏng | [[concepts/empty-bucket-pruning\|cắt nhánh giỏ rỗng]] |
| Ghi sổ "đã cầm những món nào" | [[concepts/bitmask\|mặt nạ bit]] `mask` |

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 14, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  A["lấy số lớn nhất<br/>chưa xếp: x"] --> B["xét giỏ b"]
  B --> C["giỏ b còn chỗ<br/>cho x?"]
  C -->|"không"| N["sang giỏ b + 1"]
  C -->|"có"| D["tải giỏ b bằng<br/>tải giỏ b − 1?"]
  D -->|"có"| N
  D -->|"không"| E["bỏ x vào giỏ b,<br/>xếp số kế tiếp"]
  E -->|"xếp hết"| Y["true"]
  E -->|"bế tắc"| F["gỡ x ra"]
  F --> G["giỏ b giờ rỗng?"]
  G -->|"có"| X["dừng: nhánh này<br/>trả false"]
  G -->|"không"| N
  N --> B
```

## Vấn đề: chia đều không có nghĩa là tham lam được

Cho mảng `nums` có n số nguyên dương và một số k. Hỏi có chia được mảng thành k nhóm khác rỗng, mỗi số thuộc đúng một nhóm, sao cho tổng các nhóm bằng nhau không. Giới hạn: 1 ≤ k ≤ n ≤ 16, mỗi số từ 1 tới 10⁴, và mỗi giá trị xuất hiện từ 1 tới 4 lần. [Đề gốc LeetCode 698](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/)

Ví dụ của mình: `[5, 3, 2, 4, 1, 5]` với k = 4 cho `true`: tổng 20, target 5, các nhóm `{5}`, `{5}`, `{3, 2}`, `{4, 1}`. `[6, 6, 6, 2]` với k = 2 cho `false`: target 10, nhưng không nhóm nào cộng ra 10 (6 + 2 = 8, 6 + 6 = 12). `[10, 1, 1]` với k = 2 cho `false` ngay vì 10 lớn hơn target 6.

Mình từng nghĩ cứ bỏ mỗi số vào giỏ đang nhẹ nhất là xong. Với `[3, 3, 2, 2, 2]`, k = 2, target 6: cách đó cho `{3, 2, 2}` và `{3, 2}`, tức 7 và 5, sai, dù đáp án đúng là `{3, 3}` và `{2, 2, 2}`. Bài này là một biến thể của bài toán chia tập (partition), vốn NP-khó; với n ≤ 16, mình chấp nhận tìm kiếm có cắt nhánh hoặc duyệt 2ⁿ tập con.

## Cơ chế

### Hai phép loại sớm

Trước mọi tìm kiếm: nếu `tổng % k ≠ 0` thì không có `target` nguyên, trả `false`. Nếu số lớn nhất lớn hơn `target` thì nó không vừa giỏ nào, trả `false`. Cả hai tốn O(n).

### Cách 1: đổ vào giỏ, ngây thơ

Giữ mảng `load` có k phần tử. Hàm `place(i)` thử bỏ `nums[i]` vào từng giỏ b có `load[b] + nums[i] ≤ target`, gọi `place(i + 1)`, thất bại thì trừ lại. Khi `i = n` thì trả `true` luôn: không giỏ nào vượt `target`, mà tổng mọi giỏ là `k · target`, nên giỏ nào cũng đúng bằng `target`.

Thời gian tệ nhất O(kⁿ): mỗi số có tới k lựa chọn. Bộ nhớ O(n + k) cho ngăn xếp đệ quy và `load`. Với n = 16, k = 4 là 4¹⁶ ≈ 4,3 · 10⁹ nhánh, không chạy nổi.

### Cách 2: đổ vào giỏ có cắt nhánh

Cùng khung đó, thêm ba thứ:

1. **Số lớn trước.** Sắp `nums` giảm dần. Số lớn có ít giỏ nhận được nhất, nên đặt chúng trước thì bế tắc xảy ra ở gần gốc cây, nơi một lần cắt bỏ được cả cây con lớn.
2. **Bỏ giỏ trùng tải.** Nếu `load[b] = load[b − 1]` thì bỏ `x` vào giỏ b cho ra đúng trạng thái như bỏ vào giỏ b − 1, chỉ đổi tên giỏ. Giỏ b − 1 đã được thử (hoặc đã bị loại vì cùng lý do), nên bỏ qua giỏ b.
3. **Chỉ một giỏ rỗng.** Sau khi gỡ `x` ra, nếu giỏ b trở về rỗng thì dừng vòng lặp: mọi giỏ rỗng khác đều đối xứng với giỏ này. Nhờ luật này, các giỏ rỗng luôn nằm ở cuối mảng `load`; luật 2 đã bỏ qua các giỏ rỗng thứ hai trở đi, còn luật 3 dừng vòng lặp sớm luôn.

Luật 2 và 3 là [[concepts/symmetry-pruning|cắt nhánh đối xứng]]: k giỏ không có tên riêng, nên k! cách đặt tên lại cho cùng một cách chia là k! nhánh y hệt nhau. Tệ nhất vẫn là hàm mũ, nhưng trên thực tế số nút giảm hàng trăm lần (bảng đo bên dưới). Sắp xếp tốn O(n log n).

### Cách 3: lấp từng giỏ một, nhớ theo mặt nạ

Đổi góc nhìn: thay vì "số i vào giỏ nào", hỏi "giỏ đang lấp nhận số nào tiếp theo". Trạng thái là `mask`, bit i bật nếu `nums[i]` đã dùng, cùng `cur` là tải của giỏ đang lấp. Thêm số i làm `cur + nums[i]` bằng `target` thì giỏ đầy, `cur` về 0 và sang giỏ mới.

Điều làm cách này hay: `cur` luôn bằng `tổng(mask) % target`, vì mọi giỏ đã đóng đều đúng bằng `target`. Vậy `mask` một mình đủ xác định trạng thái, và mình nhớ được "mặt nạ này đã thử rồi, bế tắc" trong một mảng `dead` dài 2ⁿ. Mỗi mặt nạ được mở rộng nhiều nhất một lần, mỗi lần thử n số: O(n · 2ⁿ) thời gian, O(2ⁿ) bộ nhớ.

### Cách 4: DP trên tập con

Cùng ý đó, viết thành vòng lặp. `dp[mask]` là tải của giỏ đang mở sau khi đã xếp đúng các số trong `mask` theo cách hợp lệ, hoặc −1 nếu không xếp được. Bắt đầu `dp[0] = 0`. Duyệt `mask` tăng dần; với mỗi mask đi tới được và mỗi số i chưa dùng, nếu `dp[mask] + nums[i] ≤ target` thì đặt `dp[mask | 1 << i] = (dp[mask] + nums[i]) % target`. Đáp án là `dp[full] = 0`. Duyệt tăng dần là đúng thứ tự vì `mask | 1 << i` luôn lớn hơn `mask`.

Đây là [[concepts/subset-bitmask-dp|DP trên tập con]]: O(n · 2ⁿ) thời gian, với n = 16 là khoảng 10⁶ bước, và O(2ⁿ) bộ nhớ. Nó không phụ thuộc vào việc dữ liệu "khó" hay "dễ".

### So sánh

| Cách | Thời gian | Bộ nhớ thêm | Ghi chú |
|---|---|---|---|
| đổ vào giỏ ngây thơ | O(kⁿ) | O(n + k) | đúng, nhưng nổ ngay với n = 16 |
| đổ vào giỏ có cắt nhánh | tệ nhất vẫn hàm mũ, thực tế nhỏ | O(n + k) | thường nhanh nhất với bộ "có"; bộ "không" khó vẫn có thể tốn |
| lấp từng giỏ, nhớ theo mặt nạ | O(n · 2ⁿ) | O(2ⁿ) | chỉ ghé các mặt nạ cần thiết |
| [[concepts/subset-bitmask-dp\|DP trên tập con]] | O(n · 2ⁿ) | O(2ⁿ) | duyệt đủ 2ⁿ mặt nạ, không bất ngờ |

File TypeScript đếm nút trên hai bộ "không chia được" mà mình tìm bằng cách thử ngẫu nhiên, chọn bộ làm cách 2 tốn nhiều nút nhất. Cả hai qua được hai phép loại sớm (tổng chia hết cho 4, không số nào lớn hơn target), nên tìm kiếm phải chạy thật:

| Bộ | ngây thơ | cắt nhánh | mặt nạ + nhớ | DP tập con (mặt nạ đi tới được) |
|---|---|---|---|---|
| 12 số, k = 4 | 291 169 nút | 1 988 nút | 2 763 nút | 971 |
| 16 số tới 10⁴, k = 4 | không chạy (tới 4¹⁶ nhánh) | 199 711 nút | 6 136 nút | 1 719 |

Ở bộ 12 số, cắt nhánh giảm số nút 146 lần. Ở bộ 16 số, chính cách cắt nhánh lại tốn gấp 32 lần cách nhớ theo mặt nạ: quay lui không nhớ, nên cùng một tập số đã dùng bị đi tới lại qua nhiều thứ tự khác nhau. DP duyệt đủ 65 536 mặt nạ, nhưng chỉ 1 719 mặt nạ đi tới được mới làm việc thật. Thời gian của mọi cách ở đây đều dưới 12 ms nên mình đọc số nút, không đọc mili giây.

## Ví dụ chạy được

Mỗi file chạy bốn cách trên 6 ca viết tay, 10 lượt × 300 bộ ngẫu nhiên nhỏ (n ≤ 8, k ≤ 4) so với đáp án mẫu thử mọi cách gán kⁿ, và 2 lượt × 20 bộ 16 số: nửa dựng sẵn từ k giỏ có tổng bằng nhau (phải ra `true`), nửa ngẫu nhiên; ba cách nhanh phải cho cùng kết quả. Bản TypeScript và JavaScript in thêm bẫy `sort()` và bảng đếm nút ở trên.

[TypeScript](../code/neetcode-partition-to-k-equal-sum-subsets/solution.ts) · [Python](../code/neetcode-partition-to-k-equal-sum-subsets/solution.py) · [Go](../code/neetcode-partition-to-k-equal-sum-subsets/solution.go) · [Java](../code/neetcode-partition-to-k-equal-sum-subsets/solution.java) · [JavaScript](../code/neetcode-partition-to-k-equal-sum-subsets/solution.js) · [PHP](../code/neetcode-partition-to-k-equal-sum-subsets/solution.php) · [Rust](../code/neetcode-partition-to-k-equal-sum-subsets/solution.rs)

```ts
let nodes = 0; // đếm nút (một lần gọi đệ quy, hay một mặt nạ DP đi tới được), chỉ để so các cách

// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
function naive(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const load: number[] = new Array(k).fill(0);
  const place = (i: number): boolean => {
    nodes++;
    // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều đúng bằng target.
    if (i === nums.length) return true;
    for (let b = 0; b < k; b++) {
      if (load[b] + nums[i] > target) continue;
      load[b] += nums[i];
      if (place(i + 1)) return true;
      load[b] -= nums[i]; // gỡ lựa chọn
    }
    return false;
  };
  return place(0);
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
function pruned(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const sorted = [...nums].sort((a, b) => b - a); // giảm dần; sort() không đối số so theo chuỗi
  if (sorted[0] > target) return false;
  const load: number[] = new Array(k).fill(0);
  const place = (i: number): boolean => {
    nodes++;
    if (i === sorted.length) return true;
    const x = sorted[i];
    for (let b = 0; b < k; b++) {
      if (load[b] + x > target) continue;
      if (b > 0 && load[b] === load[b - 1]) continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
      load[b] += x;
      if (place(i + 1)) return true;
      load[b] -= x;
      if (load[b] === 0) break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
    }
    return false;
  };
  return place(0);
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
function byMask(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  if (Math.max(...nums) > target) return false;
  const n = nums.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n); // dead[mask] = 1: từ mask này không chia tiếp được
  // cur là tải của giỏ đang lấp; nó luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
  const fill = (mask: number, cur: number): boolean => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + nums[i] > target) continue;
      const next = cur + nums[i] === target ? 0 : cur + nums[i]; // giỏ đầy thì mở giỏ mới
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở sau khi xếp đúng các số trong mask, -1 nếu không xếp được.
function subsetDp(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const n = nums.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // đếm số mặt nạ đi tới được
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + nums[i];
      if (s > target) continue;
      dp[mask | (1 << i)] = s % target; // đúng target thì giỏ đóng lại, tải mở mới là 0
    }
  }
  return dp[(1 << n) - 1] === 0;
}
```

```python
import sys

sys.setrecursionlimit(10000)


# Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
def naive(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    load = [0] * k

    def place(i: int) -> bool:
        if i == len(nums):
            return True  # tổng là k·target và không giỏ nào vượt, nên mọi giỏ đều bằng target
        for b in range(k):
            if load[b] + nums[i] > target:
                continue
            load[b] += nums[i]
            if place(i + 1):
                return True
            load[b] -= nums[i]  # gỡ lựa chọn
        return False

    return place(0)


# Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
def pruned(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    xs = sorted(nums, reverse=True)
    if xs[0] > target:
        return False
    load = [0] * k

    def place(i: int) -> bool:
        if i == len(xs):
            return True
        x = xs[i]
        for b in range(k):
            if load[b] + x > target:
                continue
            if b > 0 and load[b] == load[b - 1]:
                continue  # cùng tải với giỏ trước: nhánh y hệt đã thử
            load[b] += x
            if place(i + 1):
                return True
            load[b] -= x
            if load[b] == 0:
                break  # vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
        return False

    return place(0)


# Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
def by_mask(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    if max(nums) > target:
        return False
    n = len(nums)
    full = (1 << n) - 1
    dead = bytearray(1 << n)

    # cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
    def fill(mask: int, cur: int) -> bool:
        if mask == full:
            return True
        if dead[mask]:
            return False
        for i in range(n):
            if mask >> i & 1 or cur + nums[i] > target:
                continue
            nxt = 0 if cur + nums[i] == target else cur + nums[i]
            if fill(mask | 1 << i, nxt):
                return True
        dead[mask] = 1
        return False

    return fill(0, 0)


# Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
def subset_dp(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    n = len(nums)
    dp = [-1] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] < 0:
            continue
        for i in range(n):
            if mask >> i & 1:
                continue
            s = dp[mask] + nums[i]
            if s <= target:
                dp[mask | 1 << i] = s % target
    return dp[-1] == 0
```

```go
func sum(nums []int) int {
	s := 0
	for _, x := range nums {
		s += x
	}
	return s
}

// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
func naive(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	load := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(nums) {
			return true // tổng là k·target và không giỏ nào vượt, nên mọi giỏ đều bằng target
		}
		for b := 0; b < k; b++ {
			if load[b]+nums[i] > target {
				continue
			}
			load[b] += nums[i]
			if place(i + 1) {
				return true
			}
			load[b] -= nums[i] // gỡ lựa chọn
		}
		return false
	}
	return place(0)
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
func pruned(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	xs := slices.Clone(nums) // sắp trên bản sao, không đụng mảng của người gọi
	slices.SortFunc(xs, func(a, b int) int { return b - a })
	if xs[0] > target {
		return false
	}
	load := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(xs) {
			return true
		}
		x := xs[i]
		for b := 0; b < k; b++ {
			if load[b]+x > target {
				continue
			}
			if b > 0 && load[b] == load[b-1] {
				continue // cùng tải với giỏ trước: nhánh y hệt đã thử
			}
			load[b] += x
			if place(i + 1) {
				return true
			}
			load[b] -= x
			if load[b] == 0 {
				break // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
			}
		}
		return false
	}
	return place(0)
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
func byMask(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	if slices.Max(nums) > target {
		return false
	}
	n := len(nums)
	full := 1<<n - 1
	dead := make([]bool, 1<<n)
	// cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
	var fill func(mask, cur int) bool
	fill = func(mask, cur int) bool {
		if mask == full {
			return true
		}
		if dead[mask] {
			return false
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 || cur+nums[i] > target {
				continue
			}
			next := cur + nums[i]
			if next == target {
				next = 0 // giỏ đầy thì mở giỏ mới
			}
			if fill(mask|1<<i, next) {
				return true
			}
		}
		dead[mask] = true
		return false
	}
	return fill(0, 0)
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
func subsetDp(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	n := len(nums)
	dp := make([]int, 1<<n)
	for i := range dp {
		dp[i] = -1
	}
	dp[0] = 0
	for mask := 0; mask < 1<<n; mask++ {
		if dp[mask] < 0 {
			continue
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 {
				continue
			}
			if s := dp[mask] + nums[i]; s <= target {
				dp[mask|1<<i] = s % target
			}
		}
	}
	return dp[1<<n-1] == 0
}
```

```java
// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
static boolean naive(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    return place(nums, 0, new int[k], total / k);
}

static boolean place(int[] nums, int i, int[] load, int target) {
    // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều bằng target.
    if (i == nums.length) return true;
    for (int b = 0; b < load.length; b++) {
        if (load[b] + nums[i] > target) continue;
        load[b] += nums[i];
        if (place(nums, i + 1, load, target)) return true;
        load[b] -= nums[i]; // gỡ lựa chọn
    }
    return false;
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
static boolean pruned(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    int target = total / k;
    int[] xs = nums.clone();
    Arrays.sort(xs); // int[] chỉ sắp tăng dần, nên đảo lại tại chỗ
    for (int l = 0, r = xs.length - 1; l < r; l++, r--) { int t = xs[l]; xs[l] = xs[r]; xs[r] = t; }
    if (xs[0] > target) return false;
    return placePruned(xs, 0, new int[k], target);
}

static boolean placePruned(int[] xs, int i, int[] load, int target) {
    if (i == xs.length) return true;
    int x = xs[i];
    for (int b = 0; b < load.length; b++) {
        if (load[b] + x > target) continue;
        if (b > 0 && load[b] == load[b - 1]) continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
        load[b] += x;
        if (placePruned(xs, i + 1, load, target)) return true;
        load[b] -= x;
        if (load[b] == 0) break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
    }
    return false;
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
static boolean byMask(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    int target = total / k;
    if (Arrays.stream(nums).max().getAsInt() > target) return false;
    return fill(nums, 0, 0, target, new boolean[1 << nums.length]);
}

// cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
static boolean fill(int[] nums, int mask, int cur, int target, boolean[] dead) {
    int n = nums.length;
    if (mask == (1 << n) - 1) return true;
    if (dead[mask]) return false;
    for (int i = 0; i < n; i++) {
        if ((mask & (1 << i)) != 0 || cur + nums[i] > target) continue;
        int next = cur + nums[i] == target ? 0 : cur + nums[i]; // giỏ đầy thì mở giỏ mới
        if (fill(nums, mask | (1 << i), next, target, dead)) return true;
    }
    dead[mask] = true;
    return false;
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
static boolean subsetDp(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    int target = total / k, n = nums.length;
    int[] dp = new int[1 << n];
    Arrays.fill(dp, -1);
    dp[0] = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (dp[mask] < 0) continue;
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0) continue;
            int s = dp[mask] + nums[i];
            if (s <= target) dp[mask | (1 << i)] = s % target;
        }
    }
    return dp[(1 << n) - 1] == 0;
}
```

```js
let nodes = 0; // đếm nút (một lần gọi đệ quy, hay một mặt nạ DP đi tới được), chỉ để so các cách

// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
function naive(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const load = new Array(k).fill(0);
  const place = (i) => {
    nodes++;
    // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều đúng bằng target.
    if (i === nums.length) return true;
    for (let b = 0; b < k; b++) {
      if (load[b] + nums[i] > target) continue;
      load[b] += nums[i];
      if (place(i + 1)) return true;
      load[b] -= nums[i]; // gỡ lựa chọn
    }
    return false;
  };
  return place(0);
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
function pruned(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const sorted = [...nums].sort((a, b) => b - a); // giảm dần; sort() không đối số so theo chuỗi
  if (sorted[0] > target) return false;
  const load = new Array(k).fill(0);
  const place = (i) => {
    nodes++;
    if (i === sorted.length) return true;
    const x = sorted[i];
    for (let b = 0; b < k; b++) {
      if (load[b] + x > target) continue;
      if (b > 0 && load[b] === load[b - 1]) continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
      load[b] += x;
      if (place(i + 1)) return true;
      load[b] -= x;
      if (load[b] === 0) break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
    }
    return false;
  };
  return place(0);
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
function byMask(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  if (Math.max(...nums) > target) return false;
  const n = nums.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n); // dead[mask] = 1: từ mask này không chia tiếp được
  // cur là tải của giỏ đang lấp; nó luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
  const fill = (mask, cur) => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + nums[i] > target) continue;
      const next = cur + nums[i] === target ? 0 : cur + nums[i]; // giỏ đầy thì mở giỏ mới
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở sau khi xếp đúng các số trong mask, -1 nếu không xếp được.
function subsetDp(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const n = nums.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // đếm số mặt nạ đi tới được
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + nums[i];
      if (s > target) continue;
      dp[mask | (1 << i)] = s % target; // đúng target thì giỏ đóng lại, tải mở mới là 0
    }
  }
  return dp[(1 << n) - 1] === 0;
}
```

```php
// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
function naive(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    $load = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$load, $nums, $k, $target): bool {
        // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều bằng target.
        if ($i === count($nums)) return true;
        for ($b = 0; $b < $k; $b++) {
            if ($load[$b] + $nums[$i] > $target) continue;
            $load[$b] += $nums[$i];
            if ($place($i + 1)) return true;
            $load[$b] -= $nums[$i]; // gỡ lựa chọn
        }
        return false;
    };
    return $place(0);
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
function pruned(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    rsort($nums); // mảng PHP truyền theo giá trị, sắp ở đây không đụng mảng của người gọi
    if ($nums[0] > $target) return false;
    $load = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$load, $nums, $k, $target): bool {
        if ($i === count($nums)) return true;
        $x = $nums[$i];
        for ($b = 0; $b < $k; $b++) {
            if ($load[$b] + $x > $target) continue;
            if ($b > 0 && $load[$b] === $load[$b - 1]) continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
            $load[$b] += $x;
            if ($place($i + 1)) return true;
            $load[$b] -= $x;
            if ($load[$b] === 0) break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
        }
        return false;
    };
    return $place(0);
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
function byMask(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    if (max($nums) > $target) return false;
    $n = count($nums);
    $full = (1 << $n) - 1;
    $dead = [];
    // cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
    $fill = function (int $mask, int $cur) use (&$fill, &$dead, $nums, $n, $full, $target): bool {
        if ($mask === $full) return true;
        if (isset($dead[$mask])) return false;
        for ($i = 0; $i < $n; $i++) {
            if (($mask & (1 << $i)) || $cur + $nums[$i] > $target) continue;
            $next = $cur + $nums[$i] === $target ? 0 : $cur + $nums[$i]; // giỏ đầy thì mở giỏ mới
            if ($fill($mask | (1 << $i), $next)) return true;
        }
        $dead[$mask] = true;
        return false;
    };
    return $fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
function subsetDp(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    $n = count($nums);
    $dp = array_fill(0, 1 << $n, -1);
    $dp[0] = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        if ($dp[$mask] < 0) continue;
        for ($i = 0; $i < $n; $i++) {
            if ($mask & (1 << $i)) continue;
            $s = $dp[$mask] + $nums[$i];
            if ($s <= $target) $dp[$mask | (1 << $i)] = $s % $target;
        }
    }
    return $dp[(1 << $n) - 1] === 0;
}
```

```rust
// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
fn naive(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    fn place(nums: &[i32], i: usize, load: &mut [i32], target: i32) -> bool {
        // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều bằng target.
        if i == nums.len() {
            return true;
        }
        for b in 0..load.len() {
            if load[b] + nums[i] > target {
                continue;
            }
            load[b] += nums[i];
            if place(nums, i + 1, load, target) {
                return true;
            }
            load[b] -= nums[i]; // gỡ lựa chọn
        }
        false
    }
    place(nums, 0, &mut vec![0; k], total / k as i32)
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
fn pruned(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    let mut xs = nums.to_vec(); // nums là &[i32] mượn, muốn sắp thì phải chép ra Vec riêng
    xs.sort_unstable_by(|a, b| b.cmp(a));
    if xs[0] > target {
        return false;
    }
    fn place(xs: &[i32], i: usize, load: &mut [i32], target: i32) -> bool {
        if i == xs.len() {
            return true;
        }
        let x = xs[i];
        for b in 0..load.len() {
            if load[b] + x > target {
                continue;
            }
            if b > 0 && load[b] == load[b - 1] {
                continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
            }
            load[b] += x;
            if place(xs, i + 1, load, target) {
                return true;
            }
            load[b] -= x;
            if load[b] == 0 {
                break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
            }
        }
        false
    }
    place(&xs, 0, &mut vec![0; k], target)
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
fn by_mask(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    if *nums.iter().max().unwrap() > target {
        return false;
    }
    // cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
    fn fill(nums: &[i32], mask: usize, cur: i32, target: i32, dead: &mut [bool]) -> bool {
        let n = nums.len();
        if mask == (1 << n) - 1 {
            return true;
        }
        if dead[mask] {
            return false;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 || cur + nums[i] > target {
                continue;
            }
            let next = if cur + nums[i] == target { 0 } else { cur + nums[i] };
            if fill(nums, mask | (1 << i), next, target, dead) {
                return true;
            }
        }
        dead[mask] = true;
        false
    }
    fill(nums, 0, 0, target, &mut vec![false; 1 << nums.len()])
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
fn subset_dp(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    let n = nums.len();
    let mut dp = vec![-1i32; 1 << n];
    dp[0] = 0;
    for mask in 0..1usize << n {
        if dp[mask] < 0 {
            continue;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 {
                continue;
            }
            let s = dp[mask] + nums[i];
            if s <= target {
                dp[mask | (1 << i)] = s % target;
            }
        }
    }
    dp[(1 << n) - 1] == 0
}
```

```text
$ node solution.ts
[10, 9, 2].sort() cho [10,2,9]; sort((a, b) => b - a) cho [10,9,2]
n = 12, k = 4: ngây thơ false, 291169 nút, 11.6 ms; cắt nhánh false, 1988 nút, 0.1 ms; mặt nạ + nhớ false, 2763 nút, 0.2 ms; DP tập con false, 971 nút, 0.1 ms
n = 16, k = 4: cắt nhánh false, 199711 nút, 5.9 ms; mặt nạ + nhớ false, 6136 nút, 0.2 ms; DP tập con false, 1719 nút, 0.2 ms
18/18 ca đúng
```

Bản JavaScript in cùng bốn dòng (số mili giây đổi theo lần chạy, số nút thì không). Python, Go, Java, PHP và Rust không đếm nút, chỉ in `18/18 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Tham lam: bỏ vào giỏ nhẹ nhất.** Ví dụ `[3, 3, 2, 2, 2]`, k = 2 ở trên cho thấy nó sai. Muốn chắc chắn phải tìm kiếm hoặc duyệt tập con.
- **Quên hai phép loại sớm.** Không kiểm `tổng % k` thì `target` bị cắt phần lẻ và thuật toán có thể trả `true` sai; không kiểm số lớn nhất thì cách 2 vẫn đúng nhưng tốn công vô ích.
- **Dừng khi gặp giỏ rỗng trước khi thử nó.** Luật "chỉ một giỏ rỗng" nghĩa là thử giỏ rỗng **đầu tiên**, hỏng thì dừng. Viết `if (load[b] === 0) break` **trước** khi bỏ số vào thì không bao giờ thử giỏ rỗng nào và mọi bộ đều ra `false`.
- **JavaScript: `sort()` không đối số so theo chuỗi.** `[10, 9, 2].sort()` cho `[10, 2, 9]`, file TypeScript in đúng dòng đó. Phải truyền `(a, b) => b - a`. Không sắp đúng thì thuật toán vẫn ra đáp án đúng, chỉ mất hiệu quả của "số lớn trước", nên lỗi này không lộ ra trong test.
- **Java: `Arrays.sort(int[])` chỉ sắp tăng dần.** Không có comparator cho mảng kiểu nguyên thủy; hoặc đảo mảng sau khi sắp như bản Java ở trên, hoặc duyệt từ cuối.
- **Go và Rust: sắp mảng của người gọi.** `slices.Sort(nums)` trong Go sắp tại chỗ trên mảng nền mà slice của người gọi cũng trỏ tới; Rust nhận `&[i32]` mượn thì không sắp được, phải `to_vec()`. Bản Go dùng `slices.Clone`. PHP thì ngược lại: mảng truyền theo giá trị, `rsort` trong hàm không ảnh hưởng bên ngoài.
- **`1 << n` và bộ nhớ.** Với n = 16, `1 << 16 = 65 536` phần tử là nhỏ. Nhưng DP trên tập con tăng gấp đôi bộ nhớ mỗi khi n thêm 1; với n = 30 là 10⁹ phần tử. Giới hạn n ≤ 16 của đề là lý do cách 3 và 4 dùng được.
- **PHP: đệ quy và Xdebug.** Độ sâu đệ quy ở đây chỉ tới 16, nhưng PHP chạy với Xdebug thì mỗi lần gọi chậm hẳn và Xdebug dừng chương trình khi đệ quy quá 512 tầng. Chạy với `php -d xdebug.mode=off`.

## Câu hỏi tự kiểm tra

> [!question]- `[4, 4, 4, 6, 6]` với k = 3: trả gì, và phép loại sớm nào bắt được?
> Tổng 24, target 8. Không số nào lớn hơn 8 và 24 chia hết cho 3, nên hai phép loại sớm không bắt được. Mỗi số 6 cần thêm đúng 2, mà không có số 2 nào, nên hai giỏ chứa 6 không bao giờ đầy: đáp án `false`, và phải tìm kiếm mới biết.

> [!question]- Vì sao trong cách 3, chỉ cần `mask` làm khóa nhớ, không cần cả `cur`?
> Mọi giỏ đã đóng đều có tải đúng bằng `target`, nên tải của giỏ đang lấp là phần còn lại: `cur = tổng(mask) % target`. Hai đường đi tới cùng `mask` luôn có cùng `cur`.

> [!question]- Bỏ luật "bỏ giỏ trùng tải" nhưng giữ luật "chỉ một giỏ rỗng", kết quả có còn đúng không?
> Vẫn đúng: hai luật đều chỉ bỏ những nhánh có một nhánh y hệt đã được thử. Bỏ luật nào thì chỉ tốn thêm nút, không đổi đáp án.

> [!question]- Khi nào mình chọn DP trên tập con thay vì quay lui có cắt nhánh?
> Khi cần chi phí đoán trước được: DP luôn là n · 2ⁿ bước, không phụ thuộc dữ liệu. Quay lui có cắt nhánh thường nhanh hơn ở bộ "có" vì tìm thấy lời giải sớm, nhưng một bộ "không" khó có thể bắt nó duyệt rất nhiều nút, như bộ 16 số ở trên.

> [!question]- Nếu đề cho n = 40 thì sao?
> 2⁴⁰ mặt nạ là quá nhiều cho cách 3 và 4. Còn lại quay lui có cắt nhánh, có thể kèm cận trên mạnh hơn; không có cách đa thức nào được biết cho bài toán chia tập tổng quát.

## Tham khảo

- [LeetCode 698: Partition to K Equal Sum Subsets](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/)
- [MDN: `Array.prototype.sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort): không có hàm so sánh thì các phần tử được đổi sang chuỗi rồi so.
- [Java SE 21: `Arrays.sort(int[])`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(int%5B%5D)): sắp tăng dần.
- [Go: `slices.Clone`](https://pkg.go.dev/slices#Clone)
- [PHP manual: `rsort`](https://www.php.net/manual/en/function.rsort.php)
