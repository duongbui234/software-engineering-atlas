---
title: "Find the Town Judge"
description: "Tìm người được mọi người khác tin mà không tin ai: đếm bậc vào và bậc ra trên đồ thị có hướng, hoặc gộp thành một điểm duy nhất."
date: 2026-12-05
tags: [algorithms, neetcode, graph]
type: problem
level: beginner
draft: false
lc: 997
sources:
  - https://leetcode.com/problems/find-the-town-judge/
  - https://en.wikipedia.org/wiki/Degree_(graph_theory)
---

> [!tldr] Đọc nhanh
> - Mỗi cặp `[a, b]` là một mũi tên "a tin b". Thẩm phán là người **không tin ai** và **được cả n − 1 người còn lại tin**. Có đúng một người như vậy thì trả số của người đó, không có thì trả −1.
> - Trên đồ thị có hướng, đó là đỉnh có [[concepts/out-degree|bậc ra]] 0 và [[concepts/in-degree|bậc vào]] n − 1. Đếm hai mảng bậc trong một lượt duyệt: O(n + T).
> - Gộp thành một mảng điểm = bậc vào − bậc ra. Bậc vào không vượt n − 1 và bậc ra không âm, nên điểm bằng n − 1 xảy ra **chỉ khi** bậc vào là n − 1 và bậc ra là 0.
> - Thử từng người rồi quét cả danh sách tin cũng đúng, nhưng tốn O(n·T): 218 ms so với 0,4 ms trên thị trấn 1 000 người.

> [!info] Bối cảnh
> Bài LeetCode 997 (Easy) thuộc [[posts/2026-11-26-neetcode-topological-sort|ga GRPH-03: Sắp xếp topo]] trên **tuyến NeetCode: Đồ thị**. Ga này dạy đếm [[concepts/in-degree|bậc vào]] để chạy Kahn. Ở đây không cần xếp hàng gì cả: chỉ đếm bậc vào và bậc ra một lần là đủ trả lời. Bạn chỉ cần biết mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Đồ thị có hướng**: mỗi cạnh là một mũi tên. Ở đây mỗi người là một đỉnh và `[a, b]` là mũi tên a → b.
> - [[concepts/in-degree|Bậc vào]] của một đỉnh là số mũi tên đi vào nó: số người tin người đó.
> - [[concepts/out-degree|Bậc ra]] là số mũi tên đi ra: số người mà người đó tin.
> - n là số người, T là số cặp tin (`trust.length`).

## Hình dung trước: bỏ phiếu tín nhiệm trong làng

Mỗi người dân bỏ phiếu cho những người họ tin, một phiếu cho mỗi người. Thẩm phán thật là người nhận phiếu của tất cả những người còn lại và chính họ thì không bỏ phiếu cho ai. Người kiểm phiếu chỉ cần ghi cho mỗi người hai con số: nhận bao nhiêu phiếu, phát đi bao nhiêu phiếu.

| Đời thường | Khái niệm |
|---|---|
| Một người dân | một đỉnh, số từ 1 tới n |
| Phiếu "tôi tin anh" | cạnh có hướng a → b |
| Số phiếu nhận được | [[concepts/in-degree\|bậc vào]] |
| Số phiếu đã phát | [[concepts/out-degree\|bậc ra]] |
| Thẩm phán | đỉnh có bậc vào n − 1 và bậc ra 0 |
| Một con số "nhận trừ phát" | mảng điểm `score` |

## Vấn đề: ai là thẩm phán

Thị trấn có n người, `1 ≤ n ≤ 1000`, đánh số 1 tới n. Danh sách `trust` có từ 0 tới 10⁴ cặp `[a, b]` khác nhau, với `a ≠ b`, nghĩa là a tin b. Thẩm phán, nếu có, không tin ai và được mọi người khác tin. Trả số của thẩm phán, hoặc −1 nếu không có ai thỏa cả hai điều kiện.

Ví dụ của mình: n = 4 với `[1, 3]`, `[2, 3]`, `[4, 3]` thì đáp án là 3. Thêm `[3, 2]` thì 3 đã tin người khác, đáp án thành −1. Đề gốc ở [LeetCode 997](https://leetcode.com/problems/find-the-town-judge/).

## Cơ chế

### Cùng lắm một thẩm phán

Với n ≥ 2, giả sử có hai thẩm phán A và B. B được mọi người khác tin, trong đó có A, nên A tin B. Nhưng thẩm phán không tin ai: mâu thuẫn. Vì vậy đáp án là duy nhất, và vòng tìm có thể dừng ở người đầu tiên thỏa điều kiện. Với n = 1, người duy nhất không tin ai và "mọi người khác" là tập rỗng, nên người đó là thẩm phán.

### Cách 1: thử từng người

Với mỗi p từ 1 tới n, quét cả `trust`: có cặp nào bắt đầu bằng p không, và bao nhiêu cặp kết thúc bằng p. Đúng nhưng tốn O(n·T) thời gian, O(1) bộ nhớ phụ. Với n = 1 000 và T = 10⁴, đó là tới 10⁷ bước.

### Cách 2: đếm hai bậc trong một lượt

```mermaid
flowchart TB
  A["duyệt mỗi cặp a → b<br/>một lần"]
  B["bậc ra của a + 1<br/>bậc vào của b + 1"]
  C["tìm p có bậc ra 0<br/>và bậc vào n − 1"]
  D["trả p, hoặc −1<br/>nếu không có"]
  A --> B --> C --> D
```

Một lượt qua `trust` (O(T)) rồi một lượt qua n người (O(n)): tổng O(n + T) thời gian, O(n) bộ nhớ phụ cho hai mảng.

### Cách 3: một mảng điểm

Mỗi cặp `a → b` trừ 1 điểm của a và cộng 1 điểm của b, nên `score[p] = bậc vào − bậc ra`. Vì sao chỉ cần kiểm `score[p] = n − 1`?

- Bậc vào của p tối đa là n − 1, vì các cặp khác nhau và không ai tự tin mình.
- Bậc ra không âm.

Nên `bậc vào − bậc ra = n − 1` buộc bậc vào là n − 1 và bậc ra là 0. Bằng chứng này dựa vào điều kiện "các cặp khác nhau" của đề. Nếu một cặp xuất hiện hai lần, bậc vào có thể vượt n − 1 và cả cách 2 lẫn cách 3 đều đếm sai.

### Đo trên thị trấn 1 000 người

Bản TypeScript dựng thị trấn 1 000 người, thẩm phán là người 777, đủ 10⁴ cặp tin, rồi đo mỗi cách 5 lần và lấy trung vị (Node 24 trên máy của mình):

| Cách | Thời gian |
|---|---|
| Thử từng người | 217,72 ms |
| Hai mảng bậc | 0,35 ms |
| Một mảng điểm | 0,45 ms |

Cách thử từng người dừng ở người 777, nên đã quét `trust` 777 lần, khoảng 7,8 triệu lượt đọc cặp. Hai cách đếm chỉ đọc mỗi cặp một lần. Chênh lệch giữa 0,35 ms và 0,45 ms nằm trong sai số đo.

## Ví dụ chạy được

[TypeScript](../code/neetcode-find-the-town-judge/solution.ts) · [Python](../code/neetcode-find-the-town-judge/solution.py) · [Go](../code/neetcode-find-the-town-judge/solution.go) · [Java](../code/neetcode-find-the-town-judge/solution.java) · [JavaScript](../code/neetcode-find-the-town-judge/solution.js) · [PHP](../code/neetcode-find-the-town-judge/solution.php) · [Rust](../code/neetcode-find-the-town-judge/solution.rs)

Mỗi file chạy cả ba cách trên chín ca: một người không ai tin ai, hai người không tin nhau, một thẩm phán rõ ràng, thẩm phán tin người khác, thiếu một phiếu, mọi người đều tin nhau, bậc vào đủ n − 1 nhưng bậc ra khác 0, thị trấn 1 000 người, và 300 thị trấn ngẫu nhiên (nửa số có cài sẵn thẩm phán) mà ba cách phải ra cùng đáp án.

```ts
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
function findJudgeBrute(n: number, trust: number[][]): number {
  for (let p = 1; p <= n; p++) {
    let trustsSomeone = false
    let trustedBy = 0
    for (const [a, b] of trust) {
      if (a === p) trustsSomeone = true
      if (b === p) trustedBy++
    }
    if (!trustsSomeone && trustedBy === n - 1) return p
  }
  return -1
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
function findJudgeDegrees(n: number, trust: number[][]): number {
  const inDeg = new Array<number>(n + 1).fill(0)
  const outDeg = new Array<number>(n + 1).fill(0)
  for (const [a, b] of trust) {
    outDeg[a]++
    inDeg[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (outDeg[p] === 0 && inDeg[p] === n - 1) return p
  }
  return -1
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
function findJudge(n: number, trust: number[][]): number {
  const score = new Array<number>(n + 1).fill(0)
  for (const [a, b] of trust) {
    score[a]--
    score[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (score[p] === n - 1) return p
  }
  return -1
}
```

```python
# Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
def find_judge_brute(n, trust):
    for p in range(1, n + 1):
        trusts_someone = any(a == p for a, _ in trust)
        trusted_by = sum(1 for _, b in trust if b == p)
        if not trusts_someone and trusted_by == n - 1:
            return p
    return -1


# Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
def find_judge_degrees(n, trust):
    in_deg = [0] * (n + 1)
    out_deg = [0] * (n + 1)
    for a, b in trust:
        out_deg[a] += 1
        in_deg[b] += 1
    for p in range(1, n + 1):
        if out_deg[p] == 0 and in_deg[p] == n - 1:
            return p
    return -1


# Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
def find_judge(n, trust):
    score = [0] * (n + 1)
    for a, b in trust:
        score[a] -= 1
        score[b] += 1
    for p in range(1, n + 1):
        if score[p] == n - 1:
            return p
    return -1
```

```go
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
func findJudgeBrute(n int, trust [][]int) int {
	for p := 1; p <= n; p++ {
		trustsSomeone, trustedBy := false, 0
		for _, t := range trust {
			if t[0] == p {
				trustsSomeone = true
			}
			if t[1] == p {
				trustedBy++
			}
		}
		if !trustsSomeone && trustedBy == n-1 {
			return p
		}
	}
	return -1
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
func findJudgeDegrees(n int, trust [][]int) int {
	inDeg := make([]int, n+1)
	outDeg := make([]int, n+1)
	for _, t := range trust {
		outDeg[t[0]]++
		inDeg[t[1]]++
	}
	for p := 1; p <= n; p++ {
		if outDeg[p] == 0 && inDeg[p] == n-1 {
			return p
		}
	}
	return -1
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
func findJudge(n int, trust [][]int) int {
	score := make([]int, n+1)
	for _, t := range trust {
		score[t[0]]--
		score[t[1]]++
	}
	for p := 1; p <= n; p++ {
		if score[p] == n-1 {
			return p
		}
	}
	return -1
}
```

```java
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
static int findJudgeBrute(int n, int[][] trust) {
    for (int p = 1; p <= n; p++) {
        boolean trustsSomeone = false;
        int trustedBy = 0;
        for (int[] t : trust) {
            if (t[0] == p) trustsSomeone = true;
            if (t[1] == p) trustedBy++;
        }
        if (!trustsSomeone && trustedBy == n - 1) return p;
    }
    return -1;
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
static int findJudgeDegrees(int n, int[][] trust) {
    int[] inDeg = new int[n + 1];
    int[] outDeg = new int[n + 1];
    for (int[] t : trust) {
        outDeg[t[0]]++;
        inDeg[t[1]]++;
    }
    for (int p = 1; p <= n; p++) {
        if (outDeg[p] == 0 && inDeg[p] == n - 1) return p;
    }
    return -1;
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
static int findJudge(int n, int[][] trust) {
    int[] score = new int[n + 1];
    for (int[] t : trust) {
        score[t[0]]--;
        score[t[1]]++;
    }
    for (int p = 1; p <= n; p++) {
        if (score[p] == n - 1) return p;
    }
    return -1;
}
```

```js
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
function findJudgeBrute(n, trust) {
  for (let p = 1; p <= n; p++) {
    let trustsSomeone = false
    let trustedBy = 0
    for (const [a, b] of trust) {
      if (a === p) trustsSomeone = true
      if (b === p) trustedBy++
    }
    if (!trustsSomeone && trustedBy === n - 1) return p
  }
  return -1
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
function findJudgeDegrees(n, trust) {
  const inDeg = new Array(n + 1).fill(0)
  const outDeg = new Array(n + 1).fill(0)
  for (const [a, b] of trust) {
    outDeg[a]++
    inDeg[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (outDeg[p] === 0 && inDeg[p] === n - 1) return p
  }
  return -1
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
function findJudge(n, trust) {
  const score = new Array(n + 1).fill(0)
  for (const [a, b] of trust) {
    score[a]--
    score[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (score[p] === n - 1) return p
  }
  return -1
}
```

```php
<?php
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
function findJudgeBrute(int $n, array $trust): int
{
    for ($p = 1; $p <= $n; $p++) {
        $trustsSomeone = false;
        $trustedBy = 0;
        foreach ($trust as [$a, $b]) {
            if ($a === $p) $trustsSomeone = true;
            if ($b === $p) $trustedBy++;
        }
        if (!$trustsSomeone && $trustedBy === $n - 1) return $p;
    }
    return -1;
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
function findJudgeDegrees(int $n, array $trust): int
{
    $inDeg = array_fill(0, $n + 1, 0);
    $outDeg = array_fill(0, $n + 1, 0);
    foreach ($trust as [$a, $b]) {
        $outDeg[$a]++;
        $inDeg[$b]++;
    }
    for ($p = 1; $p <= $n; $p++) {
        if ($outDeg[$p] === 0 && $inDeg[$p] === $n - 1) return $p;
    }
    return -1;
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
function findJudge(int $n, array $trust): int
{
    $score = array_fill(0, $n + 1, 0);
    foreach ($trust as [$a, $b]) {
        $score[$a]--;
        $score[$b]++;
    }
    for ($p = 1; $p <= $n; $p++) {
        if ($score[$p] === $n - 1) return $p;
    }
    return -1;
}
```

```rust
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
fn find_judge_brute(n: i32, trust: &[Vec<i32>]) -> i32 {
    for p in 1..=n {
        let trusts_someone = trust.iter().any(|t| t[0] == p);
        let trusted_by = trust.iter().filter(|t| t[1] == p).count() as i32;
        if !trusts_someone && trusted_by == n - 1 {
            return p;
        }
    }
    -1
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
fn find_judge_degrees(n: i32, trust: &[Vec<i32>]) -> i32 {
    let mut in_deg = vec![0; n as usize + 1];
    let mut out_deg = vec![0; n as usize + 1];
    for t in trust {
        out_deg[t[0] as usize] += 1;
        in_deg[t[1] as usize] += 1;
    }
    (1..=n)
        .find(|&p| out_deg[p as usize] == 0 && in_deg[p as usize] == n - 1)
        .unwrap_or(-1)
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
fn find_judge(n: i32, trust: &[Vec<i32>]) -> i32 {
    let mut score = vec![0i32; n as usize + 1];
    for t in trust {
        score[t[0] as usize] -= 1;
        score[t[1] as usize] += 1;
    }
    (1..=n).find(|&p| score[p as usize] == n - 1).unwrap_or(-1)
}
```

Bản TypeScript in thêm phần đo:

```text
9/9 ca đúng
findJudgeBrute: 217.72 ms (trung vị 5 lần)
findJudgeDegrees: 0.35 ms (trung vị 5 lần)
findJudge: 0.45 ms (trung vị 5 lần)
```

## Hiểu lầm và bẫy hay gặp

- **Chỉ kiểm bậc vào.** Người được n − 1 người tin vẫn có thể đang tin ai đó. Ca `[[1, 5], [2, 5], [3, 5], [4, 5], [5, 1]]` có người 5 được bốn người tin nhưng tin người 1, nên đáp án là −1.
- **Quên n = 1.** Không có cặp tin nào, và người duy nhất là thẩm phán. Vòng "tìm người có bậc vào n − 1 = 0 và bậc ra 0" tự xử lý đúng; nhánh đặc biệt "không có cặp tin thì trả −1" là sai.
- **Mảng cỡ n thay vì n + 1.** Người được đánh số từ 1. Mảng cỡ n làm người n tràn chỉ số: Python báo `IndexError`, Java, Go và Rust dừng chương trình, còn JavaScript lặng lẽ tạo ô mới với `undefined`, rồi `undefined + 1` thành `NaN`.
- **Mảng điểm khi có cặp trùng.** Điều kiện `score = n − 1` chỉ đúng vì đề bảo đảm các cặp khác nhau. Với dữ liệu tự sinh có thể trùng, hãy loại trùng trước, như hàm sinh thị trấn lớn trong các file mẫu.
- **PHP `===` giữa số và chuỗi.** Nếu `trust` đọc từ JSON hay từ dòng lệnh mà ra chuỗi, `$a === $p` luôn `false` vì khác kiểu. Bản PHP nhận mảng số nguyên nên so chặt là an toàn.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao không thể có hai thẩm phán khi n ≥ 2?
> Thẩm phán B được mọi người khác tin, kể cả thẩm phán A. Vậy A tin B, trái với điều kiện thẩm phán không tin ai.

> [!question]- Vì sao điểm `bậc vào − bậc ra = n − 1` đủ để kết luận?
> Bậc vào tối đa n − 1 và bậc ra tối thiểu 0. Hiệu đạt n − 1 chỉ khi cả hai đạt cận, tức bậc vào n − 1 và bậc ra 0.

> [!question]- Bài này liên quan gì tới thuật toán Kahn của ga?
> Cả hai bắt đầu bằng việc đếm bậc của mỗi đỉnh trong một lượt qua danh sách cạnh. Kahn dùng bậc vào để quyết định đỉnh nào được lấy ra; ở đây bậc vào và bậc ra trả lời thẳng câu hỏi, không cần hàng đợi.

## Tham khảo

- [Find the Town Judge (LeetCode 997)](https://leetcode.com/problems/find-the-town-judge/)
- [Degree (graph theory), Wikipedia](https://en.wikipedia.org/wiki/Degree_%28graph_theory%29)
