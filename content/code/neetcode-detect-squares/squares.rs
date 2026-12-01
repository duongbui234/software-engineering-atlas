use std::collections::HashMap;
use std::time::Instant;

/// Cách chính (axis-aligned-square-counting): bảng tần suất `freq` theo tọa độ, cộng một chỉ
/// mục `cols` theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định
/// cạnh d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số
/// lại (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
#[derive(Default)]
struct DetectSquares {
    freq: HashMap<(i32, i32), i64>,
    cols: HashMap<i32, HashMap<i32, i64>>, // x -> (y -> số lần)
}

impl DetectSquares {
    fn add(&mut self, point: [i32; 2]) {
        let (x, y) = (point[0], point[1]);
        *self.freq.entry((x, y)).or_insert(0) += 1;
        *self.cols.entry(x).or_default().entry(y).or_insert(0) += 1;
    }

    fn count(&self, point: [i32; 2], steps: &mut i64) -> i64 {
        let (x, y) = (point[0], point[1]);
        let Some(col) = self.cols.get(&x) else { return 0 };
        let mut total = 0i64;
        for (&y2, &c2) in col {
            *steps += 1;
            if y2 == y {
                continue; // chính cột của điểm truy vấn: không có cạnh
            }
            let d = y2 - y;
            for cx in [x + d, x - d] {
                total += c2
                    * self.freq.get(&(cx, y)).copied().unwrap_or(0)
                    * self.freq.get(&(cx, y2)).copied().unwrap_or(0);
            }
        }
        total
    }
}

/// So sánh: cùng công thức, nhưng KHÔNG có chỉ mục theo cột. Mỗi lần count phải quét toàn bộ
/// các tọa độ khác nhau đã thêm để tìm những điểm cùng cột — bản năng đầu tiên khi chỉ có một
/// bảng tần suất phẳng. Đúng như cách chính, nhưng mỗi lần count tốn O(số tọa độ khác nhau)
/// thay vì O(số điểm trong đúng cột đó).
#[derive(Default)]
struct FullScanSquares {
    freq: HashMap<(i32, i32), i64>,
    distinct: Vec<(i32, i32)>, // mọi tọa độ khác nhau đã gặp, theo thứ tự thêm lần đầu
}

impl FullScanSquares {
    fn add(&mut self, point: [i32; 2]) {
        let (x, y) = (point[0], point[1]);
        let e = self.freq.entry((x, y)).or_insert(0);
        if *e == 0 {
            self.distinct.push((x, y));
        }
        *e += 1;
    }

    fn count(&self, point: [i32; 2], steps: &mut i64) -> i64 {
        let (x, y) = (point[0], point[1]);
        let mut total = 0i64;
        for &(px, y2) in &self.distinct {
            *steps += 1;
            if px != x || y2 == y {
                continue; // phải lọc từng điểm, không có cột để tra sẵn
            }
            let d = y2 - y;
            let c2 = self.freq.get(&(x, y2)).copied().unwrap_or(0);
            for cx in [x + d, x - d] {
                total += c2
                    * self.freq.get(&(cx, y)).copied().unwrap_or(0)
                    * self.freq.get(&(cx, y2)).copied().unwrap_or(0);
            }
        }
        total
    }
}

// Một lệnh: thêm điểm, hoặc truy vấn kèm kỳ vọng.
enum Op {
    Add([i32; 2]),
    Count([i32; 2], i64),
}

fn cases() -> Vec<(&'static str, Vec<Op>)> {
    use Op::*;
    vec![
        ("ví dụ của đề", vec![
            Add([3, 10]), Add([11, 2]), Add([3, 2]),
            Count([11, 10], 1), Count([14, 8], 0),
            Add([11, 2]), Count([11, 10], 2),
        ]),
        ("chưa thêm điểm nào", vec![Count([5, 5], 0)]),
        ("mới có hai điểm, chưa đủ ba góc", vec![Add([0, 0]), Add([0, 5]), Count([0, 2], 0)]),
        ("điểm trùng tọa độ nhân tần suất", vec![
            Add([0, 0]), Add([0, 0]),
            Add([0, 4]), Add([0, 4]), Add([0, 4]),
            Add([4, 0]), Add([4, 0]), Add([4, 0]), Add([4, 0]), Add([4, 0]),
            Add([4, 4]),
            Count([0, 0], 15),
        ]),
        ("hình chữ nhật không phải hình vuông", vec![
            Add([0, 0]), Add([0, 5]), Add([3, 0]), Add([3, 5]), Count([0, 0], 0),
        ]),
        ("hai hình vuông khác cỡ chung một góc", vec![
            Add([5, 7]), Add([7, 5]), Add([7, 7]),
            Add([5, 9]), Add([9, 5]), Add([9, 9]),
            Count([5, 5], 2),
        ]),
        ("góc tại biên 0 và 1000", vec![
            Add([0, 1000]), Add([1000, 0]), Add([1000, 1000]), Count([0, 0], 1),
        ]),
        ("thiếu một góc thì không tính", vec![
            Add([2, 2]), Add([2, 6]), Add([6, 2]), Count([2, 2], 0),
        ]),
        ("điểm truy vấn cũng được thêm trùng, không tự nhân với chính nó", vec![
            Add([1, 1]), Add([1, 1]), Add([1, 4]), Add([4, 1]), Add([4, 4]),
            Count([1, 1], 1),
        ]),
    ]
}

trait Squares: Default {
    fn add(&mut self, p: [i32; 2]);
    fn count(&self, p: [i32; 2], steps: &mut i64) -> i64;
}
impl Squares for DetectSquares {
    fn add(&mut self, p: [i32; 2]) { DetectSquares::add(self, p) }
    fn count(&self, p: [i32; 2], steps: &mut i64) -> i64 { DetectSquares::count(self, p, steps) }
}
impl Squares for FullScanSquares {
    fn add(&mut self, p: [i32; 2]) { FullScanSquares::add(self, p) }
    fn count(&self, p: [i32; 2], steps: &mut i64) -> i64 { FullScanSquares::count(self, p, steps) }
}

fn check<T: Squares>(name: &str) {
    let all = cases();
    let mut bad = Vec::new();
    for (label, ops) in &all {
        let mut sq = T::default();
        let mut got = Vec::new();
        let mut ok = true;
        let mut steps = 0i64;
        for op in ops {
            match op {
                Op::Add(p) => sq.add(*p),
                Op::Count(p, expected) => {
                    let r = sq.count(*p, &mut steps);
                    got.push(r);
                    if r != *expected {
                        ok = false;
                    }
                }
            }
        }
        if !ok {
            bad.push(format!("{} → {:?}", label, got));
        }
    }
    let msg = if bad.is_empty() { String::new() } else { format!("; sai ở: {}", bad.join("; ")) };
    println!("{:<16} {}/{} ca đúng{}", name, all.len() - bad.len(), all.len(), msg);
}

fn main() {
    check::<DetectSquares>("DetectSquares");
    check::<FullScanSquares>("FullScanSquares");

    // Đo: 3 000 điểm theo công thức cố định, rồi 3 000 lần count. So bản chính (chỉ mục theo
    // cột) với quét toàn bộ. x chỉ nhận 50 giá trị, y chỉ nhận 60 giá trị: các cột dùng lại
    // đúng những y giống nhau nên nhiều hình vuông thật sự khớp nhau (một công thức rải đều cả
    // x, y làm mỗi cột chỉ có một điểm và không hình vuông nào khớp).
    let n: i32 = 3000;
    let pts: Vec<[i32; 2]> = (0..n).map(|i| [i % 50, i % 60]).collect();
    let mut main_sq = DetectSquares::default();
    let mut scan_sq = FullScanSquares::default();
    for &p in &pts {
        main_sq.add(p);
        scan_sq.add(p);
    }

    let mut main_steps = 0i64;
    let mut main_total = 0i64;
    let t0 = Instant::now();
    for &p in &pts {
        main_total += main_sq.count(p, &mut main_steps);
    }
    let t_main = t0.elapsed().as_secs_f64() * 1000.0;

    let mut scan_steps = 0i64;
    let mut scan_total = 0i64;
    let t0 = Instant::now();
    for &p in &pts {
        scan_total += scan_sq.count(p, &mut scan_steps);
    }
    let t_scan = t0.elapsed().as_secs_f64() * 1000.0;

    let match_label = if main_total == scan_total { " (khớp)" } else { " (LỆCH!)" };
    println!(
        "\nn = {} điểm, {} lần count: chỉ mục theo cột {} bước ({:.2} ms), quét toàn bộ {} bước ({:.2} ms), cùng ra {} hình vuông{}",
        n, n, main_steps, t_main, scan_steps, t_scan, main_total, match_label
    );
}
