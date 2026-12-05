use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;

type Node = Option<Rc<RefCell<TreeNode>>>;

struct TreeNode {
    val: i32,
    left: Node,
    right: Node,
}

fn new_node(val: i32) -> Rc<RefCell<TreeNode>> {
    Rc::new(RefCell::new(TreeNode { val, left: None, right: None }))
}

// Dựng cây từ mảng theo tầng kiểu LeetCode: None là chỗ trống.
fn build(arr: &[Option<i32>]) -> Node {
    let root = new_node(arr.first().copied().flatten()?);
    let mut queue = vec![root.clone()];
    let (mut i, mut head) = (1, 0);
    while head < queue.len() && i < arr.len() {
        let node = queue[head].clone();
        head += 1;
        if let Some(v) = arr[i] {
            let child = new_node(v);
            node.borrow_mut().left = Some(child.clone());
            queue.push(child);
        }
        i += 1;
        if let Some(Some(v)) = arr.get(i) {
            let child = new_node(*v);
            node.borrow_mut().right = Some(child.clone());
            queue.push(child);
        }
        i += 1;
    }
    Some(root)
}

// BEGIN SOLUTION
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
// END SOLUTION

// Chuỗi chỉ có con trái: 1, 2, 3, ... từ gốc xuống.
fn left_chain(n: i32) -> Node {
    (1..=n).rev().fold(None, |below, v| {
        let node = new_node(v);
        node.borrow_mut().left = below;
        Some(node)
    })
}

fn main() {
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| {
        seed = seed * 48271 % 2147483647;
        (seed % m) as i32
    };
    let (mut ok, mut total) = (0, 0);
    let mut check = |name: &str, cond: bool| {
        total += 1;
        if cond {
            ok += 1;
        } else {
            println!("SAI: {name}");
        }
    };

    let n = None;
    let fixed: Vec<(Vec<Option<i32>>, i32)> = vec![
        (vec![Some(3), Some(2), Some(3), n, Some(3), n, Some(1)], 7),
        (vec![Some(3), Some(4), Some(5), Some(1), Some(3), n, Some(1)], 9),
        (vec![Some(7)], 7),
        (vec![Some(4), Some(1), n, Some(2), n, Some(3)], 7),
        (vec![Some(2), Some(1), Some(3), n, Some(4)], 7),
    ];
    for (arr, want) in &fixed {
        let root = build(arr);
        let got = [rob_brute(&root), rob_memo(&root), rob(&root), rob_iterative(&root)];
        check(&format!("{arr:?}"), got.iter().all(|x| x == want));
    }

    let mut agree = true;
    for _ in 0..300 {
        let length = 1 + rand(14);
        let mut arr = vec![Some(rand(21))];
        for _ in 1..length {
            arr.push(if rand(4) == 0 { None } else { Some(rand(21)) });
        }
        let root = build(&arr);
        let a = rob_brute(&root);
        if a != rob_memo(&root) || a != rob(&root) || a != rob_iterative(&root) {
            agree = false;
        }
    }
    check("300 cây ngẫu nhiên", agree);

    // Chuỗi n nút (n chẵn): chọn n, n - 2, ..., 2, tổng = n(n + 2) / 4.
    let chain1k = left_chain(1_000);
    check(
        "chuỗi 1 000 nút",
        [rob_memo(&chain1k), rob(&chain1k), rob_iterative(&chain1k)].iter().all(|&x| x == 250_500),
    );
    // Chuỗi 10 000 nút: bản tự giữ ngăn xếp.
    check("chuỗi 10 000 nút", rob_iterative(&left_chain(10_000)) == 25_005_000);

    println!("{ok}/{total} ca đúng");
}
