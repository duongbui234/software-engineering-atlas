use std::collections::HashSet;

fn sum(a: &[i32], i: usize, j: usize, lo: usize, hi: usize) -> i64 {
    i64::from(a[i]) + i64::from(a[j]) + i64::from(a[lo]) + i64::from(a[hi])
}

fn brute(nums: &[i32], target: i32) -> Vec<[i32; 4]> {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut distinct = HashSet::new();
    for i in 0..a.len() {
        for j in i + 1..a.len() {
            for lo in j + 1..a.len() {
                for hi in lo + 1..a.len() {
                    if sum(&a, i, j, lo, hi) == i64::from(target) {
                        distinct.insert([a[i], a[j], a[lo], a[hi]]);
                    }
                }
            }
        }
    }
    distinct.into_iter().collect()
}

fn four_sum(nums: &[i32], target: i32) -> Vec<[i32; 4]> {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut out = Vec::new();
    for i in 0..a.len().saturating_sub(3) {
        if i > 0 && a[i] == a[i - 1] {
            continue;
        }
        for j in i + 1..a.len().saturating_sub(2) {
            if j > i + 1 && a[j] == a[j - 1] {
                continue;
            }
            let (mut lo, mut hi) = (j + 1, a.len() - 1);
            while lo < hi {
                let total = sum(&a, i, j, lo, hi);
                if total < i64::from(target) {
                    lo += 1;
                } else if total > i64::from(target) {
                    hi -= 1;
                } else {
                    out.push([a[i], a[j], a[lo], a[hi]]);
                    lo += 1;
                    hi -= 1;
                    while lo < hi && a[lo] == a[lo - 1] {
                        lo += 1;
                    }
                    while lo < hi && a[hi] == a[hi + 1] {
                        hi -= 1;
                    }
                }
            }
        }
    }
    out
}

fn main() {
    let tests: [(&[i32], i32, &[[i32; 4]]); 7] = [
        (
            &[3, 0, 1, -1, 2, -2],
            2,
            &[[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]],
        ),
        (&[1, 1, 1, 1, 1], 4, &[[1, 1, 1, 1]]),
        (&[1, 2, 3], 6, &[]),
        (
            &[1000000000, 1000000000, 1000000000, 1000000000],
            -294967296,
            &[],
        ),
        (
            &[-1000000000, -1000000000, -1000000000, -1000000000],
            294967296,
            &[],
        ),
        (
            &[-1000000000, 1000000000, -1000000000, 1000000000],
            0,
            &[[-1000000000, -1000000000, 1000000000, 1000000000]],
        ),
        (&[1, 1, 2, 2, 3, 3], 8, &[[1, 1, 3, 3], [1, 2, 2, 3]]),
    ];
    for (nums, target, expected) in tests {
        let mut first = brute(nums, target);
        let mut second = four_sum(nums, target);
        let mut expected = expected.to_vec();
        first.sort_unstable();
        second.sort_unstable();
        expected.sort_unstable();
        assert_eq!(first, expected);
        assert_eq!(second, expected);
    }
    println!("{0}/{0} ca đúng", tests.len());
}
