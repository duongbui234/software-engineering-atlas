---
title: "Insert into a Binary Search Tree"
description: "Chèn một giá trị mới vào cây nhị phân tìm kiếm bằng cách đi một đường từ gốc và gắn lá mới vào ô trống đầu tiên gặp."
date: 2026-12-05
tags: [algorithms, neetcode, tree, binary-search-tree]
type: problem
level: intermediate
draft: false
lc: 701
sources:
  - https://leetcode.com/problems/insert-into-a-binary-search-tree/
  - https://docs.python.org/3/library/sys.html#sys.getrecursionlimit
---

> [!tldr] Đọc nhanh
> - Giá trị mới luôn có sẵn một chỗ ở **lá mới**: đi từ gốc, nhỏ hơn thì rẽ trái, lớn hơn thì rẽ phải, gặp ô trống thì gắn vào. Không nút cũ nào phải dời chỗ.
> - Đề chấp nhận mọi BST hợp lệ, nên chèn ở lá là đủ. Thời gian O(h), với h là chiều cao cây.
> - Bản đệ quy gán lại `root.left = insert(root.left, val)` ở mọi tầng và tốn O(h) ngăn xếp. Bản vòng lặp chỉ ghi đúng một con trỏ, bộ nhớ phụ O(1).
> - h có thể bằng n. Trên cây lệch 10⁴ nút, bản đệ quy của Python vượt giới hạn 1 000 tầng và báo `RecursionError`.

> [!info] Bối cảnh
> Bài LeetCode 701 (Medium), thuộc [[posts/2026-11-25-neetcode-binary-search-tree|ga LINK-04: Cây nhị phân tìm kiếm]] trên **tuyến NeetCode: Cấu trúc liên kết**. Ba bài đầu của ga ([[problems/lowest-common-ancestor-of-a-binary-search-tree|Lowest Common Ancestor of a BST]], [[problems/validate-binary-search-tree|Validate Binary Search Tree]], [[problems/kth-smallest-element-in-a-bst|Kth Smallest Element in a BST]]) chỉ đọc cây. Bài này là thao tác ghi đầu tiên, và [[problems/delete-node-in-a-bst|Delete Node in a BST]] là thao tác ghi thứ hai. Bạn chỉ cần biết [[concepts/binary-search-tree|cây nhị phân tìm kiếm]] là gì.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **BST** (cây nhị phân tìm kiếm): mọi giá trị trong cây con trái của một nút nhỏ hơn nút, mọi giá trị trong cây con phải lớn hơn nút. Xem [[concepts/binary-search-tree|Binary Search Tree]].
> - **Lá** là nút không có con nào.
> - **Ô trống** là trường `left` hoặc `right` đang bằng `null` (`None`, `nil`). Gắn một nút vào ô trống là ghi một con trỏ.
> - **Chiều cao h** là số nút trên đường dài nhất từ gốc xuống lá. Cây cân bằng có h cỡ log n. Cây lệch, ví dụ khi chèn các giá trị theo thứ tự tăng, có h = n.

## Hình dung trước: xếp sách mới vào thư viện có biển rẽ

Đây là thư viện của [[posts/2026-11-25-neetcode-binary-search-tree|ga 4]]: ở mỗi ngã ba có một tấm biển ghi một mã sách, mã nhỏ hơn đi lối trái, mã lớn hơn đi lối phải. Có một cuốn sách mới. Mình cầm nó đi theo biển cho tới khi gặp một lối cụt chưa có kệ, rồi đặt kệ mới ở đó. Không cuốn sách cũ nào phải dời chỗ.

| Đời thường | Khái niệm |
|---|---|
| Đọc biển ở ngã ba rồi rẽ trái hay phải | so `val` với `node.val` |
| Lối cụt chưa có kệ | ô `left` hoặc `right` đang trống |
| Đặt kệ mới ở lối cụt đó | gắn lá mới |
| Các kệ cũ giữ nguyên chỗ | mọi nút cũ giữ nguyên, gốc không đổi |
| Thư viện chỉ có một hành lang dài | cây lệch, h = n |

Với cây `[40, 20, 60, 10, 30, 50, 70]` và giá trị mới 25:

```mermaid
flowchart TB
  A["ở 40: 25 nhỏ hơn, rẽ trái"]
  B["ở 20: 25 lớn hơn, rẽ phải"]
  C["ở 30: 25 nhỏ hơn, rẽ trái"]
  D["30.left đang trống:<br/>gắn lá 25 vào đó"]
  A --> B --> C --> D
```

## Vấn đề: thêm một giá trị, cây vẫn phải là BST

Cây có từ 0 đến 10⁴ nút, các giá trị đôi một khác nhau và nằm trong [−10⁸, 10⁸]. Giá trị mới `val` cũng nằm trong khoảng đó và chắc chắn chưa có trong cây. Trả về gốc của cây sau khi chèn. Đề chấp nhận mọi cây kết quả, miễn là nó vẫn là BST và chứa đủ các giá trị cũ cùng `val`. Đề gốc: [LeetCode 701](https://leetcode.com/problems/insert-into-a-binary-search-tree/).

Lúc đầu mình nghĩ chèn vào BST giống chèn vào mảng đã sắp: tìm đúng chỗ giữa hai giá trị rồi dời các phần tử phía sau. Trên cây thì không cần dời gì cả. Luôn có một ô trống chờ sẵn ở cuối đường tìm kiếm, và gắn `val` vào đó là đủ.

## Cơ chế

### Vì sao lá mới luôn hợp lệ

Mỗi lần rẽ ở một nút, mình đã so `val` với nút đó. Rẽ trái nghĩa là `val` nhỏ hơn nút, rẽ phải nghĩa là lớn hơn. Đây đúng là [[concepts/bounds-propagation|khoảng (lo, hi) mang xuống]] mà Validate Binary Search Tree dùng: mỗi ô trống trong cây ứng với một khoảng giá trị mà mọi tổ tiên cho phép, và đường đi theo phép so sánh dẫn `val` tới đúng ô có khoảng chứa nó. Gắn `val` ở đó không phá luật với bất kỳ tổ tiên nào. Nút mới không có con nên cũng không phá luật bên dưới.

Hai cây kết quả có thể khác nhau mà vẫn cùng đúng. Đề chấm bằng cách kiểm cây có phải BST với đúng tập giá trị hay không. Trong các cây đúng, chỉ có một cây giữ nguyên mọi liên kết cũ: cây có `val` gắn ở đúng ô trống mà khoảng của nó chứa `val`. Các lời giải đều chọn cây đó.

### Cách 1: đệ quy, mỗi tầng trả về gốc cây con

`insert(node, val)` trả về gốc của cây con sau khi chèn. Gặp `null` thì trả về nút mới. Ngược lại, chèn vào cây con bên phía đúng, gán kết quả lại vào `node.left` hoặc `node.right`, rồi trả về `node`. Ở mọi tầng trừ tầng cuối, phép gán này ghi lại đúng con trỏ đang có, nên chỉ tầng chạm ô trống thật sự đổi cây.

Thời gian O(h), ngăn xếp gọi hàm O(h).

### Cách 2: vòng lặp, chỉ ghi một con trỏ

Đi xuống bằng một biến `node`. Trước khi bước, xem ô bên phía cần đi: còn trống thì gắn lá mới vào và trả về gốc ban đầu, còn có nút thì đi tiếp. Cây rỗng là trường hợp riêng duy nhất: trả về lá mới làm gốc.

Thời gian O(h), bộ nhớ phụ O(1). Cả hai cách trả về chính gốc cũ khi cây không rỗng, và mọi nút cũ giữ nguyên chỗ. Các file kiểm đúng điều này bằng danh tính nút.

### Chiều cao quyết định chi phí

O(h) chỉ tốt khi cây thấp. Đề không hứa cây cân bằng: chèn 1, 2, …, 10⁴ theo thứ tự tăng cho ra một chuỗi chỉ có con phải, cao 10⁴. Trên chuỗi đó, bản vòng lặp vẫn chạy 10⁴ bước và không tốn thêm bộ nhớ. Bản đệ quy cần 10⁴ tầng gọi hàm, nên bản Python vượt [giới hạn mặc định 1 000 tầng](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit). Ca thứ sáu của file Python kiểm đúng `RecursionError` này. Đọc thêm về giới hạn đệ quy của từng ngôn ngữ ở [[concepts/recursion-depth-limit|Recursion Depth Limit]].

Còn một cách đúng nữa: đọc trung thứ tự ra mảng, chèn `val` vào mảng rồi dựng lại cây cân bằng. Cách này tốn O(n) cho mỗi lần chèn. Trang [[problems/delete-node-in-a-bst|Delete Node in a BST]] đo cách tương tự cho phép xóa.

## Ví dụ chạy được

[TypeScript](../code/neetcode-insert-into-a-binary-search-tree/solution.ts) · [Python](../code/neetcode-insert-into-a-binary-search-tree/solution.py) · [Go](../code/neetcode-insert-into-a-binary-search-tree/solution.go) · [Java](../code/neetcode-insert-into-a-binary-search-tree/solution.java) · [JavaScript](../code/neetcode-insert-into-a-binary-search-tree/solution.js) · [PHP](../code/neetcode-insert-into-a-binary-search-tree/solution.php) · [Rust](../code/neetcode-insert-into-a-binary-search-tree/solution.rs)

Mỗi file chạy cả hai cách trên sáu ca: ba cây nhỏ (trong đó có ca chèn vào lá sâu nhất), cây rỗng, 300 BST ngẫu nhiên (sinh bằng bộ số MINSTD, giống nhau ở mọi ngôn ngữ) và một chuỗi lệch 10⁴ nút. Sau mỗi lần chèn, file kiểm cây vẫn là BST, dãy trung thứ tự đúng bằng tập giá trị mong đợi đã sắp, gốc không đổi và mọi nút cũ vẫn còn trong cây.

```ts
// Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
function insertRecursive(root: TreeNode | null, val: number): TreeNode {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertRecursive(root.left, val);
  else root.right = insertRecursive(root.right, val);
  return root;
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
function insertIntoBST(root: TreeNode | null, val: number): TreeNode {
  const leaf = new TreeNode(val);
  if (!root) return leaf;
  let node = root;
  while (true) {
    if (val < node.val) {
      if (!node.left) { node.left = leaf; return root; }
      node = node.left;
    } else {
      if (!node.right) { node.right = leaf; return root; }
      node = node.right;
    }
  }
}
```

```python
# Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
def insert_recursive(root, val):
    if root is None:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_recursive(root.left, val)
    else:
        root.right = insert_recursive(root.right, val)
    return root


# Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
def insert_into_bst(root, val):
    leaf = TreeNode(val)
    if root is None:
        return leaf
    node = root
    while True:
        if val < node.val:
            if node.left is None:
                node.left = leaf
                return root
            node = node.left
        else:
            if node.right is None:
                node.right = leaf
                return root
            node = node.right
```

```go
// Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào Left/Right.
func insertRecursive(root *TreeNode, val int) *TreeNode {
	if root == nil {
		return &TreeNode{Val: val}
	}
	if val < root.Val {
		root.Left = insertRecursive(root.Left, val)
	} else {
		root.Right = insertRecursive(root.Right, val)
	}
	return root
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
func insertIntoBST(root *TreeNode, val int) *TreeNode {
	leaf := &TreeNode{Val: val}
	if root == nil {
		return leaf
	}
	node := root
	for {
		if val < node.Val {
			if node.Left == nil {
				node.Left = leaf
				return root
			}
			node = node.Left
		} else {
			if node.Right == nil {
				node.Right = leaf
				return root
			}
			node = node.Right
		}
	}
}
```

```java
// Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
static TreeNode insertRecursive(TreeNode root, int val) {
    if (root == null) return new TreeNode(val);
    if (val < root.val) root.left = insertRecursive(root.left, val);
    else root.right = insertRecursive(root.right, val);
    return root;
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
static TreeNode insertIntoBST(TreeNode root, int val) {
    var leaf = new TreeNode(val);
    if (root == null) return leaf;
    var node = root;
    while (true) {
        if (val < node.val) {
            if (node.left == null) { node.left = leaf; return root; }
            node = node.left;
        } else {
            if (node.right == null) { node.right = leaf; return root; }
            node = node.right;
        }
    }
}
```

```javascript
// Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
function insertRecursive(root, val) {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertRecursive(root.left, val);
  else root.right = insertRecursive(root.right, val);
  return root;
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
function insertIntoBST(root, val) {
  const leaf = new TreeNode(val);
  if (!root) return leaf;
  let node = root;
  while (true) {
    if (val < node.val) {
      if (!node.left) { node.left = leaf; return root; }
      node = node.left;
    } else {
      if (!node.right) { node.right = leaf; return root; }
      node = node.right;
    }
  }
}
```

```php
// Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
function insertRecursive(?TreeNode $root, int $val): TreeNode {
    if ($root === null) return new TreeNode($val);
    if ($val < $root->val) $root->left = insertRecursive($root->left, $val);
    else $root->right = insertRecursive($root->right, $val);
    return $root;
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
function insertIntoBST(?TreeNode $root, int $val): TreeNode {
    $leaf = new TreeNode($val);
    if ($root === null) return $leaf;
    $node = $root;
    while (true) {
        if ($val < $node->val) {
            if ($node->left === null) { $node->left = $leaf; return $root; }
            $node = $node->left;
        } else {
            if ($node->right === null) { $node->right = $leaf; return $root; }
            $node = $node->right;
        }
    }
}
```

```rust
// Cách 1: đệ quy. Lấy cây con ra bằng take(), chèn vào nó, rồi gắn lại vào ô cũ.
fn insert_recursive(root: Tree, val: i32) -> Tree {
    let Some(node) = root else { return new_node(val) };
    {
        let mut n = node.borrow_mut();
        if val < n.val {
            let left = n.left.take();
            n.left = insert_recursive(left, val);
        } else {
            let right = n.right.take();
            n.right = insert_recursive(right, val);
        }
    }
    Some(node)
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
fn insert_into_bst(root: Tree, val: i32) -> Tree {
    let Some(mut node) = root.clone() else { return new_node(val) };
    loop {
        let next = {
            let mut n = node.borrow_mut();
            let slot = if val < n.val { &mut n.left } else { &mut n.right };
            match slot {
                Some(child) => Rc::clone(child),
                None => {
                    *slot = new_node(val);
                    return root;
                }
            }
        };
        node = next;
    }
}
```

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Nghĩ phải dời nút như chèn vào mảng.** BST có sẵn ô trống ở cuối đường tìm. Chèn ở lá không đụng vào nút cũ nào.
- **Quên gán lại kết quả đệ quy.** Gọi `insert(root.left, val)` mà không gán vào `root.left` thì khi `root.left` trống, lá mới được tạo ra rồi bị bỏ, cây không đổi.
- **Quên cây rỗng.** Cây 0 nút phải trả về chính lá mới. Bản vòng lặp cần nhánh riêng cho trường hợp này.
- **Gán vào biến cục bộ thay vì vào trường của nút.** Đi tới khi `node` là `null` rồi viết `node = leaf` chỉ đổi biến, cây không đổi. Phải dừng ở nút cha và ghi `parent.left` hoặc `parent.right`. Bẫy này giống hệt nhau ở Go với `*TreeNode`, Java, PHP và JavaScript.
- **Bẫy riêng của Rust.** Nút LeetCode là `Option<Rc<RefCell<TreeNode>>>`. Bản đệ quy phải `take()` cây con ra trước khi gọi tiếp, vì không thể vừa giữ `borrow_mut()` của trường vừa gán lại chính trường đó. Bản vòng lặp phải sao chép `Rc` của con và thả `borrow_mut()` của cha trước khi bước xuống.
- **Bẫy riêng của Python.** Đệ quy sâu quá 1 000 tầng báo `RecursionError`. Trên đề này (tối đa 10⁴ nút, không hứa cân bằng), bản vòng lặp an toàn hơn.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao không bao giờ phải dời một nút cũ?
> Đường đi theo phép so sánh luôn kết thúc ở một ô trống mà khoảng giá trị do tổ tiên đặt ra chứa `val`. Gắn `val` vào ô đó giữ đúng luật ở mọi tổ tiên, và nút mới chưa có con.

> [!question]- Khi nào gốc trả về khác gốc ban đầu?
> Chỉ khi cây rỗng. Khi đó lá mới chính là gốc.

> [!question]- Chèn 10⁴ giá trị theo thứ tự tăng tốn bao nhiêu bước?
> Lần chèn thứ i đi qua i − 1 nút của một chuỗi lệch, tổng cộng khoảng n²/2 ≈ 5·10⁷ bước. Cây tự cân bằng (cây đỏ đen, AVL) xoay nút để giữ h cỡ log n.

## Tham khảo

- [Insert into a Binary Search Tree (LeetCode 701)](https://leetcode.com/problems/insert-into-a-binary-search-tree/)
- [Python `sys.getrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit)
