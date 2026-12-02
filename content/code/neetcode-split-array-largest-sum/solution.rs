fn prefix_sums(nums: &[i32]) -> Vec<i32> {
    let mut prefix = Vec::with_capacity(nums.len() + 1);
    prefix.push(0);
    for &value in nums {
        prefix.push(prefix.last().unwrap() + value);
    }
    prefix
}

fn split_brute(nums: &[i32], k: usize) -> i32 {
    fn first_cut(prefix: &[i32], start: usize, groups: usize) -> i32 {
        let n = prefix.len() - 1;
        if groups == 1 {
            return prefix[n] - prefix[start];
        }
        let mut best = i32::MAX;
        for end in start + 1..=n - groups + 1 {
            let head = prefix[end] - prefix[start];
            best = best.min(head.max(first_cut(prefix, end, groups - 1)));
        }
        best
    }
    first_cut(&prefix_sums(nums), 0, k)
}

fn split_dp(nums: &[i32], k: usize) -> i32 {
    let n = nums.len();
    let prefix = prefix_sums(nums);
    let mut previous = prefix.clone();
    for groups in 2..=k {
        let mut current = vec![i32::MAX; n + 1];
        for end in groups..=n {
            for cut in groups - 1..end {
                let last = prefix[end] - prefix[cut];
                current[end] = current[end].min(previous[cut].max(last));
            }
        }
        previous = current;
    }
    previous[n]
}

fn fits(nums: &[i32], k: usize, limit: i32) -> bool {
    let (mut groups, mut sum) = (1, 0);
    for &value in nums {
        if sum + value > limit {
            groups += 1;
            if groups > k {
                return false;
            }
            sum = 0;
        }
        sum += value;
    }
    true
}

fn split_array(nums: &[i32], k: usize) -> i32 {
    let mut lo = *nums.iter().max().unwrap();
    let mut hi = nums.iter().sum();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if fits(nums, k, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn main() {
    let cases: &[(&[i32], usize, i32)] = &[
        (&[7, 0, 4, 5, 2], 4, 7),
        (&[8, 2, 5, 3], 2, 10),
        (&[0, 0, 0], 3, 0),
        (&[7], 1, 7),
        (&[1, 2, 6, 1], 2, 7),
        (&[5, 1, 0, 4, 2], 1, 12),
        (&[5, 1, 0, 4, 2], 5, 5),
        (&[2, 2, 2, 2, 2], 2, 6),
    ];
    for &(nums, k, expected) in cases {
        assert_eq!(split_brute(nums, k), expected);
        assert_eq!(split_dp(nums, k), expected);
        assert_eq!(split_array(nums, k), expected);
    }
    assert_eq!(split_array(&vec![1_000_000; 1000], 50), 20_000_000);
    println!("{0}/{0} ca đúng", cases.len() + 1);
}
