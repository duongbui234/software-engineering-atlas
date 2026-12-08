// LeetCode 3133: Minimum Array End.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/min_end && /tmp/min_end
// BEGIN SOLUTION
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
fn min_end_scan(n: i32, x: i32) -> i64 {
    let x = x as i64;
    let mut cur = x;
    for _ in 1..n {
        cur += 1;
        while cur & x != x {
            cur += 1;
        }
    }
    cur
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
fn min_end_jump(n: i32, x: i32) -> i64 {
    let x = x as i64;
    let mut cur = x;
    for _ in 1..n {
        cur = (cur + 1) | x;
    }
    cur
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
fn min_end(n: i32, x: i32) -> i64 {
    let mut rest = (n - 1) as i64;
    let mut result = x as i64;
    let mut bit: i64 = 1;
    while rest > 0 {
        if result & bit == 0 {
            if rest & 1 == 1 {
                result |= bit;
            }
            rest >>= 1;
        }
        bit <<= 1;
    }
    result
}
// END SOLUTION

fn main() {
    let cases: [(i32, i32, i64); 8] = [
        (3, 4, 6),
        (2, 7, 15),
        (1, 5, 5),
        (1, 1, 1),
        (5, 1, 9),
        (4, 2, 7),
        (100, 67108863, 6710886399),
        (100000000, 100000000, 409632367103),
    ];
    let mut ok = 0;
    for &(n, x, expected) in cases.iter() {
        let mut got = vec![min_end(n, x)];
        // dò từng số chỉ chạy trên ca nhỏ
        if (n as i64) * (x as i64) <= 1_000_000 {
            got.push(min_end_scan(n, x));
            got.push(min_end_jump(n, x));
        }
        if got.iter().all(|&v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở ({}, {}): {:?}", n, x, got);
        }
    }
    // Ca 9: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i32 {
        seed = seed * 48271 % 2147483647;
        (seed % m) as i32
    };
    let mut agree = true;
    for _ in 0..300 {
        let n = 1 + rand(60);
        let x = 1 + rand(300);
        let a = min_end_scan(n, x);
        if min_end_jump(n, x) != a || min_end(n, x) != a {
            agree = false;
            println!("lệch ở ({}, {})", n, x);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
