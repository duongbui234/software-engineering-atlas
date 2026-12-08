// LeetCode 13: Roman to Integer.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/roman && /tmp/roman
use std::collections::HashMap;

// BEGIN SOLUTION
// String trong Rust không cho đánh chỉ số s[i]; đề chỉ có ký tự ASCII nên đọc theo byte.
fn value(b: u8) -> i32 {
    match b {
        b'I' => 1,
        b'V' => 5,
        b'X' => 10,
        b'L' => 50,
        b'C' => 100,
        b'D' => 500,
        b'M' => 1000,
        _ => 0,
    }
}

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
const PAIRS: [(i32, &str); 13] = [
    (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
    (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
];

fn int_to_roman(mut n: i32) -> String {
    let mut out = String::new();
    for &(v, sym) in PAIRS.iter() {
        while n >= v {
            out.push_str(sym);
            n -= v;
        }
    }
    out
}

fn build_table() -> HashMap<String, i32> {
    (1..=3999).map(|n| (int_to_roman(n), n)).collect()
}

fn roman_to_int_table(table: &HashMap<String, i32>, s: &str) -> i32 {
    *table.get(s).unwrap_or(&-1)
}

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
fn roman_to_int_pairs(s: &str) -> i32 {
    let b = s.as_bytes();
    let (mut total, mut i) = (0, 0);
    while i < b.len() {
        let pair = if i + 1 < b.len() {
            match (b[i], b[i + 1]) {
                (b'I', b'V') => 4,
                (b'I', b'X') => 9,
                (b'X', b'L') => 40,
                (b'X', b'C') => 90,
                (b'C', b'D') => 400,
                (b'C', b'M') => 900,
                _ => 0,
            }
        } else {
            0
        };
        if pair > 0 {
            total += pair;
            i += 2;
        } else {
            total += value(b[i]);
            i += 1;
        }
    }
    total
}

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
fn roman_to_int(s: &str) -> i32 {
    let b = s.as_bytes();
    let mut total = 0;
    for i in 0..b.len() {
        let v = value(b[i]);
        if i + 1 < b.len() && v < value(b[i + 1]) {
            total -= v;
        } else {
            total += v;
        }
    }
    total
}
// END SOLUTION

fn main() {
    let cases: [(&str, i32); 8] = [
        ("I", 1),
        ("IV", 4),
        ("IX", 9),
        ("XLII", 42),
        ("CDXLIV", 444),
        ("DCCCXC", 890),
        ("MMXXVI", 2026),
        ("MMMCMXCIX", 3999),
    ];
    let table = build_table();
    let mut ok = 0;
    for &(s, expected) in cases.iter() {
        let got = [roman_to_int_table(&table, s), roman_to_int_pairs(s), roman_to_int(s)];
        if got.iter().all(|&v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {}: {:?}", s, got);
        }
    }
    // Ca 9: mọi số từ 1 tới 3999, viết sang La Mã rồi đọc lại bằng cả ba cách.
    let mut round_trip = true;
    for n in 1..=3999 {
        let s = int_to_roman(n);
        if roman_to_int_table(&table, &s) != n || roman_to_int_pairs(&s) != n || roman_to_int(&s) != n {
            round_trip = false;
            println!("lệch ở {} = {}", n, s);
        }
    }
    if round_trip {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
