fn is_palindrome(s: &[u8]) -> bool {
    s.iter()
        .zip(s.iter().rev())
        .take(s.len() / 2)
        .all(|(a, b)| a == b)
}

fn brute(s: &str) -> bool {
    if is_palindrome(s.as_bytes()) {
        return true;
    }
    for i in 0..s.len() {
        let shorter = [&s[..i], &s[i + 1..]].concat();
        if is_palindrome(shorter.as_bytes()) {
            return true;
        }
    }
    false
}

fn valid_palindrome(s: &str) -> bool {
    let s = s.as_bytes();
    let (mut left, mut end) = (0, s.len());
    while left + 1 < end && s[left] == s[end - 1] {
        left += 1;
        end -= 1;
    }
    left + 1 >= end || is_palindrome(&s[left + 1..end]) || is_palindrome(&s[left..end - 1])
}

fn main() {
    let cases: &[(&str, bool)] = &[
        ("x", true),
        ("abba", true),
        ("abxba", true),
        ("baa", true),
        ("aabb", false),
        ("raceacar", true),
        ("aab", true),
        ("aebadda", false),
        ("abbad", true),
        ("abddbaq", true),
    ];
    let solvers: [fn(&str) -> bool; 2] = [brute, valid_palindrome];
    for solve in solvers {
        for &(value, expected) in cases {
            assert_eq!(solve(value), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
