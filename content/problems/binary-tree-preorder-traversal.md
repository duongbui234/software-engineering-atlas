---
title: "Binary Tree Preorder Traversal"
description: "Liệt kê các nút theo thứ tự nút, trái, phải bằng đệ quy, ngăn xếp đẩy con phải trước, và Morris ghi nút ngay lần đầu tới."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: beginner
draft: false
lc: 144
sources:
  - https://leetcode.com/problems/binary-tree-preorder-traversal/
---

> [!tldr] Đọc nhanh
> - [[concepts/pre-order-traversal|Tiền thứ tự]] ghi một nút **trước** cả hai cây con: nút, trái, phải.
> - Bản [[concepts/stack|ngăn xếp]] đơn giản nhất trong ba thứ tự: lấy nút ra là ghi ngay, rồi đẩy con **phải trước, trái sau** để con trái ra trước.
> - [[concepts/morris-traversal|Morris]] dùng y hệt khung của [[problems/binary-tree-inorder-traversal|trung thứ tự]], chỉ dời chỗ ghi lên lúc **bắc** sợi nối thay vì lúc gỡ.
> - Cả ba cách O(n) thời gian. Bộ nhớ phụ: O(h) cho đệ quy và ngăn xếp, O(1) cho Morris.

> [!info] Bối cảnh
> Bài LeetCode 144 thuộc [[posts/2026-11-25-neetcode-tree-recursion|ga LINK-03: Đệ quy trên cây]] trên **tuyến NeetCode: Cấu trúc liên kết**. Hai bài anh em là [[problems/binary-tree-inorder-traversal|Binary Tree Inorder Traversal]] và [[problems/binary-tree-postorder-traversal|Binary Tree Postorder Traversal]]; đọc bài trung thứ tự trước sẽ dễ theo phần Morris hơn. Bạn không cần biết trước gì về cây.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Cây nhị phân, gốc, lá, cây con**: xem [[concepts/binary-tree|Binary Tree]].
> - **Chiều cao h**: số nút trên đường dài nhất từ gốc xuống lá.
> - **Ngăn xếp**: vào sau ra trước. Xem [[concepts/stack|Stack]].
> - **Nút liền trước, sợi nối**: xem Từ điển của [[problems/binary-tree-inorder-traversal|bài trung thứ tự]].

## Hình dung trước: thăm hang, ghi tên ngay khi bước vào

Vẫn là chuyến thăm hang của [[problems/binary-tree-inorder-traversal|bài trung thứ tự]], chỉ đổi một luật: bước vào hang nào thì ghi tên ngay, rồi mới xuống ngách trái, xong mới tới ngách phải.

| Đời thường | Khái niệm |
|---|---|
| Ghi tên ngay khi bước vào hang | thăm nút theo tiền thứ tự |
| Để lại thẻ "nhớ quay lại ngách phải" trước khi xuống ngách trái | đẩy con phải vào ngăn xếp trước con trái |
| Buộc dây về hang hiện tại, ghi tên luôn lúc buộc | Morris ghi nút khi bắc sợi nối |

Cây ví dụ `[5, 3, 8, null, 4, 7]`, mỗi nút kèm lượt được ghi:

```mermaid
flowchart TB
  A["5<br/>lượt 1"]
  B["3<br/>lượt 2"]
  C["8<br/>lượt 4"]
  D["4<br/>lượt 3"]
  E["7<br/>lượt 5"]
  A -- trái --> B
  A -- phải --> C
  B -- phải --> D
  C -- trái --> E
```

Kết quả là `[5, 3, 4, 8, 7]`. Gốc luôn đứng đầu, và mọi nút của cây con trái đứng trước mọi nút của cây con phải.

## Vấn đề: ghi các nút theo thứ tự nút, trái, phải

Cho gốc của một cây nhị phân có từ 0 đến 100 nút, giá trị trong [−100, 100]. Trả về danh sách giá trị theo tiền thứ tự; cây rỗng cho danh sách rỗng. Đề gốc gợi ý làm không đệ quy. [Xem đề trên LeetCode](https://leetcode.com/problems/binary-tree-preorder-traversal/).

Tiền thứ tự là thứ tự tự nhiên khi cha cần **trao** thứ gì đó xuống con (độ sâu, khoảng giá trị, đường đi), và là thứ tự dùng để [[concepts/tree-serialization|tuần tự hóa cây]] ở ga 6.

## Cơ chế

### Đệ quy: O(n) thời gian, O(h) call stack

Ghi `node.val`, gọi `walk(node.left)`, gọi `walk(node.right)`. Giống trung thứ tự, chỉ dời dòng ghi lên đầu.

### Ngăn xếp: đẩy phải trước, trái sau

Vì nút được ghi ngay khi tới, ngăn xếp chỉ cần nhớ **những cây con còn phải đi**:

```mermaid
flowchart TB
  S["ngăn xếp = [gốc]"]
  P["lấy nút trên cùng ra<br/>ghi giá trị"]
  R["có con phải: đẩy vào"]
  L["có con trái: đẩy vào<br/>(nằm trên con phải)"]
  E["lặp lại từ bước lấy ra<br/>tới khi ngăn xếp rỗng"]
  S --> P --> R --> L --> E
```

Ngăn xếp ra theo thứ tự ngược lúc vào, nên đẩy phải trước thì trái ra trước. Cả cây con trái được đi xong trong khi con phải vẫn nằm chờ phía dưới. Mỗi nút được đẩy và lấy ra đúng một lần: O(n). Ngăn xếp giữ các con phải đang chờ dọc theo đường đi xuống, cộng một con trái, nên tối đa khoảng h + 1 nút.

Trên cây ví dụ: lấy 5, đẩy 8 rồi 3. Lấy 3, đẩy 4. Lấy 4. Lấy 8, đẩy 7. Lấy 7. Dãy ghi: 5, 3, 4, 8, 7.

### Morris: O(1) bộ nhớ phụ

Khung giống hệt [[problems/binary-tree-inorder-traversal|trung thứ tự]]: nút không có con trái thì ghi và sang phải; có con trái thì tìm `pred` (nút phải nhất của cây con trái). Khác đúng một chỗ:

| Lúc | Trung thứ tự | Tiền thứ tự |
|---|---|---|
| `pred.right` rỗng: bắc nối, đi trái | chưa ghi | **ghi nút** |
| `pred.right` trỏ về nút: gỡ nối, đi phải | **ghi nút** | chỉ gỡ nối |

Lần đầu tới một nút là lúc trước khi đi vào cây con trái, đúng lúc tiền thứ tự cần ghi. Sau vòng chạy, mọi sợi nối đã được gỡ, cây như cũ.

| Cách | Thời gian | Bộ nhớ phụ | Sửa cây? |
|---|---|---|---|
| Đệ quy | O(n) | O(h) call stack | không |
| Ngăn xếp | O(n) | O(h) trên heap | không |
| Morris | O(n) | O(1) | tạm thời, gỡ hết khi xong |

Trên chuỗi lệch 10⁶ nút, bản đệ quy trong Node ném `RangeError`, còn hai bản lặp chạy xong; số đo cụ thể cho trung thứ tự có ở [[problems/binary-tree-inorder-traversal|bài 94]], và ba thứ tự chạy cùng khung nên tương quan giống nhau.

## Ví dụ chạy được

[TypeScript](../code/neetcode-binary-tree-preorder-traversal/solution.ts) · [Python](../code/neetcode-binary-tree-preorder-traversal/solution.py) · [Go](../code/neetcode-binary-tree-preorder-traversal/solution.go) · [Java](../code/neetcode-binary-tree-preorder-traversal/solution.java) · [JavaScript](../code/neetcode-binary-tree-preorder-traversal/solution.js) · [PHP](../code/neetcode-binary-tree-preorder-traversal/solution.php) · [Rust](../code/neetcode-binary-tree-preorder-traversal/solution.rs)

Mỗi file chạy cả ba cách trên bảy ca: cây ví dụ, cây rỗng, một nút, cây ba nút, cây có giá trị âm và trùng, chuỗi lệch trái và lệch phải 100 nút. Ca chỉ đúng khi cả ba cách cho đúng dãy và hình cây sau khi chạy giống hệt trước khi chạy.

```ts
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function preorderRecursive(root: TreeNode | null): number[] {
  const out: number[] = []
  const walk = (node: TreeNode | null): void => {
    if (!node) return
    out.push(node.val)
    walk(node.left)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
function preorderStack(root: TreeNode | null): number[] {
  const out: number[] = []
  const stack = root ? [root] : []
  while (stack.length > 0) {
    const node = stack.pop()!
    out.push(node.val)
    if (node.right) stack.push(node.right)
    if (node.left) stack.push(node.left)
  }
  return out
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
function preorderMorris(root: TreeNode | null): number[] {
  const out: number[] = []
  let cur = root
  while (cur) {
    if (!cur.left) {
      out.push(cur.val)
      cur = cur.right
      continue
    }
    let pred = cur.left
    while (pred.right && pred.right !== cur) pred = pred.right
    if (!pred.right) {
      out.push(cur.val) // lần đầu tới: thăm, bắc cầu về rồi đi trái
      pred.right = cur
      cur = cur.left
    } else {
      pred.right = null // lần hai: chỉ gỡ cầu và sang phải
      cur = cur.right
    }
  }
  return out
}
```

```python
# Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
def preorder_recursive(root):
    out = []

    def walk(node):
        if node is None:
            return
        out.append(node.val)
        walk(node.left)
        walk(node.right)

    walk(root)
    return out


# Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
def preorder_stack(root):
    out, stack = [], [root] if root is not None else []
    while stack:
        node = stack.pop()
        out.append(node.val)
        if node.right is not None:
            stack.append(node.right)
        if node.left is not None:
            stack.append(node.left)
    return out


# Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
def preorder_morris(root):
    out, cur = [], root
    while cur is not None:
        if cur.left is None:
            out.append(cur.val)
            cur = cur.right
            continue
        pred = cur.left
        while pred.right is not None and pred.right is not cur:
            pred = pred.right
        if pred.right is None:
            out.append(cur.val)  # lần đầu tới: thăm, bắc cầu về rồi đi trái
            pred.right = cur
            cur = cur.left
        else:
            pred.right = None  # lần hai: chỉ gỡ cầu và sang phải
            cur = cur.right
    return out
```

```go
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
func preorderRecursive(root *TreeNode) []int {
	out := []int{}
	var walk func(*TreeNode)
	walk = func(node *TreeNode) {
		if node == nil {
			return
		}
		out = append(out, node.Val)
		walk(node.Left)
		walk(node.Right)
	}
	walk(root)
	return out
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
func preorderStack(root *TreeNode) []int {
	out := []int{}
	if root == nil {
		return out
	}
	stack := []*TreeNode{root}
	for len(stack) > 0 {
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		out = append(out, node.Val)
		if node.Right != nil {
			stack = append(stack, node.Right)
		}
		if node.Left != nil {
			stack = append(stack, node.Left)
		}
	}
	return out
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
func preorderMorris(root *TreeNode) []int {
	out := []int{}
	cur := root
	for cur != nil {
		if cur.Left == nil {
			out = append(out, cur.Val)
			cur = cur.Right
			continue
		}
		pred := cur.Left
		for pred.Right != nil && pred.Right != cur {
			pred = pred.Right
		}
		if pred.Right == nil {
			out = append(out, cur.Val) // lần đầu tới: thăm, bắc cầu về rồi đi trái
			pred.Right = cur
			cur = cur.Left
		} else {
			pred.Right = nil // lần hai: chỉ gỡ cầu và sang phải
			cur = cur.Right
		}
	}
	return out
}

// none đánh dấu chỗ trống trong mảng theo tầng (nằm ngoài [-100, 100]).
const none = 1 << 30
```

```java
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
static List<Integer> preorderRecursive(TreeNode root) {
    var out = new ArrayList<Integer>();
    walk(root, out);
    return out;
}

static void walk(TreeNode node, List<Integer> out) {
    if (node == null) return;
    out.add(node.val);
    walk(node.left, out);
    walk(node.right, out);
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
static List<Integer> preorderStack(TreeNode root) {
    var out = new ArrayList<Integer>();
    var stack = new ArrayDeque<TreeNode>(); // ArrayDeque không nhận null
    if (root != null) stack.push(root);
    while (!stack.isEmpty()) {
        var node = stack.pop();
        out.add(node.val);
        if (node.right != null) stack.push(node.right);
        if (node.left != null) stack.push(node.left);
    }
    return out;
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
static List<Integer> preorderMorris(TreeNode root) {
    var out = new ArrayList<Integer>();
    var cur = root;
    while (cur != null) {
        if (cur.left == null) {
            out.add(cur.val);
            cur = cur.right;
            continue;
        }
        var pred = cur.left;
        while (pred.right != null && pred.right != cur) pred = pred.right;
        if (pred.right == null) {
            out.add(cur.val); // lần đầu tới: thăm, bắc cầu về rồi đi trái
            pred.right = cur;
            cur = cur.left;
        } else {
            pred.right = null; // lần hai: chỉ gỡ cầu và sang phải
            cur = cur.right;
        }
    }
    return out;
}
```

```javascript
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function preorderRecursive(root) {
  const out = []
  const walk = (node) => {
    if (!node) return
    out.push(node.val)
    walk(node.left)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
function preorderStack(root) {
  const out = []
  const stack = root ? [root] : []
  while (stack.length > 0) {
    const node = stack.pop()
    out.push(node.val)
    if (node.right) stack.push(node.right)
    if (node.left) stack.push(node.left)
  }
  return out
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
function preorderMorris(root) {
  const out = []
  let cur = root
  while (cur) {
    if (!cur.left) {
      out.push(cur.val)
      cur = cur.right
      continue
    }
    let pred = cur.left
    while (pred.right && pred.right !== cur) pred = pred.right
    if (!pred.right) {
      out.push(cur.val) // lần đầu tới: thăm, bắc cầu về rồi đi trái
      pred.right = cur
      cur = cur.left
    } else {
      pred.right = null // lần hai: chỉ gỡ cầu và sang phải
      cur = cur.right
    }
  }
  return out
}
```

```php
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function preorderRecursive(?TreeNode $root): array {
    $out = [];
    $walk = function (?TreeNode $node) use (&$walk, &$out): void {
        if ($node === null) return;
        $out[] = $node->val;
        $walk($node->left);
        $walk($node->right);
    };
    $walk($root);
    return $out;
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
function preorderStack(?TreeNode $root): array {
    $out = [];
    $stack = $root === null ? [] : [$root];
    while ($stack) {
        $node = array_pop($stack);
        $out[] = $node->val;
        if ($node->right !== null) $stack[] = $node->right;
        if ($node->left !== null) $stack[] = $node->left;
    }
    return $out;
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
function preorderMorris(?TreeNode $root): array {
    $out = [];
    $cur = $root;
    while ($cur !== null) {
        if ($cur->left === null) {
            $out[] = $cur->val;
            $cur = $cur->right;
            continue;
        }
        $pred = $cur->left;
        while ($pred->right !== null && $pred->right !== $cur) $pred = $pred->right;
        if ($pred->right === null) {
            $out[] = $cur->val; // lần đầu tới: thăm, bắc cầu về rồi đi trái
            $pred->right = $cur;
            $cur = $cur->left;
        } else {
            $pred->right = null; // lần hai: chỉ gỡ cầu và sang phải
            $cur = $cur->right;
        }
    }
    return $out;
}
```

```rust
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
fn preorder_recursive(root: Tree) -> Vec<i32> {
    fn walk(node: &Tree, out: &mut Vec<i32>) {
        let Some(rc) = node else { return };
        let n = rc.borrow();
        out.push(n.val);
        walk(&n.left, out);
        walk(&n.right, out);
    }
    let mut out = Vec::new();
    walk(&root, &mut out);
    out
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
fn preorder_stack(root: Tree) -> Vec<i32> {
    let mut out = Vec::new();
    let mut stack: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    while let Some(node) = stack.pop() {
        let n = node.borrow();
        out.push(n.val);
        stack.extend(n.right.clone());
        stack.extend(n.left.clone());
    }
    out
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
fn preorder_morris(root: Tree) -> Vec<i32> {
    let mut out = Vec::new();
    let mut cur = root;
    while let Some(node) = cur {
        let left = node.borrow().left.clone();
        match left {
            None => {
                out.push(node.borrow().val);
                cur = node.borrow().right.clone();
            }
            Some(start) => {
                let mut pred = start;
                loop {
                    let next = pred.borrow().right.clone();
                    match next {
                        Some(n) if !Rc::ptr_eq(&n, &node) => pred = n,
                        _ => break,
                    }
                }
                if pred.borrow().right.is_none() {
                    out.push(node.borrow().val); // lần đầu tới: thăm, bắc cầu về rồi đi trái
                    pred.borrow_mut().right = Some(Rc::clone(&node));
                    cur = node.borrow().left.clone();
                } else {
                    pred.borrow_mut().right = None; // lần hai: chỉ gỡ cầu và sang phải
                    cur = node.borrow().right.clone();
                }
            }
        }
    }
    out
}
```

```text
7/7 ca đúng
```

Cả bảy ngôn ngữ đều in `7/7 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Đẩy trái trước phải.** Ra dãy nút, phải, trái: sai thứ tự mà vẫn đủ phần tử. Ca `[2, 1, 3]` bắt lỗi này (`[2, 3, 1]` thay vì `[2, 1, 3]`).
- **Đẩy `null` vào ngăn xếp.** Một số ngôn ngữ chịu được nếu kiểm khi lấy ra, nhưng Java `ArrayDeque.push(null)` ném `NullPointerException`. Kiểm trước khi đẩy.
- **Quên ca cây rỗng.** Bắt đầu bằng `[root]` khi `root` rỗng thì lần lấy đầu tiên đọc `null.val`.
- **Morris ghi ở cả hai lần tới.** Mỗi nút có con trái sẽ xuất hiện hai lần. Tiền thứ tự chỉ ghi lúc bắc nối (hoặc khi không có con trái).
- **Bẫy riêng từng ngôn ngữ:**
  - Python: `stack.pop()` lấy phần tử cuối trong O(1). Viết nhầm `stack.pop(0)` là lấy phần tử đầu: danh sách thành hàng đợi, kết quả thành duyệt theo tầng (từ phải sang trái, vì con phải được đẩy trước), và mỗi lần lấy tốn O(n).
  - Go: lấy phần tử cuối rồi cắt `stack = stack[:len(stack)-1]`; quên cắt là lặp mãi.
  - Rust: `stack.extend(n.right.clone())` đẩy được vì `Option` là một iterator có 0 hoặc 1 phần tử, nên không phải viết `if let`.
  - PHP: `array_pop` trên mảng rỗng trả `null` chứ không báo lỗi; vòng `while ($stack)` dừng đúng lúc vì mảng rỗng là falsy.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao bản ngăn xếp của tiền thứ tự không cần biến `cur` như bản trung thứ tự?
> Tiền thứ tự ghi nút ngay khi lấy ra, nên không có trạng thái "đã đi trái, chưa ghi" để nhớ. Ngăn xếp chỉ cần giữ các cây con chưa đi.

> [!question]- Đổi thứ tự đẩy thành trái trước, phải sau thì được dãy gì? Dãy đó dùng được vào việc gì?
> Được nút, phải, trái. Đảo ngược dãy đó cho trái, phải, nút: chính là hậu thứ tự. Bài [[problems/binary-tree-postorder-traversal|145]] dùng ý này cho bản Morris.

> [!question]- Morris tiền thứ tự khác Morris trung thứ tự ở đâu?
> Chỉ ở chỗ ghi: lúc bắc sợi nối thay vì lúc gỡ. Đường đi qua cây giống hệt nhau.

## Tham khảo

- [Binary Tree Preorder Traversal (LeetCode 144)](https://leetcode.com/problems/binary-tree-preorder-traversal/)
- Joseph M. Morris, "Traversing binary trees simply and cheaply", *Information Processing Letters* 9(5), 1979
