// LeetCode 52: N-Queens II. Chạy: rustc --edition 2021 -O solution.rs -o nq2 && ./nq2
// BEGIN SOLUTION
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
fn total_n_queens_brute(n: usize) -> i32 {
    fn walk(n: usize, cols: &mut Vec<usize>, used: &mut Vec<bool>) -> i32 {
        if cols.len() == n {
            return if diagonals_ok(cols) { 1 } else { 0 };
        }
        let mut count = 0;
        for c in 0..n {
            if used[c] { continue; }
            used[c] = true;
            cols.push(c);
            count += walk(n, cols, used);
            cols.pop();
            used[c] = false;
        }
        count
    }
    walk(n, &mut Vec::new(), &mut vec![false; n])
}

fn diagonals_ok(cols: &[usize]) -> bool {
    for a in 0..cols.len() {
        for b in a + 1..cols.len() {
            // abs_diff tránh trừ usize ra số âm (panic ở bản debug)
            if cols[a].abs_diff(cols[b]) == b - a { return false; }
        }
    }
    true
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
fn total_n_queens_sets(n: usize) -> i32 {
    fn place(n: usize, r: usize, col: &mut [bool], diag: &mut [bool], anti: &mut [bool]) -> i32 {
        if r == n { return 1; } // đặt đủ n hàng: một cách
        let mut total = 0;
        for c in 0..n {
            let d = r + n - 1 - c; // cộng trước rồi mới trừ để không âm
            if col[c] || diag[d] || anti[r + c] { continue; }
            col[c] = true; diag[d] = true; anti[r + c] = true;
            total += place(n, r + 1, col, diag, anti);
            col[c] = false; diag[d] = false; anti[r + c] = false;
        }
        total
    }
    place(n, 0, &mut vec![false; n], &mut vec![false; 2 * n - 1], &mut vec![false; 2 * n - 1])
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
fn queen_bits(full: u32, cols: u32, left: u32, right: u32) -> i32 {
    if cols == full { return 1; }
    let mut total = 0;
    let mut free = full & !(cols | left | right); // ! là NOT bit trong Rust
    while free != 0 {
        let bit = free & free.wrapping_neg(); // cột trống thấp nhất; u32 không có số âm
        free ^= bit;
        total += queen_bits(full, cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1);
    }
    total
}

fn total_n_queens(n: i32) -> i32 {
    queen_bits((1u32 << n) - 1, 0, 0, 0)
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
fn total_n_queens_mirror(n: i32) -> i32 {
    let full = (1u32 << n) - 1;
    let half = n / 2;
    let mut total = 0;
    for c in 0..half {
        let bit = 1u32 << c;
        total += queen_bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    total *= 2;
    if n % 2 == 1 {
        let bit = 1u32 << half;
        total += queen_bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    total
}
// END SOLUTION

fn main() {
    let expected = [1, 0, 0, 2, 10, 4, 40, 92, 352]; // n = 1..9, OEIS A000170
    let mut ok = 0;
    for n in 1..=9 {
        let want = expected[n - 1];
        let good = total_n_queens(n as i32) == want
            && total_n_queens_sets(n) == want
            && total_n_queens_mirror(n as i32) == want
            && (n > 8 || total_n_queens_brute(n) == want);
        if good { ok += 1; } else { println!("sai ở n={}", n); }
    }
    // Ca 10: ngoài giới hạn đề, n = 10 và 11 vẫn khớp OEIS ở cả ba cách nhanh.
    let agree = [(10usize, 724), (11, 2680)].iter().all(|&(n, want)| {
        total_n_queens(n as i32) == want && total_n_queens_sets(n) == want && total_n_queens_mirror(n as i32) == want
    });
    if agree { ok += 1; }
    println!("{}/10 ca đúng", ok);
}
