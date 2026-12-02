fn linear_sqrt(x: i32) -> i32 {
    let mut root = 0;
    while root + 1 <= x / (root + 1) {
        root += 1;
    }
    root
}

fn integer_sqrt(x: i32) -> i32 {
    let (mut lo, mut hi) = (0, x);
    while lo < hi {
        let gap = hi - lo;
        let mid = lo + gap / 2 + gap % 2;
        if mid <= x / mid {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    lo
}

fn main() {
    let cases = [
        (0, 0),
        (1, 1),
        (2, 1),
        (15, 3),
        (16, 4),
        (17, 4),
        (123456789, 11111),
        (2147395599, 46339),
        (2147395600, 46340),
        (2147483647, 46340),
    ];
    for (x, expected) in cases {
        assert_eq!(linear_sqrt(x), expected, "x={x}");
        assert_eq!(integer_sqrt(x), expected, "x={x}");
    }
    println!("{0}/{0} ca đúng", cases.len());
}
