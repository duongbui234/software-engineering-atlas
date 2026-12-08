// LeetCode 649: Dota2 Senate.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/senate && /tmp/senate
use std::collections::VecDeque;

// BEGIN SOLUTION
// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
fn predict_party_victory_brute(senate: &str) -> String {
    let s = senate.as_bytes(); // chuỗi chỉ có 'R' và 'D', đánh chỉ số theo byte là an toàn
    let n = s.len();
    let mut alive = vec![true; n];
    let mut radiant = s.iter().filter(|&&ch| ch == b'R').count();
    let mut dire = n - radiant;
    let mut i = 0;
    loop {
        if alive[i] {
            let mine = s[i];
            if (mine == b'R' && dire == 0) || (mine == b'D' && radiant == 0) {
                return if mine == b'R' { "Radiant" } else { "Dire" }.to_string();
            }
            let mut j = (i + 1) % n;
            while !alive[j] || s[j] == mine {
                j = (j + 1) % n;
            }
            alive[j] = false;
            if mine == b'R' {
                dire -= 1;
            } else {
                radiant -= 1;
            }
        }
        i = (i + 1) % n;
    }
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
fn predict_party_victory(senate: String) -> String {
    let n = senate.len();
    let mut r: VecDeque<usize> = VecDeque::new();
    let mut d: VecDeque<usize> = VecDeque::new();
    for (i, ch) in senate.bytes().enumerate() {
        if ch == b'R' { r.push_back(i) } else { d.push_back(i) }
    }
    while let (Some(&a), Some(&b)) = (r.front(), d.front()) {
        r.pop_front();
        d.pop_front();
        if a < b {
            r.push_back(a + n);
        } else {
            d.push_back(b + n);
        }
    }
    if r.is_empty() { "Dire" } else { "Radiant" }.to_string()
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let big = "R".repeat(5000) + &"D".repeat(5000);
    let cases: Vec<(&str, &str)> = vec![
        ("R", "Radiant"),
        ("D", "Dire"),
        ("RD", "Radiant"),
        ("RDD", "Dire"),
        ("RRDDD", "Radiant"),
        ("DDRRR", "Dire"),
        ("DRRDRDRDDRD", "Dire"),
        (&big, "Radiant"),
    ];
    let mut ok = 0;
    for (s, expected) in &cases {
        let a = predict_party_victory_brute(s);
        let b = predict_party_victory(s.to_string());
        if a == *expected && b == *expected {
            ok += 1;
        } else {
            println!("sai ở {}: {} {}", &s[..s.len().min(20)], a, b);
        }
    }
    // Ca 9: 300 chuỗi ngẫu nhiên (bộ sinh Park-Miller cố định), hai cách khớp nhau.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    let mut agree = true;
    for _ in 0..300 {
        let len = 1 + rand(14);
        let s: String = (0..len).map(|_| if rand(2) == 0 { 'R' } else { 'D' }).collect();
        if predict_party_victory_brute(&s) != predict_party_victory(s.clone()) {
            agree = false;
            println!("lệch ở {}", s);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
