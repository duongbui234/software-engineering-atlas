---
title: "Delete Node in a BST"
description: "Xóa một khóa khỏi cây nhị phân tìm kiếm trong O(h) bằng ba trường hợp, trong đó nút có hai con được thay bằng nút kế tiếp trung thứ tự."
date: 2026-12-05
tags: [algorithms, neetcode, tree, binary-search-tree]
type: problem
level: intermediate
draft: false
lc: 450
sources:
  - https://leetcode.com/problems/delete-node-in-a-bst/
---

> [!tldr] Đọc nhanh
> - Tìm nút có `key` như tìm trên BST, rồi xét ba trường hợp: không có con thì bỏ đi, có một con thì đưa con đó lên thế chỗ, có hai con thì thay bằng [[concepts/in-order-successor|nút kế tiếp trung thứ tự]], tức nút nhỏ nhất của cây con phải.
> - Nút kế tiếp không bao giờ có con trái, nên gỡ nó khỏi chỗ cũ lại rơi về trường hợp không con hoặc một con.
> - Chép giá trị nút kế tiếp vào nút cần xóa thì code ngắn, nhưng đổi giá trị của một nút còn sống. Nối lại chính nút kế tiếp giữ nguyên danh tính mọi nút còn lại.
> - Cả hai đều O(h). Đọc ra mảng rồi dựng lại cây cũng đúng nhưng tốn O(n): 100 lần xóa trên cây 10⁵ nút mất hơn một giây, so với 0,1 ms.

> [!info] Bối cảnh
> Bài LeetCode 450 (Medium), thuộc [[posts/2026-11-25-neetcode-binary-search-tree|ga LINK-04: Cây nhị phân tìm kiếm]] trên **tuyến NeetCode: Cấu trúc liên kết**. [[problems/insert-into-a-binary-search-tree|Insert into a Binary Search Tree]] thêm một nút ở lá mà không đụng nút cũ. Xóa khó hơn, vì nút cần xóa có thể nằm giữa cây và có hai cây con cần một chỗ bám mới. Bạn cần biết [[concepts/binary-search-tree|cây nhị phân tìm kiếm]] và [[concepts/in-order-traversal|duyệt trung thứ tự]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Nút kế tiếp trung thứ tự** (in-order successor) của một nút là nút đứng ngay sau nó trong dãy trung thứ tự, tức giá trị lớn hơn gần nhất. Xem [[concepts/in-order-successor|In-order Successor]].
> - **Nút đứng trước** (in-order predecessor) là nút đứng ngay trước trong dãy đó: giá trị lớn nhất của cây con trái.
> - **Thế chỗ** là cho nút cha của nút bị xóa trỏ tới một nút khác thay cho nút bị xóa.
> - **Danh tính nút** là chính đối tượng nút trong bộ nhớ. Hai cây cùng giá trị ở cùng vị trí vẫn có thể gồm các đối tượng khác nhau.
> - **Chiều cao h**: xem [[problems/insert-into-a-binary-search-tree|Insert into a Binary Search Tree]]. Cây lệch có h = n.

## Hình dung trước: gỡ một ngã ba trong thư viện có biển rẽ

Vẫn là thư viện của [[posts/2026-11-25-neetcode-binary-search-tree|ga 4]]: mỗi ngã ba có một tấm biển ghi mã, nhỏ hơn rẽ trái, lớn hơn rẽ phải. Giờ thư viện bỏ một mã. Nếu ngã ba đó là lối cụt thì dỡ đi. Nếu từ đó chỉ còn một lối đi tiếp thì nối thẳng lối đó vào chỗ cũ. Nếu còn hai lối thì ngã ba vẫn cần một tấm biển chia đúng hai bên. Tấm biển hợp lý nhất là biển có mã nhỏ nhất ở cánh phải: nó lớn hơn mọi mã cánh trái và nhỏ hơn mọi mã còn lại của cánh phải.

| Đời thường | Khái niệm |
|---|---|
| Ngã ba là lối cụt | nút lá: trả về `null` cho cha |
| Ngã ba chỉ còn một lối | nút một con: con lên thế chỗ |
| Ngã ba còn hai lối | nút hai con |
| Biển có mã nhỏ nhất ở cánh phải | [[concepts/in-order-successor\|nút kế tiếp trung thứ tự]] |
| Sơn lại mã trên biển cũ | chép giá trị (cách 2) |
| Dời chính tấm biển kia về đây | nối lại nút kế tiếp (cách 3) |

Các trường hợp xếp thành một cái thang: mỗi bước, nếu điều kiện đúng thì dừng ở đó, không thì đi xuống bước sau.

```mermaid
flowchart TB
  A["bước 1: không thấy key?<br/>trả gốc cũ"]
  B["bước 2: thiếu con trái?<br/>con phải lên thế chỗ"]
  C["bước 3: thiếu con phải?<br/>con trái lên thế chỗ"]
  D["còn lại, đủ hai con:<br/>nút kế tiếp lên thế chỗ"]
  A -- "thấy" --> B
  B -- "có con trái" --> C
  C -- "có con phải" --> D
```

Nút lá rơi vào nhánh "con phải lên thế chỗ" với con phải là `null`, nên không cần nhánh riêng.

## Vấn đề: bỏ một khóa, cây vẫn phải là BST

Cây có từ 0 đến 10⁴ nút, giá trị đôi một khác nhau trong [−10⁵, 10⁵]. Cho `key` trong cùng khoảng, có thể không có trong cây. Xóa nút mang `key` nếu có và trả về gốc của cây mới. Gốc có thể đổi, ví dụ khi xóa chính gốc. Đề hỏi thêm: làm được trong O(h) không? Đề gốc: [LeetCode 450](https://leetcode.com/problems/delete-node-in-a-bst/).

Mình từng nghĩ nút hai con thì cứ đưa cây con trái lên, rồi gắn cả cây con phải vào nút phải nhất của cây con trái. Cây thu được vẫn là BST, vì mọi giá trị bên phải lớn hơn mọi giá trị bên trái. Nhưng chiều cao có thể tăng tới tổng chiều cao hai cây con, và sau nhiều lần xóa cây dài dần thành chuỗi. Thay bằng nút kế tiếp chỉ đổi một đường, chiều cao không tăng.

## Cơ chế

### Cách 1: đọc ra mảng, dựng lại cây

Duyệt trung thứ tự ra dãy tăng, bỏ `key`, rồi dựng cây cân bằng từ dãy còn lại: lấy phần tử giữa làm gốc, hai nửa làm hai cây con. Kết quả đúng và còn cân bằng, nhưng mỗi lần xóa tốn O(n) thời gian và O(n) bộ nhớ, và mọi nút đều là nút mới.

### Nút kế tiếp nằm ở đâu

Nút cần xóa có hai con thì nút kế tiếp của nó nằm trong cây con phải: từ con phải, đi trái cho tới khi hết đường. Nút đó không có con trái. Nếu có, con trái ấy nhỏ hơn nó mà vẫn lớn hơn nút cần xóa, tức đứng giữa hai nút trong dãy trung thứ tự, trái với định nghĩa "đứng ngay sau". Đặt nút kế tiếp vào chỗ nút bị xóa giữ đúng luật: nó lớn hơn mọi nút cây con trái (vì nằm bên phải nút bị xóa) và nhỏ hơn mọi nút còn lại của cây con phải (vì là nhỏ nhất ở đó). Dùng nút đứng trước, tức nút lớn nhất của cây con trái, cũng đúng theo lý do đối xứng.

Ví dụ với cây `[50, 30, 70, 20, 40, 60, 80]` có thêm 55 và 65 là hai con của 60, xóa gốc 50:

```mermaid
flowchart TB
  A["xóa 50: có hai con"]
  B["nút kế tiếp: sang 70,<br/>rồi trái hết: 60, 55"]
  C["gỡ 55: 60.left nhận<br/>con phải của 55 (trống)"]
  D["55 nhận 30 bên trái,<br/>70 bên phải"]
  E["55 là gốc mới"]
  A --> B --> C --> D --> E
```

### Cách 2: đệ quy, chép giá trị nút kế tiếp

Đây là bản hay gặp nhất. `delete(node, key)` trả về gốc mới của cây con. Nếu `key` nhỏ hơn thì xóa bên trái và gán lại `node.left`, lớn hơn thì làm tương tự bên phải. Khi gặp đúng nút: thiếu con trái thì trả về con phải, thiếu con phải thì trả về con trái. Đủ hai con thì tìm nút kế tiếp, chép giá trị của nó vào `node`, rồi gọi `delete(node.right, giá trị đó)`. Lần gọi sau chạm vào một nút không có con trái nên kết thúc ở trường hợp dễ.

Thời gian O(h): một đường xuống tới nút cần xóa, cộng một đường nữa tới nút kế tiếp. Ngăn xếp gọi hàm O(h).

Cái giá ẩn: nút mang `key` vẫn nằm trong cây, chỉ bị đổi giá trị, còn nút thật sự rời cây là nút kế tiếp. Trên LeetCode điều đó không sao. Trong một hệ thống mà nút còn mang dữ liệu khác, hay có chỗ khác đang giữ tham chiếu tới nút, việc đổi giá trị này dễ gây lỗi.

### Cách 3: vòng lặp, nối lại chính nút kế tiếp

Đi xuống bằng vòng lặp, nhớ nút cha `parent`. Không thấy `key` thì trả về gốc cũ. Thấy thì tính nút sẽ thế chỗ:

| Trường hợp | Nút thế chỗ |
|---|---|
| không có con trái | con phải (có thể là `null`) |
| không có con phải | con trái |
| hai con, nút kế tiếp là chính con phải | con phải, nhận thêm cây con trái của nút bị xóa |
| hai con, nút kế tiếp nằm sâu hơn | nút kế tiếp: cha của nó nhận con phải của nó, rồi nó nhận cả hai cây con của nút bị xóa |

Cuối cùng cho `parent.left` hoặc `parent.right` trỏ tới nút thế chỗ. Nếu không có `parent` thì nút bị xóa là gốc, và nút thế chỗ là gốc mới. Thời gian O(h), bộ nhớ phụ O(1), không nút nào đổi giá trị. Các file kiểm điều này: sau khi xóa, mọi đối tượng nút cũ trừ nút mang `key` vẫn còn trong cây.

### Đo: O(n) so với O(h)

Bản TypeScript dựng một BST 10⁵ nút bằng cách chèn các giá trị theo thứ tự ngẫu nhiên (chiều cao cỡ vài chục), rồi xóa 100 khóa ngẫu nhiên bằng cách 1 và cách 3:

```text
xóa 100 khóa trên cây 10^5 nút, dựng lại: 1355.4 ms
xóa 100 khóa trên cây 10^5 nút, nối lại nút: 0.1 ms
```

Chênh nhau cỡ bốn bậc độ lớn, và con số tuyệt đối dao động theo máy. Cách 1 duyệt và cấp phát lại 10⁵ nút cho mỗi lần xóa, còn cách 3 chỉ đi vài chục bước. Trên cây lệch (h = n), cách 3 cũng thành O(n), và bản đệ quy còn có thể tràn ngăn xếp. Ca cuối của các file chạy cách 3 trên chuỗi 10⁴ nút.

## Ví dụ chạy được

[TypeScript](../code/neetcode-delete-node-in-a-bst/solution.ts) · [Python](../code/neetcode-delete-node-in-a-bst/solution.py) · [Go](../code/neetcode-delete-node-in-a-bst/solution.go) · [Java](../code/neetcode-delete-node-in-a-bst/solution.java) · [JavaScript](../code/neetcode-delete-node-in-a-bst/solution.js) · [PHP](../code/neetcode-delete-node-in-a-bst/solution.php) · [Rust](../code/neetcode-delete-node-in-a-bst/solution.rs)

Mỗi file chạy cả ba cách trên chín ca: xóa một nút hai con giữa cây, khóa không có trong cây, cây rỗng, cây một nút, xóa gốc khi nút kế tiếp là chính con phải (con phải này còn con riêng), xóa gốc khi nút kế tiếp nằm sâu, xóa lá, 300 BST ngẫu nhiên (3/4 số lần xóa khóa có thật) và chuỗi lệch 10⁴ nút. Sau mỗi lần xóa, file kiểm cây vẫn là BST và dãy trung thứ tự đúng bằng dãy cũ bỏ `key`. Riêng cách 3, file kiểm thêm danh tính các nút còn lại.

```ts
// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
function deleteByRebuild(root: TreeNode | null, key: number): TreeNode | null {
  const vals = inorderNodes(root).map((n) => n.val).filter((v) => v !== key);
  const build = (lo: number, hi: number): TreeNode | null => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return new TreeNode(vals[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, vals.length - 1);
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
function deleteRecursive(root: TreeNode | null, key: number): TreeNode | null {
  if (!root) return null;
  if (key < root.val) { root.left = deleteRecursive(root.left, key); return root; }
  if (key > root.val) { root.right = deleteRecursive(root.right, key); return root; }
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  let succ = root.right;
  while (succ.left) succ = succ.left;
  root.val = succ.val;
  root.right = deleteRecursive(root.right, succ.val);
  return root;
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
function deleteNode(root: TreeNode | null, key: number): TreeNode | null {
  let parent: TreeNode | null = null;
  let node = root;
  while (node && node.val !== key) {
    parent = node;
    node = key < node.val ? node.left : node.right;
  }
  if (!node) return root; // key không có trong cây
  let replacement: TreeNode | null;
  if (!node.left) replacement = node.right;
  else if (!node.right) replacement = node.left;
  else {
    let succParent = node;
    let succ = node.right;
    while (succ.left) { succParent = succ; succ = succ.left; }
    if (succParent !== node) {
      succParent.left = succ.right; // succ không có con trái; con phải của nó lên thế chỗ
      succ.right = node.right;
    }
    succ.left = node.left;
    replacement = succ;
  }
  if (!parent) return replacement;
  if (parent.left === node) parent.left = replacement;
  else parent.right = replacement;
  return root;
}
```

```python
# Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
def delete_by_rebuild(root, key):
    vals = [n.val for n in inorder_nodes(root) if n.val != key]

    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return TreeNode(vals[mid], build(lo, mid - 1), build(mid + 1, hi))

    return build(0, len(vals) - 1)


# Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
# rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
def delete_recursive(root, key):
    if root is None:
        return None
    if key < root.val:
        root.left = delete_recursive(root.left, key)
        return root
    if key > root.val:
        root.right = delete_recursive(root.right, key)
        return root
    if root.left is None:
        return root.right
    if root.right is None:
        return root.left
    succ = root.right
    while succ.left is not None:
        succ = succ.left
    root.val = succ.val
    root.right = delete_recursive(root.right, succ.val)
    return root


# Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
# O(h) thời gian, O(1) bộ nhớ phụ.
def delete_node(root, key):
    parent, node = None, root
    while node is not None and node.val != key:
        parent = node
        node = node.left if key < node.val else node.right
    if node is None:
        return root  # key không có trong cây
    if node.left is None:
        replacement = node.right
    elif node.right is None:
        replacement = node.left
    else:
        succ_parent, succ = node, node.right
        while succ.left is not None:
            succ_parent, succ = succ, succ.left
        if succ_parent is not node:
            succ_parent.left = succ.right  # succ không có con trái; con phải của nó lên thế chỗ
            succ.right = node.right
        succ.left = node.left
        replacement = succ
    if parent is None:
        return replacement
    if parent.left is node:
        parent.left = replacement
    else:
        parent.right = replacement
    return root
```

```go
// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
func deleteByRebuild(root *TreeNode, key int) *TreeNode {
	vals := []int{}
	for _, n := range inorderNodes(root) {
		if n.Val != key {
			vals = append(vals, n.Val)
		}
	}
	var build func(lo, hi int) *TreeNode
	build = func(lo, hi int) *TreeNode {
		if lo > hi {
			return nil
		}
		mid := (lo + hi) / 2
		return &TreeNode{vals[mid], build(lo, mid-1), build(mid+1, hi)}
	}
	return build(0, len(vals)-1)
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
func deleteRecursive(root *TreeNode, key int) *TreeNode {
	if root == nil {
		return nil
	}
	if key < root.Val {
		root.Left = deleteRecursive(root.Left, key)
		return root
	}
	if key > root.Val {
		root.Right = deleteRecursive(root.Right, key)
		return root
	}
	if root.Left == nil {
		return root.Right
	}
	if root.Right == nil {
		return root.Left
	}
	succ := root.Right
	for succ.Left != nil {
		succ = succ.Left
	}
	root.Val = succ.Val
	root.Right = deleteRecursive(root.Right, succ.Val)
	return root
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
func deleteNode(root *TreeNode, key int) *TreeNode {
	var parent *TreeNode
	node := root
	for node != nil && node.Val != key {
		parent = node
		if key < node.Val {
			node = node.Left
		} else {
			node = node.Right
		}
	}
	if node == nil {
		return root // key không có trong cây
	}
	var replacement *TreeNode
	switch {
	case node.Left == nil:
		replacement = node.Right
	case node.Right == nil:
		replacement = node.Left
	default:
		succParent, succ := node, node.Right
		for succ.Left != nil {
			succParent, succ = succ, succ.Left
		}
		if succParent != node {
			succParent.Left = succ.Right // succ không có con trái; con phải của nó lên thế chỗ
			succ.Right = node.Right
		}
		succ.Left = node.Left
		replacement = succ
	}
	if parent == nil {
		return replacement
	}
	if parent.Left == node {
		parent.Left = replacement
	} else {
		parent.Right = replacement
	}
	return root
}
```

```java
// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
static TreeNode deleteByRebuild(TreeNode root, int key) {
    var vals = new ArrayList<Integer>();
    for (var n : inorderNodes(root)) if (n.val != key) vals.add(n.val);
    return build(vals, 0, vals.size() - 1);
}

static TreeNode build(List<Integer> vals, int lo, int hi) {
    if (lo > hi) return null;
    int mid = (lo + hi) >>> 1;
    return new TreeNode(vals.get(mid), build(vals, lo, mid - 1), build(vals, mid + 1, hi));
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
static TreeNode deleteRecursive(TreeNode root, int key) {
    if (root == null) return null;
    if (key < root.val) { root.left = deleteRecursive(root.left, key); return root; }
    if (key > root.val) { root.right = deleteRecursive(root.right, key); return root; }
    if (root.left == null) return root.right;
    if (root.right == null) return root.left;
    var succ = root.right;
    while (succ.left != null) succ = succ.left;
    root.val = succ.val;
    root.right = deleteRecursive(root.right, succ.val);
    return root;
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
static TreeNode deleteNode(TreeNode root, int key) {
    TreeNode parent = null, node = root;
    while (node != null && node.val != key) {
        parent = node;
        node = key < node.val ? node.left : node.right;
    }
    if (node == null) return root; // key không có trong cây
    TreeNode replacement;
    if (node.left == null) replacement = node.right;
    else if (node.right == null) replacement = node.left;
    else {
        var succParent = node;
        var succ = node.right;
        while (succ.left != null) { succParent = succ; succ = succ.left; }
        if (succParent != node) {
            succParent.left = succ.right; // succ không có con trái; con phải của nó lên thế chỗ
            succ.right = node.right;
        }
        succ.left = node.left;
        replacement = succ;
    }
    if (parent == null) return replacement;
    if (parent.left == node) parent.left = replacement;
    else parent.right = replacement;
    return root;
}
```

```javascript
// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
function deleteByRebuild(root, key) {
  const vals = inorderNodes(root).map((n) => n.val).filter((v) => v !== key);
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return new TreeNode(vals[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, vals.length - 1);
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
function deleteRecursive(root, key) {
  if (!root) return null;
  if (key < root.val) { root.left = deleteRecursive(root.left, key); return root; }
  if (key > root.val) { root.right = deleteRecursive(root.right, key); return root; }
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  let succ = root.right;
  while (succ.left) succ = succ.left;
  root.val = succ.val;
  root.right = deleteRecursive(root.right, succ.val);
  return root;
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
function deleteNode(root, key) {
  let parent = null;
  let node = root;
  while (node && node.val !== key) {
    parent = node;
    node = key < node.val ? node.left : node.right;
  }
  if (!node) return root; // key không có trong cây
  let replacement;
  if (!node.left) replacement = node.right;
  else if (!node.right) replacement = node.left;
  else {
    let succParent = node;
    let succ = node.right;
    while (succ.left) { succParent = succ; succ = succ.left; }
    if (succParent !== node) {
      succParent.left = succ.right; // succ không có con trái; con phải của nó lên thế chỗ
      succ.right = node.right;
    }
    succ.left = node.left;
    replacement = succ;
  }
  if (!parent) return replacement;
  if (parent.left === node) parent.left = replacement;
  else parent.right = replacement;
  return root;
}
```

```php
// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
function deleteByRebuild(?TreeNode $root, int $key): ?TreeNode {
    $vals = [];
    foreach (inorderNodes($root) as $n) if ($n->val !== $key) $vals[] = $n->val;
    $build = function (int $lo, int $hi) use (&$build, $vals): ?TreeNode {
        if ($lo > $hi) return null;
        $mid = intdiv($lo + $hi, 2);
        return new TreeNode($vals[$mid], $build($lo, $mid - 1), $build($mid + 1, $hi));
    };
    return $build(0, count($vals) - 1);
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
function deleteRecursive(?TreeNode $root, int $key): ?TreeNode {
    if ($root === null) return null;
    if ($key < $root->val) { $root->left = deleteRecursive($root->left, $key); return $root; }
    if ($key > $root->val) { $root->right = deleteRecursive($root->right, $key); return $root; }
    if ($root->left === null) return $root->right;
    if ($root->right === null) return $root->left;
    $succ = $root->right;
    while ($succ->left !== null) $succ = $succ->left;
    $root->val = $succ->val;
    $root->right = deleteRecursive($root->right, $succ->val);
    return $root;
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
function deleteNode(?TreeNode $root, int $key): ?TreeNode {
    $parent = null;
    $node = $root;
    while ($node !== null && $node->val !== $key) {
        $parent = $node;
        $node = $key < $node->val ? $node->left : $node->right;
    }
    if ($node === null) return $root; // key không có trong cây
    if ($node->left === null) $replacement = $node->right;
    elseif ($node->right === null) $replacement = $node->left;
    else {
        $succParent = $node;
        $succ = $node->right;
        while ($succ->left !== null) { $succParent = $succ; $succ = $succ->left; }
        if ($succParent !== $node) {
            $succParent->left = $succ->right; // succ không có con trái; con phải của nó lên thế chỗ
            $succ->right = $node->right;
        }
        $succ->left = $node->left;
        $replacement = $succ;
    }
    if ($parent === null) return $replacement;
    if ($parent->left === $node) $parent->left = $replacement;
    else $parent->right = $replacement;
    return $root;
}
```

```rust
// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
fn delete_by_rebuild(root: Tree, key: i32) -> Tree {
    fn build(vals: &[i32]) -> Tree {
        if vals.is_empty() {
            return None;
        }
        let mid = (vals.len() - 1) / 2;
        let node = new_node(vals[mid]);
        if let Some(n) = &node {
            let mut n = n.borrow_mut();
            n.left = build(&vals[..mid]);
            n.right = build(&vals[mid + 1..]);
        }
        node
    }
    let vals: Vec<i32> = values(&root).into_iter().filter(|&v| v != key).collect();
    build(&vals)
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
fn delete_recursive(root: Tree, key: i32) -> Tree {
    let node = root?;
    {
        let mut n = node.borrow_mut();
        if key < n.val {
            let left = n.left.take();
            n.left = delete_recursive(left, key);
        } else if key > n.val {
            let right = n.right.take();
            n.right = delete_recursive(right, key);
        } else {
            if n.left.is_none() {
                return n.right.take();
            }
            if n.right.is_none() {
                return n.left.take();
            }
            let mut succ = Rc::clone(n.right.as_ref().unwrap());
            loop {
                let next = succ.borrow().left.clone();
                match next {
                    Some(l) => succ = l,
                    None => break,
                }
            }
            let succ_val = succ.borrow().val;
            n.val = succ_val;
            let right = n.right.take();
            n.right = delete_recursive(right, succ_val);
        }
    }
    Some(node)
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
fn delete_node(root: Tree, key: i32) -> Tree {
    let mut parent: Tree = None;
    let mut cur = root.clone();
    while let Some(node) = cur.clone() {
        let v = node.borrow().val;
        if v == key {
            break;
        }
        cur = if key < v { node.borrow().left.clone() } else { node.borrow().right.clone() };
        parent = Some(node);
    }
    let Some(node) = cur else { return root }; // key không có trong cây
    let (left, right) = {
        let mut n = node.borrow_mut();
        (n.left.take(), n.right.take())
    };
    let replacement = match (left, right) {
        (None, right) => right,
        (left, None) => left,
        (Some(left), Some(right)) => {
            let mut succ_parent: Tree = None;
            let mut succ = Rc::clone(&right);
            loop {
                let next = succ.borrow().left.clone();
                match next {
                    Some(l) => {
                        succ_parent = Some(succ);
                        succ = l;
                    }
                    None => break,
                }
            }
            if let Some(sp) = succ_parent {
                // succ không có con trái; con phải của nó lên thế chỗ
                let succ_right = succ.borrow_mut().right.take();
                sp.borrow_mut().left = succ_right;
                succ.borrow_mut().right = Some(right);
            }
            succ.borrow_mut().left = Some(left);
            Some(succ)
        }
    };
    let Some(p) = parent else { return replacement };
    let mut p = p.borrow_mut();
    if p.left.as_ref().is_some_and(|x| Rc::ptr_eq(x, &node)) {
        p.left = replacement;
    } else {
        p.right = replacement;
    }
    drop(p);
    root
}
```

```text
9/9 ca đúng
```

Bản TypeScript và JavaScript in thêm hai dòng đo ở trên.

## Hiểu lầm và bẫy hay gặp

- **Đưa cả cây con lên rồi gắn cây con kia vào cuối.** Kết quả vẫn là BST nhưng cây cao thêm sau mỗi lần xóa.
- **Quên trường hợp nút kế tiếp chính là con phải.** Lúc đó không có "cha của nút kế tiếp" nằm dưới nút bị xóa. Nếu vẫn gán `succParent.left = succ.right` với `succParent` là nút bị xóa, cây con trái bị ghi đè. Cách 3 chỉ nối lại cha của nút kế tiếp khi cha đó khác nút bị xóa.
- **Quên rằng gốc có thể đổi.** Xóa gốc thì phải trả về nút thế chỗ, không phải gốc cũ. Gọi hàm mà không dùng giá trị trả về thì cây con mới bị mất.
- **Nghĩ chép giá trị là vô hại.** Nút mang `key` không rời cây mà bị đổi giá trị. Code nào đang giữ tham chiếu tới nút đó sẽ thấy giá trị khác. Nút kế tiếp mới là nút thật sự rời cây.
- **Bẫy riêng của Rust.** Với `Rc<RefCell<TreeNode>>`, không được giữ `borrow()` của một nút trong khi `borrow_mut()` chính nút đó. Code sao chép `Rc` của con ra một biến trước, thả mượn, rồi mới bước xuống hoặc nối lại. Khi so "con trái của cha có phải nút bị xóa không", phải dùng `Rc::ptr_eq` chứ không so giá trị.
- **Bẫy riêng của Go, Java, PHP, JavaScript.** Viết `node = replacement` chỉ đổi biến cục bộ. Phải ghi vào `parent.Left`/`parent.left` hoặc `$parent->left`.
- **Bẫy riêng của Python.** Bản đệ quy trên chuỗi lệch sâu hơn 1 000 tầng báo `RecursionError`. Cách 3 không gặp vấn đề này.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao nút kế tiếp của một nút hai con không có con trái?
> Con trái đó sẽ nhỏ hơn nút kế tiếp mà vẫn lớn hơn nút cần xóa, tức đứng giữa hai nút trong dãy trung thứ tự. Vậy nút kế tiếp không còn là nút "ngay sau" nữa.

> [!question]- Dùng nút đứng trước thay cho nút kế tiếp có đúng không?
> Đúng. Nút lớn nhất của cây con trái lớn hơn mọi nút còn lại bên trái và nhỏ hơn mọi nút bên phải. Nó không có con phải, nên gỡ nó ra cũng dễ.

> [!question]- Khi nào cách 2 và cách 3 cho ra hai cây khác nhau?
> Về giá trị ở từng vị trí, hai cây giống nhau. Khác nhau ở đối tượng: cách 2 giữ đối tượng nút mang `key` (với giá trị mới) và bỏ đối tượng nút kế tiếp, còn cách 3 bỏ đúng đối tượng nút mang `key`.

## Tham khảo

- [Delete Node in a BST (LeetCode 450)](https://leetcode.com/problems/delete-node-in-a-bst/)
