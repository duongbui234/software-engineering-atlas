fn count_bits_by_shift(n: usize) -> Vec<i32> {
    let mut counts = vec![0; n + 1];
    for (i, count) in counts.iter_mut().enumerate().skip(1) {
        let mut bits = i;
        while bits != 0 {
            *count += (bits & 1) as i32;
            bits >>= 1;
        }
    }
    counts
}

fn count_bits(n: usize) -> Vec<i32> {
    let mut counts = vec![0; n + 1];
    for i in 1..=n {
        counts[i] = counts[i >> 1] + (i & 1) as i32;
    }
    counts
}

fn main() {
    let cases = [0_usize, 1, 3, 6, 7, 8, 16, 100000];
    for n in cases {
        let expected: Vec<i32> = (0..=n).map(|i| i.count_ones() as i32).collect();
        assert_eq!(count_bits_by_shift(n), expected, "n = {n}");
        assert_eq!(count_bits(n), expected, "n = {n}");
    }
    println!("{0}/{0} ca đúng", cases.len());
}
