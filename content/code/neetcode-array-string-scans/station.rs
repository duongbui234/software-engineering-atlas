// Ga ARR-11: quét mảng và chuỗi. Hai bài, một cách nghĩ: biết trước mỗi ô kết quả lấy từ đâu, và dừng đọc ngay khi đã đủ.
use std::cell::Cell;
use std::time::{SystemTime, UNIX_EPOCH};

thread_local! {
    static COMPARES: Cell<u64> = Cell::new(0); // số lần so hai ký tự
}
fn count_compare() {
    COMPARES.with(|c| c.set(c.get() + 1));
}

// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
// So theo byte: đề chỉ có chữ thường tiếng Anh nên mỗi byte là một ký tự.
fn longest_common_prefix(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    for c in 0..first.len() {
        for s in &strs[1..] {
            let s = s.as_bytes();
            if c == s.len() {
                return strs[0][..c].to_string(); // chuỗi này đã hết
            }
            count_compare();
            if s[c] != first[c] {
                return strs[0][..c].to_string(); // vị trí khác nhau đầu tiên
            }
        }
    }
    strs[0].clone() // chuỗi đầu là tiền tố của mọi chuỗi
}

// Quét ngang: giữ một tiền tố ứng viên, thu hẹp nó với từng chuỗi lần lượt.
fn lcp_horizontal(strs: &[String]) -> String {
    let mut len = strs[0].len(); // độ dài tiền tố ứng viên strs[0][..len]
    let p = strs[0].as_bytes();
    for s in &strs[1..] {
        if len == 0 {
            break;
        }
        let s = s.as_bytes();
        let mut j = 0;
        while j < len && j < s.len() {
            count_compare();
            if p[j] != s[j] {
                break;
            }
            j += 1;
        }
        len = j;
    }
    strs[0][..len].to_string()
}

// Sắp xếp rồi chỉ so chuỗi nhỏ nhất với chuỗi lớn nhất theo thứ tự từ điển.
fn lcp_sorted(strs: &[String]) -> String {
    let mut sorted = strs.to_vec();
    sorted.sort();
    let (a, b) = (sorted[0].as_bytes(), sorted[sorted.len() - 1].as_bytes());
    let mut j = 0;
    while j < a.len() && j < b.len() && a[j] == b[j] {
        j += 1;
    }
    sorted[0][..j].to_string()
}

// 1929. Concatenation of Array: ánh xạ chỉ số. Cấp phát trước 2n ô, ô i và ô i + n đều lấy nums[i].
fn get_concatenation(nums: &[i32]) -> Vec<i32> {
    let n = nums.len();
    let mut ans = vec![0; 2 * n];
    for (i, &x) in nums.iter().enumerate() {
        ans[i] = x;
        ans[i + n] = x;
    }
    ans
}

// Đáp án mẫu: thử từng độ dài L, kiểm mọi chuỗi có bắt đầu bằng L ký tự đầu của chuỗi đầu không.
fn lcp_brute(strs: &[String]) -> String {
    let mut best = String::new();
    for l in 0..=strs[0].len() {
        let p = &strs[0][..l];
        if strs.iter().all(|s| s.starts_with(p)) {
            best = p.to_string();
        } else {
            break;
        }
    }
    best
}

// Bộ sinh số giả ngẫu nhiên xorshift, chỉ thư viện chuẩn.
struct Rng(u64);
impl Rng {
    fn below(&mut self, k: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 % k
    }
}

fn lcp_all(strs: &[String], want: &str) -> bool {
    let fs: [fn(&[String]) -> String; 4] = [longest_common_prefix, lcp_horizontal, lcp_sorted, lcp_brute];
    fs.iter().all(|f| f(strs) == want)
}

fn v(xs: &[&str]) -> Vec<String> {
    xs.iter().map(|s| s.to_string()).collect()
}

fn main() {
    let (mut ok, mut total) = (0, 0);
    let mut check = |cond: bool, name: &str| {
        total += 1;
        if cond {
            ok += 1;
        } else {
            println!("SAI: {name}");
        }
    };

    // Ca viết tay cho bài 14.
    check(lcp_all(&v(&["interview", "internet", "interval"]), "inter"), "inter");
    check(lcp_all(&v(&["mango", "melon", "mint"]), "m"), "m");
    check(lcp_all(&v(&["solo"]), "solo"), "một chuỗi");
    check(lcp_all(&v(&["", "abc"]), ""), "chuỗi rỗng");
    check(lcp_all(&v(&["abc", "abc"]), "abc"), "hai chuỗi giống nhau");
    check(lcp_all(&v(&["ab", "a"]), "a"), "chuỗi ngắn nhất hết trước");
    check(lcp_all(&v(&["xyz", "abc"]), ""), "khác ngay ký tự đầu");

    // Ca viết tay cho bài 1929.
    check(get_concatenation(&[4, 9]) == vec![4, 9, 4, 9], "[4, 9]");
    check(get_concatenation(&[7]) == vec![7, 7], "một phần tử");
    check(get_concatenation(&[3, 3, 1000, 1]) == vec![3, 3, 1000, 1, 3, 3, 1000, 1], "có số trùng");

    let seed = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos() as u64;
    let mut rng = Rng(seed | 1);
    // 10 lượt ngẫu nhiên cho bài 14: mỗi lượt 200 bộ chuỗi trên bảng chữ {a, b}, so với đáp án mẫu.
    for t in 0..10 {
        let mut good = true;
        for _ in 0..200 {
            let n = 1 + rng.below(5);
            let strs: Vec<String> = (0..n)
                .map(|_| {
                    let len = rng.below(7);
                    (0..len).map(|_| if rng.below(2) == 0 { 'a' } else { 'b' }).collect()
                })
                .collect();
            if !lcp_all(&strs, &lcp_brute(&strs)) {
                good = false;
            }
        }
        check(good, &format!("ngẫu nhiên bài 14, lượt {}", t + 1));
    }
    // 5 lượt ngẫu nhiên cho bài 1929, so với [nums, nums].concat().
    for t in 0..5 {
        let mut good = true;
        for _ in 0..200 {
            let n = 1 + rng.below(50);
            let nums: Vec<i32> = (0..n).map(|_| 1 + rng.below(1000) as i32).collect();
            if get_concatenation(&nums) != [nums.as_slice(), nums.as_slice()].concat() {
                good = false;
            }
        }
        check(good, &format!("ngẫu nhiên bài 1929, lượt {}", t + 1));
    }

    // Đếm số lần so ký tự: 1000 chuỗi dài 1000, 999 chuỗi đầu giống hệt nhau, chuỗi cuối khác ngay ký tự đầu.
    let mut strs = vec!["a".repeat(1000); 999];
    strs.push(format!("b{}", "a".repeat(999)));
    COMPARES.with(|c| c.set(0));
    longest_common_prefix(&strs);
    let vertical = COMPARES.with(|c| c.get());
    COMPARES.with(|c| c.set(0));
    lcp_horizontal(&strs);
    let horizontal = COMPARES.with(|c| c.get());
    println!("1000 chuỗi dài 1000, chỉ chuỗi cuối khác ở ký tự đầu:");
    println!("quét dọc: {vertical} lần so ký tự");
    println!("quét ngang: {horizontal} lần so ký tự");
    check(vertical == 999 && horizontal == 998001, "đếm số lần so");

    println!("{ok}/{total} ca đúng");
}
