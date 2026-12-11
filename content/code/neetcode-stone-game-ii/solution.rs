// LeetCode 1140. Stone Game II: đệ quy trên trạng thái (i, M), nhớ kết quả, và bảng tính từ cuối.
// Chạy: rustc --edition 2021 -O solution.rs -o stone2 && ./stone2

// BEGIN SOLUTION
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
fn suffix_sums(piles: &[i32]) -> Vec<i32> {
    let mut suffix = vec![0; piles.len() + 1];
    for i in (0..piles.len()).rev() {
        suffix[i] = suffix[i + 1] + piles[i];
    }
    suffix
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
fn naive_best(suffix: &[i32], n: usize, i: usize, m: usize) -> i32 {
    if i + 2 * m >= n {
        return suffix[i]; // lấy hết phần còn lại được thì lấy hết
    }
    (1..=2 * m)
        .map(|x| suffix[i] - naive_best(suffix, n, i + x, m.max(x)))
        .max()
        .unwrap()
}

fn stones_naive(piles: &[i32]) -> i32 {
    naive_best(&suffix_sums(piles), piles.len(), 0, 1)
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// memo là Vec<Vec<i32>> truyền bằng &mut, 0 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
fn memo_best(suffix: &[i32], memo: &mut Vec<Vec<i32>>, n: usize, i: usize, m: usize) -> i32 {
    if i + 2 * m >= n {
        return suffix[i];
    }
    if memo[i][m] != 0 {
        return memo[i][m];
    }
    let mut res = 0;
    for x in 1..=2 * m {
        res = res.max(suffix[i] - memo_best(suffix, memo, n, i + x, m.max(x)));
    }
    memo[i][m] = res;
    res
}

fn stones_memo(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut memo = vec![vec![0; n + 1]; n];
    memo_best(&suffix_sums(piles), &mut memo, n, 0, 1)
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
fn stones_table(piles: &[i32]) -> i32 {
    let n = piles.len();
    let suffix = suffix_sums(piles);
    let mut dp = vec![vec![0; n + 1]; n + 1];
    for i in (0..n).rev() {
        for m in 1..=n {
            if i + 2 * m >= n {
                dp[i][m] = suffix[i];
                continue;
            }
            let mut res = 0;
            for x in 1..=2 * m {
                res = res.max(suffix[i] - dp[i + x][m.max(x)]);
            }
            dp[i][m] = res;
        }
    }
    dp[0][1]
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. Hiệu có thể âm hoặc 0, nên memo giữ Option<i32>.
fn diff_best(suffix: &[i32], memo: &mut Vec<Vec<Option<i32>>>, n: usize, i: usize, m: usize) -> i32 {
    if i >= n {
        return 0;
    }
    if let Some(v) = memo[i][m] {
        return v;
    }
    let mut res = i32::MIN;
    let mut x = 1;
    while x <= 2 * m && i + x <= n {
        res = res.max(suffix[i] - suffix[i + x] - diff_best(suffix, memo, n, i + x, m.max(x)));
        x += 1;
    }
    memo[i][m] = Some(res);
    res
}

fn stones_by_diff(piles: &[i32]) -> i32 {
    let n = piles.len();
    let suffix = suffix_sums(piles);
    let mut memo = vec![vec![None; n + 1]; n];
    (suffix[0] + diff_best(&suffix, &mut memo, n, 0, 1)) / 2
}
// END SOLUTION

struct Rng(i64);
impl Rng {
    fn next(&mut self, k: usize) -> usize {
        self.0 = self.0 * 48271 % 2147483647; // Park–Miller
        (self.0 % k as i64) as usize
    }
    fn piles(&mut self, n: usize, max_v: usize) -> Vec<i32> {
        (0..n).map(|_| 1 + self.next(max_v) as i32).collect()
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
    // Ca viết tay: số đá Alice lấy được, tính bằng tay.
    let hand: Vec<(Vec<i32>, i32)> = vec![
        (vec![1], 1),
        (vec![3, 1], 4), // M = 1 cho phép lấy tới 2 đống: lấy hết
        (vec![1, 2, 3], 3),
        (vec![10, 1, 1, 10], 20),
        (vec![4, 6, 2, 8, 5], 14),
    ];
    for (p, want) in &hand {
        let w = *want;
        check(stones_naive(p) == w && stones_memo(p) == w && stones_table(p) == w && stones_by_diff(p) == w);
    }
    let mut rng = Rng(1140);
    // Ca ngẫu nhiên nhỏ: bốn cách phải cùng kết quả.
    for _ in 0..10 {
        let mut good = true;
        for _ in 0..100 {
            let n = 1 + rng.next(12);
            let p = rng.piles(n, 50);
            let a = stones_naive(&p);
            if a != stones_memo(&p) || a != stones_table(&p) || a != stones_by_diff(&p) {
                good = false;
            }
        }
        check(good);
    }
    // Ca ngẫu nhiên lớn, tới 100 đống và 10^4 đá mỗi đống: ba cách có nhớ.
    for _ in 0..4 {
        let mut good = true;
        for _ in 0..10 {
            let n = 1 + rng.next(100);
            let p = rng.piles(n, 10000);
            let a = stones_memo(&p);
            if a != stones_table(&p) || a != stones_by_diff(&p) {
                good = false;
            }
        }
        check(good);
    }
    // Ba ca cuối: đệ quy thuần với đệ quy có nhớ trên 14, 16, 18 đống.
    for n in [14usize, 16, 18] {
        let p = rng.piles(n, 10000);
        check(stones_naive(&p) == stones_memo(&p));
    }
    println!("{}/{} ca đúng", ok, total);
}
