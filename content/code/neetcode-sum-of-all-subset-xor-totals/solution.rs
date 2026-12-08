// LeetCode 1863: Sum of All Subset XOR Totals.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/xs && /tmp/xs

// BEGIN SOLUTION
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// cur là XOR của tập đó, nên cộng cur ở mọi nút.
fn xor_sum_backtrack(nums: &[i32]) -> i32 {
    // Closure trong Rust không tự gọi lại được, nên dùng một hàm lồng.
    fn walk(nums: &[i32], start: usize, cur: i32) -> i32 {
        let mut total = cur; // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for i in start..nums.len() {
            total += walk(nums, i + 1, cur ^ nums[i]); // cur là số, truyền giá trị nên không cần gỡ
        }
        total
    }
    walk(nums, 0, 0)
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
fn xor_sum_bitmask(nums: &[i32]) -> i32 {
    let n = nums.len();
    let mut total = 0;
    for mask in 0u32..(1 << n) {
        let mut x = 0;
        for j in 0..n {
            if mask & (1 << j) != 0 {
                x ^= nums[j];
            }
        }
        total += x;
    }
    total
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
fn subset_xor_sum(nums: &[i32]) -> i32 {
    let or = nums.iter().fold(0, |acc, &x| acc | x);
    or << (nums.len() - 1)
}
// END SOLUTION

// ---- kiểm tra
fn main() {
    let cases: Vec<(Vec<i32>, i32)> = vec![
        (vec![1, 3], 6),
        (vec![5, 1, 6], 28),
        (vec![3, 4, 5, 6, 7, 8], 480),
        (vec![7], 7),
        (vec![0, 0, 0], 0),
        (vec![20; 12], 20 * 2048),
    ];
    let mut ok = 0;
    for (nums, expected) in &cases {
        let got = [xor_sum_backtrack(nums), xor_sum_bitmask(nums), subset_xor_sum(nums)];
        if got.iter().all(|v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}: {:?}", nums, got);
        }
    }
    // Ca 7: ba cách khớp nhau trên 12 mảng dựng sẵn, dài 1..12, giá trị 0..20.
    let mut agree = true;
    for n in 1..=12usize {
        let nums: Vec<i32> = (0..n).map(|i| ((i * 7 + n * 3) % 21) as i32).collect();
        let a = xor_sum_backtrack(&nums);
        if xor_sum_bitmask(&nums) != a || subset_xor_sum(&nums) != a {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
