// LeetCode 14: Longest Common Prefix. Chạy: rustc --edition 2021 -O solution.rs && ./solution

// BEGIN SOLUTION
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
fn horizontal(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    let mut k = first.len();
    for s in &strs[1..] {
        let s = s.as_bytes();
        let mut i = 0;
        while i < k && i < s.len() && s[i] == first[i] {
            i += 1;
        }
        k = i;
    }
    strs[0][..k].to_string() // cắt theo byte: an toàn vì đầu vào chỉ có chữ ASCII
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
fn vertical(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    for i in 0..first.len() {
        for s in &strs[1..] {
            // s.get(i) trả về None khi chuỗi đã hết, thay vì panic như s[i].
            if s.as_bytes().get(i) != Some(&first[i]) {
                return strs[0][..i].to_string();
            }
        }
    }
    strs[0].clone()
}

fn common_of_two(a: &str, b: &str) -> String {
    let n = a.bytes().zip(b.bytes()).take_while(|(x, y)| x == y).count();
    a[..n].to_string()
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
fn by_sorting(strs: &[String]) -> String {
    let mut sorted: Vec<&String> = strs.iter().collect(); // sắp các tham chiếu, không chép chuỗi
    sorted.sort();
    common_of_two(sorted[0], sorted[sorted.len() - 1])
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
fn divide_conquer(strs: &[String]) -> String {
    if strs.len() == 1 {
        return strs[0].clone();
    }
    let (left, right) = strs.split_at(strs.len() / 2);
    common_of_two(&divide_conquer(left), &divide_conquer(right))
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
fn binary_search(strs: &[String]) -> String {
    let mut hi = strs.iter().map(|s| s.len()).min().unwrap(); // độ dài chuỗi ngắn nhất
    let mut lo = 0; // đáp án luôn nằm trong [lo, hi]
    while lo < hi {
        let mid = (lo + hi + 1) / 2;
        let p = &strs[0].as_bytes()[..mid];
        if strs.iter().all(|s| s.as_bytes().starts_with(p)) {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    strs[0][..lo].to_string()
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
// Các nút nằm trong một Vec; con là chỉ số trong Vec, 0 nghĩa là chưa có (nút 0 là gốc).
struct Trie {
    next: Vec<[usize; 26]>,
    count: Vec<usize>,
    end: Vec<bool>,
}

fn by_trie(strs: &[String]) -> String {
    let mut t = Trie { next: vec![[0; 26]], count: vec![0], end: vec![false] };
    for s in strs {
        let mut node = 0;
        for b in s.bytes() {
            let c = (b - b'a') as usize;
            if t.next[node][c] == 0 {
                t.next.push([0; 26]);
                t.count.push(0);
                t.end.push(false);
                t.next[node][c] = t.next.len() - 1;
                t.count[node] += 1;
            }
            node = t.next[node][c];
        }
        t.end[node] = true;
    }
    let mut out = String::new();
    let mut node = 0;
    while !t.end[node] && t.count[node] == 1 {
        let c = t.next[node].iter().position(|&x| x != 0).unwrap();
        out.push((b'a' + c as u8) as char);
        node = t.next[node][c];
    }
    out
}
// END SOLUTION

// Đáp án mẫu: thử mọi độ dài từ chuỗi ngắn nhất trở xuống.
fn reference(strs: &[String]) -> String {
    let shortest = strs.iter().map(|s| s.len()).min().unwrap();
    for len in (1..=shortest).rev() {
        let p = &strs[0][..len];
        if strs.iter().all(|s| s.starts_with(p)) {
            return p.to_string();
        }
    }
    String::new()
}

struct Rng(u64);

impl Rng {
    fn next(&mut self, n: u64) -> usize {
        self.0 = (self.0 * 1103515245 + 12345) % 2147483648;
        (self.0 % n) as usize
    }
    fn word(&mut self, alphabet: &[u8], len: usize) -> String {
        (0..len).map(|_| alphabet[self.next(alphabet.len() as u64)] as char).collect()
    }
}

fn main() {
    let methods: [(&str, fn(&[String]) -> String); 6] = [
        ("quét ngang", horizontal),
        ("quét dọc", vertical),
        ("sắp xếp", by_sorting),
        ("chia để trị", divide_conquer),
        ("tìm nhị phân", binary_search),
        ("trie", by_trie),
    ];
    let v = |xs: &[&str]| xs.iter().map(|s| s.to_string()).collect::<Vec<String>>();
    let mut cases: Vec<(Vec<String>, String)> = vec![
        (v(&["interview", "internet", "interval"]), "inter".into()),
        (v(&["apple", "banana", "cherry"]), "".into()),
        (v(&["solo"]), "solo".into()),
        (v(&["", "abc"]), "".into()),
        (v(&["prefix", "pre", "prepare"]), "pre".into()), // chuỗi đầu dài hơn đáp án và dài hơn "pre"
        (v(&["same", "same", "same"]), "same".into()),
        (v(&["a", "b"]), "".into()),
        (v(&["", ""]), "".into()),
    ];
    let mut rng = Rng(14);
    for _ in 0..12 {
        let plen = rng.next(7);
        let prefix = rng.word(b"ab", plen);
        let n = 1 + rng.next(8);
        let mut strs = Vec::new();
        for _ in 0..n {
            let tlen = rng.next(6);
            strs.push(format!("{}{}", prefix, rng.word(b"abc", tlen)));
        }
        let want = reference(&strs);
        cases.push((strs, want));
    }
    let mut ok = 0;
    for (strs, want) in &cases {
        let bad: Vec<&str> = methods.iter().filter(|(_, f)| f(strs) != *want).map(|(name, _)| *name).collect();
        if bad.is_empty() && reference(strs) == *want {
            ok += 1;
        } else {
            println!("sai: {:?} {}", strs, bad.join(", "));
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
