fn scan(a: &[i32], x: i32) -> usize {
    a.iter().position(|&value| value >= x).unwrap_or(a.len())
}

fn lower_bound(a: &[i32], x: i32) -> usize {
    let (mut lo, mut hi) = (0, a.len());
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if a[mid] < x {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    lo
}

fn main() {
    let cases: &[(&[i32], i32, usize)] = &[
        (&[-8, -2, 4, 11], 4, 2),
        (&[-8, -2, 4, 11], 0, 2),
        (&[-8, -2, 4, 11], -10, 0),
        (&[-8, -2, 4, 11], 20, 4),
        (&[3], 2, 0),
        (&[3], 4, 1),
    ];
    for &(a, x, expected) in cases {
        assert_eq!(scan(a, x), expected);
        assert_eq!(lower_bound(a, x), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
