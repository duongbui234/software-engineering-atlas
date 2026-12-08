---
title: "Lemonade Change"
description: "Bán nước chanh 5 đô cho từng khách và thối tiền chỉ bằng các tờ đã nhận, bằng cách đếm tờ 5 và tờ 10, và thối 10 + 5 trước 5 + 5 + 5 vì tờ 5 dùng được vào mọi việc."
date: 2026-12-08
tags: [algorithms, neetcode, greedy]
type: problem
lc: 860
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/lemonade-change/
  - https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html
  - https://doc.rust-lang.org/book/ch13-01-closures.html
---

> [!tldr] Đọc nhanh
> - Mỗi ly giá 5 đô. Khách trả tờ 5, 10 hoặc 20, lần lượt từng người, và két ban đầu trống. Chỉ cần đếm **số tờ 5** và **số tờ 10** đang có.
> - Tờ 5 không cần thối. Tờ 10 **bắt buộc** thối một tờ 5. Tờ 20 có hai cách thối 15 đô: `10 + 5` hoặc `5 + 5 + 5`. Ưu tiên `10 + 5`, vì tờ 5 làm được mọi việc của tờ 10 còn tờ 10 thì không. O(n) thời gian, O(1) bộ nhớ.
> - Tờ 20 không bao giờ dùng để thối (tiền thối lớn nhất là 15), nên không cần đếm.
> - Đếm tổng tiền trong két là sai: với `[5, 5, 10, 10, 20]`, két có 20 đô trước khách cuối nhưng toàn tờ 10, không thối được 15.
> - Quay lui thử cả hai cách cho mỗi tờ 20 tốn gần 7 triệu lời gọi cho 121 khách; tham lam đi đúng 121 bước.

> [!info] Bối cảnh
> Bài LeetCode 860, thuộc [[posts/2026-11-28-neetcode-greedy-grouping|ga MISC-04: Tham lam theo nhóm]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Ga này tìm lựa chọn bị ép rồi làm ngay. Ở bài này, tờ 10 chỉ có một cách thối, còn tờ 20 có hai cách và một cách luôn tốt hơn cách kia. Bạn chỉ cần biết vòng lặp và câu lệnh `if`.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/greedy-choice|Lựa chọn tham lam]]: chọn ngay ở bước hiện tại rồi không xét lại, kèm một lý lẽ rằng lựa chọn đó không làm mất đáp án.
> - [[concepts/exchange-argument|Lý lẽ đổi chỗ]] (exchange argument): lấy một cách làm đúng bất kỳ, đổi vài bước để nó làm đúng điều tham lam làm, và chỉ ra rằng nó vẫn đúng.
> - [[concepts/backtracking|Quay lui]]: thử một lựa chọn, đi tiếp, gặp ngõ cụt thì lùi lại thử lựa chọn khác.
> - **Trạng thái** ở đây là cặp (số tờ 5, số tờ 10) trong két. Hai cách thối khác nhau dẫn tới hai trạng thái khác nhau.

## Hình dung trước: quầy nước chanh không có tiền lẻ

Mình đứng một quầy nước chanh lề đường, bán 5 đô một ly. Sáng ra két trống trơn, và mình chỉ thối được bằng chính các tờ khách đưa. Khách trả tờ 10 thì không có gì để nghĩ: đưa lại một tờ 5. Khách trả tờ 20 thì mình phải chọn: đưa một tờ 10 và một tờ 5, hay ba tờ 5. Mình luôn giữ lại tờ 5 khi có thể, vì khách tờ 10 sau cũng cần tờ 5, còn tờ 10 chỉ có ích cho khách tờ 20.

| Đời thường | Khái niệm |
|---|---|
| Két trống lúc mở quầy | `fives = 0`, `tens = 0` |
| Khách trả đúng 5 đô | `fives++` |
| Khách tờ 10: chỉ có một cách thối | Lựa chọn bị ép: `fives--`, `tens++` |
| Khách tờ 20: hai cách thối | `10 + 5` hoặc `5 + 5 + 5` |
| Giữ tờ 5 lại cho người sau | Ưu tiên `10 + 5` |
| Tờ 20 nằm yên trong két | Không đếm tờ 20 |
| Không thối được cho một khách | Trả `false` ngay |

```mermaid
flowchart TB
  A["Khách đưa tờ b"]
  B["b = 5?<br/>có: fives++"]
  C["b = 10?<br/>có tờ 5: thối 5, tens++<br/>không: false"]
  D["b = 20, có 10 và 5?<br/>có: thối 10 + 5"]
  E["có ba tờ 5?<br/>có: thối 5 + 5 + 5"]
  F["Không thối được<br/>trả false"]
  A --> B
  B -- "không" --> C
  C -- "b = 20" --> D
  D -- "không" --> E
  E -- "không" --> F
```

## Vấn đề: thối đủ cho mọi khách

Cho mảng `bills`, trong đó `bills[i]` là tờ tiền khách thứ i đưa, theo đúng thứ tự xếp hàng. Mỗi ly giá 5 đô, mỗi khách mua một ly và đưa đúng một tờ 5, 10 hoặc 20. Lúc đầu không có tiền lẻ. Trả về `true` nếu thối đúng cho mọi khách, `false` nếu có khách không thối được. Giới hạn: 1 ≤ n ≤ 10⁵. [Đề gốc LeetCode 860](https://leetcode.com/problems/lemonade-change/)

Ví dụ: `[5, 5, 5, 10, 20]` thối được: ba khách đầu không cần thối, khách tờ 10 nhận một tờ 5, khách tờ 20 nhận `10 + 5`. `[5, 5, 10, 10, 20]` thì không: khách tờ 10 thứ hai lấy tờ 5 cuối cùng, và khách tờ 20 không còn tờ 5 nào.

Mình từng nghĩ chỉ cần đếm tổng tiền: có từ 15 đô trở lên thì thối được. Ví dụ thứ hai bác bỏ ngay: trước khách cuối, két có hai tờ 10, tổng 20 đô, nhưng không ghép ra 15 được. Cần biết **từng loại tờ**, không chỉ tổng.

## Cơ chế

### Ai có lựa chọn, ai bị ép

- **Tờ 5**: không thối, chỉ cất vào két.
- **Tờ 10**: phải thối 5, và chỉ có một cách là một tờ 5. Không có tờ 5 thì trả `false`. Lựa chọn bị ép.
- **Tờ 20**: phải thối 15. Tờ 20 trong két không giúp gì, nên chỉ có hai cách: `10 + 5` hoặc `5 + 5 + 5`. Đây là chỗ duy nhất cần quyết định.

Vì chỉ tờ 5 và tờ 10 tham gia thối, trạng thái của quầy là cặp `(fives, tens)`.

### Cách 1: quay lui thử cả hai cách

Ở mỗi tờ 20, thử `10 + 5` trước; nếu nhánh đó đi tới ngõ cụt thì lùi lại thử `5 + 5 + 5`. Khi đáp án là `true`, nhánh đầu thường thành công ngay. Khi đáp án là `false`, quay lui phải đi hết mọi nhánh mới dám kết luận. Với k tờ 20, số nhánh tới 2ᵏ. Bộ nhớ là ngăn xếp sâu O(n).

### Cách 2: giữ tập trạng thái có thể có

Nhiều nhánh của cách 1 dẫn tới cùng một cặp `(fives, tens)`. Gộp chúng lại: sau mỗi khách, giữ **tập** các cặp có thể đạt được. Tập rỗng thì trả `false`.

Tập này nhỏ. Sau i khách, đặt a là số lần đã chọn `10 + 5` và b là số lần đã chọn `5 + 5 + 5`. Thì `a + b` bằng số tờ 20 đã gặp, và `(fives, tens)` chỉ phụ thuộc vào b. Vậy tập có tối đa (số tờ 20 + 1) phần tử, và tổng thời gian O(n²) trong trường hợp xấu nhất, bộ nhớ O(n).

### Cách 3: tham lam, ưu tiên 10 + 5

So hai trạng thái sau khi thối một tờ 20 từ `(f, t)`:
- chọn `10 + 5` ra A = `(f − 1, t − 1)`;
- chọn `5 + 5 + 5` ra B = `(f − 3, t)`.

A có nhiều hơn B **hai tờ 5** và ít hơn **một tờ 10**. Mọi việc B làm sau đó, A làm được:
- Tới khi B tiêu tờ 10 "thừa" đó, hai bên giống hệt nhau, nên A làm đúng như B.
- Tờ 10 chỉ được tiêu khi thối `10 + 5` cho một tờ 20. Lúc đó A thối `5 + 5 + 5` thay: hai tờ 5 dư của A thế chỗ tờ 10, tờ 5 thứ ba giống của B. Từ đây hai két bằng nhau.

Nếu B không bao giờ tiêu tờ 10 đó, A vẫn luôn có ít nhất số tờ mỗi loại mà B dùng tới. Vậy A không bao giờ kẹt ở chỗ B qua được. Đây là [[concepts/exchange-argument|lý lẽ đổi chỗ]]: lấy một cách thối đúng bất kỳ, đổi một lần chọn `5 + 5 + 5` thành `10 + 5` (và đổi ngược ở lần tiêu tờ 10 sau đó), cách thối vẫn đúng. Lặp lại cho mọi lần, ta được đúng cách tham lam.

Ngược lại, ưu tiên `5 + 5 + 5` thì sai. Chạy `[5, 5, 5, 10, 5, 20, 10]`:

| Khách | Tờ | Ưu tiên 10 + 5: (f, t) | Ưu tiên 5 + 5 + 5: (f, t) |
|---|---|---|---|
| 1–3 | 5, 5, 5 | (3, 0) | (3, 0) |
| 4 | 10 | (2, 1) | (2, 1) |
| 5 | 5 | (3, 1) | (3, 1) |
| 6 | 20 | thối 10 + 5: (2, 0) | thối 5 + 5 + 5: (0, 1) |
| 7 | 10 | thối 5: (1, 1) | không còn tờ 5: **false** |

Một lượt, O(n) thời gian, O(1) bộ nhớ.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Quay lui | O(2ᵏ · n), k là số tờ 20 | O(n) ngăn xếp |
| Tập trạng thái | O(n²) | O(n) |
| Tham lam | O(n) | O(1) |

### Đo: quay lui khi đáp án là false

Đoạn đo trong `solution.ts` trên Node 24. Hàng khách gồm m nhóm `5, 5, 5, 10`, rồi 2m + 1 khách tờ 20. Két không bao giờ đủ cho khách cuối, nên quay lui phải đi hết mọi nhánh.

| m | Số khách | Lời gọi của quay lui | Thời gian | Bước của tham lam |
|---|---|---|---|---|
| 12 | 73 | 15.502 | 0,5 ms | 73 |
| 16 | 97 | 320.263 | 2,1 ms | 97 |
| 20 | 121 | 6.996.734 | 36,5 ms | 121 |

Thêm 24 khách, quay lui gọi gấp hơn 20 lần. Ở n = 10⁵ thì không thể chạy xong.

## Ví dụ chạy được

[TypeScript](../code/neetcode-lemonade-change/solution.ts) · [Python](../code/neetcode-lemonade-change/solution.py) · [Go](../code/neetcode-lemonade-change/solution.go) · [Java](../code/neetcode-lemonade-change/solution.java) · [JavaScript](../code/neetcode-lemonade-change/solution.js) · [PHP](../code/neetcode-lemonade-change/solution.php) · [Rust](../code/neetcode-lemonade-change/solution.rs)

```ts
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
function bruteForce(bills: number[]): boolean {
    function go(i: number, fives: number, tens: number): boolean {
        if (i === bills.length) return true
        const b = bills[i]
        if (b === 5) return go(i + 1, fives + 1, tens)
        if (b === 10) return fives > 0 && go(i + 1, fives - 1, tens + 1)
        return (tens > 0 && fives > 0 && go(i + 1, fives - 1, tens - 1)) ||
            (fives >= 3 && go(i + 1, fives - 3, tens))
    }
    return go(0, 0, 0)
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
function lemonadeChangeStates(bills: number[]): boolean {
    let states = new Set<string>(["0,0"])
    for (const b of bills) {
        const next = new Set<string>()
        for (const s of states) {
            const [f, t] = s.split(",").map(Number)
            if (b === 5) next.add(`${f + 1},${t}`)
            else if (b === 10) { if (f > 0) next.add(`${f - 1},${t + 1}`) }
            else {
                if (t > 0 && f > 0) next.add(`${f - 1},${t - 1}`)
                if (f >= 3) next.add(`${f - 3},${t}`)
            }
        }
        if (next.size === 0) return false
        states = next
    }
    return true
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
function lemonadeChange(bills: number[]): boolean {
    let fives = 0
    let tens = 0 // tờ 20 không bao giờ dùng để thối, nên không cần đếm
    for (const b of bills) {
        if (b === 5) fives++
        else if (b === 10) {
            if (fives === 0) return false
            fives--
            tens++
        } else if (tens > 0 && fives > 0) {
            tens--
            fives--
        } else if (fives >= 3) fives -= 3
        else return false
    }
    return true
}
```

```python
# Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
def brute_force(bills: list[int]) -> bool:
    def go(i: int, fives: int, tens: int) -> bool:
        if i == len(bills):
            return True
        b = bills[i]
        if b == 5:
            return go(i + 1, fives + 1, tens)
        if b == 10:
            return fives > 0 and go(i + 1, fives - 1, tens + 1)
        return (tens > 0 and fives > 0 and go(i + 1, fives - 1, tens - 1)) or \
            (fives >= 3 and go(i + 1, fives - 3, tens))
    return go(0, 0, 0)


# Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
def lemonade_change_states(bills: list[int]) -> bool:
    states = {(0, 0)}  # tuple băm được, dùng thẳng làm phần tử của set
    for b in bills:
        nxt = set()
        for f, t in states:
            if b == 5:
                nxt.add((f + 1, t))
            elif b == 10:
                if f > 0:
                    nxt.add((f - 1, t + 1))
            else:
                if t > 0 and f > 0:
                    nxt.add((f - 1, t - 1))
                if f >= 3:
                    nxt.add((f - 3, t))
        if not nxt:
            return False
        states = nxt
    return True


# Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
def lemonade_change(bills: list[int]) -> bool:
    fives = tens = 0  # tờ 20 không bao giờ dùng để thối, nên không cần đếm
    for b in bills:
        if b == 5:
            fives += 1
        elif b == 10:
            if fives == 0:
                return False
            fives -= 1
            tens += 1
        elif tens > 0 and fives > 0:
            tens -= 1
            fives -= 1
        elif fives >= 3:
            fives -= 3
        else:
            return False
    return True
```

```go
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
func bruteForce(bills []int) bool {
	var goFrom func(i, fives, tens int) bool
	goFrom = func(i, fives, tens int) bool {
		if i == len(bills) {
			return true
		}
		switch bills[i] {
		case 5:
			return goFrom(i+1, fives+1, tens)
		case 10:
			return fives > 0 && goFrom(i+1, fives-1, tens+1)
		}
		return (tens > 0 && fives > 0 && goFrom(i+1, fives-1, tens-1)) ||
			(fives >= 3 && goFrom(i+1, fives-3, tens))
	}
	return goFrom(0, 0, 0)
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
func lemonadeChangeStates(bills []int) bool {
	type state struct{ f, t int } // struct so sánh được, dùng thẳng làm khóa map
	states := map[state]bool{{0, 0}: true}
	for _, b := range bills {
		next := map[state]bool{}
		for s := range states {
			switch {
			case b == 5:
				next[state{s.f + 1, s.t}] = true
			case b == 10:
				if s.f > 0 {
					next[state{s.f - 1, s.t + 1}] = true
				}
			default:
				if s.t > 0 && s.f > 0 {
					next[state{s.f - 1, s.t - 1}] = true
				}
				if s.f >= 3 {
					next[state{s.f - 3, s.t}] = true
				}
			}
		}
		if len(next) == 0 {
			return false
		}
		states = next
	}
	return true
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
func lemonadeChange(bills []int) bool {
	fives, tens := 0, 0 // tờ 20 không bao giờ dùng để thối, nên không cần đếm
	for _, b := range bills {
		switch {
		case b == 5:
			fives++
		case b == 10:
			if fives == 0 {
				return false
			}
			fives--
			tens++
		case tens > 0 && fives > 0:
			tens--
			fives--
		case fives >= 3:
			fives -= 3
		default:
			return false
		}
	}
	return true
}
```

```java
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
static boolean bruteForce(int[] bills) {
    return go(bills, 0, 0, 0);
}

static boolean go(int[] bills, int i, int fives, int tens) {
    if (i == bills.length) return true;
    int b = bills[i];
    if (b == 5) return go(bills, i + 1, fives + 1, tens);
    if (b == 10) return fives > 0 && go(bills, i + 1, fives - 1, tens + 1);
    return (tens > 0 && fives > 0 && go(bills, i + 1, fives - 1, tens - 1))
        || (fives >= 3 && go(bills, i + 1, fives - 3, tens));
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
record State(int f, int t) {} // record có sẵn equals và hashCode theo giá trị

static boolean lemonadeChangeStates(int[] bills) {
    Set<State> states = new HashSet<>(Set.of(new State(0, 0)));
    for (int b : bills) {
        Set<State> next = new HashSet<>();
        for (State s : states) {
            if (b == 5) next.add(new State(s.f() + 1, s.t()));
            else if (b == 10) {
                if (s.f() > 0) next.add(new State(s.f() - 1, s.t() + 1));
            } else {
                if (s.t() > 0 && s.f() > 0) next.add(new State(s.f() - 1, s.t() - 1));
                if (s.f() >= 3) next.add(new State(s.f() - 3, s.t()));
            }
        }
        if (next.isEmpty()) return false;
        states = next;
    }
    return true;
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
static boolean lemonadeChange(int[] bills) {
    int fives = 0, tens = 0; // tờ 20 không bao giờ dùng để thối, nên không cần đếm
    for (int b : bills) {
        if (b == 5) fives++;
        else if (b == 10) {
            if (fives == 0) return false;
            fives--;
            tens++;
        } else if (tens > 0 && fives > 0) {
            tens--;
            fives--;
        } else if (fives >= 3) fives -= 3;
        else return false;
    }
    return true;
}
```

```js
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
function bruteForce(bills) {
    function go(i, fives, tens) {
        if (i === bills.length) return true
        const b = bills[i]
        if (b === 5) return go(i + 1, fives + 1, tens)
        if (b === 10) return fives > 0 && go(i + 1, fives - 1, tens + 1)
        return (tens > 0 && fives > 0 && go(i + 1, fives - 1, tens - 1)) ||
            (fives >= 3 && go(i + 1, fives - 3, tens))
    }
    return go(0, 0, 0)
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
function lemonadeChangeStates(bills) {
    let states = new Set(["0,0"]) // khóa chuỗi: Set so mảng theo tham chiếu, không theo giá trị
    for (const b of bills) {
        const next = new Set()
        for (const s of states) {
            const [f, t] = s.split(",").map(Number)
            if (b === 5) next.add(`${f + 1},${t}`)
            else if (b === 10) { if (f > 0) next.add(`${f - 1},${t + 1}`) }
            else {
                if (t > 0 && f > 0) next.add(`${f - 1},${t - 1}`)
                if (f >= 3) next.add(`${f - 3},${t}`)
            }
        }
        if (next.size === 0) return false
        states = next
    }
    return true
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
function lemonadeChange(bills) {
    let fives = 0
    let tens = 0 // tờ 20 không bao giờ dùng để thối, nên không cần đếm
    for (const b of bills) {
        if (b === 5) fives++
        else if (b === 10) {
            if (fives === 0) return false
            fives--
            tens++
        } else if (tens > 0 && fives > 0) {
            tens--
            fives--
        } else if (fives >= 3) fives -= 3
        else return false
    }
    return true
}
```

```php
<?php
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
function bruteForce(array $bills): bool {
    $go = function (int $i, int $fives, int $tens) use (&$go, $bills): bool {
        if ($i === count($bills)) return true;
        $b = $bills[$i];
        if ($b === 5) return $go($i + 1, $fives + 1, $tens);
        if ($b === 10) return $fives > 0 && $go($i + 1, $fives - 1, $tens + 1);
        return ($tens > 0 && $fives > 0 && $go($i + 1, $fives - 1, $tens - 1))
            || ($fives >= 3 && $go($i + 1, $fives - 3, $tens));
    };
    return $go(0, 0, 0);
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
function lemonadeChangeStates(array $bills): bool {
    $states = ["0,0" => [0, 0]]; // khóa chuỗi để gộp trạng thái trùng
    foreach ($bills as $b) {
        $next = [];
        foreach ($states as [$f, $t]) {
            if ($b === 5) $next[($f + 1) . ",$t"] = [$f + 1, $t];
            elseif ($b === 10) {
                if ($f > 0) $next[($f - 1) . "," . ($t + 1)] = [$f - 1, $t + 1];
            } else {
                if ($t > 0 && $f > 0) $next[($f - 1) . "," . ($t - 1)] = [$f - 1, $t - 1];
                if ($f >= 3) $next[($f - 3) . ",$t"] = [$f - 3, $t];
            }
        }
        if (count($next) === 0) return false;
        $states = $next;
    }
    return true;
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
function lemonadeChange(array $bills): bool {
    $fives = 0;
    $tens = 0; // tờ 20 không bao giờ dùng để thối, nên không cần đếm
    foreach ($bills as $b) {
        if ($b === 5) $fives++;
        elseif ($b === 10) {
            if ($fives === 0) return false;
            $fives--;
            $tens++;
        } elseif ($tens > 0 && $fives > 0) {
            $tens--;
            $fives--;
        } elseif ($fives >= 3) $fives -= 3;
        else return false;
    }
    return true;
}
```

```rust
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
fn brute_force(bills: &[i32]) -> bool {
    fn go(bills: &[i32], i: usize, fives: i32, tens: i32) -> bool {
        if i == bills.len() {
            return true;
        }
        match bills[i] {
            5 => go(bills, i + 1, fives + 1, tens),
            10 => fives > 0 && go(bills, i + 1, fives - 1, tens + 1),
            _ => {
                (tens > 0 && fives > 0 && go(bills, i + 1, fives - 1, tens - 1))
                    || (fives >= 3 && go(bills, i + 1, fives - 3, tens))
            }
        }
    }
    go(bills, 0, 0, 0)
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
fn lemonade_change_states(bills: &[i32]) -> bool {
    let mut states: HashSet<(i32, i32)> = HashSet::from([(0, 0)]);
    for &b in bills {
        let mut next = HashSet::new();
        for &(f, t) in &states {
            match b {
                5 => {
                    next.insert((f + 1, t));
                }
                10 => {
                    if f > 0 {
                        next.insert((f - 1, t + 1));
                    }
                }
                _ => {
                    if t > 0 && f > 0 {
                        next.insert((f - 1, t - 1));
                    }
                    if f >= 3 {
                        next.insert((f - 3, t));
                    }
                }
            }
        }
        if next.is_empty() {
            return false;
        }
        states = next;
    }
    true
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
fn lemonade_change(bills: &[i32]) -> bool {
    // tờ 20 không bao giờ dùng để thối, nên không cần đếm
    let (mut fives, mut tens) = (0, 0);
    for &b in bills {
        if b == 5 {
            fives += 1;
        } else if b == 10 {
            if fives == 0 {
                return false;
            }
            fives -= 1;
            tens += 1;
        } else if tens > 0 && fives > 0 {
            tens -= 1;
            fives -= 1;
        } else if fives >= 3 {
            fives -= 3;
        } else {
            return false;
        }
    }
    true
}
```

Mỗi file kiểm 9 ca. Bảy ca cố định gồm hai ví dụ ở trên, một khách tờ 10 đầu hàng, một khách tờ 20 đầu hàng, và `[5, 5, 5, 10, 5, 20, 10]` (bẫy ưu tiên `5 + 5 + 5`). Ca thứ tám đòi ba cách khớp nhau trên 300 hàng khách ngẫu nhiên tới 14 người. Ca thứ chín chạy 100.000 khách theo mẫu `5, 5, 10, 20` lặp lại. Kết quả của cả bảy ngôn ngữ:

```text
9/9 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
m=12: 73 khách, quay lui 15502 lời gọi, 0.5 ms; tham lam 73 bước
m=16: 97 khách, quay lui 320263 lời gọi, 2.1 ms; tham lam 97 bước
m=20: 121 khách, quay lui 6996734 lời gọi, 36.5 ms; tham lam 121 bước
```

## Hiểu lầm và bẫy hay gặp

- **Đếm tổng tiền thay vì từng loại tờ.** `[5, 5, 10, 10, 20]` có đủ 20 đô trước khách cuối nhưng không có tờ 5 nào, nên không thối được 15.
- **Ưu tiên `5 + 5 + 5` cho tờ 20.** Tiêu ba tờ 5 khi có thể tiêu một, rồi khách tờ 10 sau đó không còn tờ 5. Xem bảng ở trên.
- **Thối bằng tờ 20.** Tiền thối lớn nhất là 15 đô, nhỏ hơn 20, nên tờ 20 không bao giờ ra khỏi két. Đếm nó cũng không sai, chỉ thừa.
- **Quên kiểm tờ 5 khi khách trả tờ 10.** Viết `fives--` không kiểm thì `fives` âm và hàm trả `true` sai cho `[10]`.
- **JavaScript `Set` chứa mảng.** `new Set([[0, 0]])` so mảng theo tham chiếu, nên hai cặp `[1, 0]` vẫn là hai phần tử khác nhau và tập trạng thái phình ra. Bản JS dùng khóa chuỗi `"f,t"`. Java `HashSet<int[]>` mắc cùng lỗi; bản Java dùng `record`, có sẵn `equals` và `hashCode` theo giá trị.
- **Go: không đặt tên hàm là `go`.** `go` là từ khóa khởi chạy goroutine. Bản Go gọi hàm đệ quy là `goFrom`.
- **Rust: closure không tự gọi lại được.** Một closure không thể nhắc tới chính nó, nên bản Rust dùng một hàm `fn` lồng bên trong.
- **PHP: closure đệ quy cần `use (&$go)`.** Thiếu dấu `&`, closure bắt giá trị của `$go` lúc tạo, khi biến còn chưa được gán. Lời gọi đệ quy đầu tiên sẽ lỗi.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao tờ 10 không cần quyết định gì?
> Phải thối đúng 5 đô, và cách duy nhất là một tờ 5. Không có lựa chọn nên cũng không có gì để sai, chỉ cần kiểm còn tờ 5.

> [!question]- `[5, 5, 10, 20, 5, 5, 5, 5, 20, 5, 10, 20, 5]` có thối được không?
> Có. Theo tham lam: (2, 0) → (1, 1) → thối 10 + 5: (0, 0) → bốn tờ 5: (4, 0) → thối 5 + 5 + 5: (1, 0) → (2, 0) → (1, 1) → thối 10 + 5: (0, 0) → (1, 0). Không bước nào kẹt.

> [!question]- Vì sao trạng thái `(f − 1, t − 1)` luôn tốt ít nhất bằng `(f − 3, t)`?
> Nó có thêm hai tờ 5 và thiếu một tờ 10. Tờ 10 chỉ có ích khi thối `10 + 5`, và lúc đó hai tờ 5 dư thay được nó bằng `5 + 5 + 5`. Còn tờ 5 thì dùng được cho cả khách tờ 10 lẫn khách tờ 20.

> [!question]- Nếu ly nước giá 10 đô và khách trả tờ 10, 20 hoặc 50 thì tham lam còn đúng không?
> Cần xét lại từ đầu. Tiền thối giờ là 10 hoặc 40, và 40 có thể là `20 + 20`, `20 + 10 + 10` hoặc bốn tờ 10. Lý lẽ "tờ nhỏ làm được mọi việc của tờ lớn" vẫn gợi ý ưu tiên tờ lớn, nhưng phải chứng minh lại cho bộ mệnh giá mới, hoặc so với cách 2 trên các ca ngẫu nhiên.

## Tham khảo

- [LeetCode 860, Lemonade Change](https://leetcode.com/problems/lemonade-change/)
- [Kleinberg và Tardos, Greedy Algorithms I (slide của Kevin Wayne)](https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf), phần lý lẽ đổi chỗ
- [Java SE 21, `java.lang.Record`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
- [The Rust Book, Closures](https://doc.rust-lang.org/book/ch13-01-closures.html)
