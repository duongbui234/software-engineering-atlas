fn count_by_shift(mut n: u32) -> u32 {
    let mut count = 0;
    while n != 0 {
        count += n & 1;
        n >>= 1;
    }
    count
}

fn hamming_weight(mut n: u32) -> u32 {
    let mut count = 0;
    while n != 0 {
        n &= n - 1;
        count += 1;
    }
    count
}

fn main() {
    let cases = [
        (0, 0),
        (1, 1),
        (3, 2),
        (21, 3),
        (42, 3),
        (1023, 10),
        (1 << 30, 1),
        (i32::MAX as u32, 31),
    ];
    for (n, expected) in cases {
        assert_eq!(count_by_shift(n), expected, "n = {n}");
        assert_eq!(hamming_weight(n), expected, "n = {n}");
    }
    println!("{0}/{0} ca đúng", cases.len());
}
