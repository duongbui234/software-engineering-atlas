fn reverse_string(n: i32) -> i32 {
    let word: String = format!("{n:032b}").chars().rev().collect();
    u32::from_str_radix(&word, 2).unwrap() as i32
}

fn reverse_bits(n: i32) -> i32 {
    let (mut word, mut reversed) = (n as u32, 0);
    for _ in 0..32 {
        reversed = (reversed << 1) | (word & 1);
        word >>= 1;
    }
    reversed as i32
}

fn reverse_groups(n: i32) -> i32 {
    let mut word = n as u32;
    word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1);
    word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2);
    word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
    word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
    ((word >> 16) | (word << 16)) as i32
}

fn main() {
    let cases = [
        (0, 0),
        (2, 0x40000000),
        (6, 0x60000000),
        (0x40000000, 2),
        (0x7ffffffe, 0x7ffffffe),
        (0x01020304, 0x20c04080),
        (0x55555554, 0x2aaaaaaa),
    ];
    for (n, expected) in cases {
        for solve in [reverse_string, reverse_bits, reverse_groups] {
            assert_eq!(solve(n), expected, "{n}");
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
