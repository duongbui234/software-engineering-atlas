fn merge_by_index(a: &str, b: &str) -> String {
    let mut out = String::with_capacity(a.len() + b.len());
    for i in 0..a.len().max(b.len()) {
        if let Some(&byte) = a.as_bytes().get(i) {
            out.push(char::from(byte));
        }
        if let Some(&byte) = b.as_bytes().get(i) {
            out.push(char::from(byte));
        }
    }
    out
}

fn merge_alternately(a: &str, b: &str) -> String {
    let mut out = String::with_capacity(a.len() + b.len());
    let paired = a.len().min(b.len());
    for (&first, &second) in a.as_bytes()[..paired].iter().zip(&b.as_bytes()[..paired]) {
        out.push(char::from(first));
        out.push(char::from(second));
    }
    out.push_str(&a[paired..]);
    out.push_str(&b[paired..]);
    out
}

fn main() {
    let cases = [
        ("xy".to_owned(), "ab".to_owned(), "xayb".to_owned()),
        ("sun".into(), "t".into(), "stun".into()),
        ("e".into(), "fg".into(), "efg".into()),
        ("q".into(), "r".into(), "qr".into()),
        ("aaa".into(), "bb".into(), "ababa".into()),
        ("a".repeat(100), "b".repeat(100), "ab".repeat(100)),
    ];
    for (a, b, expected) in &cases {
        assert_eq!(merge_by_index(a, b), *expected);
        assert_eq!(merge_alternately(a, b), *expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
