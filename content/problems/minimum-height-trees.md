---
title: "Minimum Height Trees"
description: "Tìm một hoặc hai gốc làm cây thấp nhất bằng cách bóc lá từng lớp, một phép sắp xếp topo trên đồ thị vô hướng."
date: 2026-12-05
tags: [algorithms, neetcode, graph, topological-sort, tree]
type: problem
lc: 310
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/minimum-height-trees/
  - https://en.wikipedia.org/wiki/Tree_(graph_theory)
  - https://en.wikipedia.org/wiki/Graph_center
---

> [!tldr] Đọc nhanh
> - Cho một cây vô hướng `n` đỉnh. Chọn gốc nào thì chiều cao (khoảng cách xa nhất từ gốc) nhỏ nhất? Đáp án là [[concepts/tree-center|tâm của cây]], luôn gồm **một hoặc hai** đỉnh.
> - Cách thẳng là BFS từ từng đỉnh, tốn O(n²). Trên đường thẳng 2·10⁴ đỉnh, bản TypeScript mất khoảng 7 giây.
> - Cách chuẩn là **bóc lá**: gỡ mọi lá cùng lúc, lặp lại cho tới khi còn 1 hoặc 2 đỉnh. Đây chính là thuật toán Kahn, với "bậc = 1" thay cho "[[concepts/in-degree|bậc vào]] = 0". Cách này tốn O(n), khoảng 2 ms.
> - Cách thứ ba: tìm **đường kính** bằng hai lượt BFS rồi lấy một hoặc hai đỉnh ở giữa nó. Cách này cũng tốn O(n).
> - Điều kiện dừng là "còn ≤ 2 đỉnh", không phải "lớp lá hiện tại có ≤ 2 đỉnh".

> [!info] Bối cảnh
> Bài LeetCode 310 (Medium), thuộc [[posts/2026-11-26-neetcode-topological-sort|ga 3: Sắp xếp topo]] trên **tuyến NeetCode: Đồ thị**. [[problems/course-schedule-ii|Course Schedule II]] bóc dần các đỉnh có bậc vào 0 trên đồ thị có hướng. Bài này bóc dần các lá của một cây, tức là áp dụng cùng ý tưởng cho đồ thị vô hướng. Bạn cần biết [[concepts/breadth-first-search|BFS]] và [[concepts/adjacency-list|danh sách kề]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Cây**: đồ thị vô hướng liên thông, không có vòng. Cây `n` đỉnh luôn có đúng `n − 1` cạnh.
> - **Lá**: đỉnh chỉ có một cạnh, tức bậc bằng 1.
> - **Chiều cao khi chọn gốc r**: số cạnh trên đường dài nhất đi từ `r` xuống một lá.
> - **Đường kính**: đường dài nhất giữa hai đỉnh bất kỳ của cây.
> - **Tâm cây**: đỉnh (hoặc cặp đỉnh kề nhau) có khoảng cách xa nhất tới mọi đỉnh khác là nhỏ nhất. Xem [[concepts/tree-center|Tree Center]].

## Hình dung trước: chọn chỗ đặt trạm cứu hỏa

Một ngôi làng có các con đường nối nhà với nhà, không đường nào tạo thành vòng. Làng muốn đặt trạm cứu hỏa sao cho căn nhà xa trạm nhất vẫn gần nhất có thể. Hãy cho mỗi ngõ cụt một người, rồi để tất cả cùng bước vào với cùng tốc độ. Nơi những người cuối cùng gặp nhau là chỗ đặt trạm.

| Đời thường | Khái niệm |
|---|---|
| Đường làng không có vòng | cây, `n − 1` cạnh |
| Ngõ cụt | lá, bậc 1 |
| Mọi người cùng bước vào một bước | bóc một lớp lá |
| Một nhà trở thành ngõ cụt khi các nhánh của nó đã bị bóc hết | bậc giảm về 1, vào lớp sau |
| Chỗ những người cuối cùng gặp nhau | [[concepts/tree-center\|tâm cây]], 1 hoặc 2 đỉnh |
| Con đường dài nhất giữa hai ngõ cụt | đường kính |
| Trạm đặt chính giữa con đường dài nhất | cách 3: lấy giữa đường kính |

```mermaid
flowchart TB
  A["lớp 1: lá 0, 1, 2, 5"] --> B["gỡ lớp 1, còn 3 và 4"]
  B --> C["còn 2 đỉnh: dừng"]
  C --> D["đáp án: 3 và 4"]
```

Cây trong sơ đồ có cạnh 3–0, 3–1, 3–2, 3–4 và 4–5.

## Vấn đề: gốc nào làm cây thấp nhất

Cây có `n` đỉnh, đánh số từ 0 đến `n − 1`, với 1 ≤ `n` ≤ 2·10⁴. Đầu vào là `n − 1` cạnh vô hướng, không trùng nhau, và đề bảo đảm chúng tạo thành một cây. Chọn một đỉnh làm gốc thì được một cây có gốc. Hãy trả về mọi gốc cho chiều cao nhỏ nhất, theo thứ tự bất kỳ.

Với cây hình sao 4 đỉnh, tâm 1 nối với 0, 2, 3, đáp án là `[1]`. Với đường thẳng 0–1–2–3–4–5–6, đáp án là `[3]`. Với cây trong sơ đồ, gốc 3 và gốc 4 đều cho chiều cao 2.

## Cơ chế

### Cách 1: thử mọi gốc

Với mỗi đỉnh `r`, chạy BFS để tính khoảng cách tới mọi đỉnh. Chiều cao khi chọn gốc `r` là khoảng cách lớn nhất. Giữ lại các đỉnh có chiều cao nhỏ nhất. Mỗi lượt BFS tốn O(n) và có `n` lượt, nên tổng là O(n²), tức 4·10⁸ bước khi `n` = 2·10⁴.

### Vì sao đáp án chỉ có 1 hoặc 2 đỉnh

Lấy một đường kính dài `d` cạnh, nối hai lá `a` và `b`. Mọi gốc đều phải với tới cả `a` lẫn `b`, nên chiều cao không thể nhỏ hơn ⌈d/2⌉. Chọn đỉnh ở giữa đường kính thì đạt đúng ⌈d/2⌉. Giả sử có đỉnh `x` cách đỉnh giữa xa hơn ⌈d/2⌉. Đường từ đỉnh giữa tới `x` rời đường kính ở một phía. Đi từ `x` về đỉnh giữa rồi sang đầu bên kia của đường kính sẽ được một đường dài hơn `d`, trái với việc `d` là đường dài nhất. Đỉnh giữa là duy nhất khi `d` chẵn. Khi `d` lẻ, có hai đỉnh giữa kề nhau. Mọi đỉnh khác đều cách một trong hai đầu `a`, `b` xa hơn.

### Cách 2: bóc lá từng lớp

Gỡ mọi lá cùng lúc không làm tâm thay đổi, vì mọi đường dài nhất đều mất đúng một cạnh ở mỗi đầu. Lặp lại cho tới khi còn 1 hoặc 2 đỉnh thì đó là tâm.

```mermaid
flowchart TB
  A["n = 1: trả [0]"] --> B["đếm bậc,<br/>lá = các đỉnh bậc 1"]
  B --> C["còn > 2 đỉnh?"]
  C -->|"có"| D["bớt số lá khỏi số đỉnh còn lại;<br/>giảm bậc hàng xóm,<br/>về 1 thì vào lớp sau"]
  D --> C
  C -->|"không"| E["trả lớp lá hiện tại"]
```

Mỗi đỉnh vào lớp lá đúng một lần và mỗi cạnh bị giảm bậc đúng một lần ở mỗi đầu, nên tổng là O(n). Đây là thuật toán Kahn của [[concepts/topological-sort|sắp xếp topo]]: thay "bậc vào bằng 0" bằng "bậc bằng 1", và xử lý theo **lớp** thay vì từng đỉnh, vì cần biết lớp cuối cùng.

### Cách 3: lấy giữa đường kính

BFS từ một đỉnh bất kỳ tới đỉnh xa nhất `a`. Đỉnh `a` luôn là một đầu của một đường kính. BFS lần hai từ `a` tới đỉnh xa nhất `b`. Đi ngược từ `b` về `a`, mỗi bước chọn hàng xóm gần `a` hơn đúng một đơn vị, để lấy lại đường kính. Nếu đường có số đỉnh lẻ, lấy đỉnh giữa. Nếu chẵn, lấy hai đỉnh giữa. Cách này tốn hai lượt BFS cộng một lượt đi ngược, tức O(n).

### Đo trên giới hạn của đề

Bản TypeScript chạy ba cách trên đường thẳng 2·10⁴ đỉnh. Đây là trường hợp xấu nhất cho cách 1, vì mỗi lượt BFS phải đi hết cây. Số đo là của một lần chạy trên Node 24:

| Cách | Độ phức tạp | Thời gian |
|---|---|---|
| Thử mọi gốc | O(n²) | 7 136 ms |
| Bóc lá | O(n) | 2,3 ms |
| Giữa đường kính | O(n) | 2,8 ms |

## Ví dụ chạy được

[TypeScript](../code/neetcode-minimum-height-trees/solution.ts) · [Python](../code/neetcode-minimum-height-trees/solution.py) · [Go](../code/neetcode-minimum-height-trees/solution.go) · [Java](../code/neetcode-minimum-height-trees/solution.java) · [JavaScript](../code/neetcode-minimum-height-trees/solution.js) · [PHP](../code/neetcode-minimum-height-trees/solution.php) · [Rust](../code/neetcode-minimum-height-trees/solution.rs)

Mỗi file chạy cả ba cách trên năm ca viết tay: một đỉnh, hai đỉnh, hình sao, cây có hai tâm và đường thẳng số đỉnh lẻ. Ca thứ sáu sinh 300 cây ngẫu nhiên tới 60 đỉnh và đòi ba cách trả cùng tập gốc. Bản TypeScript đo thêm trên đường thẳng 2·10⁴ đỉnh.

```ts
function adjacency(n: number, edges: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  return adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
function distancesFrom(adj: number[][], start: number): number[] {
  const dist = new Array<number>(adj.length).fill(-1)
  dist[start] = 0
  const queue = [start]
  for (let head = 0; head < queue.length; head++) {
    const x = queue[head]
    for (const y of adj[x]) {
      if (dist[y] === -1) {
        dist[y] = dist[x] + 1
        queue.push(y)
      }
    }
  }
  return dist
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
function rootsByBruteForce(n: number, edges: number[][]): number[] {
  const adj = adjacency(n, edges)
  let best = Infinity
  let roots: number[] = []
  for (let r = 0; r < n; r++) {
    const height = Math.max(...distancesFrom(adj, r))
    if (height < best) {
      best = height
      roots = [r]
    } else if (height === best) roots.push(r)
  }
  return roots
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
function findMinHeightTrees(n: number, edges: number[][]): number[] {
  if (n === 1) return [0]
  const adj = adjacency(n, edges)
  const degree = adj.map((list) => list.length)
  let leaves: number[] = []
  for (let i = 0; i < n; i++) if (degree[i] === 1) leaves.push(i)
  let remaining = n
  while (remaining > 2) {
    remaining -= leaves.length
    const nextLeaves: number[] = []
    for (const leaf of leaves) {
      for (const y of adj[leaf]) {
        if (--degree[y] === 1) nextLeaves.push(y)
      }
    }
    leaves = nextLeaves
  }
  return leaves
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
function rootsByDiameter(n: number, edges: number[][]): number[] {
  const adj = adjacency(n, edges)
  const fromZero = distancesFrom(adj, 0)
  const a = fromZero.indexOf(Math.max(...fromZero))
  const fromA = distancesFrom(adj, a)
  const b = fromA.indexOf(Math.max(...fromA))
  // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
  const path = [b]
  while (path[path.length - 1] !== a) {
    const x = path[path.length - 1]
    path.push(adj[x].find((y) => fromA[y] === fromA[x] - 1)!)
  }
  const mid = Math.floor((path.length - 1) / 2)
  return path.length % 2 === 1 ? [path[mid]] : [path[mid], path[mid + 1]]
}
```

```python
def adjacency(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    return adj


# BFS từ start, trả về khoảng cách tới mọi đỉnh.
def distances_from(adj, start):
    dist = [-1] * len(adj)
    dist[start] = 0
    queue = deque([start])
    while queue:
        x = queue.popleft()
        for y in adj[x]:
            if dist[y] == -1:
                dist[y] = dist[x] + 1
                queue.append(y)
    return dist


# Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
def roots_by_brute_force(n, edges):
    adj = adjacency(n, edges)
    heights = [max(distances_from(adj, r)) for r in range(n)]
    best = min(heights)
    return [r for r in range(n) if heights[r] == best]


# Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
def find_min_height_trees(n, edges):
    if n == 1:
        return [0]
    adj = adjacency(n, edges)
    degree = [len(a) for a in adj]
    leaves = [i for i in range(n) if degree[i] == 1]
    remaining = n
    while remaining > 2:
        remaining -= len(leaves)
        next_leaves = []
        for leaf in leaves:
            for y in adj[leaf]:
                degree[y] -= 1
                if degree[y] == 1:
                    next_leaves.append(y)
        leaves = next_leaves
    return leaves


# Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
def roots_by_diameter(n, edges):
    adj = adjacency(n, edges)
    from_zero = distances_from(adj, 0)
    a = from_zero.index(max(from_zero))
    from_a = distances_from(adj, a)
    b = from_a.index(max(from_a))
    # Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    path = [b]
    while path[-1] != a:
        x = path[-1]
        path.append(next(y for y in adj[x] if from_a[y] == from_a[x] - 1))
    mid = (len(path) - 1) // 2
    return [path[mid]] if len(path) % 2 == 1 else [path[mid], path[mid + 1]]
```

```go
func adjacency(n int, edges [][]int) [][]int {
	adj := make([][]int, n)
	for _, e := range edges {
		adj[e[0]] = append(adj[e[0]], e[1])
		adj[e[1]] = append(adj[e[1]], e[0])
	}
	return adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
func distancesFrom(adj [][]int, start int) []int {
	dist := make([]int, len(adj))
	for i := range dist {
		dist[i] = -1
	}
	dist[start] = 0
	queue := []int{start}
	for head := 0; head < len(queue); head++ {
		x := queue[head]
		for _, y := range adj[x] {
			if dist[y] == -1 {
				dist[y] = dist[x] + 1
				queue = append(queue, y)
			}
		}
	}
	return dist
}

func argmax(xs []int) int {
	best := 0
	for i, x := range xs {
		if x > xs[best] {
			best = i
		}
	}
	return best
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
func rootsByBruteForce(n int, edges [][]int) []int {
	adj := adjacency(n, edges)
	best := n
	roots := []int{}
	for r := 0; r < n; r++ {
		dist := distancesFrom(adj, r)
		height := dist[argmax(dist)]
		if height < best {
			best = height
			roots = []int{r}
		} else if height == best {
			roots = append(roots, r)
		}
	}
	return roots
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
func findMinHeightTrees(n int, edges [][]int) []int {
	if n == 1 {
		return []int{0}
	}
	adj := adjacency(n, edges)
	degree := make([]int, n)
	leaves := []int{}
	for i := range adj {
		degree[i] = len(adj[i])
		if degree[i] == 1 {
			leaves = append(leaves, i)
		}
	}
	remaining := n
	for remaining > 2 {
		remaining -= len(leaves)
		nextLeaves := []int{}
		for _, leaf := range leaves {
			for _, y := range adj[leaf] {
				degree[y]--
				if degree[y] == 1 {
					nextLeaves = append(nextLeaves, y)
				}
			}
		}
		leaves = nextLeaves
	}
	return leaves
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
func rootsByDiameter(n int, edges [][]int) []int {
	adj := adjacency(n, edges)
	a := argmax(distancesFrom(adj, 0))
	fromA := distancesFrom(adj, a)
	b := argmax(fromA)
	// Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
	path := []int{b}
	for path[len(path)-1] != a {
		x := path[len(path)-1]
		for _, y := range adj[x] {
			if fromA[y] == fromA[x]-1 {
				path = append(path, y)
				break
			}
		}
	}
	mid := (len(path) - 1) / 2
	if len(path)%2 == 1 {
		return []int{path[mid]}
	}
	return []int{path[mid], path[mid+1]}
}
```

```java
static List<List<Integer>> adjacency(int n, int[][] edges) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) {
        adj.get(e[0]).add(e[1]);
        adj.get(e[1]).add(e[0]);
    }
    return adj;
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
static int[] distancesFrom(List<List<Integer>> adj, int start) {
    int[] dist = new int[adj.size()];
    Arrays.fill(dist, -1);
    dist[start] = 0;
    int[] queue = new int[adj.size()];
    int tail = 0;
    queue[tail++] = start;
    for (int head = 0; head < tail; head++) {
        int x = queue[head];
        for (int y : adj.get(x)) {
            if (dist[y] == -1) {
                dist[y] = dist[x] + 1;
                queue[tail++] = y;
            }
        }
    }
    return dist;
}

static int argmax(int[] xs) {
    int best = 0;
    for (int i = 1; i < xs.length; i++) if (xs[i] > xs[best]) best = i;
    return best;
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
static List<Integer> rootsByBruteForce(int n, int[][] edges) {
    var adj = adjacency(n, edges);
    int best = n;
    List<Integer> roots = new ArrayList<>();
    for (int r = 0; r < n; r++) {
        int[] dist = distancesFrom(adj, r);
        int height = dist[argmax(dist)];
        if (height < best) {
            best = height;
            roots = new ArrayList<>(List.of(r));
        } else if (height == best) roots.add(r);
    }
    return roots;
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
static List<Integer> findMinHeightTrees(int n, int[][] edges) {
    if (n == 1) return List.of(0);
    var adj = adjacency(n, edges);
    int[] degree = new int[n];
    List<Integer> leaves = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        degree[i] = adj.get(i).size();
        if (degree[i] == 1) leaves.add(i);
    }
    int remaining = n;
    while (remaining > 2) {
        remaining -= leaves.size();
        List<Integer> nextLeaves = new ArrayList<>();
        for (int leaf : leaves)
            for (int y : adj.get(leaf))
                if (--degree[y] == 1) nextLeaves.add(y);
        leaves = nextLeaves;
    }
    return leaves;
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
static List<Integer> rootsByDiameter(int n, int[][] edges) {
    var adj = adjacency(n, edges);
    int a = argmax(distancesFrom(adj, 0));
    int[] fromA = distancesFrom(adj, a);
    int b = argmax(fromA);
    // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    List<Integer> path = new ArrayList<>(List.of(b));
    while (path.getLast() != a) {
        int x = path.getLast();
        for (int y : adj.get(x)) {
            if (fromA[y] == fromA[x] - 1) { path.add(y); break; }
        }
    }
    int mid = (path.size() - 1) / 2;
    return path.size() % 2 == 1 ? List.of(path.get(mid)) : List.of(path.get(mid), path.get(mid + 1));
}
```

```javascript
function adjacency(n, edges) {
  const adj = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  return adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
function distancesFrom(adj, start) {
  const dist = new Array(adj.length).fill(-1)
  dist[start] = 0
  const queue = [start]
  for (let head = 0; head < queue.length; head++) {
    const x = queue[head]
    for (const y of adj[x]) {
      if (dist[y] === -1) {
        dist[y] = dist[x] + 1
        queue.push(y)
      }
    }
  }
  return dist
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
function rootsByBruteForce(n, edges) {
  const adj = adjacency(n, edges)
  let best = Infinity
  let roots = []
  for (let r = 0; r < n; r++) {
    const height = Math.max(...distancesFrom(adj, r))
    if (height < best) {
      best = height
      roots = [r]
    } else if (height === best) roots.push(r)
  }
  return roots
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
function findMinHeightTrees(n, edges) {
  if (n === 1) return [0]
  const adj = adjacency(n, edges)
  const degree = adj.map((list) => list.length)
  let leaves = []
  for (let i = 0; i < n; i++) if (degree[i] === 1) leaves.push(i)
  let remaining = n
  while (remaining > 2) {
    remaining -= leaves.length
    const nextLeaves = []
    for (const leaf of leaves) {
      for (const y of adj[leaf]) {
        if (--degree[y] === 1) nextLeaves.push(y)
      }
    }
    leaves = nextLeaves
  }
  return leaves
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
function rootsByDiameter(n, edges) {
  const adj = adjacency(n, edges)
  const fromZero = distancesFrom(adj, 0)
  const a = fromZero.indexOf(Math.max(...fromZero))
  const fromA = distancesFrom(adj, a)
  const b = fromA.indexOf(Math.max(...fromA))
  // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
  const path = [b]
  while (path[path.length - 1] !== a) {
    const x = path[path.length - 1]
    path.push(adj[x].find((y) => fromA[y] === fromA[x] - 1))
  }
  const mid = Math.floor((path.length - 1) / 2)
  return path.length % 2 === 1 ? [path[mid]] : [path[mid], path[mid + 1]]
}
```

```php
function adjacency(int $n, array $edges): array {
    $adj = array_fill(0, $n, []);
    foreach ($edges as [$a, $b]) {
        $adj[$a][] = $b;
        $adj[$b][] = $a;
    }
    return $adj;
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
function distancesFrom(array $adj, int $start): array {
    $dist = array_fill(0, count($adj), -1);
    $dist[$start] = 0;
    $queue = [$start];
    for ($head = 0; $head < count($queue); $head++) {
        $x = $queue[$head];
        foreach ($adj[$x] as $y) {
            if ($dist[$y] === -1) {
                $dist[$y] = $dist[$x] + 1;
                $queue[] = $y;
            }
        }
    }
    return $dist;
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
function rootsByBruteForce(int $n, array $edges): array {
    $adj = adjacency($n, $edges);
    $heights = [];
    for ($r = 0; $r < $n; $r++) $heights[] = max(distancesFrom($adj, $r));
    return array_keys($heights, min($heights), true);
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
function findMinHeightTrees(int $n, array $edges): array {
    if ($n === 1) return [0];
    $adj = adjacency($n, $edges);
    $degree = array_map('count', $adj);
    $leaves = array_keys($degree, 1, true);
    $remaining = $n;
    while ($remaining > 2) {
        $remaining -= count($leaves);
        $nextLeaves = [];
        foreach ($leaves as $leaf) {
            foreach ($adj[$leaf] as $y) {
                if (--$degree[$y] === 1) $nextLeaves[] = $y;
            }
        }
        $leaves = $nextLeaves;
    }
    return $leaves;
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
function rootsByDiameter(int $n, array $edges): array {
    $adj = adjacency($n, $edges);
    $fromZero = distancesFrom($adj, 0);
    $a = array_search(max($fromZero), $fromZero, true);
    $fromA = distancesFrom($adj, $a);
    $b = array_search(max($fromA), $fromA, true);
    // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    $path = [$b];
    while (end($path) !== $a) {
        $x = end($path);
        foreach ($adj[$x] as $y) {
            if ($fromA[$y] === $fromA[$x] - 1) { $path[] = $y; break; }
        }
    }
    $mid = intdiv(count($path) - 1, 2);
    return count($path) % 2 === 1 ? [$path[$mid]] : [$path[$mid], $path[$mid + 1]];
}
```

```rust
fn adjacency(n: usize, edges: &[Vec<i32>]) -> Vec<Vec<usize>> {
    let mut adj = vec![Vec::new(); n];
    for e in edges {
        let (a, b) = (e[0] as usize, e[1] as usize);
        adj[a].push(b);
        adj[b].push(a);
    }
    adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
fn distances_from(adj: &[Vec<usize>], start: usize) -> Vec<i32> {
    let mut dist = vec![-1; adj.len()];
    dist[start] = 0;
    let mut queue = VecDeque::from([start]);
    while let Some(x) = queue.pop_front() {
        for &y in &adj[x] {
            if dist[y] == -1 {
                dist[y] = dist[x] + 1;
                queue.push_back(y);
            }
        }
    }
    dist
}

fn argmax(xs: &[i32]) -> usize {
    (0..xs.len()).fold(0, |best, i| if xs[i] > xs[best] { i } else { best })
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
fn roots_by_brute_force(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    let adj = adjacency(n as usize, &edges);
    let heights: Vec<i32> = (0..adj.len())
        .map(|r| *distances_from(&adj, r).iter().max().unwrap())
        .collect();
    let best = *heights.iter().min().unwrap();
    (0..n).filter(|&r| heights[r as usize] == best).collect()
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    if n == 1 {
        return vec![0];
    }
    let adj = adjacency(n as usize, &edges);
    let mut degree: Vec<usize> = adj.iter().map(|a| a.len()).collect();
    let mut leaves: Vec<usize> = (0..adj.len()).filter(|&i| degree[i] == 1).collect();
    let mut remaining = adj.len();
    while remaining > 2 {
        remaining -= leaves.len();
        let mut next_leaves = Vec::new();
        for &leaf in &leaves {
            for &y in &adj[leaf] {
                degree[y] -= 1;
                if degree[y] == 1 {
                    next_leaves.push(y);
                }
            }
        }
        leaves = next_leaves;
    }
    leaves.into_iter().map(|x| x as i32).collect()
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
fn roots_by_diameter(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    let adj = adjacency(n as usize, &edges);
    let a = argmax(&distances_from(&adj, 0));
    let from_a = distances_from(&adj, a);
    let b = argmax(&from_a);
    // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    let mut path = vec![b];
    while *path.last().unwrap() != a {
        let x = *path.last().unwrap();
        let y = *adj[x].iter().find(|&&y| from_a[y] == from_a[x] - 1).unwrap();
        path.push(y);
    }
    let mid = (path.len() - 1) / 2;
    if path.len() % 2 == 1 {
        vec![path[mid] as i32]
    } else {
        vec![path[mid] as i32, path[mid + 1] as i32]
    }
}
```

```text
rootsByBruteForce: 7136.1 ms, gốc 9999,10000
findMinHeightTrees: 2.3 ms, gốc 9999,10000
rootsByDiameter: 2.8 ms, gốc 9999,10000
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Dừng khi lớp lá có ≤ 2 đỉnh.** Mọi đường thẳng đều có đúng 2 lá ngay từ đầu, nên điều kiện này trả về hai đầu mút thay vì đỉnh giữa. Phải đếm số đỉnh **còn lại**.
- **Quên trường hợp `n` = 1.** Khi đó không có cạnh và không đỉnh nào có bậc 1. Danh sách lá rỗng, nên phải trả `[0]` trước khi bóc.
- **Nghĩ rằng đỉnh có nhiều cạnh nhất là tâm.** Một cây có thể có một đỉnh nối với nhiều lá ngắn nằm ở một đầu và một nhánh dài ở đầu kia. Tâm nằm trên nhánh dài.
- **Bóc từng đỉnh thay vì từng lớp.** Nếu lấy từng đỉnh khỏi hàng đợi mà không tách lớp, ta không biết lúc nào đã tới lớp cuối, nên phải đếm số đỉnh còn lại theo từng lớp.
- **Theo từng ngôn ngữ.** Trong JavaScript, `Math.max(...dist)` truyền mọi phần tử làm đối số. Với 2·10⁴ phần tử thì vẫn ổn. Trên Node 24 ở máy mình, 10⁵ phần tử vẫn chạy, còn 2·10⁵ phần tử thì ném `RangeError: Maximum call stack size exceeded`. Bản Rust giữ bậc bằng `usize`. Phép trừ không bao giờ xuống dưới 0, vì vòng lặp dừng trước khi hai lá kề nhau bị bóc cùng lúc. Trong PHP 8, `max([])` ném `ValueError`. Cách 1 an toàn vì mảng khoảng cách luôn có ít nhất một phần tử, kể cả khi `n` = 1.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao gỡ hết lá cùng lúc không làm thay đổi tâm?
> Mọi đường kính đều nối hai lá. Gỡ một lớp lá làm mọi đường kính ngắn đi đúng hai cạnh, một ở mỗi đầu, nên đỉnh giữa của chúng vẫn giữ nguyên. Đường dài nhất sau khi gỡ vẫn là phần giữa của đường dài nhất cũ.

> [!question]- Cây có đường kính 5 cạnh có mấy tâm, và chiều cao nhỏ nhất là bao nhiêu?
> Đường kính có 6 đỉnh, nên có hai đỉnh giữa. Chiều cao nhỏ nhất là ⌈5/2⌉ = 3.

> [!question]- Bóc lá ở bài này giống và khác Kahn ở Course Schedule II thế nào?
> Cả hai đều lấy dần những đỉnh "không còn ràng buộc" và giảm bậc của hàng xóm. Kahn dùng bậc vào 0 trên đồ thị có hướng và cần toàn bộ thứ tự. Bóc lá dùng bậc 1 trên cây vô hướng và chỉ cần lớp cuối cùng.

## Tham khảo

- [Minimum Height Trees (LeetCode 310)](https://leetcode.com/problems/minimum-height-trees/)
- [Tree (graph theory), Wikipedia](https://en.wikipedia.org/wiki/Tree_(graph_theory))
- [Graph center, Wikipedia](https://en.wikipedia.org/wiki/Graph_center)
