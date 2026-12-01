fn render(mut digits: Vec<u32>) -> String {
    while digits.len() > 1 && digits.last() == Some(&0) {
        digits.pop();
    }
    digits
        .iter()
        .rev()
        .map(|&d| char::from(b'0' + d as u8))
        .collect()
}

fn multiply_rows(a: &str, b: &str) -> String {
    let (x, y) = if a.len() >= b.len() { (a, b) } else { (b, a) };
    let mut total = vec![0; x.len() + y.len()];
    for (i, factor) in y.bytes().rev().enumerate() {
        let mut row = vec![0; total.len()];
        let factor = u32::from(factor - b'0');
        let mut carry = 0;
        for (j, digit) in x.bytes().rev().enumerate() {
            let value = u32::from(digit - b'0') * factor + carry;
            row[i + j] = value % 10;
            carry = value / 10;
        }
        row[i + x.len()] = carry;

        carry = 0;
        for (k, digit) in row.into_iter().enumerate() {
            let value = total[k] + digit + carry;
            total[k] = value % 10;
            carry = value / 10;
        }
    }
    render(total)
}

fn multiply_columns(a: &str, b: &str) -> String {
    let mut digits = vec![0; a.len() + b.len()];
    for (i, left) in a.bytes().rev().enumerate() {
        let left = u32::from(left - b'0');
        for (j, right) in b.bytes().rev().enumerate() {
            digits[i + j] += left * u32::from(right - b'0');
        }
    }
    for k in 0..digits.len() - 1 {
        digits[k + 1] += digits[k] / 10;
        digits[k] %= 10;
    }
    render(digits)
}

fn main() {
    let nines = "9".repeat(200);
    let square = format!("{}8{}1", "9".repeat(199), "0".repeat(199));
    let cases = [
        ("41", "27", "1107"),
        ("56", "9", "504"),
        ("9", "56", "504"),
        ("0", "300", "0"),
        ("1", "7000", "7000"),
        ("98", "97", "9506"),
        (&nines, &nines, &square),
    ];
    for (a, b, expected) in cases {
        assert_eq!(multiply_rows(a, b), expected, "{a} × {b}");
        assert_eq!(multiply_columns(a, b), expected, "{a} × {b}");
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
