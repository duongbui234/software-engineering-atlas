// LeetCode 2707: Extra Characters in a String.
// dp[i] = số ký tự thừa ít nhất của hậu tố s[i..].
use std::collections::HashSet;

fn min_extra_set(s: &str, dictionary: &[&str]) -> i32 {
    let words: HashSet<&str> = dictionary.iter().copied().collect();
    let n = s.len();
    let mut dp = vec![0; n + 1];
    for i in (0..n).rev() {
        dp[i] = 1 + dp[i + 1]; // bỏ s[i], tính là thừa
        for j in i + 1..=n {
            if words.contains(&s[i..j]) {
                dp[i] = dp[i].min(dp[j]);
            }
        }
    }
    dp[0]
}

// Trie trong một Vec: nút là chỉ số, 0 là gốc, 0 trong children nghĩa là chưa có cạnh.
struct Trie {
    children: Vec<[usize; 26]>,
    end: Vec<bool>,
}

fn min_extra_trie(s: &str, dictionary: &[&str]) -> i32 {
    let mut t = Trie { children: vec![[0; 26]], end: vec![false] };
    for w in dictionary {
        let mut node = 0;
        for b in w.bytes() {
            let c = (b - b'a') as usize;
            if t.children[node][c] == 0 {
                t.children.push([0; 26]);
                t.end.push(false);
                t.children[node][c] = t.children.len() - 1;
            }
            node = t.children[node][c];
        }
        t.end[node] = true;
    }
    let s = s.as_bytes();
    let n = s.len();
    let mut dp = vec![0; n + 1];
    for i in (0..n).rev() {
        dp[i] = 1 + dp[i + 1];
        let mut node = 0;
        for j in i..n {
            node = t.children[node][(s[j] - b'a') as usize];
            if node == 0 {
                break; // không từ nào bắt đầu bằng s[i..j]
            }
            if t.end[node] {
                dp[i] = dp[i].min(dp[j + 1]);
            }
        }
    }
    dp[0]
}

fn main() {
    let long = "b".repeat(50);
    let cases: Vec<(&str, Vec<&str>, i32)> = vec![
        ("catsanddog", vec!["cat", "cats", "and", "dog"], 0),
        ("xcatyz", vec!["cat"], 3),
        ("abc", vec!["zzz"], 3),
        ("abcde", vec!["ab", "bcde"], 1),
        ("carts", vec!["cart", "car", "ts"], 0),
        ("aaaa", vec!["a", "aa"], 0),
        (&long, vec!["bb", "bbb", "a"], 0),
    ];
    let mut ok = 0;
    for (s, d, want) in &cases {
        let (a, b) = (min_extra_set(s, d), min_extra_trie(s, d));
        if a == *want && b == *want {
            ok += 1;
        } else {
            println!("sai: {s} {a} {b} mong đợi {want}");
        }
    }
    println!("{ok}/{} ca đúng", cases.len());
}
