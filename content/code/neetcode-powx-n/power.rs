fn power_linear(mut x: f64, n: i32) -> f64 {
    if n < 0 {
        x = 1.0 / x;
    }
    let mut answer = 1.0;
    for _ in 0..i64::from(n).abs() {
        answer *= x;
    }
    answer
}

fn power_binary(mut x: f64, n: i32) -> f64 {
    if n < 0 {
        x = 1.0 / x;
    }
    let mut e = i64::from(n).abs();
    let mut answer = 1.0;
    while e > 0 {
        if e % 2 == 1 {
            answer *= x;
        }
        if e > 1 {
            x *= x;
        }
        e /= 2;
    }
    answer
}

fn main() {
    let cases: [(f64, i32, f64); 9] = [
        (3.0, 5, 243.0),
        (2.0, -5, 0.03125),
        (-2.0, 3, -8.0),
        (0.5, -3, 8.0),
        (0.0, 7, 0.0),
        (4.0, 0, 1.0),
        (1.1, 3, 1.331),
        (-1.0, i32::MIN, 1.0),
        (-1.0, i32::MAX, -1.0),
    ];
    for (x, n, expected) in cases {
        let tolerance = 1e-12 * expected.abs();
        assert!(
            (power_binary(x, n) - expected).abs() <= tolerance,
            "{x}, {n}"
        );
        if i64::from(n).abs() <= 10_000 {
            assert!(
                (power_linear(x, n) - expected).abs() <= tolerance,
                "{x}, {n}"
            );
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
