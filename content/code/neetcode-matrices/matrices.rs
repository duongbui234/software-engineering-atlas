// Ma trận (NeetCode MISC-06): dùng chính lưới 2D làm bộ nhớ phụ, thay vì cấp phát mảng/tập thứ hai.
use std::collections::HashMap;

// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
fn rotate(matrix: &mut Vec<Vec<i32>>) {
    let n = matrix.len();
    for i in 0..n {
        for j in (i + 1)..n {
            let tmp = matrix[i][j]; // chỉ nửa trên, nửa dưới tự khớp
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = tmp;
        }
    }
    for row in matrix.iter_mut() {
        row.reverse(); // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
    }
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
fn spiral_order(matrix: &[Vec<i32>]) -> Vec<i32> {
    let mut res = Vec::new();
    let (mut top, mut bottom) = (0i32, matrix.len() as i32 - 1);
    let (mut left, mut right) = (0i32, matrix[0].len() as i32 - 1);
    while top <= bottom && left <= right {
        for j in left..=right {
            res.push(matrix[top as usize][j as usize]);
        }
        top += 1;
        for i in top..=bottom {
            res.push(matrix[i as usize][right as usize]);
        }
        right -= 1;
        if top <= bottom {
            // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for j in (left..=right).rev() {
                res.push(matrix[bottom as usize][j as usize]);
            }
            bottom -= 1;
        }
        if left <= right {
            // cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for i in (top..=bottom).rev() {
                res.push(matrix[i as usize][left as usize]);
            }
            left += 1;
        }
    }
    res
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
    let m = matrix.len();
    let n = matrix[0].len();
    let first_row_zero = matrix[0].iter().any(|&v| v == 0); // lưu trước khi bước đánh dấu ghi đè lên (0, *)
    let first_col_zero = (0..m).any(|i| matrix[i][0] == 0); // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for i in 0..m {
        for j in 0..n {
            if matrix[i][j] == 0 {
                matrix[i][0] = 0; // đánh dấu hàng i cần hoá 0
                matrix[0][j] = 0; // đánh dấu cột j cần hoá 0
            }
        }
    }
    for i in 1..m {
        // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for j in 1..n {
            if matrix[i][0] == 0 || matrix[0][j] == 0 {
                matrix[i][j] = 0;
            }
        }
    }
    if first_col_zero {
        // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
        for i in 0..m {
            matrix[i][0] = 0;
        }
    }
    if first_row_zero {
        // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
        for j in 0..n {
            matrix[0][j] = 0;
        }
    }
}

// DetectSquares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
struct DetectSquares {
    count_map: HashMap<(i32, i32), i32>, // (x, y) -> số lần điểm đó được add (trùng toạ độ vẫn tính riêng)
}

impl DetectSquares {
    fn new() -> Self {
        DetectSquares { count_map: HashMap::new() }
    }

    fn add(&mut self, point: [i32; 2]) {
        *self.count_map.entry((point[0], point[1])).or_insert(0) += 1;
    }

    fn count(&self, point: [i32; 2]) -> i32 {
        let (x, y) = (point[0], point[1]);
        let mut total = 0;
        for (&(px, py), &c) in self.count_map.iter() {
            if px != x || py == y {
                continue; // cần cùng cột x, khác hàng y (cạnh > 0)
            }
            let d = py - y; // cạnh hình vuông, có dấu
            for x2 in [x + d, x - d] {
                // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                let corner1 = *self.count_map.get(&(x2, y)).unwrap_or(&0);
                let corner2 = *self.count_map.get(&(x2, py)).unwrap_or(&0);
                total += c * corner1 * corner2; // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
            }
        }
        total
    }
}

// Đáp án mong đợi tính trước bằng vét cạn độc lập (xoay bằng mảng mới, mô phỏng xoắn ốc, tìm 0 bằng Set, thử mọi bộ ba điểm).
fn show(x: &[Vec<i32>]) -> String {
    let rows: Vec<String> = x
        .iter()
        .map(|r| format!("[{}]", r.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(",")))
        .collect();
    format!("[{}]", rows.join(","))
}

fn show_ints(x: &[i32]) -> String {
    format!("[{}]", x.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(","))
}

fn run_rotate(mut m: Vec<Vec<i32>>) -> String {
    rotate(&mut m);
    show(&m)
}

fn run_set_zeroes(mut m: Vec<Vec<i32>>) -> String {
    set_zeroes(&mut m);
    show(&m)
}

fn run_detect(ops: &[(&str, [i32; 2])]) -> i32 {
    let mut ds = DetectSquares::new();
    let mut last = -1;
    for &(op, pt) in ops {
        if op == "add" {
            ds.add(pt);
        } else {
            last = ds.count(pt);
        }
    }
    last
}

fn main() {
    let cases: Vec<(&str, Box<dyn Fn() -> String>, &str)> = vec![
        ("rotate 1x1", Box::new(|| run_rotate(vec![vec![5]])), "[[5]]"),
        ("rotate 2x2", Box::new(|| run_rotate(vec![vec![1, 2], vec![3, 4]])), "[[3,1],[4,2]]"),
        ("rotate 3x3 đề gốc", Box::new(|| run_rotate(vec![vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]])), "[[7,4,1],[8,5,2],[9,6,3]]"),
        (
            "rotate 4x4 đề gốc",
            Box::new(|| run_rotate(vec![vec![5, 1, 9, 11], vec![2, 4, 8, 10], vec![13, 3, 6, 7], vec![15, 14, 12, 16]])),
            "[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]",
        ),
        ("rotate số âm", Box::new(|| run_rotate(vec![vec![-1, -2], vec![-3, -4]])), "[[-3,-1],[-4,-2]]"),
        (
            "rotate không nhầm hướng",
            Box::new(|| run_rotate(vec![vec![1, 1, 1], vec![2, 2, 2], vec![3, 3, 3]])),
            "[[3,2,1],[3,2,1],[3,2,1]]",
        ),
        (
            "spiral 3x3",
            Box::new(|| show_ints(&spiral_order(&[vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]]))),
            "[1,2,3,6,9,8,7,4,5]",
        ),
        (
            "spiral 3x4 rộng hơn cao",
            Box::new(|| show_ints(&spiral_order(&[vec![1, 2, 3, 4], vec![5, 6, 7, 8], vec![9, 10, 11, 12]]))),
            "[1,2,3,4,8,12,11,10,9,5,6,7]",
        ),
        (
            "spiral 4x3 cao hơn rộng",
            Box::new(|| show_ints(&spiral_order(&[vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9], vec![10, 11, 12]]))),
            "[1,2,3,6,9,12,11,10,7,4,5,8]",
        ),
        ("spiral một hàng", Box::new(|| show_ints(&spiral_order(&[vec![1, 2, 3, 4]]))), "[1,2,3,4]"),
        ("spiral một cột", Box::new(|| show_ints(&spiral_order(&[vec![1], vec![2], vec![3]]))), "[1,2,3]"),
        ("spiral 1x1", Box::new(|| show_ints(&spiral_order(&[vec![7]]))), "[7]"),
        ("zeroes không có 0", Box::new(|| run_set_zeroes(vec![vec![1, 2], vec![3, 4]])), "[[1,2],[3,4]]"),
        (
            "zeroes 0 giữa đề gốc",
            Box::new(|| run_set_zeroes(vec![vec![1, 1, 1], vec![1, 0, 1], vec![1, 1, 1]])),
            "[[1,0,1],[0,0,0],[1,0,1]]",
        ),
        (
            "zeroes 0 ở (0,0) đề gốc",
            Box::new(|| run_set_zeroes(vec![vec![0, 1, 2, 0], vec![3, 4, 5, 2], vec![1, 3, 1, 5]])),
            "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]",
        ),
        (
            "zeroes 0 chỉ ở cột, không ở hàng 0",
            Box::new(|| run_set_zeroes(vec![vec![1, 2, 3], vec![0, 5, 6], vec![7, 8, 9]])),
            "[[0,2,3],[0,0,0],[0,8,9]]",
        ),
        ("zeroes toàn 0", Box::new(|| run_set_zeroes(vec![vec![0, 0], vec![0, 0]])), "[[0,0],[0,0]]"),
        ("zeroes một hàng", Box::new(|| run_set_zeroes(vec![vec![1, 0, 3]])), "[[0,0,0]]"),
    ];

    let mut ok = 0;
    let total_str_cases = cases.len();
    for (name, run, want) in &cases {
        let got = run();
        if &got == want {
            ok += 1;
        } else {
            println!("SAI {}: được {}, cần {}", name, got, want);
        }
    }

    let int_cases: Vec<(&str, Vec<(&str, [i32; 2])>, i32)> = vec![
        ("detect ví dụ LeetCode: count đầu", vec![("add", [3, 10]), ("add", [11, 2]), ("add", [3, 2]), ("count", [11, 10])], 1),
        ("detect ví dụ LeetCode: không khớp", vec![("add", [3, 10]), ("add", [11, 2]), ("add", [3, 2]), ("count", [14, 8])], 0),
        (
            "detect ví dụ LeetCode: thêm trùng nhân đôi",
            vec![("add", [3, 10]), ("add", [11, 2]), ("add", [3, 2]), ("add", [11, 2]), ("count", [11, 10])],
            2,
        ),
        ("detect chưa có điểm nào", vec![("count", [1, 1])], 0),
        ("detect chỉ điểm truy vấn", vec![("add", [5, 5]), ("count", [5, 5])], 0),
        (
            "detect bốn góc trùng nhân chồng",
            vec![
                ("add", [0, 0]), ("add", [0, 0]), ("add", [0, 2]), ("add", [0, 2]),
                ("add", [2, 0]), ("add", [2, 0]), ("add", [2, 2]), ("add", [2, 2]),
                ("count", [0, 0]),
            ],
            8,
        ),
        ("detect thiếu góc", vec![("add", [1, 1]), ("add", [1, 5]), ("count", [1, 1])], 0),
    ];
    let total = total_str_cases + int_cases.len();
    for (name, ops, want) in &int_cases {
        let got = run_detect(ops);
        if got == *want {
            ok += 1;
        } else {
            println!("SAI {}: được {}, cần {}", name, got, want);
        }
    }

    println!("{}/{} ca đúng", ok, total);
}
