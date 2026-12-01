fn reverse_with_copy(s: &mut [char]) {
    let original = s.to_vec();
    let n = s.len();
    for (i, slot) in s.iter_mut().enumerate() {
        *slot = original[n - 1 - i];
    }
}

fn reverse_string(s: &mut [char]) {
    let (mut left, mut end) = (0, s.len());
    while end - left > 1 {
        end -= 1;
        s.swap(left, end);
        left += 1;
    }
}

fn main() {
    let cases = [
        ("r".to_owned(), "r".to_owned()),
        ("zx".into(), "xz".into()),
        ("atlas".into(), "salta".into()),
        ("AaBb".into(), "bBaA".into()),
        ("A 9!".into(), "!9 A".into()),
        ("aaaa".into(), "aaaa".into()),
        (
            "a".repeat(50000) + &"B".repeat(50000),
            "B".repeat(50000) + &"a".repeat(50000),
        ),
    ];
    for (word, expected) in &cases {
        for solve in [reverse_with_copy, reverse_string] {
            let mut s: Vec<char> = word.chars().collect();
            solve(&mut s);
            assert_eq!(s.into_iter().collect::<String>(), *expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
