// LeetCode 225: Implement Stack using Queues.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/solution && /tmp/solution
use std::collections::VecDeque;

// BEGIN SOLUTION
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// VecDeque là mảng vòng nên push_back, pop_front, front, len, is_empty đều O(1).
// Nó làm được cả push_front, pop_back; các kiểu dưới không dùng tới hai hàm đó.

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
#[derive(Default)]
struct PushCostlyTwoQueues {
    q1: VecDeque<i32>,
    q2: VecDeque<i32>,
    moved: u64, // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
}

impl PushCostlyTwoQueues {
    fn push(&mut self, x: i32) {
        self.q2.push_back(x); // phần tử mới đứng đầu q2
        while let Some(y) = self.q1.pop_front() {
            // xếp mọi phần tử cũ vào sau nó
            self.q2.push_back(y);
            self.moved += 1;
        }
        std::mem::swap(&mut self.q1, &mut self.q2);
    }
    fn pop(&mut self) -> i32 { self.q1.pop_front().unwrap() }
    fn top(&self) -> i32 { *self.q1.front().unwrap() }
    fn empty(&self) -> bool { self.q1.is_empty() }
}

// Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
#[derive(Default)]
struct PopCostlyTwoQueues {
    q1: VecDeque<i32>,
    q2: VecDeque<i32>,
    top_value: i32, // nhớ phần tử vào sau cùng để top() là O(1)
    moved: u64,
}

impl PopCostlyTwoQueues {
    fn push(&mut self, x: i32) {
        self.q1.push_back(x);
        self.top_value = x;
    }
    fn pop(&mut self) -> i32 {
        while self.q1.len() > 1 {
            self.top_value = self.q1.pop_front().unwrap(); // phần tử dời sau cùng sẽ là đỉnh mới
            self.q2.push_back(self.top_value);
            self.moved += 1;
        }
        let x = self.q1.pop_front().unwrap();
        std::mem::swap(&mut self.q1, &mut self.q2);
        x
    }
    fn top(&self) -> i32 { self.top_value }
    fn empty(&self) -> bool { self.q1.is_empty() }
}

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay len − 1 phần tử đứng trước nó ra sau.
#[derive(Default)]
struct RotateOnPush {
    q: VecDeque<i32>,
    moved: u64,
}

impl RotateOnPush {
    fn push(&mut self, x: i32) {
        self.q.push_back(x);
        for _ in 1..self.q.len() {
            let y = self.q.pop_front().unwrap();
            self.q.push_back(y);
            self.moved += 1;
        }
    }
    fn pop(&mut self) -> i32 { self.q.pop_front().unwrap() }
    fn top(&self) -> i32 { *self.q.front().unwrap() }
    fn empty(&self) -> bool { self.q.is_empty() }
}

// Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay len − 1 phần tử ra sau rồi lấy đầu hàng.
#[derive(Default)]
struct RotateOnPop {
    q: VecDeque<i32>,
    top_value: i32,
    moved: u64,
}

impl RotateOnPop {
    fn push(&mut self, x: i32) {
        self.q.push_back(x);
        self.top_value = x;
    }
    fn pop(&mut self) -> i32 {
        for _ in 1..self.q.len() {
            self.top_value = self.q.pop_front().unwrap();
            self.q.push_back(self.top_value);
            self.moved += 1;
        }
        self.q.pop_front().unwrap()
    }
    fn top(&self) -> i32 { self.top_value }
    fn empty(&self) -> bool { self.q.is_empty() }
}
// END SOLUTION

trait MyStack {
    fn push(&mut self, x: i32);
    fn pop(&mut self) -> i32;
    fn top(&self) -> i32;
    fn empty(&self) -> bool;
}

macro_rules! impl_stack {
    ($($t:ty),*) => {$(
        impl MyStack for $t {
            fn push(&mut self, x: i32) { <$t>::push(self, x) }
            fn pop(&mut self) -> i32 { <$t>::pop(self) }
            fn top(&self) -> i32 { <$t>::top(self) }
            fn empty(&self) -> bool { <$t>::empty(self) }
        }
    )*};
}
impl_stack!(PushCostlyTwoQueues, PopCostlyTwoQueues, RotateOnPush, RotateOnPop);

// Một thao tác: (tên, x). Kết quả: -1 cho push, 0/1 cho empty.
type Op = (&'static str, i32);

// Chạy dãy thao tác trên ngăn xếp mẫu (Vec) để lấy đáp án.
fn expected(ops: &[Op]) -> Vec<i32> {
    let mut reference: Vec<i32> = Vec::new();
    ops.iter()
        .map(|&(name, x)| match name {
            "push" => { reference.push(x); -1 }
            "pop" => reference.pop().unwrap(),
            "top" => *reference.last().unwrap(),
            _ => reference.is_empty() as i32,
        })
        .collect()
}

fn run(s: &mut dyn MyStack, ops: &[Op]) -> Vec<i32> {
    ops.iter()
        .map(|&(name, x)| match name {
            "push" => { s.push(x); -1 }
            "pop" => s.pop(),
            "top" => s.top(),
            _ => s.empty() as i32,
        })
        .collect()
}

// Dãy ngẫu nhiên hợp lệ: pop và top chỉ gọi khi ngăn xếp có phần tử, x trong [1, 9] như đề.
fn random_ops(len: usize, rand: &mut impl FnMut(i64) -> i64) -> Vec<Op> {
    let mut ops = Vec::new();
    let mut size = 0;
    for _ in 0..len {
        let r = rand(10);
        if size == 0 || r < 4 {
            ops.push(("push", 1 + rand(9) as i32));
            size += 1;
        } else if r < 7 {
            ops.push(("pop", 0));
            size -= 1;
        } else if r < 9 {
            ops.push(("top", 0));
        } else {
            ops.push(("empty", 0));
        }
    }
    ops
}

fn parse(s: &'static str) -> Vec<Op> {
    s.split(' ')
        .map(|t| match t.strip_prefix("push") {
            Some(d) => ("push", d.parse().unwrap()),
            None => (t, 0),
        })
        .collect()
}

fn main() {
    let mut seed: i64 = 225;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    let mut cases = vec![
        parse("push1 push2 top pop empty pop empty"),
        parse("push3 push1 push4 push1 push5 top pop pop top pop pop pop empty"),
        parse("push7 pop empty push8 push9 pop top push6 top"),
    ];
    for _ in 0..5 {
        cases.push(random_ops(2000, &mut rand));
    }
    let mut ok = 0;
    for ops in &cases {
        let want = expected(ops);
        let mut makers: Vec<Box<dyn MyStack>> = vec![
            Box::new(PushCostlyTwoQueues::default()),
            Box::new(PopCostlyTwoQueues::default()),
            Box::new(RotateOnPush::default()),
            Box::new(RotateOnPop::default()),
        ];
        if makers.iter_mut().all(|s| run(s.as_mut(), ops) == want) {
            ok += 1;
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
