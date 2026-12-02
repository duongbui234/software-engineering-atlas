---
title: "Jump Game VII"
date: 2026-12-02
description: "Kiểm tra đường tới ô cuối bằng cửa sổ đếm các điểm xuất phát đã tới được."
tags: [algorithms, neetcode, sliding-window]
draft: false
type: problem
level: intermediate
lc: 1871
sources:
  - https://leetcode.com/problems/jump-game-vii/
---

> [!tldr] Đọc nhanh
> - Ô i mở và tới được khi có ít nhất một ô đã tới được trong đoạn `[i-maxJump,i-minJump]`.
> - Sang ô kế, chỉ một chỉ số vào cửa sổ và một chỉ số rời cửa sổ. Giữ một bộ đếm để trả lời nhanh.
> - Có thể duyệt BFS với mốc phải để mỗi vị trí đích chỉ được kiểm tra một lần.

> [!info] Bối cảnh
> Bài LeetCode 1871 thuộc [[posts/2026-11-23-neetcode-sliding-window|ga ARR-05 về cửa sổ trượt]] trên **tuyến NeetCode Mảng và chuỗi**. Mình tưởng tượng đường đi có cả gạch lành và gạch vỡ, còn mỗi bước phải nằm trong một khoảng độ dài. Bạn chỉ cần biết chỉ số, mảng đúng sai và cách hàng đợi lấy phần tử theo thứ tự thêm vào.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tới được** nghĩa là có một chuỗi bước hợp lệ từ vị trí 0.
> - [[concepts/breadth-first-search|Breadth-first Search]] duyệt các vị trí có thể tới bằng hàng đợi.
> - [[concepts/sliding-window|Sliding Window]] ở đây bao gồm các điểm xuất phát đủ gần để nhảy tới ô đang xét.

## Hình dung trước: nhảy qua gạch vỡ

Đường `"0010010"` cho phép nhảy 2 hoặc 3 ô. Gạch 2 vỡ nên từ 0 mình nhảy tới 3. Từ 3, ô 5 vỡ còn ô 6 mở, nên tới được đích.

| Đời thường | Khái niệm |
|---|---|
| Chỉ xét các viên cách đích từ 2 đến 3 ô | [[concepts/sliding-window\|Cửa sổ điểm xuất phát]] |
| Tìm từng viên đã có người đứng | Quét trạng thái cũ |
| Hỏi số người đang đứng trong khoảng | Bộ đếm cửa sổ |
| Từ mỗi điểm đã đứng, kiểm viên đích chưa xét | BFS với mốc đã quét |

```mermaid
flowchart TB
  A["Đứng tại ô 0"] --> B["Ô 2 vỡ<br/>Nhảy tới ô 3"]
  B --> C["Ô 5 vỡ<br/>Nhảy tới ô 6"]
  C --> D["Đã tới ô cuối"]
```

## Vấn đề: tới ô cuối mà không bước lên gạch vỡ

Chuỗi nhị phân dài từ 2 đến 100.000 và ô 0 luôn là `'0'`. Từ ô i, chọn đích j còn trong chuỗi, nằm cách i từ `minJump` đến `maxJump` và có ký tự `'0'`. Đề bảo đảm `1 ≤ minJump ≤ maxJump < n`. Trả về có tới được ô cuối hay không. Chuỗi `"0011110"` với bước dài 2–3 cho `false` dù ô cuối mở, vì cả hai đích đầu đều bị chặn. [Đề gốc](https://leetcode.com/problems/jump-game-vii/)

## Cơ chế

### Quét các điểm xuất phát

Đặt `reachable[0]=true`. Với mỗi ô mở i, quét chỉ số cũ từ `max(0,i-maxJump)` tới `i-minJump`. Hễ gặp một ô tới được thì đánh dấu i và dừng tìm cho ô đó. Các chỉ số đọc luôn nhỏ hơn i, do bước ngắn nhất ít nhất là 1. Thời gian xấu nhất O(nw) với `w=maxJump-minJump+1` và bộ nhớ O(n).

### BFS chỉ quét phần mới ở bên phải

Đưa 0 vào hàng đợi. Từ mỗi i lấy ra, xét đoạn đích `[i+minJump,min(n-1,i+maxJump)]`. Dùng mốc `scanned` làm đầu phải lớn nhất từng xét, nên bắt đầu tại `max(i+minJump,scanned+1)`. Thêm các ô mở theo thứ tự tăng dần rồi cập nhật mốc phải. Chỉ số trong hàng đợi luôn tăng vì mỗi ô mới được thêm ở bên phải mốc cũ. Mọi khoảng trống bị bỏ qua nằm dưới đầu trái của đoạn hiện tại, mà đầu trái của các đoạn sau chỉ tăng. Vì vậy bỏ qua chúng không làm mất đường hợp lệ. Mỗi ô được quét nhiều nhất một lần, O(n) thời gian và O(n) bộ nhớ.

### Duy trì số điểm xuất phát tới được

Trước khi tính i, thêm trạng thái tại `i-minJump` nếu chỉ số hợp lệ và rút trạng thái tại `i-maxJump-1` nếu hợp lệ. Sau hai cập nhật, `count` bằng số điểm tới được trong đoạn có thể nhảy tới i. Gán `reachable[i]` bằng điều kiện ô mở và `count>0`. Vẫn cập nhật bộ đếm khi ô i bị chặn, vì cửa sổ phải dịch theo vị trí. Ta xử lý mỗi chỉ số với O(1) cập nhật và giữ mảng trạng thái O(n).

Mình đếm thao tác trên 2.000 ô, với 0 ở đầu, tiếp theo 500 ô chặn, rồi 1.499 ô mở. Cả ba đều trả `false` khi bước dài 1–500. Bản quét thử 749.500 điểm xuất phát. BFS chỉ nhìn 500 đích từ ô 0. Bản cửa sổ xử lý đủ 1.999 vị trí sau ô 0. Hai cách tuyến tính có thể làm lượng việc khác nhau tùy hình dạng đoạn mở.

## Ví dụ chạy được

Mỗi file chạy ba cách trên chín ca, gồm nhảy đúng biên, đích đóng, khoảng giữa không qua được và trường hợp `minJump=maxJump`. [TypeScript](../code/neetcode-jump-game-vii/solution.ts) · [Python](../code/neetcode-jump-game-vii/solution.py) · [Go](../code/neetcode-jump-game-vii/solution.go) · [Java](../code/neetcode-jump-game-vii/solution.java) · [JavaScript](../code/neetcode-jump-game-vii/solution.js) · [PHP](../code/neetcode-jump-game-vii/solution.php) · [Rust](../code/neetcode-jump-game-vii/solution.rs).

```ts
import assert from "node:assert/strict"

function scan(s: string, low: number, high: number): boolean {
  const reachable = Array<boolean>(s.length).fill(false)
  reachable[0] = true
  for (let i = 1; i < s.length; i++) {
    if (s[i] === "1") continue
    for (let j = Math.max(0, i - high); j <= i - low; j++) {
      if (reachable[j]) {
        reachable[i] = true
        break
      }
    }
  }
  return reachable[s.length - 1]
}

function frontier(s: string, low: number, high: number): boolean {
  const queue = [0]
  let scanned = 0
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head]
    if (i === s.length - 1) return true
    const end = Math.min(s.length - 1, i + high)
    for (let j = Math.max(i + low, scanned + 1); j <= end; j++) {
      if (s[j] === "0") queue.push(j)
    }
    scanned = end
  }
  return false
}

function window(s: string, low: number, high: number): boolean {
  const reachable = Array<boolean>(s.length).fill(false)
  reachable[0] = true
  let count = 0
  for (let i = 1; i < s.length; i++) {
    const enter = i - low
    const leave = i - high - 1
    if (enter >= 0 && reachable[enter]) count++
    if (leave >= 0 && reachable[leave]) count--
    reachable[i] = s[i] === "0" && count > 0
  }
  return reachable[s.length - 1]
}

const cases: [string, number, number, boolean][] = [
  ["0010010", 2, 3, true],
  ["0011110", 2, 3, false],
  ["00", 1, 1, true],
  ["01", 1, 1, false],
  ["000100", 2, 2, false],
  ["00100", 1, 2, true],
  ["0101000", 2, 3, true],
  ["0000001", 1, 5, false],
  ["0000000", 4, 4, false],
]
for (const [s, low, high, expected] of cases) {
  for (const solve of [scan, frontier, window]) assert.equal(solve(s, low, high), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
def scan(s, low, high):
    reachable = [True] + [False] * (len(s) - 1)
    for i in range(1, len(s)):
        if s[i] == "0":
            reachable[i] = any(reachable[j] for j in range(max(0, i - high), i - low + 1))
    return reachable[-1]


def frontier(s, low, high):
    queue = [0]
    head = scanned = 0
    while head < len(queue):
        i = queue[head]
        head += 1
        if i == len(s) - 1:
            return True
        end = min(len(s) - 1, i + high)
        for j in range(max(i + low, scanned + 1), end + 1):
            if s[j] == "0":
                queue.append(j)
        scanned = end
    return False


def window(s, low, high):
    reachable = [True] + [False] * (len(s) - 1)
    count = 0
    for i in range(1, len(s)):
        enter = i - low
        leave = i - high - 1
        if enter >= 0 and reachable[enter]:
            count += 1
        if leave >= 0 and reachable[leave]:
            count -= 1
        reachable[i] = s[i] == "0" and count > 0
    return reachable[-1]


cases = [
    ('0010010', 2, 3, True),
    ('0011110', 2, 3, False),
    ('00', 1, 1, True),
    ('01', 1, 1, False),
    ('000100', 2, 2, False),
    ('00100', 1, 2, True),
    ('0101000', 2, 3, True),
    ('0000001', 1, 5, False),
    ('0000000', 4, 4, False),
]
for s, low, high, expected in cases:
    for solve in (scan, frontier, window):
        assert solve(s, low, high) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func scan(s string, low, high int) bool {
	reachable := make([]bool, len(s))
	reachable[0] = true
	for i := 1; i < len(s); i++ {
		if s[i] == '1' {
			continue
		}
		for j := max(0, i-high); j <= i-low; j++ {
			if reachable[j] {
				reachable[i] = true
				break
			}
		}
	}
	return reachable[len(s)-1]
}

func frontier(s string, low, high int) bool {
	queue := []int{0}
	scanned := 0
	for head := 0; head < len(queue); head++ {
		i := queue[head]
		if i == len(s)-1 {
			return true
		}
		end := min(len(s)-1, i+high)
		for j := max(i+low, scanned+1); j <= end; j++ {
			if s[j] == '0' {
				queue = append(queue, j)
			}
		}
		scanned = end
	}
	return false
}

func window(s string, low, high int) bool {
	reachable := make([]bool, len(s))
	reachable[0] = true
	count := 0
	for i := 1; i < len(s); i++ {
		enter, leave := i-low, i-high-1
		if enter >= 0 && reachable[enter] {
			count++
		}
		if leave >= 0 && reachable[leave] {
			count--
		}
		reachable[i] = s[i] == '0' && count > 0
	}
	return reachable[len(s)-1]
}

func main() {
	cases := []struct {
		s         string
		low, high int
		expected  bool
	}{
		{"0010010", 2, 3, true},
		{"0011110", 2, 3, false},
		{"00", 1, 1, true},
		{"01", 1, 1, false},
		{"000100", 2, 2, false},
		{"00100", 1, 2, true},
		{"0101000", 2, 3, true},
		{"0000001", 1, 5, false},
		{"0000000", 4, 4, false},
	}
	for i, c := range cases {
		for _, solve := range []func(string, int, int) bool{scan, frontier, window} {
			if got := solve(c.s, c.low, c.high); got != c.expected {
				panic(fmt.Sprintf("ca %d: got %v, want %v", i+1, got, c.expected))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Main {
    static boolean scan(String s, int low, int high) {
        boolean[] reachable = new boolean[s.length()];
        reachable[0] = true;
        for (int i = 1; i < s.length(); i++) {
            if (s.charAt(i) == '1') continue;
            for (int j = Math.max(0, i - high); j <= i - low; j++) {
                if (reachable[j]) {
                    reachable[i] = true;
                    break;
                }
            }
        }
        return reachable[s.length() - 1];
    }

    static boolean frontier(String s, int low, int high) {
        int[] queue = new int[s.length()];
        int size = 1, scanned = 0;
        for (int head = 0; head < size; head++) {
            int i = queue[head];
            if (i == s.length() - 1) return true;
            int end = Math.min(s.length() - 1, i + high);
            for (int j = Math.max(i + low, scanned + 1); j <= end; j++) {
                if (s.charAt(j) == '0') queue[size++] = j;
            }
            scanned = end;
        }
        return false;
    }

    static boolean window(String s, int low, int high) {
        boolean[] reachable = new boolean[s.length()];
        reachable[0] = true;
        int count = 0;
        for (int i = 1; i < s.length(); i++) {
            int enter = i - low, leave = i - high - 1;
            if (enter >= 0 && reachable[enter]) count++;
            if (leave >= 0 && reachable[leave]) count--;
            reachable[i] = s.charAt(i) == '0' && count > 0;
        }
        return reachable[s.length() - 1];
    }

    record Case(String s, int low, int high, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("0010010", 2, 3, true),
            new Case("0011110", 2, 3, false),
            new Case("00", 1, 1, true),
            new Case("01", 1, 1, false),
            new Case("000100", 2, 2, false),
            new Case("00100", 1, 2, true),
            new Case("0101000", 2, 3, true),
            new Case("0000001", 1, 5, false),
            new Case("0000000", 4, 4, false),
        };
        for (var c : cases) {
            if (scan(c.s(), c.low(), c.high()) != c.expected() || frontier(c.s(), c.low(), c.high()) != c.expected() || window(c.s(), c.low(), c.high()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function scan(s, low, high) {
  const reachable = Array(s.length).fill(false)
  reachable[0] = true
  for (let i = 1; i < s.length; i++) {
    if (s[i] === "1") continue
    for (let j = Math.max(0, i - high); j <= i - low; j++) {
      if (reachable[j]) {
        reachable[i] = true
        break
      }
    }
  }
  return reachable[s.length - 1]
}

function frontier(s, low, high) {
  const queue = [0]
  let scanned = 0
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head]
    if (i === s.length - 1) return true
    const end = Math.min(s.length - 1, i + high)
    for (let j = Math.max(i + low, scanned + 1); j <= end; j++) {
      if (s[j] === "0") queue.push(j)
    }
    scanned = end
  }
  return false
}

function window(s, low, high) {
  const reachable = Array(s.length).fill(false)
  reachable[0] = true
  let count = 0
  for (let i = 1; i < s.length; i++) {
    const enter = i - low
    const leave = i - high - 1
    if (enter >= 0 && reachable[enter]) count++
    if (leave >= 0 && reachable[leave]) count--
    reachable[i] = s[i] === "0" && count > 0
  }
  return reachable[s.length - 1]
}

const cases = [
  ["0010010", 2, 3, true],
  ["0011110", 2, 3, false],
  ["00", 1, 1, true],
  ["01", 1, 1, false],
  ["000100", 2, 2, false],
  ["00100", 1, 2, true],
  ["0101000", 2, 3, true],
  ["0000001", 1, 5, false],
  ["0000000", 4, 4, false],
]
for (const [s, low, high, expected] of cases) {
  for (const solve of [scan, frontier, window]) assert.equal(solve(s, low, high), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function scan(string $s, int $low, int $high): bool {
    $n = strlen($s);
    $reachable = array_fill(0, $n, false);
    $reachable[0] = true;
    for ($i = 1; $i < $n; $i++) {
        if ($s[$i] === '1') continue;
        for ($j = max(0, $i - $high); $j <= $i - $low; $j++) {
            if ($reachable[$j]) {
                $reachable[$i] = true;
                break;
            }
        }
    }
    return $reachable[$n - 1];
}

function frontier(string $s, int $low, int $high): bool {
    $last = strlen($s) - 1;
    $queue = [0];
    $scanned = 0;
    for ($head = 0; $head < count($queue); $head++) {
        $i = $queue[$head];
        if ($i === $last) return true;
        $end = min($last, $i + $high);
        for ($j = max($i + $low, $scanned + 1); $j <= $end; $j++) {
            if ($s[$j] === '0') $queue[] = $j;
        }
        $scanned = $end;
    }
    return false;
}

function window(string $s, int $low, int $high): bool {
    $n = strlen($s);
    $reachable = array_fill(0, $n, false);
    $reachable[0] = true;
    $count = 0;
    for ($i = 1; $i < $n; $i++) {
        $enter = $i - $low;
        $leave = $i - $high - 1;
        if ($enter >= 0 && $reachable[$enter]) $count++;
        if ($leave >= 0 && $reachable[$leave]) $count--;
        $reachable[$i] = $s[$i] === '0' && $count > 0;
    }
    return $reachable[$n - 1];
}

$cases = [
    ["0010010", 2, 3, true],
    ["0011110", 2, 3, false],
    ["00", 1, 1, true],
    ["01", 1, 1, false],
    ["000100", 2, 2, false],
    ["00100", 1, 2, true],
    ["0101000", 2, 3, true],
    ["0000001", 1, 5, false],
    ["0000000", 4, 4, false],
];
foreach ($cases as [$s, $low, $high, $expected]) {
    foreach (['scan', 'frontier', 'window'] as $solve) {
        if ($solve($s, $low, $high) !== $expected) throw new RuntimeException('unexpected result');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn scan(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut reachable = vec![false; s.len()];
    reachable[0] = true;
    for i in low..s.len() {
        if s[i] == b'0' {
            reachable[i] = reachable[i.saturating_sub(high)..=i - low].contains(&true);
        }
    }
    reachable[s.len() - 1]
}

fn frontier(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut queue = vec![0];
    let (mut head, mut scanned) = (0, 0);
    while head < queue.len() {
        let i = queue[head];
        head += 1;
        if i == s.len() - 1 {
            return true;
        }
        let end = (s.len() - 1).min(i + high);
        for j in (i + low).max(scanned + 1)..=end {
            if s[j] == b'0' {
                queue.push(j);
            }
        }
        scanned = end;
    }
    false
}

fn window(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut reachable = vec![false; s.len()];
    reachable[0] = true;
    let mut count = 0;
    for i in 1..s.len() {
        if i >= low && reachable[i - low] {
            count += 1;
        }
        if i > high && reachable[i - high - 1] {
            count -= 1;
        }
        reachable[i] = s[i] == b'0' && count > 0;
    }
    reachable[s.len() - 1]
}

fn main() {
    let cases: &[(&str, usize, usize, bool)] = &[
        ("0010010", 2, 3, true),
        ("0011110", 2, 3, false),
        ("00", 1, 1, true),
        ("01", 1, 1, false),
        ("000100", 2, 2, false),
        ("00100", 1, 2, true),
        ("0101000", 2, 3, true),
        ("0000001", 1, 5, false),
        ("0000000", 4, 4, false),
    ];
    let solvers: [fn(&str, usize, usize) -> bool; 3] = [scan, frontier, window];
    for &(s, low, high, expected) in cases {
        for solve in solvers {
            assert_eq!(solve(s, low, high), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
9/9 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Dùng `i-maxJump` cho ô rời sẽ bỏ nhầm đầu trái vẫn hợp lệ. Ô rời là `i-maxJump-1`.
- Bỏ luôn bước cập nhật ở ô `'1'` sẽ làm lệch bộ đếm cho ô sau.
- Trong Rust, kiểm `i >= low` và `i > high` trước khi trừ để tránh chỉ số không dấu bị tràn dưới.
- Bản BFS JavaScript, Python và PHP dùng chỉ số đầu hàng thay cho việc xóa phần tử đầu mảng ở mỗi lượt.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao ô i bị chặn vẫn phải cập nhật cửa sổ?
> Cửa sổ mô tả các điểm xuất phát cho từng vị trí theo chỉ số. Một ô bị chặn chỉ có trạng thái false, còn hai đầu cửa sổ vẫn dời.

> [!question]- Khi hai giới hạn bước bằng nhau, cửa sổ có bao nhiêu điểm xuất phát hợp lệ?
> Có tối đa một điểm. Nếu chỉ số đó còn nằm bên trái chuỗi thì cửa sổ rỗng.

## Tham khảo

- [LeetCode 1871: Jump Game VII](https://leetcode.com/problems/jump-game-vii/)
