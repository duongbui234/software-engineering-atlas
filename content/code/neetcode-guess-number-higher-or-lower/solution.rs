fn linear_guess(n: i32, mut guess: impl FnMut(i32) -> i32) -> i32 {
    for i in 1..=n {
        if guess(i) == 0 {
            return i;
        }
    }
    panic!("No match");
}

fn guess_number(n: i32, mut guess: impl FnMut(i32) -> i32) -> i32 {
    let (mut lo, mut hi) = (1, n);
    while lo <= hi {
        let mid = lo + (hi - lo) / 2;
        let response = guess(mid);
        if response == 0 {
            return mid;
        }
        if response > 0 {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    panic!("No match");
}

fn main() {
    let cases = [
        (1, 1),
        (2, 2),
        (9, 1),
        (9, 9),
        (11, 6),
        (1000, 1000),
        (2147483647, 2147483646),
        (2147483647, 2147483647),
    ];
    for (n, pick) in cases {
        let mut calls = 0;
        let judge = |mid| {
            assert!((1..=n).contains(&mid));
            calls += 1;
            pick.cmp(&mid) as i32
        };
        assert_eq!(guess_number(n, judge), pick);
        assert!(calls <= 31);
        if n <= 1000 {
            calls = 0;
            assert_eq!(
                linear_guess(n, |mid| {
                    calls += 1;
                    pick.cmp(&mid) as i32
                }),
                pick
            );
            assert_eq!(calls, pick);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
