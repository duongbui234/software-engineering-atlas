// LeetCode 918: Maximum Sum Circular Subarray. Chạy: rustc --edition 2021 -O solution.rs && ./solution
// BEGIN SOLUTION
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
fn brute_force(nums: &[i32]) -> i32 {
    let n = nums.len();
    let mut best = i32::MIN;
    for start in 0..n {
        let mut sum = 0;
        for len in 1..=n {
            sum += nums[(start + len - 1) % n];
            best = best.max(sum);
        }
    }
    best
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
fn prefix_suffix(nums: &[i32]) -> i32 {
    let n = nums.len();
    let (mut run, mut best) = (nums[0], nums[0]); // Kadane thường cho đoạn không vòng
    for &x in &nums[1..] {
        run = if run < 0 { x } else { run + x };
        best = best.max(run);
    }
    let mut left_max = vec![0; n]; // left_max[i] = tổng tiền tố lớn nhất trong nums[0..i]
    let mut prefix = nums[0];
    left_max[0] = prefix;
    for i in 1..n {
        prefix += nums[i];
        left_max[i] = left_max[i - 1].max(prefix);
    }
    let mut suffix = 0;
    for j in (1..n).rev() {
        suffix += nums[j]; // tổng nums[j..n-1]
        best = best.max(suffix + left_max[j - 1]);
    }
    best
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
fn max_subarray_sum_circular(nums: &[i32]) -> i32 {
    let mut total = 0;
    let (mut cur_max, mut best_max) = (0, nums[0]);
    let (mut cur_min, mut best_min) = (0, nums[0]);
    for &x in nums {
        cur_max = (cur_max + x).max(x);
        best_max = best_max.max(cur_max);
        cur_min = (cur_min + x).min(x);
        best_min = best_min.min(cur_min);
        total += x;
    }
    // Toàn số âm: best_min là cả mảng, total - best_min = 0 ứng với đoạn rỗng, không hợp lệ.
    if best_max < 0 {
        return best_max;
    }
    best_max.max(total - best_min)
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let cases: Vec<(Vec<i32>, i32)> = vec![
        (vec![1, -2, 3, -2], 3),
        (vec![5, -3, 5], 10),
        (vec![-3, -2, -3], -2),
        (vec![3, -1, 2, -1], 4),
        (vec![3, -2, 2, -3], 3),
        (vec![-2], -2),
        (vec![8, -1, -9, 4, 5], 17),
    ];
    let mut ok = 0;
    for (nums, expected) in &cases {
        let got = [brute_force(nums), prefix_suffix(nums), max_subarray_sum_circular(nums)];
        if got.iter().all(|v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}: {:?}", nums, got);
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
        let nums: Vec<i32> = (0..n).map(|_| (rand() % 21 - 10) as i32).collect();
        let r = brute_force(&nums);
        if prefix_suffix(&nums) != r || max_subarray_sum_circular(&nums) != r {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
