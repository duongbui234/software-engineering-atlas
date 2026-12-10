// LeetCode 232: Implement Queue using Stacks.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/solution && /tmp/solution

// BEGIN SOLUTION
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Vec làm ngăn xếp: push, pop, last, len, is_empty đều O(1) ở cuối vector.

// Đổ hết from sang to: thứ tự bị lật ngược. Trả về số phần tử đã dời.
fn pour(from: &mut Vec<i32>, to: &mut Vec<i32>) -> u64 {
    let mut k = 0;
    while let Some(x) = from.pop() {
        to.push(x);
        k += 1;
    }
    k
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
#[derive(Default)]
struct PourBackEveryTime {
    s1: Vec<i32>, // phần tử mới nhất ở đỉnh
    s2: Vec<i32>,
    moved: u64, // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
}

impl PourBackEveryTime {
    fn push(&mut self, x: i32) { self.s1.push(x); }
    fn pop(&mut self) -> i32 {
        self.moved += pour(&mut self.s1, &mut self.s2); // giờ phần tử cũ nhất ở đỉnh s2
        let x = self.s2.pop().unwrap();
        self.moved += pour(&mut self.s2, &mut self.s1); // đổ về như cũ
        x
    }
    fn peek(&mut self) -> i32 {
        self.moved += pour(&mut self.s1, &mut self.s2);
        let x = *self.s2.last().unwrap();
        self.moved += pour(&mut self.s2, &mut self.s1);
        x
    }
    fn empty(&self) -> bool { self.s1.is_empty() }
}

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
#[derive(Default)]
struct PushCostly {
    s1: Vec<i32>,
    s2: Vec<i32>,
    moved: u64,
}

impl PushCostly {
    fn push(&mut self, x: i32) {
        self.moved += pour(&mut self.s1, &mut self.s2);
        self.s1.push(x); // phần tử mới nằm đáy
        self.moved += pour(&mut self.s2, &mut self.s1);
    }
    fn pop(&mut self) -> i32 { self.s1.pop().unwrap() }
    fn peek(&mut self) -> i32 { *self.s1.last().unwrap() }
    fn empty(&self) -> bool { self.s1.is_empty() }
}

// Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
#[derive(Default)]
struct LazyTwoStacks {
    inbox: Vec<i32>,
    outbox: Vec<i32>,
    moved: u64,
}

impl LazyTwoStacks {
    fn push(&mut self, x: i32) { self.inbox.push(x); }
    fn refill(&mut self) {
        if self.outbox.is_empty() {
            // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            self.moved += pour(&mut self.inbox, &mut self.outbox);
        }
    }
    // peek cần &mut self vì có thể phải đổ inbox sang outbox
    fn pop(&mut self) -> i32 {
        self.refill();
        self.outbox.pop().unwrap()
    }
    fn peek(&mut self) -> i32 {
        self.refill();
        *self.outbox.last().unwrap()
    }
    fn empty(&self) -> bool { self.inbox.is_empty() && self.outbox.is_empty() }
}
// END SOLUTION

trait MyQueue {
    fn push(&mut self, x: i32);
    fn pop(&mut self) -> i32;
    fn peek(&mut self) -> i32;
    fn empty(&self) -> bool;
}

macro_rules! impl_queue {
    ($($t:ty),*) => {$(
        impl MyQueue for $t {
            fn push(&mut self, x: i32) { <$t>::push(self, x) }
            fn pop(&mut self) -> i32 { <$t>::pop(self) }
            fn peek(&mut self) -> i32 { <$t>::peek(self) }
            fn empty(&self) -> bool { <$t>::empty(self) }
        }
    )*};
}
impl_queue!(PourBackEveryTime, PushCostly, LazyTwoStacks);

// Một thao tác: (tên, x). Kết quả: -1 cho push, 0/1 cho empty.
type Op = (&'static str, i32);

// Chạy dãy thao tác trên hàng đợi mẫu (Vec cộng chỉ số đầu) để lấy đáp án.
fn expected(ops: &[Op]) -> Vec<i32> {
    let mut reference: Vec<i32> = Vec::new();
    let mut head = 0;
    ops.iter()
        .map(|&(name, x)| match name {
            "push" => { reference.push(x); -1 }
            "pop" => { head += 1; reference[head - 1] }
            "peek" => reference[head],
            _ => (head == reference.len()) as i32,
        })
        .collect()
}

fn run(q: &mut dyn MyQueue, ops: &[Op]) -> Vec<i32> {
    ops.iter()
        .map(|&(name, x)| match name {
            "push" => { q.push(x); -1 }
            "pop" => q.pop(),
            "peek" => q.peek(),
            _ => q.empty() as i32,
        })
        .collect()
}

// Dãy ngẫu nhiên hợp lệ: pop và peek chỉ gọi khi hàng có phần tử, x trong [1, 9] như đề.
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
            ops.push(("peek", 0));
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
    let mut seed: i64 = 232;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    let mut cases = vec![
        parse("push1 push2 peek pop empty pop empty"),
        // đổ sang outbox giữa chừng, rồi đẩy thêm: phần tử mới phải chờ sau các phần tử đã ở outbox
        parse("push3 push1 pop push4 push1 peek pop pop push5 pop pop empty"),
        parse("push7 pop empty push8 push9 pop peek push6 peek"),
    ];
    for _ in 0..5 {
        cases.push(random_ops(2000, &mut rand));
    }
    let mut ok = 0;
    for ops in &cases {
        let want = expected(ops);
        let mut makers: Vec<Box<dyn MyQueue>> = vec![
            Box::new(PourBackEveryTime::default()),
            Box::new(PushCostly::default()),
            Box::new(LazyTwoStacks::default()),
        ];
        if makers.iter_mut().all(|q| run(q.as_mut(), ops) == want) {
            ok += 1;
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
