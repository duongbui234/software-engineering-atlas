type Link = Option<Box<ListNode>>;

struct ListNode {
    val: i32,
    next: Link,
}

// BEGIN SOLUTION
fn reverse_with_array(mut head: Link, left: usize, right: usize) -> Link {
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(node);
    }
    nodes[left - 1..right].reverse();
    for mut node in nodes.into_iter().rev() {
        node.next = head;
        head = Some(node);
    }
    head
}

fn reverse_between(mut head: Link, left: usize, right: usize) -> Link {
    let mut before = &mut head;
    for _ in 1..left {
        before = &mut before.as_mut().unwrap().next;
    }
    let mut rest = before.take();
    let mut reversed = None;
    for _ in left..=right {
        let mut node = rest.take().unwrap();
        rest = node.next.take();
        node.next = reversed;
        reversed = Some(node);
    }
    *before = reversed;
    for _ in left..=right {
        before = &mut before.as_mut().unwrap().next;
    }
    *before = rest;
    head
}
// END SOLUTION

fn main() {
    let cases = [
        (vec![9, 2, 7, 5, 8], 2, 4, vec![9, 5, 7, 2, 8]),
        (vec![4, -2, 9, 6], 1, 3, vec![9, -2, 4, 6]),
        (vec![6, 3, 8, 2], 3, 4, vec![6, 3, 2, 8]),
        (vec![5, 5, -4], 1, 3, vec![-4, 5, 5]),
        (vec![-6], 1, 1, vec![-6]),
        (
            (-250..250).collect(),
            2,
            499,
            std::iter::once(-250)
                .chain((-249..=248).rev())
                .chain([249])
                .collect(),
        ),
    ];
    for (values, left, right, expected) in &cases {
        for solve in [
            reverse_with_array as fn(Link, usize, usize) -> Link,
            reverse_between,
        ] {
            let mut head = None;
            let mut addresses = Vec::new();
            for &val in values.iter().rev() {
                let node = Box::new(ListNode { val, next: head });
                addresses.push(std::ptr::from_ref(node.as_ref()));
                head = Some(node);
            }
            addresses.reverse();
            addresses[left - 1..*right].reverse();
            let result = solve(head, *left, *right);
            let mut node = result.as_deref();
            for (&value, address) in expected.iter().zip(addresses) {
                let current = node.unwrap();
                assert_eq!(current.val, value);
                assert_eq!(std::ptr::from_ref(current), address);
                node = current.next.as_deref();
            }
            assert!(node.is_none());
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
