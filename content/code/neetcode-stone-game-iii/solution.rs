// LeetCode 1406: Stone Game III.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/stone_game_iii && /tmp/stone_game_iii

// BEGIN SOLUTION
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.
// Tổng tuyệt đối tối đa 5·10⁴ · 1000 = 5·10⁷, vừa trong i32.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
fn diff_brute(v: &[i32], i: usize) -> i32 {
    if i >= v.len() {
        return 0;
    }
    let mut best = i32::MIN; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
    let mut taken = 0;
    for k in 0..3.min(v.len() - i) {
        taken += v[i + k];
        best = best.max(taken - diff_brute(v, i + k + 1));
    }
    best
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
fn diff_memo(v: &[i32]) -> i32 {
    fn go(v: &[i32], i: usize, memo: &mut Vec<Option<i32>>) -> i32 {
        if i >= v.len() {
            return 0;
        }
        if let Some(d) = memo[i] {
            return d;
        }
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(v.len() - i) {
            taken += v[i + k];
            best = best.max(taken - go(v, i + k + 1, memo));
        }
        memo[i] = Some(best);
        best
    }
    let mut memo = vec![None; v.len()];
    go(v, 0, &mut memo)
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
fn diff_table(v: &[i32]) -> i32 {
    let n = v.len();
    let mut dp = vec![0i32; n + 1]; // dp[n] = 0: hết đá, hiệu điểm 0
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(n - i) {
            taken += v[i + k];
            best = best.max(taken - dp[i + k + 1]);
        }
        dp[i] = best;
    }
    dp[0]
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
fn diff_rolling(v: &[i32]) -> i32 {
    let n = v.len();
    let mut dp = [0i32; 4];
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(n - i) {
            taken += v[i + k];
            best = best.max(taken - dp[(i + k + 1) % 4]);
        }
        dp[i % 4] = best;
    }
    dp[0]
}

pub fn stone_game_iii(stone_value: Vec<i32>) -> String {
    let d = diff_rolling(&stone_value);
    if d > 0 {
        "Alice".to_string()
    } else if d < 0 {
        "Bob".to_string()
    } else {
        "Tie".to_string()
    }
}
// END SOLUTION

// Đáp án mẫu viết theo kiểu khác hẳn: theo dõi điểm thật của Alice.
// Alice chọn để điểm mình lớn nhất, Bob chọn để điểm Alice nhỏ nhất (tổng điểm cố định).
fn alice_score(v: &[i32], i: usize, alice_turn: bool) -> i32 {
    if i >= v.len() {
        return 0;
    }
    let mut best = if alice_turn { i32::MIN } else { i32::MAX };
    let mut taken = 0;
    for k in 0..3.min(v.len() - i) {
        taken += v[i + k];
        let rest = alice_score(v, i + k + 1, !alice_turn);
        best = if alice_turn { best.max(taken + rest) } else { best.min(rest) };
    }
    best
}

fn reference_diff(v: &[i32]) -> i32 {
    let a = alice_score(v, 0, true);
    a - (v.iter().sum::<i32>() - a)
}

// Hai bản sai để thấy bẫy.
fn diff_zero_init(v: &[i32]) -> i32 {
    let n = v.len();
    let mut dp = vec![0i32; n + 1];
    for i in (0..n).rev() {
        let mut best = 0; // SAI: bỏ qua trường hợp mọi lựa chọn đều âm
        let mut taken = 0;
        for k in 0..3.min(n - i) {
            taken += v[i + k];
            best = best.max(taken - dp[i + k + 1]);
        }
        dp[i] = best;
    }
    dp[0]
}

fn diff_greedy(v: &[i32]) -> i32 {
    // SAI: mỗi lượt lấy phần đầu (1 tới 3 viên) có tổng lớn nhất, không nhìn trước.
    let (mut i, mut turn, mut diff) = (0usize, 1i32, 0i32);
    while i < v.len() {
        let (mut best_k, mut best_sum, mut s) = (0usize, i32::MIN, 0i32);
        for k in 0..3.min(v.len() - i) {
            s += v[i + k];
            if s > best_sum {
                best_sum = s;
                best_k = k + 1;
            }
        }
        diff += turn * best_sum;
        turn = -turn;
        i += best_k;
    }
    diff
}

fn label(d: i32) -> &'static str {
    if d > 0 {
        "Alice"
    } else if d < 0 {
        "Bob"
    } else {
        "Tie"
    }
}

struct Lcg(i64);
impl Lcg {
    fn next(&mut self) -> f64 {
        self.0 = (self.0 * 1103515245 + 12345) % 2147483648;
        self.0 as f64 / 2147483648.0
    }
    fn stones(&mut self, n: usize, lo: i32, hi: i32) -> Vec<i32> {
        (0..n).map(|_| lo + (self.next() * (hi - lo + 1) as f64).floor() as i32).collect()
    }
}

fn main() {
    let mut rng = Lcg(1406);
    let mut results: Vec<(String, bool)> = Vec::new();
    let hand: Vec<(Vec<i32>, &str)> = vec![
        (vec![5], "Alice"),
        (vec![-2], "Bob"),
        (vec![0], "Tie"),
        (vec![1, 1, 1, 9], "Bob"),
        (vec![2, -10, 5], "Alice"),
        (vec![-1, -2, -3], "Tie"),
    ];
    for (v, want) in &hand {
        let ds = [diff_brute(v, 0), diff_memo(v), diff_table(v), diff_rolling(v), reference_diff(v)];
        let pass = ds.iter().all(|&d| d == ds[0]) && stone_game_iii(v.clone()) == *want;
        results.push((format!("{:?}", v), pass));
    }
    for r in 0..12 {
        let mut pass = true;
        for _ in 0..300 {
            let n = 1 + (rng.next() * 12.0).floor() as usize;
            let v = rng.stones(n, -5, 5);
            let want = reference_diff(&v);
            if diff_brute(&v, 0) != want || diff_memo(&v) != want || diff_table(&v) != want || diff_rolling(&v) != want {
                pass = false;
            }
            if stone_game_iii(v.clone()) != label(want) {
                pass = false;
            }
        }
        results.push((format!("ngẫu nhiên {}", r), pass));
    }
    let big = rng.stones(50000, -1000, 1000);
    results.push(("n = 50000".to_string(), diff_table(&big) == diff_rolling(&big)));

    println!("khởi tạo best = 0 với [-2]: {} (đúng là {})", label(diff_zero_init(&[-2])), label(diff_table(&[-2])));
    let greedy_case = [-3, 4, -2, -3];
    println!(
        "tham lam với {:?}: {} (đúng là {})",
        greedy_case,
        label(diff_greedy(&greedy_case)),
        label(diff_table(&greedy_case))
    );
    if diff_memo(&big) == diff_table(&big) {
        println!("n=50000: đệ quy có nhớ chạy xong");
    }

    let mut ok = 0;
    for (name, pass) in &results {
        if *pass {
            ok += 1;
        } else {
            println!("SAI: {}", name);
        }
    }
    println!("{}/{} ca đúng", ok, results.len());
}
