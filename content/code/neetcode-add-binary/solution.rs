// LeetCode 67: Add Binary.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/add_binary && /tmp/add_binary

// BEGIN SOLUTION
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
fn add_binary_rounds(a: &str, b: &str) -> String {
    let size = a.len().max(b.len()) + 1; // tổng dài thêm tối đa một bit
    // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
    let mut x = vec![0u8; size];
    let mut y = vec![0u8; size];
    for (i, ch) in a.bytes().rev().enumerate() {
        x[i] = ch - b'0';
    }
    for (i, ch) in b.bytes().rev().enumerate() {
        y[i] = ch - b'0';
    }
    while y.iter().any(|&bit| bit == 1) {
        let mut sum = vec![0u8; size];
        let mut carry = vec![0u8; size];
        for i in 0..size {
            sum[i] = x[i] ^ y[i];
            if i + 1 < size {
                carry[i + 1] = x[i] & y[i];
            }
        }
        x = sum;
        y = carry;
    }
    let mut top = size - 1;
    while top > 0 && x[top] == 0 {
        top -= 1; // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
    }
    (0..=top).rev().map(|i| (b'0' + x[i]) as char).collect()
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
fn add_binary(a: &str, b: &str) -> String {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    let mut out: Vec<u8> = Vec::with_capacity(a.len().max(b.len()) + 1);
    // i, j đếm số ký tự còn lại: usize không âm được, nên không dùng chỉ số i = len - 1
    let (mut i, mut j, mut carry) = (a.len(), b.len(), 0u8);
    while i > 0 || j > 0 || carry > 0 {
        let mut sum = carry;
        if i > 0 {
            i -= 1;
            sum += a[i] - b'0';
        }
        if j > 0 {
            j -= 1;
            sum += b[j] - b'0';
        }
        out.push(b'0' + (sum & 1));
        carry = sum >> 1;
    }
    out.reverse();
    String::from_utf8(out).unwrap()
}
// END SOLUTION

struct Rng(i64);
impl Rng {
    fn next(&mut self, m: i64) -> i64 {
        self.0 = self.0 * 48271 % 2147483647;
        self.0 % m
    }
    fn binary(&mut self) -> String {
        let len = 1 + self.next(80);
        if len == 1 {
            return self.next(2).to_string();
        }
        let mut s = String::from("1"); // không có số 0 ở đầu
        for _ in 1..len {
            s.push(if self.next(2) == 1 { '1' } else { '0' });
        }
        s
    }
}

fn main() {
    let ones70 = "1".repeat(70);
    let big = format!("1{}", "0".repeat(70)); // 71 bit: vượt mọi kiểu số nguyên 64 bit
    let cases: Vec<(&str, &str, &str)> = vec![
        ("0", "0", "0"),
        ("1", "1", "10"),
        ("110", "11", "1001"),
        ("1", "111", "1000"),
        ("1111", "1111", "11110"),
        ("100", "1", "101"),
        ("0", "1011", "1011"),
        (&ones70, "1", &big),
    ];
    let mut ok = 0;
    for &(a, b, expected) in cases.iter() {
        let (r, c) = (add_binary_rounds(a, b), add_binary(a, b));
        if r == expected && c == expected {
            ok += 1;
        } else {
            println!("sai ở {} + {}: {} {}", a, b, r, c);
        }
    }
    // Ca 9: 300 cặp ngẫu nhiên dài tới 80 bit (bộ sinh Park-Miller cố định), hai cách khớp nhau.
    let mut rng = Rng(2024);
    let mut agree = true;
    for _ in 0..300 {
        let a = rng.binary();
        let b = rng.binary();
        if add_binary_rounds(&a, &b) != add_binary(&a, &b) {
            agree = false;
            println!("lệch ở {} + {}", a, b);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
