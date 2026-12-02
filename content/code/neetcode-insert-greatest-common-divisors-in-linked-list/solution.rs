type Link = Option<Box<ListNode>>;

struct ListNode {
    val: i32,
    next: Link,
}

// BEGIN SOLUTION
fn gcd_by_trial(a: i32, b: i32) -> i32 {
    let mut divisor = a.min(b);
    while a % divisor != 0 || b % divisor != 0 {
        divisor -= 1;
    }
    divisor
}

fn gcd_euclid(mut a: i32, mut b: i32) -> i32 {
    while b != 0 {
        (a, b) = (b, a % b);
    }
    a
}

fn insert_gcds(mut head: Link, gcd: fn(i32, i32) -> i32) -> Link {
    let mut cursor = &mut head;
    while let Some(current) = cursor {
        let Some(right) = current.next.take() else {
            break;
        };
        let inserted = current.next.insert(Box::new(ListNode {
            val: gcd(current.val, right.val),
            next: Some(right),
        }));
        cursor = &mut inserted.next;
    }
    head
}
// END SOLUTION

fn main() {
    let large: Vec<_> = [610, 987].into_iter().cycle().take(5000).collect();
    let large_expected = [610, 1, 987, 1].into_iter().cycle().take(9999).collect();
    let cases = [
        (vec![20, 12, 9], vec![20, 4, 12, 3, 9]),
        (vec![15, 35, 11], vec![15, 5, 35, 1, 11]),
        (vec![8, 8, 8], vec![8, 8, 8, 8, 8]),
        (vec![1, 1000], vec![1, 1, 1000]),
        (vec![23], vec![23]),
        (large, large_expected),
    ];
    for (values, expected) in &cases {
        for gcd in [gcd_by_trial as fn(i32, i32) -> i32, gcd_euclid] {
            let mut head = None;
            let mut addresses = Vec::new();
            for &val in values.iter().rev() {
                let node = Box::new(ListNode { val, next: head });
                addresses.push(std::ptr::from_ref(node.as_ref()));
                head = Some(node);
            }
            let result = insert_gcds(head, gcd);
            let mut node = result.as_deref();
            for (i, &value) in expected.iter().enumerate() {
                let current = node.unwrap();
                assert_eq!(current.val, value);
                if i % 2 == 0 {
                    assert_eq!(
                        std::ptr::from_ref(current),
                        addresses[values.len() - 1 - i / 2]
                    );
                }
                node = current.next.as_deref();
            }
            assert!(node.is_none());
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
