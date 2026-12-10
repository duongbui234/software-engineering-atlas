// Ga ARR-10: thiết kế stack và queue. Bốn cấu trúc dựng trên mảng hoặc trên cấu trúc còn lại.
use std::collections::{HashMap, VecDeque};
use std::panic;

// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
#[derive(Default)]
struct MyQueue {
    inbox: Vec<i32>,
    outbox: Vec<i32>,
    moves: usize, // số lần một phần tử bị dời từ inbox sang outbox
}

impl MyQueue {
    fn new() -> Self {
        Self::default()
    }

    fn push(&mut self, x: i32) {
        self.inbox.push(x);
    }

    fn pop(&mut self) -> i32 {
        self.refill();
        self.outbox.pop().unwrap()
    }

    fn peek(&mut self) -> i32 {
        self.refill();
        *self.outbox.last().unwrap()
    }

    fn empty(&self) -> bool {
        self.inbox.is_empty() && self.outbox.is_empty()
    }

    // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
    fn refill(&mut self) {
        if !self.outbox.is_empty() {
            return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
        }
        while let Some(x) = self.inbox.pop() {
            self.outbox.push(x);
            self.moves += 1;
        }
    }
}

// Bản ngây thơ để so: mỗi lần push đổ hết sang ngăn phụ rồi đổ ngược về, để đỉnh luôn là đầu hàng.
#[derive(Default)]
struct EagerQueue {
    main: Vec<i32>,
    spare: Vec<i32>,
    moves: usize,
}

impl EagerQueue {
    fn push(&mut self, x: i32) {
        while let Some(y) = self.main.pop() {
            self.spare.push(y);
            self.moves += 1;
        }
        self.main.push(x);
        while let Some(y) = self.spare.pop() {
            self.main.push(y);
            self.moves += 1;
        }
    }

    fn pop(&mut self) -> i32 {
        self.main.pop().unwrap()
    }
}

// 225. Implement Stack using Queues: một queue, xoay sau mỗi lần push để phần tử mới lên đầu.
// VecDeque chỉ dùng thao tác của queue: push_back (thêm cuối), pop_front (lấy đầu), front, len.
struct MyStack {
    q: VecDeque<i32>,
}

impl MyStack {
    fn new() -> Self {
        Self { q: VecDeque::new() }
    }

    fn push(&mut self, x: i32) {
        self.q.push_back(x);
        for _ in 1..self.q.len() {
            let y = self.q.pop_front().unwrap(); // O(n)
            self.q.push_back(y);
        }
    }

    fn pop(&mut self) -> i32 {
        self.q.pop_front().unwrap()
    }

    fn top(&self) -> i32 {
        *self.q.front().unwrap()
    }

    fn empty(&self) -> bool {
        self.q.is_empty()
    }
}

// 895. Maximum Frequency Stack: mỗi tần suất một ngăn xếp; bản sao ở tần suất thấp được giữ nguyên.
struct FreqStack {
    freq: HashMap<i32, usize>,
    groups: Vec<Vec<i32>>, // groups[f - 1]: các phần tử theo thứ tự đạt tần suất f
}

impl FreqStack {
    fn new() -> Self {
        Self { freq: HashMap::new(), groups: Vec::new() }
    }

    fn push(&mut self, val: i32) {
        let f = self.freq.entry(val).or_insert(0);
        *f += 1;
        if *f > self.groups.len() {
            self.groups.push(Vec::new());
        }
        self.groups[*f - 1].push(val);
    }

    fn pop(&mut self) -> i32 {
        let top = self.groups.last_mut().unwrap(); // ngăn của tần suất lớn nhất
        let val = top.pop().unwrap();
        if top.is_empty() {
            self.groups.pop(); // tần suất lớn nhất giảm đúng 1
        }
        *self.freq.get_mut(&val).unwrap() -= 1;
        val
    }
}

// 622. Design Circular Queue: mảng cố định k ô, nhớ đầu hàng và số phần tử.
struct MyCircularQueue {
    a: Vec<i32>,
    head: usize,
    count: usize,
}

impl MyCircularQueue {
    fn new(k: i32) -> Self {
        Self { a: vec![0; k as usize], head: 0, count: 0 }
    }

    fn en_queue(&mut self, value: i32) -> bool {
        if self.count == self.a.len() {
            return false;
        }
        let k = self.a.len();
        self.a[(self.head + self.count) % k] = value;
        self.count += 1;
        true
    }

    fn de_queue(&mut self) -> bool {
        if self.count == 0 {
            return false;
        }
        self.head = (self.head + 1) % self.a.len();
        self.count -= 1;
        true
    }

    fn front(&self) -> i32 {
        if self.count == 0 { -1 } else { self.a[self.head] }
    }

    fn rear(&self) -> i32 {
        if self.count == 0 { -1 } else { self.a[(self.head + self.count - 1) % self.a.len()] }
    }

    fn is_empty(&self) -> bool {
        self.count == 0
    }

    fn is_full(&self) -> bool {
        self.count == self.a.len()
    }
}

// ---------- Kiểm tra ----------
struct Rng(u32);

impl Rng {
    fn next(&mut self) -> u32 {
        self.0 = self.0.wrapping_mul(1103515245).wrapping_add(12345);
        self.0 >> 1
    }
}

fn random_queue_run(seed: u32) {
    let mut r = Rng(seed);
    let mut mine = MyQueue::new();
    let mut model = VecDeque::new();
    for _ in 0..20_000 {
        let op = r.next() % 4;
        if op <= 1 || model.is_empty() {
            let x = (r.next() % 1000) as i32;
            mine.push(x);
            model.push_back(x);
        } else if op == 2 {
            assert_eq!(mine.pop(), model.pop_front().unwrap());
        } else {
            assert_eq!(mine.peek(), *model.front().unwrap());
        }
        assert_eq!(mine.empty(), model.is_empty());
    }
}

fn random_stack_run(seed: u32) {
    let mut r = Rng(seed);
    let mut mine = MyStack::new();
    let mut model: Vec<i32> = Vec::new();
    for _ in 0..5_000 {
        let op = r.next() % 4;
        if op <= 1 || model.is_empty() {
            let x = (r.next() % 1000) as i32;
            mine.push(x);
            model.push(x);
        } else if op == 2 {
            assert_eq!(mine.pop(), model.pop().unwrap());
        } else {
            assert_eq!(mine.top(), *model.last().unwrap());
        }
        assert_eq!(mine.empty(), model.is_empty());
    }
}

// Mô hình chậm cho 895: giữ cả dãy đã push, mỗi lần pop đếm lại tần suất.
fn slow_freq_pop(items: &mut Vec<i32>) -> i32 {
    let mut count: HashMap<i32, usize> = HashMap::new();
    for &x in items.iter() {
        *count.entry(x).or_insert(0) += 1;
    }
    let best = *count.values().max().unwrap();
    for i in (0..items.len()).rev() {
        if count[&items[i]] == best {
            return items.remove(i); // gần đỉnh nhất trong số hòa
        }
    }
    unreachable!("rỗng")
}

fn random_freq_run(seed: u32) {
    let mut r = Rng(seed);
    let mut mine = FreqStack::new();
    let mut items = Vec::new();
    for _ in 0..3_000 {
        if r.next() % 3 != 0 || items.is_empty() {
            let x = (r.next() % 10) as i32;
            mine.push(x);
            items.push(x);
        } else {
            assert_eq!(mine.pop(), slow_freq_pop(&mut items));
        }
    }
}

fn random_circular_run(seed: u32) {
    let mut r = Rng(seed);
    let k = 1 + (r.next() % 8) as usize;
    let mut mine = MyCircularQueue::new(k as i32);
    let mut model = VecDeque::new();
    for _ in 0..20_000 {
        let op = r.next() % 3;
        if op == 0 {
            let x = (r.next() % 1001) as i32;
            let fits = model.len() < k;
            assert_eq!(mine.en_queue(x), fits);
            if fits {
                model.push_back(x);
            }
        } else if op == 1 {
            assert_eq!(mine.de_queue(), !model.is_empty());
            model.pop_front();
        }
        assert_eq!(mine.front(), model.front().copied().unwrap_or(-1));
        assert_eq!(mine.rear(), model.back().copied().unwrap_or(-1));
        assert_eq!(mine.is_empty(), model.is_empty());
        assert_eq!(mine.is_full(), model.len() == k);
    }
}

fn main() {
    let mut cases: Vec<(String, Box<dyn Fn()>)> = vec![
        ("232 push, peek, pop".into(), Box::new(|| {
            let mut q = MyQueue::new();
            q.push(1);
            q.push(2);
            assert_eq!(q.peek(), 1);
            assert_eq!(q.pop(), 1);
            assert!(!q.empty());
        })),
        ("232 push xen giữa các lần pop".into(), Box::new(|| {
            let mut q = MyQueue::new();
            q.push(1);
            q.push(2);
            q.push(3);
            assert_eq!(q.pop(), 1); // dời 3 phần tử sang outbox
            q.push(4); // nằm ở inbox, sau 2 và 3
            assert_eq!(q.pop(), 2);
            assert_eq!(q.pop(), 3);
            assert_eq!(q.pop(), 4);
            assert!(q.empty());
        })),
        ("232 mỗi phần tử bị dời đúng một lần".into(), Box::new(|| {
            let mut q = MyQueue::new();
            for i in 0..1000 {
                q.push(i);
                if i % 3 == 0 {
                    q.pop();
                }
            }
            while !q.empty() {
                q.pop();
            }
            assert_eq!(q.moves, 1000);
        })),
        ("225 push, top, pop".into(), Box::new(|| {
            let mut s = MyStack::new();
            s.push(1);
            s.push(2);
            assert_eq!(s.top(), 2);
            assert_eq!(s.pop(), 2);
            assert!(!s.empty());
        })),
        ("225 rỗng rồi dùng lại".into(), Box::new(|| {
            let mut s = MyStack::new();
            s.push(1);
            assert_eq!(s.pop(), 1);
            assert!(s.empty());
            s.push(3);
            s.push(4);
            s.push(5);
            assert_eq!(s.pop(), 5);
            assert_eq!(s.top(), 4);
        })),
        ("895 tần suất rồi tới gần đỉnh".into(), Box::new(|| {
            let mut f = FreqStack::new();
            for x in [2, 9, 2, 9, 3, 2] {
                f.push(x);
            }
            assert_eq!(f.pop(), 2); // 2 xuất hiện 3 lần
            assert_eq!(f.pop(), 9); // 2 và 9 cùng 2 lần, 9 gần đỉnh hơn
            assert_eq!(f.pop(), 2);
            assert_eq!(f.pop(), 3); // mọi số còn 1 lần, 3 vào sau cùng
        })),
        ("895 toàn số khác nhau thì như stack thường".into(), Box::new(|| {
            let mut f = FreqStack::new();
            for x in [1, 2, 3] {
                f.push(x);
            }
            assert_eq!(f.pop(), 3);
            assert_eq!(f.pop(), 2);
            assert_eq!(f.pop(), 1);
        })),
        ("622 đầy, từ chối, xoay vòng".into(), Box::new(|| {
            let mut q = MyCircularQueue::new(3);
            assert!(q.en_queue(1));
            assert!(q.en_queue(2));
            assert!(q.en_queue(3));
            assert!(!q.en_queue(4));
            assert_eq!(q.rear(), 3);
            assert!(q.is_full());
            assert!(q.de_queue());
            assert!(q.en_queue(4)); // ghi vào ô 0, quay vòng
            assert_eq!(q.rear(), 4);
            assert_eq!(q.front(), 2);
        })),
        ("622 hàng rỗng".into(), Box::new(|| {
            let mut q = MyCircularQueue::new(2);
            assert_eq!(q.front(), -1);
            assert_eq!(q.rear(), -1);
            assert!(!q.de_queue());
            assert!(q.is_empty());
        })),
        ("622 k = 1".into(), Box::new(|| {
            let mut q = MyCircularQueue::new(1);
            assert!(q.en_queue(7));
            assert!(q.is_full());
            assert!(!q.en_queue(8));
            assert!(q.de_queue());
            assert!(q.is_empty());
            assert!(q.en_queue(8));
            assert_eq!(q.front(), 8);
            assert_eq!(q.rear(), 8);
        })),
    ];
    for seed in 1..=3u32 {
        cases.push((format!("232 ngẫu nhiên, hạt {seed}"), Box::new(move || random_queue_run(seed))));
    }
    for seed in 1..=3u32 {
        cases.push((format!("225 ngẫu nhiên, hạt {seed}"), Box::new(move || random_stack_run(seed))));
    }
    for seed in 1..=3u32 {
        cases.push((format!("895 ngẫu nhiên, hạt {seed}"), Box::new(move || random_freq_run(seed))));
    }
    for seed in 1..=3u32 {
        cases.push((format!("622 ngẫu nhiên, hạt {seed}"), Box::new(move || random_circular_run(seed))));
    }

    panic::set_hook(Box::new(|_| {})); // in "sai: …" thay cho thông báo panic dài
    let mut ok = 0;
    for (name, run) in &cases {
        if panic::catch_unwind(panic::AssertUnwindSafe(|| run())).is_ok() {
            ok += 1;
        } else {
            println!("sai: {name}");
        }
    }

    // Đo: 2000 lần push rồi 2000 lần pop. Đếm số lần dời phần tử giữa hai ngăn xếp.
    let n = 2000;
    let mut eager = EagerQueue::default();
    let mut lazy = MyQueue::new();
    for i in 0..n {
        eager.push(i);
        lazy.push(i);
    }
    for i in 0..n {
        assert_eq!(eager.pop(), i);
        assert_eq!(lazy.pop(), i);
    }
    println!("{n} push rồi {n} pop, dời ngay mỗi lần push: {} lần dời", eager.moves);
    println!("{n} push rồi {n} pop, dời lười khi outbox rỗng: {} lần dời", lazy.moves);
    println!("{ok}/{} ca đúng", cases.len());
}
