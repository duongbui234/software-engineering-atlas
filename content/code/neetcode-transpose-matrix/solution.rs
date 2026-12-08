// LeetCode 867: Transpose Matrix.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/transpose && /tmp/transpose
// BEGIN SOLUTION
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
fn transpose(matrix: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let (m, n) = (matrix.len(), matrix[0].len());
    let mut res = vec![vec![0; m]; n]; // vec! chép hàng mẫu n lần, các hàng không dùng chung
    for i in 0..m {
        for j in 0..n {
            res[j][i] = matrix[i][j];
        }
    }
    res
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
fn transpose_square_in_place(a: &mut [Vec<i32>]) {
    let n = a.len();
    for i in 0..n {
        for j in i + 1..n {
            // a[i][j] và a[j][i] nằm ở hai hàng khác nhau; tách hàng ra để mượn cả hai
            let (top, bottom) = a.split_at_mut(j);
            std::mem::swap(&mut top[i][j], &mut bottom[0][i]);
        }
    }
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
fn transpose_flat_in_place(buf: &mut [i32], m: usize, n: usize) {
    let size = m * n;
    let mut done = vec![false; size];
    for start in 1..size.saturating_sub(1) {
        // ô đầu và ô cuối không đổi chỗ
        if done[start] {
            continue;
        }
        let mut p = start;
        let mut carry = buf[start];
        loop {
            let next = (p % n) * m + p / n;
            std::mem::swap(&mut buf[next], &mut carry);
            done[next] = true;
            p = next;
            if p == start {
                break;
            }
        }
    }
}
// END SOLUTION

fn all_agree(a: &[Vec<i32>], expected: &[Vec<i32>]) -> bool {
    let (m, n) = (a.len(), a[0].len());
    if transpose(a) != expected {
        return false;
    }
    let mut buf: Vec<i32> = a.concat();
    transpose_flat_in_place(&mut buf, m, n);
    let back: Vec<Vec<i32>> = buf.chunks(m).map(|c| c.to_vec()).collect();
    if back != expected {
        return false;
    }
    if m == n {
        let mut copy = a.to_vec();
        transpose_square_in_place(&mut copy);
        if copy != expected {
            return false;
        }
    }
    true
}

fn main() {
    let cases: Vec<(Vec<Vec<i32>>, Vec<Vec<i32>>)> = vec![
        (vec![vec![1, 2, 3], vec![4, 5, 6]], vec![vec![1, 4], vec![2, 5], vec![3, 6]]),
        (vec![vec![1, 2], vec![3, 4]], vec![vec![1, 3], vec![2, 4]]),
        (vec![vec![7]], vec![vec![7]]),
        (vec![vec![1, 2, 3, 4]], vec![vec![1], vec![2], vec![3], vec![4]]),
        (vec![vec![1], vec![2], vec![3]], vec![vec![1, 2, 3]]),
        (
            vec![vec![-1_000_000_000, 5], vec![0, 1_000_000_000], vec![3, -3]],
            vec![vec![-1_000_000_000, 0, 3], vec![5, 1_000_000_000, -3]],
        ),
        (
            vec![vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]],
            vec![vec![1, 4, 7], vec![2, 5, 8], vec![3, 6, 9]],
        ),
    ];
    let mut ok = 0;
    for (a, expected) in &cases {
        if all_agree(a, expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}", a);
        }
    }
    // Ca 8: 200 ma trận ngẫu nhiên tới 7 × 7 (bộ sinh Park-Miller cố định):
    // ba cách khớp với định nghĩa, và transpose hai lần trả lại bản gốc.
    let mut seed: i64 = 2024;
    let mut rand = |k: i64| -> i32 {
        seed = seed * 48271 % 2147483647;
        (seed % k) as i32
    };
    let mut agree = true;
    for _ in 0..200 {
        let m = 1 + rand(7) as usize;
        let n = 1 + rand(7) as usize;
        let a: Vec<Vec<i32>> = (0..m).map(|_| (0..n).map(|_| rand(100) - 50).collect()).collect();
        let expected: Vec<Vec<i32>> = (0..n).map(|j| (0..m).map(|i| a[i][j]).collect()).collect();
        if !all_agree(&a, &expected) || transpose(&transpose(&a)) != a {
            agree = false;
            println!("lệch ở {:?}", a);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
