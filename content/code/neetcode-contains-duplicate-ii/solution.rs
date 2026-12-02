use std::collections::{HashMap, HashSet};

fn scan(a: &[i32], k: usize) -> bool {
    for (i, &x) in a.iter().enumerate() {
        if a[i.saturating_sub(k)..i].contains(&x) {
            return true;
        }
    }
    false
}

fn last_index(a: &[i32], k: usize) -> bool {
    let mut last = HashMap::new();
    for (i, &x) in a.iter().enumerate() {
        if let Some(previous) = last.insert(x, i) {
            if i - previous <= k {
                return true;
            }
        }
    }
    false
}

fn window(a: &[i32], k: usize) -> bool {
    let mut seen = HashSet::new();
    for (i, &x) in a.iter().enumerate() {
        if i > k {
            seen.remove(&a[i - k - 1]);
        }
        if !seen.insert(x) {
            return true;
        }
    }
    false
}

fn main() {
    let cases: &[(&[i32], usize, bool)] = &[
        (&[7, -2, 7], 2, true),
        (&[7, -2, 7], 1, false),
        (&[9, 9], 0, false),
        (&[0, 4, 0, 0], 1, true),
        (&[-1000000000, 1000000000, -1000000000], 4, true),
        (&[5], 25, false),
        (&[6, 1, 4, 6], 3, true),
        (&[6, 1, 4, 6], 2, false),
    ];
    let solvers: [fn(&[i32], usize) -> bool; 3] = [scan, last_index, window];
    for &(a, k, expected) in cases {
        for solve in solvers {
            assert_eq!(solve(a, k), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
