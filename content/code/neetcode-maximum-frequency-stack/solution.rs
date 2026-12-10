// LeetCode 895: Maximum Frequency Stack.
// Chạy: rustc --edition 2021 -O solution.rs -o freq_stack && ./freq_stack
use std::collections::{BinaryHeap, HashMap};

// BEGIN SOLUTION
// Mỗi kiểu có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.
trait Fs {
    fn push(&mut self, val: i32);
    fn pop(&mut self) -> i32;
}

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
#[derive(Default)]
struct ScanFreqStack {
    items: Vec<i32>,
    count: HashMap<i32, usize>,
}

impl Fs for ScanFreqStack {
    fn push(&mut self, val: i32) {
        self.items.push(val);
        *self.count.entry(val).or_insert(0) += 1;
    }
    fn pop(&mut self) -> i32 {
        let max_f = *self.count.values().max().unwrap();
        // phần tử gần đỉnh nhất có tần suất max_f chính là đáp án
        let i = self.items.iter().rposition(|v| self.count[v] == max_f).unwrap();
        let val = self.items.remove(i); // dời mọi phần tử phía sau: O(n)
        let c = self.count.get_mut(&val).unwrap();
        *c -= 1;
        if *c == 0 {
            self.count.remove(&val);
        }
        val
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
// BinaryHeap là heap lớn nhất và so tuple theo từng thành phần từ trái sang.
#[derive(Default)]
struct HeapFreqStack {
    heap: BinaryHeap<(usize, usize, i32)>,
    count: HashMap<i32, usize>,
    seq: usize,
}

impl Fs for HeapFreqStack {
    fn push(&mut self, val: i32) {
        let f = self.count.entry(val).or_insert(0);
        *f += 1;
        self.heap.push((*f, self.seq, val));
        self.seq += 1;
    }
    fn pop(&mut self) -> i32 {
        let (f, _, val) = self.heap.pop().unwrap();
        self.count.insert(val, f - 1); // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        val
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
// group[f - 1] là ngăn của tần suất f, nên ngăn cuối luôn là ngăn của tần suất lớn nhất.
#[derive(Default)]
struct FreqStack {
    freq: HashMap<i32, usize>,
    group: Vec<Vec<i32>>,
}

impl Fs for FreqStack {
    fn push(&mut self, val: i32) {
        let f = self.freq.entry(val).or_insert(0);
        *f += 1;
        if *f > self.group.len() {
            self.group.push(Vec::new());
        }
        self.group[*f - 1].push(val);
    }
    fn pop(&mut self) -> i32 {
        let top = self.group.last_mut().unwrap();
        let val = top.pop().unwrap();
        // top mượn self.group; kiểm tra rỗng xong mới đụng tới self.group lần nữa
        if top.is_empty() {
            self.group.pop(); // val vẫn còn một bản ở ngăn ngay dưới
        }
        *self.freq.get_mut(&val).unwrap() -= 1;
        val
    }
}
// END SOLUTION

const P: i32 = -1; // một lần pop (giá trị thật luôn ≥ 0)

// Đáp án mẫu: đếm lại từ đầu mỗi lần pop, viết thẳng theo định nghĩa.
fn reference(ops: &[i32]) -> Vec<i32> {
    let (mut items, mut out) = (Vec::new(), Vec::new());
    for &op in ops {
        if op != P {
            items.push(op);
            continue;
        }
        let mut cnt: HashMap<i32, usize> = HashMap::new();
        for &v in &items {
            *cnt.entry(v).or_insert(0) += 1;
        }
        let mut best: Option<usize> = None;
        for i in (0..items.len()).rev() {
            if best.map_or(true, |b| cnt[&items[i]] > cnt[&items[b]]) {
                best = Some(i);
            }
        }
        out.push(items.remove(best.unwrap()));
    }
    out
}

fn run(mut s: Box<dyn Fs>, ops: &[i32]) -> Vec<i32> {
    let mut out = Vec::new();
    for &op in ops {
        if op == P {
            out.push(s.pop());
        } else {
            s.push(op);
        }
    }
    out
}

fn all_match(ops: &[i32], want: &[i32]) -> bool {
    let makers: [fn() -> Box<dyn Fs>; 3] = [
        || Box::new(ScanFreqStack::default()),
        || Box::new(HeapFreqStack::default()),
        || Box::new(FreqStack::default()),
    ];
    makers.iter().all(|mk| run(mk(), ops) == want)
}

fn main() {
    let hand: Vec<(Vec<i32>, Vec<i32>)> = vec![
        (vec![4, 7, 4, 9, 7, 4, P, P, P, P, P, P], vec![4, 7, 4, 9, 7, 4]),
        (vec![1, 1, P, 2, P, P], vec![1, 2, 1]),
        (vec![5, 5, 5, P, P, P], vec![5, 5, 5]),
        (vec![0, 1_000_000_000, 0, P, P, P], vec![0, 1_000_000_000, 0]),
    ];
    let (mut ok, mut total) = (0, 0);
    for (ops, want) in &hand {
        total += 1;
        if all_match(ops, want) {
            ok += 1;
        } else {
            println!("sai ở ca viết tay {}", total);
        }
    }
    let mut seed: u32 = 895;
    let mut rnd = |n: u32| {
        seed = seed.wrapping_mul(1103515245).wrapping_add(12345);
        ((seed >> 8) % n) as i32
    };
    for t in 0..10 {
        let (mut ops, mut size) = (Vec::new(), 0);
        for _ in 0..2000 {
            if size > 0 && rnd(10) < 4 {
                ops.push(P);
                size -= 1;
            } else {
                ops.push(rnd(6));
                size += 1;
            }
        }
        total += 1;
        if all_match(&ops, &reference(&ops)) {
            ok += 1;
        } else {
            println!("sai ở ca ngẫu nhiên {}", t);
        }
    }
    println!("{}/{} ca đúng", ok, total);
}
