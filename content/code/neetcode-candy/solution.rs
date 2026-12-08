// LeetCode 135: Candy.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/candy && /tmp/candy
// BEGIN SOLUTION
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
fn candy_brute(ratings: &[i32]) -> i32 {
    let n = ratings.len();
    let mut c = vec![1i32; n];
    let mut changed = true;
    while changed {
        changed = false;
        for i in 0..n {
            if i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1] {
                c[i] = c[i - 1] + 1;
                changed = true;
            }
            if i + 1 < n && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1] {
                c[i] = c[i + 1] + 1;
                changed = true;
            }
        }
    }
    c.iter().sum()
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
fn candy(ratings: &[i32]) -> i32 {
    let n = ratings.len();
    let mut c = vec![1i32; n];
    for i in 1..n {
        if ratings[i] > ratings[i - 1] {
            c[i] = c[i - 1] + 1;
        }
    }
    // saturating_sub: `n - 1` với usize sẽ tràn (panic) khi mảng rỗng
    for i in (0..n.saturating_sub(1)).rev() {
        if ratings[i] > ratings[i + 1] {
            c[i] = c[i].max(c[i + 1] + 1);
        }
    }
    c.iter().sum()
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
fn candy_one_pass(ratings: &[i32]) -> i32 {
    if ratings.is_empty() {
        return 0;
    }
    let (mut total, mut up, mut down, mut peak) = (1, 0, 0, 0);
    for i in 1..ratings.len() {
        if ratings[i] > ratings[i - 1] {
            up += 1;
            peak = up;
            down = 0;
            total += 1 + up;
        } else if ratings[i] == ratings[i - 1] {
            up = 0;
            down = 0;
            peak = 0;
            total += 1;
        } else {
            up = 0;
            down += 1;
            // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            total += 1 + down - if peak >= down { 1 } else { 0 };
        }
    }
    total
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let cases: Vec<(Vec<i32>, i32)> = vec![
        (vec![7], 1),
        (vec![2, 2], 2),
        (vec![1, 3, 2], 4),
        (vec![5, 4, 3, 2, 1], 15),
        (vec![1, 2, 3, 4, 5], 15),
        (vec![1, 3, 4, 5, 2], 11),
        (vec![4, 2, 6, 6, 1], 8),
        (vec![1, 6, 10, 8, 7, 3, 2], 18),
    ];
    let mut ok = 0;
    for (r, expected) in &cases {
        let got = [candy_brute(r), candy(r), candy_one_pass(r)];
        if got.iter().all(|v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}: {:?}", r, got);
        }
    }
    // Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i32 {
        seed = seed * 48271 % 2147483647;
        (seed % m) as i32
    };
    let mut agree = true;
    for _ in 0..300 {
        let len = 1 + rand(12);
        let r: Vec<i32> = (0..len).map(|_| rand(5)).collect();
        let a = candy_brute(&r);
        if candy(&r) != a || candy_one_pass(&r) != a {
            agree = false;
            println!("lệch ở {:?}", r);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
