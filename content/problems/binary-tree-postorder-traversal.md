---
title: "Binary Tree Postorder Traversal"
description: "Liệt kê các nút theo thứ tự trái, phải, nút bằng đệ quy, một ngăn xếp kèm nút vừa ghi, và Morris soi gương rồi đảo dãy."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: beginner
draft: false
lc: 145
sources:
  - https://leetcode.com/problems/binary-tree-postorder-traversal/
---

> [!tldr] Đọc nhanh
> - [[concepts/post-order-traversal|Hậu thứ tự]] ghi một nút **sau** cả hai cây con: trái, phải, nút. Đây là thứ tự của cả [[posts/2026-11-25-neetcode-tree-recursion|ga LINK-03]]: con trả kết quả lên rồi cha mới ghép.
> - Bản [[concepts/stack|ngăn xếp]] khó nhất trong ba thứ tự: một nút được nhìn thấy hai lần trên đỉnh ngăn xếp, và chỉ được ghi lần thứ hai. Biến `prev` (nút vừa ghi) cho biết đang là lần nào.
> - Mẹo gọn hơn: duyệt theo nút, phải, trái rồi đảo ngược dãy. Trái, phải, nút chính là nút, phải, trái viết ngược.
> - [[concepts/morris-traversal|Morris]] áp mẹo đó: chạy Morris tiền thứ tự trên cây soi gương (đổi vai `left` và `right`), rồi đảo dãy kết quả. Bộ nhớ phụ O(1) ngoài danh sách kết quả.

> [!info] Bối cảnh
> Bài LeetCode 145 thuộc [[posts/2026-11-25-neetcode-tree-recursion|ga LINK-03: Đệ quy trên cây]] trên **tuyến NeetCode: Cấu trúc liên kết**. Bài này đi cùng [[problems/binary-tree-inorder-traversal|trung thứ tự (94)]] và [[problems/binary-tree-preorder-traversal|tiền thứ tự (144)]]; phần Morris dựa trên hai bài đó. Bạn không cần biết trước gì về cây.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Cây nhị phân, gốc, lá, cây con**: xem [[concepts/binary-tree|Binary Tree]].
> - **Chiều cao h**: số nút trên đường dài nhất từ gốc xuống lá.
> - **Ngăn xếp, đỉnh ngăn xếp**: vào sau ra trước; đỉnh là phần tử vào sau cùng. Xem [[concepts/stack|Stack]].
> - **Cây soi gương**: cùng cây đó nhưng đổi chỗ trái và phải ở mọi nút. Ở đây không sửa cây thật, chỉ đọc `right` ở chỗ thường đọc `left` và ngược lại.
> - **Sợi nối**: xem [[problems/binary-tree-inorder-traversal|bài trung thứ tự]].

## Hình dung trước: thăm hang, ghi tên lúc rời đi lần cuối

Vẫn chuyến thăm hang của [[problems/binary-tree-inorder-traversal|bài trung thứ tự]]. Luật mới: chỉ ghi tên một hang khi đã đi xong **cả hai** ngách và sắp rời hang đó lần cuối.

| Đời thường | Khái niệm |
|---|---|
| Ghi tên khi rời hang lần cuối | thăm nút theo hậu thứ tự |
| Quay về một hang, phải nhớ vừa ra từ ngách nào | biến `prev` |
| Vừa ra từ ngách phải (hoặc không có ngách phải): ghi tên, rời đi | ghi đỉnh ngăn xếp rồi lấy ra |
| Viết nhật ký ngược: ghi lúc vào, đi phải trước, cuối cùng đọc sổ từ dưới lên | duyệt nút, phải, trái rồi đảo dãy |

Cây ví dụ `[5, 3, 8, null, 4, 7]`, mỗi nút kèm lượt được ghi:

```mermaid
flowchart TB
  A["5<br/>lượt 5"]
  B["3<br/>lượt 2"]
  C["8<br/>lượt 4"]
  D["4<br/>lượt 1"]
  E["7<br/>lượt 3"]
  A -- trái --> B
  A -- phải --> C
  B -- phải --> D
  C -- trái --> E
```

Kết quả là `[4, 3, 7, 8, 5]`. Gốc luôn đứng cuối, và mỗi nút đứng sau toàn bộ cây con của nó.

## Vấn đề: ghi các nút theo thứ tự trái, phải, nút

Cho gốc của một cây nhị phân có từ 0 đến 100 nút, giá trị trong [−100, 100]. Trả về danh sách giá trị theo hậu thứ tự; cây rỗng cho danh sách rỗng. Đề gốc gợi ý làm không đệ quy. [Xem đề trên LeetCode](https://leetcode.com/problems/binary-tree-postorder-traversal/).

Hậu thứ tự là thứ tự để giải phóng một cây (xóa con trước cha), tính chiều cao, hay bất cứ việc gì mà nút cần kết quả đã xong của các con.

## Cơ chế

### Đệ quy: O(n) thời gian, O(h) call stack

Gọi `walk(node.left)`, gọi `walk(node.right)`, rồi ghi `node.val`.

### Một ngăn xếp và `prev`

Bản lặp đi trái hết mức như trung thứ tự. Khác ở chỗ: khi nhìn nút ở đỉnh ngăn xếp, chưa được ghi ngay, vì cây con phải của nó có thể chưa đi. Một nút có con phải sẽ lên đỉnh ngăn xếp **hai lần**: lần đầu sau khi xong cây con trái, lần sau khi xong cây con phải. `prev`, nút vừa được ghi, phân biệt hai lần đó:

```mermaid
flowchart TB
  A["đi trái hết mức<br/>đẩy từng nút"]
  B["nhìn nút top<br/>trên đỉnh, chưa lấy ra"]
  C["top có con phải<br/>và con phải khác prev?"]
  D["có: cur = top.right<br/>quay lại đi trái"]
  E["không: ghi top<br/>prev = top, lấy ra"]
  A --> B --> C
  C --> D
  C --> E
```

Vì sao so với `prev` là đủ: cây con phải của `top` kết thúc bằng việc ghi chính `top.right` (gốc của cây con đó được ghi sau cùng). Nên ngay sau khi xong cây con phải, `prev` đúng bằng `top.right`. Ở lần nhìn đầu, cây con phải chưa có nút nào được ghi, nên `prev` khác `top.right`.

Trên cây ví dụ: đẩy 5, 3. Đỉnh 3 có con phải 4 chưa đi, nên đi 4: đẩy 4. Đỉnh 4 không có con, ghi 4 (`prev = 4`). Đỉnh 3, con phải là `prev`: ghi 3. Đỉnh 5, con phải 8 khác `prev`: đi 8, đẩy 8, 7. Ghi 7. Đỉnh 8 không có con phải: ghi 8. Đỉnh 5, con phải là `prev`: ghi 5.

Mỗi nút được đẩy và lấy ra một lần, và được nhìn trên đỉnh tối đa hai lần: O(n) thời gian, O(h) bộ nhớ.

### Mẹo đảo ngược: nút, phải, trái rồi lật

Tiền thứ tự nhưng đi phải trước (nút, phải, trái) đọc ngược lại là trái, phải, nút. Bản ngăn xếp của [[problems/binary-tree-preorder-traversal|tiền thứ tự]] chỉ cần đổi thứ tự đẩy (trái trước, phải sau) rồi đảo dãy kết quả. Hai ngăn xếp trong nhiều sách là cùng ý này, với ngăn xếp thứ hai làm việc của bước đảo. Cách này dễ viết, nhưng dãy chỉ đúng khi đã duyệt xong cả cây: không phát ra được từng nút theo hậu thứ tự trong lúc đi.

### Morris soi gương: O(1) bộ nhớ phụ

Áp mẹo trên vào [[problems/binary-tree-preorder-traversal|Morris tiền thứ tự]], với vai `left` và `right` đổi cho nhau:

| Morris tiền thứ tự | Morris soi gương |
|---|---|
| không có con **trái**: ghi, sang **phải** | không có con **phải**: ghi, sang **trái** |
| `pred` = nút **phải nhất** của cây con **trái** | `pred` = nút **trái nhất** của cây con **phải** |
| bắc nối ở `pred.right` | bắc nối ở `pred.left` |

Dãy thu được là nút, phải, trái. Đảo ngược tại chỗ ra trái, phải, nút. Ngoài danh sách kết quả, chỉ cần vài biến. Có một bản Morris hậu thứ tự khác, không đảo cả dãy, mà mỗi lần gỡ nối thì lật tạm đường biên phải của cây con trái, ghi nó, rồi lật lại. Bản đó phát ra nút theo đúng thứ tự trong lúc đi, nhưng dài hơn và dễ sai hơn nhiều.

| Cách | Thời gian | Bộ nhớ phụ | Sửa cây? |
|---|---|---|---|
| Đệ quy | O(n) | O(h) call stack | không |
| Một ngăn xếp và `prev` | O(n) | O(h) trên heap | không |
| Nút, phải, trái rồi đảo | O(n) | O(h) | không |
| Morris soi gương rồi đảo | O(n) | O(1) ngoài kết quả | tạm thời, gỡ hết khi xong |

## Ví dụ chạy được

[TypeScript](../code/neetcode-binary-tree-postorder-traversal/solution.ts) · [Python](../code/neetcode-binary-tree-postorder-traversal/solution.py) · [Go](../code/neetcode-binary-tree-postorder-traversal/solution.go) · [Java](../code/neetcode-binary-tree-postorder-traversal/solution.java) · [JavaScript](../code/neetcode-binary-tree-postorder-traversal/solution.js) · [PHP](../code/neetcode-binary-tree-postorder-traversal/solution.php) · [Rust](../code/neetcode-binary-tree-postorder-traversal/solution.rs)

Mỗi file chạy đệ quy, ngăn xếp với `prev` và Morris soi gương trên bảy ca: cây ví dụ, cây rỗng, một nút, cây ba nút, cây có giá trị âm và trùng, chuỗi lệch trái và lệch phải 100 nút. Ca chỉ đúng khi cả ba cách cho đúng dãy và hình cây sau khi chạy giống hệt trước khi chạy.

```ts
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function postorderRecursive(root: TreeNode | null): number[] {
  const out: number[] = []
  const walk = (node: TreeNode | null): void => {
    if (!node) return
    walk(node.left)
    walk(node.right)
    out.push(node.val)
  }
  walk(root)
  return out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
function postorderStack(root: TreeNode | null): number[] {
  const out: number[] = []
  const stack: TreeNode[] = []
  let cur = root
  let prev: TreeNode | null = null
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const top = stack[stack.length - 1]
    if (top.right && top.right !== prev) {
      cur = top.right // cây con phải chưa đi: đi nó trước
    } else {
      out.push(top.val)
      prev = stack.pop()!
    }
  }
  return out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
function postorderMorris(root: TreeNode | null): number[] {
  const out: number[] = []
  let cur = root
  while (cur) {
    if (!cur.right) {
      out.push(cur.val)
      cur = cur.left
      continue
    }
    let pred = cur.right
    while (pred.left && pred.left !== cur) pred = pred.left
    if (!pred.left) {
      out.push(cur.val)
      pred.left = cur
      cur = cur.right
    } else {
      pred.left = null
      cur = cur.left
    }
  }
  return out.reverse()
}
```

```python
# Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
def postorder_recursive(root):
    out = []

    def walk(node):
        if node is None:
            return
        walk(node.left)
        walk(node.right)
        out.append(node.val)

    walk(root)
    return out


# Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
def postorder_stack(root):
    out, stack, cur, prev = [], [], root, None
    while cur is not None or stack:
        while cur is not None:
            stack.append(cur)
            cur = cur.left
        top = stack[-1]
        if top.right is not None and top.right is not prev:
            cur = top.right  # cây con phải chưa đi: đi nó trước
        else:
            out.append(top.val)
            prev = stack.pop()
    return out


# Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
def postorder_morris(root):
    out, cur = [], root
    while cur is not None:
        if cur.right is None:
            out.append(cur.val)
            cur = cur.left
            continue
        pred = cur.right
        while pred.left is not None and pred.left is not cur:
            pred = pred.left
        if pred.left is None:
            out.append(cur.val)
            pred.left = cur
            cur = cur.right
        else:
            pred.left = None
            cur = cur.left
    out.reverse()
    return out
```

```go
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
func postorderRecursive(root *TreeNode) []int {
	out := []int{}
	var walk func(*TreeNode)
	walk = func(node *TreeNode) {
		if node == nil {
			return
		}
		walk(node.Left)
		walk(node.Right)
		out = append(out, node.Val)
	}
	walk(root)
	return out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
func postorderStack(root *TreeNode) []int {
	out := []int{}
	stack := []*TreeNode{}
	cur := root
	var prev *TreeNode
	for cur != nil || len(stack) > 0 {
		for cur != nil {
			stack = append(stack, cur)
			cur = cur.Left
		}
		top := stack[len(stack)-1]
		if top.Right != nil && top.Right != prev {
			cur = top.Right // cây con phải chưa đi: đi nó trước
		} else {
			out = append(out, top.Val)
			prev = top
			stack = stack[:len(stack)-1]
		}
	}
	return out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ Left, rồi đảo kết quả.
func postorderMorris(root *TreeNode) []int {
	out := []int{}
	cur := root
	for cur != nil {
		if cur.Right == nil {
			out = append(out, cur.Val)
			cur = cur.Left
			continue
		}
		pred := cur.Right
		for pred.Left != nil && pred.Left != cur {
			pred = pred.Left
		}
		if pred.Left == nil {
			out = append(out, cur.Val)
			pred.Left = cur
			cur = cur.Right
		} else {
			pred.Left = nil
			cur = cur.Left
		}
	}
	slices.Reverse(out)
	return out
}

// none đánh dấu chỗ trống trong mảng theo tầng (nằm ngoài [-100, 100]).
const none = 1 << 30
```

```java
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
static List<Integer> postorderRecursive(TreeNode root) {
    var out = new ArrayList<Integer>();
    walk(root, out);
    return out;
}

static void walk(TreeNode node, List<Integer> out) {
    if (node == null) return;
    walk(node.left, out);
    walk(node.right, out);
    out.add(node.val);
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
static List<Integer> postorderStack(TreeNode root) {
    var out = new ArrayList<Integer>();
    var stack = new ArrayDeque<TreeNode>();
    TreeNode cur = root, prev = null;
    while (cur != null || !stack.isEmpty()) {
        while (cur != null) {
            stack.push(cur);
            cur = cur.left;
        }
        var top = stack.peek();
        if (top.right != null && top.right != prev) {
            cur = top.right; // cây con phải chưa đi: đi nó trước
        } else {
            out.add(top.val);
            prev = stack.pop();
        }
    }
    return out;
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
static List<Integer> postorderMorris(TreeNode root) {
    var out = new ArrayList<Integer>();
    var cur = root;
    while (cur != null) {
        if (cur.right == null) {
            out.add(cur.val);
            cur = cur.left;
            continue;
        }
        var pred = cur.right;
        while (pred.left != null && pred.left != cur) pred = pred.left;
        if (pred.left == null) {
            out.add(cur.val);
            pred.left = cur;
            cur = cur.right;
        } else {
            pred.left = null;
            cur = cur.left;
        }
    }
    Collections.reverse(out);
    return out;
}
```

```javascript
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function postorderRecursive(root) {
  const out = []
  const walk = (node) => {
    if (!node) return
    walk(node.left)
    walk(node.right)
    out.push(node.val)
  }
  walk(root)
  return out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
function postorderStack(root) {
  const out = []
  const stack = []
  let cur = root
  let prev = null
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const top = stack[stack.length - 1]
    if (top.right && top.right !== prev) {
      cur = top.right // cây con phải chưa đi: đi nó trước
    } else {
      out.push(top.val)
      prev = stack.pop()
    }
  }
  return out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
function postorderMorris(root) {
  const out = []
  let cur = root
  while (cur) {
    if (!cur.right) {
      out.push(cur.val)
      cur = cur.left
      continue
    }
    let pred = cur.right
    while (pred.left && pred.left !== cur) pred = pred.left
    if (!pred.left) {
      out.push(cur.val)
      pred.left = cur
      cur = cur.right
    } else {
      pred.left = null
      cur = cur.left
    }
  }
  return out.reverse()
}
```

```php
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function postorderRecursive(?TreeNode $root): array {
    $out = [];
    $walk = function (?TreeNode $node) use (&$walk, &$out): void {
        if ($node === null) return;
        $walk($node->left);
        $walk($node->right);
        $out[] = $node->val;
    };
    $walk($root);
    return $out;
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
function postorderStack(?TreeNode $root): array {
    $out = [];
    $stack = [];
    $cur = $root;
    $prev = null;
    while ($cur !== null || $stack) {
        while ($cur !== null) {
            $stack[] = $cur;
            $cur = $cur->left;
        }
        $top = end($stack);
        if ($top->right !== null && $top->right !== $prev) {
            $cur = $top->right; // cây con phải chưa đi: đi nó trước
        } else {
            $out[] = $top->val;
            $prev = array_pop($stack);
        }
    }
    return $out;
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
function postorderMorris(?TreeNode $root): array {
    $out = [];
    $cur = $root;
    while ($cur !== null) {
        if ($cur->right === null) {
            $out[] = $cur->val;
            $cur = $cur->left;
            continue;
        }
        $pred = $cur->right;
        while ($pred->left !== null && $pred->left !== $cur) $pred = $pred->left;
        if ($pred->left === null) {
            $out[] = $cur->val;
            $pred->left = $cur;
            $cur = $cur->right;
        } else {
            $pred->left = null;
            $cur = $cur->left;
        }
    }
    return array_reverse($out);
}
```

```rust
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
fn postorder_recursive(root: Tree) -> Vec<i32> {
    fn walk(node: &Tree, out: &mut Vec<i32>) {
        let Some(rc) = node else { return };
        let n = rc.borrow();
        walk(&n.left, out);
        walk(&n.right, out);
        out.push(n.val);
    }
    let mut out = Vec::new();
    walk(&root, &mut out);
    out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
fn postorder_stack(root: Tree) -> Vec<i32> {
    let (mut out, mut stack) = (Vec::new(), Vec::<Rc<RefCell<TreeNode>>>::new());
    let mut cur = root;
    let mut prev: Tree = None;
    while cur.is_some() || !stack.is_empty() {
        while let Some(node) = cur {
            cur = node.borrow().left.clone();
            stack.push(node);
        }
        let top = Rc::clone(stack.last().unwrap());
        let right = top.borrow().right.clone();
        match right {
            // cây con phải chưa đi: đi nó trước
            Some(r) if !prev.as_ref().is_some_and(|p| Rc::ptr_eq(p, &r)) => cur = Some(r),
            _ => {
                out.push(top.borrow().val);
                prev = stack.pop();
            }
        }
    }
    out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
fn postorder_morris(root: Tree) -> Vec<i32> {
    let mut out = Vec::new();
    let mut cur = root;
    while let Some(node) = cur {
        let right = node.borrow().right.clone();
        match right {
            None => {
                out.push(node.borrow().val);
                cur = node.borrow().left.clone();
            }
            Some(start) => {
                let mut pred = start;
                loop {
                    let next = pred.borrow().left.clone();
                    match next {
                        Some(n) if !Rc::ptr_eq(&n, &node) => pred = n,
                        _ => break,
                    }
                }
                if pred.borrow().left.is_none() {
                    out.push(node.borrow().val);
                    pred.borrow_mut().left = Some(Rc::clone(&node));
                    cur = node.borrow().right.clone();
                } else {
                    pred.borrow_mut().left = None;
                    cur = node.borrow().left.clone();
                }
            }
        }
    }
    out.reverse();
    out
}
```

```text
7/7 ca đúng
```

Cả bảy ngôn ngữ đều in `7/7 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Ghi nút ở lần đầu nó lên đỉnh**, như bản trung thứ tự. Ca `[2, 1, 3]` bắt lỗi này: ra `[1, 2, 3]` thay vì `[1, 3, 2]`.
- **So `prev` bằng giá trị thay vì bằng nút.** Với cây `[1, 2, 2]`, sau khi ghi con trái 2, phép so `prev.val === top.right.val` thấy 2 bằng 2, nên ghi 1 và bỏ qua cả cây con phải. Phải so danh tính nút (`===`, `is`, `==` trên con trỏ, `Rc::ptr_eq`).
- **Lấy nút ra trước khi kiểm cây con phải.** Mất nút cha: không còn gì để ghi sau khi xong cây con phải. Chỉ nhìn đỉnh (`peek`, `stack[-1]`, `end($stack)`) cho tới khi chắc chắn ghi.
- **Nghĩ đảo dãy nút, trái, phải là ra hậu thứ tự.** Đảo dãy đó ra phải, trái, nút. Phải đảo dãy **nút, phải, trái**.
- **Bẫy riêng từng ngôn ngữ:**
  - Java: `ArrayDeque.peek()` trả `null` khi rỗng chứ không ném lỗi; điều kiện vòng ngoài bảo đảm ngăn xếp không rỗng lúc `peek`.
  - PHP: `end($stack)` trả phần tử cuối và dời con trỏ nội bộ của mảng; vô hại ở đây vì không dùng `current`/`next`. Mảng rỗng thì `end` trả `false`, không phải `null`.
  - Go: `slices.Reverse(out)` (Go 1.21+) đảo tại chỗ; bản cũ hơn tự đổi chỗ hai đầu.
  - Rust: so `prev` bằng `Rc::ptr_eq`. `TreeNode` của LeetCode có `#[derive(PartialEq)]`, nên `==` trên `Rc<RefCell<TreeNode>>` so cả cây con theo giá trị chứ không so danh tính, và gặp lại đúng bẫy so giá trị ở trên.

## Câu hỏi tự kiểm tra

> [!question]- Ngay sau khi xong cây con phải của `top`, vì sao `prev` luôn bằng `top.right`?
> Trong hậu thứ tự, gốc của một cây con được ghi sau cùng trong cây con đó. Gốc cây con phải của `top` chính là `top.right`.

> [!question]- Bản "nút, phải, trái rồi đảo" có cho phép dừng sớm khi tìm thấy nút cần tìm không?
> Không. Nút đầu tiên của hậu thứ tự chỉ biết được khi đảo xong cả dãy. Bản một ngăn xếp với `prev` phát ra đúng thứ tự trong lúc đi, nên dừng sớm được.

> [!question]- Morris soi gương sửa con trỏ nào của cây, và trả lại lúc nào?
> Con trỏ `left` của nút trái nhất trong cây con phải. Nó được trỏ về nút hiện tại lúc tới lần đầu, và gán lại rỗng khi quay về theo sợi nối.

## Tham khảo

- [Binary Tree Postorder Traversal (LeetCode 145)](https://leetcode.com/problems/binary-tree-postorder-traversal/)
- Joseph M. Morris, "Traversing binary trees simply and cheaply", *Information Processing Letters* 9(5), 1979
