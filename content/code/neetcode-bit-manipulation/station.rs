fn single_number(nums: &[i32]) -> i32 {
    nums.iter().fold(0, |result, &n| result ^ n)
}

fn missing_number(nums: &[usize]) -> usize {
    let mut result = nums.len();
    for (i, &n) in nums.iter().enumerate() {
        result ^= i ^ n;
    }
    result
}

fn hamming_weight(mut n: u32) -> u32 {
    let mut count = 0;
    while n != 0 {
        n &= n - 1;
        count += 1;
    }
    count
}

fn count_bits(n: usize) -> Vec<u32> {
    let mut counts = vec![0; n + 1];
    for i in 1..=n {
        counts[i] = 1 + counts[i & (i - 1)];
    }
    counts
}

fn reverse_bits(mut n: u32) -> u32 {
    let mut result = 0;
    for _ in 0..32 {
        result = (result << 1) | (n & 1);
        n >>= 1;
    }
    result
}

fn get_sum(a: i32, b: i32) -> i32 {
    let (mut a, mut b) = (a as u32, b as u32);
    while b != 0 {
        let carry = (a & b) << 1;
        a ^= b;
        b = carry;
    }
    a as i32
}

fn main() {
    assert_eq!(single_number(&[4, -7, 8, 4, 8]), -7);
    assert_eq!(single_number(&[0, 6, 6]), 0);
    assert_eq!(missing_number(&[4, 1, 0, 3]), 2);
    assert_eq!(missing_number(&[1]), 0);
    assert_eq!(missing_number(&[0]), 1);
    assert_eq!(hamming_weight(44), 3);
    assert_eq!(hamming_weight(2147483647), 31);
    assert_eq!(hamming_weight(0), 0);
    assert_eq!(count_bits(5), vec![0, 1, 1, 2, 1, 2]);
    assert_eq!(count_bits(0), vec![0]);
    assert_eq!(reverse_bits(6), 1610612736);
    assert_eq!(reverse_bits(1), 2147483648);
    assert_eq!(reverse_bits(0), 0);
    assert_eq!(get_sum(7, 1), 8);
    assert_eq!(get_sum(-1, 1), 0);
    assert_eq!(get_sum(-28, -3), -31);
    println!("16/16 ca đúng");
}
