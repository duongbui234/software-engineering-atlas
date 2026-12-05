---
title: "Last Stone Weight II"
description: "Đập đá thật ra là chia đá thành hai nhóm có dấu cộng và trừ, nên viên cuối nhỏ nhất là bài tổng con 0/1 nhắm tới nửa tổng."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, knapsack]
type: problem
level: intermediate
draft: false
lc: 1049
sources:
  - https://leetcode.com/problems/last-stone-weight-ii/
  - https://en.wikipedia.org/wiki/Partition_problem
  - https://en.wikipedia.org/wiki/Subset_sum_problem
---

> [!tldr] Đọc nhanh
> - Mỗi lần đập hai viên x ≤ y để lại y − x. Lần ngược về đầu, viên cuối luôn bằng |tổng có dấu| của các viên ban đầu, mỗi viên mang dấu + hoặc −. Mọi cách chia đá thành hai nhóm cũng đạt được bằng một thứ tự đập.
> - Vậy đáp án là S − 2·best, với best là tổng con lớn nhất không vượt ⌊S/2⌋. Đây là [[concepts/zero-one-knapsack|ba lô 0/1]] chỉ hỏi "có đạt được không", cùng họ với [[problems/partition-equal-subset-sum|Partition Equal Subset Sum]].
> - Thử mọi dãy dấu tốn O(2ⁿ⁻¹): khoảng 4,9 giây ở 30 viên. Bảng ba lô chỉ cần khoảng 30 · 1 500 bước, chạy dưới 0,1 ms.
> - Đập hai viên nặng nhất như bài 1046 là sai: với `[3, 3, 2, 2, 2]` cách đó còn 2, còn đáp án là 0.

> [!info] Bối cảnh
> Bài LeetCode 1049 (Medium) thuộc [[posts/2026-11-27-neetcode-knapsack|ga DP-03: Ba lô và đổi tiền]] trên **tuyến NeetCode: Quy hoạch động**. Bài [[problems/last-stone-weight|Last Stone Weight]] mô phỏng từng lượt đập bằng heap. Bản II cho mình tự chọn thứ tự đập, nên mô phỏng không còn dùng được, và lời giải đến từ một phép quy đổi giống [[problems/target-sum|Target Sum]]. Bạn chỉ cần biết mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tổng có dấu** là tổng các viên sau khi gắn cho mỗi viên một dấu + hoặc −, ví dụ +10 − 4 − 3 = 3.
> - **Tổng con** là tổng của một nhóm viên chọn ra từ mảng, mỗi viên dùng tối đa một lần.
> - **Ba lô 0/1** là bảng `can[s]` trả lời "có nhóm con nào tổng đúng s không", cập nhật từng viên một. Xem [[concepts/knapsack-state|Knapsack State]].
> - **Dãy bit** là một số nguyên rất dài mà bit thứ s bằng 1 khi tổng s đạt được.

## Hình dung trước: kéo co

Mỗi viên đá là một người chơi kéo co, và mình được xếp mỗi người vào một trong hai đội. Hai người ở hai đội đối đầu nhau: người yếu hơn bị loại, người mạnh hơn ở lại với phần sức dư. Khi một đội hết người, phần sức còn lại của đội kia chính là chênh lệch sức hai đội lúc đầu. Muốn chênh lệch nhỏ nhất, mình xếp đội yếu hơn càng gần nửa tổng sức càng tốt.

| Đời thường | Khái niệm |
|---|---|
| Xếp mỗi người vào một trong hai đội | gắn dấu + hoặc − cho mỗi viên |
| Hai người hai đội đối đầu, người mạnh còn phần dư | một lần đập, viên y − x ở lại phía viên nặng |
| Sức dư của đội thắng khi đội kia hết người | viên cuối = \|tổng có dấu\| |
| Đội yếu nặng gần ⌊S/2⌋ nhất | best: tổng con lớn nhất ≤ ⌊S/2⌋ |
| Sổ ghi "đội yếu có thể nặng đúng s" | `can[s]`, hoặc bit s trong dãy bit |

```mermaid
flowchart TB
  A["Đá 3, 3, 2, 2, 2<br/>tổng S = 12"]
  B["Đội + : 3, 3 (sức 6)<br/>Đội − : 2, 2, 2 (sức 6)"]
  C["3 đấu 2: còn 1 ở đội +<br/>3 đấu 2: còn 1 ở đội +"]
  D["1 đấu 2: còn 1 ở đội −<br/>1 đấu 1: cả hai hết"]
  E["Không còn viên nào<br/>viên cuối = 6 − 6 = 0"]
  A --> B --> C --> D --> E
```

## Vấn đề: còn lại viên nhỏ nhất có thể

Cho mảng `stones` gồm 1 đến 30 viên, mỗi viên nặng từ 1 đến 100. Mỗi lượt chọn hai viên bất kỳ nặng x ≤ y rồi đập: nếu x = y cả hai biến mất, nếu không thì còn một viên nặng y − x. Lặp đến khi còn nhiều nhất một viên. Trả về khối lượng nhỏ nhất có thể của viên cuối, hoặc 0 nếu không còn viên nào.

Ví dụ `[10, 4, 3]`: đập 10 với 4 còn 6, rồi 6 với 3 còn 3. Không thứ tự nào cho ít hơn 3, vì tổng 17 là số lẻ và hai nhóm gần nhau nhất là {10} và {4, 3}. Đề gốc ở [LeetCode 1049](https://leetcode.com/problems/last-stone-weight-ii/).

Mình từng nghĩ cứ đập hai viên nặng nhất như bài 1046 là đủ. Với `[3, 3, 2, 2, 2]` cách đó đập 3 với 3 trước, còn ba viên 2, và cuối cùng thừa một viên 2. Chia {3, 3} và {2, 2, 2} lại cho 0. Thứ tự đập quan trọng, và số thứ tự khả dĩ thì quá nhiều để thử hết.

## Cơ chế

### Vì sao đập đá chính là gắn dấu

**Mọi kết quả là một tổng có dấu.** Lúc đầu mỗi viên là chính nó, tức một tổng có dấu của một nhóm gồm đúng nó. Giả sử hai viên x ≤ y đang là tổng có dấu của hai nhóm rời nhau. Viên mới y − x là tổng của cả hai nhóm, với mọi dấu trong nhóm của x bị đảo. Nên tới cuối, viên còn lại (hoặc 0) luôn bằng |Σ ±sᵢ| với một cách gắn dấu nào đó. Vì vậy đáp án không thể nhỏ hơn D, chênh lệch nhỏ nhất giữa hai nhóm khi chia đá.

**Chênh lệch D luôn đạt được.** Lấy cách chia có chênh lệch D, nhóm A nặng hơn nhóm B. Đập một viên của A với một viên của B: phần dư ở lại phía viên nặng hơn, nên hiệu tổng(A) − tổng(B) không đổi. Lặp đến khi B hết đá, lúc đó A nặng đúng D. Nếu A còn từ hai viên trở lên thì mỗi viên a nhẹ hơn D. Chuyển viên a đó sang B cho chênh lệch |D − 2a| < D. Viên a là tổng có dấu của một nhóm viên ban đầu, nên chuyển a cũng là đảo dấu nhóm đó, tức là có một cách chia ban đầu tốt hơn D. Điều này mâu thuẫn, nên A còn nhiều nhất một viên, nặng D.

Hai ý cộng lại: đáp án = D = S − 2·best, với best là tổng con lớn nhất không vượt ⌊S/2⌋. Đây đúng là [[concepts/signed-subset-sum|Signed Subset-Sum Reduction]] của Target Sum, chỉ khác là Target Sum đếm số cách đạt một đích cố định, còn bài này tìm đích gần ⌊S/2⌋ nhất.

### Cách 1: thử mọi dãy dấu

Đệ quy gắn + hoặc − cho từng viên và giữ |tổng| nhỏ nhất. Đảo mọi dấu không đổi |tổng|, nên viên đầu luôn mang +, còn 2ⁿ⁻¹ lá. Thời gian O(2ⁿ⁻¹), bộ nhớ O(n) cho ngăn xếp gọi hàm. Với 30 viên là 2²⁹ ≈ 5,4 · 10⁸ lá. Cách này chỉ dùng để đối chiếu trên mảng nhỏ.

### Cách 2: ba lô 0/1 tới nửa tổng

`can[s]` cho biết có nhóm con nào tổng đúng s không, với 0 ≤ s ≤ ⌊S/2⌋. Ban đầu chỉ `can[0]` đúng (nhóm rỗng). Với mỗi viên x, duyệt s **từ ⌊S/2⌋ xuống x** và bật `can[s]` khi `can[s − x]` đúng. Đi từ lớn xuống thì `can[s − x]` vẫn là giá trị trước khi thêm x, nên mỗi viên dùng tối đa một lần. Lý do nằm ở [[concepts/knapsack-update-order|Knapsack Update Order]]. Cuối cùng best là s lớn nhất có `can[s]`, và đáp án là S − 2·best.

Với `[10, 4, 3]`, S = 17 và ⌊S/2⌋ = 8:

```mermaid
flowchart TB
  A["Ban đầu: tổng đạt được {0}"]
  B["Thêm 10: lớn hơn 8, bỏ qua<br/>vẫn {0}"]
  C["Thêm 4: {0, 4}"]
  D["Thêm 3: {0, 3, 4, 7}"]
  E["best = 7<br/>đáp án 17 − 2·7 = 3"]
  A --> B --> C --> D --> E
```

Chỉ cần nửa tổng, vì nhóm nhẹ hơn luôn nặng không quá ⌊S/2⌋. Thời gian O(n·S/2), tối đa 30 · 1 500 = 45 000 bước. Bộ nhớ O(S).

### Cách 3: dãy bit

Gói cả hàng `can` vào một dãy bit: bit s bật khi tổng s đạt được. Thêm viên x là `bits |= bits << x`: dịch trái x đưa mỗi tổng cũ s lên s + x, còn OR giữ các tổng không dùng x. Python có số nguyên dài tùy ý, còn TypeScript và JavaScript có `BigInt`, nên dòng này viết thẳng được. Go, Java, Rust và PHP tự giữ mảng từ, dịch từng khối từ chỉ số cao xuống thấp. Mỗi khối đích nhận phần dịch của khối nguồn cùng cột và phần tràn từ khối thấp hơn. Thời gian O(n·S/w) phép trên từ w bit, bộ nhớ O(S/w) từ.

### Đo trên máy

`node solution.ts --do`, trung vị 5 lần, mảng ngẫu nhiên (Node 24):

| Số viên | Thử dấu | Ba lô | Dãy bit |
|---|---|---|---|
| 16 | 0,3 ms | 0,011 ms | 0,002 ms |
| 20 | 6,0 ms | 0,016 ms | 0,002 ms |
| 24 | 94,9 ms | 0,029 ms | 0,003 ms |
| 30 | 4 869 ms (chạy một lần) | 0,033 ms | 0,003 ms |

Mỗi viên thêm vào làm thời gian thử dấu tăng gấp đôi. Hai cách còn lại gần như không đổi, vì S chỉ tối đa 3 000.

## Ví dụ chạy được

[TypeScript](../code/neetcode-last-stone-weight-ii/solution.ts) · [Python](../code/neetcode-last-stone-weight-ii/solution.py) · [Go](../code/neetcode-last-stone-weight-ii/solution.go) · [Java](../code/neetcode-last-stone-weight-ii/solution.java) · [JavaScript](../code/neetcode-last-stone-weight-ii/solution.js) · [PHP](../code/neetcode-last-stone-weight-ii/solution.php) · [Rust](../code/neetcode-last-stone-weight-ii/solution.rs)

Mỗi file chạy 10 ca. Tám ca cố định gồm một viên, hai viên bằng nhau, phản ví dụ của cách tham lam `[3, 3, 2, 2, 2]` và 30 viên nặng 100; cách thử dấu chỉ chạy khi mảng có tối đa 20 viên. Ca thứ chín sinh 300 mảng ngẫu nhiên tối đa 16 viên và đòi cả ba cách trùng nhau. Ca thứ mười sinh 200 mảng đủ 30 viên và đòi ba lô trùng dãy bit. Số ngẫu nhiên dùng bộ sinh Park–Miller, giống nhau ở mọi ngôn ngữ.

```ts
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
function bySigns(stones: number[]): number {
  let best = Infinity
  const go = (i: number, sum: number): void => {
    if (i === stones.length) {
      best = Math.min(best, Math.abs(sum))
      return
    }
    go(i + 1, sum + stones[i])
    go(i + 1, sum - stones[i])
  }
  go(1, stones[0])
  return best
}

// Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
function byKnapsack(stones: number[]): number {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  const can = new Array<boolean>(half + 1).fill(false)
  can[0] = true
  for (const x of stones) {
    for (let s = half; s >= x; s--) {
      if (can[s - x]) can[s] = true // đi từ lớn xuống: mỗi viên chỉ dùng một lần
    }
  }
  let best = half
  while (!can[best]) best--
  return total - 2 * best
}

// Cách 3: bit s bật khi có tổng s. Dịch trái x rồi OR là thêm viên x vào mọi tổng cũ.
function byBitset(stones: number[]): number {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  let bits = 1n
  for (const x of stones) bits |= bits << BigInt(x)
  const low = bits & ((1n << BigInt(half + 1)) - 1n) // chỉ giữ các tổng ≤ half
  const best = low.toString(2).length - 1 // vị trí bit cao nhất
  return total - 2 * best
}
```

```python
# Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
def by_signs(stones: list[int]) -> int:
    best = float("inf")

    def go(i: int, total: int) -> None:
        nonlocal best
        if i == len(stones):
            best = min(best, abs(total))
            return
        go(i + 1, total + stones[i])
        go(i + 1, total - stones[i])

    go(1, stones[0])
    return int(best)


# Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
def by_knapsack(stones: list[int]) -> int:
    total = sum(stones)
    half = total // 2
    can = [False] * (half + 1)
    can[0] = True
    for x in stones:
        for s in range(half, x - 1, -1):  # đi từ lớn xuống: mỗi viên chỉ dùng một lần
            if can[s - x]:
                can[s] = True
    best = max(s for s in range(half + 1) if can[s])
    return total - 2 * best


# Cách 3: int của Python dài tùy ý, nên dùng thẳng làm dãy bit.
def by_bitset(stones: list[int]) -> int:
    total = sum(stones)
    half = total // 2
    bits = 1
    for x in stones:
        bits |= bits << x
    low = bits & ((1 << (half + 1)) - 1)  # chỉ giữ các tổng ≤ half
    best = low.bit_length() - 1  # vị trí bit cao nhất
    return total - 2 * best
```

```go
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
func bySigns(stones []int) int {
	best := 1 << 30
	var goFrom func(i, sum int)
	goFrom = func(i, sum int) {
		if i == len(stones) {
			if sum < 0 {
				sum = -sum
			}
			best = min(best, sum)
			return
		}
		goFrom(i+1, sum+stones[i])
		goFrom(i+1, sum-stones[i])
	}
	goFrom(1, stones[0])
	return best
}

func sumOf(stones []int) int {
	total := 0
	for _, x := range stones {
		total += x
	}
	return total
}

// Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
func byKnapsack(stones []int) int {
	total := sumOf(stones)
	half := total / 2
	can := make([]bool, half+1)
	can[0] = true
	for _, x := range stones {
		for s := half; s >= x; s-- { // đi từ lớn xuống: mỗi viên chỉ dùng một lần
			if can[s-x] {
				can[s] = true
			}
		}
	}
	best := half
	for !can[best] {
		best--
	}
	return total - 2*best
}

// Cách 3: mảng từ 64 bit. Bit s bật khi có tổng s; chỉ giữ các tổng ≤ half.
func byBitset(stones []int) int {
	total := sumOf(stones)
	half := total / 2
	bits := make([]uint64, half/64+1)
	bits[0] = 1
	for _, x := range stones {
		q, r := x/64, uint(x%64)
		// Duyệt từ khối cao xuống để mỗi khối nguồn vẫn là giá trị trước khi thêm x.
		for i := len(bits) - 1; i >= q; i-- {
			v := bits[i-q] << r
			if r > 0 && i-q-1 >= 0 {
				v |= bits[i-q-1] >> (64 - r)
			}
			bits[i] |= v
		}
	}
	best := half
	for bits[best/64]>>(best%64)&1 == 0 {
		best--
	}
	return total - 2*best
}
```

```java
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
static int best;

static int bySigns(int[] stones) {
    best = Integer.MAX_VALUE;
    go(stones, 1, stones[0]);
    return best;
}

static void go(int[] stones, int i, int sum) {
    if (i == stones.length) {
        best = Math.min(best, Math.abs(sum));
        return;
    }
    go(stones, i + 1, sum + stones[i]);
    go(stones, i + 1, sum - stones[i]);
}

// Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
static int byKnapsack(int[] stones) {
    int total = Arrays.stream(stones).sum();
    int half = total / 2;
    boolean[] can = new boolean[half + 1];
    can[0] = true;
    for (int x : stones) {
        for (int s = half; s >= x; s--) { // đi từ lớn xuống: mỗi viên chỉ dùng một lần
            if (can[s - x]) can[s] = true;
        }
    }
    int b = half;
    while (!can[b]) b--;
    return total - 2 * b;
}

// Cách 3: mảng long 64 bit. Bit s bật khi có tổng s; chỉ giữ các tổng ≤ half.
static int byBitset(int[] stones) {
    int total = Arrays.stream(stones).sum();
    int half = total / 2;
    long[] bits = new long[half / 64 + 1];
    bits[0] = 1L;
    for (int x : stones) {
        int q = x / 64, r = x % 64;
        // Duyệt từ khối cao xuống để mỗi khối nguồn vẫn là giá trị trước khi thêm x.
        for (int i = bits.length - 1; i >= q; i--) {
            long v = bits[i - q] << r;
            // r = 0 thì bỏ qua: Java lấy số bước dịch mod 64, nên >>> 64 bằng >>> 0.
            if (r > 0 && i - q - 1 >= 0) v |= bits[i - q - 1] >>> (64 - r);
            bits[i] |= v;
        }
    }
    int b = half;
    while (((bits[b / 64] >>> (b % 64)) & 1L) == 0) b--;
    return total - 2 * b;
}
```

```javascript
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
function bySigns(stones) {
  let best = Infinity
  const go = (i, sum) => {
    if (i === stones.length) {
      best = Math.min(best, Math.abs(sum))
      return
    }
    go(i + 1, sum + stones[i])
    go(i + 1, sum - stones[i])
  }
  go(1, stones[0])
  return best
}

// Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
function byKnapsack(stones) {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  const can = new Uint8Array(half + 1)
  can[0] = 1
  for (const x of stones) {
    for (let s = half; s >= x; s--) {
      if (can[s - x]) can[s] = 1 // đi từ lớn xuống: mỗi viên chỉ dùng một lần
    }
  }
  let best = half
  while (!can[best]) best--
  return total - 2 * best
}

// Cách 3: BigInt làm dãy bit. Toán tử << trên Number chỉ giữ 32 bit.
function byBitset(stones) {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  let bits = 1n
  for (const x of stones) bits |= bits << BigInt(x)
  const low = bits & ((1n << BigInt(half + 1)) - 1n) // chỉ giữ các tổng ≤ half
  const best = low.toString(2).length - 1 // vị trí bit cao nhất
  return total - 2 * best
}
```

```php
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
function bySigns(array $stones): int
{
    $best = PHP_INT_MAX;
    $go = function (int $i, int $sum) use (&$go, &$best, $stones): void {
        if ($i === count($stones)) {
            $best = min($best, abs($sum));
            return;
        }
        $go($i + 1, $sum + $stones[$i]);
        $go($i + 1, $sum - $stones[$i]);
    };
    $go(1, $stones[0]);
    return $best;
}

// Cách 2: ba lô 0/1. $can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
function byKnapsack(array $stones): int
{
    $total = array_sum($stones);
    $half = intdiv($total, 2);
    $can = array_fill(0, $half + 1, false);
    $can[0] = true;
    foreach ($stones as $x) {
        for ($s = $half; $s >= $x; $s--) { // đi từ lớn xuống: mỗi viên chỉ dùng một lần
            if ($can[$s - $x]) $can[$s] = true;
        }
    }
    $best = $half;
    while (!$can[$best]) $best--;
    return $total - 2 * $best;
}

// Cách 3: mảng khối 32 bit trong int 64 bit của PHP, nên dịch trái không đụng bit dấu.
function byBitset(array $stones): int
{
    $total = array_sum($stones);
    $half = intdiv($total, 2);
    $bits = array_fill(0, intdiv($half, 32) + 1, 0);
    $bits[0] = 1;
    $mask = 0xFFFFFFFF;
    foreach ($stones as $x) {
        $q = intdiv($x, 32);
        $r = $x % 32;
        // Duyệt từ khối cao xuống để mỗi khối nguồn vẫn là giá trị trước khi thêm x.
        for ($i = count($bits) - 1; $i >= $q; $i--) {
            $v = ($bits[$i - $q] << $r) & $mask;
            if ($r > 0 && $i - $q - 1 >= 0) $v |= $bits[$i - $q - 1] >> (32 - $r);
            $bits[$i] |= $v;
        }
    }
    $best = $half;
    while ((($bits[intdiv($best, 32)] >> ($best % 32)) & 1) === 0) $best--;
    return $total - 2 * $best;
}
```

```rust
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
fn by_signs(stones: &[i32]) -> i32 {
    fn go(stones: &[i32], i: usize, sum: i32, best: &mut i32) {
        if i == stones.len() {
            *best = (*best).min(sum.abs());
            return;
        }
        go(stones, i + 1, sum + stones[i], best);
        go(stones, i + 1, sum - stones[i], best);
    }
    let mut best = i32::MAX;
    go(stones, 1, stones[0], &mut best);
    best
}

// Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
fn by_knapsack(stones: &[i32]) -> i32 {
    let total: i32 = stones.iter().sum();
    let half = (total / 2) as usize;
    let mut can = vec![false; half + 1];
    can[0] = true;
    for &x in stones {
        let x = x as usize;
        // đi từ lớn xuống: mỗi viên chỉ dùng một lần
        for s in (x..=half).rev() {
            if can[s - x] {
                can[s] = true;
            }
        }
    }
    let best = (0..=half).rev().find(|&s| can[s]).unwrap();
    total - 2 * best as i32
}

// Cách 3: Vec<u64>. Bit s bật khi có tổng s; chỉ giữ các tổng ≤ half.
fn by_bitset(stones: &[i32]) -> i32 {
    let total: i32 = stones.iter().sum();
    let half = (total / 2) as usize;
    let mut bits = vec![0u64; half / 64 + 1];
    bits[0] = 1;
    for &x in stones {
        let (q, r) = (x as usize / 64, x as u32 % 64);
        // Duyệt từ khối cao xuống để mỗi khối nguồn vẫn là giá trị trước khi thêm x.
        for i in (q..bits.len()).rev() {
            let mut v = bits[i - q] << r;
            // r = 0 thì bỏ qua: dịch u64 đúng 64 bước làm bản debug panic.
            if r > 0 && i > q {
                v |= bits[i - q - 1] >> (64 - r);
            }
            bits[i] |= v;
        }
    }
    let best = (0..=half).rev().find(|&s| bits[s / 64] >> (s % 64) & 1 == 1).unwrap();
    total - 2 * best as i32
}
```

```text
10/10 ca đúng
```

Cả bảy file in cùng một dòng. Bản Rust cũng qua khi biên dịch không có `-O`, tức là có kiểm tra tràn số và tràn phép dịch.

## Hiểu lầm và bẫy hay gặp

- **Mô phỏng tham lam như bài 1046.** Đập hai viên nặng nhất là một thứ tự cụ thể, không phải thứ tự tốt nhất. `[3, 3, 2, 2, 2]` cho 2 theo cách đó, đáp án đúng là 0.
- **Trả về best thay vì S − 2·best.** best là sức của đội nhẹ. Viên cuối là hiệu hai đội: (S − best) − best.
- **Duyệt s từ nhỏ lên.** Khi đó `can[s − x]` có thể vừa được bật bởi chính viên x, nên một viên bị dùng nhiều lần. Đó là [[concepts/unbounded-knapsack|ba lô không giới hạn]], sai ở bài này. Với `[1, 7]`, viên 1 bật lần lượt `can[1]`, `can[2]`, `can[3]`, `can[4]`, và bảng trả về 0 thay vì 6.
- **Bảng tới cả S rồi tìm s gần S/2.** Vẫn đúng nhưng gấp đôi bộ nhớ. Nhóm nhẹ hơn luôn ≤ ⌊S/2⌋, nên chặn ở đó là đủ.
- **TypeScript, JavaScript: dịch bit trên Number.** `<<` ép về số nguyên 32 bit có dấu: `1 << 31` ra −2147483648 và `1 << 32` ra 1. Cần `BigInt`, và trộn `1n << 3` với Number ném `TypeError`, nên phải viết `BigInt(x)`.
- **Java: dịch đúng 64 bước.** Java chỉ lấy 6 bit thấp của số bước dịch với `long`, nên `x >>> 64` bằng `x`, không phải 0. Khi x chia hết cho 64, phần tràn từ khối dưới phải bỏ qua bằng điều kiện `r > 0`. Dùng `>>>` chứ không `>>`, vì `>>` kéo bit dấu xuống.
- **Rust: dịch đúng 64 bước.** `u64 >> 64` làm bản debug panic ("attempt to shift right with overflow"). Bản `-O` không kiểm tra nhưng kết quả không đáng tin. Cùng điều kiện `r > 0`.
- **PHP: bit dấu.** Int của PHP là 64 bit có dấu: `1 << 63` ra số âm và `>>` kéo bit dấu xuống. Bản PHP dùng khối 32 bit và che bằng `0xFFFFFFFF`, nên mọi khối luôn không âm.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao viên cuối không thể nhỏ hơn chênh lệch tốt nhất giữa hai nhóm?
> Mỗi viên đang có là tổng có dấu của một nhóm viên ban đầu, và phép đập giữ tính chất đó. Viên cuối vì vậy là |tổng có dấu| của mọi viên, tức là chênh lệch của một cách chia. Nó không thể nhỏ hơn chênh lệch nhỏ nhất.

> [!question]- Với `[6, 6, 5]` đáp án là bao nhiêu, và bảng `can` dừng ở đâu?
> S = 17, ⌊S/2⌋ = 8. Thêm 6 được {0, 6}; thêm 6 nữa vẫn {0, 6} vì 12 > 8; thêm 5 được {0, 5, 6}. best = 6, đáp án 17 − 12 = 5: đập 6 với 6 hết, còn viên 5.

> [!question]- Bài này khác Target Sum ở điểm nào, dù cùng một phép quy đổi?
> Target Sum cố định đích và **đếm** số dãy dấu đạt đích, nên bảng giữ số cách. Bài này không có đích cố định mà tìm tổng con **gần ⌊S/2⌋ nhất**, nên bảng chỉ cần đúng/sai, và gói được vào dãy bit.

> [!question]- Khi tự dịch mảng từ 64 bit, vì sao duyệt khối từ chỉ số cao xuống?
> Khối đích i đọc khối nguồn i − q và i − q − 1, đều có chỉ số ≤ i. Duyệt từ cao xuống thì các khối nguồn chưa bị ghi trong lượt này, nên vẫn là tập tổng trước khi thêm x. Duyệt từ thấp lên sẽ dùng viên x hai lần, giống lỗi duyệt s từ nhỏ lên của bảng ba lô.

## Tham khảo

- [Last Stone Weight II (LeetCode 1049)](https://leetcode.com/problems/last-stone-weight-ii/)
- [Partition problem (Wikipedia)](https://en.wikipedia.org/wiki/Partition_problem)
- [Subset sum problem (Wikipedia)](https://en.wikipedia.org/wiki/Subset_sum_problem)
- Bài cùng họ: [[problems/partition-equal-subset-sum|Partition Equal Subset Sum]], [[problems/target-sum|Target Sum]], [[problems/last-stone-weight|Last Stone Weight]].
