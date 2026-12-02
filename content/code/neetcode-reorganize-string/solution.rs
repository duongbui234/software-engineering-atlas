use std::collections::BinaryHeap;

fn counts(s: &str) -> [usize; 26] {
    let mut left = [0; 26];
    for ch in s.bytes() {
        left[(ch - b'a') as usize] += 1;
    }
    left
}

fn brute(s: &str) -> String {
    fn visit(left: &mut [usize; 26], path: &mut Vec<u8>, len: usize) -> bool {
        if path.len() == len {
            return true;
        }
        for i in 0..left.len() {
            let ch = b'a' + i as u8;
            if left[i] == 0 || path.last() == Some(&ch) {
                continue;
            }
            left[i] -= 1;
            path.push(ch);
            if visit(left, path, len) {
                return true;
            }
            path.pop();
            left[i] += 1;
        }
        false
    }
    let mut path = Vec::with_capacity(s.len());
    if visit(&mut counts(s), &mut path, s.len()) {
        String::from_utf8(path).unwrap()
    } else {
        String::new()
    }
}

fn by_heap(s: &str) -> String {
    let mut queue = BinaryHeap::from_iter(
        counts(s)
            .into_iter()
            .enumerate()
            .filter(|&(_, n)| n > 0)
            .map(|(i, n)| (n, i)),
    );
    let mut out = String::with_capacity(s.len());
    let mut held = (0, 0);
    while let Some((n, i)) = queue.pop() {
        out.push((b'a' + i as u8) as char);
        if held.0 > 0 {
            queue.push(held);
        }
        held = (n - 1, i);
    }
    if held.0 == 0 {
        out
    } else {
        String::new()
    }
}

fn by_slots(s: &str) -> String {
    let left = counts(s);
    let (most, max) = left
        .into_iter()
        .enumerate()
        .max_by_key(|&(_, n)| n)
        .unwrap();
    if max > s.len().div_ceil(2) {
        return String::new();
    }
    let mut out = vec![0; s.len()];
    let mut slot = 0;
    for i in std::iter::once(most).chain((0..left.len()).filter(|&i| i != most)) {
        for _ in 0..left[i] {
            if slot >= out.len() {
                slot = 1;
            }
            out[slot] = b'a' + i as u8;
            slot += 2;
        }
    }
    String::from_utf8(out).unwrap()
}

fn main() {
    let cases = [
        ("g".to_string(), true),
        ("kkjkj".to_string(), true),
        ("vvvvx".to_string(), false),
        ("aabbcc".to_string(), true),
        ("bbbddd".to_string(), true),
        ("xxxxxyyyyyz".to_string(), true),
        ("z".repeat(251) + &"a".repeat(249), false),
        ("m".repeat(250) + &"n".repeat(250), true),
    ];
    for (s, possible) in &cases {
        let mut outputs = vec![by_heap(s), by_slots(s)];
        if s.len() <= 12 {
            outputs.push(brute(s));
        }
        for out in outputs {
            assert_eq!(!out.is_empty(), *possible);
            if *possible {
                assert_eq!(counts(&out), counts(s));
                assert!(out.as_bytes().windows(2).all(|w| w[0] != w[1]));
            }
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
