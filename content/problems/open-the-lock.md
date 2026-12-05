---
title: "Open the Lock"
description: "Tìm số lần xoay ít nhất để mở ổ khóa bốn vòng số bằng BFS trên đồ thị ẩn 10 000 trạng thái, và đo khi nào BFS hai đầu thật sự nhanh hơn."
date: 2026-12-05
tags: [algorithms, neetcode, graph, bfs]
type: problem
level: intermediate
draft: false
lc: 752
sources:
  - https://leetcode.com/problems/open-the-lock/
  - https://www.php.net/manual/en/language.types.array.php
---

> [!tldr] Đọc nhanh
> - Mỗi tổ hợp `"0000"` … `"9999"` là một đỉnh; xoay một vòng lên hoặc xuống một nấc là một cạnh. Mỗi đỉnh có đúng 8 hàng xóm. Đây là [[concepts/implicit-graph|đồ thị ẩn]]: không ai đưa danh sách cạnh, mình tự sinh.
> - Mọi cạnh dài như nhau nên số lần xoay ít nhất là số tầng của [[concepts/breadth-first-search|BFS]] từ `"0000"`. Ô chết là đỉnh bị xóa khỏi đồ thị.
> - Hai bẫy biên: `"0000"` nằm trong ô chết thì trả −1 ngay; đích là `"0000"` thì trả 0.
> - [[concepts/bidirectional-bfs|BFS hai đầu]] lấy ra ít trạng thái hơn hẳn khi đích gần (172 so với 1 390 ở đích 8 bước), nhưng chỉ bớt khoảng một phần tư khi đích ở xa nhất, vì không gian chỉ có 10 000 trạng thái.

> [!info] Bối cảnh
> Bài LeetCode 752 (Medium), thuộc [[posts/2026-11-26-neetcode-graph-bfs|ga GRPH-02: Duyệt đồ thị và BFS]] trên **tuyến NeetCode: Đồ thị**. Bài neo [[problems/word-ladder|Word Ladder]] sinh hàng xóm của một từ bằng cách đổi từng chữ; ở đây mình đổi từng chữ số, và số trạng thái được chặn ở 10⁴. Bạn chỉ cần biết hàng đợi và tập hợp; BFS được nhắc lại ngay dưới.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Trạng thái** là một tổ hợp bốn chữ số đang hiện trên khóa, ví dụ `"0429"`.
> - **Ô chết** (deadend) là tổ hợp làm khóa kẹt: không được đi qua.
> - **Xoay vòng** nghĩa là 9 lên một nấc thành 0 và 0 xuống một nấc thành 9.
> - **Tầng BFS** là tập trạng thái cách điểm xuất phát đúng k bước. Xem [[concepts/breadth-first-search|Breadth-First Search]].
> - **Mã hóa số** là lưu `"0429"` thành số nguyên 429 để dùng mảng 10 000 phần tử thay cho tập chuỗi.

## Hình dung trước: khóa vali và những tổ hợp cấm

Chiếc vali có bốn vòng số. Mỗi lần mình chỉ xoay một vòng đúng một nấc. Vài tổ hợp đã bị cài làm bẫy: xoay trúng là khóa kẹt. Mình muốn biết ít nhất bao nhiêu lần xoay thì tới mật mã mà không chạm bẫy.

| Đời thường | Khái niệm |
|---|---|
| Một tổ hợp đang hiện trên khóa | đỉnh của [[concepts/implicit-graph\|đồ thị ẩn]] |
| Xoay một vòng một nấc | cạnh, mỗi đỉnh có 8 cạnh |
| Tổ hợp bẫy | ô chết: đỉnh bị loại |
| Thử hết mọi tổ hợp cách 1 lần xoay, rồi 2 lần… | các tầng của [[concepts/breadth-first-search\|BFS]] |
| Ghi tổ hợp vào sổ ngay khi định thử | [[concepts/mark-on-enqueue\|đánh dấu khi vào hàng đợi]] |
| Hai người dò từ `0000` và từ mật mã, gặp nhau ở giữa | [[concepts/bidirectional-bfs\|BFS hai đầu]] |

```mermaid
flowchart TB
  A["tầng 0: 0000"]
  B["tầng 1: 8 tổ hợp<br/>1000, 9000, 0100, 0900,<br/>0010, 0090, 0001, 0009"]
  C["tầng 2: các tổ hợp mới<br/>sinh từ tầng 1,<br/>bỏ ô chết và tổ hợp đã ghi"]
  D["gặp mật mã ở tầng k<br/>trả k"]
  E["hàng đợi rỗng<br/>trả −1"]
  A --> B --> C --> D
  C -. "không gặp" .-> E
```

## Vấn đề: ít lần xoay nhất, tránh mọi ô chết

Khóa bắt đầu ở `"0000"`. Cho danh sách ô chết (1 đến 500 chuỗi, mỗi chuỗi đúng 4 chữ số) và mật mã `target` (4 chữ số, không nằm trong ô chết). Mỗi bước xoay một vòng lên hoặc xuống một nấc, có xoay vòng giữa 9 và 0. Trả về số bước ít nhất để hiện `target` mà không lần nào hiện một ô chết, hoặc −1 nếu không thể. Ví dụ không có ô chết và đích `"0009"` thì đáp án là 1: xoay vòng cuối xuống từ 0 thành 9. Đề gốc: [LeetCode 752](https://leetcode.com/problems/open-the-lock/).

Lúc đầu mình nghĩ chỉ cần cộng khoảng cách từng vòng: mỗi vòng cần `min(|a − b|, 10 − |a − b|)` lần xoay. Con số đó đúng khi không có ô chết, và là cận dưới khi có. Ô chết buộc mình đi vòng, và đi vòng thế nào thì phải tìm kiếm.

## Cơ chế

### Sinh hàng xóm mà không cần bảng cạnh

Mã hóa trạng thái thành số `s` từ 0 đến 9 999. Chữ số ở vòng có trọng số `pw` (1, 10, 100, 1 000) là `d = ⌊s / pw⌋ mod 10`. Xóa chữ số đó được `base = s − d·pw`; hai hàng xóm là `base + ((d+1) mod 10)·pw` và `base + ((d+9) mod 10)·pw`. Cộng 9 thay vì trừ 1 để khỏi gặp số âm khi `d = 0`.

### Cách 1: BFS một chiều

1. Nếu `0000` là ô chết: trả −1. Nếu đích là `0000`: trả 0.
2. Đưa `0000` vào hàng với khoảng cách 0.
3. Lấy một trạng thái ra, sinh 8 hàng xóm. Bỏ hàng xóm là ô chết hoặc đã có khoảng cách. Hàng xóm còn lại nhận khoảng cách cộng 1 và vào hàng; nếu nó là đích, trả khoảng cách ngay.
4. Hàng rỗng mà chưa gặp đích: trả −1.

BFS lấy trạng thái ra theo thứ tự khoảng cách tăng dần, nên lần đầu gặp đích là đường ngắn nhất. Có N = 10⁴ trạng thái, mỗi trạng thái sinh 8 hàng xóm, nên thời gian O(N·8) cộng O(D) để đọc D ô chết, bộ nhớ O(N). Nếu giữ trạng thái dạng chuỗi, mỗi lần sinh hàng xóm còn tốn thêm việc cắt ghép chuỗi bốn ký tự.

### Cách 2: BFS hai đầu

Chạy hai BFS, một từ `0000` và một từ đích, mỗi vòng mở rộng trọn một tầng của phía đang có ít trạng thái hơn. Khi một hàng xóm vừa sinh đã được phía bên kia ghi sổ, hai phía chạm nhau: đáp án là tổng số tầng đã mở rộng của hai phía, chính là biến `steps` đếm số vòng. Mỗi phía cần sổ riêng; trong bộ mã, mảng `side` ghi 1 cho phía `0000` và 2 cho phía đích.

```mermaid
flowchart TB
  A["phía 0000: {0000}<br/>phía đích: {đích}"]
  B["chọn phía ít trạng thái hơn<br/>mở rộng trọn một tầng"]
  C["hàng xóm mới đã thuộc<br/>phía bên kia?"]
  D["có: trả số tầng<br/>đã mở rộng"]
  E["không: ghi vào sổ<br/>phía mình, lặp lại"]
  A --> B --> C
  C -- "có" --> D
  C -- "không" --> E
```

Mỗi vòng mở rộng **trọn một tầng** của một phía rồi mới cân lại hai phía. Nhờ vậy `steps` luôn bằng tổng độ sâu đã mở của hai phía, và lần chạm đầu tiên cho đúng đường ngắn nhất. Bộ kiểm tra đối chiếu hai cách trên 300 bộ ngẫu nhiên (300 ô chết và một đích mỗi bộ).

### Đo: khi nào hai đầu đáng công

Không có ô chết, đo số trạng thái phải lấy ra (BFS một chiều dừng ngay khi đích vào hàng) và thời gian 200 lượt gọi, lấy trung vị 5 lần chạy trên Node 24:

| Đích | Số bước | BFS một chiều | BFS hai đầu |
|---|---|---|---|
| `0202` | 4 | 45 trạng thái, 2,7 ms | 11 trạng thái, 1,0 ms |
| `2222` | 8 | 1 390 trạng thái, 19,6 ms | 172 trạng thái, 2,9 ms |
| `5555` | 20 | 9 992 trạng thái, 128,3 ms | 7 491 trạng thái, 102,7 ms |

Ở đích gần, hai đầu lấy ra ít hơn 4 đến 8 lần, vì mỗi phía chỉ cần đi nửa quãng và số trạng thái trong một tầng tăng nhanh theo bán kính. Ở `5555`, điểm xa `0000` nhất, mỗi phía phải đi 10 tầng, và hai "quả cầu" bán kính 10 đã phủ gần hết 10 000 trạng thái. Không gian hữu hạn làm lợi thế co lại. Với giới hạn của đề, cả hai đều dưới 1 ms mỗi lượt gọi; BFS một chiều là đủ.

## Ví dụ chạy được

[TypeScript](../code/neetcode-open-the-lock/solution.ts) · [Python](../code/neetcode-open-the-lock/solution.py) · [Go](../code/neetcode-open-the-lock/solution.go) · [Java](../code/neetcode-open-the-lock/solution.java) · [JavaScript](../code/neetcode-open-the-lock/solution.js) · [PHP](../code/neetcode-open-the-lock/solution.php) · [Rust](../code/neetcode-open-the-lock/solution.rs)

Mỗi file cài hai cách và tự kiểm 7 ca: đích là `0000`, đích `0009` (xoay vòng), đích `5555` xa nhất (20 bước), `0000` là ô chết, đích bị 8 ô chết vây kín, chỉ còn một lối ra khỏi `0000` (đáp án 6), và 300 bộ ngẫu nhiên mà hai cách phải trùng nhau. Bản TypeScript và JavaScript in thêm bảng đo ở trên.

```ts
// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
function neighbors(state: number): number[] {
  const out: number[] = []
  for (const pw of POW) {
    const d = Math.floor(state / pw) % 10
    const base = state - d * pw
    out.push(base + ((d + 1) % 10) * pw, base + ((d + 9) % 10) * pw)
  }
  return out
}

// Cách 1: BFS một chiều từ "0000". `expanded` đếm số trạng thái được lấy ra khỏi hàng.
function openLockBfs(deadends: string[], target: string): Result {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  const dist = new Int16Array(10000).fill(-1)
  dist[0] = 0
  const queue = [0]
  let head = 0
  while (head < queue.length) {
    const state = queue[head++]
    for (const next of neighbors(state)) {
      if (blocked[next] || dist[next] !== -1) continue
      dist[next] = dist[state] + 1 // đánh dấu khi đưa vào hàng
      if (next === goal) return { steps: dist[next], expanded: head }
      queue.push(next)
    }
  }
  return { steps: -1, expanded: head }
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
function openLockBidirectional(deadends: string[], target: string): Result {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  // side[s] = 1 nếu phía "0000" đã gặp s, 2 nếu phía đích đã gặp s.
  const side = new Uint8Array(10000)
  side[0] = 1
  side[goal] = 2
  let front = [0], back = [goal]
  let frontSide = 1, steps = 0, expanded = 0
  while (front.length > 0 && back.length > 0) {
    if (front.length > back.length) {
      ;[front, back] = [back, front]
      frontSide = 3 - frontSide
    }
    steps++
    const nextLayer: number[] = []
    for (const state of front) {
      expanded++
      for (const next of neighbors(state)) {
        if (blocked[next]) continue
        if (side[next] === 3 - frontSide) return { steps, expanded } // hai phía chạm nhau
        if (side[next] === 0) {
          side[next] = frontSide
          nextLayer.push(next)
        }
      }
    }
    front = nextLayer
  }
  return { steps: -1, expanded }
}
```
```python
def neighbors(state):
    """Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0."""
    out = []
    for pw in POW:
        d = state // pw % 10
        base = state - d * pw
        out.append(base + (d + 1) % 10 * pw)
        out.append(base + (d + 9) % 10 * pw)
    return out

def open_lock_bfs(deadends, target):
    """BFS một chiều từ 0000; đánh dấu khi đưa vào hàng."""
    blocked = {int(d) for d in deadends}
    goal = int(target)
    if 0 in blocked:
        return -1
    if goal == 0:
        return 0
    dist = {0: 0}
    queue = deque([0])
    while queue:
        state = queue.popleft()
        for nxt in neighbors(state):
            if nxt in blocked or nxt in dist:
                continue
            dist[nxt] = dist[state] + 1
            if nxt == goal:
                return dist[nxt]
            queue.append(nxt)
    return -1

def open_lock_bidirectional(deadends, target):
    """BFS hai đầu: mỗi vòng mở rộng trọn một tầng của phía nhỏ hơn."""
    blocked = {int(d) for d in deadends}
    goal = int(target)
    if 0 in blocked:
        return -1
    if goal == 0:
        return 0
    front, back = {0}, {goal}
    seen_front, seen_back = {0}, {goal}
    steps = 0
    while front and back:
        if len(front) > len(back):
            front, back = back, front
            seen_front, seen_back = seen_back, seen_front
        steps += 1
        layer = set()
        for state in front:
            for nxt in neighbors(state):
                if nxt in blocked:
                    continue
                if nxt in seen_back:  # hai phía chạm nhau
                    return steps
                if nxt not in seen_front:
                    seen_front.add(nxt)
                    layer.add(nxt)
        front = layer
    return -1
```
```go
// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
func neighbors(state int) [8]int {
	var out [8]int
	for i, pw := range pow {
		d := state / pw % 10
		base := state - d*pw
		out[2*i] = base + (d+1)%10*pw
		out[2*i+1] = base + (d+9)%10*pw
	}
	return out
}

func parse(deadends []string, target string) ([]bool, int) {
	blocked := make([]bool, 10000)
	for _, d := range deadends {
		n, _ := strconv.Atoi(d) // Atoi đọc "0042" thành 42
		blocked[n] = true
	}
	goal, _ := strconv.Atoi(target)
	return blocked, goal
}

// Cách 1: BFS một chiều từ "0000"; đánh dấu khi đưa vào hàng.
func openLockBfs(deadends []string, target string) int {
	blocked, goal := parse(deadends, target)
	if blocked[0] {
		return -1
	}
	if goal == 0 {
		return 0
	}
	dist := make([]int, 10000)
	for i := range dist {
		dist[i] = -1
	}
	dist[0] = 0
	queue := []int{0}
	for head := 0; head < len(queue); head++ {
		state := queue[head]
		for _, next := range neighbors(state) {
			if blocked[next] || dist[next] != -1 {
				continue
			}
			dist[next] = dist[state] + 1
			if next == goal {
				return dist[next]
			}
			queue = append(queue, next)
		}
	}
	return -1
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
func openLockBidirectional(deadends []string, target string) int {
	blocked, goal := parse(deadends, target)
	if blocked[0] {
		return -1
	}
	if goal == 0 {
		return 0
	}
	side := make([]byte, 10000) // 1: phía 0000 đã gặp, 2: phía đích đã gặp
	side[0], side[goal] = 1, 2
	front, back := []int{0}, []int{goal}
	var frontSide byte = 1
	steps := 0
	for len(front) > 0 && len(back) > 0 {
		if len(front) > len(back) {
			front, back = back, front
			frontSide = 3 - frontSide
		}
		steps++
		var layer []int
		for _, state := range front {
			for _, next := range neighbors(state) {
				if blocked[next] {
					continue
				}
				if side[next] == 3-frontSide { // hai phía chạm nhau
					return steps
				}
				if side[next] == 0 {
					side[next] = frontSide
					layer = append(layer, next)
				}
			}
		}
		front = layer
	}
	return -1
}
```
```java
// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
static int[] neighbors(int state) {
    int[] out = new int[8];
    for (int i = 0; i < 4; i++) {
        int d = state / POW[i] % 10;
        int base = state - d * POW[i];
        out[2 * i] = base + (d + 1) % 10 * POW[i];
        out[2 * i + 1] = base + (d + 9) % 10 * POW[i];
    }
    return out;
}

static boolean[] blockedOf(String[] deadends) {
    boolean[] blocked = new boolean[10000];
    for (String d : deadends) blocked[Integer.parseInt(d)] = true; // "0042" → 42
    return blocked;
}

// Cách 1: BFS một chiều từ "0000"; đánh dấu khi đưa vào hàng.
static int openLockBfs(String[] deadends, String target) {
    boolean[] blocked = blockedOf(deadends);
    int goal = Integer.parseInt(target);
    if (blocked[0]) return -1;
    if (goal == 0) return 0;
    int[] dist = new int[10000];
    Arrays.fill(dist, -1);
    dist[0] = 0;
    int[] queue = new int[10000];
    int head = 0, tail = 0;
    queue[tail++] = 0;
    while (head < tail) {
        int state = queue[head++];
        for (int next : neighbors(state)) {
            if (blocked[next] || dist[next] != -1) continue;
            dist[next] = dist[state] + 1;
            if (next == goal) return dist[next];
            queue[tail++] = next;
        }
    }
    return -1;
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
static int openLockBidirectional(String[] deadends, String target) {
    boolean[] blocked = blockedOf(deadends);
    int goal = Integer.parseInt(target);
    if (blocked[0]) return -1;
    if (goal == 0) return 0;
    byte[] side = new byte[10000]; // 1: phía 0000 đã gặp, 2: phía đích đã gặp
    side[0] = 1;
    side[goal] = 2;
    List<Integer> front = new ArrayList<>(List.of(0)), back = new ArrayList<>(List.of(goal));
    int frontSide = 1, steps = 0;
    while (!front.isEmpty() && !back.isEmpty()) {
        if (front.size() > back.size()) {
            List<Integer> tmp = front;
            front = back;
            back = tmp;
            frontSide = 3 - frontSide;
        }
        steps++;
        List<Integer> layer = new ArrayList<>();
        for (int state : front) {
            for (int next : neighbors(state)) {
                if (blocked[next]) continue;
                if (side[next] == 3 - frontSide) return steps; // hai phía chạm nhau
                if (side[next] == 0) {
                    side[next] = (byte) frontSide;
                    layer.add(next);
                }
            }
        }
        front = layer;
    }
    return -1;
}
```
```javascript
// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
function neighbors(state) {
  const out = []
  for (const pw of POW) {
    const d = Math.floor(state / pw) % 10
    const base = state - d * pw
    out.push(base + ((d + 1) % 10) * pw, base + ((d + 9) % 10) * pw)
  }
  return out
}

// Cách 1: BFS một chiều từ "0000". `expanded` đếm số trạng thái được lấy ra khỏi hàng.
function openLockBfs(deadends, target) {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  const dist = new Int16Array(10000).fill(-1)
  dist[0] = 0
  const queue = [0]
  let head = 0
  while (head < queue.length) {
    const state = queue[head++]
    for (const next of neighbors(state)) {
      if (blocked[next] || dist[next] !== -1) continue
      dist[next] = dist[state] + 1 // đánh dấu khi đưa vào hàng
      if (next === goal) return { steps: dist[next], expanded: head }
      queue.push(next)
    }
  }
  return { steps: -1, expanded: head }
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
function openLockBidirectional(deadends, target) {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  // side[s] = 1 nếu phía "0000" đã gặp s, 2 nếu phía đích đã gặp s.
  const side = new Uint8Array(10000)
  side[0] = 1
  side[goal] = 2
  let front = [0], back = [goal]
  let frontSide = 1, steps = 0, expanded = 0
  while (front.length > 0 && back.length > 0) {
    if (front.length > back.length) {
      ;[front, back] = [back, front]
      frontSide = 3 - frontSide
    }
    steps++
    const nextLayer = []
    for (const state of front) {
      expanded++
      for (const next of neighbors(state)) {
        if (blocked[next]) continue
        if (side[next] === 3 - frontSide) return { steps, expanded } // hai phía chạm nhau
        if (side[next] === 0) {
          side[next] = frontSide
          nextLayer.push(next)
        }
      }
    }
    front = nextLayer
  }
  return { steps: -1, expanded }
}
```
```php
// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
function neighbors(int $state): array {
    $out = [];
    foreach (POW as $pw) {
        $d = intdiv($state, $pw) % 10;
        $base = $state - $d * $pw;
        $out[] = $base + ($d + 1) % 10 * $pw;
        $out[] = $base + ($d + 9) % 10 * $pw;
    }
    return $out;
}

// Ép "0042" thành số 42. Khóa mảng PHP kiểu "0042" vẫn là chuỗi, không phải số 42.
function blockedOf(array $deadends): array {
    $blocked = [];
    foreach ($deadends as $d) $blocked[(int) $d] = true;
    return $blocked;
}

// Cách 1: BFS một chiều từ "0000"; đánh dấu khi đưa vào hàng.
function openLockBfs(array $deadends, string $target): int {
    $blocked = blockedOf($deadends);
    $goal = (int) $target;
    if (isset($blocked[0])) return -1;
    if ($goal === 0) return 0;
    $dist = [0 => 0];
    $queue = new SplQueue();
    $queue->enqueue(0);
    while (!$queue->isEmpty()) {
        $state = $queue->dequeue();
        foreach (neighbors($state) as $next) {
            if (isset($blocked[$next]) || isset($dist[$next])) continue;
            $dist[$next] = $dist[$state] + 1;
            if ($next === $goal) return $dist[$next];
            $queue->enqueue($next);
        }
    }
    return -1;
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
function openLockBidirectional(array $deadends, string $target): int {
    $blocked = blockedOf($deadends);
    $goal = (int) $target;
    if (isset($blocked[0])) return -1;
    if ($goal === 0) return 0;
    $side = [0 => 1, $goal => 2]; // 1: phía 0000 đã gặp, 2: phía đích đã gặp
    $front = [0];
    $back = [$goal];
    $frontSide = 1;
    $steps = 0;
    while ($front && $back) {
        if (count($front) > count($back)) {
            [$front, $back] = [$back, $front];
            $frontSide = 3 - $frontSide;
        }
        $steps++;
        $layer = [];
        foreach ($front as $state) {
            foreach (neighbors($state) as $next) {
                if (isset($blocked[$next])) continue;
                $seenBy = $side[$next] ?? 0;
                if ($seenBy === 3 - $frontSide) return $steps; // hai phía chạm nhau
                if ($seenBy === 0) {
                    $side[$next] = $frontSide;
                    $layer[] = $next;
                }
            }
        }
        $front = $layer;
    }
    return -1;
}
```
```rust
// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
fn neighbors(state: usize) -> [usize; 8] {
    let mut out = [0; 8];
    for (i, &pw) in POW.iter().enumerate() {
        let d = state / pw % 10;
        let base = state - d * pw;
        out[2 * i] = base + (d + 1) % 10 * pw;
        out[2 * i + 1] = base + (d + 9) % 10 * pw;
    }
    out
}

fn parse(deadends: &[String], target: &str) -> (Vec<bool>, usize) {
    let mut blocked = vec![false; 10000];
    for d in deadends {
        blocked[d.parse::<usize>().unwrap()] = true; // "0042" → 42
    }
    (blocked, target.parse().unwrap())
}

// Cách 1: BFS một chiều từ "0000"; đánh dấu khi đưa vào hàng.
fn open_lock_bfs(deadends: &[String], target: &str) -> i32 {
    let (blocked, goal) = parse(deadends, target);
    if blocked[0] {
        return -1;
    }
    if goal == 0 {
        return 0;
    }
    let mut dist = vec![-1i32; 10000];
    dist[0] = 0;
    let mut queue = VecDeque::from([0usize]);
    while let Some(state) = queue.pop_front() {
        for next in neighbors(state) {
            if blocked[next] || dist[next] != -1 {
                continue;
            }
            dist[next] = dist[state] + 1;
            if next == goal {
                return dist[next];
            }
            queue.push_back(next);
        }
    }
    -1
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
fn open_lock_bidirectional(deadends: &[String], target: &str) -> i32 {
    let (blocked, goal) = parse(deadends, target);
    if blocked[0] {
        return -1;
    }
    if goal == 0 {
        return 0;
    }
    let mut side = vec![0u8; 10000]; // 1: phía 0000 đã gặp, 2: phía đích đã gặp
    side[0] = 1;
    side[goal] = 2;
    let (mut front, mut back) = (vec![0usize], vec![goal]);
    let (mut front_side, mut steps) = (1u8, 0);
    while !front.is_empty() && !back.is_empty() {
        if front.len() > back.len() {
            std::mem::swap(&mut front, &mut back);
            front_side = 3 - front_side;
        }
        steps += 1;
        let mut layer = Vec::new();
        for &state in &front {
            for next in neighbors(state) {
                if blocked[next] {
                    continue;
                }
                if side[next] == 3 - front_side {
                    return steps; // hai phía chạm nhau
                }
                if side[next] == 0 {
                    side[next] = front_side;
                    layer.push(next);
                }
            }
        }
        front = layer;
    }
    -1
}
```

```text
đích 0202 (4 bước): BFS lấy ra 45 trạng thái, 2.7 ms; hai đầu 11 trạng thái, 1.0 ms (200 lượt)
đích 2222 (8 bước): BFS lấy ra 1390 trạng thái, 19.6 ms; hai đầu 172 trạng thái, 2.9 ms (200 lượt)
đích 5555 (20 bước): BFS lấy ra 9992 trạng thái, 128.3 ms; hai đầu 7491 trạng thái, 102.7 ms (200 lượt)
7/7 ca đúng
```

Đó là đầu ra của bản TypeScript; năm ngôn ngữ còn lại chỉ in dòng `7/7 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Quên kiểm tra `0000` là ô chết.** BFS đưa `0000` vào hàng trước khi nhìn danh sách ô chết, nên có thể trả về một đường đi qua chính ô chết đầu tiên. Kiểm tra trước khi bắt đầu.
- **Đánh dấu khi lấy ra.** Một trạng thái có tới 8 cách được sinh ra; đánh dấu muộn làm nó vào hàng nhiều lần. Đáp án vẫn đúng nhưng hàng đợi phình to. Ghi sổ ngay lúc đưa vào.
- **`(d − 1) % 10` với d = 0.** JavaScript, Java, Go, PHP và Rust (với số có dấu) trả −1 chứ không phải 9; Python trả 9. Dùng `(d + 9) % 10` cho mọi ngôn ngữ.
- **BFS hai đầu đổi phía giữa tầng.** Nếu mở nửa tầng phía này rồi nhảy sang phía kia, `steps` không còn khớp với độ sâu thật của hai sổ và đáp án có thể sai. Bộ mã mở trọn một tầng, tăng `steps` một lần cho tầng đó, rồi mới so kích thước hai phía.
- **PHP: khóa mảng `"0042"` không phải số 42.** PHP chỉ tự đổi chuỗi số **không có số 0 đứng đầu** thành khóa nguyên. `$blocked["0000"]` là khóa chuỗi, nên `isset($blocked[0])` trả `false` và bỏ lọt ô chết `0000`. Ép `(int)` trước khi làm khóa, như hàm `blockedOf`.
- **Java: so chuỗi bằng `==`.** Bản dùng chuỗi phải so bằng `equals`; `==` so tham chiếu và hầu như luôn sai với chuỗi vừa ghép. Mã hóa thành số tránh hẳn bẫy này.
- **Python: hàng đợi bằng `list.pop(0)`.** Mỗi lần lấy ra tốn O(n) để dồn mảng. Dùng `collections.deque`.

## Câu hỏi tự kiểm tra

> [!question]- Ca "chỉ còn một lối ra": ô chết chặn 7 trong 8 hàng xóm của `0000`, chỉ để lại `0009`, đích là `0011`. Vì sao đáp án là 6 chứ không phải 4?
> Không có ô chết thì cần 2 bước. Phải đi qua `0009` nên ít nhất 1 + 3 = 4. Đường 4 bước phải đi `0009 → 0019 → 0010 → 0011` hoặc qua `0000`, nhưng `0010` là ô chết và `0000` đã đi qua. Mỗi lần xoay đổi tính chẵn lẻ của tổng bốn chữ số (±1 hoặc ±9), tổng của `0011` là chẵn, nên đáp án phải chẵn: 6, ví dụ `0000 → 0009 → 0109 → 0119 → 0110 → 0111 → 0011`.

> [!question]- Khi nào bài trả −1 dù `0000` không phải ô chết?
> Khi mọi đường từ `0000` tới đích đều bị chặn: đích bị 8 ô chết vây kín, hoặc `0000` bị 8 ô chết vây kín. Khi đó BFS đi hết thành phần chứa `0000` rồi hàng rỗng.

> [!question]- Nếu mỗi lần xoay một vòng tốn chi phí khác nhau (vòng 1 tốn 1, vòng 4 tốn 3), BFS còn dùng được không?
> Không. BFS chỉ đúng khi mọi cạnh dài như nhau. Với trọng số khác nhau cần Dijkstra, như ở [[posts/2026-11-27-neetcode-shortest-path|ga GRPH-05]].

## Tham khảo

- [Open the Lock (LeetCode 752)](https://leetcode.com/problems/open-the-lock/)
- [PHP Manual: Arrays](https://www.php.net/manual/en/language.types.array.php), mục về chuỗi số thập phân hợp lệ được đổi thành khóa nguyên.
