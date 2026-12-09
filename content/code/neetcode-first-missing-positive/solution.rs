// LeetCode 41: First Missing Positive.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/first_missing && /tmp/first_missing
use std::collections::HashSet;

// BEGIN SOLUTION
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
fn first_missing_sort(nums: &[i32]) -> i32 {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut want = 1;
    for v in a {
        if v == want {
            want += 1;
        }
    }
    want
}

// Cách 2: tập băm. Bỏ hết số vào HashSet rồi hỏi 1, 2, 3… tới n + 1.
fn first_missing_set(nums: &[i32]) -> i32 {
    let seen: HashSet<i32> = nums.iter().copied().collect();
    let mut want = 1;
    while seen.contains(&want) {
        want += 1;
    }
    want
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
fn first_missing_positive(nums: &mut Vec<i32>) -> i32 {
    let n = nums.len();
    for i in 0..n {
        // so với n bằng i64 để không ép một số âm sang usize
        while nums[i] >= 1 && (nums[i] as i64) <= n as i64 && nums[nums[i] as usize - 1] != nums[i] {
            let j = nums[i] as usize - 1;
            nums.swap(i, j); // swap của slice, không cần biến tạm
        }
    }
    for i in 0..n {
        if nums[i] != i as i32 + 1 {
            return i as i32 + 1;
        }
    }
    n as i32 + 1
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
fn first_missing_sign(nums: &mut Vec<i32>) -> i32 {
    let n = nums.len() as i32;
    for x in nums.iter_mut() {
        if *x <= 0 || *x > n {
            *x = n + 1;
        }
    }
    for i in 0..nums.len() {
        let v = nums[i].abs();
        if v <= n {
            let k = (v - 1) as usize;
            nums[k] = -nums[k].abs();
        }
    }
    for (i, &x) in nums.iter().enumerate() {
        if x > 0 {
            return i as i32 + 1;
        }
    }
    n + 1
}
// END SOLUTION

fn run_all(nums: &[i32]) -> [i32; 4] {
    [
        first_missing_sort(nums),
        first_missing_set(nums),
        first_missing_positive(&mut nums.to_vec()),
        first_missing_sign(&mut nums.to_vec()),
    ]
}

fn main() {
    let cases: Vec<(Vec<i32>, i32)> = vec![
        (vec![1, 2, 0], 3),
        (vec![3, 4, -1, 1], 2),
        (vec![7, 8, 9, 11, 12], 1),
        (vec![1], 2),
        (vec![2], 1),
        (vec![1, 1], 2),
        (vec![2, 2, 2, 1], 3),
        (vec![-5, -3, 0], 1),
        (vec![5, 4, 3, 2, 1], 6),
        (vec![2147483647, -2147483648, 1], 2),
    ];
    let mut ok = 0;
    for (nums, expected) in &cases {
        let got = run_all(nums);
        if got.iter().all(|g| g == expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}: {:?}", nums, got);
        }
    }
    // Ca 11: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    let mut agree = true;
    for _ in 0..500 {
        let n = 1 + rand(12);
        let nums: Vec<i32> = (0..n).map(|_| (rand(16) - 3) as i32).collect();
        let got = run_all(&nums);
        if got.iter().any(|g| *g != got[0]) {
            agree = false;
            println!("lệch ở {:?}", nums);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
