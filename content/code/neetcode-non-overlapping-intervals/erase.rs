// Non-overlapping Intervals (LeetCode 435): vét cạn mọi tập con, DP chuỗi dài nhất, tham lam theo đầu phải
// Quy ước: khoảng đóng [đầu, cuối], hai khoảng chỉ chạm nhau ([1,2] và [2,3]) KHÔNG tính là chồng
// Chạy: rustc --edition 2021 -O erase.rs && ./erase
use std::time::Instant;

// Chồng nhau khi mỗi khoảng bắt đầu trước khi khoảng kia kết thúc (dấu <, nên chạm nhau không tính)
fn overlap(a: &[i32], b: &[i32]) -> bool {
    a[0] < b[1] && b[0] < a[1]
}

// Vét cạn: thử mọi tập con, giữ tập lớn nhất không có cặp nào chồng nhau
fn erase_brute(iv: &[Vec<i32>]) -> i32 {
    let n = iv.len();
    let mut best = 0;
    for mask in 0..1u32 << n {
        let pick: Vec<&Vec<i32>> = (0..n).filter(|&i| mask >> i & 1 == 1).map(|i| &iv[i]).collect();
        let mut fine = true;
        for i in 0..pick.len() {
            for j in i + 1..pick.len() {
                if overlap(pick[i], pick[j]) {
                    fine = false;
                }
            }
        }
        if fine {
            best = best.max(pick.len());
        }
    }
    (n - best) as i32
}

// DP: sắp theo đầu trái, keep[i] = chuỗi dài nhất kết thúc ở khoảng i (giống LIS), O(n²)
fn erase_dp(iv: &[Vec<i32>], steps: &mut u64) -> i32 {
    let mut a = iv.to_vec();
    a.sort(); // Vec<i32> so theo thứ tự từ điển: đầu trái rồi đầu phải
    let n = a.len();
    let mut keep = vec![1usize; n];
    let mut best = 0;
    for i in 0..n {
        for j in 0..i {
            *steps += 1;
            if a[j][1] <= a[i][0] {
                keep[i] = keep[i].max(keep[j] + 1); // j xong trước khi i bắt đầu
            }
        }
        best = best.max(keep[i]);
    }
    (n - best) as i32
}

// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
fn erase_overlap_intervals(intervals: Vec<Vec<i32>>, steps: &mut u64) -> i32 {
    let mut a = intervals;
    a.sort_unstable_by_key(|x| (x[1], x[0]));
    let mut kept = 0;
    let mut last_end = i32::MIN; // đầu phải của khoảng giữ gần nhất
    for x in &a {
        *steps += 1;
        if x[0] >= last_end {
            kept += 1; // kết thúc sớm nhất trong số còn chọn được: giữ
            last_end = x[1];
        }
    }
    a.len() as i32 - kept
}

// Biến thể tương đương: sắp theo đầu trái, gặp chồng thì bỏ khoảng có đầu phải lớn hơn
fn erase_by_start(iv: &[Vec<i32>]) -> i32 {
    let mut a = iv.to_vec();
    a.sort();
    let mut removed = 0;
    let mut prev_end = a[0][1];
    for x in &a[1..] {
        if x[0] < prev_end {
            removed += 1;
            prev_end = prev_end.min(x[1]); // giữ khoảng kết thúc sớm hơn
        } else {
            prev_end = x[1];
        }
    }
    removed
}

// Bản sai 1: sắp theo đầu trái, gặp chồng thì luôn giữ khoảng đến trước
fn erase_keep_first(iv: &[Vec<i32>]) -> i32 {
    let mut a = iv.to_vec();
    a.sort();
    let mut removed = 0;
    let mut prev_end = a[0][1];
    for x in &a[1..] {
        if x[0] < prev_end {
            removed += 1;
        } else {
            prev_end = x[1];
        }
    }
    removed
}

// Bản sai 2: giữ khoảng ngắn nhất trước, miễn không chồng khoảng nào đã giữ
fn erase_shortest(iv: &[Vec<i32>]) -> i32 {
    let mut a = iv.to_vec();
    a.sort_by_key(|x| (x[1] - x[0], x[0]));
    let mut kept: Vec<Vec<i32>> = Vec::new();
    for x in &a {
        if kept.iter().all(|k| !overlap(k, x)) {
            kept.push(x.clone());
        }
    }
    (a.len() - kept.len()) as i32
}

struct Tally {
    total: u32,
    good: u32,
    wrong_first: u32,
    wrong_short: u32,
}

fn walk(cur: &mut Vec<Vec<i32>>, pool: &[Vec<i32>], t: &mut Tally) {
    if !cur.is_empty() {
        t.total += 1;
        let mut d = 0;
        let b = erase_brute(cur);
        if b == erase_dp(cur, &mut d) && b == erase_overlap_intervals(cur.clone(), &mut d) && b == erase_by_start(cur) {
            t.good += 1;
        }
        if b != erase_keep_first(cur) {
            t.wrong_first += 1;
        }
        if b != erase_shortest(cur) {
            t.wrong_short += 1;
        }
    }
    if cur.len() == 4 {
        return;
    }
    for p in pool {
        cur.push(p.clone());
        walk(cur, pool, t);
        cur.pop();
    }
}

fn main() {
    let cases: Vec<(Vec<Vec<i32>>, i32)> = vec![
        (vec![vec![1, 2]], 0),
        (vec![vec![1, 3], vec![3, 5]], 0),
        (vec![vec![5, 8], vec![5, 8], vec![5, 8], vec![5, 8]], 3),
        (vec![vec![1, 10], vec![2, 3], vec![4, 5]], 1),
        (vec![vec![1, 5], vec![4, 7], vec![6, 10]], 1),
        (vec![vec![0, 2], vec![1, 3], vec![2, 4], vec![3, 5]], 2),
        (vec![vec![-5, -1], vec![-3, 2], vec![0, 4]], 1),
        (vec![vec![1, 100], vec![10, 20], vec![30, 40], vec![50, 60]], 1),
        (vec![vec![7, 9], vec![1, 3], vec![2, 8], vec![3, 6]], 1),
    ];
    let mut ok = 0;
    for (iv, want) in &cases {
        let mut d = 0;
        let got = [erase_brute(iv), erase_dp(iv, &mut d), erase_overlap_intervals(iv.clone(), &mut d), erase_by_start(iv)];
        if got.iter().all(|x| x == want) {
            ok += 1;
        } else {
            println!("sai ở {:?} {:?}", iv, got);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());

    // Đối chiếu: mọi dãy 1–4 khoảng có hai đầu trong 0..5 (15 khoảng khác nhau)
    let mut pool = Vec::new();
    for s in 0..=5 {
        for e in s + 1..=5 {
            pool.push(vec![s, e]);
        }
    }
    let mut t = Tally { total: 0, good: 0, wrong_first: 0, wrong_short: 0 };
    walk(&mut Vec::new(), &pool, &mut t);
    println!("{}/{} ca đúng (đối chiếu vét cạn)", t.good, t.total);
    println!("Sắp theo đầu trái, giữ khoảng đến trước: sai {}/{} ca", t.wrong_first, t.total);
    println!("Giữ khoảng ngắn nhất trước: sai {}/{} ca", t.wrong_short, t.total);

    // Đo: n = 10000 khoảng dựng theo công thức cố định
    let n = 10000;
    let big: Vec<Vec<i32>> = (0..n)
        .map(|i| {
            let s = (i * 37) % 10007;
            vec![s, s + 1 + (i * 13) % 50]
        })
        .collect();
    let (mut ds, mut gs) = (0u64, 0u64);
    let t0 = Instant::now();
    let d = erase_dp(&big, &mut ds);
    let dp_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let t0 = Instant::now();
    let g = erase_overlap_intervals(big.clone(), &mut gs);
    let greedy_ms = t0.elapsed().as_secs_f64() * 1000.0;
    println!(
        "n = {}, bỏ {} khoảng ({}): DP {} bước ({:.1} ms), tham lam {} bước ({:.2} ms)",
        n,
        g,
        if d == g { "khớp" } else { "lệch" },
        ds,
        dp_ms,
        gs,
        greedy_ms
    );
}
