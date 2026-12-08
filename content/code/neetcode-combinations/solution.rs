// LeetCode 77: Combinations.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/comb && /tmp/comb
use std::collections::HashSet;

// BEGIN SOLUTION
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
fn combine_bitmask(n: i32, k: i32) -> Vec<Vec<i32>> {
    (0u32..1 << n)
        .filter(|mask| mask.count_ones() == k as u32) // đếm bit bật, bỏ sớm
        .map(|mask| (0..n).filter(|j| mask & (1 << j) != 0).map(|j| j + 1).collect())
        .collect()
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
fn combine_basic(n: i32, k: i32) -> Vec<Vec<i32>> {
    fn walk(n: i32, k: usize, start: i32, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == k {
            result.push(path.clone()); // bắt buộc clone: không đẩy được &mut vào kết quả
            return;
        }
        for i in start..=n {
            path.push(i);                     // chọn
            walk(n, k, i + 1, path, result);  // đi sâu
            path.pop();                       // gỡ lựa chọn
        }
    }
    let mut result = Vec::new();
    walk(n, k as usize, 1, &mut Vec::new(), &mut result);
    result
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - path.len() số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {
    fn walk(n: i32, k: usize, start: i32, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        let need = (k - path.len()) as i32;
        if need == 0 {
            result.push(path.clone());
            return;
        }
        for i in start..=n - need + 1 {
            path.push(i);
            walk(n, k, i + 1, path, result);
            path.pop();
        }
    }
    let mut result = Vec::new();
    walk(n, k as usize, 1, &mut Vec::with_capacity(k as usize), &mut result);
    result
}
// END SOLUTION

// ---- kiểm tra
fn key(mut combos: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    combos.sort();
    combos
}

fn binom(n: i64, k: i64) -> i64 {
    (1..=k).fold(1, |r, i| r * (n - k + i) / i)
}

fn main() {
    let cases: Vec<(i32, i32, Vec<Vec<i32>>)> = vec![
        (4, 2, vec![vec![1, 2], vec![1, 3], vec![1, 4], vec![2, 3], vec![2, 4], vec![3, 4]]),
        (1, 1, vec![vec![1]]),
        (5, 5, vec![vec![1, 2, 3, 4, 5]]),
        (4, 1, vec![vec![1], vec![2], vec![3], vec![4]]),
        (5, 3, vec![vec![1, 2, 3], vec![1, 2, 4], vec![1, 2, 5], vec![1, 3, 4], vec![1, 3, 5], vec![1, 4, 5], vec![2, 3, 4], vec![2, 3, 5], vec![2, 4, 5], vec![3, 4, 5]]),
    ];
    let mut ok = 0;
    for (n, k, expected) in &cases {
        let want = key(expected.clone());
        if key(combine_bitmask(*n, *k)) == want && key(combine_basic(*n, *k)) == want && key(combine(*n, *k)) == want {
            ok += 1;
        } else {
            println!("sai ở n={}, k={}", n, k);
        }
    }
    // Ca 6: n = 20, k = 10. Đúng C(20, 10) = 184756 tổ hợp, mỗi tổ hợp tăng dần, không trùng.
    let all = combine(20, 10);
    let seen: HashSet<&Vec<i32>> = all.iter().collect();
    let increasing = all.iter().all(|c| c.len() == 10 && c.windows(2).all(|w| w[0] < w[1]));
    if all.len() == 184756 && seen.len() == 184756 && increasing && combine_basic(20, 10).len() == 184756 {
        ok += 1;
    } else {
        println!("sai ở n=20, k=10");
    }
    // Ca 7: ba cách khớp nhau với mọi 1 ≤ k ≤ n ≤ 10, và số tổ hợp bằng C(n, k).
    let mut agree = true;
    for n in 1..=10 {
        for k in 1..=n {
            let a = key(combine(n, k));
            if a.len() as i64 != binom(n as i64, k as i64) || key(combine_basic(n, k)) != a || key(combine_bitmask(n, k)) != a {
                agree = false;
            }
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 2);
}
