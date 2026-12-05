use std::cell::RefCell;
use std::collections::HashSet;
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

// Đọc cây ra mảng theo tầng, bỏ các None ở cuối.
fn serialize(root: &Node) -> Vec<Option<i32>> {
    let mut out = Vec::new();
    let mut queue = vec![root.clone()];
    let mut head = 0;
    while head < queue.len() {
        let node = queue[head].clone();
        head += 1;
        match node {
            Some(n) => {
                let n = n.borrow();
                out.push(Some(n.val));
                queue.push(n.left.clone());
                queue.push(n.right.clone());
            }
            None => out.push(None),
        }
    }
    while out.last() == Some(&None) {
        out.pop();
    }
    out
}

// BEGIN SOLUTION
fn is_target_leaf(node: &Node, target: i32) -> bool {
    node.as_ref().is_some_and(|n| {
        let n = n.borrow();
        n.left.is_none() && n.right.is_none() && n.val == target
    })
}

// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
fn remove_by_passes(root: Node, target: i32) -> Node {
    fn one_pass(node: &Rc<RefCell<TreeNode>>, target: i32) -> usize {
        let mut n = node.borrow_mut();
        let mut removed = 0;
        if is_target_leaf(&n.left, target) {
            n.left = None;
            removed += 1;
        }
        if is_target_leaf(&n.right, target) {
            n.right = None;
            removed += 1;
        }
        for child in [&n.left, &n.right].into_iter().flatten() {
            removed += one_pass(child, target);
        }
        removed
    }
    let root_rc = root.clone()?;
    loop {
        if is_target_leaf(&root, target) {
            return None;
        }
        if one_pass(&root_rc, target) == 0 {
            return root;
        }
    }
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
fn remove_leaf_nodes(root: Node, target: i32) -> Node {
    let node = root?;
    {
        let mut n = node.borrow_mut();
        n.left = remove_leaf_nodes(n.left.take(), target);
        n.right = remove_leaf_nodes(n.right.take(), target);
    }
    let node = Some(node);
    if is_target_leaf(&node, target) { None } else { node }
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
fn remove_iterative(root: Node, target: i32) -> Node {
    let root_rc = root.clone()?;
    let mut order = Vec::new();
    let mut stack = vec![root_rc.clone()];
    while let Some(node) = stack.pop() {
        let n = node.borrow();
        stack.extend(n.left.clone());
        stack.extend(n.right.clone());
        drop(n);
        order.push(node); // cha luôn đứng trước con trong order
    }
    let mut gone: HashSet<*const RefCell<TreeNode>> = HashSet::new();
    let is_gone = |gone: &HashSet<_>, child: &Node| child.as_ref().is_some_and(|c| gone.contains(&Rc::as_ptr(c)));
    for node in order.iter().rev() {
        let mut n = node.borrow_mut();
        if is_gone(&gone, &n.left) {
            n.left = None;
        }
        if is_gone(&gone, &n.right) {
            n.right = None;
        }
        if n.left.is_none() && n.right.is_none() && n.val == target {
            gone.insert(Rc::as_ptr(node));
        }
    }
    if gone.contains(&Rc::as_ptr(&root_rc)) { None } else { root }
}
// END SOLUTION

// Chuỗi chỉ có con trái, mọi nút cùng giá trị.
fn left_chain(n: usize, val: i32) -> Node {
    (0..n).fold(None, |below, _| {
        let node = new_node(val);
        node.borrow_mut().left = below;
        Some(node)
    })
}

fn main() {
    let mut seed: i64 = 1325;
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

    let solvers: [fn(Node, i32) -> Node; 3] = [remove_by_passes, remove_leaf_nodes, remove_iterative];
    let n = None;
    let s = Some;
    let fixed: Vec<(Vec<Option<i32>>, i32, Vec<Option<i32>>)> = vec![
        (vec![s(1), s(2), s(3), s(2), n, s(2), s(4)], 2, vec![s(1), n, s(3), n, s(4)]),
        (vec![s(1), s(3), s(3), s(3), s(2)], 3, vec![s(1), s(3), n, n, s(2)]),
        (vec![s(1), s(2), n, s(2), n, s(2)], 2, vec![s(1)]),
        (vec![s(1), s(1), s(1)], 1, vec![]),
        (vec![s(1), s(2), s(3)], 1, vec![s(1), s(2), s(3)]),
    ];
    for (arr, target, want) in &fixed {
        let good = solvers.iter().all(|solve| serialize(&solve(build(arr), *target)) == *want);
        check(&format!("{arr:?}"), good);
    }

    // Nút được giữ lại vẫn là chính nút cũ, không phải bản sao.
    let keep = build(&[s(5), s(2), s(7)]).unwrap();
    let kept_right = keep.borrow().right.clone().unwrap();
    let out = remove_leaf_nodes(Some(keep.clone()), 2).unwrap();
    let same = Rc::ptr_eq(&out, &keep)
        && keep.borrow().left.is_none()
        && Rc::ptr_eq(keep.borrow().right.as_ref().unwrap(), &kept_right);
    check("giữ danh tính nút", same);

    let mut agree = true;
    for _ in 0..300 {
        let length = 1 + rand(14);
        let mut arr = vec![s(1 + rand(3))];
        for _ in 1..length {
            arr.push(if rand(4) == 0 { None } else { s(1 + rand(3)) });
        }
        let target = 1 + rand(3);
        let first = serialize(&solvers[0](build(&arr), target));
        if solvers[1..].iter().any(|solve| serialize(&solve(build(&arr), target)) != first) {
            agree = false;
        }
    }
    check("300 cây ngẫu nhiên", agree);

    // Chuỗi 3 000 nút (giới hạn của đề) toàn giá trị target: xóa sạch.
    check(
        "chuỗi 3 000 nút",
        remove_leaf_nodes(left_chain(3_000, 5), 5).is_none() && remove_iterative(left_chain(3_000, 5), 5).is_none(),
    );

    println!("{ok}/{total} ca đúng");
}
