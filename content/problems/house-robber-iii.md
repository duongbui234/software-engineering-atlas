---
title: "House Robber III"
description: "Chọn các nút không kề nhau trên cây nhị phân để tổng lớn nhất, bằng cách cho mỗi nút trả lên một cặp số: lấy nút này và bỏ nút này."
date: 2026-12-05
tags: [algorithms, neetcode, tree, dynamic-programming]
type: problem
level: intermediate
draft: false
lc: 337
sources:
  - https://leetcode.com/problems/house-robber-iii/
  - https://docs.python.org/3/library/sys.html#sys.setrecursionlimit
---

> [!tldr] Đọc nhanh
> - Chọn một tập nút trên cây nhị phân sao cho **không có cha và con nào cùng được chọn**, và tổng giá trị lớn nhất.
> - Thử thẳng hai lựa chọn ở mỗi nút thì cây con bị tính đi tính lại. Trên một chuỗi 30 nút, cách đó gọi hàm 7 049 153 lần.
> - Cho mỗi nút trả về **một cặp**: tổng tốt nhất của cây con nếu lấy nút này, và nếu bỏ nút này. Cha ghép hai cặp của con trong O(1), cả cây O(n).
> - Khi bỏ một nút, con của nó được tự do: lấy `max` của cặp con, không bắt buộc lấy con.

> [!info] Bối cảnh
> Bài LeetCode 337 thuộc [[posts/2026-11-25-neetcode-tree-recursion|ga LINK-03: Đệ quy trên cây]] trên **tuyến NeetCode: Cấu trúc liên kết**. Ở ga này hàm đệ quy trả lên một con số (chiều cao, số nút). Bài này cần trả lên hai con số. Nó cũng là bản trên cây của [[problems/house-robber|House Robber]] ở [[posts/2026-11-27-neetcode-linear-dp|ga DP-01: Truy hồi một chiều]], nơi các nhà xếp thành một hàng.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Cây nhị phân**: mỗi nút có tối đa hai con, trái và phải. Xem [[concepts/binary-tree|Binary Tree]].
> - **Kề nhau** ở đây nghĩa là cha và con trực tiếp. Ông và cháu không kề nhau.
> - **Hậu thứ tự**: xử lý hai cây con trước, rồi mới tới nút. Xem [[concepts/post-order-traversal|Post-order Traversal]].
> - **Ghi nhớ (memoization)**: lưu kết quả đã tính để lần sau đọc lại. Xem [[concepts/memoization|Memoization]].
> - **Quy hoạch động trên cây**: mỗi nút giữ một trạng thái nhỏ, tính từ trạng thái của các con. Xem [[concepts/tree-dp|Tree DP]].

## Hình dung trước: mời tiệc theo sơ đồ công ty

Công ty tổ chức tiệc và có một luật: không ai đi cùng sếp trực tiếp của mình, vì cả hai sẽ ngại. Mỗi người có một "điểm vui" khi được mời. Muốn tổng điểm vui lớn nhất, giám đốc không tự xét hết mọi tổ hợp. Mỗi trưởng nhóm báo lên hai con số: "nhóm tôi vui được bao nhiêu nếu tôi đi" và "nếu tôi ở nhà".

| Đời thường | Khái niệm |
|---|---|
| Mỗi nhân viên và điểm vui của họ | Nút và `val` |
| Sếp trực tiếp | Nút cha |
| Không đi cùng sếp trực tiếp | Không chọn hai nút kề nhau |
| Hai con số trưởng nhóm báo lên | Cặp `(take, skip)` của cây con |
| Nhân viên báo trước, sếp tổng hợp sau | [[concepts/post-order-traversal\|Hậu thứ tự]] |
| Giám đốc chọn số lớn hơn | `max(take, skip)` ở gốc |

```mermaid
flowchart TB
  A["Nhân viên không có cấp dưới<br/>báo: đi = điểm mình, ở nhà = 0"]
  B["Trưởng nhóm nhận hai cặp từ cấp dưới"]
  C["Nếu mình đi: cấp dưới phải ở nhà<br/>cộng các số 'ở nhà'"]
  D["Nếu mình ở nhà: cấp dưới tự chọn<br/>cộng số lớn hơn của mỗi cặp"]
  E["Giám đốc chọn số lớn hơn<br/>trong cặp của mình"]
  A --> B --> C --> D --> E
```

## Vấn đề: chọn nút không kề nhau trên cây

Cho gốc của một cây nhị phân có từ 1 đến 10⁴ nút, mỗi nút mang giá trị nguyên trong [0, 10⁴]. Chọn một tập nút sao cho không nút nào được chọn cùng với cha trực tiếp của nó, và trả về tổng giá trị lớn nhất có thể. Ví dụ cây theo tầng `[3, 4, 5, 1, 3, null, 1]` cho 9: lấy 4 và 5, bỏ gốc 3.

Mình từng nghĩ chỉ cần so tổng các tầng chẵn với tổng các tầng lẻ. Cây `[4, 1, null, 2, null, 3]` là một chuỗi 4 → 1 → 2 → 3. Tầng chẵn cho 4 + 2 = 6, tầng lẻ cho 1 + 3 = 4, nhưng lấy 4 và 3 được 7. Hai nút được chọn có thể cách nhau hai tầng, và hai nhánh khác nhau có thể chọn tầng khác nhau.

## Cơ chế

### Cách 1: thử thẳng hai lựa chọn

Ở mỗi nút có hai khả năng. Lấy nút này thì không được lấy hai con, nên cộng `val` với kết quả của bốn cháu. Bỏ nút này thì cộng kết quả của hai con. Trả về số lớn hơn.

Cách này đúng nhưng gọi lại cùng một cây con nhiều lần: cháu được gọi một lần từ ông và một lần từ cha. Trên một chuỗi, số lần gọi tăng như dãy Fibonacci. Bản TypeScript đếm được 7 049 153 lần gọi cho chuỗi 30 nút, so với 61 lần của cách 3.

### Cách 2: ghi nhớ theo nút

Giữ nguyên công thức, nhưng lưu kết quả của mỗi nút vào một bảng băm có khóa là **chính nút đó**, không phải giá trị của nó. Mỗi nút chỉ tính một lần, nên thời gian còn O(n). Bộ nhớ là O(n) cho bảng cộng O(h) cho ngăn xếp gọi hàm, với h là chiều cao cây.

### Cách 3: trả lên một cặp số

Thay vì hỏi cháu, cho mỗi nút trả về cặp `(take, skip)`:
- `take` = `val` + `skip` của con trái + `skip` của con phải: đã lấy nút thì hai con phải bị bỏ.
- `skip` = `max(take, skip)` của con trái + `max(take, skip)` của con phải: đã bỏ nút thì mỗi con tự chọn cách tốt hơn.

Nút rỗng trả `(0, 0)`. Đáp án là `max(take, skip)` ở gốc. Mỗi nút được thăm đúng một lần theo hậu thứ tự, nên thời gian O(n), bộ nhớ O(h) và không cần bảng. Đây là [[concepts/tree-dp|quy hoạch động trên cây]]: trạng thái của một nút chỉ là hai số, tính từ trạng thái của các con.

Với cây `[3, 4, 5, 1, 3, null, 1]`, các cặp đi từ lá lên gốc như sau:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 10, "rankSpacing": 30, "padding": 6}}}%%
flowchart TB
  R["3: lấy 3+4+1 = 8<br/>bỏ 4+5 = 9"]
  A["4: lấy 4<br/>bỏ 1+3 = 4"]
  B["5: lấy 5<br/>bỏ 1"]
  C["1: lấy 1<br/>bỏ 0"]
  D["3: lấy 3<br/>bỏ 0"]
  E["1: lấy 1<br/>bỏ 0"]
  R --- A
  R --- B
  A --- C
  A --- D
  B --- E
```

Gốc chọn `max(8, 9) = 9`. Ở nút 4, `take` và `skip` bằng nhau. Gốc vẫn dùng `max(4, 4)` và không cần biết nút 4 có được chọn hay không.

### Cách 4: tự giữ ngăn xếp

Cây có thể là một chuỗi 10⁴ nút, nên đệ quy sâu 10⁴ tầng. Trên máy mình, cách 3 bằng TypeScript ném `RangeError` ở chuỗi 10 000 nút với ngăn xếp mặc định của Node 24, còn Python dừng ở giới hạn 1 000 tầng nếu không nâng [[concepts/recursion-depth-limit|giới hạn đệ quy]]. Bản lặp dùng một [[concepts/stack|ngăn xếp]] để liệt kê nút theo kiểu tiền thứ tự (cha luôn đứng trước con), rồi đi ngược danh sách đó để mỗi con được tính trước cha. Công thức cặp giữ nguyên. Thời gian vẫn O(n), bộ nhớ O(n) cho danh sách và bảng cặp.

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Thử thẳng | Hàm mũ trên chuỗi | O(h) | Chỉ dùng để đối chiếu |
| Ghi nhớ theo nút | O(n) | O(n) + O(h) | Khóa phải là nút, không phải giá trị |
| Cặp `(take, skip)` | O(n) | O(h) | Lời giải gọn nhất |
| Cặp, tự giữ ngăn xếp | O(n) | O(n) | An toàn với chuỗi 10⁴ nút |

## Ví dụ chạy được

[TypeScript](../code/neetcode-house-robber-iii/solution.ts) · [Python](../code/neetcode-house-robber-iii/solution.py) · [Go](../code/neetcode-house-robber-iii/solution.go) · [Java](../code/neetcode-house-robber-iii/solution.java) · [JavaScript](../code/neetcode-house-robber-iii/solution.js) · [PHP](../code/neetcode-house-robber-iii/solution.php) · [Rust](../code/neetcode-house-robber-iii/solution.rs)

Mỗi file chạy 8 ca. Năm ca cố định kiểm cả bốn cách, trong đó có ví dụ "so tầng chẵn lẻ" ở trên và cây `[2, 1, 3, null, 4]`, nơi `skip` phải dùng `max` của con. Ca thứ sáu đối chiếu bốn cách trên 300 cây ngẫu nhiên đến 14 nút. Hai ca cuối dùng chuỗi chỉ có con trái: chuỗi 1 000 nút cho ba cách nhanh, chuỗi 10 000 nút cho bản tự giữ ngăn xếp. Bản Go chạy cả cách 3 trên chuỗi 10 000 nút, vì ngăn xếp goroutine tự nới ra.

```ts
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
function robBrute(node: TreeNode | null): number {
  calls++
  if (!node) return 0
  let take = node.val
  if (node.left) take += robBrute(node.left.left) + robBrute(node.left.right)
  if (node.right) take += robBrute(node.right.left) + robBrute(node.right.right)
  const skip = robBrute(node.left) + robBrute(node.right)
  return Math.max(take, skip)
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút.
function robMemo(root: TreeNode | null): number {
  const memo = new Map<TreeNode, number>()
  const go = (node: TreeNode | null): number => {
    if (!node) return 0
    const cached = memo.get(node)
    if (cached !== undefined) return cached
    let take = node.val
    if (node.left) take += go(node.left.left) + go(node.left.right)
    if (node.right) take += go(node.right.left) + go(node.right.right)
    const best = Math.max(take, go(node.left) + go(node.right))
    memo.set(node, best)
    return best
  }
  return go(root)
}

// Cách 3: mỗi nút trả một cặp [lấy nút này, bỏ nút này], duyệt hậu thứ tự.
function rob(root: TreeNode | null): number {
  const pair = (node: TreeNode | null): [number, number] => {
    calls++
    if (!node) return [0, 0]
    const [lTake, lSkip] = pair(node.left)
    const [rTake, rSkip] = pair(node.right)
    const take = node.val + lSkip + rSkip
    const skip = Math.max(lTake, lSkip) + Math.max(rTake, rSkip)
    return [take, skip]
  }
  return Math.max(...pair(root))
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
function robIterative(root: TreeNode | null): number {
  if (!root) return 0
  const order: TreeNode[] = []
  const stack = [root]
  while (stack.length > 0) {
    const node = stack.pop()!
    order.push(node) // cha luôn đứng trước con trong order
    if (node.left) stack.push(node.left)
    if (node.right) stack.push(node.right)
  }
  const pairs = new Map<TreeNode | null, [number, number]>([[null, [0, 0]]])
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i]
    const [lTake, lSkip] = pairs.get(node.left)!
    const [rTake, rSkip] = pairs.get(node.right)!
    pairs.set(node, [node.val + lSkip + rSkip, Math.max(lTake, lSkip) + Math.max(rTake, rSkip)])
  }
  return Math.max(...pairs.get(root)!)
}
```

```python
def rob_brute(node):
    """Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần."""
    if node is None:
        return 0
    take = node.val
    if node.left:
        take += rob_brute(node.left.left) + rob_brute(node.left.right)
    if node.right:
        take += rob_brute(node.right.left) + rob_brute(node.right.right)
    return max(take, rob_brute(node.left) + rob_brute(node.right))


def rob_memo(root):
    """Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút."""
    memo = {}

    def go(node):
        if node is None:
            return 0
        if node in memo:
            return memo[node]
        take = node.val
        if node.left:
            take += go(node.left.left) + go(node.left.right)
        if node.right:
            take += go(node.right.left) + go(node.right.right)
        memo[node] = max(take, go(node.left) + go(node.right))
        return memo[node]

    return go(root)


def rob(root):
    """Cách 3: mỗi nút trả một cặp (lấy nút này, bỏ nút này), duyệt hậu thứ tự."""

    def pair(node):
        if node is None:
            return 0, 0
        l_take, l_skip = pair(node.left)
        r_take, r_skip = pair(node.right)
        return node.val + l_skip + r_skip, max(l_take, l_skip) + max(r_take, r_skip)

    return max(pair(root))


def rob_iterative(root):
    """Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy."""
    if root is None:
        return 0
    order, stack = [], [root]
    while stack:
        node = stack.pop()
        order.append(node)  # cha luôn đứng trước con trong order
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    pairs = {None: (0, 0)}
    for node in reversed(order):
        l_take, l_skip = pairs[node.left]
        r_take, r_skip = pairs[node.right]
        pairs[node] = (node.val + l_skip + r_skip, max(l_take, l_skip) + max(r_take, r_skip))
    return max(pairs[root])
```

```go
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
func robBrute(node *TreeNode) int {
	if node == nil {
		return 0
	}
	take := node.Val
	if node.Left != nil {
		take += robBrute(node.Left.Left) + robBrute(node.Left.Right)
	}
	if node.Right != nil {
		take += robBrute(node.Right.Left) + robBrute(node.Right.Right)
	}
	return max(take, robBrute(node.Left)+robBrute(node.Right))
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo con trỏ nút.
func robMemo(root *TreeNode) int {
	memo := map[*TreeNode]int{}
	var walk func(*TreeNode) int
	walk = func(node *TreeNode) int {
		if node == nil {
			return 0
		}
		if v, ok := memo[node]; ok {
			return v
		}
		take := node.Val
		if node.Left != nil {
			take += walk(node.Left.Left) + walk(node.Left.Right)
		}
		if node.Right != nil {
			take += walk(node.Right.Left) + walk(node.Right.Right)
		}
		memo[node] = max(take, walk(node.Left)+walk(node.Right))
		return memo[node]
	}
	return walk(root)
}

// Cách 3: mỗi nút trả một cặp (lấy nút này, bỏ nút này), duyệt hậu thứ tự.
func rob(root *TreeNode) int {
	var pair func(*TreeNode) (int, int)
	pair = func(node *TreeNode) (int, int) {
		if node == nil {
			return 0, 0
		}
		lTake, lSkip := pair(node.Left)
		rTake, rSkip := pair(node.Right)
		return node.Val + lSkip + rSkip, max(lTake, lSkip) + max(rTake, rSkip)
	}
	take, skip := pair(root)
	return max(take, skip)
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
func robIterative(root *TreeNode) int {
	if root == nil {
		return 0
	}
	order := []*TreeNode{}
	stack := []*TreeNode{root}
	for len(stack) > 0 {
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		order = append(order, node) // cha luôn đứng trước con trong order
		if node.Left != nil {
			stack = append(stack, node.Left)
		}
		if node.Right != nil {
			stack = append(stack, node.Right)
		}
	}
	pairs := map[*TreeNode][2]int{nil: {0, 0}}
	for i := len(order) - 1; i >= 0; i-- {
		node := order[i]
		l, r := pairs[node.Left], pairs[node.Right]
		pairs[node] = [2]int{node.Val + l[1] + r[1], max(l[0], l[1]) + max(r[0], r[1])}
	}
	return max(pairs[root][0], pairs[root][1])
}
```

```java
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
static int robBrute(TreeNode node) {
    if (node == null) return 0;
    int take = node.val;
    if (node.left != null) take += robBrute(node.left.left) + robBrute(node.left.right);
    if (node.right != null) take += robBrute(node.right.left) + robBrute(node.right.right);
    return Math.max(take, robBrute(node.left) + robBrute(node.right));
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút.
static int robMemo(TreeNode root) {
    return memo(root, new IdentityHashMap<>());
}

static int memo(TreeNode node, Map<TreeNode, Integer> seen) {
    if (node == null) return 0;
    Integer cached = seen.get(node);
    if (cached != null) return cached;
    int take = node.val;
    if (node.left != null) take += memo(node.left.left, seen) + memo(node.left.right, seen);
    if (node.right != null) take += memo(node.right.left, seen) + memo(node.right.right, seen);
    int best = Math.max(take, memo(node.left, seen) + memo(node.right, seen));
    seen.put(node, best);
    return best;
}

// Cách 3: mỗi nút trả một cặp {lấy nút này, bỏ nút này}, duyệt hậu thứ tự.
static int rob(TreeNode root) {
    int[] p = pair(root);
    return Math.max(p[0], p[1]);
}

static int[] pair(TreeNode node) {
    if (node == null) return new int[] {0, 0};
    int[] l = pair(node.left), r = pair(node.right);
    return new int[] {node.val + l[1] + r[1], Math.max(l[0], l[1]) + Math.max(r[0], r[1])};
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
static int robIterative(TreeNode root) {
    if (root == null) return 0;
    var order = new ArrayList<TreeNode>();
    var stack = new ArrayDeque<TreeNode>();
    stack.push(root);
    while (!stack.isEmpty()) {
        var node = stack.pop();
        order.add(node); // cha luôn đứng trước con trong order
        if (node.left != null) stack.push(node.left);
        if (node.right != null) stack.push(node.right);
    }
    var pairs = new HashMap<TreeNode, int[]>();
    pairs.put(null, new int[] {0, 0});
    for (int i = order.size() - 1; i >= 0; i--) {
        var node = order.get(i);
        int[] l = pairs.get(node.left), r = pairs.get(node.right);
        pairs.put(node, new int[] {node.val + l[1] + r[1], Math.max(l[0], l[1]) + Math.max(r[0], r[1])});
    }
    int[] p = pairs.get(root);
    return Math.max(p[0], p[1]);
}
```

```javascript
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
function robBrute(node) {
  if (!node) return 0
  let take = node.val
  if (node.left) take += robBrute(node.left.left) + robBrute(node.left.right)
  if (node.right) take += robBrute(node.right.left) + robBrute(node.right.right)
  return Math.max(take, robBrute(node.left) + robBrute(node.right))
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút.
function robMemo(root) {
  const memo = new Map()
  const go = (node) => {
    if (!node) return 0
    if (memo.has(node)) return memo.get(node)
    let take = node.val
    if (node.left) take += go(node.left.left) + go(node.left.right)
    if (node.right) take += go(node.right.left) + go(node.right.right)
    const best = Math.max(take, go(node.left) + go(node.right))
    memo.set(node, best)
    return best
  }
  return go(root)
}

// Cách 3: mỗi nút trả một cặp [lấy nút này, bỏ nút này], duyệt hậu thứ tự.
function rob(root) {
  const pair = (node) => {
    if (!node) return [0, 0]
    const [lTake, lSkip] = pair(node.left)
    const [rTake, rSkip] = pair(node.right)
    return [node.val + lSkip + rSkip, Math.max(lTake, lSkip) + Math.max(rTake, rSkip)]
  }
  return Math.max(...pair(root))
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
function robIterative(root) {
  if (!root) return 0
  const order = []
  const stack = [root]
  while (stack.length > 0) {
    const node = stack.pop()
    order.push(node) // cha luôn đứng trước con trong order
    if (node.left) stack.push(node.left)
    if (node.right) stack.push(node.right)
  }
  const pairs = new Map([[null, [0, 0]]])
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i]
    const [lTake, lSkip] = pairs.get(node.left)
    const [rTake, rSkip] = pairs.get(node.right)
    pairs.set(node, [node.val + lSkip + rSkip, Math.max(lTake, lSkip) + Math.max(rTake, rSkip)])
  }
  return Math.max(...pairs.get(root))
}
```

```php
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
function robBrute(?TreeNode $node): int {
    if ($node === null) return 0;
    $take = $node->val;
    if ($node->left) $take += robBrute($node->left->left) + robBrute($node->left->right);
    if ($node->right) $take += robBrute($node->right->left) + robBrute($node->right->right);
    return max($take, robBrute($node->left) + robBrute($node->right));
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút (spl_object_id).
function robMemo(?TreeNode $root): int {
    $memo = [];
    $go = function (?TreeNode $node) use (&$go, &$memo): int {
        if ($node === null) return 0;
        $id = spl_object_id($node);
        if (isset($memo[$id])) return $memo[$id];
        $take = $node->val;
        if ($node->left) $take += $go($node->left->left) + $go($node->left->right);
        if ($node->right) $take += $go($node->right->left) + $go($node->right->right);
        return $memo[$id] = max($take, $go($node->left) + $go($node->right));
    };
    return $go($root);
}

// Cách 3: mỗi nút trả một cặp [lấy nút này, bỏ nút này], duyệt hậu thứ tự.
function robPair(?TreeNode $node): array {
    if ($node === null) return [0, 0];
    [$lTake, $lSkip] = robPair($node->left);
    [$rTake, $rSkip] = robPair($node->right);
    return [$node->val + $lSkip + $rSkip, max($lTake, $lSkip) + max($rTake, $rSkip)];
}

function rob(?TreeNode $root): int {
    return max(robPair($root));
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
function robIterative(?TreeNode $root): int {
    if ($root === null) return 0;
    $order = [];
    $stack = [$root];
    while ($stack) {
        $node = array_pop($stack);
        $order[] = $node; // cha luôn đứng trước con trong order
        if ($node->left) $stack[] = $node->left;
        if ($node->right) $stack[] = $node->right;
    }
    $pairs = [];
    for ($i = count($order) - 1; $i >= 0; $i--) {
        $node = $order[$i];
        [$lTake, $lSkip] = $node->left === null ? [0, 0] : $pairs[spl_object_id($node->left)];
        [$rTake, $rSkip] = $node->right === null ? [0, 0] : $pairs[spl_object_id($node->right)];
        $pairs[spl_object_id($node)] = [$node->val + $lSkip + $rSkip, max($lTake, $lSkip) + max($rTake, $rSkip)];
    }
    return max($pairs[spl_object_id($root)]);
}
```

```rust
fn children(node: &Node) -> (Node, Node) {
    match node {
        Some(n) => (n.borrow().left.clone(), n.borrow().right.clone()),
        None => (None, None),
    }
}

// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
fn rob_brute(node: &Node) -> i32 {
    let Some(n) = node else { return 0 };
    let (left, right) = children(node);
    let mut take = n.borrow().val;
    for child in [&left, &right] {
        let (a, b) = children(child);
        take += rob_brute(&a) + rob_brute(&b);
    }
    take.max(rob_brute(&left) + rob_brute(&right))
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo địa chỉ nút.
fn rob_memo(root: &Node) -> i32 {
    fn go(node: &Node, memo: &mut HashMap<*const RefCell<TreeNode>, i32>) -> i32 {
        let Some(n) = node else { return 0 };
        let key = Rc::as_ptr(n);
        if let Some(&v) = memo.get(&key) {
            return v;
        }
        let (left, right) = children(node);
        let mut take = n.borrow().val;
        for child in [&left, &right] {
            let (a, b) = children(child);
            take += go(&a, memo) + go(&b, memo);
        }
        let best = take.max(go(&left, memo) + go(&right, memo));
        memo.insert(key, best);
        best
    }
    go(root, &mut HashMap::new())
}

// Cách 3: mỗi nút trả một cặp (lấy nút này, bỏ nút này), duyệt hậu thứ tự.
fn rob(root: &Node) -> i32 {
    fn pair(node: &Node) -> (i32, i32) {
        let Some(n) = node else { return (0, 0) };
        let n = n.borrow();
        let (l_take, l_skip) = pair(&n.left);
        let (r_take, r_skip) = pair(&n.right);
        (n.val + l_skip + r_skip, l_take.max(l_skip) + r_take.max(r_skip))
    }
    let (take, skip) = pair(root);
    take.max(skip)
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
fn rob_iterative(root: &Node) -> i32 {
    let Some(root) = root else { return 0 };
    let mut order = Vec::new();
    let mut stack = vec![root.clone()];
    while let Some(node) = stack.pop() {
        let n = node.borrow();
        stack.extend(n.left.clone());
        stack.extend(n.right.clone());
        drop(n);
        order.push(node); // cha luôn đứng trước con trong order
    }
    let mut pairs: HashMap<*const RefCell<TreeNode>, (i32, i32)> = HashMap::new();
    let get = |pairs: &HashMap<_, (i32, i32)>, child: &Node| match child {
        Some(c) => pairs[&Rc::as_ptr(c)],
        None => (0, 0),
    };
    for node in order.iter().rev() {
        let n = node.borrow();
        let (l_take, l_skip) = get(&pairs, &n.left);
        let (r_take, r_skip) = get(&pairs, &n.right);
        pairs.insert(Rc::as_ptr(node), (n.val + l_skip + r_skip, l_take.max(l_skip) + r_take.max(r_skip)));
    }
    let (take, skip) = pairs[&Rc::as_ptr(root)];
    take.max(skip)
}
```

```text
8/8 ca đúng
chuỗi 30 nút: vét cạn 7049153 lần gọi (30.3 ms), cặp 61 lần gọi (0.01 ms), cùng đáp án true
```

Sáu file còn lại in dòng đầu. Dòng thứ hai chỉ có ở bản TypeScript: số lần gọi tính cả các lần gọi với nút rỗng.

## Hiểu lầm và bẫy hay gặp

- **So tầng chẵn với tầng lẻ.** Hai nút được chọn có thể cách nhau nhiều tầng, và mỗi nhánh chọn riêng. Chuỗi 4 → 1 → 2 → 3 cho 7, còn cách so tầng chỉ được 6.
- **Bỏ nút thì bắt buộc lấy con.** `skip` phải là `max` của mỗi cặp con, không phải `take` của con. Với `[2, 1, 3, null, 4]`, viết `skip = lTake + rTake` cho 6 thay vì 7, vì nó ép lấy nút 1 trong khi nên lấy cháu 4.
- **Tham lam theo giá trị lớn nhất.** Lấy nút lớn nhất trước rồi loại hàng xóm có thể chặn hai nút nhỏ hơn mà tổng lại lớn hơn.
- **Ghi nhớ theo giá trị.** Hai nút cùng giá trị có cây con khác nhau. Khóa của bảng phải là chính nút: `Map` theo đối tượng trong JS, `IdentityHashMap` trong Java, `spl_object_id` trong PHP, `Rc::as_ptr` trong Rust.
- **Tràn ngăn xếp.** Python mặc định dừng ở 1 000 tầng, nên file Python gọi `sys.setrecursionlimit(4_000)` cho chuỗi 1 000 nút. Cách 3 trên Node ném `RangeError` ở chuỗi 10 000 nút. Khi cây có thể lệch hẳn về một phía, dùng bản tự giữ ngăn xếp.
- **Rust và `RefCell`.** LeetCode dùng `Option<Rc<RefCell<TreeNode>>>`. Giữ một `borrow()` trong lúc gọi `borrow_mut()` trên cùng nút sẽ gây panic, nên bản lặp thả `borrow` trước khi đẩy nút vào danh sách.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao `take` cộng `skip` của con, còn `skip` cộng `max` của con?
> Lấy nút thì luật cấm lấy con, nên chỉ được dùng tổng của con khi con bị bỏ. Bỏ nút thì không có ràng buộc nào lên con, nên mỗi con chọn số lớn hơn của nó.

> [!question]- Cách 2 và cách 3 đều O(n). Cách 3 hơn ở đâu?
> Cách 3 không cần bảng băm, nên bộ nhớ phụ chỉ còn ngăn xếp gọi hàm O(h). Mỗi nút cũng chỉ được gọi một lần, không phải tra bảng từ ông và từ cha.

> [!question]- Nút rỗng trả `(0, 0)` có làm sai khi mọi giá trị đều bằng 0 không?
> Không. Đáp án khi đó là 0, đúng là tổng lớn nhất. Giá trị không âm nên không có trường hợp nào chọn rỗng tốt hơn chọn một nút.

## Tham khảo

- [House Robber III (LeetCode 337)](https://leetcode.com/problems/house-robber-iii/)
- [Python `sys.setrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.setrecursionlimit)
