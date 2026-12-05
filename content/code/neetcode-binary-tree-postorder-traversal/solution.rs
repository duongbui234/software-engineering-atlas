// LC 145 Binary Tree Postorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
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
            vec![4, 3, 7, 8, 5],
        ),
        (build(&vec![]), vec![]),
        (build(&vec![Some(1)]), vec![1]),
        (build(&vec![Some(2), Some(1), Some(3)]), vec![1, 3, 2]),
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
        (chain(100, false), (1..=100).rev().collect()),
    ];
    let total = cases.len();
    let mut ok = 0;
    for (root, want) in cases {
        let before = shape(&root);
        let got = [
            postorder_recursive(root.clone()),
            postorder_stack(root.clone()),
            postorder_morris(root.clone()),
        ];
        if got.iter().all(|g| *g == want) && shape(&root) == before {
            ok += 1;
        } else {
            println!("sai: {:?} {:?}", want, got);
        }
    }
    println!("{}/{} ca đúng", ok, total);
}
