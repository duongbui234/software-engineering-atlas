// LeetCode 343: Integer Break.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/ib && /tmp/ib

// BEGIN SOLUTION
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
fn brute_force(n: i32) -> i32 {
    (1..n)
        .map(|j| j * (n - j).max(brute_force(n - j)))
        .max()
        .unwrap_or(0)
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
fn integer_break_dp(n: i32) -> i32 {
    let n = n as usize;
    let mut dp = vec![0i32; n + 1];
    for i in 2..=n {
        for j in 1..i {
            dp[i] = dp[i].max(j as i32 * ((i - j) as i32).max(dp[i - j]));
        }
    }
    dp[n]
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
fn integer_break(n: i32) -> i32 {
    if n <= 3 {
        return n - 1; // bắt buộc cắt ít nhất một lần
    }
    let (q, r) = ((n / 3) as u32, n % 3);
    match r {
        0 => 3i32.pow(q),
        1 => 3i32.pow(q - 1) * 4, // đổi 3 + 1 thành 2 + 2
        _ => 3i32.pow(q) * 2,
    }
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let cases = [(2, 1), (3, 2), (4, 4), (8, 18), (10, 36), (58, 1549681956)];
    let mut ok = 0;
    for &(n, expected) in &cases {
        let mut good = integer_break_dp(n) == expected && integer_break(n) == expected;
        if n <= 20 && brute_force(n) != expected {
            good = false;
        }
        if good {
            ok += 1;
        } else {
            println!("sai ở n={}", n);
        }
    }
    // Ca 7: DP và công thức khớp nhau trên cả miền 2..58, vét cạn khớp tới 20.
    let agree = (2..=58).all(|n| {
        let r = integer_break_dp(n);
        integer_break(n) == r && (n > 20 || brute_force(n) == r)
    });
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
