fn plus_one_full(digits: &[i32]) -> Vec<i32> {
    let mut result = vec![0; digits.len() + 1];
    let mut carry = 1;
    for i in (0..digits.len()).rev() {
        let sum = digits[i] + carry;
        result[i + 1] = sum % 10;
        carry = sum / 10;
    }
    result[0] = carry;
    if carry == 0 {
        result.remove(0);
    }
    result
}

fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {
    for digit in digits.iter_mut().rev() {
        if *digit < 9 {
            *digit += 1;
            return digits;
        }
        *digit = 0;
    }
    digits.push(0);
    digits[0] = 1;
    digits
}

fn main() {
    let mut power_of_ten = vec![0; 100];
    power_of_ten[0] = 1;
    let mut after_power = power_of_ten.clone();
    after_power[99] = 1;
    let mut next_power = vec![0; 101];
    next_power[0] = 1;
    let cases = [
        (vec![0], vec![1]),
        (vec![8], vec![9]),
        (vec![1, 2, 9, 9], vec![1, 3, 0, 0]),
        (vec![9, 0, 9], vec![9, 1, 0]),
        (vec![9], vec![1, 0]),
        (vec![9; 100], next_power),
        (power_of_ten, after_power),
    ];
    for (digits, want) in &cases {
        assert_eq!(plus_one_full(digits), *want);
        assert_eq!(plus_one(digits.clone()), *want);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
