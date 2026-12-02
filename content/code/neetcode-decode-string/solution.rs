fn decode_string(s: &str) -> String {
    let mut frames: Vec<(String, usize)> = Vec::new();
    let mut text = String::new();
    let mut count = 0;
    for ch in s.bytes() {
        match ch {
            b'0'..=b'9' => count = count * 10 + usize::from(ch - b'0'),
            b'[' => {
                frames.push((std::mem::take(&mut text), count));
                count = 0;
            }
            b']' => {
                let (mut parent, repeat) = frames.pop().expect("matched bracket");
                for _ in 0..repeat {
                    parent.push_str(&text);
                }
                text = parent;
            }
            _ => text.push(char::from(ch)),
        }
    }
    text
}

fn main() {
    let cases: &[(&str, &str)] = &[
        ("2[x3[y]]z", "xyyyxyyyz"),
        ("a12[b]c", "abbbbbbbbbbbbc"),
        ("3[ab]2[z]m", "abababzzm"),
        ("leaf", "leaf"),
        ("1[1[x]]", "x"),
        ("2[a2[b]c]", "abbcabbc"),
        ("10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"),
    ];
    for &(input, expected) in cases {
        assert_eq!(decode_string(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
