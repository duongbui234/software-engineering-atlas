// LC 701 Insert into a Binary Search Tree: chèn đệ quy và chèn bằng vòng lặp.
// Chạy: rustc --edition 2021 -O solution.rs -o solution && ./solution
use std::cell::RefCell;
use std::collections::HashSet;
use std::rc::Rc;

// Kiểu nút như chữ ký Rust của LeetCode.
#[derive(Debug)]
pub struct TreeNode {
    pub val: i32,
    pub left: Option<Rc<RefCell<TreeNode>>>,
    pub right: Option<Rc<RefCell<TreeNode>>>,
}
impl TreeNode {
    pub fn new(val: i32) -> Self {
        TreeNode { val, left: None, right: None }
    }
}
type Tree = Option<Rc<RefCell<TreeNode>>>;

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

// ---------- kiểm tra ----------

fn new_node(val: i32) -> Tree {
    Some(Rc::new(RefCell::new(TreeNode::new(val))))
}

fn from_level(arr: &[Option<i32>]) -> Tree {
    let root = new_node(arr.first().copied().flatten()?);
    let mut queue = vec![Rc::clone(root.as_ref().unwrap())];
    let (mut i, mut q) = (1, 0);
    while q < queue.len() && i < arr.len() {
        let node = Rc::clone(&queue[q]);
        q += 1;
        if let Some(v) = arr[i] {
            let child = new_node(v);
            queue.push(Rc::clone(child.as_ref().unwrap()));
            node.borrow_mut().left = child;
        }
        i += 1;
        if let Some(&Some(v)) = arr.get(i) {
            let child = new_node(v);
            queue.push(Rc::clone(child.as_ref().unwrap()));
            node.borrow_mut().right = child;
        }
        i += 1;
    }
    root
}

fn inorder_nodes(root: &Tree) -> Vec<Rc<RefCell<TreeNode>>> {
    let (mut out, mut stack, mut node) = (vec![], vec![], root.clone());
    while node.is_some() || !stack.is_empty() {
        while let Some(n) = node {
            node = n.borrow().left.clone();
            stack.push(n);
        }
        let n = stack.pop().unwrap();
        node = n.borrow().right.clone();
        out.push(n);
    }
    out
}

fn values(root: &Tree) -> Vec<i32> {
    inorder_nodes(root).iter().map(|n| n.borrow().val).collect()
}

// BST hợp lệ: mọi nút nằm trong khoảng mở do tổ tiên đặt ra. Cận là i64 để chứa cả ±2^31.
fn is_bst(root: &Tree) -> bool {
    let mut stack = vec![(root.clone(), i64::MIN, i64::MAX)];
    while let Some((node, lo, hi)) = stack.pop() {
        let Some(n) = node else { continue };
        let n = n.borrow();
        let v = n.val as i64;
        if v <= lo || v >= hi {
            return false;
        }
        stack.push((n.left.clone(), lo, v));
        stack.push((n.right.clone(), v, hi));
    }
    true
}

fn ids(nodes: &[Rc<RefCell<TreeNode>>]) -> HashSet<*const RefCell<TreeNode>> {
    nodes.iter().map(Rc::as_ptr).collect()
}

// Bộ sinh số MINSTD, giống các bản ngôn ngữ khác.
struct Rng(u64);
impl Rng {
    fn next(&mut self, n: u64) -> u64 {
        self.0 = self.0 * 48271 % 2147483647;
        self.0 % n
    }
}

fn random_vals(rng: &mut Rng) -> Vec<i32> {
    let size = rng.next(40) as usize;
    let mut vals = vec![];
    while vals.len() < size {
        let v = rng.next(201) as i32 - 100;
        if !vals.contains(&v) {
            vals.push(v);
        }
    }
    vals
}

fn chain(n: i32) -> (Tree, Rc<RefCell<TreeNode>>) {
    let root = new_node(1);
    let mut tail = Rc::clone(root.as_ref().unwrap());
    for v in 2..=n {
        let next = new_node(v);
        let rc = Rc::clone(next.as_ref().unwrap());
        tail.borrow_mut().right = next;
        tail = rc;
    }
    (root, tail)
}

fn same_root(a: &Tree, b: &Tree) -> bool {
    match (a, b) {
        (Some(x), Some(y)) => Rc::ptr_eq(x, y),
        (None, None) => true,
        _ => false,
    }
}

type Insert = fn(Tree, i32) -> Tree;
const METHODS: [Insert; 2] = [insert_recursive, insert_into_bst];

// Sau khi chèn: cây vẫn là BST, trung thứ tự đúng dãy mong đợi, và mọi nút cũ vẫn còn.
fn check(root: &Tree, expected: &[i32], old: &[Rc<RefCell<TreeNode>>]) -> bool {
    let kept = ids(&inorder_nodes(root));
    is_bst(root) && values(root) == expected && old.iter().all(|n| kept.contains(&Rc::as_ptr(n)))
}

fn both_ways(arr: &[Option<i32>], val: i32) -> bool {
    let mut expected: Vec<i32> = arr.iter().flatten().copied().collect();
    expected.push(val);
    expected.sort();
    METHODS.iter().all(|insert| {
        let root = from_level(arr);
        let old = inorder_nodes(&root);
        let out = insert(root.clone(), val);
        check(&out, &expected, &old) && (root.is_none() || same_root(&root, &out))
    })
}

fn random_case() -> bool {
    let mut rng = Rng(12345);
    for _ in 0..300 {
        let vals = random_vals(&mut rng);
        let mut val = rng.next(201) as i32 - 100;
        while vals.contains(&val) {
            val = rng.next(201) as i32 - 100;
        }
        let mut expected = vals.clone();
        expected.push(val);
        expected.sort();
        for insert in METHODS {
            let mut root = None;
            for &v in &vals {
                root = insert_into_bst(root, v);
            }
            let old = inorder_nodes(&root);
            if !check(&insert(root, val), &expected, &old) {
                return false;
            }
        }
    }
    true
}

// Chuỗi lệch 10^4 nút (chèn theo thứ tự tăng): bản vòng lặp không tốn ngăn xếp gọi hàm.
fn chain_case() -> bool {
    let n = 10_000;
    let (root, tail) = chain(n);
    let out = insert_into_bst(root.clone(), n + 1);
    let added = tail.borrow().right.as_ref().map(|x| x.borrow().val);
    same_root(&root, &out) && added == Some(n + 1) && is_bst(&out)
}

fn main() {
    let results = [
        both_ways(&[Some(4), Some(2), Some(7), Some(1), Some(3)], 5),
        both_ways(&[], 5),
        both_ways(&[40, 20, 60, 10, 30, 50, 70].map(Some), 25),
        both_ways(&[Some(8), None, Some(12), None, Some(15)], -3),
        random_case(),
        chain_case(),
    ];
    let passed = results.iter().filter(|&&r| r).count();
    println!("{}/{} ca đúng", passed, results.len());
}
