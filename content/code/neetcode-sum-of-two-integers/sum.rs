fn sum_one_bit_at_a_time(a: i32, b: i32) -> i32 {
    let (mut out, mut carry, mut flag) = (0, 0, 1);
    while flag != 0 {
        let left = i32::from(a & flag != 0);
        let right = i32::from(b & flag != 0);
        let different = left ^ right;
        if different ^ carry != 0 {
            out |= flag;
        }
        carry = (left & right) | (different & carry);
        flag <<= 1;
    }
    out
}

fn get_sum(mut a: i32, mut b: i32) -> i32 {
    while b != 0 {
        let carry = (a & b) << 1;
        a ^= b;
        b = carry;
    }
    a
}

fn main() {
    let cases = [
        (0, 0, 0),
        (5, 3, 8),
        (18, 9, 27),
        (-1, 1, 0),
        (-9, 4, -5),
        (-6, -13, -19),
        (-1000, -1000, -2000),
        (1000, 1000, 2000),
        (511, 1, 512),
        (0, -23, -23),
    ];
    for (a, b, expected) in cases {
        for solve in [sum_one_bit_at_a_time, get_sum] {
            assert_eq!(solve(a, b), expected, "{a}, {b}");
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
