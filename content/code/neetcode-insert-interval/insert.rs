// Insert Interval (LeetCode 57): thêm rồi sắp lại, quét một lượt ba pha, tìm nhị phân cửa sổ chồng
// Chạy: rustc --edition 2021 -O insert.rs -o insert && ./insert
// Quy ước: khoảng đóng [start, end]; hai khoảng chồng nhau khi có chung ít nhất một điểm
use std::time::Instant;

#[derive(Default)]
struct Counter {
    cmp: u64,
    copy: u64,
}

// Cách 1: thêm khoảng mới vào cuối, sắp lại theo đầu trái, rồi gộp như Merge Intervals
fn insert_resort(intervals: &[Vec<i32>], nw: &[i32], c: &mut Counter) -> Vec<Vec<i32>> {
    let mut all: Vec<Vec<i32>> = intervals.to_vec();
    all.push(nw.to_vec());
    all.sort_by(|a, b| {
        c.cmp += 1;
        a[0].cmp(&b[0])
    });
    let mut out: Vec<Vec<i32>> = Vec::new();
    for iv in all {
        match out.last_mut() {
            Some(last) if iv[0] <= last[1] => last[1] = last[1].max(iv[1]), // chạm một điểm cũng là chồng
            _ => out.push(iv),
        }
    }
    out
}

// Cách chính: một lượt, ba pha (trước, chồng, sau)
fn insert(intervals: &[Vec<i32>], nw: &[i32], c: &mut Counter) -> Vec<Vec<i32>> {
    let mut out = Vec::with_capacity(intervals.len() + 1);
    let n = intervals.len();
    let mut i = 0;
    let (mut s, mut e) = (nw[0], nw[1]);
    // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while i < n && intervals[i][1] < s {
        out.push(intervals[i].clone());
        i += 1;
        c.cmp += 1;
    }
    // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while i < n && intervals[i][0] <= e {
        s = s.min(intervals[i][0]);
        e = e.max(intervals[i][1]);
        i += 1;
        c.cmp += 1;
    }
    out.push(vec![s, e]);
    // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while i < n {
        out.push(intervals[i].clone());
        i += 1;
        c.cmp += 1;
    }
    out
}

// Cách 3: tìm nhị phân hai mép cửa sổ chồng; vẫn O(n) vì phải chép phần còn lại ra mảng mới
fn insert_binary(intervals: &[Vec<i32>], nw: &[i32], c: &mut Counter) -> Vec<Vec<i32>> {
    let n = intervals.len();
    // left: khoảng đầu tiên có end >= start mới (end tăng dần vì các khoảng rời nhau và đã sắp)
    let (mut lo, mut hi) = (0, n);
    while lo < hi {
        let mid = (lo + hi) / 2;
        c.cmp += 1;
        if intervals[mid][1] < nw[0] {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    let left = lo;
    // right: khoảng đầu tiên có start > end mới
    hi = n;
    while lo < hi {
        let mid = (lo + hi) / 2;
        c.cmp += 1;
        if intervals[mid][0] <= nw[1] {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    let right = lo;
    let (mut s, mut e) = (nw[0], nw[1]);
    if left < right {
        s = s.min(intervals[left][0]);
        e = e.max(intervals[right - 1][1]);
    }
    let mut out = Vec::with_capacity(n - (right - left) + 1);
    out.extend_from_slice(&intervals[..left]);
    out.push(vec![s, e]);
    out.extend_from_slice(&intervals[right..]);
    c.copy += (n - (right - left)) as u64;
    out
}

// Bản sai: so sánh chặt ở cả hai pha, nên hai khoảng chỉ chạm nhau một điểm không được gộp
fn insert_strict(intervals: &[Vec<i32>], nw: &[i32]) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    let n = intervals.len();
    let mut i = 0;
    let (mut s, mut e) = (nw[0], nw[1]);
    while i < n && intervals[i][1] <= s {
        out.push(intervals[i].clone());
        i += 1;
    }
    while i < n && intervals[i][0] < e {
        s = s.min(intervals[i][0]);
        e = e.max(intervals[i][1]);
        i += 1;
    }
    out.push(vec![s, e]);
    out.extend_from_slice(&intervals[i..]);
    out
}

// Trọng tài: tô từng điểm trên trục số nhân đôi (ô 2x là điểm x, ô 2x+1 là đoạn giữa x và x+1)
fn referee(intervals: &[Vec<i32>], nw: &[i32]) -> Vec<Vec<i32>> {
    let mut all: Vec<&[i32]> = intervals.iter().map(|v| v.as_slice()).collect();
    all.push(nw);
    let mx = all.iter().map(|v| v[1]).max().unwrap() as usize;
    let mut cov = vec![false; 2 * mx + 2];
    for v in &all {
        for x in (2 * v[0] as usize)..=(2 * v[1] as usize) {
            cov[x] = true;
        }
    }
    let mut out = Vec::new();
    for x in 0..cov.len() {
        if cov[x] && (x == 0 || !cov[x - 1]) {
            let mut y = x;
            while cov[y + 1] {
                y += 1;
            }
            out.push(vec![(x / 2) as i32, (y / 2) as i32]);
        }
    }
    out
}

struct Rng(i64);
impl Rng {
    fn next(&mut self, m: i64) -> i32 {
        self.0 = self.0 * 48271 % 2147483647;
        (self.0 % m) as i32
    }
}

fn gen(r: &mut Rng) -> (Vec<Vec<i32>>, Vec<i32>) {
    let k = r.next(6);
    let mut ivs = Vec::new();
    let mut pos = r.next(3);
    for _ in 0..k {
        let s = pos;
        let e = s + r.next(3);
        ivs.push(vec![s, e]);
        pos = e + 1 + r.next(3);
    }
    let s = r.next(18);
    let nw = vec![s, s + r.next(6)];
    (ivs, nw)
}

fn main() {
    let v = |xs: &[[i32; 2]]| xs.iter().map(|x| x.to_vec()).collect::<Vec<Vec<i32>>>();
    let cases: Vec<(Vec<Vec<i32>>, Vec<i32>, Vec<Vec<i32>>)> = vec![
        (v(&[]), vec![4, 7], v(&[[4, 7]])),               // danh sách rỗng
        (v(&[[5, 6]]), vec![1, 2], v(&[[1, 2], [5, 6]])), // trước tất cả
        (v(&[[1, 2]]), vec![5, 6], v(&[[1, 2], [5, 6]])), // sau tất cả
        (v(&[[2, 3], [5, 6], [8, 9]]), vec![1, 10], v(&[[1, 10]])), // phủ tất cả
        (v(&[[1, 3], [6, 8]]), vec![3, 6], v(&[[1, 8]])), // chạm đầu mút ở cả hai bên
        (
            v(&[[1, 2], [7, 9]]),
            vec![4, 5],
            v(&[[1, 2], [4, 5], [7, 9]]),
        ), // lọt vào khe
        (
            v(&[[1, 4], [6, 7], [9, 12]]),
            vec![5, 10],
            v(&[[1, 4], [5, 12]]),
        ), // nuốt hai khoảng
        (v(&[[2, 5]]), vec![3, 4], v(&[[2, 5]])),         // nằm gọn bên trong
        (
            v(&[[1, 1], [3, 3]]),
            vec![2, 2],
            v(&[[1, 1], [2, 2], [3, 3]]),
        ), // số nguyên kề nhau vẫn không chồng
    ];
    let mut ok = 0;
    for (ivs, nw, want) in &cases {
        let mut c = Counter::default();
        let got = [
            insert_resort(ivs, nw, &mut c),
            insert(ivs, nw, &mut c),
            insert_binary(ivs, nw, &mut c),
            referee(ivs, nw),
        ];
        if got.iter().all(|g| g == want) {
            ok += 1;
        } else {
            println!("sai ở {:?} {:?} {:?}", ivs, nw, got);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());

    // Đối chiếu: 20000 bộ ngẫu nhiên (MINSTD, hạt giống 1, giống hệt ở cả bảy ngôn ngữ)
    let mut r = Rng(1);
    let trials = 20000;
    let (mut good, mut wrong) = (0, 0);
    for _ in 0..trials {
        let (ivs, nw) = gen(&mut r);
        let want = referee(&ivs, &nw);
        let mut c = Counter::default();
        if insert_resort(&ivs, &nw, &mut c) == want
            && insert(&ivs, &nw, &mut c) == want
            && insert_binary(&ivs, &nw, &mut c) == want
        {
            good += 1;
        }
        if insert_strict(&ivs, &nw) != want {
            wrong += 1;
        }
    }
    println!("{}/{} ca đúng (đối chiếu trọng tài)", good, trials);
    println!(
        "So sánh chặt (chạm một điểm không gộp): sai {}/{} ca",
        wrong, trials
    );

    // Đo: n = 200000 khoảng [3i, 3i+1], khoảng mới phủ 40000 khoảng ở giữa
    let n = 200000;
    let big: Vec<Vec<i32>> = (0..n).map(|i| vec![3 * i, 3 * i + 1]).collect();
    let nw = vec![3 * 80000 + 2, 3 * 120000];
    let mut c1 = Counter::default();
    let t0 = Instant::now();
    let r1 = insert_resort(&big, &nw, &mut c1);
    let ms1 = t0.elapsed().as_secs_f64() * 1000.0;
    let mut c2 = Counter::default();
    let t0 = Instant::now();
    let r2 = insert(&big, &nw, &mut c2);
    let ms2 = t0.elapsed().as_secs_f64() * 1000.0;
    let mut c3 = Counter::default();
    let t0 = Instant::now();
    let r3 = insert_binary(&big, &nw, &mut c3);
    let ms3 = t0.elapsed().as_secs_f64() * 1000.0;
    let m = if r1 == r2 && r2 == r3 {
        "khớp"
    } else {
        "lệch"
    };
    println!(
        "n = {}, {} khoảng ({}): sắp lại {} lần so sánh ({:.1} ms), một lượt {} bước ({:.1} ms), nhị phân {} lần dò + {} lần chép ({:.1} ms)",
        n, r2.len(), m, c1.cmp, ms1, c2.cmp, ms2, c3.cmp, c3.copy, ms3
    );
}
