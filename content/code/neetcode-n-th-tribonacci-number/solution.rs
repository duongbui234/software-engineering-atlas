// LeetCode 1137: N-th Tribonacci Number.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/trib && /tmp/trib
use std::collections::HashMap;

// BEGIN SOLUTION
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
fn brute_force(n: i32) -> i32 {
    match n {
        0 => 0,
        1 | 2 => 1,
        _ => brute_force(n - 1) + brute_force(n - 2) + brute_force(n - 3),
    }
}

// Cách 2: memoization, mỗi n chỉ tính một lần.
fn memoized(n: i32, memo: &mut HashMap<i32, i32>) -> i32 {
    if n == 0 {
        return 0;
    }
    if n <= 2 {
        return 1;
    }
    if let Some(&v) = memo.get(&n) {
        return v;
    }
    let v = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo);
    memo.insert(n, v);
    v
}

// Cách 3: điền bảng từ dưới lên.
fn tabulated(n: i32) -> i32 {
    let n = n as usize;
    let mut t = vec![0, 1, 1];
    for i in 3..=n {
        t.push(t[i - 1] + t[i - 2] + t[i - 3]);
    }
    t[n]
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
fn tribonacci(n: i32) -> i32 {
    if n == 0 {
        return 0;
    }
    let (mut a, mut b, mut c) = (0, 1, 1); // T(i-3), T(i-2), T(i-1) trước lượt i
    for _ in 3..=n {
        (a, b, c) = (b, c, a + b + c); // vế phải tính xong mới gán
    }
    c
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let cases = [(0, 0), (1, 1), (2, 1), (4, 4), (25, 1389537), (37, 2082876103)];
    let mut ok = 0;
    for &(n, expected) in &cases {
        let mut good = memoized(n, &mut HashMap::new()) == expected
            && tabulated(n) == expected
            && tribonacci(n) == expected;
        if n <= 25 && brute_force(n) != expected {
            good = false;
        }
        if good {
            ok += 1;
        } else {
            println!("sai ở n={}", n);
        }
    }
    // Ca 7: mọi cách khớp nhau trên toàn bộ miền 0..37 (vét cạn tới 25).
    let agree = (0..=37).all(|n| {
        let r = tribonacci(n);
        memoized(n, &mut HashMap::new()) == r && tabulated(n) == r && (n > 25 || brute_force(n) == r)
    });
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
