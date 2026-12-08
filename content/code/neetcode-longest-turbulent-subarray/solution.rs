// LeetCode 978: Longest Turbulent Subarray. Chạy: rustc --edition 2021 -O solution.rs && ./solution
// BEGIN SOLUTION
use std::cmp::Ordering;

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
// a.cmp(&b) trả Ordering (Less, Equal, Greater), so sánh được bằng ==.
fn brute_force(arr: &[i32]) -> usize {
    let n = arr.len();
    let mut best = 1;
    for i in 0..n {
        for j in i + 1..n {
            let c = arr[j].cmp(&arr[j - 1]);
            if c == Ordering::Equal {
                break; // hai số bằng nhau thì không có chiều nào
            }
            if j >= i + 2 && c == arr[j - 1].cmp(&arr[j - 2]) {
                break; // cùng chiều với cặp trước
            }
            best = best.max(j - i + 1);
        }
    }
    best
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
fn up_down(arr: &[i32]) -> usize {
    let (mut up, mut down, mut best) = (1, 1, 1);
    for i in 1..arr.len() {
        match arr[i].cmp(&arr[i - 1]) {
            Ordering::Greater => (up, down) = (down + 1, 1), // bước lên nối sau bước xuống
            Ordering::Less => (up, down) = (1, up + 1),
            Ordering::Equal => (up, down) = (1, 1), // bằng nhau: không đoạn nào vượt qua
        }
        best = best.max(up).max(down);
    }
    best
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
fn max_turbulence_size(arr: &[i32]) -> usize {
    let (mut start, mut best) = (0, 1);
    for i in 1..arr.len() {
        let c = arr[i].cmp(&arr[i - 1]);
        if c == Ordering::Equal {
            start = i; // gãy ở chính i: đoạn mới chỉ có arr[i]
        } else if i >= 2 && c == arr[i - 1].cmp(&arr[i - 2]) {
            start = i - 1; // cùng chiều: giữ cặp cuối
        }
        best = best.max(i - start + 1);
    }
    best
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let cases: Vec<(Vec<i32>, usize)> = vec![
        (vec![9, 4, 2, 10, 7, 8, 8, 1, 9], 5),
        (vec![4, 8, 12, 16], 2),
        (vec![100], 1),
        (vec![5, 5, 5], 1),
        (vec![2, 2, 1], 2),
        (vec![0, 1, 0, 1, 0, 1], 6),
        (vec![1000000000, 0, 1000000000, 0], 4),
    ];
    let mut ok = 0;
    for (arr, expected) in &cases {
        let got = [brute_force(arr), up_down(arr), max_turbulence_size(arr)];
        if got.iter().all(|v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}: {:?}", arr, got);
        }
    }
    // Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
    let mut seed: i64 = 12345;
    let mut rand = || {
        seed = seed * 48271 % 2147483647; // Park-Miller
        seed
    };
    let mut agree = true;
    for _ in 0..500 {
        let n = 1 + rand() % 12;
        let arr: Vec<i32> = (0..n).map(|_| (rand() % 4) as i32).collect();
        let r = brute_force(&arr);
        if up_down(&arr) != r || max_turbulence_size(&arr) != r {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
