use std::collections::HashMap;

fn brute(nums: &[i32]) -> i32 {
    for &candidate in nums {
        if nums.iter().filter(|&&value| value == candidate).count() * 2 > nums.len() {
            return candidate;
        }
    }
    panic!("missing majority");
}

fn frequency(nums: &[i32]) -> i32 {
    let mut counts = HashMap::new();
    for &value in nums {
        *counts.entry(value).or_insert(0) += 1;
    }
    counts
        .into_iter()
        .find_map(|(value, count)| (count * 2 > nums.len()).then_some(value))
        .expect("missing majority")
}

fn vote(nums: &[i32]) -> i32 {
    let (mut candidate, mut balance) = (0, 0);
    for &value in nums {
        if balance == 0 {
            candidate = value;
        }
        balance += if value == candidate { 1 } else { -1 };
    }
    candidate
}

fn main() {
    let cases: &[(&[i32], i32)] = &[
        (&[7], 7),
        (&[0, -1, 0, -1, -1], -1),
        (&[9, 8, 7, 9, 9], 9),
        (&[2, 1, 1, 2, 2, 2], 2),
        (&[1000000000, -1000000000, 1000000000], 1000000000),
    ];
    let solvers: [fn(&[i32]) -> i32; 3] = [brute, frequency, vote];
    for solve in solvers {
        for &(value, expected) in cases {
            assert_eq!(solve(value), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
