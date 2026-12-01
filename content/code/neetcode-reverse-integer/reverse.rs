fn reverse_text(x: i32) -> i32 {
    let text = x.to_string();
    let reversed: String = text.trim_start_matches('-').chars().rev().collect();
    let digits = reversed.trim_start_matches('0');
    let limit = if x < 0 { "2147483648" } else { "2147483647" };
    if digits.is_empty() || (digits.len() == limit.len() && digits > limit) {
        return 0;
    }
    let signed = if x < 0 {
        format!("-{digits}")
    } else {
        digits.to_owned()
    };
    signed.parse::<i32>().expect("value fits i32")
}

fn reverse_digits(mut x: i32) -> i32 {
    let mut acc = 0;
    while x != 0 {
        let digit = x % 10;
        x /= 10;
        if acc > 214748364 || (acc == 214748364 && digit > 7) {
            return 0;
        }
        if acc < -214748364 || (acc == -214748364 && digit < -8) {
            return 0;
        }
        acc = acc * 10 + digit;
    }
    acc
}

fn main() {
    let cases = [
        (72, 27),
        (-907, -709),
        (32000, 23),
        (-4600, -64),
        (0, 0),
        (-2147483648, 0),
        (2147483647, 0),
        (1463847412, 2147483641),
        (-1463847412, -2147483641),
        (1563847412, 0),
        (-1563847412, 0),
        (1000000003, 0),
    ];
    for (x, want) in cases {
        assert_eq!(reverse_text(x), want, "{x}");
        assert_eq!(reverse_digits(x), want, "{x}");
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
