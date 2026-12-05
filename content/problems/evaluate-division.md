---
title: "Evaluate Division"
description: "Trả lời các phép chia a/b từ một bộ tỉ số đã biết, bằng DFS nhân trọng số trên đường đi hoặc union-find có trọng số."
date: 2026-12-05
tags: [algorithms, neetcode, graph, union-find]
type: problem
level: intermediate
draft: false
lc: 399
sources:
  - https://leetcode.com/problems/evaluate-division/
  - https://cp-algorithms.com/data_structures/disjoint_set_union.html
  - https://www.php.net/manual/en/language.types.array.php
---

> [!tldr] Đọc nhanh
> - Mỗi phương trình `a / b = v` là hai cạnh có trọng số: `a → b` nặng `v`, `b → a` nặng `1/v`. Đáp án `c / d` là **tích trọng số** trên một đường đi từ c tới d.
> - Không có đường đi, hoặc biến chưa từng xuất hiện, thì đáp án là `-1`. Kể cả `x / x` khi x là biến lạ.
> - Cách 1: DFS cho từng truy vấn, O(Q · (V + E)). Cách 2: [[concepts/weighted-union-find|union-find có trọng số]] lưu tỉ số `x / gốc` ở mỗi biến; hai biến cùng gốc thì `c / d = (c / gốc) / (d / gốc)`.
> - Khi nén đường, tỉ số phải **nhân dồn** theo đường đã nén. Quên bước này thì cây vẫn đúng nhóm nhưng sai số.

> [!info] Bối cảnh
> Bài LeetCode 399, thuộc [[posts/2026-11-27-neetcode-union-find|ga 4: Union-Find]] trên [[series/neetcode-grph|tuyến NeetCode: Đồ thị]]. Ga chỉ hỏi hai đỉnh có cùng nhóm hay không. Bài này hỏi thêm một con số: hai đỉnh cùng nhóm thì **gấp nhau bao nhiêu lần**. Bạn cần biết phân số, hash map và DFS ở [[posts/2026-11-26-neetcode-graph-bfs|ga 2]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Biến** là một tên như `x` hay `k1`, đại diện cho một số dương chưa biết.
> - **Trọng số cạnh** là con số gắn vào cạnh. Ở đây cạnh `a → b` nặng đúng `a / b`.
> - **Tích trên đường đi**: `a/b · b/c · c/d = a/d`, vì các biến ở giữa triệt tiêu nhau.
> - [[concepts/disjoint-set-union|DSU]] giữ nhóm bằng cây con trỏ cha. Bản có trọng số lưu thêm một số trên mỗi con trỏ cha.
> - [[concepts/path-compression|Nén đường]] cho nút trỏ thẳng lên gốc sau khi tra, để lần sau nhanh hơn.

## Hình dung trước: đổi tiền qua nhiều quầy

Hình dung mỗi biến là một loại tiền. Mỗi phương trình là một bảng tỉ giá: "1 x đổi được 3 y". Muốn biết 1 x đổi được bao nhiêu z mà không có bảng x→z, mình đổi x sang y rồi y sang z, và nhân hai tỉ giá. Nếu không có chuỗi quầy nào nối hai loại tiền, câu trả lời là "không đổi được".

Union-find có trọng số giống một ngân hàng chọn ra một **đồng tiền gốc** cho mỗi khối tiền đổi được lẫn nhau. Mỗi đồng tiền chỉ cần nhớ tỉ giá của nó so với đồng gốc. Hỏi x đổi được bao nhiêu z thì chia hai tỉ giá so với gốc.

| Đời thường | Khái niệm |
|---|---|
| Một loại tiền | Một biến |
| Bảng "1 x đổi 3 y" | Phương trình `x / y = 3` |
| Đổi qua nhiều quầy liên tiếp | Nhân trọng số trên đường đi |
| Hai loại tiền không có chuỗi quầy nào nối | Khác thành phần, đáp án `-1` |
| Đồng tiền gốc của một khối | Gốc DSU |
| Tỉ giá của mỗi đồng so với đồng gốc | `ratio[x] = x / gốc` |
| Ghi lại tỉ giá trực tiếp tới gốc sau khi tra | Nén đường, nhân dồn tỉ số |

```mermaid
flowchart TB
    X["x"] -->|"x / y = 3"| Y["y"]
    Y -->|"y / z = 4"| Z["z"]
    Q["Hỏi x / z"] --> R["Đi x → y → z<br/>nhân 3 · 4 = 12"]
```

## Vấn đề: chia hai biến chưa từng đứng cạnh nhau

Đầu vào có 1 đến 20 phương trình. Mỗi phương trình là cặp tên `[a, b]` cùng giá trị `0 < v ≤ 20`, nghĩa là `a / b = v`. Tên biến dài 1 đến 5 ký tự, gồm chữ thường và chữ số. Có 1 đến 20 truy vấn `[c, d]`. Với mỗi truy vấn, trả về `c / d` nếu suy ra được từ các phương trình, ngược lại trả `-1.0`. Đề bảo đảm dữ liệu không mâu thuẫn và không chia cho 0. LeetCode chấp nhận sai số khoảng 10⁻⁵.

Ví dụ của mình: `x / y = 3`, `y / z = 4`. Khi đó:

- `x / z = 12`, `z / x = 1/12`, `y / x = 1/3`;
- `x / x = 1`, vì x đã có trong phương trình;
- `w / w = -1`, vì w chưa từng xuất hiện, nên không biết w có tồn tại;
- `x / w = -1`.

Mình từng nghĩ chỉ cần một hash map `"a/b" → v` và tra thẳng. Cách đó chỉ trả lời được đúng những cặp đã cho, cùng chiều ngược của chúng. Mọi câu hỏi còn lại cần đi qua các biến trung gian. Nên bài này là bài đồ thị.

Đề gốc: [Evaluate Division (LeetCode 399)](https://leetcode.com/problems/evaluate-division/).

## Cơ chế

Gọi E là số phương trình, V là số biến (V ≤ 2E), Q là số truy vấn.

### Cách 1: DFS cho mỗi truy vấn

Dựng [[concepts/adjacency-list|danh sách kề]] có trọng số: `a → (b, v)` và `b → (a, 1/v)`. Với truy vấn `c / d`:

1. Nếu c hoặc d không có trong đồ thị, trả `-1`.
2. Ngược lại, DFS từ c, mang theo tích hiện tại (bắt đầu bằng 1). Mỗi bước qua cạnh nặng w thì nhân tích với w.
3. Gặp d thì trả tích. Duyệt hết mà không gặp thì trả `-1`.

Đánh dấu đã thăm khi đẩy vào ngăn xếp, giống ga 2. Đồ thị có vòng (ví dụ `a/b`, `b/c`, `a/c`) vẫn an toàn. Vì dữ liệu không mâu thuẫn, mọi đường từ c tới d cho cùng một tích, nên đường DFS tìm thấy trước là đủ.

Mỗi truy vấn tốn O(V + E), tổng O(Q · (V + E)) thời gian và O(V + E) bộ nhớ. Với E, Q ≤ 20, cách này rất nhanh.

### Cách 2: union-find có trọng số

Mỗi biến có `parent[x]` như DSU thường, cộng thêm `ratio[x] = x / parent[x]`. Gốc có `ratio = 1`.

**`find(x)`** đi lên gốc rồi nén đường. Sau khi gọi đệ quy `find(p)` với `p = parent[x]`, đã có `ratio[p] = p / gốc`. Nên:

```text
ratio[x] mới = x / gốc = (x / p) · (p / gốc) = ratio[x] · ratio[p]
```

Rồi cho `parent[x] = gốc`. Sau `find`, mọi nút trên đường đi trỏ thẳng lên gốc với tỉ số đúng.

**Gộp theo phương trình `a / b = v`.** Gọi `ra = find(a)`, `rb = find(b)`. Lúc này `ratio[a] = a / ra` và `ratio[b] = b / rb`. Nếu `ra ≠ rb`, treo `ra` dưới `rb` với:

```text
ra / rb = (a / ratio[a]) / (b / ratio[b]) = v · ratio[b] / ratio[a]
```

**Trả lời `c / d`.** Hai biến phải đều đã xuất hiện và `find(c) = find(d)`. Khi đó `c / d = ratio[c] / ratio[d]`, vì cả hai đều tính theo cùng một gốc.

```mermaid
flowchart TB
    A["a / b = 2: treo a dưới b<br/>ratio[a] = 2"] --> B["c / d = 3: treo c dưới d<br/>ratio[c] = 3"]
    B --> C["b / d = 5: gốc của b là b<br/>gốc của d là d"]
    C --> D["treo b dưới d<br/>ratio[b] = 5 · 1 / 1 = 5"]
    D --> E["Hỏi a / c: find(a) nén<br/>ratio[a] = 2 · 5 = 10"]
    E --> F["a / c = 10 / 3"]
```

Dựng mất O(E · log V) trường hợp xấu với nén đường, mỗi truy vấn thêm một lần `find` gần O(1) khấu hao. Bộ nhớ O(V). DSU có lợi khi số truy vấn lớn: DFS phải duyệt lại đồ thị cho mỗi truy vấn, còn DSU đã gom sẵn. Trong giới hạn của đề (20 phương trình, 20 truy vấn), hai cách đều chạy tức thì. Một cách thứ ba là tính trước mọi cặp như Floyd–Warshall, tốn O(V³). Mình không cài cách này.

## Ví dụ chạy được

[TypeScript](../code/neetcode-evaluate-division/solution.ts) · [Python](../code/neetcode-evaluate-division/solution.py) · [Go](../code/neetcode-evaluate-division/solution.go) · [Java](../code/neetcode-evaluate-division/solution.java) · [JavaScript](../code/neetcode-evaluate-division/solution.js) · [PHP](../code/neetcode-evaluate-division/solution.php) · [Rust](../code/neetcode-evaluate-division/solution.rs)

Mỗi file chạy cả hai cách trên bảy ca và so với đáp án theo sai số tương đối 10⁻⁹. Bảy ca gồm: ví dụ `x, y, z` ở trên (kể cả `x / x` và biến lạ `w`), hai thành phần rời, một vòng có phương trình dư nhưng nhất quán, phép gộp hai gốc ở mục trên, một phương trình duy nhất với biến lạ, tên biến toàn chữ số (`1`, `01`, `10`), và 30 biến sinh từ giá trị ẩn, hỏi 80 cặp cộng một biến lạ.

```ts
type Pair = [string, string]

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
function calcByDfs(equations: Pair[], values: number[], queries: Pair[]): number[] {
  const adj = new Map<string, [string, number][]>()
  equations.forEach(([a, b], i) => {
    if (!adj.has(a)) adj.set(a, [])
    if (!adj.has(b)) adj.set(b, [])
    adj.get(a)!.push([b, values[i]])
    adj.get(b)!.push([a, 1 / values[i]])
  })
  return queries.map(([c, d]) => {
    if (!adj.has(c) || !adj.has(d)) return -1
    const seen = new Set([c])
    const stack: [string, number][] = [[c, 1]]
    while (stack.length > 0) {
      const [x, product] = stack.pop()!
      if (x === d) return product
      for (const [y, w] of adj.get(x)!) {
        if (!seen.has(y)) {
          seen.add(y)
          stack.push([y, product * w])
        }
      }
    }
    return -1
  })
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
function calcByWeightedDsu(equations: Pair[], values: number[], queries: Pair[]): number[] {
  const parent = new Map<string, string>()
  const ratio = new Map<string, number>()
  const find = (x: string): string => {
    const p = parent.get(x)!
    if (p === x) return x
    const root = find(p)
    ratio.set(x, ratio.get(x)! * ratio.get(p)!)
    parent.set(x, root)
    return root
  }
  equations.forEach(([a, b], i) => {
    for (const v of [a, b]) {
      if (!parent.has(v)) {
        parent.set(v, v)
        ratio.set(v, 1)
      }
    }
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) {
      parent.set(ra, rb)
      // ra / rb = (a / b) · (b / rb) / (a / ra)
      ratio.set(ra, (values[i] * ratio.get(b)!) / ratio.get(a)!)
    }
  })
  return queries.map(([c, d]) => {
    if (!parent.has(c) || !parent.has(d)) return -1
    if (find(c) !== find(d)) return -1
    return ratio.get(c)! / ratio.get(d)!
  })
}
```

```python
def calc_by_dfs(equations, values, queries):
    """Đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS."""
    adj = {}
    for (a, b), v in zip(equations, values):
        adj.setdefault(a, []).append((b, v))
        adj.setdefault(b, []).append((a, 1 / v))
    out = []
    for c, d in queries:
        if c not in adj or d not in adj:
            out.append(-1.0)
            continue
        seen, stack, answer = {c}, [(c, 1.0)], -1.0
        while stack:
            x, product = stack.pop()
            if x == d:
                answer = product
                break
            for y, w in adj[x]:
                if y not in seen:
                    seen.add(y)
                    stack.append((y, product * w))
        out.append(answer)
    return out


def calc_by_weighted_dsu(equations, values, queries):
    """ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc."""
    parent, ratio = {}, {}

    def find(x):
        p = parent[x]
        if p == x:
            return x
        root = find(p)
        ratio[x] *= ratio[p]
        parent[x] = root
        return root

    for (a, b), v in zip(equations, values):
        for var in (a, b):
            if var not in parent:
                parent[var], ratio[var] = var, 1.0
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            ratio[ra] = v * ratio[b] / ratio[a]
    out = []
    for c, d in queries:
        if c not in parent or d not in parent or find(c) != find(d):
            out.append(-1.0)
        else:
            out.append(ratio[c] / ratio[d])
    return out
```

```go
package main

import (
	"fmt"
	"math"
)

type edge struct {
	to     string
	weight float64
}

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
func calcByDfs(equations [][2]string, values []float64, queries [][2]string) []float64 {
	adj := map[string][]edge{}
	for i, eq := range equations {
		adj[eq[0]] = append(adj[eq[0]], edge{eq[1], values[i]})
		adj[eq[1]] = append(adj[eq[1]], edge{eq[0], 1 / values[i]})
	}
	out := []float64{}
	for _, q := range queries {
		answer := -1.0
		_, okC := adj[q[0]]
		_, okD := adj[q[1]]
		if okC && okD {
			type item struct {
				node    string
				product float64
			}
			seen := map[string]bool{q[0]: true}
			stack := []item{{q[0], 1}}
			for len(stack) > 0 {
				top := stack[len(stack)-1]
				stack = stack[:len(stack)-1]
				if top.node == q[1] {
					answer = top.product
					break
				}
				for _, e := range adj[top.node] {
					if !seen[e.to] {
						seen[e.to] = true
						stack = append(stack, item{e.to, top.product * e.weight})
					}
				}
			}
		}
		out = append(out, answer)
	}
	return out
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
type weightedDsu struct {
	parent map[string]string
	ratio  map[string]float64
}

func (d *weightedDsu) find(x string) string {
	p := d.parent[x]
	if p == x {
		return x
	}
	root := d.find(p)
	d.ratio[x] *= d.ratio[p]
	d.parent[x] = root
	return root
}

func calcByWeightedDsu(equations [][2]string, values []float64, queries [][2]string) []float64 {
	d := &weightedDsu{map[string]string{}, map[string]float64{}}
	for i, eq := range equations {
		for _, v := range eq {
			if _, ok := d.parent[v]; !ok {
				d.parent[v], d.ratio[v] = v, 1
			}
		}
		ra, rb := d.find(eq[0]), d.find(eq[1])
		if ra != rb {
			d.parent[ra] = rb
			d.ratio[ra] = values[i] * d.ratio[eq[1]] / d.ratio[eq[0]]
		}
	}
	out := []float64{}
	for _, q := range queries {
		_, okC := d.parent[q[0]]
		_, okD := d.parent[q[1]]
		if !okC || !okD || d.find(q[0]) != d.find(q[1]) {
			out = append(out, -1)
		} else {
			out = append(out, d.ratio[q[0]]/d.ratio[q[1]])
		}
	}
	return out
}
```

```java
record Edge(String to, double weight) {}

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
static double[] calcByDfs(String[][] equations, double[] values, String[][] queries) {
    Map<String, List<Edge>> adj = new HashMap<>();
    for (int i = 0; i < equations.length; i++) {
        String a = equations[i][0], b = equations[i][1];
        adj.computeIfAbsent(a, k -> new ArrayList<>()).add(new Edge(b, values[i]));
        adj.computeIfAbsent(b, k -> new ArrayList<>()).add(new Edge(a, 1 / values[i]));
    }
    double[] out = new double[queries.length];
    for (int q = 0; q < queries.length; q++) {
        String c = queries[q][0], d = queries[q][1];
        out[q] = -1;
        if (!adj.containsKey(c) || !adj.containsKey(d)) continue;
        Set<String> seen = new HashSet<>(List.of(c));
        Deque<String> nodes = new ArrayDeque<>(List.of(c));
        Deque<Double> products = new ArrayDeque<>(List.of(1.0));
        while (!nodes.isEmpty()) {
            String x = nodes.pop();
            double product = products.pop();
            if (x.equals(d)) {
                out[q] = product;
                break;
            }
            for (Edge e : adj.get(x)) {
                if (seen.add(e.to())) {
                    nodes.push(e.to());
                    products.push(product * e.weight());
                }
            }
        }
    }
    return out;
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
static Map<String, String> parent;
static Map<String, Double> ratio;

static String find(String x) {
    String p = parent.get(x);
    if (p.equals(x)) return x;
    String root = find(p);
    ratio.put(x, ratio.get(x) * ratio.get(p));
    parent.put(x, root);
    return root;
}

static double[] calcByWeightedDsu(String[][] equations, double[] values, String[][] queries) {
    parent = new HashMap<>();
    ratio = new HashMap<>();
    for (int i = 0; i < equations.length; i++) {
        String a = equations[i][0], b = equations[i][1];
        for (String v : equations[i]) {
            if (parent.putIfAbsent(v, v) == null) ratio.put(v, 1.0);
        }
        String ra = find(a), rb = find(b);
        if (!ra.equals(rb)) {
            parent.put(ra, rb);
            ratio.put(ra, values[i] * ratio.get(b) / ratio.get(a));
        }
    }
    double[] out = new double[queries.length];
    for (int q = 0; q < queries.length; q++) {
        String c = queries[q][0], d = queries[q][1];
        if (!parent.containsKey(c) || !parent.containsKey(d) || !find(c).equals(find(d))) out[q] = -1;
        else out[q] = ratio.get(c) / ratio.get(d);
    }
    return out;
}
```

```javascript
// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
function calcByDfs(equations, values, queries) {
  const adj = new Map()
  equations.forEach(([a, b], i) => {
    if (!adj.has(a)) adj.set(a, [])
    if (!adj.has(b)) adj.set(b, [])
    adj.get(a).push([b, values[i]])
    adj.get(b).push([a, 1 / values[i]])
  })
  return queries.map(([c, d]) => {
    if (!adj.has(c) || !adj.has(d)) return -1
    const seen = new Set([c])
    const stack = [[c, 1]]
    while (stack.length > 0) {
      const [x, product] = stack.pop()
      if (x === d) return product
      for (const [y, w] of adj.get(x)) {
        if (!seen.has(y)) {
          seen.add(y)
          stack.push([y, product * w])
        }
      }
    }
    return -1
  })
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
function calcByWeightedDsu(equations, values, queries) {
  const parent = new Map()
  const ratio = new Map()
  const find = (x) => {
    const p = parent.get(x)
    if (p === x) return x
    const root = find(p)
    ratio.set(x, ratio.get(x) * ratio.get(p))
    parent.set(x, root)
    return root
  }
  equations.forEach(([a, b], i) => {
    for (const v of [a, b]) {
      if (!parent.has(v)) {
        parent.set(v, v)
        ratio.set(v, 1)
      }
    }
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) {
      parent.set(ra, rb)
      ratio.set(ra, (values[i] * ratio.get(b)) / ratio.get(a))
    }
  })
  return queries.map(([c, d]) => {
    if (!parent.has(c) || !parent.has(d)) return -1
    if (find(c) !== find(d)) return -1
    return ratio.get(c) / ratio.get(d)
  })
}
```

```php
<?php
declare(strict_types=1);

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
function calcByDfs(array $equations, array $values, array $queries): array
{
    $adj = [];
    foreach ($equations as $i => [$a, $b]) {
        $adj[$a][] = [$b, (float) $values[$i]];
        $adj[$b][] = [$a, 1 / $values[$i]];
    }
    $out = [];
    foreach ($queries as [$c, $d]) {
        $answer = -1.0;
        if (isset($adj[$c], $adj[$d])) {
            $seen = [$c => true];
            $stack = [[$c, 1.0]];
            while ($stack) {
                [$x, $product] = array_pop($stack);
                if ((string) $x === (string) $d) {
                    $answer = $product;
                    break;
                }
                foreach ($adj[$x] as [$y, $w]) {
                    if (!isset($seen[$y])) {
                        $seen[$y] = true;
                        $stack[] = [$y, $product * $w];
                    }
                }
            }
        }
        $out[] = $answer;
    }
    return $out;
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
final class WeightedDsu
{
    public array $parent = [];
    public array $ratio = [];

    public function add(string $x): void
    {
        if (!isset($this->parent[$x])) {
            $this->parent[$x] = $x;
            $this->ratio[$x] = 1.0;
        }
    }

    public function find(string $x): string
    {
        $p = (string) $this->parent[$x];
        if ($p === $x) {
            return $x;
        }
        $root = $this->find($p);
        $this->ratio[$x] *= $this->ratio[$p];
        $this->parent[$x] = $root;
        return $root;
    }
}

function calcByWeightedDsu(array $equations, array $values, array $queries): array
{
    $dsu = new WeightedDsu();
    foreach ($equations as $i => [$a, $b]) {
        $dsu->add($a);
        $dsu->add($b);
        $ra = $dsu->find($a);
        $rb = $dsu->find($b);
        if ($ra !== $rb) {
            $dsu->parent[$ra] = $rb;
            $dsu->ratio[$ra] = $values[$i] * $dsu->ratio[$b] / $dsu->ratio[$a];
        }
    }
    $out = [];
    foreach ($queries as [$c, $d]) {
        if (!isset($dsu->parent[$c], $dsu->parent[$d]) || $dsu->find($c) !== $dsu->find($d)) {
            $out[] = -1.0;
        } else {
            $out[] = $dsu->ratio[$c] / $dsu->ratio[$d];
        }
    }
    return $out;
}
```

```rust
use std::collections::{HashMap, HashSet};

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
fn calc_by_dfs(equations: &[[&str; 2]], values: &[f64], queries: &[[&str; 2]]) -> Vec<f64> {
    let mut adj: HashMap<&str, Vec<(&str, f64)>> = HashMap::new();
    for (&[a, b], &v) in equations.iter().zip(values) {
        adj.entry(a).or_default().push((b, v));
        adj.entry(b).or_default().push((a, 1.0 / v));
    }
    queries
        .iter()
        .map(|&[c, d]| {
            if !adj.contains_key(c) || !adj.contains_key(d) {
                return -1.0;
            }
            let mut seen = HashSet::from([c]);
            let mut stack = vec![(c, 1.0)];
            while let Some((x, product)) = stack.pop() {
                if x == d {
                    return product;
                }
                for &(y, w) in &adj[x] {
                    if seen.insert(y) {
                        stack.push((y, product * w));
                    }
                }
            }
            -1.0
        })
        .collect()
}

// Cách 2: union-find có trọng số trên chỉ số biến.
// ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
struct WeightedDsu {
    parent: Vec<usize>,
    ratio: Vec<f64>,
}

impl WeightedDsu {
    fn find(&mut self, x: usize) -> usize {
        let p = self.parent[x];
        if p == x {
            return x;
        }
        let root = self.find(p);
        self.ratio[x] *= self.ratio[p];
        self.parent[x] = root;
        root
    }
}

fn calc_by_weighted_dsu(equations: &[[&str; 2]], values: &[f64], queries: &[[&str; 2]]) -> Vec<f64> {
    let mut id: HashMap<&str, usize> = HashMap::new();
    let mut dsu = WeightedDsu { parent: Vec::new(), ratio: Vec::new() };
    for (&[a, b], &v) in equations.iter().zip(values) {
        for name in [a, b] {
            if !id.contains_key(name) {
                id.insert(name, dsu.parent.len());
                dsu.parent.push(dsu.parent.len());
                dsu.ratio.push(1.0);
            }
        }
        let (ia, ib) = (id[a], id[b]);
        let (ra, rb) = (dsu.find(ia), dsu.find(ib));
        if ra != rb {
            dsu.parent[ra] = rb;
            dsu.ratio[ra] = v * dsu.ratio[ib] / dsu.ratio[ia];
        }
    }
    queries
        .iter()
        .map(|&[c, d]| match (id.get(c), id.get(d)) {
            (Some(&ic), Some(&id_d)) if dsu.find(ic) == dsu.find(id_d) => dsu.ratio[ic] / dsu.ratio[id_d],
            _ => -1.0,
        })
        .collect()
}
```

```text
7/7 ca đúng
```

Cả bảy ngôn ngữ đều in dòng trên.

## Hiểu lầm và bẫy hay gặp

- **Tra thẳng bảng tỉ số.** Một hash map `"a/b"` chỉ trả lời các cặp đã cho. Phải đi qua biến trung gian.
- **`x / x` luôn bằng 1.** Chỉ đúng khi x đã xuất hiện trong phương trình. Biến lạ thì trả `-1`, kể cả khi chia cho chính nó.
- **Nén đường mà quên nhân tỉ số.** Nếu chỉ đổi `parent[x] = gốc` mà giữ `ratio[x]` cũ, nhóm vẫn đúng nhưng mọi phép chia sau đó sai. Phải gọi `find(p)` trước, rồi mới nhân `ratio[x] *= ratio[p]`.
- **Treo sai chiều khi gộp.** Công thức `v · ratio[b] / ratio[a]` là tỉ số `ra / rb`, chỉ đúng khi treo `ra` dưới `rb`. Treo ngược thì phải lấy nghịch đảo.
- **So số thực bằng `===`.** `1/3 · 3` có thể không ra đúng `1`. Bộ kiểm tra so theo sai số, LeetCode cũng vậy.
- **PHP: tên biến toàn chữ số.** PHP đổi khóa mảng `"10"` thành số nguyên `10`, nhưng giữ `"01"` là chuỗi. Mình đã chạy thử: `array_keys` trả về `int(1)`, `"01"`, `int(10)`. Đưa khóa đó vào một hàm khai báo `string` trong `strict_types` sẽ ném `TypeError`. Bản PHP chỉ lấy tên từ đầu vào hoặc từ giá trị đã lưu, và ép `(string)` khi so. Ca `1`, `01`, `10` kiểm đúng chỗ này.
- **JavaScript: dùng object thường làm sổ.** `{}` đổi mọi khóa thành chuỗi và có sẵn các khóa như `constructor`. `Map` tránh được cả hai.
- **Đệ quy trong `find`.** Với V ≤ 40 biến, độ sâu đệ quy nhỏ. Bài lớn hơn nên viết `find` bằng vòng lặp hai lượt: lượt một đi lên gốc, lượt hai nén đường và nhân tỉ số.

## Câu hỏi tự kiểm tra

> [!question]- Với `a / b = 2` và `c / d = 3`, `a / c` bằng bao nhiêu?
> `-1`. Hai phương trình không chung biến, nên a và c nằm ở hai thành phần khác nhau.

> [!question]- Sau `find(x)`, `ratio[x]` nghĩa là gì?
> Là `x / gốc`, vì sau khi nén đường x trỏ thẳng lên gốc.

> [!question]- Vì sao DFS chỉ cần đường đầu tiên tìm thấy, không cần thử mọi đường?
> Đề bảo đảm không mâu thuẫn, nên mọi đường từ c tới d cho cùng một tích.

> [!question]- Khi nào union-find có trọng số đáng hơn DFS?
> Khi số truy vấn lớn. DFS duyệt lại đồ thị cho mỗi truy vấn, còn DSU chỉ cần hai lần `find` gần O(1).

## Tham khảo

- [Evaluate Division (LeetCode 399)](https://leetcode.com/problems/evaluate-division/)
- [cp-algorithms: Disjoint Set Union, mục lưu thêm thông tin trên cạnh tới cha](https://cp-algorithms.com/data_structures/disjoint_set_union.html)
- [PHP manual: Arrays (ép kiểu khóa)](https://www.php.net/manual/en/language.types.array.php)
