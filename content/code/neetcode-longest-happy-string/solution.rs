use std::collections::BinaryHeap;

fn blocked(out: &[u8], id: usize) -> bool {
    let ch = b'a' + id as u8;
    out.ends_with(&[ch, ch])
}

fn brute_length(mut left: [usize; 3]) -> usize {
    fn visit(left: &mut [usize; 3], path: &mut Vec<u8>) -> usize {
        let mut best = path.len();
        for i in 0..left.len() {
            if left[i] == 0 || blocked(path, i) {
                continue;
            }
            left[i] -= 1;
            path.push(b'a' + i as u8);
            best = best.max(visit(left, path));
            path.pop();
            left[i] += 1;
        }
        best
    }
    visit(&mut left, &mut Vec::new())
}

fn by_scan(mut left: [usize; 3]) -> String {
    let mut out = Vec::new();
    loop {
        let best = (0..left.len())
            .filter(|&i| left[i] > 0 && !blocked(&out, i))
            .max_by_key(|&i| left[i]);
        let Some(i) = best else { break };
        out.push(b'a' + i as u8);
        left[i] -= 1;
    }
    String::from_utf8(out).unwrap()
}

fn by_heap(inventory: [usize; 3]) -> String {
    let mut queue = BinaryHeap::from_iter(
        inventory
            .into_iter()
            .enumerate()
            .filter(|&(_, n)| n > 0)
            .map(|(i, n)| (n, i)),
    );
    let mut out = Vec::new();
    while let Some(first) = queue.pop() {
        let (n, i) = if blocked(&out, first.1) {
            let Some(second) = queue.pop() else { break };
            queue.push(first);
            second
        } else {
            first
        };
        out.push(b'a' + i as u8);
        if n > 1 {
            queue.push((n - 1, i));
        }
    }
    String::from_utf8(out).unwrap()
}

fn main() {
    let cases = [
        ([0, 0, 4], 2),
        ([5, 0, 1], 5),
        ([2, 2, 2], 6),
        ([8, 1, 2], 11),
        ([12, 2, 1], 11),
        ([1, 3, 5], 9),
        ([100, 0, 0], 2),
        ([100, 100, 100], 300),
    ];
    for (inventory, expected) in cases {
        if inventory.iter().sum::<usize>() <= 15 {
            assert_eq!(brute_length(inventory), expected);
        }
        for out in [by_scan(inventory), by_heap(inventory)] {
            assert_eq!(out.len(), expected);
            assert!(out
                .as_bytes()
                .windows(3)
                .all(|w| w[0] != w[1] || w[1] != w[2]));
            for (i, n) in inventory.into_iter().enumerate() {
                assert!(out.bytes().filter(|&ch| ch == b'a' + i as u8).count() <= n);
            }
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
