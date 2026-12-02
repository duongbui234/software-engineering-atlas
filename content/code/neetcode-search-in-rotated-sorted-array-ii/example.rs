fn scan(a: &[i32], x: i32) -> bool {
    a.contains(&x)
}

fn search(a: &[i32], x: i32) -> bool {
    let (mut lo, mut hi) = (0, a.len());
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if a[mid] == x {
            return true;
        }
        if a[lo] == a[mid] && a[mid] == a[hi - 1] {
            lo += 1;
            hi -= 1;
        } else if a[lo] <= a[mid] {
            if a[lo] <= x && x < a[mid] {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        } else if a[mid] < x && x <= a[hi - 1] {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    false
}

fn main() {
    let cases: &[(&[i32], i32, bool)] = &[
        (&[5, 5, 6, 7, 0, 1, 5], 0, true),
        (&[5, 5, 6, 7, 0, 1, 5], 3, false),
        (&[3, 1, 3, 3, 3], 1, true),
        (&[3, 3, 3, 1, 3], 1, true),
        (&[6], 6, true),
        (&[6], 3, false),
        (&[1, 1, 1, 1, 1], 2, false),
        (&[0, 2, 2, 4, 7], 7, true),
    ];
    for &(a, x, expected) in cases {
        assert_eq!(scan(a, x), expected);
        assert_eq!(search(a, x), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
