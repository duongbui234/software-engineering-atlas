fn simplify_path(path: &str) -> String {
    let mut parts = Vec::new();
    for part in path.split('/') {
        match part {
            "" | "." => {}
            ".." => {
                parts.pop();
            }
            _ => parts.push(part),
        }
    }
    "/".to_owned() + &parts.join("/")
}

fn main() {
    let cases: &[(&str, &str)] = &[
        ("/map//rooms/./north/../", "/map/rooms"),
        ("/../../", "/"),
        ("/", "/"),
        ("/.../x/../....", "/.../...."),
        ("/cup/..hidden/_7", "/cup/..hidden/_7"),
        ("/a//b/../../c/../", "/"),
        ("/alpha/beta", "/alpha/beta"),
    ];
    for &(input, expected) in cases {
        assert_eq!(simplify_path(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
