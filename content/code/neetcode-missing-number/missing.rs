fn missing_by_scan(nums: &[i32]) -> i32 {
    for candidate in 0..=nums.len() as i32 {
        if !nums.contains(&candidate) {
            return candidate;
        }
    }
    panic!("Expected one missing value");
}

fn missing_by_marker(nums: &[i32]) -> i32 {
    let mut seen = vec![false; nums.len() + 1];
    for &value in nums {
        seen[value as usize] = true;
    }
    seen.iter()
        .position(|&found| !found)
        .expect("Expected one missing value") as i32
}

fn missing_by_sum(nums: &[i32]) -> i32 {
    let n = nums.len() as i32;
    let mut remaining = n * (n + 1) / 2;
    for &value in nums {
        remaining -= value;
    }
    remaining
}

fn missing_number(nums: &[i32]) -> i32 {
    let mut remaining = nums.len() as i32;
    for (i, &value) in nums.iter().enumerate() {
        remaining ^= i as i32 ^ value;
    }
    remaining
}

fn main() {
    let cases: &[(&[i32], i32)] = &[
        (&[0], 1),
        (&[1], 0),
        (&[4, 2, 1, 0], 3),
        (&[3, 2, 1], 0),
        (&[4, 2, 0, 1, 3], 5),
        (&[5, 6, 0, 2, 1, 4], 3),
        (&[2, 0], 1),
    ];
    for &(nums, expected) in cases {
        for solve in [
            missing_by_scan,
            missing_by_marker,
            missing_by_sum,
            missing_number,
        ] {
            assert_eq!(solve(nums), expected, "Case failed: {nums:?}");
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
