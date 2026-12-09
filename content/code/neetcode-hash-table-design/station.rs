// Ga ARR-09: thiết kế bảng băm. Bảng tự dựng trên Vec, không dùng HashMap hay HashSet có sẵn cho chính bảng.
use std::collections::{HashMap, HashSet};
use std::time::Instant;

// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ bằng wrapping_mul (tràn số là cố ý), rồi lấy `bits` bit cao.
// Phép * thường sẽ panic khi tràn ở bản debug.
fn fib_slot(key: i32, bits: u32) -> usize {
    ((key as u32).wrapping_mul(0x9E37_79B1) >> (32 - bits)) as usize
}

struct ChainNode {
    key: i32,
    value: i32,
    next: Option<Box<ChainNode>>,
}

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
struct MyHashMap {
    bits: u32, // 2^3 = 8 ô lúc đầu
    heads: Vec<Option<Box<ChainNode>>>,
    size: usize,
    slot: fn(i32, u32) -> usize, // chọn ô; phép đo thay bằng mask_slot
}

impl MyHashMap {
    fn new() -> Self {
        MyHashMap { bits: 3, heads: (0..8).map(|_| None).collect(), size: 0, slot: fib_slot }
    }

    fn put(&mut self, key: i32, value: i32) {
        let i = (self.slot)(key, self.bits);
        let mut cur = self.heads[i].as_deref_mut();
        while let Some(node) = cur {
            if node.key == key {
                node.value = value; // khóa đã có: ghi đè
                return;
            }
            cur = node.next.as_deref_mut();
        }
        let next = self.heads[i].take();
        self.heads[i] = Some(Box::new(ChainNode { key, value, next })); // thêm vào đầu chuỗi
        self.size += 1;
        if self.size * 4 > self.heads.len() * 3 {
            self.grow(); // load factor > 0,75
        }
    }

    fn get(&self, key: i32) -> i32 {
        let mut cur = self.heads[(self.slot)(key, self.bits)].as_deref();
        while let Some(node) = cur {
            if node.key == key {
                return node.value;
            }
            cur = node.next.as_deref();
        }
        -1
    }

    fn remove(&mut self, key: i32) {
        let i = (self.slot)(key, self.bits);
        // cur trỏ vào chỗ đang giữ nút (đầu ô hoặc trường next): xóa đầu chuỗi và giữa chuỗi như nhau.
        let mut cur = &mut self.heads[i];
        while cur.as_ref().is_some_and(|n| n.key != key) {
            cur = &mut cur.as_mut().unwrap().next;
        }
        if let Some(node) = cur.take() {
            *cur = node.next;
            self.size -= 1;
        }
    }

    // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
    fn grow(&mut self) {
        self.bits += 1;
        let old = std::mem::replace(&mut self.heads, (0..1usize << self.bits).map(|_| None).collect());
        for mut head in old {
            while let Some(mut node) = head {
                head = node.next.take();
                let j = (self.slot)(node.key, self.bits);
                node.next = self.heads[j].take();
                self.heads[j] = Some(node);
            }
        }
    }

    fn longest_chain(&self) -> usize {
        let mut best = 0;
        for head in &self.heads {
            let (mut len, mut cur) = (0, head.as_deref());
            while let Some(node) = cur {
                len += 1;
                cur = node.next.as_deref();
            }
            best = best.max(len);
        }
        best
    }
}

const EMPTY: i32 = -1; // ô chưa từng dùng: dừng dò
const TOMB: i32 = -2; // ô từng có khóa đã xóa: dò tiếp, nhưng được phép ghi đè

// 705. Design HashSet: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ.
struct MyHashSet {
    bits: u32,
    keys: Vec<i32>,
    used: usize, // khóa sống + bia mộ: số ô không còn EMPTY
    size: usize, // chỉ khóa sống
}

impl MyHashSet {
    fn new() -> Self {
        MyHashSet { bits: 3, keys: vec![EMPTY; 8], used: 0, size: 0 }
    }

    fn add(&mut self, key: i32) {
        let mask = self.keys.len() - 1;
        let mut i = fib_slot(key, self.bits);
        let mut tomb = None;
        while self.keys[i] != EMPTY {
            if self.keys[i] == key {
                return;
            }
            if self.keys[i] == TOMB && tomb.is_none() {
                tomb = Some(i);
            }
            i = (i + 1) & mask;
        }
        match tomb {
            Some(t) => i = t, // dùng lại bia mộ đầu tiên, used không đổi
            None => self.used += 1,
        }
        self.keys[i] = key;
        self.size += 1;
        if self.used * 2 > self.keys.len() {
            self.rebuild(); // giữ ít nhất một nửa số ô EMPTY
        }
    }

    fn contains(&self, key: i32) -> bool {
        self.find(key).is_some()
    }

    fn remove(&mut self, key: i32) {
        if let Some(i) = self.find(key) {
            self.keys[i] = TOMB; // không ghi EMPTY: sẽ cắt đứt đường dò của các khóa phía sau
            self.size -= 1;
        }
    }

    fn find(&self, key: i32) -> Option<usize> {
        let mask = self.keys.len() - 1;
        let mut i = fib_slot(key, self.bits);
        while self.keys[i] != EMPTY {
            if self.keys[i] == key {
                return Some(i);
            }
            i = (i + 1) & mask;
        }
        None
    }

    // Dựng lại bảng với số ô ít nhất gấp 4 lần số khóa sống; bia mộ biến mất.
    fn rebuild(&mut self) {
        self.bits = 3;
        while (1usize << self.bits) < 4 * self.size {
            self.bits += 1;
        }
        let old = std::mem::replace(&mut self.keys, vec![EMPTY; 1 << self.bits]);
        self.used = self.size;
        let mask = self.keys.len() - 1;
        for k in old.into_iter().filter(|&k| k >= 0) {
            let mut i = fib_slot(k, self.bits);
            while self.keys[i] != EMPTY {
                i = (i + 1) & mask;
            }
            self.keys[i] = k;
        }
    }
}

// Bản sai để đo: lấy bit THẤP của khóa làm chỉ số ô.
fn mask_slot(key: i32, bits: u32) -> usize {
    (key as usize) & ((1 << bits) - 1)
}

// Sinh số giả ngẫu nhiên có hạt giống để mỗi lần chạy giống nhau.
struct Rng(u32);

impl Rng {
    fn next(&mut self) -> i32 {
        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);
        (self.0 >> 1) as i32
    }

    // Khóa trong [0, 10^6]: nửa nhỏ để đụng nhau nhiều, nửa là bội của 1024.
    fn key(&mut self) -> i32 {
        if self.next() % 2 == 0 {
            self.next() % 3000
        } else {
            (self.next() % 977) * 1024
        }
    }
}

fn random_map_run(seed: u32) -> bool {
    let mut r = Rng(seed);
    let (mut mine, mut oracle) = (MyHashMap::new(), HashMap::new());
    for _ in 0..20_000 {
        let key = r.key();
        match r.next() % 3 {
            0 => {
                let v = r.next() % 1_000_001;
                mine.put(key, v);
                oracle.insert(key, v);
            }
            1 => {
                mine.remove(key);
                oracle.remove(&key);
            }
            _ => {
                if mine.get(key) != *oracle.get(&key).unwrap_or(&-1) {
                    return false;
                }
            }
        }
    }
    mine.size == oracle.len()
}

fn random_set_run(seed: u32) -> bool {
    let mut r = Rng(seed);
    let (mut mine, mut oracle) = (MyHashSet::new(), HashSet::new());
    for _ in 0..20_000 {
        let key = r.key();
        match r.next() % 3 {
            0 => {
                mine.add(key);
                oracle.insert(key);
            }
            1 => {
                mine.remove(key);
                oracle.remove(&key);
            }
            _ => {
                if mine.contains(key) != oracle.contains(&key) {
                    return false;
                }
            }
        }
    }
    mine.size == oracle.len()
}

fn measure(name: &str, mut m: MyHashMap) {
    let start = Instant::now();
    for k in 0..20_000 {
        m.put(k * 1024, k);
    }
    for k in 0..20_000 {
        m.get(k * 1024);
    }
    let ms = start.elapsed().as_secs_f64() * 1000.0;
    println!("{name}: {ms:.1} ms, chuỗi dài nhất {}", m.longest_chain());
}

fn main() {
    let mut cases: Vec<(String, Box<dyn Fn() -> bool>)> = vec![
        ("706 ghi, đọc, ghi đè, xóa".into(), Box::new(|| {
            let mut m = MyHashMap::new();
            m.put(5, 50);
            m.put(13, 130);
            let mut ok = m.get(5) == 50 && m.get(7) == -1;
            m.put(13, 7);
            ok = ok && m.get(13) == 7;
            m.remove(13);
            ok && m.get(13) == -1
        })),
        ("706 khóa 0, khóa 10^6, giá trị 0".into(), Box::new(|| {
            let mut m = MyHashMap::new();
            m.put(0, 0);
            m.put(1_000_000, 1_000_000);
            m.get(0) == 0 && m.get(1_000_000) == 1_000_000
        })),
        ("706 xóa khóa không có".into(), Box::new(|| {
            let mut m = MyHashMap::new();
            m.put(1, 1);
            m.remove(2);
            m.get(1) == 1 && m.size == 1
        })),
        ("706 nới bảng 1000 khóa".into(), Box::new(|| {
            let mut m = MyHashMap::new();
            for k in 0..1000 {
                m.put(k * 7, k);
            }
            (0..1000).all(|k| m.get(k * 7) == k) && m.size == 1000
        })),
        ("705 thêm, hỏi, xóa".into(), Box::new(|| {
            let mut s = MyHashSet::new();
            s.add(4);
            s.add(9);
            let ok = s.contains(4) && !s.contains(3);
            s.add(9);
            s.remove(9);
            ok && !s.contains(9) && s.size == 1
        })),
        ("705 xóa giữa một cụm rồi thêm lại".into(), Box::new(|| {
            // Sáu khóa này cùng rơi vào ô 0 khi bảng có 32 ô, nên nằm liền nhau thành một cụm.
            let cluster = [0, 34, 68, 89, 123, 178];
            let mut s = MyHashSet::new();
            for &k in &cluster {
                s.add(k);
            }
            s.remove(68);
            let ok = cluster.iter().all(|&k| s.contains(k) == (k != 68)); // dò phải vượt qua bia mộ
            s.add(68);
            ok && s.contains(68) && s.size == 6
        })),
        ("705 nhiều bia mộ".into(), Box::new(|| {
            let mut s = MyHashSet::new();
            for round in 0..50 {
                for k in 0..100 {
                    s.add(round * 100 + k);
                }
                for k in 0..100 {
                    s.remove(round * 100 + k);
                }
            }
            !s.contains(123) && s.size == 0
        })),
    ];
    for seed in 1..=5u32 {
        cases.push((format!("706 ngẫu nhiên, hạt {seed}"), Box::new(move || random_map_run(seed))));
    }
    for seed in 1..=5u32 {
        cases.push((format!("705 ngẫu nhiên, hạt {seed}"), Box::new(move || random_set_run(seed))));
    }

    let mut ok = 0;
    for (name, run) in &cases {
        if run() {
            ok += 1;
        } else {
            println!("sai: {name}");
        }
    }

    // Đo: 20 000 khóa đều là bội của 1024. Bit thấp của chúng toàn 0.
    let mut masked = MyHashMap::new();
    masked.slot = mask_slot;
    measure("20000 khóa bội 1024, lấy bit thấp", masked);
    measure("20000 khóa bội 1024, băm Fibonacci", MyHashMap::new());
    println!("{ok}/{} ca đúng", cases.len());
}
