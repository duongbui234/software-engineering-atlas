// LeetCode 622: Design Circular Queue.
// Chạy: rustc --edition 2021 -O solution.rs -o circular_queue && ./circular_queue
use std::cell::RefCell;
use std::rc::Rc;

// BEGIN SOLUTION
// Mỗi kiểu có en_queue, de_queue, front, rear, is_empty, is_full như đề; sức chứa k cố định.
// front và rear trả -1 khi hàng đợi rỗng.
trait Cq {
    fn en_queue(&mut self, value: i32) -> bool;
    fn de_queue(&mut self) -> bool;
    fn front(&self) -> i32;
    fn rear(&self) -> i32;
    fn is_empty(&self) -> bool;
    fn is_full(&self) -> bool;
}

// Cách 1: Vec thường, de_queue bỏ phần tử đầu và dời mọi phần tử còn lại lên một ô. O(k) mỗi de_queue.
struct ShiftQueue {
    items: Vec<i32>,
    k: usize,
}

impl Cq for ShiftQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.items.len() == self.k {
            return false;
        }
        self.items.push(value);
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.items.is_empty() {
            return false;
        }
        self.items.remove(0); // dời mọi phần tử phía sau: O(n)
        true
    }
    fn front(&self) -> i32 {
        self.items.first().copied().unwrap_or(-1)
    }
    fn rear(&self) -> i32 {
        self.items.last().copied().unwrap_or(-1)
    }
    fn is_empty(&self) -> bool {
        self.items.is_empty()
    }
    fn is_full(&self) -> bool {
        self.items.len() == self.k
    }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi en_queue cấp một nút.
// Nút cuối được hai chỗ cùng trỏ tới (nút trước nó và tail), mà Box chỉ có một chủ,
// nên dùng Rc (nhiều chủ, đếm tham chiếu) và RefCell (sửa next qua tham chiếu dùng chung).
struct LNode {
    value: i32,
    next: Option<Rc<RefCell<LNode>>>,
}

struct LinkedQueue {
    head: Option<Rc<RefCell<LNode>>>,
    tail: Option<Rc<RefCell<LNode>>>,
    size: usize,
    k: usize,
}

impl Cq for LinkedQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.size == self.k {
            return false;
        }
        let node = Rc::new(RefCell::new(LNode { value, next: None }));
        match self.tail.take() {
            Some(t) => t.borrow_mut().next = Some(Rc::clone(&node)),
            None => self.head = Some(Rc::clone(&node)),
        }
        self.tail = Some(node);
        self.size += 1;
        true
    }
    fn de_queue(&mut self) -> bool {
        match self.head.take() {
            None => false,
            Some(h) => {
                self.head = h.borrow_mut().next.take();
                if self.head.is_none() {
                    self.tail = None; // vừa lấy phần tử cuối cùng
                }
                self.size -= 1;
                true
            }
        }
    }
    fn front(&self) -> i32 {
        self.head.as_ref().map_or(-1, |h| h.borrow().value)
    }
    fn rear(&self) -> i32 {
        self.tail.as_ref().map_or(-1, |t| t.borrow().value)
    }
    fn is_empty(&self) -> bool {
        self.size == 0
    }
    fn is_full(&self) -> bool {
        self.size == self.k
    }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một Vec k ô cấp một lần.
struct MyCircularQueue {
    buf: Vec<i32>,
    head: usize,  // ô của phần tử đầu
    count: usize, // số phần tử đang có
}

impl MyCircularQueue {
    fn new(k: i32) -> Self {
        MyCircularQueue { buf: vec![0; k as usize], head: 0, count: 0 }
    }
}

impl Cq for MyCircularQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.count == self.buf.len() {
            return false;
        }
        let k = self.buf.len();
        self.buf[(self.head + self.count) % k] = value; // ô ngay sau phần tử cuối, quấn về 0
        self.count += 1;
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.count == 0 {
            return false;
        }
        self.head = (self.head + 1) % self.buf.len();
        self.count -= 1;
        true
    }
    fn front(&self) -> i32 {
        if self.count == 0 { -1 } else { self.buf[self.head] }
    }
    fn rear(&self) -> i32 {
        if self.count == 0 { -1 } else { self.buf[(self.head + self.count - 1) % self.buf.len()] }
    }
    fn is_empty(&self) -> bool {
        self.count == 0
    }
    fn is_full(&self) -> bool {
        self.count == self.buf.len()
    }
}

// Cách 3b: chỉ giữ head và tail, Vec k + 1 ô, luôn bỏ trống một ô.
// head == tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
struct SlackQueue {
    buf: Vec<i32>,
    head: usize, // ô của phần tử đầu
    tail: usize, // ô sẽ ghi phần tử kế tiếp
}

impl Cq for SlackQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.is_full() {
            return false;
        }
        self.buf[self.tail] = value;
        self.tail = (self.tail + 1) % self.buf.len();
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.is_empty() {
            return false;
        }
        self.head = (self.head + 1) % self.buf.len();
        true
    }
    fn front(&self) -> i32 {
        if self.is_empty() { -1 } else { self.buf[self.head] }
    }
    fn rear(&self) -> i32 {
        // usize không âm được: tail - 1 khi tail = 0 sẽ panic, nên cộng n trước rồi mới trừ
        let n = self.buf.len();
        if self.is_empty() { -1 } else { self.buf[(self.tail + n - 1) % n] }
    }
    fn is_empty(&self) -> bool {
        self.head == self.tail
    }
    fn is_full(&self) -> bool {
        (self.tail + 1) % self.buf.len() == self.head
    }
}
// END SOLUTION

// Mỗi thao tác: (mã, tham số); mã 0 = en_queue, 1 = de_queue, 2 = front, 3 = rear, 4 = is_empty, 5 = is_full.
// Kết quả viết thành số: true = 1, false = 0, còn front/rear giữ nguyên.
const EN: u8 = 0;
const DE: u8 = 1;
const FRONT: u8 = 2;
const REAR: u8 = 3;
const EMPTY: u8 = 4;
const FULL: u8 = 5;

fn run(q: &mut dyn Cq, ops: &[(u8, i32)]) -> Vec<i32> {
    ops.iter()
        .map(|&(code, arg)| match code {
            EN => q.en_queue(arg) as i32,
            DE => q.de_queue() as i32,
            FRONT => q.front(),
            REAR => q.rear(),
            EMPTY => q.is_empty() as i32,
            _ => q.is_full() as i32,
        })
        .collect()
}

// Đáp án mẫu: Vec chỉ thêm vào cuối, cộng một chỉ số "đầu" chỉ tăng, không quấn vòng.
fn reference(k: usize, ops: &[(u8, i32)]) -> Vec<i32> {
    let (mut all, mut start, mut out) = (Vec::new(), 0usize, Vec::new());
    for &(code, arg) in ops {
        let n = all.len() - start;
        out.push(match code {
            EN => {
                if n == k {
                    0
                } else {
                    all.push(arg);
                    1
                }
            }
            DE => {
                if n == 0 {
                    0
                } else {
                    start += 1;
                    1
                }
            }
            FRONT => if n == 0 { -1 } else { all[start] },
            REAR => if n == 0 { -1 } else { all[all.len() - 1] },
            EMPTY => (n == 0) as i32,
            _ => (n == k) as i32,
        });
    }
    out
}

fn all_match(k: usize, ops: &[(u8, i32)], want: &[i32]) -> bool {
    let mut queues: Vec<Box<dyn Cq>> = vec![
        Box::new(ShiftQueue { items: Vec::new(), k }),
        Box::new(LinkedQueue { head: None, tail: None, size: 0, k }),
        Box::new(MyCircularQueue::new(k as i32)),
        Box::new(SlackQueue { buf: vec![0; k + 1], head: 0, tail: 0 }),
    ];
    queues.iter_mut().all(|q| run(q.as_mut(), ops) == want)
}

fn main() {
    let hand: Vec<(usize, Vec<(u8, i32)>, Vec<i32>)> = vec![
        (
            2,
            vec![(FRONT, 0), (REAR, 0), (EMPTY, 0), (DE, 0), (EN, 7), (EN, 8), (FULL, 0), (EN, 9), (DE, 0),
                 (EN, 9), (FRONT, 0), (REAR, 0), (DE, 0), (DE, 0), (EMPTY, 0), (FRONT, 0)],
            vec![-1, -1, 1, 0, 1, 1, 1, 0, 1, 1, 8, 9, 1, 1, 1, -1],
        ),
        (
            1,
            vec![(EN, 0), (FULL, 0), (REAR, 0), (FRONT, 0), (EN, 1), (DE, 0), (EMPTY, 0), (REAR, 0)],
            vec![1, 1, 0, 0, 0, 1, 1, -1],
        ),
    ];
    let (mut ok, mut total) = (0, 0);
    for (k, ops, want) in &hand {
        total += 1;
        if all_match(*k, ops, want) {
            ok += 1;
        } else {
            println!("sai ở ca viết tay {}", total);
        }
    }
    let mut seed: u32 = 622;
    let mut rnd = |n: u32| {
        seed = seed.wrapping_mul(1103515245).wrapping_add(12345);
        (seed >> 8) % n
    };
    let codes = [EN, EN, DE, FRONT, REAR, EMPTY, FULL];
    for t in 0..12 {
        let k = 1 + rnd(8) as usize;
        let mut ops = Vec::new();
        for _ in 0..300 {
            let code = codes[rnd(codes.len() as u32) as usize];
            let arg = if code == EN { rnd(1001) as i32 } else { 0 };
            ops.push((code, arg));
        }
        total += 1;
        if all_match(k, &ops, &reference(k, &ops)) {
            ok += 1;
        } else {
            println!("sai ở ca ngẫu nhiên {}", t);
        }
    }
    println!("{}/{} ca đúng", ok, total);
}
