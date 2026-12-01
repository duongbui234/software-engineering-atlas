use std::collections::HashMap;

fn scan(nums: &[i32], k: i32) -> i32 {
    let mut count = 0;
    for lo in 0..nums.len() {
        let mut sum = 0;
        for &value in &nums[lo..] {
            sum += value;
            if sum == k {
                count += 1;
            }
        }
    }
    count
}

fn subarray_sum(nums: &[i32], k: i32) -> i32 {
    let mut freq = HashMap::from([(0, 1)]);
    let (mut prefix, mut count) = (0, 0);
    for &value in nums {
        prefix += value;
        count += freq.get(&(prefix - k)).copied().unwrap_or(0);
        *freq.entry(prefix).or_insert(0) += 1;
    }
    count
}

fn main() {
    let tests: [(&[i32], i32, i32); 6] = [
        (&[2, -2, 2], 2, 3),
        (&[0, 0, 0], 0, 6),
        (&[7], 0, 0),
        (&[-2, 0, -2], -2, 4),
        (&[7], 7, 1),
        (&[0, 1, 0, 1], 1, 6),
    ];
    for (nums, k, expected) in tests {
        assert_eq!(scan(nums, k), expected);
        assert_eq!(subarray_sum(nums, k), expected);
    }
    println!("{0}/{0} ca đúng", tests.len());
}
