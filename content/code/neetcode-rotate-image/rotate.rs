// Rotate Image (LeetCode 48): ma trận vuông n x n, xoay 90° theo chiều kim đồng hồ, tại chỗ
// Quy ước của đề: 1 <= n <= 20, -1000 <= matrix[i][j] <= 1000, không được cấp phát ma trận thứ hai
// Chạy: rustc --edition 2021 -O rotate.rs && ./rotate

type Mat = Vec<Vec<i32>>;

// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
fn rotate(matrix: &mut Mat, swaps: &mut u64) {
    let n = matrix.len();
    for i in 0..n {
        for j in (i + 1)..n {
            let t = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = t; // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
            *swaps += 1;
        }
    }
    for row in matrix.iter_mut() {
        let (mut lo, mut hi) = (0, n - 1);
        while lo < hi {
            row.swap(lo, hi); // đảo hàng
            *swaps += 1;
            lo += 1;
            hi -= 1;
        }
    }
}

// Vét cạn: dựng ma trận mới theo new[j][n-1-i] = old[i][j], rồi copy lại vào matrix — O(n²) thời gian, O(n²) bộ nhớ phụ
fn rotate_brute(matrix: &mut Mat, writes: &mut u64) {
    let n = matrix.len();
    let mut out = vec![vec![0i32; n]; n];
    for i in 0..n {
        for j in 0..n {
            out[j][n - 1 - i] = matrix[i][j];
            *writes += 1;
        }
    }
    for i in 0..n {
        for j in 0..n {
            matrix[i][j] = out[i][j];
            *writes += 1;
        }
    }
}

// Bộ sinh ngẫu nhiên Park-Miller (MINSTD): cùng công thức ở cả bảy ngôn ngữ nên số ca đối chiếu ra giống nhau
struct Rng {
    state: i64,
}

impl Rng {
    fn new(seed: i64) -> Self {
        Rng { state: seed }
    }

    fn next(&mut self) -> i64 {
        self.state = (self.state * 48271) % 2147483647;
        self.state
    }

    fn range(&mut self, lo: i64, hi: i64) -> i64 {
        let v = self.next() as f64 / 2147483647.0;
        lo + (v * (hi - lo + 1) as f64) as i64
    }
}

fn random_mat(rng: &mut Rng, n: usize) -> Mat {
    (0..n).map(|_| (0..n).map(|_| rng.range(-1000, 1000) as i32).collect()).collect()
}

fn cases() -> Vec<(Mat, Mat)> {
    vec![
        (vec![vec![7]], vec![vec![7]]),
        (vec![vec![1, 2], vec![3, 4]], vec![vec![3, 1], vec![4, 2]]),
        (
            vec![vec![2, 4, 6], vec![8, 10, 12], vec![14, 16, 18]],
            vec![vec![14, 8, 2], vec![16, 10, 4], vec![18, 12, 6]],
        ),
        (
            vec![
                vec![-5, 0, 3, 10],
                vec![2, -8, 7, 1],
                vec![9, 4, -1, 6],
                vec![0, 5, 8, -3],
            ],
            vec![
                vec![0, 9, 2, -5],
                vec![5, 4, -8, 0],
                vec![8, -1, 7, 3],
                vec![-3, 6, 1, 10],
            ],
        ),
        (vec![vec![1, 1], vec![1, 1]], vec![vec![1, 1], vec![1, 1]]),
        (
            vec![
                vec![-1000, 1, 2, 3, 4],
                vec![5, 6, 7, 8, 9],
                vec![10, 11, 12, 13, 14],
                vec![15, 16, 17, 18, 1000],
                vec![19, 20, 21, 22, 23],
            ],
            vec![
                vec![19, 15, 10, 5, -1000],
                vec![20, 16, 11, 6, 1],
                vec![21, 17, 12, 7, 2],
                vec![22, 18, 13, 8, 3],
                vec![23, 1000, 14, 9, 4],
            ],
        ),
    ]
}

fn run_cases() -> (u32, u32) {
    let mut ok = 0;
    let mut total = 0;
    let mut s = 0u64;

    for (input, expected) in cases() {
        total += 1;
        let mut m = input;
        rotate(&mut m, &mut s);
        if m == expected {
            ok += 1;
        }
    }

    // xoay 90° bốn lần phải quay lại đúng ma trận gốc (360°)
    total += 1;
    {
        let original = vec![
            vec![-5, 0, 3, 10],
            vec![2, -8, 7, 1],
            vec![9, 4, -1, 6],
            vec![0, 5, 8, -3],
        ];
        let mut m = original.clone();
        for _ in 0..4 {
            rotate(&mut m, &mut s);
        }
        if m == original {
            ok += 1;
        }
    }

    // cách chính và vét cạn phải khớp nhau trên một ma trận 6x6 không nằm trong các ca trên
    total += 1;
    {
        let m6: Mat = (0..6).map(|i| (0..6).map(|j| i * 6 + j - 18).collect()).collect();
        let mut a = m6.clone();
        let mut b = m6;
        rotate(&mut a, &mut s);
        rotate_brute(&mut b, &mut s);
        if a == b {
            ok += 1;
        }
    }

    (ok, total)
}

fn cross_check(trials: u32) -> (u32, u32) {
    let mut rng = Rng::new(20261128);
    let mut ok = 0;
    let mut s = 0u64;
    for _ in 0..trials {
        let n = rng.range(1, 8) as usize;
        let m = random_mat(&mut rng, n);
        let mut a = m.clone();
        let mut b = m;
        rotate(&mut a, &mut s);
        rotate_brute(&mut b, &mut s);
        if a == b {
            ok += 1;
        }
    }
    (ok, trials)
}

fn measure(n: usize) -> (u64, u64, u64) {
    let m: Mat = (0..n).map(|i| (0..n).map(|j| ((i * n + j) % 2001) as i32 - 1000).collect()).collect();
    let mut a = m.clone();
    let mut b = m;
    let mut swaps = 0u64;
    let mut writes = 0u64;
    rotate(&mut a, &mut swaps);
    rotate_brute(&mut b, &mut writes);
    assert_eq!(a, b, "rotate và rotate_brute lệch nhau ở phép đo");
    (swaps, writes, (n * n) as u64)
}

fn main() {
    let (ok, total) = run_cases();
    println!("{}/{} ca đúng", ok, total);

    let (ok_cross, total_cross) = cross_check(3000);
    println!("{}/{} ca đúng (đối chiếu vét cạn)", ok_cross, total_cross);

    let (swaps, writes, cells) = measure(50);
    println!(
        "n = 50: tại chỗ {} phép tráo, bộ nhớ phụ 0 ô; vét cạn {} lần viết, bộ nhớ phụ {} ô (ma trận mới)",
        swaps, writes, cells
    );
}
