// LeetCode 877. Stone Game: ba cách tính hiệu điểm, cộng lập luận chẵn lẻ.
// Chạy: rustc --edition 2021 -O solution.rs -o stone && ./stone

// BEGIN SOLUTION
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..=r].
// l, r là i64 để đoạn rỗng (r = l - 1) không làm usize tràn xuống dưới 0.
fn diff_naive(piles: &[i32], l: i64, r: i64) -> i32 {
    if l > r {
        return 0;
    }
    let take_left = piles[l as usize] - diff_naive(piles, l + 1, r);
    let take_right = piles[r as usize] - diff_naive(piles, l, r - 1);
    take_left.max(take_right)
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
fn diff_table(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut dp = vec![vec![0i32; n]; n];
    for i in 0..n {
        dp[i][i] = piles[i];
    }
    for len in 2..=n {
        for l in 0..=n - len {
            let r = l + len - 1;
            dp[l][r] = (piles[l] - dp[l + 1][r]).max(piles[r] - dp[l][r - 1]);
        }
    }
    dp[0][n - 1]
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
// dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
// O(n²) thời gian, O(n) bộ nhớ.
fn diff_row(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut dp = piles.to_vec();
    for len in 2..=n {
        for l in 0..=n - len {
            let r = l + len - 1;
            dp[l] = (piles[l] - dp[l + 1]).max(piles[r] - dp[l]);
        }
    }
    dp[0]
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
fn stone_game(_piles: &[i32]) -> bool {
    true
}
// END SOLUTION

struct Rng(i64);
impl Rng {
    fn next(&mut self, k: usize) -> usize {
        self.0 = self.0 * 48271 % 2147483647; // Park–Miller
        (self.0 % k as i64) as usize
    }
    fn piles(&mut self, n: usize, max_v: usize) -> Vec<i32> {
        let mut p: Vec<i32> = (0..n).map(|_| 1 + self.next(max_v) as i32).collect();
        if p.iter().sum::<i32>() % 2 == 0 {
            let i = self.next(n);
            p[i] += 1; // ép tổng lẻ
        }
        p
    }
}

fn main() {
    let (mut ok, mut total) = (0, 0);
    let mut check = |cond: bool| {
        total += 1;
        if cond {
            ok += 1;
        }
    };
    // Ca viết tay: hiệu điểm mong đợi tính bằng tay.
    let hand: Vec<(Vec<i32>, i32)> = vec![
        (vec![1, 2], 1),
        (vec![3, 7, 2, 4], 6),
        (vec![2, 9, 4, 3], 6),
        (vec![3, 3], 0),     // tổng chẵn, ngoài đề: hai bên hòa, nên đề phải ép tổng lẻ
        (vec![1, 5, 1], -3), // số đống lẻ, ngoài đề: người đi trước thua, lập luận chẵn lẻ không áp dụng
    ];
    for (p, want) in &hand {
        let r = p.len() as i64 - 1;
        check(diff_naive(p, 0, r) == *want && diff_table(p) == *want && diff_row(p) == *want);
    }
    let mut rng = Rng(877);
    // Ca ngẫu nhiên nhỏ: so ba cách với nhau, và kiểm hiệu điểm > 0 khi đúng điều kiện đề.
    for _ in 0..10 {
        let mut good = true;
        for _ in 0..100 {
            let n = 2 * (1 + rng.next(7));
            let p = rng.piles(n, 20);
            let d = diff_naive(&p, 0, n as i64 - 1);
            if d != diff_table(&p) || d != diff_row(&p) || (d > 0) != stone_game(&p) {
                good = false;
            }
        }
        check(good);
    }
    // Ca ngẫu nhiên lớn, tới 500 đống: chỉ so hai bản DP.
    for _ in 0..4 {
        let mut good = true;
        for _ in 0..20 {
            let n = 2 * (1 + rng.next(250));
            let p = rng.piles(n, 500);
            let d = diff_table(&p);
            if d != diff_row(&p) || d <= 0 {
                good = false;
            }
        }
        check(good);
    }
    // Ba ca cuối: minimax thuần với DP một hàng trên 10, 12, 14 đống.
    for n in [10usize, 12, 14] {
        let p = rng.piles(n, 500);
        check(diff_naive(&p, 0, n as i64 - 1) == diff_row(&p));
    }
    println!("{}/{} ca đúng", ok, total);
}
