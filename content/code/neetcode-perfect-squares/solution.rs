// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
fn num_squares_dp(n: i32) -> i32 {
    let n = n as usize;
    let mut best = vec![i32::MAX; n + 1];
    best[0] = 0;
    for i in 1..=n {
        let mut k = 1;
        while k * k <= i {
            best[i] = best[i].min(best[i - k * k] + 1);
            k += 1;
        }
    }
    best[n]
}

// Cách 2: BFS trên phần còn thiếu. Tầng thứ d là các số còn lại sau d số chính phương.
fn num_squares_bfs(n: i32) -> i32 {
    let n = n as usize;
    let mut seen = vec![false; n + 1];
    seen[n] = true;
    let mut level = vec![n];
    let mut depth = 0;
    loop {
        depth += 1;
        let mut next = Vec::new();
        for &rest in &level {
            let mut k = 1;
            while k * k <= rest {
                let left = rest - k * k;
                if left == 0 {
                    return depth;
                }
                if !seen[left] {
                    seen[left] = true;
                    next.push(left);
                }
                k += 1;
            }
        }
        level = next;
    }
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
fn is_square(x: i32) -> bool {
    let r = (x as f64).sqrt() as i32;
    r * r == x
}

fn num_squares_math(n: i32) -> i32 {
    if is_square(n) {
        return 1;
    }
    let mut m = n;
    while m % 4 == 0 {
        m /= 4;
    }
    if m % 8 == 7 {
        return 4;
    }
    let mut k = 1;
    while k * k <= n {
        if is_square(n - k * k) {
            return 2;
        }
        k += 1;
    }
    3
}

fn main() {
    let cases = [(1, 1), (2, 2), (3, 3), (4, 1), (7, 4), (12, 3), (13, 2),
        (43, 3), (9999, 4), (10000, 1), (9975, 4), (7168, 4)];
    let mut ok = 0;
    for &(n, expected) in &cases {
        if num_squares_dp(n) == expected && num_squares_bfs(n) == expected && num_squares_math(n) == expected {
            ok += 1;
        } else {
            println!("sai: {}", n);
        }
    }
    // Ca cuối: cách toán khớp với một bảng DP dùng chung cho mọi n từ 1 đến 10 000.
    let mut table = vec![i32::MAX; 10001];
    table[0] = 0;
    for i in 1..=10000usize {
        let mut k = 1;
        while k * k <= i {
            table[i] = table[i].min(table[i - k * k] + 1);
            k += 1;
        }
    }
    if (1..=10000).all(|n| num_squares_math(n) == table[n as usize]) {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
