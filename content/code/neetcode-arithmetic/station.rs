fn digit_square_sum(mut n: i32) -> i32 {
    let mut sum = 0;
    while n > 0 {
        let digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    sum
}

fn is_happy(n: i32) -> bool {
    let (mut slow, mut fast) = (n, n);
    loop {
        slow = digit_square_sum(slow);
        fast = digit_square_sum(digit_square_sum(fast));
        if slow == fast {
            return slow == 1;
        }
    }
}

fn plus_one(mut digits: Vec<u8>) -> Vec<u8> {
    for digit in digits.iter_mut().rev() {
        if *digit < 9 {
            *digit += 1;
            return digits;
        }
        *digit = 0;
    }
    digits.insert(0, 1);
    digits
}

fn power(mut base: f64, n: i32) -> f64 {
    let mut exponent = i64::from(n);
    if exponent < 0 {
        base = 1.0 / base;
        exponent = -exponent;
    }
    let mut result = 1.0;
    while exponent > 0 {
        if exponent % 2 == 1 {
            result *= base;
        }
        exponent /= 2;
        if exponent > 0 {
            base *= base;
        }
    }
    result
}

fn multiply(a: &str, b: &str) -> String {
    let mut columns = vec![0_u32; a.len() + b.len()];
    for (i, left) in a.bytes().enumerate() {
        for (j, right) in b.bytes().enumerate() {
            columns[i + j + 1] += u32::from(left - b'0') * u32::from(right - b'0');
        }
    }
    for i in (1..columns.len()).rev() {
        columns[i - 1] += columns[i] / 10;
        columns[i] %= 10;
    }
    let first = columns
        .iter()
        .position(|&digit| digit != 0)
        .unwrap_or(columns.len() - 1);
    columns[first..]
        .iter()
        .map(|&digit| char::from(b'0' + digit as u8))
        .collect()
}

fn reverse(mut n: i32) -> i32 {
    let mut result = 0;
    while n != 0 {
        let digit = n % 10;
        n /= 10;
        if result > 214748364
            || (result == 214748364 && digit > 7)
            || result < -214748364
            || (result == -214748364 && digit < -8)
        {
            return 0;
        }
        result = result * 10 + digit;
    }
    result
}

fn main() {
    assert!(is_happy(7));
    assert!(!is_happy(2));
    assert_eq!(plus_one(vec![2, 9, 9]), vec![3, 0, 0]);
    assert_eq!(plus_one(vec![9, 9]), vec![1, 0, 0]);
    assert_eq!(power(2.0, -3), 0.125);
    assert_eq!(power(-1.0, i32::MIN), 1.0);
    assert_eq!(multiply("23", "47"), "1081");
    assert_eq!(multiply("0", "88"), "0");
    assert_eq!(reverse(-1200), -21);
    assert_eq!(reverse(1534236469), 0);
    assert_eq!(reverse(-2147483412), -2143847412);
    println!("11/11 ca đúng");
}
