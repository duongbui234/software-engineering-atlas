use std::collections::HashMap;

// BEGIN SOLUTION
// Cách 1: mỗi key nhớ tần suất và lần dùng cuối; đầy thì quét tìm nạn nhân.
struct ScanLfu {
    capacity: usize,
    clock: u64,
    entries: HashMap<i32, (i32, u32, u64)>, // key -> (value, freq, tick)
}

impl ScanLfu {
    fn new(capacity: i32) -> Self {
        ScanLfu { capacity: capacity as usize, clock: 0, entries: HashMap::new() }
    }

    fn get(&mut self, key: i32) -> i32 {
        self.clock += 1;
        match self.entries.get_mut(&key) {
            None => -1,
            Some(e) => {
                e.1 += 1;
                e.2 = self.clock;
                e.0
            }
        }
    }

    fn put(&mut self, key: i32, value: i32) {
        self.clock += 1;
        if let Some(e) = self.entries.get_mut(&key) {
            *e = (value, e.1 + 1, self.clock);
            return;
        }
        if self.entries.len() == self.capacity {
            let victim = *self.entries.iter().min_by_key(|(_, e)| (e.1, e.2)).unwrap().0;
            self.entries.remove(&victim);
        }
        self.entries.insert(key, (value, 1, self.clock));
    }
}

// Cách 2: mỗi tần suất một danh sách hai chiều (mới dùng ở đầu), cộng min_freq.
// Rust không thích con trỏ hai chiều, nên các nút nằm trong một Vec và trỏ nhau bằng chỉ số.
struct Node {
    key: i32,
    value: i32,
    freq: u32,
    prev: usize,
    next: usize,
}

struct LFUCache {
    capacity: usize,
    min_freq: u32,
    arena: Vec<Node>,
    free: Vec<usize>,               // ô trống để dùng lại
    nodes: HashMap<i32, usize>,     // key -> chỉ số nút
    buckets: HashMap<u32, (usize, usize)>, // freq -> (nút canh, số nút)
}

impl LFUCache {
    fn new(capacity: i32) -> Self {
        LFUCache {
            capacity: capacity as usize,
            min_freq: 0,
            arena: Vec::new(),
            free: Vec::new(),
            nodes: HashMap::new(),
            buckets: HashMap::new(),
        }
    }

    fn alloc(&mut self, key: i32, value: i32, freq: u32) -> usize {
        let node = Node { key, value, freq, prev: 0, next: 0 };
        let i = match self.free.pop() {
            Some(i) => {
                self.arena[i] = node;
                i
            }
            None => {
                self.arena.push(node);
                self.arena.len() - 1
            }
        };
        self.arena[i].prev = i;
        self.arena[i].next = i;
        i
    }

    fn unlink(&mut self, i: usize) {
        let (p, n) = (self.arena[i].prev, self.arena[i].next);
        self.arena[p].next = n;
        self.arena[n].prev = p;
        let freq = self.arena[i].freq;
        let bucket = self.buckets.get_mut(&freq).unwrap();
        bucket.1 -= 1;
        if bucket.1 == 0 {
            let head = bucket.0;
            self.buckets.remove(&freq);
            self.free.push(head);
            if self.min_freq == freq {
                self.min_freq += 1;
            }
        }
    }

    fn push_front(&mut self, i: usize) {
        let freq = self.arena[i].freq;
        let head = match self.buckets.get(&freq) {
            Some(&(h, _)) => h,
            None => {
                let h = self.alloc(0, 0, 0); // nút canh: head.next mới nhất, head.prev cũ nhất
                self.buckets.insert(freq, (h, 0));
                h
            }
        };
        let first = self.arena[head].next;
        self.arena[i].prev = head;
        self.arena[i].next = first;
        self.arena[first].prev = i;
        self.arena[head].next = i;
        self.buckets.get_mut(&freq).unwrap().1 += 1;
    }

    fn touch(&mut self, i: usize) {
        self.unlink(i);
        self.arena[i].freq += 1;
        self.push_front(i);
    }

    fn get(&mut self, key: i32) -> i32 {
        match self.nodes.get(&key) {
            None => -1,
            Some(&i) => {
                self.touch(i);
                self.arena[i].value
            }
        }
    }

    fn put(&mut self, key: i32, value: i32) {
        if let Some(&i) = self.nodes.get(&key) {
            self.arena[i].value = value;
            self.touch(i);
            return;
        }
        if self.nodes.len() == self.capacity {
            let head = self.buckets[&self.min_freq].0;
            let victim = self.arena[head].prev;
            self.unlink(victim);
            self.nodes.remove(&self.arena[victim].key);
            self.free.push(victim);
        }
        let i = self.alloc(key, value, 1);
        self.nodes.insert(key, i);
        self.push_front(i);
        self.min_freq = 1;
    }
}
// END SOLUTION

fn main() {
    // Mỗi thao tác: (0, key, value) là put, (1, key, kỳ vọng) là get.
    let cases: Vec<(i32, Vec<(i32, i32, i32)>)> = vec![
        (3, vec![(0, 1, 10), (0, 2, 20), (0, 3, 30), (1, 1, 10), (1, 2, 20), (0, 4, 40), (1, 3, -1),
                 (0, 2, 25), (0, 5, 50), (1, 4, -1), (1, 2, 25), (1, 5, 50), (1, 1, 10)]),
        (1, vec![(0, 1, 1), (0, 2, 2), (1, 1, -1), (1, 2, 2), (0, 3, 3), (1, 2, -1), (1, 3, 3)]),
        (2, vec![(0, 1, 1), (0, 2, 2), (1, 2, 2), (1, 1, 1), (0, 3, 3), (1, 2, -1), (1, 1, 1), (1, 3, 3)]),
        (2, vec![(0, 1, 1), (0, 2, 2), (0, 1, 100), (0, 2, 200), (1, 1, 100), (1, 2, 200)]),
        (2, vec![(0, 1, 1), (1, 1, 1), (1, 1, 1), (0, 2, 2), (1, 2, 2), (0, 3, 3), (0, 4, 4),
                 (1, 3, -1), (1, 4, 4), (1, 1, 1), (1, 2, -1)]),
    ];
    let mut ok = 0;
    for (cap, ops) in &cases {
        let mut a = ScanLfu::new(*cap);
        let mut b = LFUCache::new(*cap);
        let mut good = true;
        for &(kind, key, x) in ops {
            if kind == 0 {
                a.put(key, x);
                b.put(key, x);
            } else {
                good &= a.get(key) == x;
                good &= b.get(key) == x;
            }
        }
        ok += good as usize;
    }

    // Ca ngẫu nhiên: hai cách phải trả cùng kết quả (MINSTD, seed 42).
    let mut seed: u64 = 42;
    let mut next = || {
        seed = seed * 48271 % 2147483647;
        seed as i32
    };
    let mut same = true;
    for cap in 1..=4 {
        let mut a = ScanLfu::new(cap);
        let mut b = LFUCache::new(cap);
        for _ in 0..500 {
            let key = next() % 8;
            let r = next();
            if r % 2 == 0 {
                same &= a.get(key) == b.get(key);
            } else {
                a.put(key, r % 1000);
                b.put(key, r % 1000);
            }
        }
    }
    ok += same as usize;
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
