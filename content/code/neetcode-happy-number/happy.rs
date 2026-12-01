use std::collections::HashSet;

fn digit_square_sum(mut n: i32) -> i32 {
    let mut sum = 0;
    while n > 0 {
        let digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    sum
}

fn happy_set(mut n: i32) -> bool {
    let mut seen = HashSet::new();
    while n != 1 && seen.insert(n) {
        n = digit_square_sum(n);
    }
    n == 1
}

fn happy_floyd(n: i32) -> bool {
    let mut slow = digit_square_sum(n);
    let mut fast = digit_square_sum(slow);
    while slow != fast {
        slow = digit_square_sum(slow);
        fast = digit_square_sum(digit_square_sum(fast));
    }
    slow == 1
}

fn main() {
    let cases = [
        (1, true),
        (7, true),
        (23, true),
        (4, false),
        (11, false),
        (i32::MAX, false),
    ];
    for (n, want) in cases {
        assert_eq!(happy_set(n), want, "{n}");
        assert_eq!(happy_floyd(n), want, "{n}");
    }
    for n in 1..=10000 {
        assert_eq!(happy_set(n), happy_floyd(n), "{n}");
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
