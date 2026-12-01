use std::collections::HashSet;

fn single_by_scan(nums: &[i32]) -> i32 {
    for (i, &value) in nums.iter().enumerate() {
        let paired = nums
            .iter()
            .enumerate()
            .any(|(j, &other)| i != j && value == other);
        if !paired {
            return value;
        }
    }
    panic!("Expected one unpaired value");
}

fn single_by_set(nums: &[i32]) -> i32 {
    let mut unpaired = HashSet::new();
    for &value in nums {
        if !unpaired.remove(&value) {
            unpaired.insert(value);
        }
    }
    *unpaired.iter().next().expect("Expected one unpaired value")
}

fn single_number(nums: &[i32]) -> i32 {
    let mut remaining = 0;
    for &value in nums {
        remaining ^= value;
    }
    remaining
}

fn main() {
    let cases: &[(&[i32], i32)] = &[
        (&[-7], -7),
        (&[0, 6, 6], 0),
        (&[11, -4, 11, 5, 5], -4),
        (&[-2, -2, 9, 3, 3], 9),
        (&[1, -30000, 1], -30000),
        (&[-30000, 0, 30000, 0, -30000], 30000),
    ];
    for &(nums, expected) in cases {
        for solve in [single_by_scan, single_by_set, single_number] {
            assert_eq!(solve(nums), expected, "Case failed: {nums:?}");
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
