// LC 94 Binary Tree Inorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
// Chạy: rustc --edition 2021 -O solution.rs -o solution && ./solution
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

// Kiểu nút giống chữ ký LeetCode cho Rust.
#[derive(Debug)]
pub struct TreeNode {
    pub val: i32,
    pub left: Option<Rc<RefCell<TreeNode>>>,
    pub right: Option<Rc<RefCell<TreeNode>>>,
}

type Tree = Option<Rc<RefCell<TreeNode>>>;

fn new_node(val: i32, left: Tree, right: Tree) -> Tree {
    Some(Rc::new(RefCell::new(TreeNode { val, left, right })))
}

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

// build dựng cây từ mảng theo tầng kiểu LeetCode (None là chỗ trống).
fn build(level: &[Option<i32>]) -> Tree {
    let root = new_node(level.first().copied().flatten()?, None, None);
    let mut queue = VecDeque::from([root.clone().unwrap()]);
    let mut i = 1;
    while i < level.len() {
        let node = queue.pop_front().unwrap();
        if let Some(v) = level[i] {
            let child = new_node(v, None, None);
            queue.push_back(child.clone().unwrap());
            node.borrow_mut().left = child;
        }
        i += 1;
        if let Some(&Some(v)) = level.get(i) {
            let child = new_node(v, None, None);
            queue.push_back(child.clone().unwrap());
            node.borrow_mut().right = child;
        }
        i += 1;
    }
    root
}

// chain dựng cây lệch n nút, giá trị 1..n từ gốc xuống.
fn chain(n: i32, left: bool) -> Tree {
    let mut root = None;
    for v in (1..=n).rev() {
        root = if left {
            new_node(v, root, None)
        } else {
            new_node(v, None, root)
        };
    }
    root
}

// shape ghi lại hình cây (có # cho chỗ trống) để kiểm Morris đã trả cây về như cũ.
fn shape(node: &Tree) -> String {
    match node {
        None => "#".to_string(),
        Some(rc) => {
            let n = rc.borrow();
            format!("{}({},{})", n.val, shape(&n.left), shape(&n.right))
        }
    }
}

fn main() {
    let cases: Vec<(Tree, Vec<i32>)> = vec![
        (
            build(&vec![Some(5), Some(3), Some(8), None, Some(4), Some(7)]),
            vec![3, 4, 5, 7, 8],
        ),
        (build(&vec![]), vec![]),
        (build(&vec![Some(1)]), vec![1]),
        (build(&vec![Some(2), Some(1), Some(3)]), vec![1, 2, 3]),
        (
            build(&vec![
                Some(0),
                Some(-100),
                Some(100),
                Some(-100),
                None,
                None,
                Some(0),
            ]),
            vec![-100, -100, 0, 100, 0],
        ),
        (chain(100, true), (1..=100).rev().collect()),
        (chain(100, false), (1..=100).collect()),
    ];
    let total = cases.len();
    let mut ok = 0;
    for (root, want) in cases {
        let before = shape(&root);
        let got = [
            inorder_recursive(root.clone()),
            inorder_stack(root.clone()),
            inorder_morris(root.clone()),
        ];
        if got.iter().all(|g| *g == want) && shape(&root) == before {
            ok += 1;
        } else {
            println!("sai: {:?} {:?}", want, got);
        }
    }
    println!("{}/{} ca đúng", ok, total);
}
