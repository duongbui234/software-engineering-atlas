// LeetCode 201: Bitwise AND of Numbers Range.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/range_and && /tmp/range_and
// BEGIN SOLUTION
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
// Dừng bằng i == right: `left..=right` cũng an toàn, nhưng `i <= right; i += 1` sẽ tràn ở i32::MAX.
fn range_bitwise_and_brute(left: i32, right: i32) -> i32 {
    let mut acc = left;
    let mut i = left;
    while i != right && acc != 0 {
        i += 1;
        acc &= i;
    }
    acc
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
fn range_bitwise_and(mut left: i32, mut right: i32) -> i32 {
    let mut shift = 0;
    while left != right {
        left >>= 1;
        right >>= 1;
        shift += 1;
    }
    left << shift
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
fn range_bitwise_and_kernighan(left: i32, mut right: i32) -> i32 {
    while right > left {
        right &= right - 1;
    }
    right
}
// END SOLUTION

fn main() {
    const MAX: i32 = i32::MAX;
    let cases: [(i32, i32, i32); 9] = [
        (5, 7, 4),
        (0, 0, 0),
        (1, MAX, 0),
        (MAX, MAX, MAX),
        (12, 15, 12),
        (16, 31, 16),
        (6, 7, 6),
        (1073741824, MAX, 1073741824),
        (MAX - 2, MAX, MAX - 3),
    ];
    let mut ok = 0;
    for &(l, r, expected) in cases.iter() {
        let mut got = vec![range_bitwise_and(l, r), range_bitwise_and_kernighan(l, r)];
        // vét cạn chỉ chạy trên khoảng ngắn hơn 2^28 số
        if (r as i64) - (l as i64) < 1 << 28 {
            got.push(range_bitwise_and_brute(l, r));
        }
        if got.iter().all(|&v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở ({}, {}): {:?}", l, r, got);
        }
    }
    // Ca 10: 300 khoảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i32 {
        seed = seed * 48271 % 2147483647;
        (seed % m) as i32
    };
    let mut agree = true;
    for _ in 0..300 {
        let l = rand(5000);
        let r = l + rand(3000);
        let a = range_bitwise_and_brute(l, r);
        if range_bitwise_and(l, r) != a || range_bitwise_and_kernighan(l, r) != a {
            agree = false;
            println!("lệch ở ({}, {})", l, r);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
