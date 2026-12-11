// Ga DP-08: DP trò chơi. Hai người chơi tối ưu, mình lưu HIỆU ĐIỂM (người đang đi trừ đối thủ)
// thay vì điểm của từng người, nên mỗi trạng thái chỉ cần một con số.
use std::collections::HashMap;

// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
fn stone_game_iii(values: &[i32]) -> String {
    let n = values.len();
    let mut diff = vec![0i32; n + 1]; // diff[n] = 0: hết đá, hòa
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 1..=3 {
            if i + k > n {
                break;
            }
            taken += values[i + k - 1];
            // mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
            best = best.max(taken - diff[i + k]);
        }
        diff[i] = best;
    }
    match diff[0] {
        d if d > 0 => "Alice".to_string(),
        d if d < 0 => "Bob".to_string(),
        _ => "Tie".to_string(),
    }
}

// 877. Stone Game: lấy một đống ở đầu hoặc ở cuối. Số đống chẵn, tổng lẻ.
// Bảng khoảng: d[l][r] = hiệu điểm tốt nhất của người đang đi trên đoạn l..r.
fn stone_game_diff(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut d = vec![vec![0i32; n]; n];
    for i in 0..n {
        d[i][i] = piles[i];
    }
    for len in 2..=n {
        for l in 0..=n - len {
            let r = l + len - 1;
            d[l][r] = (piles[l] - d[l + 1][r]).max(piles[r] - d[l][r - 1]);
        }
    }
    d[0][n - 1]
}

// Chiến lược chẵn lẻ: người đi trước luôn lấy được mọi đống chỉ số chẵn, hoặc mọi đống chỉ số lẻ.
// Tổng lẻ nên hai nhóm không bằng nhau, người đi trước chọn nhóm lớn hơn và luôn thắng.
fn stone_game(_piles: &[i32]) -> bool {
    true
}

// 1140. Stone Game II: trạng thái (i, M), được lấy X đống đầu với 1 ≤ X ≤ 2M, rồi M = max(M, X).
// best(i, M) = số đá nhiều nhất người đang đi lấy được từ phần còn lại = suffix[i] − phần đối thủ lấy.
fn stone_game_ii(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut suffix = vec![0i32; n + 1];
    for i in (0..n).rev() {
        suffix[i] = suffix[i + 1] + piles[i];
    }
    let mut memo = vec![vec![-1i32; n + 1]; n + 1];
    best_ii(0, 1, &suffix, &mut memo, n)
}

fn best_ii(i: usize, m: usize, suffix: &[i32], memo: &mut Vec<Vec<i32>>, n: usize) -> i32 {
    if i + 2 * m >= n {
        return suffix[i]; // lấy được hết phần còn lại
    }
    if memo[i][m] >= 0 {
        return memo[i][m];
    }
    let mut res = 0;
    for x in 1..=2 * m {
        res = res.max(suffix[i] - best_ii(i + x, m.max(x), suffix, memo, n));
    }
    memo[i][m] = res;
    res
}

// ---------- Đáp án mẫu: minimax đầy đủ, không nhớ gì, tính điểm của từng người ----------

fn brute_iii(values: &[i32], i: usize) -> (i32, i32) {
    if i == values.len() {
        return (0, 0);
    }
    let mut best: Option<(i32, i32)> = None;
    let mut taken = 0;
    for k in 1..=3 {
        if i + k > values.len() {
            break;
        }
        taken += values[i + k - 1];
        let (opp_me, opp_other) = brute_iii(values, i + k);
        let (me, other) = (taken + opp_other, opp_me);
        if best.map_or(true, |(bm, bo)| me - other > bm - bo) {
            best = Some((me, other));
        }
    }
    best.unwrap()
}

fn brute_i(piles: &[i32], l: usize, r: isize) -> i32 {
    if (l as isize) > r {
        return 0;
    }
    let r_u = r as usize;
    (piles[l] - brute_i(piles, l + 1, r)).max(piles[r_u] - brute_i(piles, l, r - 1))
}

fn brute_ii(piles: &[i32], i: usize, m: usize) -> (i32, i32) {
    if i == piles.len() {
        return (0, 0);
    }
    let mut best = (-1, 0);
    let mut taken = 0;
    for x in 1..=2 * m {
        if i + x > piles.len() {
            break;
        }
        taken += piles[i + x - 1];
        let (opp_me, opp_other) = brute_ii(piles, i + x, m.max(x));
        if taken + opp_other > best.0 {
            best = (taken + opp_other, opp_me);
        }
    }
    best
}

// ---------- Đếm số lời gọi: đệ quy trơn so với có nhớ ----------

fn plain_iii(values: &[i32], i: usize, calls: &mut u64) -> i32 {
    *calls += 1;
    if i == values.len() {
        return 0;
    }
    let mut best = i32::MIN;
    let mut taken = 0;
    for k in 1..=3 {
        if i + k > values.len() {
            break;
        }
        taken += values[i + k - 1];
        best = best.max(taken - plain_iii(values, i + k, calls));
    }
    best
}

fn memo_iii(values: &[i32], i: usize, memo: &mut HashMap<usize, i32>, calls: &mut u64) -> i32 {
    *calls += 1;
    if i == values.len() {
        return 0;
    }
    if let Some(&v) = memo.get(&i) {
        return v;
    }
    let mut best = i32::MIN;
    let mut taken = 0;
    for k in 1..=3 {
        if i + k > values.len() {
            break;
        }
        taken += values[i + k - 1];
        best = best.max(taken - memo_iii(values, i + k, memo, calls));
    }
    memo.insert(i, best);
    best
}

// ---------- Bộ sinh số giả ngẫu nhiên cố định (giống nhau ở mọi ngôn ngữ) ----------

struct Rng(i64);

impl Rng {
    fn next(&mut self, m: i64) -> i32 {
        self.0 = (self.0 * 48271) % 2147483647; // Park–Miller
        (self.0 % m) as i32
    }
}

fn main() {
    let mut ok = 0;
    let mut total = 0;
    let mut check = |cond: bool, label: &str| {
        total += 1;
        if cond {
            ok += 1;
        } else {
            println!("SAI: {}", label);
        }
    };

    // Ca viết tay
    check(stone_game_iii(&[4, -2, 7, 1]) == "Alice", "III [4,-2,7,1]");
    check(stone_game_iii(&[1, 2, 3, 7]) == "Bob", "III [1,2,3,7]");
    check(stone_game_iii(&[-1, -2, -3]) == "Tie", "III [-1,-2,-3]");
    check(stone_game_iii(&[-3]) == "Bob", "III [-3]");
    check(stone_game_iii(&[6, 1, 1, 1, -9, 8]) == "Alice", "III [6,1,1,1,-9,8]");
    check(stone_game(&[3, 9, 1, 2]) && stone_game_diff(&[3, 9, 1, 2]) > 0, "I [3,9,1,2]");
    check(stone_game_diff(&[8, 1, 1, 7]) == 1, "I diff [8,1,1,7]");
    check(stone_game_ii(&[5, 3, 4, 8, 2]) == 15, "II [5,3,4,8,2]");
    check(stone_game_ii(&[7]) == 7, "II [7]");
    check(stone_game_ii(&[1, 1, 100]) == 2, "II [1,1,100]");

    // Ca ngẫu nhiên: so với minimax đầy đủ
    let mut rng = Rng(12345);
    for round in 0..4 {
        let mut good = true;
        for _ in 0..200 {
            let n = 1 + rng.next(12) as usize;
            let v: Vec<i32> = (0..n).map(|_| rng.next(21) - 10).collect();
            let (a, b) = brute_iii(&v, 0);
            let want = if a > b { "Alice" } else if a < b { "Bob" } else { "Tie" };
            if stone_game_iii(&v) != want {
                good = false;
            }
        }
        check(good, &format!("III ngẫu nhiên lượt {}", round));
    }
    for round in 0..4 {
        let mut good = true;
        for _ in 0..200 {
            let n = 2 * (1 + rng.next(6) as usize);
            let p: Vec<i32> = (0..n).map(|_| 1 + rng.next(20)).collect();
            if stone_game_diff(&p) != brute_i(&p, 0, n as isize - 1) {
                good = false;
            }
            let sum: i32 = p.iter().sum();
            if sum % 2 == 1 && stone_game_diff(&p) <= 0 {
                good = false; // tổng lẻ thì người đi trước thắng
            }
        }
        check(good, &format!("I ngẫu nhiên lượt {}", round));
    }
    for round in 0..4 {
        let mut good = true;
        for _ in 0..200 {
            let n = 1 + rng.next(12) as usize;
            let p: Vec<i32> = (0..n).map(|_| 1 + rng.next(30)).collect();
            if stone_game_ii(&p) != brute_ii(&p, 0, 1).0 {
                good = false;
            }
        }
        check(good, &format!("II ngẫu nhiên lượt {}", round));
    }

    // Đếm lời gọi trên 24 đống
    let big: Vec<i32> = (0..24).map(|i| (i * 7) % 11 - 5).collect();
    let mut plain_calls = 0u64;
    let plain_ans = plain_iii(&big, 0, &mut plain_calls);
    let mut memo_calls = 0u64;
    let memo_ans = memo_iii(&big, 0, &mut HashMap::new(), &mut memo_calls);
    check(plain_ans == memo_ans, "đệ quy trơn và có nhớ cùng kết quả");
    println!(
        "24 đống, Stone Game III: đệ quy trơn {} lời gọi, có nhớ {} lời gọi",
        plain_calls, memo_calls
    );

    println!("{}/{} ca đúng", ok, total);
}
