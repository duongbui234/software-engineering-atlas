fn scan(target: i32, a: &[i32]) -> usize {
    let n = a.len();
    let mut best = n + 1;
    for left in 0..n {
        let mut sum = 0;
        for right in left..n {
            sum += a[right];
            if sum >= target {
                best = best.min(right - left + 1);
                break;
            }
        }
    }
    if best <= n {
        best
    } else {
        0
    }
}

fn prefix_search(target: i32, a: &[i32]) -> usize {
    let mut prefix = vec![0];
    for &x in a {
        prefix.push(prefix.last().unwrap() + x);
    }
    let n = a.len();
    let mut best = n + 1;
    for left in 0..n {
        let need = prefix[left] + target;
        let (mut lo, mut hi) = (left + 1, n + 1);
        while lo < hi {
            let mid = lo + (hi - lo) / 2;
            if prefix[mid] < need {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        if lo <= n {
            best = best.min(lo - left);
        }
    }
    if best <= n {
        best
    } else {
        0
    }
}

fn window(target: i32, a: &[i32]) -> usize {
    let (mut left, mut sum, mut best) = (0, 0, a.len() + 1);
    for (right, &x) in a.iter().enumerate() {
        sum += x;
        while sum >= target {
            best = best.min(right - left + 1);
            sum -= a[left];
            left += 1;
        }
    }
    if best <= a.len() {
        best
    } else {
        0
    }
}

fn main() {
    let cases: &[(i32, &[i32], usize)] = &[
        (7, &[2, 1, 5, 2, 3, 2], 2),
        (15, &[5, 5, 5], 3),
        (16, &[5, 5, 5], 0),
        (9, &[1, 9, 1], 1),
        (5, &[1, 1, 1, 1, 1, 1], 5),
        (6, &[1, 2, 3, 4, 5], 2),
        (1000000000, &[10000, 10000, 10000], 0),
        (3, &[1, 1, 1, 4], 1),
    ];
    let solvers: [fn(i32, &[i32]) -> usize; 3] = [scan, prefix_search, window];
    for &(target, a, expected) in cases {
        for solve in solvers {
            assert_eq!(solve(target, a), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
