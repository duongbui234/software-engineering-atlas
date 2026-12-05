---
title: "Course Schedule IV"
description: "Trả lời hàng loạt câu hỏi \"môn u có phải học trước môn v không\" bằng cách lập sẵn bảng bao đóng bắc cầu theo thứ tự topo."
date: 2026-12-05
tags: [algorithms, neetcode, graph, topological-sort]
type: problem
lc: 1462
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/course-schedule-iv/
  - https://en.wikipedia.org/wiki/Transitive_closure
  - https://en.wikipedia.org/wiki/Floyd%E2%80%93Warshall_algorithm
  - https://algs4.cs.princeton.edu/42digraph/TransitiveClosure.java.html
---

> [!tldr] Đọc nhanh
> - Điều kiện `[a, b]` ở bài này nghĩa là **học `a` trước `b`**, nên cạnh đi từ `a` sang `b`. Chiều này **ngược** với [[problems/course-schedule|Course Schedule]] (LC 207).
> - Câu hỏi `(u, v)` là "từ `u` có đi theo cạnh tới được `v` không". Trả lời cho mọi cặp chính là tính [[concepts/transitive-closure|bao đóng bắc cầu]] của đồ thị.
> - Chạy DFS riêng cho từng câu hỏi tốn O(q·(n + e)). Lập bảng một lần rồi tra trong O(1) thì rẻ hơn khi có tới 10⁴ câu hỏi.
> - Có hai cách lập bảng: Floyd–Warshall trong O(n³), hoặc đi theo [[concepts/topological-sort|thứ tự topo]] và cho mỗi môn **thừa hưởng** tập môn tiên quyết của môn đứng trước nó.
> - Trên đồ thị đầy đủ 100 môn và 10⁴ câu hỏi, DFS từng câu mất khoảng 10 ms, còn hai cách lập bảng chỉ mất khoảng 1 ms.

> [!info] Bối cảnh
> Bài LeetCode 1462 (Medium), thuộc [[posts/2026-11-26-neetcode-topological-sort|ga 3: Sắp xếp topo]] trên **tuyến NeetCode: Đồ thị**. [[problems/course-schedule|Course Schedule]] hỏi "có học hết được không", [[problems/course-schedule-ii|Course Schedule II]] hỏi "học theo thứ tự nào". Bài này hỏi về quan hệ giữa từng cặp môn, kể cả quan hệ gián tiếp qua nhiều môn khác. Bạn chỉ cần biết mảng hai chiều và hàng đợi. Phần còn lại được giải thích trong bài.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Cạnh có hướng** `a → b`: mũi tên một chiều, "xong `a` thì mới tới `b`".
> - **Tới được** (reachable): có một chuỗi mũi tên nối từ `u` sang `v`, dài bao nhiêu cũng được.
> - **[[concepts/directed-acyclic-graph|DAG]]**: đồ thị có hướng không có vòng. Đề bảo đảm điều này.
> - **[[concepts/in-degree|Bậc vào]]**: số mũi tên chỉ vào một đỉnh. Thuật toán Kahn lấy dần các đỉnh có bậc vào 0.
> - **Bitset**: một dãy bit dùng làm tập hợp, bit thứ `i` bật nghĩa là phần tử `i` có trong tập. Xem [[concepts/bitmask|Bitmask]].

## Hình dung trước: tra gia phả

Gia phả là một đồ thị có hướng: mỗi mũi tên đi từ cha mẹ xuống con. Câu hỏi "ông X có phải tổ tiên của cháu Y không" giống hệt câu hỏi "môn `u` có phải học trước môn `v` không". Có thể lần ngược gia phả mỗi lần có người hỏi, hoặc lập sẵn cho mỗi người một danh sách tổ tiên rồi chỉ việc tra.

| Đời thường | Khái niệm |
|---|---|
| Cha mẹ trực tiếp | một điều kiện `[a, b]`, cạnh `a → b` |
| Tổ tiên, kể cả nhiều đời | `u` tới được `v`, [[concepts/transitive-closure\|bao đóng bắc cầu]] |
| Có người hỏi thì mới lần gia phả | DFS cho từng câu hỏi |
| Bảng "ai là tổ tiên của ai" lập sẵn | ma trận `reach` hoặc `before` |
| Đời trước ghi xong rồi mới tới đời sau | [[concepts/topological-sort\|thứ tự topo]] |
| Con chép danh sách tổ tiên của cha mẹ, thêm chính cha mẹ | `before[b] ∪= before[a] ∪ {a}` |

```mermaid
flowchart TB
  A["môn 0"] --> B["môn 1"]
  B --> C["môn 2"]
  D["môn 3"] --> C
  C --> E["before[2] = {0, 1, 3}<br/>vì 2 chép từ 1 và 3"]
```

## Vấn đề: hỏi nhiều lần, đừng tìm lại từ đầu

Có `n` môn, đánh số từ 0 đến `n − 1`, với 2 ≤ `n` ≤ 100. Mỗi điều kiện `[a, b]` nghĩa là phải học `a` trước `b`. Số điều kiện đi từ 0 đến n(n − 1)/2, các cặp không trùng nhau và đề bảo đảm không có vòng. Có từ 1 đến 10⁴ câu hỏi `[u, v]` với `u ≠ v`. Câu nào cũng hỏi `u` có phải môn tiên quyết của `v` không, trực tiếp hoặc gián tiếp. Trả về một mảng đúng/sai theo thứ tự câu hỏi.

Ví dụ của mình: 4 môn, điều kiện `[0, 1]`, `[1, 2]`, `[3, 2]`. Câu `(0, 2)` đúng vì 0 → 1 → 2. Câu `(2, 0)` sai vì mũi tên chỉ đi một chiều. Câu `(3, 1)` sai vì 3 và 1 cùng dẫn tới 2 nhưng không môn nào dẫn tới môn kia.

Mình từng nghĩ chỉ cần trả lời từng câu bằng một lượt tìm kiếm. Cách đó đúng, nhưng 10⁴ câu hỏi trên 100 môn khiến cùng một đoạn đồ thị bị đi lại hàng nghìn lần.

## Cơ chế

### Cách 1: DFS cho từng câu hỏi

Với câu `(u, v)`, đi từ `u` theo các mũi tên bằng một ngăn xếp, đánh dấu đỉnh đã thăm, và dừng ngay khi gặp `v`. Mỗi câu tốn O(n + e), cả bài tốn O(q·(n + e)). Với đồ thị đầy đủ 100 đỉnh, e = 4 950, nên trường hợp xấu là khoảng 10⁴ × 5 000 = 5·10⁷ bước. Cách này vẫn qua được giới hạn của đề, nhưng nó lặp lại rất nhiều việc giữa các câu hỏi.

### Cách 2: Floyd–Warshall trên bảng đúng/sai

Lập bảng `reach[i][j]`, ban đầu chỉ bật ở các cạnh trực tiếp. Sau đó lần lượt cho phép từng đỉnh `k` làm "trạm trung chuyển": nếu `i` tới được `k` và `k` tới được `j` thì `i` tới được `j`.

Vòng `k` phải nằm **ngoài cùng**. Sau khi xử lý xong `k`, bảng đã đúng cho mọi đường đi chỉ trung chuyển qua các đỉnh 0..k. Nếu đặt `k` vào trong, một đường cần trung chuyển qua hai đỉnh theo thứ tự "ngược" sẽ bị bỏ sót. Cách này tốn O(n³) = 10⁶ bước với `n` = 100, cộng O(1) cho mỗi câu hỏi, và không cần biết đồ thị có vòng hay không.

### Cách 3: đi theo thứ tự topo và thừa hưởng tập tiên quyết

Gọi `before[b]` là tập các môn phải học trước `b`. Nếu có cạnh `a → b` thì `before[b]` chứa `a` và mọi thứ trong `before[a]`. Vậy chỉ cần bảo đảm `before[a]` đã **đầy đủ** trước khi chép nó sang `b`. Thứ tự topo bảo đảm đúng điều đó: Kahn chỉ lấy `a` ra khi mọi môn đứng trước `a` đã được lấy ra và đã chép xong vào `a`.

```mermaid
flowchart TB
  S["bậc vào 0 vào hàng đợi"] --> T["lấy môn a ra"]
  T --> U["với mỗi cạnh a → b:<br/>before[b] thêm a<br/>và cả before[a]"]
  U --> V["giảm bậc vào của b,<br/>về 0 thì b vào hàng"]
  V --> T
  V --> W["trả lời (u, v):<br/>u có trong before[v]?"]
```

Mỗi cạnh chép một hàng dài `n`, nên cách này tốn O(n + e·n), tức khoảng 5·10⁵ bước trên đồ thị đầy đủ. Nếu lưu mỗi tập bằng một bitset, một lần chép chỉ tốn n/64 phép OR. Bản Python làm đúng như vậy, vì số nguyên của Python dài tùy ý: `before[b] |= before[a] | (1 << a)`.

### Đo trên giới hạn của đề

Bản TypeScript chạy ba cách trên đồ thị đầy đủ 100 môn, 4 950 điều kiện và 9 900 câu hỏi. Đây là trung vị của 5 lần chạy, trên Node 24:

| Cách | Độ phức tạp | Thời gian |
|---|---|---|
| DFS từng câu hỏi | O(q·(n + e)) | 9,7–10,1 ms |
| Floyd–Warshall | O(n³ + q) | 0,8 ms |
| Topo + thừa hưởng | O(n + e·n + q) | 1,0–1,2 ms |

Hai cách lập bảng nhanh hơn khoảng mười lần. Floyd–Warshall nhanh hơn một chút ở đây vì đồ thị đầy đủ, và phép `continue` khi `reach[i][k]` sai giúp bỏ qua nửa bảng. Trên đồ thị thưa, cách topo chỉ làm việc theo số cạnh nên có lợi hơn.

## Ví dụ chạy được

[TypeScript](../code/neetcode-course-schedule-iv/solution.ts) · [Python](../code/neetcode-course-schedule-iv/solution.py) · [Go](../code/neetcode-course-schedule-iv/solution.go) · [Java](../code/neetcode-course-schedule-iv/solution.java) · [JavaScript](../code/neetcode-course-schedule-iv/solution.js) · [PHP](../code/neetcode-course-schedule-iv/solution.php) · [Rust](../code/neetcode-course-schedule-iv/solution.rs)

Mỗi file chạy cả ba cách trên năm ca viết tay: một điều kiện, không có điều kiện, quan hệ gián tiếp, chuỗi dài, hai thành phần rời nhau. Ca thứ sáu sinh 200 DAG ngẫu nhiên, mỗi DAG 40 câu hỏi, và đòi ba cách trả cùng đáp án. Riêng bản TypeScript in thêm số đo ở trên.

```ts
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
function graphOf(n: number, prerequisites: number[][]): number[][] {
  const next: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of prerequisites) next[a].push(b)
  return next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
function checkByDfs(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const next = graphOf(n, prerequisites)
  return queries.map(([u, v]) => {
    const seen = new Array<boolean>(n).fill(false)
    const stack = [u]
    seen[u] = true
    while (stack.length > 0) {
      const x = stack.pop()!
      for (const y of next[x]) {
        if (y === v) return true
        if (!seen[y]) {
          seen[y] = true
          stack.push(y)
        }
      }
    }
    return false
  })
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
function checkByFloyd(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const reach = Array.from({ length: n }, () => new Array<boolean>(n).fill(false))
  for (const [a, b] of prerequisites) reach[a][b] = true
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (!reach[i][k]) continue
      for (let j = 0; j < n; j++) {
        if (reach[k][j]) reach[i][j] = true
      }
    }
  }
  return queries.map(([u, v]) => reach[u][v])
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
function checkIfPrerequisite(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const next = graphOf(n, prerequisites)
  const indegree = new Array<number>(n).fill(0)
  for (const [, b] of prerequisites) indegree[b]++
  // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
  const before = Array.from({ length: n }, () => new Array<boolean>(n).fill(false))
  const queue: number[] = []
  for (let i = 0; i < n; i++) if (indegree[i] === 0) queue.push(i)
  for (let head = 0; head < queue.length; head++) {
    const a = queue[head]
    for (const b of next[a]) {
      before[b][a] = true
      for (let c = 0; c < n; c++) if (before[a][c]) before[b][c] = true
      if (--indegree[b] === 0) queue.push(b)
    }
  }
  return queries.map(([u, v]) => before[v][u])
}
```

```python
# Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
def graph_of(n, prerequisites):
    nxt = [[] for _ in range(n)]
    for a, b in prerequisites:
        nxt[a].append(b)
    return nxt


# Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
def check_by_dfs(n, prerequisites, queries):
    nxt = graph_of(n, prerequisites)

    def reaches(u, v):
        seen = [False] * n
        seen[u] = True
        stack = [u]
        while stack:
            x = stack.pop()
            for y in nxt[x]:
                if y == v:
                    return True
                if not seen[y]:
                    seen[y] = True
                    stack.append(y)
        return False

    return [reaches(u, v) for u, v in queries]


# Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
def check_by_floyd(n, prerequisites, queries):
    reach = [[False] * n for _ in range(n)]
    for a, b in prerequisites:
        reach[a][b] = True
    for k in range(n):
        row_k = reach[k]
        for i in range(n):
            if reach[i][k]:
                row_i = reach[i]
                for j in range(n):
                    if row_k[j]:
                        row_i[j] = True
    return [reach[u][v] for u, v in queries]


# Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
# before[b] là một số nguyên dùng làm bitset: bit a bật khi a là môn tiên quyết của b.
def check_if_prerequisite(n, prerequisites, queries):
    nxt = graph_of(n, prerequisites)
    indegree = [0] * n
    for _, b in prerequisites:
        indegree[b] += 1
    before = [0] * n
    queue = deque(i for i in range(n) if indegree[i] == 0)
    while queue:
        a = queue.popleft()
        for b in nxt[a]:
            before[b] |= before[a] | (1 << a)
            indegree[b] -= 1
            if indegree[b] == 0:
                queue.append(b)
    return [bool(before[v] >> u & 1) for u, v in queries]
```

```go
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
func graphOf(n int, prerequisites [][]int) [][]int {
	next := make([][]int, n)
	for _, e := range prerequisites {
		next[e[0]] = append(next[e[0]], e[1])
	}
	return next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
func checkByDfs(n int, prerequisites [][]int, queries [][]int) []bool {
	next := graphOf(n, prerequisites)
	ans := make([]bool, len(queries))
	for qi, q := range queries {
		u, v := q[0], q[1]
		seen := make([]bool, n)
		seen[u] = true
		stack := []int{u}
	search:
		for len(stack) > 0 {
			x := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			for _, y := range next[x] {
				if y == v {
					ans[qi] = true
					break search
				}
				if !seen[y] {
					seen[y] = true
					stack = append(stack, y)
				}
			}
		}
	}
	return ans
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
func checkByFloyd(n int, prerequisites [][]int, queries [][]int) []bool {
	reach := make([][]bool, n)
	for i := range reach {
		reach[i] = make([]bool, n)
	}
	for _, e := range prerequisites {
		reach[e[0]][e[1]] = true
	}
	for k := 0; k < n; k++ {
		for i := 0; i < n; i++ {
			if !reach[i][k] {
				continue
			}
			for j := 0; j < n; j++ {
				if reach[k][j] {
					reach[i][j] = true
				}
			}
		}
	}
	ans := make([]bool, len(queries))
	for i, q := range queries {
		ans[i] = reach[q[0]][q[1]]
	}
	return ans
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
func checkIfPrerequisite(n int, prerequisites [][]int, queries [][]int) []bool {
	next := graphOf(n, prerequisites)
	indegree := make([]int, n)
	for _, e := range prerequisites {
		indegree[e[1]]++
	}
	// before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
	before := make([][]bool, n)
	for i := range before {
		before[i] = make([]bool, n)
	}
	queue := []int{}
	for i := 0; i < n; i++ {
		if indegree[i] == 0 {
			queue = append(queue, i)
		}
	}
	for head := 0; head < len(queue); head++ {
		a := queue[head]
		for _, b := range next[a] {
			before[b][a] = true
			for c := 0; c < n; c++ {
				if before[a][c] {
					before[b][c] = true
				}
			}
			indegree[b]--
			if indegree[b] == 0 {
				queue = append(queue, b)
			}
		}
	}
	ans := make([]bool, len(queries))
	for i, q := range queries {
		ans[i] = before[q[1]][q[0]]
	}
	return ans
}
```

```java
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
static List<List<Integer>> graphOf(int n, int[][] prerequisites) {
    List<List<Integer>> next = new ArrayList<>();
    for (int i = 0; i < n; i++) next.add(new ArrayList<>());
    for (int[] e : prerequisites) next.get(e[0]).add(e[1]);
    return next;
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
static List<Boolean> checkByDfs(int n, int[][] prerequisites, int[][] queries) {
    var next = graphOf(n, prerequisites);
    List<Boolean> ans = new ArrayList<>();
    for (int[] q : queries) {
        boolean found = false;
        boolean[] seen = new boolean[n];
        seen[q[0]] = true;
        Deque<Integer> stack = new ArrayDeque<>(List.of(q[0]));
        while (!stack.isEmpty() && !found) {
            int x = stack.pop();
            for (int y : next.get(x)) {
                if (y == q[1]) { found = true; break; }
                if (!seen[y]) { seen[y] = true; stack.push(y); }
            }
        }
        ans.add(found);
    }
    return ans;
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
static List<Boolean> checkByFloyd(int n, int[][] prerequisites, int[][] queries) {
    boolean[][] reach = new boolean[n][n];
    for (int[] e : prerequisites) reach[e[0]][e[1]] = true;
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++) {
            if (!reach[i][k]) continue;
            for (int j = 0; j < n; j++) if (reach[k][j]) reach[i][j] = true;
        }
    List<Boolean> ans = new ArrayList<>();
    for (int[] q : queries) ans.add(reach[q[0]][q[1]]);
    return ans;
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
static List<Boolean> checkIfPrerequisite(int n, int[][] prerequisites, int[][] queries) {
    var next = graphOf(n, prerequisites);
    int[] indegree = new int[n];
    for (int[] e : prerequisites) indegree[e[1]]++;
    // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
    boolean[][] before = new boolean[n][n];
    Deque<Integer> queue = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indegree[i] == 0) queue.add(i);
    while (!queue.isEmpty()) {
        int a = queue.poll();
        for (int b : next.get(a)) {
            before[b][a] = true;
            for (int c = 0; c < n; c++) if (before[a][c]) before[b][c] = true;
            if (--indegree[b] == 0) queue.add(b);
        }
    }
    List<Boolean> ans = new ArrayList<>();
    for (int[] q : queries) ans.add(before[q[1]][q[0]]);
    return ans;
}
```

```javascript
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
function graphOf(n, prerequisites) {
  const next = Array.from({ length: n }, () => [])
  for (const [a, b] of prerequisites) next[a].push(b)
  return next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
function checkByDfs(n, prerequisites, queries) {
  const next = graphOf(n, prerequisites)
  return queries.map(([u, v]) => {
    const seen = new Array(n).fill(false)
    const stack = [u]
    seen[u] = true
    while (stack.length > 0) {
      const x = stack.pop()
      for (const y of next[x]) {
        if (y === v) return true
        if (!seen[y]) {
          seen[y] = true
          stack.push(y)
        }
      }
    }
    return false
  })
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
function checkByFloyd(n, prerequisites, queries) {
  const reach = Array.from({ length: n }, () => new Array(n).fill(false))
  for (const [a, b] of prerequisites) reach[a][b] = true
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (!reach[i][k]) continue
      for (let j = 0; j < n; j++) {
        if (reach[k][j]) reach[i][j] = true
      }
    }
  }
  return queries.map(([u, v]) => reach[u][v])
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
function checkIfPrerequisite(n, prerequisites, queries) {
  const next = graphOf(n, prerequisites)
  const indegree = new Array(n).fill(0)
  for (const [, b] of prerequisites) indegree[b]++
  // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
  const before = Array.from({ length: n }, () => new Array(n).fill(false))
  const queue = []
  for (let i = 0; i < n; i++) if (indegree[i] === 0) queue.push(i)
  for (let head = 0; head < queue.length; head++) {
    const a = queue[head]
    for (const b of next[a]) {
      before[b][a] = true
      for (let c = 0; c < n; c++) if (before[a][c]) before[b][c] = true
      if (--indegree[b] === 0) queue.push(b)
    }
  }
  return queries.map(([u, v]) => before[v][u])
}
```

```php
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
function graphOf(int $n, array $prerequisites): array {
    $next = array_fill(0, $n, []);
    foreach ($prerequisites as [$a, $b]) $next[$a][] = $b;
    return $next;
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
function checkByDfs(int $n, array $prerequisites, array $queries): array {
    $next = graphOf($n, $prerequisites);
    $ans = [];
    foreach ($queries as [$u, $v]) {
        $found = false;
        $seen = array_fill(0, $n, false);
        $seen[$u] = true;
        $stack = [$u];
        while ($stack && !$found) {
            $x = array_pop($stack);
            foreach ($next[$x] as $y) {
                if ($y === $v) { $found = true; break; }
                if (!$seen[$y]) { $seen[$y] = true; $stack[] = $y; }
            }
        }
        $ans[] = $found;
    }
    return $ans;
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
function checkByFloyd(int $n, array $prerequisites, array $queries): array {
    $reach = array_fill(0, $n, array_fill(0, $n, false));
    foreach ($prerequisites as [$a, $b]) $reach[$a][$b] = true;
    for ($k = 0; $k < $n; $k++) {
        for ($i = 0; $i < $n; $i++) {
            if (!$reach[$i][$k]) continue;
            for ($j = 0; $j < $n; $j++) {
                if ($reach[$k][$j]) $reach[$i][$j] = true;
            }
        }
    }
    return array_map(fn($q) => $reach[$q[0]][$q[1]], $queries);
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
function checkIfPrerequisite(int $n, array $prerequisites, array $queries): array {
    $next = graphOf($n, $prerequisites);
    $indegree = array_fill(0, $n, 0);
    foreach ($prerequisites as [, $b]) $indegree[$b]++;
    // $before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
    $before = array_fill(0, $n, array_fill(0, $n, false));
    $queue = [];
    for ($i = 0; $i < $n; $i++) if ($indegree[$i] === 0) $queue[] = $i;
    for ($head = 0; $head < count($queue); $head++) {
        $a = $queue[$head];
        foreach ($next[$a] as $b) {
            $before[$b][$a] = true;
            for ($c = 0; $c < $n; $c++) if ($before[$a][$c]) $before[$b][$c] = true;
            if (--$indegree[$b] === 0) $queue[] = $b;
        }
    }
    return array_map(fn($q) => $before[$q[1]][$q[0]], $queries);
}
```

```rust
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
fn graph_of(n: usize, prerequisites: &[Vec<i32>]) -> Vec<Vec<usize>> {
    let mut next = vec![Vec::new(); n];
    for e in prerequisites {
        next[e[0] as usize].push(e[1] as usize);
    }
    next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
fn check_by_dfs(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let next = graph_of(n, &prerequisites);
    queries
        .iter()
        .map(|q| {
            let (u, v) = (q[0] as usize, q[1] as usize);
            let mut seen = vec![false; n];
            seen[u] = true;
            let mut stack = vec![u];
            while let Some(x) = stack.pop() {
                for &y in &next[x] {
                    if y == v {
                        return true;
                    }
                    if !seen[y] {
                        seen[y] = true;
                        stack.push(y);
                    }
                }
            }
            false
        })
        .collect()
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
fn check_by_floyd(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let mut reach = vec![vec![false; n]; n];
    for e in &prerequisites {
        reach[e[0] as usize][e[1] as usize] = true;
    }
    for k in 0..n {
        let row_k = reach[k].clone();
        for i in 0..n {
            if !reach[i][k] {
                continue;
            }
            for j in 0..n {
                if row_k[j] {
                    reach[i][j] = true;
                }
            }
        }
    }
    queries.iter().map(|q| reach[q[0] as usize][q[1] as usize]).collect()
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
fn check_if_prerequisite(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let next = graph_of(n, &prerequisites);
    let mut indegree = vec![0; n];
    for e in &prerequisites {
        indegree[e[1] as usize] += 1;
    }
    // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
    let mut before = vec![vec![false; n]; n];
    let mut queue: VecDeque<usize> = (0..n).filter(|&i| indegree[i] == 0).collect();
    while let Some(a) = queue.pop_front() {
        for &b in &next[a] {
            before[b][a] = true;
            for c in 0..n {
                if before[a][c] {
                    before[b][c] = true;
                }
            }
            indegree[b] -= 1;
            if indegree[b] == 0 {
                queue.push_back(b);
            }
        }
    }
    queries.iter().map(|q| before[q[1] as usize][q[0] as usize]).collect()
}
```

```text
checkByDfs: trung vị 9.7 ms
checkByFloyd: trung vị 0.8 ms
checkIfPrerequisite: trung vị 1.2 ms
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Lật chiều cạnh theo thói quen.** Ở LC 207 và 210, `[a, b]` nghĩa là học `b` trước. Ở bài này, `[a, b]` nghĩa là học `a` trước. Viết nhầm chiều vẫn cho ra đúng kiểu dữ liệu, chỉ sai đáp án.
- **Chỉ xét cạnh trực tiếp.** `(0, 2)` đúng dù không có điều kiện `[0, 2]`. Câu hỏi là về quan hệ tới được, không phải về danh sách điều kiện.
- **Đặt vòng `k` vào trong Floyd–Warshall.** Thứ tự vòng `i, j, k` trông vô hại, nhưng nó bỏ sót những đường phải trung chuyển qua nhiều đỉnh.
- **Chép `before[a]` khi nó chưa đủ.** Nếu duyệt cạnh theo thứ tự nhập vào thay vì thứ tự topo, `b` có thể chép từ `a` trước khi `a` nhận đủ phần của nó. Ca ngẫu nhiên trong file bắt được lỗi này.
- **Tra ngược chỉ số.** `before[v][u]` nghĩa là "u nằm trong tập tiên quyết của v". Viết `before[u][v]` sẽ trả lời câu hỏi ngược lại.
- **Theo từng ngôn ngữ.** Trong JavaScript, `new Array(n).fill([])` dùng chung một mảng cho mọi hàng, nên phải dùng `Array.from`. PHP so mảng đúng/sai bằng `!==` theo cả kiểu dữ liệu, nên `true` khác `1`. Bản Rust chép hàng `k` ra trước vòng Floyd–Warshall, vì không thể vừa đọc `reach[k]` vừa ghi `reach[i]` qua cùng một `Vec`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao cách 3 cần thứ tự topo mà Floyd–Warshall thì không?
> Cách 3 chép `before[a]` sang `b` đúng một lần, nên `before[a]` phải đầy đủ trước lúc chép, và thứ tự topo bảo đảm điều đó. Floyd–Warshall không chép theo cạnh. Nó mở rộng tập "trạm trung chuyển được phép" từng đỉnh một, nên sau mọi vòng `k`, kết quả đúng cho mọi thứ tự đỉnh.

> [!question]- Khi nào DFS từng câu hỏi lại là lựa chọn hợp lý?
> Khi số câu hỏi rất ít so với `n`, hoặc khi đồ thị lớn tới mức bảng `n × n` không vừa bộ nhớ. Ví dụ với 10⁵ đỉnh, bảng đúng/sai cần 10¹⁰ ô.

> [!question]- Nếu đề không bảo đảm đồ thị không có vòng, cách nào vẫn dùng được nguyên như cũ?
> DFS từng câu và Floyd–Warshall. Với cách 3, Kahn sẽ không bao giờ lấy được các đỉnh nằm trên vòng, nên tập `before` của chúng không bao giờ đầy đủ.

## Tham khảo

- [Course Schedule IV (LeetCode 1462)](https://leetcode.com/problems/course-schedule-iv/)
- [Transitive closure (Wikipedia)](https://en.wikipedia.org/wiki/Transitive_closure)
- [Floyd–Warshall algorithm (Wikipedia)](https://en.wikipedia.org/wiki/Floyd%E2%80%93Warshall_algorithm)
- [TransitiveClosure.java, Algorithms 4th ed. (Sedgewick, Wayne)](https://algs4.cs.princeton.edu/42digraph/TransitiveClosure.java.html)
