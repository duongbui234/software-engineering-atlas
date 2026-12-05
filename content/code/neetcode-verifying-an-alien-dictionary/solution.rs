// LC 953 Verifying an Alien Dictionary: hai cách, cùng chạy trên một bộ ca.

// BEGIN SOLUTION
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so Vec<u8> bằng phép so có sẵn.
fn is_alien_sorted_translate(words: &[String], order: &str) -> bool {
    let mut to_latin = [0u8; 26];
    for (i, c) in order.bytes().enumerate() {
        to_latin[(c - b'a') as usize] = b'a' + i as u8;
    }
    let translated: Vec<Vec<u8>> = words
        .iter()
        .map(|w| w.bytes().map(|c| to_latin[(c - b'a') as usize]).collect())
        .collect();
    translated.windows(2).all(|p| p[0] <= p[1])
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
fn is_alien_sorted(words: &[String], order: &str) -> bool {
    let mut rank = [0usize; 26];
    for (i, c) in order.bytes().enumerate() {
        rank[(c - b'a') as usize] = i;
    }
    for pair in words.windows(2) {
        let (a, b) = (pair[0].as_bytes(), pair[1].as_bytes());
        let mut j = 0;
        while j < a.len() && j < b.len() && a[j] == b[j] {
            j += 1;
        }
        if j == a.len() {
            continue; // a là tiền tố của b (hoặc bằng b): đúng thứ tự
        }
        if j == b.len() {
            return false; // b là tiền tố thật của a: sai thứ tự
        }
        if rank[(a[j] - b'a') as usize] > rank[(b[j] - b'a') as usize] {
            return false;
        }
    }
    true
}
// END SOLUTION

struct Lcg(u64);
impl Lcg {
    fn next(&mut self, n: usize) -> usize {
        self.0 = self.0 * 48271 % 2147483647;
        (self.0 % n as u64) as usize
    }
}

fn to_vec(words: &[&str]) -> Vec<String> {
    words.iter().map(|w| w.to_string()).collect()
}

fn main() {
    let latin = "abcdefghijklmnopqrstuvwxyz";
    let reversed: String = latin.chars().rev().collect();
    let swap_yz = "abcdefghijklmnopqrstuvwxzy";
    let cases: Vec<(Vec<String>, &str, bool)> = vec![
        (to_vec(&["zoo", "yak", "apple"]), &reversed, true),
        (to_vec(&["yak", "zoo"]), &reversed, false),
        (to_vec(&["apple", "app"]), latin, false),
        (to_vec(&["app", "apple"]), latin, true),
        (to_vec(&["abcz", "abcy"]), latin, false),
        (to_vec(&["abcz", "abcy"]), swap_yz, true),
        (to_vec(&["same", "same"]), latin, true),
    ];
    let mut ok = 0;
    for (words, order, expected) in &cases {
        if is_alien_sorted_translate(words, order) == *expected && is_alien_sorted(words, order) == *expected {
            ok += 1;
        }
    }

    // Ca 8: 300 danh sách ngẫu nhiên, xếp theo một bảng chữ ngẫu nhiên.
    let mut rng = Lcg(20261205);
    let solvers: [fn(&[String], &str) -> bool; 2] = [is_alien_sorted_translate, is_alien_sorted];
    let mut random_ok = true;
    for _ in 0..300 {
        let mut letters: Vec<u8> = latin.bytes().collect();
        for i in (1..26).rev() {
            let j = rng.next(i + 1);
            letters.swap(i, j);
        }
        let order = String::from_utf8(letters.clone()).unwrap();
        let count = 1 + rng.next(8);
        let mut words: Vec<String> = Vec::new();
        for _ in 0..count {
            let len = 1 + rng.next(4);
            let mut s = Vec::new();
            for _ in 0..len {
                s.push(letters[rng.next(3)]);
            }
            words.push(String::from_utf8(s).unwrap());
        }
        let pos = |c: u8| letters.iter().position(|&x| x == c).unwrap();
        words.sort_by_key(|w| w.bytes().map(pos).collect::<Vec<usize>>());
        let rev: Vec<String> = words.iter().rev().cloned().collect();
        let all_equal = words.iter().all(|w| *w == words[0]);
        for solve in solvers {
            if !solve(&words, &order) || solve(&rev, &order) != all_equal {
                random_ok = false;
            }
        }
    }
    if random_ok {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
