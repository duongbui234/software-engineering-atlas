// LC 450 Delete Node in a BST: dựng lại từ trung thứ tự, đệ quy chép giá trị nút kế tiếp,
// và vòng lặp nối lại chính nút kế tiếp (giữ danh tính nút).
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

fn insert(root: Tree, val: i32) -> Tree {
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

// Chạy cả ba cách trên bản sao riêng. Với cách 3 còn kiểm: các nút còn lại đúng là nút cũ trừ nút có key.
fn all_ways(make: &dyn Fn() -> Tree, key: i32) -> bool {
    let expected: Vec<i32> = values(&make()).into_iter().filter(|&v| v != key).collect();
    let same = |root: &Tree| is_bst(root) && values(root) == expected;
    if !same(&delete_by_rebuild(make(), key)) || !same(&delete_recursive(make(), key)) {
        return false;
    }
    let root = make();
    let before: Vec<_> = inorder_nodes(&root).into_iter().filter(|n| n.borrow().val != key).collect();
    let after = delete_node(root, key);
    let left = ids(&inorder_nodes(&after));
    same(&after) && before.iter().all(|n| left.contains(&Rc::as_ptr(n)))
}

fn random_case() -> bool {
    let mut rng = Rng(12345);
    for _ in 0..300 {
        let vals = random_vals(&mut rng);
        // 3/4 số lần xóa một khóa có thật, còn lại một khóa ngẫu nhiên (thường không có).
        let key = if !vals.is_empty() && rng.next(4) != 0 {
            vals[rng.next(vals.len() as u64) as usize]
        } else {
            rng.next(201) as i32 - 100
        };
        let make = || vals.iter().fold(None, |r, &v| insert(r, v));
        if !all_ways(&make, key) {
            return false;
        }
    }
    true
}

// Chuỗi lệch 10^4 nút: xóa nút giữa bằng vòng lặp, không tốn ngăn xếp gọi hàm.
fn chain_case() -> bool {
    let n = 10_000;
    let (root, _) = chain(n);
    let out = delete_node(root.clone(), 5_000);
    let vals = values(&out);
    same_root(&root, &out) && vals.len() == (n - 1) as usize && !vals.contains(&5_000) && is_bst(&out)
}

fn main() {
    let sample = [Some(5), Some(3), Some(6), Some(2), Some(4), None, Some(7)];
    let deep = [50, 30, 70, 20, 40, 60, 80, -1, -1, -1, -1, 55, 65].map(|v| (v >= 0).then_some(v));
    let results = [
        all_ways(&|| from_level(&sample), 3),
        all_ways(&|| from_level(&sample), 0),
        all_ways(&|| from_level(&[]), 0),
        all_ways(&|| from_level(&[Some(5)]), 5),
        all_ways(&|| from_level(&[Some(5), Some(3), Some(8), None, None, None, Some(9)]), 5), // nút kế tiếp là con phải
        all_ways(&|| from_level(&deep), 50), // nút kế tiếp nằm sâu
        all_ways(&|| from_level(&[50, 30, 70, 20, 40, 60, 80].map(Some)), 20), // xóa lá
        random_case(),
        chain_case(),
    ];
    let passed = results.iter().filter(|&&r| r).count();
    println!("{}/{} ca đúng", passed, results.len());
}
