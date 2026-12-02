fn scan(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut reachable = vec![false; s.len()];
    reachable[0] = true;
    for i in low..s.len() {
        if s[i] == b'0' {
            reachable[i] = reachable[i.saturating_sub(high)..=i - low].contains(&true);
        }
    }
    reachable[s.len() - 1]
}

fn frontier(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut queue = vec![0];
    let (mut head, mut scanned) = (0, 0);
    while head < queue.len() {
        let i = queue[head];
        head += 1;
        if i == s.len() - 1 {
            return true;
        }
        let end = (s.len() - 1).min(i + high);
        for j in (i + low).max(scanned + 1)..=end {
            if s[j] == b'0' {
                queue.push(j);
            }
        }
        scanned = end;
    }
    false
}

fn window(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut reachable = vec![false; s.len()];
    reachable[0] = true;
    let mut count = 0;
    for i in 1..s.len() {
        if i >= low && reachable[i - low] {
            count += 1;
        }
        if i > high && reachable[i - high - 1] {
            count -= 1;
        }
        reachable[i] = s[i] == b'0' && count > 0;
    }
    reachable[s.len() - 1]
}

fn main() {
    let cases: &[(&str, usize, usize, bool)] = &[
        ("0010010", 2, 3, true),
        ("0011110", 2, 3, false),
        ("00", 1, 1, true),
        ("01", 1, 1, false),
        ("000100", 2, 2, false),
        ("00100", 1, 2, true),
        ("0101000", 2, 3, true),
        ("0000001", 1, 5, false),
        ("0000000", 4, 4, false),
    ];
    let solvers: [fn(&str, usize, usize) -> bool; 3] = [scan, frontier, window];
    for &(s, low, high, expected) in cases {
        for solve in solvers {
            assert_eq!(solve(s, low, high), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
