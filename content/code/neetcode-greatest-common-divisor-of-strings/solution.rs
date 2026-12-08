// LeetCode 1071: Greatest Common Divisor of Strings.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/gcd && /tmp/gcd
// BEGIN SOLUTION
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
fn gcd_of_strings_brute(str1: &str, str2: &str) -> String {
    let (m, n) = (str1.len(), str2.len());
    for k in (1..=m.min(n)).rev() {
        if m % k != 0 || n % k != 0 {
            continue;
        }
        let base = &str1[..k]; // cắt theo byte: đề chỉ có chữ in hoa ASCII
        if base.repeat(m / k) == str1 && base.repeat(n / k) == str2 {
            return base.to_string();
        }
    }
    String::new()
}

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
fn gcd_of_strings_euclid(str1: &str, str2: &str) -> String {
    let (mut a, mut b) = (str1, str2);
    while !a.is_empty() && !b.is_empty() {
        if a.len() < b.len() {
            std::mem::swap(&mut a, &mut b);
        }
        match a.strip_prefix(b) {
            Some(rest) => a = rest, // chỉ mượn lại một đoạn, không chép
            None => return String::new(),
        }
    }
    if a.is_empty() { b.to_string() } else { a.to_string() }
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
fn gcd_of_strings(str1: String, str2: String) -> String {
    if format!("{}{}", str1, str2) != format!("{}{}", str2, str1) {
        return String::new();
    }
    let (mut x, mut y) = (str1.len(), str2.len());
    while y != 0 {
        let t = x % y;
        x = y;
        y = t;
    }
    str1[..x].to_string()
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let cases: Vec<(String, String, &str)> = vec![
        ("ABCABC".into(), "ABC".into(), "ABC"),
        ("ABABAB".into(), "ABAB".into(), "AB"),
        ("LEET".into(), "CODE".into(), ""),
        ("A".into(), "A".into(), "A"),
        ("AAAA".into(), "AA".into(), "AA"),
        ("ABAB".into(), "ABA".into(), ""),
        ("TAUXX".repeat(5), "TAUXX".repeat(9), "TAUXX"),
        ("ABCDEF".into(), "ABC".into(), ""),
        ("AB".into(), "ABAB".into(), "AB"),
        ("ABCABCABC".into(), "ABCABC".into(), "ABC"),
    ];
    let mut ok = 0;
    for (s1, s2, expected) in &cases {
        let got = [
            gcd_of_strings_brute(s1, s2),
            gcd_of_strings_euclid(s1, s2),
            gcd_of_strings(s1.clone(), s2.clone()),
        ];
        if got.iter().all(|v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {}, {}: {:?}", s1, s2, got);
        }
    }
    // Ca 11: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định): lặp cùng một gốc,
    // một phần ba số cặp bị đổi một chữ trong chuỗi thứ hai. Ba cách phải khớp nhau.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> usize {
        seed = seed * 48271 % 2147483647;
        (seed % m) as usize
    };
    let mut agree = true;
    for _ in 0..300 {
        let base_len = 1 + rand(3);
        let base: String = (0..base_len).map(|_| if rand(2) == 0 { 'A' } else { 'B' }).collect();
        let s1 = base.repeat(1 + rand(6));
        let mut s2: Vec<u8> = base.repeat(1 + rand(6)).into_bytes();
        if rand(3) == 0 {
            let i = rand(s2.len() as i64);
            s2[i] = if s2[i] == b'A' { b'B' } else { b'A' };
        }
        let s2 = String::from_utf8(s2).unwrap();
        let a = gcd_of_strings_brute(&s1, &s2);
        if gcd_of_strings_euclid(&s1, &s2) != a || gcd_of_strings(s1.clone(), s2.clone()) != a {
            agree = false;
            println!("lệch ở {}, {}", s1, s2);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
