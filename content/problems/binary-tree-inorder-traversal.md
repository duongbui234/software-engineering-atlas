---
title: "Binary Tree Inorder Traversal"
description: "Liệt kê các nút theo thứ tự trái, nút, phải bằng ba cách: đệ quy, ngăn xếp tự quản lý và Morris không cần bộ nhớ phụ."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: beginner
draft: false
lc: 94
sources:
  - https://leetcode.com/problems/binary-tree-inorder-traversal/
---

> [!tldr] Đọc nhanh
> - [[concepts/in-order-traversal|Trung thứ tự]] ghi một nút **sau** cả cây con trái và **trước** cây con phải.
> - Đệ quy viết ba dòng, nhưng mỗi tầng cây là một khung trên call stack. Một chuỗi lệch 10⁶ nút làm Node ném `RangeError`.
> - Bản [[concepts/stack|ngăn xếp]] tự quản lý làm đúng việc của call stack: đi trái hết mức, lấy nút trên cùng ra ghi, rồi sang phải. Bộ nhớ O(h).
> - [[concepts/morris-traversal|Morris]] bỏ cả ngăn xếp: tạm nối nút cuối của cây con trái về nút hiện tại, đi qua rồi gỡ ra. Bộ nhớ phụ O(1), cây trở lại như cũ.

> [!info] Bối cảnh
> Bài LeetCode 94 thuộc [[posts/2026-11-25-neetcode-tree-recursion|ga LINK-03: Đệ quy trên cây]] trên **tuyến NeetCode: Cấu trúc liên kết**. Ga đó dùng đệ quy để hỏi hai cây con rồi ghép kết quả. Bài này hỏi một chuyện cơ bản hơn: thăm các nút theo đúng một thứ tự, và làm sao bỏ đệ quy khi cây quá sâu. Bạn không cần biết trước gì về cây; mọi thuật ngữ có trong Từ điển nhanh.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Cây nhị phân, gốc, lá, cây con**: xem [[concepts/binary-tree|Binary Tree]] và [[posts/2026-11-25-neetcode-tree-recursion|ga 3]].
> - **Chiều cao h**: số nút trên đường dài nhất từ gốc xuống lá. Cây cân bằng có h ≈ log₂ n, chuỗi lệch có h = n.
> - **Call stack**: chồng lời gọi hàm đang chờ. Mỗi tầng đệ quy thêm một khung.
> - **Ngăn xếp**: vào sau ra trước. Xem [[concepts/stack|Stack]].
> - **Nút liền trước** (predecessor) của một nút: nút đứng ngay trước nó trong trung thứ tự. Nếu nút có cây con trái, đó là nút **phải nhất** của cây con trái.
> - **Sợi nối** (thread): một con trỏ `right` đang rỗng được tạm trỏ ngược lên một nút tổ tiên, để sau này quay về được.

## Hình dung trước: thăm hang có nhiều ngã rẽ

Mỗi hang có tối đa hai ngách, trái và phải. Người đi thăm phải ghi tên mọi hang vào sổ, theo luật: đi hết ngách trái trước, quay về ghi tên hang này, rồi mới vào ngách phải.

| Đời thường | Khái niệm |
|---|---|
| Hang, ngách trái, ngách phải | nút, `left`, `right` |
| Ghi tên hang khi quay về từ ngách trái | thăm nút theo trung thứ tự |
| Người dẫn đường nhớ giúp các hang đang đi dở | call stack của đệ quy |
| Tự cầm một chồng thẻ "hang đang dở" | ngăn xếp tự quản lý |
| Buộc sợi dây từ hang cuối của ngách trái về hang đang đứng | sợi nối Morris |
| Quay lại theo dây thì tháo dây ra | gỡ sợi nối, trả cây về như cũ |

Cây ví dụ `[5, 3, 8, null, 4, 7]`, mỗi nút kèm lượt được ghi:

```mermaid
flowchart TB
  A["5<br/>lượt 3"]
  B["3<br/>lượt 1"]
  C["8<br/>lượt 5"]
  D["4<br/>lượt 2"]
  E["7<br/>lượt 4"]
  A -- trái --> B
  A -- phải --> C
  B -- phải --> D
  C -- trái --> E
```

Kết quả là `[3, 4, 5, 7, 8]`. Cây này là cây tìm kiếm, nên trung thứ tự ra dãy tăng dần. Trên cây bất kỳ thì thứ tự này không có nghĩa gì đặc biệt.

## Vấn đề: ghi các nút theo thứ tự trái, nút, phải

Cho gốc của một cây nhị phân có từ 0 đến 100 nút, giá trị mỗi nút trong [−100, 100]. Trả về danh sách giá trị theo trung thứ tự. Cây rỗng cho danh sách rỗng. Đề gốc gợi ý viết bản không đệ quy. [Xem đề trên LeetCode](https://leetcode.com/problems/binary-tree-inorder-traversal/).

Với 100 nút, cách nào cũng nhanh. Câu hỏi thật là: khi cây sâu hàng triệu tầng, bản nào còn chạy, và tốn bao nhiêu bộ nhớ.

## Cơ chế

### Đệ quy: O(n) thời gian, O(h) call stack

`walk(node)` gọi `walk(node.left)`, ghi `node.val`, rồi gọi `walk(node.right)`. Mỗi nút được gọi đúng một lần, cộng một lần cho mỗi chỗ trống, nên thời gian O(n). Lúc sâu nhất, call stack giữ h khung cùng lúc.

### Ngăn xếp tự quản lý: O(n) thời gian, O(h) bộ nhớ

Call stack của đệ quy nhớ những nút "đã đi trái, chưa ghi". Bản lặp giữ đúng các nút đó trong một mảng:

| Bước | Việc làm |
|---|---|
| đi trái | đẩy `cur` vào ngăn xếp, `cur = cur.left`, lặp tới khi `cur` rỗng |
| ghi | lấy nút trên cùng ra, ghi giá trị của nó |
| sang phải | `cur = node.right`, quay lại bước đi trái |

Vòng ngoài dừng khi cả `cur` rỗng và ngăn xếp rỗng. Mỗi nút được đẩy và lấy ra đúng một lần. Ngăn xếp không bao giờ giữ hai nút trên hai nhánh khác nhau của cùng một tổ tiên, nên kích thước tối đa là h. Bộ nhớ này nằm trên heap, nên chuỗi 10⁶ nút vẫn chạy.

### Morris: O(n) thời gian, O(1) bộ nhớ phụ

Ngăn xếp tồn tại để quay về nút cha sau khi xong cây con trái. Nút cuối cùng được ghi trong cây con trái là **nút liền trước** của nút hiện tại: nút phải nhất của cây con trái, và con trỏ `right` của nó luôn rỗng. Morris (1979) mượn chính con trỏ đó làm đường về:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  S["cur có con trái?"]
  N["không: ghi cur<br/>sang phải"]
  P["có: tìm pred<br/>phải nhất bên trái"]
  Q["pred.right rỗng?"]
  T["rỗng: nối về cur<br/>sang trái"]
  U["trỏ về cur: gỡ nối<br/>ghi cur, sang phải"]
  S --> N
  S --> P --> Q
  Q --> T
  Q --> U
```

Lần đầu tới một nút có con trái, Morris bắc sợi nối rồi đi xuống trái. Khi đi hết cây con trái, bước `cur = cur.right` ở `pred` men theo sợi nối về lại nút đó. Lần thứ hai đó, việc tìm `pred` gặp lại sợi nối, biết cây con trái đã xong, nên gỡ nối, ghi nút và sang phải.

Trên cây ví dụ: tới 5, `pred` là 4, nối `4.right = 5` rồi xuống 3. Nút 3 không có con trái nên được ghi, sang 4, ghi 4. `4.right` lúc này là sợi nối, nên `cur` về 5. Lần này tìm `pred` gặp sợi nối, gỡ nó, ghi 5, sang 8. Ở 8, `pred` là 7: nối, xuống 7, ghi 7, theo nối về 8, gỡ, ghi 8.

Việc tìm `pred` đi lại các cạnh phải của cây con trái. Mỗi cạnh như vậy chỉ bị đi qua một số lần cố định: khi bắc nối, khi gỡ nối, và một lần khi duyệt thật. Tổng vẫn là O(n). Cái giá là cây **bị sửa trong lúc chạy**. Một luồng khác đọc cây cùng lúc sẽ thấy vòng; thoát giữa chừng (bằng `return` hoặc ngoại lệ) để lại sợi nối trong cây.

### Đo trên cây lớn

File [bench.ts](../code/neetcode-binary-tree-inorder-traversal/bench.ts) dựng hai cây 10⁶ nút: một cây ngẫu nhiên có hạt giống cố định (cao 47) và một chuỗi lệch trái (cao 10⁶). Mỗi cách chạy nóng một lần rồi lấy trung vị 5 lần:

```text
ngẫu nhiên: 10⁶ nút, cao 47
  đệ quy: 102.5 ms (trung vị 5 lần)
  ngăn xếp: 92.6 ms (trung vị 5 lần)
  Morris: 89.5 ms (trung vị 5 lần)
chuỗi lệch: 10⁶ nút, cao 1000000
  đệ quy: RangeError
  ngăn xếp: 34.5 ms (trung vị 5 lần)
  Morris: 25.1 ms (trung vị 5 lần)
```

Trên cây thấp, ba cách gần như ngang nhau. Trên chuỗi lệch, đệ quy vượt giới hạn call stack của Node, còn hai bản lặp chạy xong. Morris không nhanh hơn nhiều; điểm mạnh của nó là bộ nhớ, không phải tốc độ. Các con số đo trên một máy và một lần chạy cụ thể, nên chỉ nên đọc chúng như tương quan.

| Cách | Thời gian | Bộ nhớ phụ | Sửa cây? |
|---|---|---|---|
| Đệ quy | O(n) | O(h) call stack | không |
| Ngăn xếp tự quản lý | O(n) | O(h) trên heap | không |
| Morris | O(n) | O(1) | tạm thời, gỡ hết khi xong |

## Ví dụ chạy được

[TypeScript](../code/neetcode-binary-tree-inorder-traversal/solution.ts) · [Python](../code/neetcode-binary-tree-inorder-traversal/solution.py) · [Go](../code/neetcode-binary-tree-inorder-traversal/solution.go) · [Java](../code/neetcode-binary-tree-inorder-traversal/solution.java) · [JavaScript](../code/neetcode-binary-tree-inorder-traversal/solution.js) · [PHP](../code/neetcode-binary-tree-inorder-traversal/solution.php) · [Rust](../code/neetcode-binary-tree-inorder-traversal/solution.rs)

Mỗi file chạy cả ba cách trên bảy ca: cây ví dụ, cây rỗng, một nút, cây ba nút, cây có giá trị âm và trùng nhau, chuỗi lệch trái và chuỗi lệch phải 100 nút. Một ca chỉ đúng khi cả ba cách cho đúng dãy mong đợi **và** hình cây (ghi cả chỗ trống) sau khi chạy y hệt trước khi chạy, tức Morris đã gỡ hết sợi nối.

```ts
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function inorderRecursive(root: TreeNode | null): number[] {
  const out: number[] = []
  const walk = (node: TreeNode | null): void => {
    if (!node) return
    walk(node.left)
    out.push(node.val)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
function inorderStack(root: TreeNode | null): number[] {
  const out: number[] = []
  const stack: TreeNode[] = []
  let cur = root
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const node = stack.pop()!
    out.push(node.val)
    cur = node.right
  }
  return out
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
function inorderMorris(root: TreeNode | null): number[] {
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
      pred.right = cur // lần đầu tới: bắc cầu về rồi đi trái
      cur = cur.left
    } else {
      pred.right = null // lần hai: gỡ cầu, thăm nút, sang phải
      out.push(cur.val)
      cur = cur.right
    }
  }
  return out
}
```

```python
# Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
def inorder_recursive(root):
    out = []

    def walk(node):
        if node is None:
            return
        walk(node.left)
        out.append(node.val)
        walk(node.right)

    walk(root)
    return out


# Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
def inorder_stack(root):
    out, stack, cur = [], [], root
    while cur is not None or stack:
        while cur is not None:
            stack.append(cur)
            cur = cur.left
        node = stack.pop()
        out.append(node.val)
        cur = node.right
    return out


# Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
def inorder_morris(root):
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
            pred.right = cur  # lần đầu tới: bắc cầu về rồi đi trái
            cur = cur.left
        else:
            pred.right = None  # lần hai: gỡ cầu, thăm nút, sang phải
            out.append(cur.val)
            cur = cur.right
    return out
```

```go
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
func inorderRecursive(root *TreeNode) []int {
	out := []int{}
	var walk func(*TreeNode)
	walk = func(node *TreeNode) {
		if node == nil {
			return
		}
		walk(node.Left)
		out = append(out, node.Val)
		walk(node.Right)
	}
	walk(root)
	return out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
func inorderStack(root *TreeNode) []int {
	out := []int{}
	stack := []*TreeNode{}
	cur := root
	for cur != nil || len(stack) > 0 {
		for cur != nil {
			stack = append(stack, cur)
			cur = cur.Left
		}
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		out = append(out, node.Val)
		cur = node.Right
	}
	return out
}

// Cách 3: Morris. Mượn con trỏ Right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
func inorderMorris(root *TreeNode) []int {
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
			pred.Right = cur // lần đầu tới: bắc cầu về rồi đi trái
			cur = cur.Left
		} else {
			pred.Right = nil // lần hai: gỡ cầu, thăm nút, sang phải
			out = append(out, cur.Val)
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
static List<Integer> inorderRecursive(TreeNode root) {
    var out = new ArrayList<Integer>();
    walk(root, out);
    return out;
}

static void walk(TreeNode node, List<Integer> out) {
    if (node == null) return;
    walk(node.left, out);
    out.add(node.val);
    walk(node.right, out);
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
static List<Integer> inorderStack(TreeNode root) {
    var out = new ArrayList<Integer>();
    var stack = new ArrayDeque<TreeNode>();
    var cur = root;
    while (cur != null || !stack.isEmpty()) {
        while (cur != null) {
            stack.push(cur);
            cur = cur.left;
        }
        var node = stack.pop();
        out.add(node.val);
        cur = node.right;
    }
    return out;
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
static List<Integer> inorderMorris(TreeNode root) {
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
            pred.right = cur; // lần đầu tới: bắc cầu về rồi đi trái
            cur = cur.left;
        } else {
            pred.right = null; // lần hai: gỡ cầu, thăm nút, sang phải
            out.add(cur.val);
            cur = cur.right;
        }
    }
    return out;
}
```

```javascript
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function inorderRecursive(root) {
  const out = []
  const walk = (node) => {
    if (!node) return
    walk(node.left)
    out.push(node.val)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
function inorderStack(root) {
  const out = []
  const stack = []
  let cur = root
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const node = stack.pop()
    out.push(node.val)
    cur = node.right
  }
  return out
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
function inorderMorris(root) {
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
      pred.right = cur // lần đầu tới: bắc cầu về rồi đi trái
      cur = cur.left
    } else {
      pred.right = null // lần hai: gỡ cầu, thăm nút, sang phải
      out.push(cur.val)
      cur = cur.right
    }
  }
  return out
}
```

```php
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function inorderRecursive(?TreeNode $root): array {
    $out = [];
    $walk = function (?TreeNode $node) use (&$walk, &$out): void {
        if ($node === null) return;
        $walk($node->left);
        $out[] = $node->val;
        $walk($node->right);
    };
    $walk($root);
    return $out;
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
function inorderStack(?TreeNode $root): array {
    $out = [];
    $stack = [];
    $cur = $root;
    while ($cur !== null || $stack) {
        while ($cur !== null) {
            $stack[] = $cur;
            $cur = $cur->left;
        }
        $node = array_pop($stack);
        $out[] = $node->val;
        $cur = $node->right;
    }
    return $out;
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
function inorderMorris(?TreeNode $root): array {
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
            $pred->right = $cur; // lần đầu tới: bắc cầu về rồi đi trái
            $cur = $cur->left;
        } else {
            $pred->right = null; // lần hai: gỡ cầu, thăm nút, sang phải
            $out[] = $cur->val;
            $cur = $cur->right;
        }
    }
    return $out;
}
```

```rust
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
fn inorder_recursive(root: Tree) -> Vec<i32> {
    fn walk(node: &Tree, out: &mut Vec<i32>) {
        let Some(rc) = node else { return };
        let n = rc.borrow();
        walk(&n.left, out);
        out.push(n.val);
        walk(&n.right, out);
    }
    let mut out = Vec::new();
    walk(&root, &mut out);
    out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
fn inorder_stack(root: Tree) -> Vec<i32> {
    let (mut out, mut stack) = (Vec::new(), Vec::new());
    let mut cur = root;
    while cur.is_some() || !stack.is_empty() {
        while let Some(node) = cur {
            cur = node.borrow().left.clone();
            stack.push(node);
        }
        let node = stack.pop().unwrap();
        out.push(node.borrow().val);
        cur = node.borrow().right.clone();
    }
    out
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
fn inorder_morris(root: Tree) -> Vec<i32> {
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
                    // lần đầu tới: bắc cầu về rồi đi trái
                    pred.borrow_mut().right = Some(Rc::clone(&node));
                    cur = node.borrow().left.clone();
                } else {
                    pred.borrow_mut().right = None;
                    out.push(node.borrow().val); // lần hai: gỡ cầu, thăm nút, sang phải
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

- **"Trung thứ tự luôn ra dãy tăng dần."** Chỉ đúng trên cây tìm kiếm. Ca `[0, -100, 100, -100, null, null, 0]` cho `[-100, -100, 0, 100, 0]`.
- **Ghi nút khi đẩy vào ngăn xếp.** Như vậy là tiền thứ tự. Trung thứ tự ghi nút khi **lấy ra**.
- **Điều kiện vòng ngoài thiếu một vế.** `while (stack.length > 0)` dừng ngay từ đầu vì ngăn xếp còn rỗng, và dừng sớm khi vừa lấy gốc ra mà cây con phải chưa đi. Phải là `cur || stack.length > 0`.
- **Morris quên gỡ nối, hoặc thoát giữa chừng.** Cây còn sợi nối thì lần duyệt sau lặp mãi. Morris phải chạy tới hết rồi mới trả kết quả.
- **Morris tìm `pred` mà quên điều kiện `pred.right !== cur`.** Vòng tìm sẽ đi theo sợi nối vừa bắc và quay vòng không dừng.
- **Bẫy riêng từng ngôn ngữ:**
  - Python: giới hạn đệ quy mặc định 1 000, nên bản đệ quy hỏng trên chuỗi khoảng 1 000 nút (xem [[concepts/recursion-depth-limit|Recursion Depth Limit]]). Bản lặp không bị.
  - Java: `ArrayDeque` dùng làm ngăn xếp bằng `push`/`pop`, nhưng không nhận `null`. Đẩy `cur` chỉ khi khác `null`.
  - Go: hàm lồng đệ quy phải khai báo `var walk func(*TreeNode)` trước khi gán, vì `walk := func…` không tự gọi được chính nó.
  - PHP: closure đệ quy cần `use (&$walk, &$out)`; thiếu dấu `&` thì `$walk` bên trong là `null` và `$out` là bản sao.
  - Rust: với `Rc<RefCell<TreeNode>>`, sợi nối Morris là một vòng `Rc` tạm thời. Gỡ hết nối thì không rò bộ nhớ. Lấy `borrow()` trong một câu lệnh rồi bỏ ngay, để lần `borrow_mut()` sau không bị panic.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao ngăn xếp của bản lặp không bao giờ giữ quá h nút?
> Mọi nút trong ngăn xếp nằm trên cùng một đường từ gốc đi xuống: đó là những nút đã đi trái nhưng chưa ghi. Một đường như vậy có tối đa h nút.

> [!question]- Trong Morris, làm sao biết mình tới một nút lần thứ nhất hay lần thứ hai?
> Tìm `pred`. Nếu `pred.right` rỗng, đây là lần đầu: bắc nối và đi trái. Nếu `pred.right` đang trỏ về chính nút này, cây con trái đã xong: gỡ nối, ghi nút, sang phải.

> [!question]- Khi nào không nên dùng Morris dù nó tiết kiệm bộ nhớ?
> Khi cây được đọc đồng thời bởi luồng khác, khi cây chỉ được đọc (bất biến, bộ nhớ chỉ đọc), hoặc khi cần dừng giữa chừng. Lúc đó ngăn xếp O(h) an toàn hơn.

## Tham khảo

- [Binary Tree Inorder Traversal (LeetCode 94)](https://leetcode.com/problems/binary-tree-inorder-traversal/)
- Joseph M. Morris, "Traversing binary trees simply and cheaply", *Information Processing Letters* 9(5), 1979: duyệt trung thứ tự không cần ngăn xếp
- [[problems/validate-binary-search-tree|Validate Binary Search Tree]]: dùng Morris để kiểm cây tìm kiếm, và bẫy thoát giữa chừng
