// Set Matrix Zeroes (LeetCode 73): vét cạn O(mn·(m+n)), cờ hàng/cột O(m+n), marker hàng 0/cột 0 O(1)
// Quy ước: nếu matrix[i][j] == 0 thì cả hàng i và cả cột j phải hoá 0, làm tại chỗ (in place)
// Biên dịch: rustc --edition 2021 -O zero.rs -o zero && ./zero

use std::time::Instant;

type Mat = Vec<Vec<i64>>;

// Vét cạn: dò lại cả hàng và cột của ma trận GỐC cho từng ô. O(mn·(m+n)) thời gian, O(mn) bộ nhớ cho bản sao để đọc.
fn zeroes_brute(matrix: &Mat) -> Mat {
    let src = matrix.clone();
    let m = src.len();
    let n = src[0].len();
    let mut out = src.clone();
    for i in 0..m {
        for j in 0..n {
            let mut zero = false;
            for k in 0..n {
                if src[i][k] == 0 {
                    zero = true;
                    break;
                }
            }
            if !zero {
                for k in 0..m {
                    if src[k][j] == 0 {
                        zero = true;
                        break;
                    }
                }
            }
            if zero {
                out[i][j] = 0;
            }
        }
    }
    out
}

// Cờ hàng/cột: quét lượt 1 ghi nhớ hàng/cột nào có 0, quét lượt 2 áp dụng. O(mn) thời gian, O(m + n) bộ nhớ.
fn zeroes_flags(matrix: &mut Mat) {
    let m = matrix.len();
    let n = matrix[0].len();
    let mut zero_row = vec![false; m];
    let mut zero_col = vec![false; n];
    for i in 0..m {
        for j in 0..n {
            if matrix[i][j] == 0 {
                zero_row[i] = true;
                zero_col[j] = true;
            }
        }
    }
    for i in 0..m {
        for j in 0..n {
            if zero_row[i] || zero_col[j] {
                matrix[i][j] = 0;
            }
        }
    }
}

// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp first_row_zero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó
//   phải tách bằng first_row_zero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy).
fn set_zeroes(matrix: &mut Mat) {
    let m = matrix.len();
    let n = matrix[0].len();
    let first_row_zero = (0..n).any(|j| matrix[0][j] == 0);
    for i in 1..m {
        for j in 0..n {
            if matrix[i][j] == 0 {
                matrix[i][0] = 0;
                matrix[0][j] = 0; // j = 0: tự ghi dấu cột 0 vào góc (0,0)
            }
        }
    }
    for i in 1..m {
        for j in 1..n {
            if matrix[i][0] == 0 || matrix[0][j] == 0 {
                matrix[i][j] = 0;
            }
        }
    }
    if matrix[0][0] == 0 {
        // góc (0,0) báo cột 0 cần hoá 0
        for i in 0..m {
            matrix[i][0] = 0;
        }
    }
    if first_row_zero {
        for j in 0..n {
            matrix[0][j] = 0;
        }
    }
}

// Bản sai thường gặp: quét một lượt, hễ gặp 0 thì HOÁ 0 NGAY cả hàng cả cột. Số 0 mới tạo ra lại bị coi là 0 "gốc"
// ở các bước sau trong CÙNG lượt quét, nên lan rộng hơn đáp án đúng.
fn zeroes_naive_bug(matrix: &mut Mat) {
    let m = matrix.len();
    let n = matrix[0].len();
    for i in 0..m {
        for j in 0..n {
            if matrix[i][j] == 0 {
                for k in 0..n {
                    matrix[i][k] = 0;
                }
                for k in 0..m {
                    matrix[k][j] = 0;
                }
            }
        }
    }
}

fn mat(rows: &[&[i64]]) -> Mat {
    rows.iter().map(|r| r.to_vec()).collect()
}

fn main() {
    let cases: Vec<(Mat, Mat)> = vec![
        (mat(&[&[0]]), mat(&[&[0]])),
        (mat(&[&[5]]), mat(&[&[5]])),
        (mat(&[&[1, 0, 3]]), mat(&[&[0, 0, 0]])),
        (mat(&[&[1], &[0], &[3]]), mat(&[&[0], &[0], &[0]])),
        (
            mat(&[&[0, 2, 3], &[4, 5, 6], &[7, 8, 9]]),
            mat(&[&[0, 0, 0], &[0, 5, 6], &[0, 8, 9]]),
        ),
        (mat(&[&[1, 2], &[3, 4]]), mat(&[&[1, 2], &[3, 4]])),
        (mat(&[&[0, 0], &[0, 0]]), mat(&[&[0, 0], &[0, 0]])),
        (
            mat(&[&[1, 2, 3, 4], &[5, 0, 7, 8]]),
            mat(&[&[1, 0, 3, 4], &[0, 0, 0, 0]]),
        ),
        (
            mat(&[&[-1, 0, -3], &[4, 5, 6]]),
            mat(&[&[0, 0, 0], &[4, 0, 6]]),
        ),
        (
            mat(&[&[1, 2, 3], &[4, 5, 6], &[7, 8, 0]]),
            mat(&[&[1, 2, 0], &[4, 5, 0], &[0, 0, 0]]),
        ),
        (
            mat(&[&[1, 0, 1], &[1, 1, 1], &[1, 1, 1]]),
            mat(&[&[0, 0, 0], &[1, 0, 1], &[1, 0, 1]]),
        ),
        (
            mat(&[&[1, 1, 1], &[0, 1, 1], &[1, 1, 1]]),
            mat(&[&[0, 1, 1], &[0, 0, 0], &[0, 1, 1]]),
        ),
    ];
    let mut ok = 0;
    for (input, want) in &cases {
        let brute = zeroes_brute(input);
        let mut flags = input.clone();
        zeroes_flags(&mut flags);
        let mut opt = input.clone();
        set_zeroes(&mut opt);
        if &brute == want && &flags == want && &opt == want {
            ok += 1;
        } else {
            println!("sai ở {:?} brute={:?} flags={:?} opt={:?} want={:?}", input, brute, flags, opt, want);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());

    // Đối chiếu vét cạn: mọi ma trận nhị phân (0/1) với m, n từ 1 đến 4
    let mut total = 0u64;
    let mut good = 0u64;
    let mut wrong_naive = 0u64;
    for m in 1..=4usize {
        for n in 1..=4usize {
            let cells = m * n;
            for mask in 0u32..(1 << cells) {
                let mut m2: Mat = vec![vec![0; n]; m];
                for i in 0..m {
                    for j in 0..n {
                        m2[i][j] = ((mask >> (i * n + j)) & 1) as i64;
                    }
                }
                total += 1;
                let refm = zeroes_brute(&m2);
                let mut flags = m2.clone();
                zeroes_flags(&mut flags);
                let mut opt = m2.clone();
                set_zeroes(&mut opt);
                if flags == refm && opt == refm {
                    good += 1;
                }
                let mut naive = m2.clone();
                zeroes_naive_bug(&mut naive);
                if naive != refm {
                    wrong_naive += 1;
                }
            }
        }
    }
    println!("{}/{} ca đúng (đối chiếu vét cạn)", good, total);
    println!("Quét một lượt, hoá 0 ngay khi gặp: sai {}/{} ca", wrong_naive, total);

    // Đo: m = n = 200 (biên trên của đề), rắc 0 theo công thức cố định
    let (big_m, big_n) = (200usize, 200usize);
    let mut big: Mat = vec![vec![0; big_n]; big_m];
    for i in 0..big_m {
        for j in 0..big_n {
            big[i][j] = if (i * 37 + j * 11) % 23 == 0 { 0 } else { (i * big_n + j + 1) as i64 };
        }
    }
    let t0 = Instant::now();
    let rb = zeroes_brute(&big);
    let brute_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mut rf = big.clone();
    let t0 = Instant::now();
    zeroes_flags(&mut rf);
    let flags_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mut ro = big.clone();
    let t0 = Instant::now();
    set_zeroes(&mut ro);
    let opt_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let match_str = if rb == rf && rf == ro { "khớp" } else { "lệch" };
    println!(
        "m = n = {}, ba cách {}: vét cạn {:.2} ms, cờ hàng/cột {:.2} ms, marker {:.2} ms",
        big_m, match_str, brute_ms, flags_ms, opt_ms
    );
}
