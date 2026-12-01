// Spiral Matrix (LeetCode 54): ma trận m×n, không nhất thiết vuông, đi theo chiều kim đồng hồ
// Quy ước: hàng trên → cột phải → hàng dưới → cột trái, mỗi lần đi hết một cạnh thì co biên đó vào
// Chạy: rustc --edition 2021 -O spiral.rs -o spiral && ./spiral

// Trọng tài: mô phỏng bốn hướng phải/xuống/trái/lên bằng ma trận visited, đổi hướng khi ô kế tiếp
// ra ngoài biên hoặc đã đi qua. Cách viết độc lập với cách chính, dùng để đối chiếu.
fn spiral_order_sim(matrix: &Vec<Vec<i32>>) -> Vec<i32> {
    let m = matrix.len();
    let n = matrix[0].len();
    let mut visited = vec![vec![false; n]; m];
    let dirs: [(i64, i64); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)]; // phải, xuống, trái, lên
    let mut res = Vec::with_capacity(m * n);
    let (mut row, mut col, mut d): (i64, i64, usize) = (0, 0, 0);
    for _ in 0..m * n {
        res.push(matrix[row as usize][col as usize]);
        visited[row as usize][col as usize] = true;
        let nr = row + dirs[d].0;
        let nc = col + dirs[d].1;
        if nr < 0 || nr >= m as i64 || nc < 0 || nc >= n as i64 || visited[nr as usize][nc as usize] {
            d = (d + 1) % 4;
        }
        row += dirs[d].0;
        col += dirs[d].1;
    }
    res
}

// Cách chính: bốn biên top/bottom/left/right kiểu i32 (không dùng usize, xem phần bẫy), không
// cần ma trận phụ nào
fn spiral_order(matrix: &Vec<Vec<i32>>) -> Vec<i32> {
    let mut res = Vec::new();
    let mut top: i32 = 0;
    let mut bottom: i32 = matrix.len() as i32 - 1;
    let mut left: i32 = 0;
    let mut right: i32 = matrix[0].len() as i32 - 1;
    while top <= bottom && left <= right {
        for col in left..=right {
            res.push(matrix[top as usize][col as usize]);
        }
        top += 1;
        if top > bottom {
            break; // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        }
        for row in top..=bottom {
            res.push(matrix[row as usize][right as usize]);
        }
        right -= 1;
        if left > right {
            break; // chỉ còn 1 cột: đừng đi lại theo hàng dưới
        }
        for col in (left..=right).rev() {
            res.push(matrix[bottom as usize][col as usize]);
        }
        bottom -= 1;
        if top > bottom {
            break;
        }
        for row in (top..=bottom).rev() {
            res.push(matrix[row as usize][left as usize]);
        }
        left += 1;
    }
    res
}

// Sai lầm A: giả định ma trận vuông, lấy luôn số hàng làm số cột
fn spiral_order_square_bug(matrix: &Vec<Vec<i32>>) -> Vec<f64> {
    fn get(matrix: &Vec<Vec<i32>>, r: i32, c: i32) -> f64 {
        if r >= 0 && (r as usize) < matrix.len() && c >= 0 && (c as usize) < matrix[r as usize].len() {
            matrix[r as usize][c as usize] as f64
        } else {
            f64::NAN
        }
    }
    let mut res = Vec::new();
    let size = matrix.len() as i32; // BUG: bỏ qua số cột thật của matrix[0]
    let mut top: i32 = 0;
    let mut bottom: i32 = size - 1;
    let mut left: i32 = 0;
    let mut right: i32 = size - 1;
    while top <= bottom && left <= right {
        for col in left..=right {
            res.push(get(matrix, top, col));
        }
        top += 1;
        if top > bottom {
            break;
        }
        for row in top..=bottom {
            res.push(get(matrix, row, right));
        }
        right -= 1;
        if left > right {
            break;
        }
        for col in (left..=right).rev() {
            res.push(get(matrix, bottom, col));
        }
        bottom -= 1;
        if top > bottom {
            break;
        }
        for row in (top..=bottom).rev() {
            res.push(get(matrix, row, left));
        }
        left += 1;
    }
    res
}

// Sai lầm B: thiếu hai lần kiểm tra biên giữa các cạnh
fn spiral_order_no_check_bug(matrix: &Vec<Vec<i32>>) -> Vec<i32> {
    let mut res = Vec::new();
    let mut top: i32 = 0;
    let mut bottom: i32 = matrix.len() as i32 - 1;
    let mut left: i32 = 0;
    let mut right: i32 = matrix[0].len() as i32 - 1;
    while top <= bottom && left <= right {
        for col in left..=right {
            res.push(matrix[top as usize][col as usize]);
        }
        top += 1;
        for row in top..=bottom {
            res.push(matrix[row as usize][right as usize]);
        }
        right -= 1;
        for col in (left..=right).rev() {
            res.push(matrix[bottom as usize][col as usize]);
        }
        bottom -= 1;
        for row in (top..=bottom).rev() {
            res.push(matrix[row as usize][left as usize]);
        }
        left += 1;
    }
    res
}

fn eq_i32(a: &[i32], b: &[i32]) -> bool {
    a == b
}

fn eq_loose(a: &[f64], b: &[i32]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    a.iter().zip(b.iter()).all(|(x, y)| *x == *y as f64)
}

fn build_matrix(m: usize, n: usize, v: i32) -> Vec<Vec<i32>> {
    (0..m)
        .map(|i| {
            (0..n)
                .map(|j| ((v * 97 + m as i32 * 31 + n as i32 * 19 + i as i32 * 13 + j as i32 * 7) % 201) - 100)
                .collect()
        })
        .collect()
}

fn main() {
    let hard_cases: Vec<(Vec<Vec<i32>>, Vec<i32>)> = vec![
        (vec![vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]], vec![1, 2, 3, 6, 9, 8, 7, 4, 5]),
        (
            vec![vec![1, 2, 3, 4], vec![5, 6, 7, 8], vec![9, 10, 11, 12]],
            vec![1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7],
        ),
        (vec![vec![7]], vec![7]),
        (vec![vec![1, 2, 3, 4, 5]], vec![1, 2, 3, 4, 5]),
        (vec![vec![1], vec![2], vec![3], vec![4]], vec![1, 2, 3, 4]),
        (vec![vec![1, 2], vec![3, 4]], vec![1, 2, 4, 3]),
        (vec![vec![1, 2, 3], vec![4, 5, 6]], vec![1, 2, 3, 6, 5, 4]),
        (vec![vec![1, 2], vec![3, 4], vec![5, 6]], vec![1, 2, 4, 6, 5, 3]),
        (vec![vec![-1, -2], vec![-3, -4]], vec![-1, -2, -4, -3]),
    ];
    let mut ok = 0;
    for (matrix, expected) in &hard_cases {
        if eq_i32(&spiral_order(matrix), expected) {
            ok += 1;
        }
    }
    println!("{}/{} ca đúng", ok, hard_cases.len());

    let (mut total, mut ok_main, mut fail_square, mut fail_no_check) = (0, 0, 0, 0);
    for m in 1..=8usize {
        for n in 1..=8usize {
            for v in 0..3i32 {
                let matrix = build_matrix(m, n, v);
                total += 1;
                let reference = spiral_order_sim(&matrix);
                if eq_i32(&spiral_order(&matrix), &reference) {
                    ok_main += 1;
                }
                if !eq_loose(&spiral_order_square_bug(&matrix), &reference) {
                    fail_square += 1;
                }
                if !eq_i32(&spiral_order_no_check_bug(&matrix), &reference) {
                    fail_no_check += 1;
                }
            }
        }
    }
    println!("{}/{} ca đúng (đối chiếu mô phỏng bốn hướng)", ok_main, total);
    println!("Giả định ma trận vuông: sai {}/{} ca", fail_square, total);
    println!("Thiếu kiểm tra biên giữa các cạnh: sai {}/{} ca", fail_no_check, total);
}
