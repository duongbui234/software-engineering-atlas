// LeetCode 140: Word Break II.
// Chạy: rustc --edition 2021 -O solution.rs -o wb2 && ./wb2
use std::collections::{HashMap, HashSet};

// BEGIN SOLUTION
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
fn word_break_backtrack(s: &str, word_dict: &[&str]) -> Vec<String> {
    fn go<'a>(s: &'a str, start: usize, words: &HashSet<&str>, picked: &mut Vec<&'a str>, out: &mut Vec<String>) {
        if start == s.len() {
            out.push(picked.join(" "));
            return;
        }
        for end in start + 1..=s.len() {
            let word = &s[start..end];
            if !words.contains(word) {
                continue;
            }
            picked.push(word);
            go(s, end, words, picked, out);
            picked.pop(); // gỡ lựa chọn trước khi thử từ khác
        }
    }
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    let mut out = Vec::new();
    go(s, 0, &words, &mut Vec::new(), &mut out);
    out
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
fn word_break_pruned(s: &str, word_dict: &[&str]) -> Vec<String> {
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    let max_len = word_dict.iter().map(|w| w.len()).max().unwrap_or(0);
    let n = s.len();
    let mut can_finish = vec![false; n + 1];
    can_finish[n] = true;
    for i in (0..n).rev() {
        for end in i + 1..=n.min(i + max_len) {
            if can_finish[end] && words.contains(&s[i..end]) {
                can_finish[i] = true;
                break;
            }
        }
    }
    fn go<'a>(
        s: &'a str, start: usize, max_len: usize, words: &HashSet<&str>, can_finish: &[bool],
        picked: &mut Vec<&'a str>, out: &mut Vec<String>,
    ) {
        if start == s.len() {
            out.push(picked.join(" "));
            return;
        }
        for end in start + 1..=s.len().min(start + max_len) {
            if !can_finish[end] || !words.contains(&s[start..end]) {
                continue; // nhánh này chắc chắn cụt
            }
            picked.push(&s[start..end]);
            go(s, end, max_len, words, can_finish, picked, out);
            picked.pop();
        }
    }
    let mut out = Vec::new();
    if can_finish[0] {
        go(s, 0, max_len, &words, &can_finish, &mut Vec::new(), &mut out);
    }
    out
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
fn word_break_memo(s: &str, word_dict: &[&str]) -> Vec<String> {
    fn tail(s: &str, start: usize, words: &HashSet<&str>, memo: &mut HashMap<usize, Vec<String>>) -> Vec<String> {
        if start == s.len() {
            return vec![String::new()];
        }
        if let Some(saved) = memo.get(&start) {
            return saved.clone(); // Vec rỗng vẫn là một đáp án đã lưu
        }
        let mut result = Vec::new();
        for end in start + 1..=s.len() {
            let word = &s[start..end];
            if !words.contains(word) {
                continue;
            }
            for rest in tail(s, end, words, memo) {
                result.push(if rest.is_empty() { word.to_string() } else { format!("{word} {rest}") });
            }
        }
        memo.insert(start, result.clone());
        result
    }
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    tail(s, 0, &words, &mut HashMap::new())
}
// END SOLUTION

// ---- kiểm tra
fn same(mut a: Vec<String>, b: &[&str]) -> bool {
    let mut b: Vec<String> = b.iter().map(|x| x.to_string()).collect();
    a.sort();
    b.sort();
    a == b
}

struct Rng(u64);
impl Rng {
    fn next(&mut self, k: u64) -> usize {
        self.0 = self.0 * 48271 % 2147483647;
        (self.0 % k) as usize
    }
}

fn main() {
    let runs: [fn(&str, &[&str]) -> Vec<String>; 3] = [word_break_backtrack, word_break_pruned, word_break_memo];
    let a_owned: Vec<String> = (1..=10).map(|k| "a".repeat(k)).collect();
    let a_words: Vec<&str> = a_owned.iter().map(|w| w.as_str()).collect();
    let long = format!("{}b", "a".repeat(19));
    let cases: Vec<(&str, Vec<&str>, Vec<&str>)> = vec![
        ("sunrise", vec!["sun", "sunr", "rise", "sunrise"], vec!["sun rise", "sunrise"]),
        ("icecream", vec!["i", "ice", "ce", "cream", "icecream"], vec!["ice cream", "icecream", "i ce cream"]),
        ("bookx", vec!["book", "boo", "k"], vec![]),
        ("a", vec!["a"], vec!["a"]),
        ("aaaa", vec!["a", "aa"], vec!["a a a a", "a a aa", "a aa a", "aa a a", "aa aa"]),
        (long.as_str(), a_words.clone(), vec![]),
    ];
    let mut ok = 0;
    for (s, dict, expected) in &cases {
        if runs.iter().all(|run| same(run(s, dict), expected)) {
            ok += 1;
        } else {
            println!("sai: {s}");
        }
    }
    // Đối chiếu ba cách trên 300 bộ ngẫu nhiên (Park–Miller).
    let mut rng = Rng(2026);
    let mut agree = true;
    for _ in 0..300 {
        let length = 1 + rng.next(14);
        let s: String = (0..length).map(|_| if rng.next(2) == 0 { 'a' } else { 'b' }).collect();
        let size = 1 + rng.next(6);
        let mut dict: Vec<String> = Vec::new();
        while dict.len() < size {
            let word_len = 1 + rng.next(4);
            let w: String = (0..word_len).map(|_| if rng.next(2) == 0 { 'a' } else { 'b' }).collect();
            if !dict.contains(&w) {
                dict.push(w);
            }
        }
        let d: Vec<&str> = dict.iter().map(|w| w.as_str()).collect();
        let want = word_break_backtrack(&s, &d);
        let want_ref: Vec<&str> = want.iter().map(|x| x.as_str()).collect();
        if !same(word_break_pruned(&s, &d), &want_ref) || !same(word_break_memo(&s, &d), &want_ref) {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    } else {
        println!("sai: ngẫu nhiên");
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
