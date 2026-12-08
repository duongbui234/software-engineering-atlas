// LeetCode 168: Excel Sheet Column Title.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/excel && /tmp/excel
// BEGIN SOLUTION
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
fn convert_to_title_count(n: i32) -> String {
    let mut s: Vec<u8> = vec![b'A'];
    for _ in 1..n {
        let mut i = s.len();
        while i > 0 && s[i - 1] == b'Z' {
            s[i - 1] = b'A';
            i -= 1;
        }
        if i == 0 {
            s.insert(0, b'A'); // ZZ…Z → AA…A, thêm một chữ ở đầu
        } else {
            s[i - 1] += 1;
        }
    }
    String::from_utf8(s).unwrap()
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
fn convert_to_title(column_number: i32) -> String {
    let mut n = column_number;
    let mut out: Vec<u8> = Vec::new();
    while n > 0 {
        n -= 1; // Z là 26: (26 − 1) % 26 = 25 → "Z", và 25 / 26 = 0, dừng
        out.push(b'A' + (n % 26) as u8);
        n /= 26;
    }
    out.reverse();
    String::from_utf8(out).unwrap()
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
fn title_to_number(title: &str) -> i64 {
    title.bytes().fold(0i64, |n, ch| n * 26 + (ch - b'A' + 1) as i64)
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let cases: Vec<(i32, &str)> = vec![
        (1, "A"),
        (26, "Z"),
        (27, "AA"),
        (28, "AB"),
        (52, "AZ"),
        (701, "ZY"),
        (702, "ZZ"),
        (703, "AAA"),
        (18278, "ZZZ"),
        (2147483647, "FXSHRXW"),
    ];
    let mut ok = 0;
    for (n, expected) in &cases {
        let got = convert_to_title(*n);
        // cách 1 quá chậm với n lớn
        let count = if *n <= 20000 { convert_to_title_count(*n) } else { got.clone() };
        if got == *expected && count == *expected {
            ok += 1;
        } else {
            println!("sai ở {}: {} {}", n, got, count);
        }
    }
    // Ca 11: với n = 1..5000, cách 1 và cách 2 cho cùng tên cột.
    let mut agree = true;
    for n in 1..=5000 {
        if convert_to_title_count(n) != convert_to_title(n) {
            agree = false;
            println!("lệch ở {}", n);
        }
    }
    if agree {
        ok += 1;
    }
    // Ca 12: 300 số ngẫu nhiên (bộ sinh Park-Miller cố định), đổi đi rồi đổi về.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    let mut round_trip = true;
    for _ in 0..300 {
        let n = (1 + rand(2147483647)) as i32;
        if title_to_number(&convert_to_title(n)) != n as i64 {
            round_trip = false;
            println!("khứ hồi sai ở {}", n);
        }
    }
    if round_trip {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 2);
}
