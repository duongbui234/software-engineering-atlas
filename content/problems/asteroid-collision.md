---
title: "Asteroid Collision"
description: "Dùng ngăn xếp giữ các viên sống sót và xử lý cả chuỗi va chạm ở đỉnh."
date: 2026-12-02
tags: [algorithms, neetcode, stack]
type: problem
level: intermediate
draft: false
lc: 735
sources:
  - https://leetcode.com/problems/asteroid-collision/
---

> [!tldr] Đọc nhanh
> - Chỉ cặp bên trái dương, bên phải âm mới đang tiến lại gần nhau.
> - Dùng ngăn xếp giữ dãy sống sót của đoạn đã đọc. Viên mới có thể làm nổ nhiều viên ở đỉnh.
> - Mỗi viên vào và ra ngăn xếp tối đa một lần, nên toàn bộ lượt xử lý tốn O(n).

> [!info] Bối cảnh
> Bài LeetCode 735 thuộc [[posts/2026-11-23-neetcode-stack|ga ARR-06: Ngăn xếp]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình dùng mô hình các toa chạy trên một ray. Bạn chỉ cần biết thứ tự phần tử và dấu của số nguyên.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tiền tố** là đoạn liên tiếp từ đầu mảng tới biên đã đọc.
> - [[concepts/stack|Stack]] giữ phần tử còn sống gần biên nhất ở đỉnh.
> - **Phân tích khấu hao** đếm tổng công việc qua nhiều lượt. Một lượt có thể xóa nhiều phần tử, với tổng số lượt xóa bị chặn bởi số phần tử từng được thêm.

## Hình dung trước: các toa trên cùng một ray

Cho `[-8, 2, 3, -5]`. Toa `-5` đến từ bên phải, phá toa `3` rồi phá tiếp `2`. Toa `-8` và toa `-5` cùng chạy sang trái, nên tiếp tục theo thứ tự đó.

| Đời thường | Khái niệm |
|---|---|
| Ray chỉ có hai toa kề nhau đấu trực tiếp | Chỉ cần xét viên mới và đỉnh |
| Một toa thắng chạy tiếp về phía toa kế | Vòng lặp xóa nhiều đỉnh |
| Hàng toa đã ổn định sau mỗi lượt | [[concepts/stack\|Stack]] của các viên sống sót |

```mermaid
flowchart TB
  A["Đỉnh là 3<br/>Viên mới là -5"] --> B["Bỏ 3"]
  B --> C["Bỏ 2"]
  C --> D["Đỉnh -8 cùng hướng<br/>Giữ -5"]
```

## Vấn đề: giữ đúng các viên sống sót

Có từ 2 đến 10.000 số nguyên khác 0 trong đoạn từ −1.000 đến 1.000. Dấu chỉ hướng, trị tuyệt đối chỉ kích thước. Các viên di chuyển cùng tốc độ. Khi gặp nhau, viên nhỏ hơn vỡ, và hai viên bằng kích thước vỡ cùng lúc. Trả dãy còn lại theo thứ tự ban đầu. Chẳng hạn, `[4,7,-7,-2]` còn `[4]`. [Đề gốc](https://leetcode.com/problems/asteroid-collision/)

## Cơ chế

### Quét lại danh sách sau mỗi va chạm

Tìm cặp kề nhau có dạng dương rồi âm. Xóa viên thua hoặc xóa cả hai nếu hòa, sau đó quét lại từ đầu. Hai cặp kề có thể va chạm cùng lúc luôn là hai cặp rời, nên có thể xử lý một cặp trước mà vẫn giữ kết quả cuối. Mỗi lần xóa ít nhất một viên, nên có tối đa O(n) lần quét. Một lượt tìm cặp và dồn mảng sau khi xóa tốn tới O(n). Tổng là O(n²) thời gian và O(n) bộ nhớ phụ cho bản sao.

### Giữ tiền tố ổn định trong ngăn xếp

Trước khi đọc viên mới, ngăn xếp chứa kết quả ổn định của tiền tố đã đọc. Viên mới chỉ có thể gặp đỉnh nếu nó âm và đỉnh dương. Nếu đỉnh nhỏ hơn, xóa đỉnh và kiểm tra viên kế. Nếu hai viên bằng nhau, xóa đỉnh rồi bỏ viên mới. Nếu đỉnh lớn hơn, bỏ viên mới. Trường hợp đỉnh trống hoặc hai viên không tiến lại gần nhau thì thêm viên mới.

Các thao tác chỉ thay đổi ở biên phải, nên sau lượt xử lý, ngăn xếp lại ổn định. Một viên chỉ được thêm một lần và bị xóa tối đa một lần. Tổng là O(n) thời gian và O(n) bộ nhớ phụ, dù một lượt có thể xóa liên tiếp nhiều đỉnh.

Mình đếm thao tác trên dãy 1.000 viên `-1`, tiếp theo là 1.000 viên `1`, cuối cùng là `-2`. Cách quét lại kiểm tra 1.501.500 cặp kề. Cách ngăn xếp đọc 2.001 đầu vào và xóa 1.000 đỉnh. Hai số đo đếm hai loại thao tác khác nhau để cho thấy công việc lặp lại.

## Ví dụ chạy được

Bảy bản kiểm cả hai cách qua chín ca, gồm va chạm bằng nhau, nhiều va chạm liên tiếp, một viên sống sót ở trái và các viên đi cùng hướng.

[TypeScript](../code/neetcode-asteroid-collision/solution.ts) · [Python](../code/neetcode-asteroid-collision/solution.py) · [Go](../code/neetcode-asteroid-collision/solution.go) · [Java](../code/neetcode-asteroid-collision/solution.java) · [JavaScript](../code/neetcode-asteroid-collision/solution.js) · [PHP](../code/neetcode-asteroid-collision/solution.php) · [Rust](../code/neetcode-asteroid-collision/solution.rs)

```ts
import { deepStrictEqual } from "node:assert";

function collideByRescan(asteroids: number[]): number[] {
  const alive = [...asteroids];
  for (;;) {
    let i = 0;
    while (i + 1 < alive.length && !(alive[i] > 0 && alive[i + 1] < 0)) i++;
    if (i + 1 >= alive.length) return alive;
    const left = alive[i];
    const right = -alive[i + 1];
    if (left === right) alive.splice(i, 2);
    else alive.splice(left < right ? i : i + 1, 1);
  }
}

function asteroidCollision(asteroids: number[]): number[] {
  const alive: number[] = [];
  for (const asteroid of asteroids) {
    while (asteroid < 0 && alive.length && alive.at(-1)! > 0 && alive.at(-1)! < -asteroid) {
      alive.pop();
    }
    const top = alive.at(-1) ?? 0;
    if (asteroid > 0 || top <= 0) alive.push(asteroid);
    else if (top === -asteroid) alive.pop();
  }
  return alive;
}

const cases : [number[], number[]][] = [
  [[4, 7, -7, -2], [4]],
  [[-8, 2, 3, -5], [-8, -5]],
  [[6, -4, 3], [6, 3]],
  [[-6, 5], [-6, 5]],
  [[90, 3, 5, -9], [90]],
  [[2, 4, -9], [-9]],
  [[12, -12], []],
  [[-4, -2], [-4, -2]],
  [[1, 2, 3], [1, 2, 3]],
];
for (const [input, expected] of cases) {
  deepStrictEqual(asteroidCollision(input), expected);
  deepStrictEqual(collideByRescan(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```py
def collide_by_rescan(asteroids):
    alive = list(asteroids)
    while True:
        for i in range(len(alive) - 1):
            if alive[i] > 0 > alive[i + 1]:
                left, right = alive[i], -alive[i + 1]
                if left == right:
                    del alive[i:i + 2]
                else:
                    del alive[i if left < right else i + 1]
                break
        else:
            return alive


def asteroid_collision(asteroids):
    alive = []
    for asteroid in asteroids:
        while asteroid < 0 and alive and 0 < alive[-1] < -asteroid:
            alive.pop()
        top = alive[-1] if alive else 0
        if asteroid > 0 or top <= 0:
            alive.append(asteroid)
        elif top == -asteroid:
            alive.pop()
    return alive


cases = [
    ([4, 7, -7, -2], [4]),
    ([-8, 2, 3, -5], [-8, -5]),
    ([6, -4, 3], [6, 3]),
    ([-6, 5], [-6, 5]),
    ([90, 3, 5, -9], [90]),
    ([2, 4, -9], [-9]),
    ([12, -12], []),
    ([-4, -2], [-4, -2]),
    ([1, 2, 3], [1, 2, 3]),
]
for given, expected in cases:
    assert asteroid_collision(given) == expected, given
    assert collide_by_rescan(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import (
	"fmt"
	"slices"
)

func collideByRescan(asteroids []int) []int {
	alive := slices.Clone(asteroids)
	for {
		i := 0
		for i+1 < len(alive) && !(alive[i] > 0 && alive[i+1] < 0) {
			i++
		}
		if i+1 >= len(alive) {
			return alive
		}
		left, right := alive[i], -alive[i+1]
		if left == right {
			alive = slices.Delete(alive, i, i+2)
		} else if left < right {
			alive = slices.Delete(alive, i, i+1)
		} else {
			alive = slices.Delete(alive, i+1, i+2)
		}
	}
}

func asteroidCollision(asteroids []int) []int {
	alive := make([]int, 0, len(asteroids))
	for _, asteroid := range asteroids {
		for asteroid < 0 && len(alive) > 0 && alive[len(alive)-1] > 0 && alive[len(alive)-1] < -asteroid {
			alive = alive[:len(alive)-1]
		}
		top := 0
		if len(alive) > 0 {
			top = alive[len(alive)-1]
		}
		if asteroid > 0 || top <= 0 {
			alive = append(alive, asteroid)
		} else if top == -asteroid {
			alive = alive[:len(alive)-1]
		}
	}
	return alive
}

func main() {
	cases := []struct {
		input    []int
		expected []int
	}{
		{[]int{4, 7, -7, -2}, []int{4}},
		{[]int{-8, 2, 3, -5}, []int{-8, -5}},
		{[]int{6, -4, 3}, []int{6, 3}},
		{[]int{-6, 5}, []int{-6, 5}},
		{[]int{90, 3, 5, -9}, []int{90}},
		{[]int{2, 4, -9}, []int{-9}},
		{[]int{12, -12}, []int{}},
		{[]int{-4, -2}, []int{-4, -2}},
		{[]int{1, 2, 3}, []int{1, 2, 3}},
	}
	for _, c := range cases {
		if !slices.Equal(asteroidCollision(c.input), c.expected) || !slices.Equal(collideByRescan(c.input), c.expected) {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    static int[] collideByRescan(int[] asteroids) {
        List<Integer> alive = new ArrayList<>();
        for (int asteroid : asteroids) alive.add(asteroid);
        while (true) {
            int i = 0;
            while (i + 1 < alive.size() && !(alive.get(i) > 0 && alive.get(i + 1) < 0)) i++;
            if (i + 1 >= alive.size()) return alive.stream().mapToInt(Integer::intValue).toArray();
            int left = alive.get(i), right = -alive.get(i + 1);
            if (left == right) {
                alive.remove(i + 1);
                alive.remove(i);
            } else {
                alive.remove(left < right ? i : i + 1);
            }
        }
    }

    static int[] asteroidCollision(int[] asteroids) {
        int[] alive = new int[asteroids.length];
        int size = 0;
        for (int asteroid : asteroids) {
            while (asteroid < 0 && size > 0 && 0 < alive[size - 1] && alive[size - 1] < -asteroid) size--;
            int top = size == 0 ? 0 : alive[size - 1];
            if (asteroid > 0 || top <= 0) alive[size++] = asteroid;
            else if (top == -asteroid) size--;
        }
        return Arrays.copyOf(alive, size);
    }

    record Case(int[] input, int[] expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{4, 7, -7, -2}, new int[]{4}),
            new Case(new int[]{-8, 2, 3, -5}, new int[]{-8, -5}),
            new Case(new int[]{6, -4, 3}, new int[]{6, 3}),
            new Case(new int[]{-6, 5}, new int[]{-6, 5}),
            new Case(new int[]{90, 3, 5, -9}, new int[]{90}),
            new Case(new int[]{2, 4, -9}, new int[]{-9}),
            new Case(new int[]{12, -12}, new int[]{}),
            new Case(new int[]{-4, -2}, new int[]{-4, -2}),
            new Case(new int[]{1, 2, 3}, new int[]{1, 2, 3}),
        };
        for (Case c : cases) {
            if (!Arrays.equals(asteroidCollision(c.input()), c.expected()) || !Arrays.equals(collideByRescan(c.input()), c.expected())) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
import { deepStrictEqual } from "node:assert";

function collideByRescan(asteroids) {
  const alive = [...asteroids];
  for (;;) {
    let i = 0;
    while (i + 1 < alive.length && !(alive[i] > 0 && alive[i + 1] < 0)) i++;
    if (i + 1 >= alive.length) return alive;
    const left = alive[i];
    const right = -alive[i + 1];
    if (left === right) alive.splice(i, 2);
    else alive.splice(left < right ? i : i + 1, 1);
  }
}

function asteroidCollision(asteroids) {
  const alive = [];
  for (const asteroid of asteroids) {
    while (asteroid < 0 && alive.length && alive.at(-1) > 0 && alive.at(-1) < -asteroid) {
      alive.pop();
    }
    const top = alive.at(-1) ?? 0;
    if (asteroid > 0 || top <= 0) alive.push(asteroid);
    else if (top === -asteroid) alive.pop();
  }
  return alive;
}

const cases = [
  [[4, 7, -7, -2], [4]],
  [[-8, 2, 3, -5], [-8, -5]],
  [[6, -4, 3], [6, 3]],
  [[-6, 5], [-6, 5]],
  [[90, 3, 5, -9], [90]],
  [[2, 4, -9], [-9]],
  [[12, -12], []],
  [[-4, -2], [-4, -2]],
  [[1, 2, 3], [1, 2, 3]],
];
for (const [input, expected] of cases) {
  deepStrictEqual(asteroidCollision(input), expected);
  deepStrictEqual(collideByRescan(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

function collideByRescan(array $asteroids): array {
    $alive = $asteroids;
    while (true) {
        $i = 0;
        while ($i + 1 < count($alive) && !($alive[$i] > 0 && $alive[$i + 1] < 0)) $i++;
        if ($i + 1 >= count($alive)) return $alive;
        $left = $alive[$i];
        $right = -$alive[$i + 1];
        if ($left === $right) array_splice($alive, $i, 2);
        else array_splice($alive, $left < $right ? $i : $i + 1, 1);
    }
}

function asteroidCollision(array $asteroids): array {
    $alive = [];
    foreach ($asteroids as $asteroid) {
        while ($asteroid < 0 && $alive && end($alive) > 0 && end($alive) < -$asteroid) {
            array_pop($alive);
        }
        $top = $alive ? end($alive) : 0;
        if ($asteroid > 0 || $top <= 0) $alive[] = $asteroid;
        elseif ($top === -$asteroid) array_pop($alive);
    }
    return $alive;
}

$cases = [
    [[4, 7, -7, -2], [4]],
    [[-8, 2, 3, -5], [-8, -5]],
    [[6, -4, 3], [6, 3]],
    [[-6, 5], [-6, 5]],
    [[90, 3, 5, -9], [90]],
    [[2, 4, -9], [-9]],
    [[12, -12], []],
    [[-4, -2], [-4, -2]],
    [[1, 2, 3], [1, 2, 3]],
];
foreach ($cases as [$input, $expected]) {
    if (asteroidCollision($input) !== $expected || collideByRescan($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rs
fn collide_by_rescan(asteroids: &[i32]) -> Vec<i32> {
    let mut alive = asteroids.to_vec();
    while let Some(i) = alive.windows(2).position(|p| p[0] > 0 && p[1] < 0) {
        let left = alive[i];
        let right = -alive[i + 1];
        if left == right {
            alive.drain(i..i + 2);
        } else {
            alive.remove(if left < right { i } else { i + 1 });
        }
    }
    alive
}

fn asteroid_collision(asteroids: &[i32]) -> Vec<i32> {
    let mut alive = Vec::with_capacity(asteroids.len());
    for &asteroid in asteroids {
        while asteroid < 0 && matches!(alive.last(), Some(&top) if 0 < top && top < -asteroid) {
            alive.pop();
        }
        let top = alive.last().copied().unwrap_or(0);
        if asteroid > 0 || top <= 0 {
            alive.push(asteroid);
        } else if top == -asteroid {
            alive.pop();
        }
    }
    alive
}

fn main() {
    let cases: &[(&[i32], &[i32])] = &[
        (&[4, 7, -7, -2], &[4]),
        (&[-8, 2, 3, -5], &[-8, -5]),
        (&[6, -4, 3], &[6, 3]),
        (&[-6, 5], &[-6, 5]),
        (&[90, 3, 5, -9], &[90]),
        (&[2, 4, -9], &[-9]),
        (&[12, -12], &[]),
        (&[-4, -2], &[-4, -2]),
        (&[1, 2, 3], &[1, 2, 3]),
    ];
    for &(input, expected) in cases {
        assert_eq!(asteroid_collision(input), expected);
        assert_eq!(collide_by_rescan(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
9/9 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Cặp `[-6,5]` đi xa nhau. So kích thước chỉ sau khi xác nhận hai hướng tiến lại gần.
- Sau khi xóa một đỉnh nhỏ hơn, giữ viên mới để kiểm tra đỉnh tiếp theo.
- Mã dùng `0` làm giá trị thay cho đỉnh rỗng vì đề loại `0` khỏi đầu vào. Trong Go, so sánh hai slice theo phần tử bằng `slices.Equal`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao `[2,4,-9]` chỉ còn `[-9]`?
> `-9` phá `4` trước, rồi gặp và phá `2`.

> [!question]- Nếu hòa, còn cần kiểm tra viên mới với đỉnh kế không?
> Cả hai viên đã vỡ, nên chuyển tới phần tử tiếp theo.

## Tham khảo

- [LeetCode 735: Asteroid Collision](https://leetcode.com/problems/asteroid-collision/)
