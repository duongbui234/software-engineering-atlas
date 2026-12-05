---
title: "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree"
description: "Phân loại từng cạnh là bắt buộc, tùy chọn hay thừa đối với cây khung nhỏ nhất, bằng cách chạy lại Kruskal khi bỏ cạnh và khi ép cạnh."
date: 2026-12-05
tags: [algorithms, neetcode, graph, minimum-spanning-tree]
type: problem
level: advanced
draft: false
lc: 1489
sources:
  - https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/
  - https://algs4.cs.princeton.edu/43mst/
  - https://doi.org/10.1016/0020-0190(74)90003-9
---

> [!tldr] Đọc nhanh
> - Một đồ thị có thể có **nhiều** [[concepts/minimum-spanning-tree|cây khung nhỏ nhất]] cùng giá khi có cạnh trùng trọng số. Cạnh **critical** có mặt trong mọi cây như vậy. Cạnh **pseudo-critical** có mặt trong ít nhất một cây nhưng không phải tất cả.
> - Kiểm critical: bỏ cạnh rồi chạy lại [[concepts/kruskals-algorithm|Kruskal]]. Giá tăng, hoặc không còn nối được hết đỉnh, thì cạnh đó critical.
> - Kiểm pseudo-critical: ép cạnh vào cây trước rồi chạy Kruskal cho phần còn lại. Giá vẫn bằng giá gốc thì có một cây tốt nhất chứa nó.
> - Phải kiểm critical trước, vì cạnh critical cũng qua được phép thử ép.
> - Với m ≤ 200 cạnh, chạy lại Kruskal 2m lần là đủ. Trên đồ thị 2000 đỉnh và khoảng 12 000 cạnh, cách đó mất 6,7 giây, còn cách tìm cầu theo từng nhóm trọng số chỉ mất 4 ms.

> [!info] Bối cảnh
> Bài LeetCode 1489, thuộc [[posts/2026-11-27-neetcode-spanning-tree-itinerary|ga GRPH-06: Cây khung và hành trình]] trên **tuyến NeetCode: Đồ thị**. Bài neo của ga dùng Prim để tính **giá** của cây khung nhỏ nhất. Bài này hỏi một câu khó hơn: **vai trò** của từng cạnh khi có nhiều cây cùng giá. Bạn cần biết [[concepts/disjoint-set-union|Union-Find]] từ [[posts/2026-11-27-neetcode-union-find|ga GRPH-04]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Cây khung** của đồ thị liên thông n đỉnh là một tập n − 1 cạnh nối được mọi đỉnh mà không tạo vòng.
> - **Kruskal** xét cạnh theo trọng số tăng dần, giữ cạnh nào nối hai nhóm đỉnh khác nhau. Xem [[concepts/kruskals-algorithm|Kruskal's Algorithm]].
> - **Cầu** là cạnh mà bỏ đi thì đồ thị tách làm hai phần.
> - **Chỉ số gốc** là vị trí của cạnh trong mảng `edges` đề cho. Đáp án được viết bằng các chỉ số này.

## Hình dung trước: đấu thầu kéo cáp giữa các làng

Một huyện muốn kéo cáp nối mọi làng với tổng giá thấp nhất. Có thể có vài phương án cùng giá thấp nhất. Trước khi chốt, huyện muốn biết đoạn cáp nào phương án rẻ nhất nào cũng cần, và đoạn nào chỉ một vài phương án dùng.

| Đời thường | Khái niệm |
|---|---|
| Làng và đoạn cáp có giá | Đỉnh và cạnh có trọng số |
| Phương án rẻ nhất nối mọi làng | Cây khung nhỏ nhất, giá `base` |
| Đoạn mọi phương án rẻ nhất đều dùng | Cạnh critical |
| Đoạn chỉ một vài phương án rẻ nhất dùng | Cạnh pseudo-critical |
| "Cấm đoạn này rồi đấu thầu lại" | Kruskal khi bỏ cạnh |
| "Bắt buộc dùng đoạn này rồi đấu thầu lại" | Kruskal khi ép cạnh |

```mermaid
flowchart TB
  A["xét cạnh e"]
  B["bỏ e: giá tăng<br/>hoặc không nối hết?"]
  C["critical"]
  D["ép e: giá vẫn<br/>bằng base?"]
  E["pseudo-critical"]
  F["không thuộc<br/>cây tốt nhất nào"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
```

## Vấn đề: một cây chưa đủ để trả lời

Cho đồ thị vô hướng liên thông có `n` đỉnh, `2 ≤ n ≤ 100`, và `m` cạnh `edges[i] = [a, b, w]` với `1 ≤ m ≤ min(200, n(n − 1)/2)` và `1 ≤ w ≤ 1000`. Không có hai cạnh cùng nối một cặp đỉnh. Trả về hai danh sách chỉ số gốc: các cạnh critical và các cạnh pseudo-critical, theo thứ tự nào cũng được. Đề gốc ở [LeetCode 1489](https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/).

Lúc đầu mình nghĩ cứ chạy Kruskal một lần, cạnh nào được chọn là critical, cạnh nào bị bỏ thì thừa. Tam giác ba cạnh cùng trọng số 1 phá ngay ý đó. Kruskal chọn hai cạnh tùy theo thứ tự sắp xếp, nhưng cạnh nào cũng có thể bị thay bằng cạnh thứ ba. Cả ba cạnh là pseudo-critical, không cạnh nào critical. Một lần chạy chỉ cho **một** cây, trong khi đề hỏi về **mọi** cây tốt nhất.

## Cơ chế

### Theo định nghĩa: liệt kê mọi cây

Duyệt mọi tập n − 1 cạnh, giữ những tập tạo thành cây có giá nhỏ nhất. Cạnh nằm trong mọi tập giữ lại là critical. Cạnh nằm trong một số tập là pseudo-critical. Số tập là C(m, n − 1), với m = 200 và n = 100 thì lớn hơn 10⁵⁸. Mình chỉ dùng cách này trong file kiểm thử, trên đồ thị tới 6 đỉnh, làm chuẩn để so.

### Kruskal khi bỏ và khi ép từng cạnh

Sắp một mảng **chỉ số** cạnh theo trọng số, không sắp chính mảng `edges`, để giữ được chỉ số gốc. Hàm `mstWeight(skip, force)` chạy Kruskal:

1. Nếu có `force`, nối hai đầu của nó trước và cộng trọng số của nó.
2. Đi qua các cạnh theo thứ tự đã sắp, bỏ qua `skip`, giữ cạnh nào nối hai nhóm khác nhau.
3. Nếu giữ được đủ n − 1 cạnh thì trả tổng, nếu không thì trả vô cực.

Tính `base = mstWeight(-1, -1)` một lần rồi phân loại từng cạnh `e`:

- **Critical khi và chỉ khi `mstWeight(e, -1) > base`.** Nếu có một cây tốt nhất không chứa `e`, nó vẫn còn sau khi bỏ `e`, nên giá không tăng. Ngược lại, nếu mọi cây tốt nhất đều chứa `e`, mọi cây khung không có `e` đều đắt hơn `base`. Bỏ một cầu làm đồ thị đứt, nên giá là vô cực và cầu luôn critical.
- **Pseudo-critical khi không critical và `mstWeight(-1, e) == base`.** Kruskal với `e` nối sẵn cho cây rẻ nhất trong các cây chứa `e`: co hai đầu của `e` thành một đỉnh rồi chạy Kruskal trên đồ thị đã co. Giá bằng `base` nghĩa là có một cây tốt nhất chứa `e`.

Lần theo đồ thị 5 đỉnh: tam giác 0–1–2 với ba cạnh trọng số 1 (cạnh 0, 1, 2), cạnh 3 nối 2–3 nặng 4, cạnh 4 nối 3–4 nặng 2, cạnh 5 nối 2–4 nặng 2. Giá gốc là 1 + 1 + 2 + 2 = 6.

| Cạnh | Bỏ cạnh | Ép cạnh | Kết luận |
|---|---|---|---|
| 0, 1, 2 (tam giác, nặng 1) | 6 | 6 | pseudo-critical |
| 3 (2–3, nặng 4) | 6 | 4 + 1 + 1 + 2 = 8 | không thuộc cây tốt nhất nào |
| 4 (3–4, nặng 2) | 1 + 1 + 2 + 4 = 8 | 6 | critical |
| 5 (2–4, nặng 2) | 1 + 1 + 2 + 4 = 8 | 6 | critical |

Đáp án là `[[4, 5], [0, 1, 2]]`. Sắp xếp tốn O(m log m), rồi 2m + 1 lần chạy Kruskal, mỗi lần O(m · α(n)). Tổng là O(m² · α(n)), với α là hàm Ackermann ngược, coi như hằng số. Bộ nhớ O(n + m). Với m ≤ 200, đó là khoảng 80 000 lần gọi `union`.

### Nhanh hơn: tìm cầu trong từng nhóm cùng trọng số

Một cạnh trong cây tốt nhất chỉ có thể được thay bằng một cạnh cùng trọng số. Vì thế có thể xử lý theo từng nhóm trọng số, tăng dần, trên đồ thị mà mỗi nhóm Union-Find hiện tại được co thành một đỉnh:

- Cạnh có hai đầu đã chung nhóm thì sẽ tạo vòng, nên không bao giờ vào cây tốt nhất.
- Các cạnh còn lại tạo thành một đồ thị nhỏ giữa các nhóm. Cạnh nào là **cầu** của đồ thị nhỏ đó thì không có cạnh cùng giá nào thay được, nên nó critical. Các cạnh khác là pseudo-critical.
- Nối mọi cạnh của nhóm vào Union-Find rồi sang nhóm kế tiếp.

Trong ví dụ trên, nhóm nặng 1 là tam giác, không có cầu, nên cả ba cạnh là pseudo-critical. Nhóm nặng 2 nối ba nhóm `{0, 1, 2}`, `{3}`, `{4}` thành một đường, nên cả hai cạnh là cầu. Nhóm nặng 4 có cạnh 2–3 mà hai đầu đã chung nhóm.

Tìm cầu dùng thuật toán của Tarjan: duyệt DFS, ghi thời điểm thăm mỗi đỉnh và thời điểm sớm nhất đi lên được qua một cạnh ngược. Mỗi nhóm tốn thời gian tuyến tính theo số cạnh của nó, nên tổng thời gian là O(m log m), phần lớn dành cho sắp xếp. Cách này chỉ có trong file TypeScript. Nó cũng khớp với cách liệt kê trên 200 đồ thị ngẫu nhiên của ca thứ bảy, và đây là kết quả đo:

| Đồ thị | Chạy lại Kruskal | Tìm cầu |
|---|---|---|
| n = 100, m = 183 (cỡ đề) | 2,8 ms | 0,1 ms |
| n = 2000, m = 11 946 | 6654 ms | 3,9 ms |

Ở cỡ đề cả hai đều tức thì. Cách chạy lại Kruskal tăng theo m², nên chỉ hợp với đồ thị nhỏ.

## Ví dụ chạy được

[TypeScript](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.ts) · [Python](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.py) · [Go](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.go) · [Java](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.java) · [JavaScript](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.js) · [PHP](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.php) · [Rust](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.rs)

Mỗi file chạy sáu đồ thị tự đặt: tam giác trọng số khác nhau, tam giác trọng số bằng nhau, một cây, hình vuông bốn cạnh bằng nhau có thêm đường chéo nặng hơn, đồ thị 5 đỉnh ở trên, và hai đỉnh với một cạnh. Ca thứ bảy sinh 200 đồ thị ngẫu nhiên tới 6 đỉnh với trọng số 1–3 để có nhiều cạnh trùng giá, rồi so với cách liệt kê mọi cây. Trên 200 đồ thị đó, theo định nghĩa có 469 cạnh critical và 288 cạnh pseudo-critical. Các tab hiển thị phần lời giải. Union-Find, cách liệt kê và phần kiểm tra nằm trong file tải về.

```ts
function findCriticalAndPseudoCriticalEdges(n: number, edges: number[][]): number[][] {
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2])

  // Giá MST khi bỏ cạnh `skip` và/hoặc ép cạnh `force` vào trước; Infinity nếu không nối hết.
  function mstWeight(skip: number, force: number): number {
    const dsu = new DSU(n)
    let weight = 0, used = 0
    if (force >= 0) {
      const [a, b, w] = edges[force]
      dsu.union(a, b)
      weight += w
      used++
    }
    for (const i of order) {
      if (i === skip) continue
      const [a, b, w] = edges[i]
      if (dsu.union(a, b)) {
        weight += w
        used++
      }
    }
    return used === n - 1 ? weight : Infinity
  }

  const base = mstWeight(-1, -1)
  const critical: number[] = [], pseudo: number[] = []
  for (let i = 0; i < edges.length; i++) {
    if (mstWeight(i, -1) > base) critical.push(i) // thiếu nó thì đắt hơn hoặc đứt
    else if (mstWeight(-1, i) === base) pseudo.push(i) // có nó vẫn đạt giá tốt nhất
  }
  return [critical, pseudo]
}
```

```python
def find_critical_and_pseudo_critical_edges(n, edges):
    order = sorted(range(len(edges)), key=lambda i: edges[i][2])

    def mst_weight(skip, force):
        dsu = DSU(n)
        weight = used = 0
        if force >= 0:
            a, b, w = edges[force]
            dsu.union(a, b)
            weight, used = w, 1
        for i in order:
            if i == skip:
                continue
            a, b, w = edges[i]
            if dsu.union(a, b):
                weight += w
                used += 1
        return weight if used == n - 1 else float("inf")

    base = mst_weight(-1, -1)
    critical, pseudo = [], []
    for i in range(len(edges)):
        if mst_weight(i, -1) > base:
            critical.append(i)  # thiếu nó thì đắt hơn hoặc đứt
        elif mst_weight(-1, i) == base:
            pseudo.append(i)  # có nó vẫn đạt giá tốt nhất
    return [critical, pseudo]
```

```go
func findCriticalAndPseudoCriticalEdges(n int, edges [][]int) [][]int {
	order := make([]int, len(edges))
	for i := range order {
		order[i] = i
	}
	sort.Slice(order, func(x, y int) bool { return edges[order[x]][2] < edges[order[y]][2] })

	mstWeight := func(skip, force int) int {
		d := newDSU(n)
		weight, used := 0, 0
		if force >= 0 {
			d.union(edges[force][0], edges[force][1])
			weight, used = edges[force][2], 1
		}
		for _, i := range order {
			if i != skip && d.union(edges[i][0], edges[i][1]) {
				weight += edges[i][2]
				used++
			}
		}
		if used != n-1 {
			return math.MaxInt
		}
		return weight
	}

	base := mstWeight(-1, -1)
	critical, pseudo := []int{}, []int{}
	for i := range edges {
		if mstWeight(i, -1) > base {
			critical = append(critical, i) // thiếu nó thì đắt hơn hoặc đứt
		} else if mstWeight(-1, i) == base {
			pseudo = append(pseudo, i) // có nó vẫn đạt giá tốt nhất
		}
	}
	return [][]int{critical, pseudo}
}
```

```java
static List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
    Integer[] order = new Integer[edges.length];
    for (int i = 0; i < order.length; i++) order[i] = i;
    Arrays.sort(order, (a, b) -> Integer.compare(edges[a][2], edges[b][2]));

    int base = mstWeight(n, edges, order, -1, -1);
    List<Integer> critical = new ArrayList<>(), pseudo = new ArrayList<>();
    for (int i = 0; i < edges.length; i++) {
        if (mstWeight(n, edges, order, i, -1) > base) critical.add(i); // thiếu nó thì đắt hơn hoặc đứt
        else if (mstWeight(n, edges, order, -1, i) == base) pseudo.add(i); // có nó vẫn đạt giá tốt nhất
    }
    return List.of(critical, pseudo);
}

static int mstWeight(int n, int[][] edges, Integer[] order, int skip, int force) {
    DSU dsu = new DSU(n);
    int weight = 0, used = 0;
    if (force >= 0) {
        dsu.union(edges[force][0], edges[force][1]);
        weight = edges[force][2];
        used = 1;
    }
    for (int i : order) {
        if (i != skip && dsu.union(edges[i][0], edges[i][1])) {
            weight += edges[i][2];
            used++;
        }
    }
    return used == n - 1 ? weight : Integer.MAX_VALUE;
}
```

```javascript
function findCriticalAndPseudoCriticalEdges(n, edges) {
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2])

  function mstWeight(skip, force) {
    const dsu = new DSU(n)
    let weight = 0, used = 0
    if (force >= 0) {
      const [a, b, w] = edges[force]
      dsu.union(a, b)
      weight += w
      used++
    }
    for (const i of order) {
      if (i === skip) continue
      const [a, b, w] = edges[i]
      if (dsu.union(a, b)) {
        weight += w
        used++
      }
    }
    return used === n - 1 ? weight : Infinity
  }

  const base = mstWeight(-1, -1)
  const critical = [], pseudo = []
  for (let i = 0; i < edges.length; i++) {
    if (mstWeight(i, -1) > base) critical.push(i) // thiếu nó thì đắt hơn hoặc đứt
    else if (mstWeight(-1, i) === base) pseudo.push(i) // có nó vẫn đạt giá tốt nhất
  }
  return [critical, pseudo]
}
```

```php
function findCriticalAndPseudoCriticalEdges(int $n, array $edges): array {
    $order = array_keys($edges);
    usort($order, fn($a, $b) => $edges[$a][2] <=> $edges[$b][2]);

    $mstWeight = function (int $skip, int $force) use ($n, $edges, $order): float {
        $dsu = new DSU($n);
        $weight = 0; $used = 0;
        if ($force >= 0) {
            [$a, $b, $w] = $edges[$force];
            $dsu->union($a, $b);
            $weight = $w; $used = 1;
        }
        foreach ($order as $i) {
            if ($i === $skip) continue;
            [$a, $b, $w] = $edges[$i];
            if ($dsu->union($a, $b)) {
                $weight += $w;
                $used++;
            }
        }
        return $used === $n - 1 ? $weight : INF;
    };

    $base = $mstWeight(-1, -1);
    $critical = []; $pseudo = [];
    foreach ($edges as $i => $_) {
        if ($mstWeight($i, -1) > $base) $critical[] = $i; // thiếu nó thì đắt hơn hoặc đứt
        elseif ($mstWeight(-1, $i) == $base) $pseudo[] = $i; // có nó vẫn đạt giá tốt nhất
    }
    return [$critical, $pseudo];
}
```

```rust
fn find_critical_and_pseudo_critical_edges(n: i32, edges: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let n = n as usize;
    let mut order: Vec<usize> = (0..edges.len()).collect();
    order.sort_by_key(|&i| edges[i][2]);

    // Giá MST khi bỏ `skip` và/hoặc ép `force`; None nếu không nối hết.
    let mst_weight = |skip: Option<usize>, force: Option<usize>| -> Option<i32> {
        let mut dsu = Dsu::new(n);
        let (mut weight, mut used) = (0, 0);
        if let Some(f) = force {
            dsu.union(edges[f][0] as usize, edges[f][1] as usize);
            weight += edges[f][2];
            used += 1;
        }
        for &i in &order {
            if Some(i) != skip && dsu.union(edges[i][0] as usize, edges[i][1] as usize) {
                weight += edges[i][2];
                used += 1;
            }
        }
        if used == n - 1 { Some(weight) } else { None }
    };

    let base = mst_weight(None, None).unwrap();
    let (mut critical, mut pseudo) = (vec![], vec![]);
    for i in 0..edges.len() {
        match mst_weight(Some(i), None) {
            Some(w) if w == base => {
                if mst_weight(None, Some(i)) == Some(base) {
                    pseudo.push(i as i32); // có nó vẫn đạt giá tốt nhất
                }
            }
            _ => critical.push(i as i32), // thiếu nó thì đắt hơn hoặc đứt
        }
    }
    vec![critical, pseudo]
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **"Cạnh Kruskal chọn là critical."** Chỉ đúng khi mọi trọng số khác nhau, vì khi đó cây khung nhỏ nhất là duy nhất. Có cạnh trùng giá thì một lần chạy chỉ cho một trong nhiều cây.
- **"Cạnh nhẹ nhất luôn critical."** Tam giác ba cạnh nặng 1 không có cạnh critical nào.
- **Kiểm ép trước khi kiểm bỏ.** Cạnh critical có mặt trong mọi cây tốt nhất, nên ép nó vẫn cho `base`. Kiểm theo thứ tự ngược lại sẽ xếp nhầm cạnh critical vào nhóm pseudo-critical.
- **Không kiểm đồ thị còn liên thông.** Bỏ một cầu thì Kruskal chỉ giữ được n − 2 cạnh, và tổng của chúng **nhỏ hơn** `base`. Nếu trả thẳng tổng đó, cầu bị coi là không critical. Phải trả vô cực khi số cạnh giữ được khác n − 1.
- **Sắp xếp làm mất chỉ số gốc.** Sắp chính mảng `edges` thì chỉ số trong đáp án là chỉ số sau khi sắp. Sắp một mảng chỉ số, hoặc gắn chỉ số vào từng cạnh trước khi sắp.
- **Bẫy theo ngôn ngữ.**
  - JavaScript `Array.prototype.sort()` không có hàm so sánh sẽ so như chuỗi: `[10, 9, 1000].sort()` cho `[10, 1000, 9]`.
  - PHP `INF` là số thực. `6 === 6.0` là `false`, nên file so giá bằng `==`.
  - Go dùng `math.MaxInt`, Java dùng `Integer.MAX_VALUE` làm vô cực. Đừng cộng thêm gì vào giá trị này, vì nó sẽ tràn thành số âm.
  - Rust dùng `Option<i32>`: `None` nghĩa là không nối hết, nên không cần giá trị canh.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao một cầu của đồ thị luôn là cạnh critical?
> Mọi cây khung đều phải chứa cầu, vì thiếu nó thì hai phần của đồ thị không nối được. Bỏ cầu, Kruskal không giữ đủ n − 1 cạnh và trả vô cực, lớn hơn `base`.

> [!question]- Nếu mọi trọng số khác nhau thì có cạnh pseudo-critical nào không?
> Không. Khi mọi trọng số khác nhau, cây khung nhỏ nhất là duy nhất. Mỗi cạnh hoặc thuộc cây đó, tức critical, hoặc không thuộc cây tốt nhất nào.

> [!question]- Vì sao ép cạnh e rồi chạy Kruskal lại cho cây rẻ nhất trong các cây chứa e?
> Nối sẵn hai đầu của e giống như co chúng thành một đỉnh. Mỗi cây khung chứa e ứng với một cây khung của đồ thị đã co cộng thêm e. Kruskal trên phần còn lại tìm cây khung nhỏ nhất của đồ thị đã co.

> [!question]- Trong cách tìm cầu, vì sao cạnh có hai đầu đã chung nhóm không bao giờ vào cây tốt nhất?
> Hai đầu của nó đã được nối bằng một đường gồm các cạnh nhẹ hơn hẳn, vì các nhóm trước có trọng số nhỏ hơn. Lấy một cây bất kỳ chứa cạnh này, bỏ nó đi thì cây tách làm hai phần. Đường nhẹ hơn kia có một cạnh bắc qua hai phần, thêm cạnh đó vào thì được một cây rẻ hơn. Vậy không cây nào chứa cạnh này là tốt nhất.

## Tham khảo

- [Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree (LeetCode 1489)](https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/)
- Sedgewick và Wayne, [Minimum Spanning Trees](https://algs4.cs.princeton.edu/43mst/), Algorithms 4th ed.
- R. E. Tarjan, [A note on finding the bridges of a graph](https://doi.org/10.1016/0020-0190(74)90003-9), Information Processing Letters 2(6), 1974
