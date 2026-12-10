// LeetCode 1929: Concatenation of Array.
// Chạy: rustc --edition 2021 -O solution.rs -o concat && ./concat

// BEGIN SOLUTION
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: hàm có sẵn. repeat(2) chép slice hai lần vào một Vec mới.
fn concat_builtin(nums: &[i32]) -> Vec<i32> {
    nums.repeat(2)
}

// Cách 2: push từng phần tử vào Vec rỗng đang lớn dần, hai lượt.
fn concat_push(nums: &[i32]) -> Vec<i32> {
    let mut ans = Vec::new();
    for _ in 0..2 {
        for &x in nums {
            ans.push(x);
        }
    }
    ans
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
fn concat_index(nums: &[i32]) -> Vec<i32> {
    let n = nums.len();
    let mut ans = vec![0; 2 * n];
    for i in 0..n {
        ans[i] = nums[i];
        ans[i + n] = nums[i];
    }
    ans
}

// Cùng ý cấp phát trước, nhưng để Vec tự chép: with_capacity rồi extend_from_slice.
fn concat_capacity(nums: &[i32]) -> Vec<i32> {
    let mut ans = Vec::with_capacity(2 * nums.len());
    ans.extend_from_slice(nums);
    ans.extend_from_slice(nums);
    ans
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
fn repeat_k(nums: &[i32], k: usize) -> Vec<i32> {
    let n = nums.len();
    (0..k * n).map(|j| nums[j % n]).collect()
}
// END SOLUTION

fn is_concat(nums: &[i32], ans: &[i32], k: usize) -> bool {
    let n = nums.len();
    ans.len() == k * n && (0..k * n).all(|j| ans[j] == nums[j % n])
}

fn main() {
    let mut seed: i64 = 1929;
    let mut rnd = |lo: i64, hi: i64| -> i64 {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        lo + seed % (hi - lo + 1)
    };
    let mut cases: Vec<Vec<i32>> = vec![vec![1, 2, 1], vec![1, 3, 2, 1], vec![7], vec![1000, 1, 1000]];
    for _ in 0..10 {
        let n = rnd(1, 1000);
        cases.push((0..n).map(|_| rnd(1, 1000) as i32).collect());
    }
    let mut ok = 0;
    for nums in &cases {
        let cap = concat_capacity(nums);
        let good = is_concat(nums, &concat_builtin(nums), 2)
            && is_concat(nums, &concat_push(nums), 2)
            && is_concat(nums, &concat_index(nums), 2)
            && is_concat(nums, &cap, 2)
            && cap.capacity() >= 2 * nums.len()
            && is_concat(nums, &repeat_k(nums, 2), 2)
            && is_concat(nums, &repeat_k(nums, 3), 3);
        if good {
            ok += 1;
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
