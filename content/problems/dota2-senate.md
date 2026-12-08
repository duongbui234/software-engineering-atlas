---
title: "Dota2 Senate"
description: "Hai phe thay nhau tước quyền bỏ phiếu của nhau theo vòng; nước tham lam là cấm đối thủ sắp tới lượt sớm nhất, và hai hàng đợi chỉ số mô phỏng trận đấu trong O(n)."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, string]
type: problem
lc: 649
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/dota2-senate/
  - https://docs.python.org/3/library/collections.html#collections.deque
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html
  - https://www.php.net/manual/en/class.splqueue.php
  - https://doc.rust-lang.org/std/collections/struct.VecDeque.html
---

> [!tldr] Đọc nhanh
> - Các nghị sĩ thuộc hai phe R và D lần lượt hành động theo thứ tự trong chuỗi, hết vòng thì quay lại đầu. Tới lượt, mỗi người còn quyền tước quyền của một người khác. Phe nào chỉ còn người của mình thì thắng.
> - Nước tham lam: cấm **đối thủ sắp tới lượt sớm nhất** tính từ chỗ mình, theo vòng. Người đó là mối đe dọa gần nhất. Cấm ai muộn hơn chỉ để cho người kia kịp ra tay trước.
> - Hai hàng đợi chỉ số, mỗi phe một hàng. So hai đầu hàng: chỉ số nhỏ hơn có lượt sớm hơn, nên cấm người kia rồi xếp lại cuối hàng của mình với chỉ số `+ n`, nghĩa là lượt ở vòng sau.
> - Mỗi lần so loại đúng một người, nên có tối đa n − 1 lần so: O(n). Mô phỏng bằng quét vòng mất O(n²): 89 ms ở n = 10⁴, so với 0,4 ms.
> - Số đông không quyết định. `RRDDD` có hai R và ba D, nhưng R thắng vì R ra tay trước.

> [!info] Bối cảnh
> Đây là bài LeetCode 649, thuộc [[posts/2026-11-28-neetcode-greedy-grouping|ga MISC-04: Tham lam theo nhóm]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Ở các bài khác của ga, có một phần tử bị ép vào đúng một nhóm. Ở đây mỗi nghị sĩ bị ép chọn đúng một người để cấm: đối thủ đe dọa gần nhất. Bạn chỉ cần biết chuỗi, vòng lặp và hàng đợi.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/greedy-choice|Lựa chọn tham lam]] là chọn ngay ở bước hiện tại rồi không xét lại, kèm lý lẽ rằng lựa chọn đó không làm mất đáp án.
> - [[concepts/next-opponent-ban|Next Opponent Ban]] (cấm đối thủ kế tiếp) là luật của bài này: trong một trò chơi theo lượt, loại đối thủ sắp được hành động sớm nhất.
> - [[concepts/queue|Hàng đợi]] là danh sách vào trước ra trước: thêm ở cuối, lấy ở đầu.
> - **Vòng** là một lượt đi qua cả chuỗi từ trái sang phải. Người bị cấm thì bị bỏ qua ở mọi vòng sau.
> - **Chỉ số + n** là cách ghi "lượt của người này ở vòng sau": nó lớn hơn mọi chỉ số của vòng đang chạy.

## Hình dung trước: thu thẻ biểu quyết quanh bàn tròn

Hội đồng chung cư họp quanh một bàn tròn, chia làm hai phe tranh nhau một nghị quyết. Mỗi người cầm một thẻ biểu quyết. Chủ tọa gọi từng người theo vòng. Tới lượt, người còn thẻ được thu thẻ của một người khác. Người mất thẻ ngồi im tới hết buổi. Khi tới lượt ai đó mà cả bàn chỉ còn người phe mình cầm thẻ, người đó tuyên bố phe mình thắng.

Người khôn sẽ thu thẻ của ai? Của người phe kia **sắp được gọi tới sớm nhất**. Người đó, nếu còn thẻ, sẽ thu thẻ của phe mình trước mọi người phe kia khác.

| Đời thường | Khái niệm |
|---|---|
| Thứ tự chủ tọa gọi quanh bàn | Chỉ số trong chuỗi `senate` |
| Một người phe R hoặc D | Ký tự `'R'` hoặc `'D'` |
| Thu thẻ biểu quyết | Tước quyền (cấm) |
| Người phe kia sắp được gọi sớm nhất | [[concepts/next-opponent-ban\|Next Opponent Ban]] |
| Sổ gọi tên của từng phe | Hai [[concepts/queue\|hàng đợi]] chỉ số |
| Ghi tên lại cuối sổ cho vòng sau | Đẩy `i + n` vào cuối hàng |
| Cả bàn chỉ còn phe mình cầm thẻ | Một hàng đợi rỗng, phe kia thắng |

```mermaid
flowchart TB
  A["Gọi người có lượt<br/>sớm nhất trong hai phe"]
  B["Người đó thu thẻ<br/>của người phe kia<br/>có lượt sớm nhất"]
  C["Người đó ghi tên<br/>lại cho vòng sau"]
  D["Phe kia hết người<br/>cầm thẻ?"]
  E["Phe còn thẻ thắng"]
  A --> B --> C --> D
  D -- "chưa" --> A
  D -- "rồi" --> E
```

## Vấn đề: phe nào giữ được quyền tới cuối

Cho chuỗi `senate` dài n, 1 ≤ n ≤ 10⁴, mỗi ký tự là `'R'` (phe Radiant) hoặc `'D'` (phe Dire). Các nghị sĩ hành động theo thứ tự từ trái sang phải. Hết chuỗi thì bắt đầu vòng mới, bỏ qua người đã mất quyền. Tới lượt, một nghị sĩ còn quyền có thể:
- tước quyền một nghị sĩ khác, ở lượt này và mọi vòng sau;
- tuyên bố thắng, nếu mọi người còn quyền đều thuộc phe mình.

Ai cũng chơi tốt nhất cho phe mình. Trả về `"Radiant"` hoặc `"Dire"`, tên phe thắng. [Đề gốc LeetCode 649](https://leetcode.com/problems/dota2-senate/)

Mình từng nghĩ phe đông hơn sẽ thắng. Với `RRDDD`, phe D có ba người, nhưng hai người R đứng trước: R thứ nhất cấm D thứ nhất, R thứ hai cấm D thứ hai, chỉ còn một D. D đó cấm được một R, rồi R còn lại cấm nốt nó. R thắng. Thứ tự lượt quan trọng hơn số đông.

## Cơ chế

### Vì sao cấm đối thủ kế tiếp

Đặt x là người phe D sắp tới lượt sớm nhất tính từ người R đang hành động, theo vòng. Giả sử R cấm một người D khác là y. Khi đó x còn quyền và tới lượt **trước** y. Bất cứ điều gì y có thể làm cho phe D sau này, x cũng làm được, và làm sớm hơn. Vì vậy đổi y thành x không bao giờ làm phe R thiệt hơn. Cấm người phe mình hay bỏ lượt thì rõ ràng chỉ có hại. Đây là [[concepts/next-opponent-ban|Next Opponent Ban]], một [[concepts/greedy-choice|lựa chọn tham lam]] có lý lẽ đổi chỗ.

"Sớm nhất" tính từ chỗ người đang hành động, theo vòng, chứ không phải người đứng đầu chuỗi. Một người D đứng trước mình trong chuỗi đã hành động ở vòng này, nên tới vòng sau mới tới lượt. Nếu mọi người đều cấm đối thủ đứng đầu chuỗi, `RDDRDR` cho R thắng. Chơi đúng thì D thắng.

### Cách 1: mô phỏng quét vòng

Giữ mảng `alive` và số người còn quyền của mỗi phe. Đi vòng qua chuỗi. Tới người còn quyền:
- phe kia không còn ai thì người này thắng;
- ngược lại, quét tiếp theo vòng từ i + 1 tới người phe kia còn quyền đầu tiên và cấm người đó.

Mỗi lần cấm có thể phải quét gần hết chuỗi. Với `R…RD…D`, mỗi R phải đi qua các R còn lại mới gặp D. Có tối đa n − 1 lần cấm, mỗi lần O(n): tổng O(n²). Bộ nhớ O(n).

### Cách 2: hai hàng đợi chỉ số

Thứ tự lượt của mỗi phe là một hàng: người đứng đầu hàng R là người R tới lượt sớm nhất, tương tự với D. Vậy chỉ cần so hai đầu hàng:
1. Lấy `a` ở đầu hàng R và `b` ở đầu hàng D.
2. Nếu `a < b`, người R tới lượt trước và cấm đúng người D kế tiếp, tức `b`. Người R xếp lại cuối hàng với `a + n`.
3. Ngược lại, người D cấm `a` và xếp lại cuối hàng với `b + n`.
4. Hàng nào rỗng trước thì phe đó thua.

`a + n` lớn hơn mọi chỉ số còn trong vòng này, nên người vừa hành động đứng sau mọi người chưa tới lượt. Sơ đồ dưới chạy cho `RRDDD` với n = 5:

```mermaid
flowchart TB
  S["R: 0, 1<br/>D: 2, 3, 4"]
  A["0 < 2: R0 cấm D2<br/>R: 1, 5 · D: 3, 4"]
  B["1 < 3: R1 cấm D3<br/>R: 5, 6 · D: 4"]
  C["4 < 5: D4 cấm R0<br/>R: 6 · D: 9"]
  D["6 < 9: R1 cấm D4<br/>R: 11 · D: rỗng"]
  E["Hàng D rỗng<br/>trả Radiant"]
  S --> A --> B --> C --> D --> E
```

Mỗi lần so loại đúng một người, nên vòng lặp chạy tối đa n − 1 lần. Thời gian O(n), bộ nhớ O(n). Cách này không cần biết đang ở vòng thứ mấy: chỉ số đã mã hóa luôn thứ tự lượt.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Mô phỏng quét vòng | O(n²) | O(n) |
| Hai hàng đợi chỉ số | O(n) | O(n) |

### Đo: quét vòng so với hai hàng đợi

Đoạn đo trong `solution.ts` trên Node 24, với chuỗi `R…RD…D` (nửa R rồi nửa D):

| n | Quét vòng | Hai hàng đợi |
|---|---|---|
| 2.000 | 3,8 ms | 0,02 ms |
| 10.000 | 89,3 ms | 0,44 ms |

Từ 2.000 lên 10.000, n gấp 5, quét vòng chậm khoảng 23 lần, gần với 25 lần của O(n²).

## Ví dụ chạy được

[TypeScript](../code/neetcode-dota2-senate/solution.ts) · [Python](../code/neetcode-dota2-senate/solution.py) · [Go](../code/neetcode-dota2-senate/solution.go) · [Java](../code/neetcode-dota2-senate/solution.java) · [JavaScript](../code/neetcode-dota2-senate/solution.js) · [PHP](../code/neetcode-dota2-senate/solution.php) · [Rust](../code/neetcode-dota2-senate/solution.rs)

```ts
// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
function predictPartyVictoryBrute(senate: string): string {
    const n = senate.length
    const alive = new Array<boolean>(n).fill(true)
    let radiant = 0
    for (const ch of senate) if (ch === 'R') radiant++
    let dire = n - radiant
    for (let i = 0; ; i = (i + 1) % n) {
        if (!alive[i]) continue
        const mine = senate[i]
        if (mine === 'R' ? dire === 0 : radiant === 0) return mine === 'R' ? 'Radiant' : 'Dire'
        let j = (i + 1) % n
        while (!alive[j] || senate[j] === mine) j = (j + 1) % n
        alive[j] = false
        if (mine === 'R') dire--
        else radiant--
    }
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
function predictPartyVictory(senate: string): string {
    const n = senate.length
    const r: number[] = []
    const d: number[] = []
    for (let i = 0; i < n; i++) (senate[i] === 'R' ? r : d).push(i)
    let hr = 0, hd = 0 // con trỏ đầu hàng: tránh Array.shift tốn O(n)
    while (hr < r.length && hd < d.length) {
        const a = r[hr++], b = d[hd++]
        if (a < b) r.push(a + n)
        else d.push(b + n)
    }
    return hr < r.length ? 'Radiant' : 'Dire'
}
```

```python
# Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
# đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
def predict_party_victory_brute(senate: str) -> str:
    n = len(senate)
    alive = [True] * n
    radiant = senate.count("R")
    dire = n - radiant
    i = 0
    while True:
        if alive[i]:
            mine = senate[i]
            if (dire if mine == "R" else radiant) == 0:
                return "Radiant" if mine == "R" else "Dire"
            j = (i + 1) % n
            while not alive[j] or senate[j] == mine:
                j = (j + 1) % n
            alive[j] = False
            if mine == "R":
                dire -= 1
            else:
                radiant -= 1
        i = (i + 1) % n


# Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
# rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
def predict_party_victory(senate: str) -> str:
    n = len(senate)
    r = deque(i for i, ch in enumerate(senate) if ch == "R")
    d = deque(i for i, ch in enumerate(senate) if ch == "D")
    while r and d:
        a, b = r.popleft(), d.popleft()  # deque: lấy đầu O(1), list.pop(0) là O(n)
        if a < b:
            r.append(a + n)
        else:
            d.append(b + n)
    return "Radiant" if r else "Dire"
```

```go
import "strings"

// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
func predictPartyVictoryBrute(senate string) string {
	n := len(senate)
	alive := make([]bool, n)
	for i := range alive {
		alive[i] = true
	}
	radiant := strings.Count(senate, "R")
	dire := n - radiant
	for i := 0; ; i = (i + 1) % n {
		if !alive[i] {
			continue
		}
		mine := senate[i]
		if (mine == 'R' && dire == 0) || (mine == 'D' && radiant == 0) {
			if mine == 'R' {
				return "Radiant"
			}
			return "Dire"
		}
		j := (i + 1) % n
		for !alive[j] || senate[j] == mine {
			j = (j + 1) % n
		}
		alive[j] = false
		if mine == 'R' {
			dire--
		} else {
			radiant--
		}
	}
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
func predictPartyVictory(senate string) string {
	n := len(senate)
	var r, d []int
	for i := 0; i < n; i++ {
		if senate[i] == 'R' {
			r = append(r, i)
		} else {
			d = append(d, i)
		}
	}
	for len(r) > 0 && len(d) > 0 {
		a, b := r[0], d[0]
		r, d = r[1:], d[1:] // cắt đầu slice: O(1), append sẽ cấp mảng mới khi cần
		if a < b {
			r = append(r, a+n)
		} else {
			d = append(d, b+n)
		}
	}
	if len(r) > 0 {
		return "Radiant"
	}
	return "Dire"
}
```

```java
import java.util.ArrayDeque;

// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
static String predictPartyVictoryBrute(String senate) {
    int n = senate.length();
    boolean[] alive = new boolean[n];
    java.util.Arrays.fill(alive, true);
    int radiant = 0;
    for (char ch : senate.toCharArray()) if (ch == 'R') radiant++;
    int dire = n - radiant;
    for (int i = 0; ; i = (i + 1) % n) {
        if (!alive[i]) continue;
        char mine = senate.charAt(i);
        if (mine == 'R' ? dire == 0 : radiant == 0) return mine == 'R' ? "Radiant" : "Dire";
        int j = (i + 1) % n;
        while (!alive[j] || senate.charAt(j) == mine) j = (j + 1) % n;
        alive[j] = false;
        if (mine == 'R') dire--;
        else radiant--;
    }
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
static String predictPartyVictory(String senate) {
    int n = senate.length();
    ArrayDeque<Integer> r = new ArrayDeque<>(), d = new ArrayDeque<>();
    for (int i = 0; i < n; i++) (senate.charAt(i) == 'R' ? r : d).add(i);
    while (!r.isEmpty() && !d.isEmpty()) {
        int a = r.poll(), b = d.poll(); // gỡ hộp Integer về int trước khi so
        if (a < b) r.add(a + n);
        else d.add(b + n);
    }
    return r.isEmpty() ? "Dire" : "Radiant";
}
```

```js
// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
function predictPartyVictoryBrute(senate) {
    const n = senate.length
    const alive = new Array(n).fill(true)
    let radiant = 0
    for (const ch of senate) if (ch === 'R') radiant++
    let dire = n - radiant
    for (let i = 0; ; i = (i + 1) % n) {
        if (!alive[i]) continue
        const mine = senate[i]
        if (mine === 'R' ? dire === 0 : radiant === 0) return mine === 'R' ? 'Radiant' : 'Dire'
        let j = (i + 1) % n
        while (!alive[j] || senate[j] === mine) j = (j + 1) % n
        alive[j] = false
        if (mine === 'R') dire--
        else radiant--
    }
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
function predictPartyVictory(senate) {
    const n = senate.length
    const r = []
    const d = []
    for (let i = 0; i < n; i++) (senate[i] === 'R' ? r : d).push(i)
    let hr = 0, hd = 0 // con trỏ đầu hàng: tránh Array.shift tốn O(n)
    while (hr < r.length && hd < d.length) {
        const a = r[hr++], b = d[hd++]
        if (a < b) r.push(a + n)
        else d.push(b + n)
    }
    return hr < r.length ? 'Radiant' : 'Dire'
}
```

```php
<?php
// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
function predictPartyVictoryBrute(string $senate): string {
    $n = strlen($senate);
    $alive = array_fill(0, $n, true);
    $radiant = substr_count($senate, 'R');
    $dire = $n - $radiant;
    for ($i = 0; ; $i = ($i + 1) % $n) {
        if (!$alive[$i]) continue;
        $mine = $senate[$i];
        if (($mine === 'R' ? $dire : $radiant) === 0) return $mine === 'R' ? 'Radiant' : 'Dire';
        $j = ($i + 1) % $n;
        while (!$alive[$j] || $senate[$j] === $mine) $j = ($j + 1) % $n;
        $alive[$j] = false;
        if ($mine === 'R') $dire--;
        else $radiant--;
    }
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
function predictPartyVictory(string $senate): string {
    $n = strlen($senate);
    $r = new SplQueue();
    $d = new SplQueue();
    for ($i = 0; $i < $n; $i++) ($senate[$i] === 'R' ? $r : $d)->enqueue($i);
    // SplQueue lấy đầu O(1); array_shift trên mảng thường đánh lại chỉ số, tốn O(n)
    while (!$r->isEmpty() && !$d->isEmpty()) {
        $a = $r->dequeue();
        $b = $d->dequeue();
        if ($a < $b) $r->enqueue($a + $n);
        else $d->enqueue($b + $n);
    }
    return $r->isEmpty() ? 'Dire' : 'Radiant';
}
```

```rust
use std::collections::VecDeque;

// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
fn predict_party_victory_brute(senate: &str) -> String {
    let s = senate.as_bytes(); // chuỗi chỉ có 'R' và 'D', đánh chỉ số theo byte là an toàn
    let n = s.len();
    let mut alive = vec![true; n];
    let mut radiant = s.iter().filter(|&&ch| ch == b'R').count();
    let mut dire = n - radiant;
    let mut i = 0;
    loop {
        if alive[i] {
            let mine = s[i];
            if (mine == b'R' && dire == 0) || (mine == b'D' && radiant == 0) {
                return if mine == b'R' { "Radiant" } else { "Dire" }.to_string();
            }
            let mut j = (i + 1) % n;
            while !alive[j] || s[j] == mine {
                j = (j + 1) % n;
            }
            alive[j] = false;
            if mine == b'R' {
                dire -= 1;
            } else {
                radiant -= 1;
            }
        }
        i = (i + 1) % n;
    }
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
fn predict_party_victory(senate: String) -> String {
    let n = senate.len();
    let mut r: VecDeque<usize> = VecDeque::new();
    let mut d: VecDeque<usize> = VecDeque::new();
    for (i, ch) in senate.bytes().enumerate() {
        if ch == b'R' { r.push_back(i) } else { d.push_back(i) }
    }
    while let (Some(&a), Some(&b)) = (r.front(), d.front()) {
        r.pop_front();
        d.pop_front();
        if a < b {
            r.push_back(a + n);
        } else {
            d.push_back(b + n);
        }
    }
    if r.is_empty() { "Dire" } else { "Radiant" }.to_string()
}
```

Mỗi file kiểm 9 ca. Tám ca cố định gồm một người, phe ít người thắng nhờ đứng trước, chuỗi xen kẽ dài 11, và chuỗi 10⁴ ký tự `R…RD…D`. Ca thứ chín sinh 300 chuỗi ngẫu nhiên dài tới 14 bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi hai cách cho cùng phe thắng. Kết quả của cả bảy ngôn ngữ:

```text
9/9 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
n=2000: quét vòng 3.8 ms; hai hàng đợi 0.02 ms
n=10000: quét vòng 89.3 ms; hai hàng đợi 0.44 ms
```

## Hiểu lầm và bẫy hay gặp

- **Phe đông hơn thắng.** `RRDDD` cho R thắng dù ít người hơn.
- **Cấm đối thủ đứng đầu chuỗi.** Đối thủ cần cấm là người tới lượt sớm nhất **tính từ mình, theo vòng**. Với `RDDRDR`, luật đầu chuỗi cho R thắng, chơi đúng thì D thắng.
- **Xếp lại với chỉ số cũ thay vì `+ n`.** Người vừa hành động sẽ đứng trước những người chưa tới lượt ở vòng này, và được hành động hai lần liền.
- **Kết thúc sau đúng một vòng.** Một vòng chưa chắc đã ngã ngũ: ở `RRDDD`, D cuối cùng còn kịp cấm R0 trước khi vòng hai bắt đầu.
- **JavaScript và TypeScript: `Array.prototype.shift` tốn O(n).** Nó dời mọi phần tử còn lại về trước một ô. Bản TS và JS giữ con trỏ đầu hàng `hr`, `hd` thay vì `shift`.
- **Python: `list.pop(0)` cũng tốn O(n).** Bản Python dùng `collections.deque` với `popleft` O(1).
- **Java: so hai `Integer` bằng `==`.** `==` so tham chiếu, chỉ đúng nhờ bộ nhớ đệm với giá trị từ −128 tới 127. Bản Java gán `poll()` vào biến `int` trước khi so.
- **PHP: `array_shift` đánh lại chỉ số cả mảng, tốn O(n).** Bản PHP dùng `SplQueue`.
- **Go: `r = r[1:]` không trả bộ nhớ.** Mảng gốc vẫn giữ các ô đầu đã bỏ cho tới khi `append` cấp mảng mới. Với n ≤ 10⁴ thì không sao.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao người R nên cấm người D tới lượt sớm nhất, chứ không phải một người D bất kỳ?
> Nếu cấm một người D muộn hơn là y, người D sớm nhất x vẫn còn quyền và hành động trước y. Mọi việc y làm được, x làm được sớm hơn. Đổi y thành x không bao giờ làm phe R thiệt hơn.

> [!question]- Chạy hai hàng đợi cho DRRDR với n = 5. Phe nào thắng?
> R: 1, 2, 4. D: 0, 3. 0 < 1 nên D0 cấm R1, D xếp 5. 2 < 3 nên R2 cấm D3, R xếp 7. 4 < 5 nên R4 cấm D0 (chỉ số 5), R xếp 9. Hàng D rỗng: Radiant thắng.

> [!question]- Vì sao vòng lặp hai hàng đợi chạy không quá n − 1 lần?
> Mỗi lần so cấm đúng một người. Còn ít nhất một người khi trận kết thúc, nên có tối đa n − 1 lần cấm.

> [!question]- Ở cách 1, nếu bỏ hai biến đếm số người còn quyền của mỗi phe thì sao?
> Khi phe kia đã hết người, vòng `while` tìm đối thủ kế tiếp sẽ quét mãi không gặp ai: chương trình treo. Hai biến đếm cho biết lúc nào phải dừng và tuyên bố thắng.

## Tham khảo

- [LeetCode 649: Dota2 Senate](https://leetcode.com/problems/dota2-senate/)
- [Python docs: collections.deque](https://docs.python.org/3/library/collections.html#collections.deque) · [Java 21 API: ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
- [PHP manual: SplQueue](https://www.php.net/manual/en/class.splqueue.php) · [Rust std: VecDeque](https://doc.rust-lang.org/std/collections/struct.VecDeque.html)
