---
title: "Build a Matrix With Conditions"
description: "Đặt các số 1..k vào ma trận k × k theo các điều kiện trên dưới và trái phải bằng hai lần sắp xếp topo độc lập, một cho hàng và một cho cột."
date: 2026-12-05
tags: [algorithms, neetcode, graph, topological-sort, matrix]
type: problem
lc: 2392
level: advanced
draft: false
sources:
  - https://leetcode.com/problems/build-a-matrix-with-conditions/
  - https://en.wikipedia.org/wiki/Topological_sorting
  - https://algs4.cs.princeton.edu/42digraph/
---

> [!tldr] Đọc nhanh
> - Mỗi số 1..k xuất hiện **đúng một lần** trong ma trận `k × k`. Có thể cho mỗi số một hàng riêng và một cột riêng, như đặt `k` quân xe không ăn nhau trên bàn cờ.
> - Khi đó điều kiện về hàng và điều kiện về cột **không ảnh hưởng nhau**. Hàng của mỗi số lấy từ một [[concepts/topological-sort|thứ tự topo]] của `rowConditions`, cột lấy từ một thứ tự topo của `colConditions`.
> - Nếu một trong hai bộ điều kiện có vòng (`1` trên `2`, `2` trên `3`, `3` trên `1`) thì không có ma trận nào thỏa. Trả `[]`.
> - Hai cách tìm thứ tự topo cho cùng kết quả: Kahn (đếm [[concepts/in-degree|bậc vào]]) và [[concepts/three-color-dfs|DFS ba màu]].
> - Đáp án không duy nhất, nên khi tự kiểm, hãy kiểm từng điều kiện thay vì so với một ma trận cố định.

> [!info] Bối cảnh
> Bài LeetCode 2392 (Hard), thuộc [[posts/2026-11-26-neetcode-topological-sort|ga 3: Sắp xếp topo]] trên **tuyến NeetCode: Đồ thị**. [[problems/course-schedule-ii|Course Schedule II]] dựng một thứ tự topo. Bài này dựng hai thứ tự topo rồi ghép chúng thành tọa độ. Bạn chỉ cần biết mảng hai chiều và hàng đợi.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Điều kiện hàng** `[a, b]`: số `a` nằm ở một hàng **cao hơn hẳn** hàng của số `b`, tức chỉ số hàng của `a` nhỏ hơn hẳn của `b`.
> - **Điều kiện cột** `[a, b]`: chỉ số cột của `a` nhỏ hơn hẳn của `b`.
> - **[[concepts/precedence-constraint|Ràng buộc thứ tự]]**: một lời dặn "cái này phải đứng trước cái kia". Một bộ ràng buộc như vậy thỏa được khi và chỉ khi đồ thị của nó là [[concepts/directed-acyclic-graph|DAG]].
> - **Ma trận hoán vị**: ma trận mà mỗi hàng và mỗi cột có đúng một ô khác 0.

## Hình dung trước: xếp chỗ cho một bức ảnh tập thể

Thợ ảnh xếp `k` người lên một lưới `k × k`. Mỗi người đứng ở một hàng riêng và một cột riêng. Có hai xấp giấy dặn dò: xấp "A đứng cao hơn B" và xấp "A đứng bên trái B". Thợ ảnh xếp thứ tự trên dưới theo xấp thứ nhất, xếp thứ tự trái phải theo xấp thứ hai, rồi đặt mỗi người vào ô giao của hàng và cột của mình.

| Đời thường | Khái niệm |
|---|---|
| Lời dặn "A cao hơn B" | `rowConditions`, cạnh `a → b` |
| Lời dặn "A bên trái B" | `colConditions`, cạnh `a → b` |
| Xếp mọi người từ trên xuống theo lời dặn | thứ tự topo của đồ thị hàng |
| Xếp mọi người từ trái sang theo lời dặn | thứ tự topo của đồ thị cột |
| Mỗi người một hàng, một cột riêng | ô `(row[x], col[x])` |
| Lời dặn vòng tròn: A cao hơn B, B cao hơn A | đồ thị có vòng, trả `[]` |

```mermaid
flowchart TB
  R["rowConditions"] --> RO["thứ tự hàng<br/>(topo hoặc vòng)"]
  C["colConditions"] --> CO["thứ tự cột<br/>(topo hoặc vòng)"]
  RO ~~~ CO
  RO --> M["có vòng ở bên nào?"]
  CO --> M
  M -->|"có"| E["trả []"]
  M -->|"không"| P["đặt x vào ô<br/>(row[x], col[x])"]
```

## Vấn đề: một ma trận thỏa mọi lời dặn

Cho số nguyên `k` với 2 ≤ `k` ≤ 400, cùng hai danh sách `rowConditions` và `colConditions`. Mỗi danh sách có từ 1 đến 10⁴ cặp `[a, b]`, với 1 ≤ `a`, `b` ≤ `k` và `a ≠ b`. Các cặp có thể trùng nhau. Hãy dựng một ma trận `k × k` chứa mỗi số từ 1 đến `k` đúng một lần, các ô còn lại bằng 0, sao cho:

- với mỗi `[a, b]` trong `rowConditions`, hàng của `a` nằm trên hẳn hàng của `b`;
- với mỗi `[a, b]` trong `colConditions`, cột của `a` nằm bên trái hẳn cột của `b`.

Nếu không dựng được thì trả ma trận rỗng. Nếu có nhiều ma trận thỏa thì trả cái nào cũng được.

Ví dụ của mình: `k = 3`, điều kiện hàng `[1, 2]`, `[3, 2]`, điều kiện cột `[2, 1]`, `[3, 2]`. Thứ tự hàng có thể là 1, 3, 2, thứ tự cột là 3, 2, 1. Vậy 1 ở ô (0, 2), 3 ở ô (1, 0), 2 ở ô (2, 1).

## Cơ chế

### Vì sao tách được hàng và cột

Lúc đầu mình nghĩ phải tìm vị trí cho các số trong một không gian hai chiều, và hàng với cột sẽ ràng buộc lẫn nhau. Thực ra ma trận có `k × k` ô mà chỉ có `k` số, nên luôn có thể cho mỗi số một hàng riêng và một cột riêng. Khi đó:

- Mọi điều kiện hàng chỉ đọc chỉ số hàng, nên chỉ cần một cách đánh số hàng 0..k−1 sao cho mỗi `[a, b]` có `row[a] < row[b]`. Đó đúng là một thứ tự topo của đồ thị hàng.
- Mọi điều kiện cột chỉ đọc chỉ số cột, nên cột lấy từ một thứ tự topo riêng của đồ thị cột.
- Hai cách đánh số không dính gì tới nhau, và vì mỗi số có hàng riêng, cột riêng nên không có hai số nào rơi vào cùng một ô.

Ngược lại, nếu đồ thị hàng có vòng `a₁ → a₂ → … → a₁` thì ta cần `row[a₁] < row[a₂] < … < row[a₁]`, điều không thể xảy ra, dù có cho các số dùng chung hàng hay không. Vậy "có vòng" tương đương với "không có đáp án". Một cách vét cạn kiểu thử mọi hoán vị hàng sẽ tốn k! bước, nên mình không viết nó ra.

### Cách 1: Kahn cho mỗi chiều

Đếm bậc vào của từng số 1..k, cho các số có bậc vào 0 vào hàng đợi, lấy ra lần lượt và giảm bậc vào của các số đứng sau. Nếu lấy ra được ít hơn `k` số thì có vòng. Mỗi lần sắp xếp tốn O(k + m), với `m` là số điều kiện. Dựng ma trận tốn O(k²), tức 1,6·10⁵ ô khi `k` = 400. Đây là phần tốn nhất.

### Cách 2: DFS ba màu cho mỗi chiều

Tô trắng mọi đỉnh. Khi bắt đầu thăm một đỉnh thì tô xám, khi thăm xong mọi hàng xóm thì tô đen và ghi nó vào danh sách "đã xong". Gặp một hàng xóm đang xám nghĩa là quay lại một đỉnh trên đường đi hiện tại, tức có vòng. Đảo danh sách "đã xong" thì được thứ tự topo. Code dùng ngăn xếp tự quản thay vì đệ quy. Với `k` = 400 thì đệ quy cũng không tràn, nhưng cách tự quản dùng được cho mọi ngôn ngữ mà không phải lo giới hạn.

```mermaid
flowchart TB
  A["đỉnh x đang xám,<br/>xét hàng xóm y"] --> B["y xám?"]
  B -->|"có"| V["có vòng: trả rỗng"]
  B -->|"không"| C["y trắng?"]
  C -->|"có"| D["tô y xám,<br/>đẩy y lên ngăn xếp"]
  C -->|"không, y đen"| E["bỏ qua y"]
```

Cả hai cách đều tốn O(k² + m_hàng + m_cột) thời gian và O(k² + m) bộ nhớ, tính cả ma trận kết quả.

## Ví dụ chạy được

[TypeScript](../code/neetcode-build-a-matrix-with-conditions/solution.ts) · [Python](../code/neetcode-build-a-matrix-with-conditions/solution.py) · [Go](../code/neetcode-build-a-matrix-with-conditions/solution.go) · [Java](../code/neetcode-build-a-matrix-with-conditions/solution.java) · [JavaScript](../code/neetcode-build-a-matrix-with-conditions/solution.js) · [PHP](../code/neetcode-build-a-matrix-with-conditions/solution.php) · [Rust](../code/neetcode-build-a-matrix-with-conditions/solution.rs)

Mỗi file chạy cả hai cách trên bảy ca:
- ví dụ ở trên;
- vòng trong điều kiện hàng, có thêm một điều kiện trùng;
- vòng trong điều kiện cột;
- cùng một điều kiện lặp ba lần;
- một điều kiện hàng và một điều kiện cột ngược chiều nhau;
- `k` = 400 với 10⁴ điều kiện hàng lặp lại;
- `k` = 400 với một vòng dài 400 ở cột.

Hàm `valid` kiểm ma trận trả về: đúng kích thước, mỗi số có mặt đúng một lần và mọi điều kiện đều thỏa.

```ts
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
function orderByKahn(k: number, conditions: number[][]): number[] | null {
  const next: number[][] = Array.from({ length: k + 1 }, () => [])
  const indegree = new Array<number>(k + 1).fill(0)
  for (const [a, b] of conditions) {
    next[a].push(b)
    indegree[b]++
  }
  const order: number[] = []
  for (let x = 1; x <= k; x++) if (indegree[x] === 0) order.push(x)
  for (let head = 0; head < order.length; head++) {
    for (const y of next[order[head]]) {
      if (--indegree[y] === 0) order.push(y)
    }
  }
  return order.length === k ? order : null
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
function orderByDfs(k: number, conditions: number[][]): number[] | null {
  const next: number[][] = Array.from({ length: k + 1 }, () => [])
  for (const [a, b] of conditions) next[a].push(b)
  const color = new Array<number>(k + 1).fill(0) // 0 trắng, 1 xám, 2 đen
  const done: number[] = []
  // Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
  for (let s = 1; s <= k; s++) {
    if (color[s] !== 0) continue
    const stack: [number, number][] = [[s, 0]]
    color[s] = 1
    while (stack.length > 0) {
      const top = stack[stack.length - 1]
      const [x, i] = top
      if (i < next[x].length) {
        top[1]++
        const y = next[x][i]
        if (color[y] === 1) return null
        if (color[y] === 0) {
          color[y] = 1
          stack.push([y, 0])
        }
      } else {
        color[x] = 2
        done.push(x)
        stack.pop()
      }
    }
  }
  return done.reverse()
}

function buildWith(order: typeof orderByKahn) {
  return (k: number, rowConditions: number[][], colConditions: number[][]): number[][] => {
    const rows = order(k, rowConditions)
    const cols = order(k, colConditions)
    if (rows === null || cols === null) return []
    const row = new Array<number>(k + 1)
    const col = new Array<number>(k + 1)
    rows.forEach((x, i) => (row[x] = i))
    cols.forEach((x, j) => (col[x] = j))
    const matrix = Array.from({ length: k }, () => new Array<number>(k).fill(0))
    for (let x = 1; x <= k; x++) matrix[row[x]][col[x]] = x
    return matrix
  }
}

const buildMatrix = buildWith(orderByKahn)
const buildMatrixByDfs = buildWith(orderByDfs)
```

```python
# Kahn: trả về thứ tự topo của 1..k, hoặc None nếu điều kiện tạo vòng.
def order_by_kahn(k, conditions):
    nxt = [[] for _ in range(k + 1)]
    indegree = [0] * (k + 1)
    for a, b in conditions:
        nxt[a].append(b)
        indegree[b] += 1
    queue = deque(x for x in range(1, k + 1) if indegree[x] == 0)
    order = []
    while queue:
        x = queue.popleft()
        order.append(x)
        for y in nxt[x]:
            indegree[y] -= 1
            if indegree[y] == 0:
                queue.append(y)
    return order if len(order) == k else None


# DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
def order_by_dfs(k, conditions):
    nxt = [[] for _ in range(k + 1)]
    for a, b in conditions:
        nxt[a].append(b)
    color = [0] * (k + 1)  # 0 trắng, 1 xám, 2 đen
    done = []
    # Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
    for s in range(1, k + 1):
        if color[s]:
            continue
        color[s] = 1
        stack = [[s, 0]]
        while stack:
            top = stack[-1]
            x, i = top
            if i < len(nxt[x]):
                top[1] += 1
                y = nxt[x][i]
                if color[y] == 1:
                    return None
                if color[y] == 0:
                    color[y] = 1
                    stack.append([y, 0])
            else:
                color[x] = 2
                done.append(x)
                stack.pop()
    return done[::-1]


def build_with(order):
    def build(k, row_conditions, col_conditions):
        rows = order(k, row_conditions)
        cols = order(k, col_conditions)
        if rows is None or cols is None:
            return []
        row = {x: i for i, x in enumerate(rows)}
        col = {x: j for j, x in enumerate(cols)}
        matrix = [[0] * k for _ in range(k)]
        for x in range(1, k + 1):
            matrix[row[x]][col[x]] = x
        return matrix

    return build


build_matrix = build_with(order_by_kahn)
build_matrix_by_dfs = build_with(order_by_dfs)
```

```go
// Kahn: trả về thứ tự topo của 1..k, hoặc nil nếu điều kiện tạo vòng.
func orderByKahn(k int, conditions [][]int) []int {
	next := make([][]int, k+1)
	indegree := make([]int, k+1)
	for _, c := range conditions {
		next[c[0]] = append(next[c[0]], c[1])
		indegree[c[1]]++
	}
	order := []int{}
	for x := 1; x <= k; x++ {
		if indegree[x] == 0 {
			order = append(order, x)
		}
	}
	for head := 0; head < len(order); head++ {
		for _, y := range next[order[head]] {
			indegree[y]--
			if indegree[y] == 0 {
				order = append(order, y)
			}
		}
	}
	if len(order) < k {
		return nil
	}
	return order
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
func orderByDfs(k int, conditions [][]int) []int {
	next := make([][]int, k+1)
	for _, c := range conditions {
		next[c[0]] = append(next[c[0]], c[1])
	}
	color := make([]int, k+1) // 0 trắng, 1 xám, 2 đen
	done := []int{}
	type frame struct{ x, i int }
	// Tự giữ ngăn xếp: mỗi khung là (đỉnh, chỉ số hàng xóm kế tiếp).
	for s := 1; s <= k; s++ {
		if color[s] != 0 {
			continue
		}
		color[s] = 1
		stack := []frame{{s, 0}}
		for len(stack) > 0 {
			top := &stack[len(stack)-1]
			if top.i < len(next[top.x]) {
				y := next[top.x][top.i]
				top.i++
				if color[y] == 1 {
					return nil
				}
				if color[y] == 0 {
					color[y] = 1
					stack = append(stack, frame{y, 0})
				}
			} else {
				color[top.x] = 2
				done = append(done, top.x)
				stack = stack[:len(stack)-1]
			}
		}
	}
	for i, j := 0, len(done)-1; i < j; i, j = i+1, j-1 {
		done[i], done[j] = done[j], done[i]
	}
	return done
}

func buildWith(order func(int, [][]int) []int) func(int, [][]int, [][]int) [][]int {
	return func(k int, rowConditions, colConditions [][]int) [][]int {
		rows, cols := order(k, rowConditions), order(k, colConditions)
		if rows == nil || cols == nil {
			return [][]int{}
		}
		row, col := make([]int, k+1), make([]int, k+1)
		for i, x := range rows {
			row[x] = i
		}
		for j, x := range cols {
			col[x] = j
		}
		matrix := make([][]int, k)
		for i := range matrix {
			matrix[i] = make([]int, k)
		}
		for x := 1; x <= k; x++ {
			matrix[row[x]][col[x]] = x
		}
		return matrix
	}
}

var buildMatrix = buildWith(orderByKahn)
var buildMatrixByDfs = buildWith(orderByDfs)
```

```java
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
static int[] orderByKahn(int k, int[][] conditions) {
    List<List<Integer>> next = new ArrayList<>();
    for (int i = 0; i <= k; i++) next.add(new ArrayList<>());
    int[] indegree = new int[k + 1];
    for (int[] c : conditions) {
        next.get(c[0]).add(c[1]);
        indegree[c[1]]++;
    }
    int[] order = new int[k];
    int tail = 0;
    for (int x = 1; x <= k; x++) if (indegree[x] == 0) order[tail++] = x;
    for (int head = 0; head < tail; head++)
        for (int y : next.get(order[head]))
            if (--indegree[y] == 0) order[tail++] = y;
    return tail == k ? order : null;
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
static int[] orderByDfs(int k, int[][] conditions) {
    List<List<Integer>> next = new ArrayList<>();
    for (int i = 0; i <= k; i++) next.add(new ArrayList<>());
    for (int[] c : conditions) next.get(c[0]).add(c[1]);
    int[] color = new int[k + 1]; // 0 trắng, 1 xám, 2 đen
    int[] order = new int[k];
    int filled = k; // điền từ cuối mảng lên = đảo danh sách "xong"
    // Tự giữ ngăn xếp: mỗi phần tử là {đỉnh, chỉ số hàng xóm kế tiếp}.
    for (int s = 1; s <= k; s++) {
        if (color[s] != 0) continue;
        color[s] = 1;
        Deque<int[]> stack = new ArrayDeque<>();
        stack.push(new int[] {s, 0});
        while (!stack.isEmpty()) {
            int[] top = stack.peek();
            int x = top[0];
            if (top[1] < next.get(x).size()) {
                int y = next.get(x).get(top[1]++);
                if (color[y] == 1) return null;
                if (color[y] == 0) {
                    color[y] = 1;
                    stack.push(new int[] {y, 0});
                }
            } else {
                color[x] = 2;
                order[--filled] = x;
                stack.pop();
            }
        }
    }
    return order;
}

static int[][] buildWith(BiFunction<Integer, int[][], int[]> order, int k, int[][] rowConditions, int[][] colConditions) {
    int[] rows = order.apply(k, rowConditions), cols = order.apply(k, colConditions);
    if (rows == null || cols == null) return new int[0][0];
    int[] row = new int[k + 1], col = new int[k + 1];
    for (int i = 0; i < k; i++) row[rows[i]] = i;
    for (int j = 0; j < k; j++) col[cols[j]] = j;
    int[][] matrix = new int[k][k];
    for (int x = 1; x <= k; x++) matrix[row[x]][col[x]] = x;
    return matrix;
}

static int[][] buildMatrix(int k, int[][] rowConditions, int[][] colConditions) {
    return buildWith(solution::orderByKahn, k, rowConditions, colConditions);
}

static int[][] buildMatrixByDfs(int k, int[][] rowConditions, int[][] colConditions) {
    return buildWith(solution::orderByDfs, k, rowConditions, colConditions);
}
```

```javascript
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
function orderByKahn(k, conditions) {
  const next = Array.from({ length: k + 1 }, () => [])
  const indegree = new Array(k + 1).fill(0)
  for (const [a, b] of conditions) {
    next[a].push(b)
    indegree[b]++
  }
  const order = []
  for (let x = 1; x <= k; x++) if (indegree[x] === 0) order.push(x)
  for (let head = 0; head < order.length; head++) {
    for (const y of next[order[head]]) {
      if (--indegree[y] === 0) order.push(y)
    }
  }
  return order.length === k ? order : null
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
function orderByDfs(k, conditions) {
  const next = Array.from({ length: k + 1 }, () => [])
  for (const [a, b] of conditions) next[a].push(b)
  const color = new Array(k + 1).fill(0) // 0 trắng, 1 xám, 2 đen
  const done = []
  // Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
  for (let s = 1; s <= k; s++) {
    if (color[s] !== 0) continue
    const stack = [[s, 0]]
    color[s] = 1
    while (stack.length > 0) {
      const top = stack[stack.length - 1]
      const [x, i] = top
      if (i < next[x].length) {
        top[1]++
        const y = next[x][i]
        if (color[y] === 1) return null
        if (color[y] === 0) {
          color[y] = 1
          stack.push([y, 0])
        }
      } else {
        color[x] = 2
        done.push(x)
        stack.pop()
      }
    }
  }
  return done.reverse()
}

function buildWith(order) {
  return (k, rowConditions, colConditions) => {
    const rows = order(k, rowConditions)
    const cols = order(k, colConditions)
    if (rows === null || cols === null) return []
    const row = new Array(k + 1)
    const col = new Array(k + 1)
    rows.forEach((x, i) => (row[x] = i))
    cols.forEach((x, j) => (col[x] = j))
    const matrix = Array.from({ length: k }, () => new Array(k).fill(0))
    for (let x = 1; x <= k; x++) matrix[row[x]][col[x]] = x
    return matrix
  }
}

const buildMatrix = buildWith(orderByKahn)
const buildMatrixByDfs = buildWith(orderByDfs)
```

```php
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
function orderByKahn(int $k, array $conditions): ?array {
    $next = array_fill(1, $k, []);
    $indegree = array_fill(1, $k, 0);
    foreach ($conditions as [$a, $b]) {
        $next[$a][] = $b;
        $indegree[$b]++;
    }
    $order = [];
    for ($x = 1; $x <= $k; $x++) if ($indegree[$x] === 0) $order[] = $x;
    for ($head = 0; $head < count($order); $head++) {
        foreach ($next[$order[$head]] as $y) {
            if (--$indegree[$y] === 0) $order[] = $y;
        }
    }
    return count($order) === $k ? $order : null;
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
function orderByDfs(int $k, array $conditions): ?array {
    $next = array_fill(1, $k, []);
    foreach ($conditions as [$a, $b]) $next[$a][] = $b;
    $color = array_fill(1, $k, 0); // 0 trắng, 1 xám, 2 đen
    $done = [];
    // Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
    for ($s = 1; $s <= $k; $s++) {
        if ($color[$s] !== 0) continue;
        $color[$s] = 1;
        $stack = [[$s, 0]];
        while ($stack) {
            $top = count($stack) - 1;
            [$x, $i] = $stack[$top];
            if ($i < count($next[$x])) {
                $stack[$top][1]++; // sửa thẳng trong mảng: $stack[$top] là bản sao nếu gán ra biến
                $y = $next[$x][$i];
                if ($color[$y] === 1) return null;
                if ($color[$y] === 0) {
                    $color[$y] = 1;
                    $stack[] = [$y, 0];
                }
            } else {
                $color[$x] = 2;
                $done[] = $x;
                array_pop($stack);
            }
        }
    }
    return array_reverse($done);
}

function buildWith(callable $order, int $k, array $rowConditions, array $colConditions): array {
    $rows = $order($k, $rowConditions);
    $cols = $order($k, $colConditions);
    if ($rows === null || $cols === null) return [];
    $row = array_flip($rows);
    $col = array_flip($cols);
    $matrix = array_fill(0, $k, array_fill(0, $k, 0));
    for ($x = 1; $x <= $k; $x++) $matrix[$row[$x]][$col[$x]] = $x;
    return $matrix;
}

function buildMatrix(int $k, array $rowConditions, array $colConditions): array {
    return buildWith('orderByKahn', $k, $rowConditions, $colConditions);
}

function buildMatrixByDfs(int $k, array $rowConditions, array $colConditions): array {
    return buildWith('orderByDfs', $k, $rowConditions, $colConditions);
}
```

```rust
// Kahn: trả về thứ tự topo của 1..k, hoặc None nếu điều kiện tạo vòng.
fn order_by_kahn(k: usize, conditions: &[Vec<i32>]) -> Option<Vec<usize>> {
    let mut next = vec![Vec::new(); k + 1];
    let mut indegree = vec![0; k + 1];
    for c in conditions {
        next[c[0] as usize].push(c[1] as usize);
        indegree[c[1] as usize] += 1;
    }
    let mut queue: VecDeque<usize> = (1..=k).filter(|&x| indegree[x] == 0).collect();
    let mut order = Vec::with_capacity(k);
    while let Some(x) = queue.pop_front() {
        order.push(x);
        for &y in &next[x] {
            indegree[y] -= 1;
            if indegree[y] == 0 {
                queue.push_back(y);
            }
        }
    }
    (order.len() == k).then_some(order)
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
fn order_by_dfs(k: usize, conditions: &[Vec<i32>]) -> Option<Vec<usize>> {
    let mut next = vec![Vec::new(); k + 1];
    for c in conditions {
        next[c[0] as usize].push(c[1] as usize);
    }
    let mut color = vec![0u8; k + 1]; // 0 trắng, 1 xám, 2 đen
    let mut done = Vec::with_capacity(k);
    // Tự giữ ngăn xếp: mỗi phần tử là (đỉnh, chỉ số hàng xóm kế tiếp).
    for s in 1..=k {
        if color[s] != 0 {
            continue;
        }
        color[s] = 1;
        let mut stack = vec![(s, 0usize)];
        while let Some(&(x, i)) = stack.last() {
            if i < next[x].len() {
                stack.last_mut().unwrap().1 += 1;
                let y = next[x][i];
                if color[y] == 1 {
                    return None;
                }
                if color[y] == 0 {
                    color[y] = 1;
                    stack.push((y, 0));
                }
            } else {
                color[x] = 2;
                done.push(x);
                stack.pop();
            }
        }
    }
    done.reverse();
    Some(done)
}

type Order = fn(usize, &[Vec<i32>]) -> Option<Vec<usize>>;

fn build_with(order: Order, k: i32, row_conditions: &[Vec<i32>], col_conditions: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let k = k as usize;
    let (Some(rows), Some(cols)) = (order(k, row_conditions), order(k, col_conditions)) else {
        return vec![];
    };
    let mut row = vec![0; k + 1];
    let mut col = vec![0; k + 1];
    for (i, &x) in rows.iter().enumerate() {
        row[x] = i;
    }
    for (j, &x) in cols.iter().enumerate() {
        col[x] = j;
    }
    let mut matrix = vec![vec![0; k]; k];
    for x in 1..=k {
        matrix[row[x]][col[x]] = x as i32;
    }
    matrix
}

fn build_matrix(k: i32, row_conditions: Vec<Vec<i32>>, col_conditions: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    build_with(order_by_kahn, k, &row_conditions, &col_conditions)
}

fn build_matrix_by_dfs(k: i32, row_conditions: Vec<Vec<i32>>, col_conditions: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    build_with(order_by_dfs, k, &row_conditions, &col_conditions)
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Nghĩ rằng hàng và cột ràng buộc nhau.** Vì có `k²` ô cho `k` số, luôn có thể cho mỗi số một hàng riêng và một cột riêng. Hai bài toán sắp xếp tách hẳn nhau.
- **Quên các số không có điều kiện nào.** Một số không xuất hiện trong điều kiện vẫn phải có mặt trong ma trận. Kahn phải khởi đầu từ mọi số 1..k có bậc vào 0, không chỉ các số xuất hiện trong danh sách điều kiện.
- **Lọc điều kiện trùng ở một phía.** Nếu thêm cạnh trùng vào danh sách kề nhưng chỉ đếm bậc vào một lần (hoặc ngược lại), bậc vào sẽ âm hoặc không bao giờ về 0. Đếm cả hai phía như nhau thì cạnh trùng vô hại.
- **Chỉ số lệch một.** Các số đi từ 1 đến `k`, nên mảng bậc vào và danh sách kề có kích thước `k + 1`.
- **Trả `[[]]` thay vì `[]`.** Ma trận rỗng là danh sách không có hàng nào.
- **Theo từng ngôn ngữ.**
  - Trong Go, `top := &stack[len(stack)-1]` trỏ vào mảng nền của slice. Một lần `append` sau đó có thể chuyển slice sang mảng mới, nên phải cập nhật `top.i` **trước** khi `append`.
  - Trong PHP, `$top = $stack[$i]` tạo một bản sao, nên phải sửa thẳng `$stack[$i][1]++`.
  - Bản Java điền thứ tự từ cuối mảng lên, thay cho việc đảo danh sách.
  - Bản Rust dùng `let … else` để trả rỗng ngay khi một trong hai chiều có vòng.

## Câu hỏi tự kiểm tra

> [!question]- Nếu đề cho phép hai số nằm chung một hàng thì có tìm được đáp án trong trường hợp có vòng không?
> Không. Điều kiện là "nằm trên hẳn", nên một vòng `a₁ → a₂ → … → a₁` vẫn đòi `row[a₁] < row[a₁]`. Cho phép dùng chung hàng không cứu được.

> [!question]- Vì sao ma trận kết quả luôn có đúng một số khác 0 trên mỗi hàng và mỗi cột?
> Thứ tự topo của hàng là một hoán vị của 1..k, nên mỗi chỉ số hàng 0..k−1 được gán cho đúng một số. Cột cũng vậy. Ma trận vì thế là một ma trận hoán vị.

> [!question]- Phần nào chiếm nhiều thời gian nhất khi `k` = 400 và có 2·10⁴ điều kiện?
> Việc khởi tạo ma trận `k × k`, khoảng 1,6·10⁵ ô. Hai lần sắp xếp topo chỉ tốn khoảng k + m ≈ 10⁴ bước mỗi lần.

## Tham khảo

- [Build a Matrix With Conditions (LeetCode 2392)](https://leetcode.com/problems/build-a-matrix-with-conditions/)
- [Topological sorting (Wikipedia)](https://en.wikipedia.org/wiki/Topological_sorting)
- [Directed graphs, Algorithms 4th ed. (Sedgewick, Wayne)](https://algs4.cs.princeton.edu/42digraph/)
