fn rank(a: &[i32], k: usize, x: i32) -> Vec<i32> {
    let mut ordered = a.to_vec();
    ordered.sort_unstable_by_key(|&v| (v.abs_diff(x), v));
    ordered.truncate(k);
    ordered.sort_unstable();
    ordered
}

fn trim(a: &[i32], k: usize, x: i32) -> Vec<i32> {
    let (mut lo, mut hi) = (0, a.len() - 1);
    while hi - lo + 1 > k {
        if x - a[lo] <= a[hi] - x {
            hi -= 1;
        } else {
            lo += 1;
        }
    }
    a[lo..=hi].to_vec()
}

fn window_search(a: &[i32], k: usize, x: i32) -> Vec<i32> {
    let (mut lo, mut hi) = (0, a.len() - k);
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if x - a[mid] > a[mid + k] - x {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    a[lo..lo + k].to_vec()
}

fn main() {
    let cases: &[(&[i32], usize, i32, &[i32])] = &[
        (&[-3, -1, 1, 3, 5], 2, 0, &[-1, 1]),
        (&[1, 2, 4, 5, 6, 7], 3, 5, &[4, 5, 6]),
        (&[2, 3, 3, 3, 8], 3, 4, &[3, 3, 3]),
        (&[1, 1, 7, 11], 1, 9, &[7]),
        (&[-8, -3, -3, 2], 2, -10, &[-8, -3]),
        (&[-8, -3, -3, 2], 2, 20, &[-3, 2]),
        (&[2, 2, 4], 3, 0, &[2, 2, 4]),
    ];
    for &(a, k, x, expected) in cases {
        assert_eq!(rank(a, k, x), expected);
        assert_eq!(trim(a, k, x), expected);
        assert_eq!(window_search(a, k, x), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
