use std::collections::HashMap;

fn brute(nums: &[i32]) -> Vec<i32> {
    let mut result = Vec::new();
    for &candidate in nums {
        if !result.contains(&candidate)
            && nums.iter().filter(|&&value| value == candidate).count() * 3 > nums.len()
        {
            result.push(candidate);
        }
    }
    result
}

fn frequency(nums: &[i32]) -> Vec<i32> {
    let mut counts = HashMap::new();
    for &value in nums {
        *counts.entry(value).or_insert(0) += 1;
    }
    counts
        .into_iter()
        .filter_map(|(value, count)| (count * 3 > nums.len()).then_some(value))
        .collect()
}

fn vote(nums: &[i32]) -> Vec<i32> {
    let (mut first, mut second, mut a, mut b) = (0, 0, 0, 0);
    for &value in nums {
        if a > 0 && value == first {
            a += 1;
        } else if b > 0 && value == second {
            b += 1;
        } else if a == 0 {
            first = value;
            a = 1;
        } else if b == 0 {
            second = value;
            b = 1;
        } else {
            a -= 1;
            b -= 1;
        }
    }

    let mut result = Vec::new();
    for (candidate, balance) in [(first, a), (second, b)] {
        if balance > 0 && nums.iter().filter(|&&value| value == candidate).count() * 3 > nums.len()
        {
            result.push(candidate);
        }
    }
    result
}

fn main() {
    let cases: &[(&[i32], &[i32])] = &[
        (&[0], &[0]),
        (&[0, -4], &[-4, 0]),
        (&[5, 6, 7], &[]),
        (&[1, 2, 3, 4, 5, 6, 7], &[]),
        (&[2, 2, 1, 7, 8, 9], &[]),
        (&[0, 1, 3, 0, 1, 0, 1], &[0, 1]),
        (&[-6, -6, 8, 3, 4, 1, 2, -6], &[-6]),
        (&[5, 5, 6, 7, 6, 8], &[]),
    ];
    let solvers: [fn(&[i32]) -> Vec<i32>; 3] = [brute, frequency, vote];
    for solve in solvers {
        for &(value, expected) in cases {
            let mut result = solve(value);
            result.sort_unstable();
            assert_eq!(result, expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
