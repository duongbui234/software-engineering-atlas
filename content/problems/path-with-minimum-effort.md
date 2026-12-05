---
title: "Path With Minimum Effort"
description: "Tìm đường qua lưới độ cao mà bước dốc nhất là thấp nhất, bằng Dijkstra với phép max, tìm nhị phân trên ngưỡng hoặc Kruskal."
date: 2026-12-05
tags: [algorithms, neetcode, graph, shortest-path]
type: problem
level: intermediate
draft: false
lc: 1631
sources:
  - https://leetcode.com/problems/path-with-minimum-effort/
  - https://doi.org/10.1007/BF01386390
  - https://algs4.cs.princeton.edu/43mst/
---

> [!tldr] Đọc nhanh
> - Công sức của một đường là **bước chênh lớn nhất** giữa hai ô kề nhau trên đường, không phải tổng các bước. Đây là một [[concepts/minimax-path|đường đi minimax]].
> - Cách 1: [[concepts/dijkstra|Dijkstra]] giữ nguyên vòng lặp, chỉ đổi `d + w` thành `max(d, w)`. Ô nào lấy ra khỏi heap thì giá của nó đã chốt.
> - Cách 2: câu hỏi "với ngưỡng k, có đường nào chỉ đi qua bước chênh ≤ k không?" là một [[concepts/monotonic-predicate|vị từ đơn điệu]], nên [[concepts/search-on-the-answer|tìm nhị phân trên đáp án]] cùng với [[concepts/breadth-first-search|BFS]] tìm ra k nhỏ nhất.
> - Cách 3: [[concepts/kruskals-algorithm|Kruskal]] mở dần các bước từ thoải nhất. Bước vừa mở làm góc đầu và góc cuối chung một nhóm [[concepts/disjoint-set-union|Union-Find]] chính là đáp án.
> - Trên lưới 1000 × 1000 (lớn hơn đề), bản JavaScript chạy Dijkstra khoảng 0,2–0,4 giây, tìm nhị phân 0,5–0,7 giây, còn Kruskal 1,8–3 giây vì phải sắp xếp hai triệu cạnh.

> [!info] Bối cảnh
> Bài LeetCode 1631, thuộc [[posts/2026-11-27-neetcode-shortest-path|ga GRPH-05: Đường đi ngắn nhất]] trên **tuyến NeetCode: Đồ thị**. Bài neo của ga dùng Dijkstra cộng thời gian, còn [[problems/swim-in-rising-water|Swim in Rising Water]] đã đổi phép cộng thành `max` trên độ cao của ô. Bài này đổi tiếp: giá nằm trên **cạnh** giữa hai ô, là độ chênh độ cao. Bạn chỉ cần biết mảng hai chiều và vòng lặp để theo dõi.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Ô kề** là ô chung cạnh: trên, dưới, trái, phải. Đi chéo không được.
> - **Bước chênh** giữa hai ô kề là trị tuyệt đối hiệu độ cao của chúng.
> - **Min-heap** là hàng chờ luôn lấy ra phần tử nhỏ nhất trước. Xem [[concepts/heap|Heap]].
> - **Ngưỡng** là mức bước chênh tối đa mình cho phép khi thử một lần BFS.
> - **Union-Find** gom các ô thành nhóm và trả lời nhanh "hai ô đã chung nhóm chưa". Xem [[concepts/disjoint-set-union|Disjoint Set Union]].

## Hình dung trước: leo núi với đầu gối đau

Mình đi bộ qua một vùng đồi chia ô, từ góc trên trái tới góc dưới phải. Đầu gối chỉ sợ **một** bậc dốc nhất trên cả đường, đi dài bao nhiêu cũng được. Vậy mình chọn tuyến mà bậc dốc nhất của nó thấp nhất.

| Đời thường | Khái niệm |
|---|---|
| Một chỗ đứng trên đồi | Ô `(r, c)` với độ cao `heights[r][c]` |
| Độ dốc của một bước | Bước chênh `abs(h1 - h2)` |
| Bậc dốc nhất trên tuyến | Công sức của đường, giá minimax |
| Luôn đi tiếp từ chỗ đến được với bậc dốc nhất thấp nhất | Dijkstra với `max` |
| Hỏi "đầu gối chịu tối đa k thì có qua được không" | Tìm nhị phân trên ngưỡng + BFS |
| Mở dần các bậc từ thoải nhất tới khi hai đầu nối được | Kruskal + Union-Find |

```mermaid
flowchart TB
  A["lấy ô có công sức<br/>nhỏ nhất khỏi heap"]
  B["ô này là đích?"]
  C["trả công sức đó"]
  D["với mỗi ô kề:<br/>mới = max(công sức, bước chênh)"]
  E["mới nhỏ hơn sổ ghi?<br/>ghi lại, đẩy vào heap,<br/>rồi quay lại bước đầu"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D --> E
```

## Vấn đề: tổng nhỏ nhất không phải là thứ cần tìm

Cho lưới `heights` có `rows` hàng, `cols` cột, `1 ≤ rows, cols ≤ 100` và mỗi độ cao trong `[1, 10⁶]`. Đi từ ô `(0, 0)` tới ô `(rows - 1, cols - 1)` theo bốn hướng, được đi lại ô cũ. Công sức của một đường là bước chênh lớn nhất trên đường. Trả về công sức nhỏ nhất. Lưới một ô có công sức 0. Đề gốc ở [LeetCode 1631](https://leetcode.com/problems/path-with-minimum-effort/).

Phản xạ đầu tiên của mình là tìm đường ngắn nhất theo tổng bước chênh. Lưới `[[1, 3], [6, 2]]` cho thấy hai thứ khác nhau thế nào:

| Đường | Các bước chênh | Tổng | Lớn nhất |
|---|---|---|---|
| phải rồi xuống: 1 → 3 → 2 | 2, 1 | 3 | **2** |
| xuống rồi phải: 1 → 6 → 2 | 5, 4 | 9 | 5 |

Ở đây hai thước đo chọn cùng một đường, nhưng với lưới `[[1, 9, 1, 2, 3], [2, 9, 2, 9, 4], [3, 4, 3, 9, 5]]` thì không. Mọi đường ngắn nhất, chỉ đi sang phải và xuống trong 6 bước, đều phải bước lên một ô 9, nên bước chênh lớn nhất của chúng ít nhất là 6. Đường vòng chữ S qua cột trái, hàng dưới, cột giữa, hàng trên rồi cột phải dài 10 bước, nhưng bước nào cũng chênh đúng 1. Đáp án là 1.

Thử mọi đường bằng quay lui thì đúng nhưng số đường đơn trên lưới tăng theo hàm mũ. Ba cách dưới đây đều dùng cấu trúc của bài để tránh việc đó.

## Cơ chế

### Cách 1: Dijkstra với phép max

Coi mỗi ô là một đỉnh, mỗi cặp ô kề là một cạnh có trọng số bằng bước chênh. Sổ `best[cell]` ghi công sức tốt nhất đã biết để tới ô đó, ban đầu `best[0] = 0`. Mỗi vòng lấy ô có công sức nhỏ nhất khỏi heap. Đi tiếp sang ô kề cho công sức `max(effort, step)`. Nếu nhỏ hơn sổ ghi thì ghi lại và đẩy vào heap.

Vì sao được chốt ngay khi lấy ra? Phép `max` không bao giờ làm giá giảm khi đi thêm một bước, giống phép cộng với trọng số không âm. Giả sử có một đường tốt hơn tới ô vừa lấy. Ô chưa chốt đầu tiên trên đường đó đã có giá không lớn hơn giá của cả đường, tức nhỏ hơn giá đang lấy, nên heap đã phải lấy ô đó trước. Lập luận này giống hệt [[problems/swim-in-rising-water|Swim in Rising Water]]. Khác biệt duy nhất là trọng số nằm trên cạnh, nên ô xuất phát có giá 0 chứ không phải độ cao của nó.

Lần theo lưới `[[1, 3], [6, 2]]`, đánh số ô theo hàng `0 1 / 2 3`:

| Lượt | Lấy ra | Cập nhật sổ | Heap sau lượt |
|---|---|---|---|
| 1 | ô 0, công sức 0 | ô 1: max(0, 2) = 2; ô 2: max(0, 5) = 5 | (2, ô 1), (5, ô 2) |
| 2 | ô 1, công sức 2 | ô 3: max(2, 1) = 2 | (2, ô 3), (5, ô 2) |
| 3 | ô 3, công sức 2 | là đích, trả 2 | |

Bản ghi (5, ô 2) không bao giờ được lấy ra. Có `rows · cols` đỉnh và chưa tới `4 · rows · cols` cạnh, nên thời gian O(RC log(RC)) và bộ nhớ O(RC), với R, C là số hàng và số cột.

### Cách 2: tìm nhị phân trên ngưỡng

Đặt `ok(k)` = "có đường chỉ đi qua các bước chênh ≤ k". Nếu `ok(k)` đúng thì mọi ngưỡng lớn hơn cũng đúng, vì đường cũ vẫn dùng được. Dãy `ok(0), ok(1), …` vì thế có dạng sai…sai đúng…đúng, và đáp án là ranh giới. Mỗi lần kiểm là một BFS chỉ mở các cạnh có bước chênh ≤ k, tốn O(RC).

```mermaid
flowchart TB
  A["lo = 0, hi = 10⁶"]
  B["mid = (lo + hi) / 2"]
  C["BFS chỉ qua bước<br/>chênh ≤ mid tới đích?"]
  D["hi = mid"]
  E["lo = mid + 1"]
  F["lặp tới khi lo == hi,<br/>rồi trả lo"]
  A --> B --> C
  C -- "có" --> D
  C -- "không" --> E
  D --> F
  E --> F
```

Độ cao nằm trong `[1, 10⁶]` nên bước chênh không vượt 10⁶ − 1, và khoảng `[0, 10⁶]` cần khoảng 20 lần BFS. Thời gian O(RC log H) với H là độ cao lớn nhất, bộ nhớ O(RC).

### Cách 3: Kruskal, mở cạnh từ thoải nhất

Liệt kê mọi cạnh giữa hai ô kề, sắp theo bước chênh tăng dần, rồi lần lượt nối hai đầu bằng [[concepts/disjoint-set-union|Union-Find]]. Ngay khi ô đầu và ô cuối chung một nhóm, bước chênh của cạnh vừa nối là đáp án. Các cạnh đã nối đều không dốc hơn nó, nên có một đường có công sức đúng bằng nó. Trước khi nối cạnh này thì hai góc chưa thông, nên không đường nào chỉ dùng các cạnh thoải hơn. Đây là tính chất quen thuộc của [[concepts/minimum-spanning-tree|cây khung nhỏ nhất]]: đường giữa hai đỉnh trên cây khung nhỏ nhất là đường minimax giữa chúng.

Có khoảng 2RC cạnh, nên sắp xếp chiếm O(RC log(RC)) và Union-Find gần như O(1) mỗi lần. Lưới một ô không có cạnh nào, nên phải trả 0 trước vòng lặp.

### Đo ba cách

File TypeScript đo trên lưới ngẫu nhiên với độ cao trong `[1, 10⁶]` (`node solution.ts --bench`). Máy đang chạy việc khác nên mình ghi khoảng của hai lần chạy:

| Lưới | Dijkstra | Tìm nhị phân + BFS | Kruskal |
|---|---|---|---|
| 100 × 100 (giới hạn đề) | 6–12 ms | 9–16 ms | 8–12 ms |
| 1000 × 1000 | 224–383 ms | 488–669 ms | 1834–3038 ms |

Ở giới hạn của đề ba cách ngang nhau. Trên lưới lớn, Kruskal chậm nhất vì phải tạo và sắp xếp khoảng hai triệu mảng `[w, a, b]`. Dijkstra trả ngay khi lấy đích ra, nên không phải xét các ô có công sức lớn hơn đáp án.

## Ví dụ chạy được

[TypeScript](../code/neetcode-path-with-minimum-effort/solution.ts) · [Python](../code/neetcode-path-with-minimum-effort/solution.py) · [Go](../code/neetcode-path-with-minimum-effort/solution.go) · [Java](../code/neetcode-path-with-minimum-effort/solution.java) · [JavaScript](../code/neetcode-path-with-minimum-effort/solution.js) · [PHP](../code/neetcode-path-with-minimum-effort/solution.php) · [Rust](../code/neetcode-path-with-minimum-effort/solution.rs)

Mỗi file chạy cả ba cách trên sáu lưới tự đặt: một ô, đường toàn bước chênh 0, lưới 2 × 2 ở trên, đường vòng chữ S, một hàng và một cột. Ca thứ bảy sinh 300 lưới ngẫu nhiên tới 6 × 6 bằng bộ sinh Park–Miller và đòi ba cách cho cùng đáp án. Các tab hiển thị phần lời giải. Hàng đợi ưu tiên và phần kiểm tra nằm trong file tải về.

```ts
// Cách 1: Dijkstra, giá của một đường là bước chênh lớn nhất trên đường.
function minimumEffortDijkstra(heights: number[][]): number {
  const rows = heights.length, cols = heights[0].length
  const best = new Array<number>(rows * cols).fill(Infinity)
  best[0] = 0
  const heap = new MinHeap()
  heap.push(0, 0)
  while (heap.size > 0) {
    const [effort, cell] = heap.pop()
    if (effort > best[cell]) continue // bản ghi cũ, đã có giá tốt hơn
    if (cell === rows * cols - 1) return effort
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const step = Math.abs(heights[nr][nc] - heights[r][c])
      const next = Math.max(effort, step)
      if (next < best[nr * cols + nc]) {
        best[nr * cols + nc] = next
        heap.push(next, nr * cols + nc)
      }
    }
  }
  return 0
}

// Cách 2: tìm ngưỡng nhỏ nhất mà BFS chỉ đi qua bước chênh <= ngưỡng vẫn tới đích.
function minimumEffortBinarySearch(heights: number[][]): number {
  let lo = 0, hi = 1_000_000
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (reachable(heights, mid)) hi = mid
    else lo = mid + 1
  }
  return lo
}

function reachable(heights: number[][], limit: number): boolean {
  const rows = heights.length, cols = heights[0].length
  const seen = new Uint8Array(rows * cols)
  const queue = [0]
  seen[0] = 1
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head]
    if (cell === rows * cols - 1) return true
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const id = nr * cols + nc
      if (seen[id] || Math.abs(heights[nr][nc] - heights[r][c]) > limit) continue
      seen[id] = 1
      queue.push(id)
    }
  }
  return false
}

// Cách 3: xếp cạnh theo bước chênh, nối dần đến khi góc đầu và góc cuối chung nhóm.
function minimumEffortKruskal(heights: number[][]): number {
  const rows = heights.length, cols = heights[0].length
  const edges: [number, number, number][] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) edges.push([Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1])
      if (r + 1 < rows) edges.push([Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c])
    }
  }
  edges.sort((a, b) => a[0] - b[0])
  const dsu = new DSU(rows * cols)
  const last = rows * cols - 1
  if (last === 0) return 0
  for (const [w, a, b] of edges) {
    dsu.union(a, b)
    if (dsu.find(0) === dsu.find(last)) return w
  }
  return 0
}
```

```python
def minimum_effort_dijkstra(heights):
    rows, cols = len(heights), len(heights[0])
    best = [[float("inf")] * cols for _ in range(rows)]
    best[0][0] = 0
    heap = [(0, 0, 0)]
    while heap:
        effort, r, c = heapq.heappop(heap)
        if effort > best[r][c]:
            continue  # bản ghi cũ
        if r == rows - 1 and c == cols - 1:
            return effort
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols:
                nxt = max(effort, abs(heights[nr][nc] - heights[r][c]))
                if nxt < best[nr][nc]:
                    best[nr][nc] = nxt
                    heapq.heappush(heap, (nxt, nr, nc))
    return 0


def minimum_effort_binary_search(heights):
    lo, hi = 0, 1_000_000
    while lo < hi:
        mid = (lo + hi) // 2
        if reachable(heights, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


def reachable(heights, limit):
    rows, cols = len(heights), len(heights[0])
    seen = [[False] * cols for _ in range(rows)]
    seen[0][0] = True
    queue = deque([(0, 0)])
    while queue:
        r, c = queue.popleft()
        if r == rows - 1 and c == cols - 1:
            return True
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and not seen[nr][nc] \
                    and abs(heights[nr][nc] - heights[r][c]) <= limit:
                seen[nr][nc] = True
                queue.append((nr, nc))
    return False


def minimum_effort_kruskal(heights):
    rows, cols = len(heights), len(heights[0])
    last = rows * cols - 1
    if last == 0:
        return 0
    edges = []
    for r in range(rows):
        for c in range(cols):
            if c + 1 < cols:
                edges.append((abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1))
            if r + 1 < rows:
                edges.append((abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c))
    edges.sort()
    parent = list(range(rows * cols))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for w, a, b in edges:
        parent[find(a)] = find(b)
        if find(0) == find(last):
            return w
    return 0
```

```go
type item struct{ effort, cell int }
type minHeap []item

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i].effort < h[j].effort }
func (h minHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x any)        { *h = append(*h, x.(item)) }
func (h *minHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

func minimumEffortDijkstra(heights [][]int) int {
	rows, cols := len(heights), len(heights[0])
	best := make([]int, rows*cols)
	for i := range best {
		best[i] = 1 << 30
	}
	best[0] = 0
	h := &minHeap{{0, 0}}
	for h.Len() > 0 {
		cur := heap.Pop(h).(item)
		if cur.effort > best[cur.cell] {
			continue // bản ghi cũ
		}
		if cur.cell == rows*cols-1 {
			return cur.effort
		}
		r, c := cur.cell/cols, cur.cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			next := max(cur.effort, abs(heights[nr][nc]-heights[r][c]))
			if next < best[nr*cols+nc] {
				best[nr*cols+nc] = next
				heap.Push(h, item{next, nr*cols + nc})
			}
		}
	}
	return 0
}

func minimumEffortBinarySearch(heights [][]int) int {
	lo, hi := 0, 1_000_000
	for lo < hi {
		mid := (lo + hi) / 2
		if reachable(heights, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func reachable(heights [][]int, limit int) bool {
	rows, cols := len(heights), len(heights[0])
	seen := make([]bool, rows*cols)
	seen[0] = true
	queue := []int{0}
	for head := 0; head < len(queue); head++ {
		cell := queue[head]
		if cell == rows*cols-1 {
			return true
		}
		r, c := cell/cols, cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			id := nr*cols + nc
			if seen[id] || abs(heights[nr][nc]-heights[r][c]) > limit {
				continue
			}
			seen[id] = true
			queue = append(queue, id)
		}
	}
	return false
}

func minimumEffortKruskal(heights [][]int) int {
	rows, cols := len(heights), len(heights[0])
	last := rows*cols - 1
	if last == 0 {
		return 0
	}
	edges := [][3]int{}
	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if c+1 < cols {
				edges = append(edges, [3]int{abs(heights[r][c] - heights[r][c+1]), r*cols + c, r*cols + c + 1})
			}
			if r+1 < rows {
				edges = append(edges, [3]int{abs(heights[r][c] - heights[r+1][c]), r*cols + c, (r+1)*cols + c})
			}
		}
	}
	sort.Slice(edges, func(i, j int) bool { return edges[i][0] < edges[j][0] })
	parent := make([]int, rows*cols)
	for i := range parent {
		parent[i] = i
	}
	var find func(int) int
	find = func(x int) int {
		for parent[x] != x {
			parent[x] = parent[parent[x]]
			x = parent[x]
		}
		return x
	}
	for _, e := range edges {
		parent[find(e[1])] = find(e[2])
		if find(0) == find(last) {
			return e[0]
		}
	}
	return 0
}
```

```java
static int minimumEffortDijkstra(int[][] heights) {
    int rows = heights.length, cols = heights[0].length;
    int[] best = new int[rows * cols];
    Arrays.fill(best, Integer.MAX_VALUE);
    best[0] = 0;
    var heap = new PriorityQueue<int[]>((a, b) -> Integer.compare(a[0], b[0]));
    heap.add(new int[] {0, 0});
    while (!heap.isEmpty()) {
        int[] cur = heap.poll();
        int effort = cur[0], cell = cur[1];
        if (effort > best[cell]) continue; // bản ghi cũ
        if (cell == rows * cols - 1) return effort;
        int r = cell / cols, c = cell % cols;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            int next = Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]));
            if (next < best[nr * cols + nc]) {
                best[nr * cols + nc] = next;
                heap.add(new int[] {next, nr * cols + nc});
            }
        }
    }
    return 0;
}

static int minimumEffortBinarySearch(int[][] heights) {
    int lo = 0, hi = 1_000_000;
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (reachable(heights, mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

static boolean reachable(int[][] heights, int limit) {
    int rows = heights.length, cols = heights[0].length;
    boolean[] seen = new boolean[rows * cols];
    int[] queue = new int[rows * cols];
    int head = 0, tail = 0;
    queue[tail++] = 0;
    seen[0] = true;
    while (head < tail) {
        int cell = queue[head++];
        if (cell == rows * cols - 1) return true;
        int r = cell / cols, c = cell % cols;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            int id = nr * cols + nc;
            if (seen[id] || Math.abs(heights[nr][nc] - heights[r][c]) > limit) continue;
            seen[id] = true;
            queue[tail++] = id;
        }
    }
    return false;
}

static int minimumEffortKruskal(int[][] heights) {
    int rows = heights.length, cols = heights[0].length;
    int last = rows * cols - 1;
    if (last == 0) return 0;
    var edges = new ArrayList<int[]>();
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (c + 1 < cols) edges.add(new int[] {Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1});
            if (r + 1 < rows) edges.add(new int[] {Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c});
        }
    }
    edges.sort((a, b) -> Integer.compare(a[0], b[0]));
    int[] parent = new int[rows * cols];
    for (int i = 0; i < parent.length; i++) parent[i] = i;
    for (int[] e : edges) {
        parent[find(parent, e[1])] = find(parent, e[2]);
        if (find(parent, 0) == find(parent, last)) return e[0];
    }
    return 0;
}

static int find(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}
```

```javascript
function minimumEffortDijkstra(heights) {
  const rows = heights.length, cols = heights[0].length
  const best = new Array(rows * cols).fill(Infinity)
  best[0] = 0
  const heap = new MinHeap()
  heap.push(0, 0)
  while (heap.size > 0) {
    const [effort, cell] = heap.pop()
    if (effort > best[cell]) continue // bản ghi cũ
    if (cell === rows * cols - 1) return effort
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const next = Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]))
      if (next < best[nr * cols + nc]) {
        best[nr * cols + nc] = next
        heap.push(next, nr * cols + nc)
      }
    }
  }
  return 0
}

function minimumEffortBinarySearch(heights) {
  let lo = 0, hi = 1_000_000
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (reachable(heights, mid)) hi = mid
    else lo = mid + 1
  }
  return lo
}

function reachable(heights, limit) {
  const rows = heights.length, cols = heights[0].length
  const seen = new Uint8Array(rows * cols)
  const queue = [0]
  seen[0] = 1
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head]
    if (cell === rows * cols - 1) return true
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const id = nr * cols + nc
      if (seen[id] || Math.abs(heights[nr][nc] - heights[r][c]) > limit) continue
      seen[id] = 1
      queue.push(id)
    }
  }
  return false
}

function minimumEffortKruskal(heights) {
  const rows = heights.length, cols = heights[0].length
  const last = rows * cols - 1
  if (last === 0) return 0
  const edges = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) edges.push([Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1])
      if (r + 1 < rows) edges.push([Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c])
    }
  }
  edges.sort((a, b) => a[0] - b[0])
  const parent = Array.from({ length: rows * cols }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (const [w, a, b] of edges) {
    parent[find(a)] = find(b)
    if (find(0) === find(last)) return w
  }
  return 0
}
```

```php
function minimumEffortDijkstra(array $heights): int {
    $rows = count($heights); $cols = count($heights[0]);
    $best = array_fill(0, $rows * $cols, PHP_INT_MAX);
    $best[0] = 0;
    $heap = new SplPriorityQueue();
    $heap->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    $heap->insert(0, 0); // SplPriorityQueue lấy ưu tiên lớn nhất, nên lưu -effort
    while (!$heap->isEmpty()) {
        ['data' => $cell, 'priority' => $neg] = $heap->extract();
        $effort = -$neg;
        if ($effort > $best[$cell]) continue; // bản ghi cũ
        if ($cell === $rows * $cols - 1) return $effort;
        $r = intdiv($cell, $cols); $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr; $nc = $c + $dc;
            if ($nr < 0 || $nr >= $rows || $nc < 0 || $nc >= $cols) continue;
            $next = max($effort, abs($heights[$nr][$nc] - $heights[$r][$c]));
            if ($next < $best[$nr * $cols + $nc]) {
                $best[$nr * $cols + $nc] = $next;
                $heap->insert($nr * $cols + $nc, -$next);
            }
        }
    }
    return 0;
}

function minimumEffortBinarySearch(array $heights): int {
    $lo = 0; $hi = 1_000_000;
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi, 2);
        if (reachable($heights, $mid)) $hi = $mid;
        else $lo = $mid + 1;
    }
    return $lo;
}

function reachable(array $heights, int $limit): bool {
    $rows = count($heights); $cols = count($heights[0]);
    $seen = array_fill(0, $rows * $cols, false);
    $seen[0] = true;
    $queue = [0];
    for ($head = 0; $head < count($queue); $head++) {
        $cell = $queue[$head];
        if ($cell === $rows * $cols - 1) return true;
        $r = intdiv($cell, $cols); $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr; $nc = $c + $dc;
            if ($nr < 0 || $nr >= $rows || $nc < 0 || $nc >= $cols) continue;
            $id = $nr * $cols + $nc;
            if ($seen[$id] || abs($heights[$nr][$nc] - $heights[$r][$c]) > $limit) continue;
            $seen[$id] = true;
            $queue[] = $id;
        }
    }
    return false;
}

function minimumEffortKruskal(array $heights): int {
    $rows = count($heights); $cols = count($heights[0]);
    $last = $rows * $cols - 1;
    if ($last === 0) return 0;
    $edges = [];
    for ($r = 0; $r < $rows; $r++) {
        for ($c = 0; $c < $cols; $c++) {
            if ($c + 1 < $cols) $edges[] = [abs($heights[$r][$c] - $heights[$r][$c + 1]), $r * $cols + $c, $r * $cols + $c + 1];
            if ($r + 1 < $rows) $edges[] = [abs($heights[$r][$c] - $heights[$r + 1][$c]), $r * $cols + $c, ($r + 1) * $cols + $c];
        }
    }
    usort($edges, fn($a, $b) => $a[0] <=> $b[0]);
    $parent = range(0, $rows * $cols - 1);
    $find = function (int $x) use (&$parent): int {
        while ($parent[$x] !== $x) {
            $parent[$x] = $parent[$parent[$x]];
            $x = $parent[$x];
        }
        return $x;
    };
    foreach ($edges as [$w, $a, $b]) {
        $parent[$find($a)] = $find($b);
        if ($find(0) === $find($last)) return $w;
    }
    return 0;
}
```

```rust
fn minimum_effort_dijkstra(heights: &Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (heights.len(), heights[0].len());
    let mut best = vec![i32::MAX; rows * cols];
    best[0] = 0;
    let mut heap = BinaryHeap::new(); // max-heap, bọc Reverse để lấy nhỏ nhất
    heap.push(Reverse((0, 0usize)));
    while let Some(Reverse((effort, cell))) = heap.pop() {
        if effort > best[cell] {
            continue; // bản ghi cũ
        }
        if cell == rows * cols - 1 {
            return effort;
        }
        let (r, c) = (cell / cols, cell % cols);
        for (dr, dc) in DIRS {
            let (nr, nc) = (r as i32 + dr, c as i32 + dc);
            if nr < 0 || nr >= rows as i32 || nc < 0 || nc >= cols as i32 {
                continue;
            }
            let (nr, nc) = (nr as usize, nc as usize);
            let next = effort.max((heights[nr][nc] - heights[r][c]).abs());
            if next < best[nr * cols + nc] {
                best[nr * cols + nc] = next;
                heap.push(Reverse((next, nr * cols + nc)));
            }
        }
    }
    0
}

fn minimum_effort_binary_search(heights: &Vec<Vec<i32>>) -> i32 {
    let (mut lo, mut hi) = (0, 1_000_000);
    while lo < hi {
        let mid = (lo + hi) / 2;
        if reachable(heights, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn reachable(heights: &Vec<Vec<i32>>, limit: i32) -> bool {
    let (rows, cols) = (heights.len(), heights[0].len());
    let mut seen = vec![false; rows * cols];
    seen[0] = true;
    let mut queue = VecDeque::from([0usize]);
    while let Some(cell) = queue.pop_front() {
        if cell == rows * cols - 1 {
            return true;
        }
        let (r, c) = (cell / cols, cell % cols);
        for (dr, dc) in DIRS {
            let (nr, nc) = (r as i32 + dr, c as i32 + dc);
            if nr < 0 || nr >= rows as i32 || nc < 0 || nc >= cols as i32 {
                continue;
            }
            let (nr, nc) = (nr as usize, nc as usize);
            let id = nr * cols + nc;
            if seen[id] || (heights[nr][nc] - heights[r][c]).abs() > limit {
                continue;
            }
            seen[id] = true;
            queue.push_back(id);
        }
    }
    false
}

fn minimum_effort_kruskal(heights: &Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (heights.len(), heights[0].len());
    let last = rows * cols - 1;
    if last == 0 {
        return 0;
    }
    let mut edges = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if c + 1 < cols {
                edges.push(((heights[r][c] - heights[r][c + 1]).abs(), r * cols + c, r * cols + c + 1));
            }
            if r + 1 < rows {
                edges.push(((heights[r][c] - heights[r + 1][c]).abs(), r * cols + c, (r + 1) * cols + c));
            }
        }
    }
    edges.sort_unstable();
    let mut parent: Vec<usize> = (0..rows * cols).collect();
    fn find(parent: &mut Vec<usize>, mut x: usize) -> usize {
        while parent[x] != x {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        x
    }
    for (w, a, b) in edges {
        let (ra, rb) = (find(&mut parent, a), find(&mut parent, b));
        parent[ra] = rb;
        if find(&mut parent, 0) == find(&mut parent, last) {
            return w;
        }
    }
    0
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Cộng dồn bước chênh.** Dijkstra thông thường tối thiểu hóa tổng. Đề hỏi bước lớn nhất, nên phép nối đường là `max(effort, step)`.
- **Đếm số bước bằng BFS thường.** Đường ít bước nhất có thể chứa một bước rất dốc. BFS chỉ đúng khi nó nằm trong cách tìm nhị phân, với ngưỡng cố định.
- **Trả đáp án lúc đẩy vào heap.** Lúc đẩy ô đích vào heap, có thể vẫn còn một đường tốt hơn chưa được xét. Chỉ trả khi lấy đích ra.
- **Không bỏ bản ghi cũ.** Một ô có thể nằm trong heap nhiều lần với các giá khác nhau. Dòng `if (effort > best[cell]) continue` bỏ bản ghi đã lỗi thời. Thiếu nó vẫn đúng nhưng chậm hơn.
- **Quên lưới một ô.** Kruskal không có cạnh nào để nối, nên vòng lặp không bao giờ chạy tới câu trả về. Kiểm `last === 0` trước.
- **Heap trong từng ngôn ngữ.**
  - JavaScript không có sẵn heap, nên file tự viết.
  - Python `heapq` là min-heap trên tuple, so phần tử đầu trước.
  - Go cần cài đủ năm phương thức cho `container/heap`.
  - Java `PriorityQueue` cần bộ so sánh. Dùng `Integer.compare` thay vì `a[0] - b[0]` để không tràn số khi giá lớn.
  - PHP `SplPriorityQueue` lấy ưu tiên **lớn nhất** trước, nên file lưu `-effort`.
  - Rust `BinaryHeap` cũng là max-heap, nên bọc phần tử trong `Reverse`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao Dijkstra vẫn đúng khi đổi phép cộng thành max?
> Cả hai phép đều không làm giá giảm khi đi thêm một bước. Ô chưa chốt đầu tiên trên một đường tốt hơn sẽ có giá nhỏ hơn ô đang lấy, nên heap đã lấy nó trước. Vậy không có đường tốt hơn, và giá lúc lấy ra là cuối cùng.

> [!question]- Vì sao `ok(k)` là vị từ đơn điệu?
> Một đường chỉ dùng bước chênh ≤ k thì cũng chỉ dùng bước chênh ≤ k + 1. Đúng ở k kéo theo đúng ở mọi ngưỡng lớn hơn.

> [!question]- Kruskal dừng ở cạnh có bước chênh w. Vì sao không có đường nào tốt hơn w?
> Ngay trước khi nối cạnh đó, mọi cạnh thoải hơn w đã được nối mà hai góc vẫn chưa thông. Một đường có công sức nhỏ hơn w chỉ dùng các cạnh thoải hơn w, nên nó đã phải nối hai góc từ trước.

> [!question]- Đường tốt nhất có thể đi lại một ô hai lần không?
> Đi lại một ô không bao giờ làm bước dốc nhất giảm, nên luôn có một đường tốt nhất không lặp ô. Cả ba cách đều chỉ quan tâm ô nào tới được với giá nào, nên không cần cấm lặp ô.

## Tham khảo

- [Path With Minimum Effort (LeetCode 1631)](https://leetcode.com/problems/path-with-minimum-effort/)
- E. W. Dijkstra, [A note on two problems in connexion with graphs](https://doi.org/10.1007/BF01386390), Numerische Mathematik 1, 1959
- Sedgewick và Wayne, [Minimum Spanning Trees](https://algs4.cs.princeton.edu/43mst/), Algorithms 4th ed.
