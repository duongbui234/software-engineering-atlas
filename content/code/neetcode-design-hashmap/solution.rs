// LeetCode 706: Design HashMap.
// Chạy: rustc --edition 2021 -O solution.rs -o hashmap && ./hashmap
use std::collections::HashMap;

// BEGIN SOLUTION
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
struct DirectMap {
    slots: Vec<i32>,
}

impl DirectMap {
    fn new() -> Self {
        DirectMap { slots: vec![-1; 1_000_001] }
    }
    fn put(&mut self, key: i32, value: i32) {
        self.slots[key as usize] = value;
    }
    fn get(&self, key: i32) -> i32 {
        self.slots[key as usize]
    }
    fn remove(&mut self, key: i32) {
        self.slots[key as usize] = -1;
    }
}

// Cách 2 và 3: separate chaining. Trong Rust, danh sách liên kết Option<Box<Node>>
// phải mượn từng mắt xích rất vất vả, nên mỗi ô ở đây là một Vec các cặp (khóa, giá trị).
// Ý tưởng giống hệt: các khóa cùng ô nằm chung một "chuỗi" và được dò tuần tự.
struct ChainMap {
    buckets: Vec<Vec<(i32, i32)>>,
    size: usize,
    resize: bool, // false giữ nguyên số ô (cách 2); true gấp đôi khi tải vượt 0,75 (cách 3)
}

impl ChainMap {
    fn new(capacity: usize, resize: bool) -> Self {
        ChainMap { buckets: vec![Vec::new(); capacity], size: 0, resize }
    }

    fn slot(&self, key: i32) -> usize {
        key as usize % self.buckets.len()
    }

    fn put(&mut self, key: i32, value: i32) {
        let b = self.slot(key);
        if let Some(entry) = self.buckets[b].iter_mut().find(|e| e.0 == key) {
            entry.1 = value; // khóa đã có: sửa giá trị, không thêm cặp trùng
            return;
        }
        self.buckets[b].push((key, value));
        self.size += 1;
        if self.resize && 4 * self.size > 3 * self.buckets.len() {
            self.grow();
        }
    }

    fn get(&self, key: i32) -> i32 {
        self.buckets[self.slot(key)].iter().find(|e| e.0 == key).map_or(-1, |e| e.1)
    }

    fn remove(&mut self, key: i32) {
        let b = self.slot(key);
        if let Some(pos) = self.buckets[b].iter().position(|e| e.0 == key) {
            self.buckets[b].swap_remove(pos); // thứ tự trong một ô không quan trọng
            self.size -= 1;
        }
    }

    // Gấp đôi số ô rồi chuyển từng cặp sang ô mới của nó (key % số ô mới).
    fn grow(&mut self) {
        let cap = self.buckets.len() * 2;
        let old = std::mem::replace(&mut self.buckets, vec![Vec::new(); cap]);
        for (key, value) in old.into_iter().flatten() {
            self.buckets[key as usize % cap].push((key, value));
        }
    }
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
const EMPTY: i32 = -1;
const TOMB: i32 = -2;

struct ProbeMap {
    keys: Vec<i32>,
    vals: Vec<i32>,
    size: usize, // số khóa đang sống
    used: usize, // khóa sống + bia mộ, tức số ô không còn EMPTY
}

impl ProbeMap {
    fn new(capacity: usize) -> Self {
        // capacity luôn là lũy thừa của 2
        ProbeMap { keys: vec![EMPTY; capacity], vals: vec![0; capacity], size: 0, used: 0 }
    }

    fn find(&self, key: i32) -> Option<usize> {
        let mask = self.keys.len() - 1;
        let mut i = key as usize & mask;
        while self.keys[i] != EMPTY {
            if self.keys[i] == key {
                return Some(i);
            }
            i = (i + 1) & mask;
        }
        None
    }

    fn put(&mut self, key: i32, value: i32) {
        let cap = self.keys.len();
        let mask = cap - 1;
        let mut i = key as usize & mask;
        let mut tomb = None;
        while self.keys[i] != EMPTY {
            if self.keys[i] == key {
                self.vals[i] = value;
                return;
            }
            if self.keys[i] == TOMB && tomb.is_none() {
                tomb = Some(i);
            }
            i = (i + 1) & mask;
        }
        match tomb {
            Some(t) => i = t, // dùng lại bia mộ đầu tiên trên đường dò
            None => self.used += 1,
        }
        self.keys[i] = key;
        self.vals[i] = value;
        self.size += 1;
        // Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
        if self.used * 2 > cap {
            self.rehash(if self.size * 4 > cap { cap * 2 } else { cap });
        }
    }

    fn get(&self, key: i32) -> i32 {
        self.find(key).map_or(-1, |i| self.vals[i])
    }

    fn remove(&mut self, key: i32) {
        if let Some(i) = self.find(key) {
            self.keys[i] = TOMB; // không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
            self.size -= 1;
        }
    }

    // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    fn rehash(&mut self, new_cap: usize) {
        let old = std::mem::replace(self, ProbeMap::new(new_cap));
        for (k, v) in old.keys.into_iter().zip(old.vals) {
            if k >= 0 {
                self.put(k, v);
            }
        }
    }
}
// END SOLUTION

// Gói bốn cách sau một kiểu chung để chạy cùng bộ ca.
enum AnyMap {
    Direct(DirectMap),
    Chain(ChainMap),
    Probe(ProbeMap),
}

impl AnyMap {
    fn put(&mut self, k: i32, v: i32) {
        match self {
            AnyMap::Direct(m) => m.put(k, v),
            AnyMap::Chain(m) => m.put(k, v),
            AnyMap::Probe(m) => m.put(k, v),
        }
    }
    fn get(&self, k: i32) -> i32 {
        match self {
            AnyMap::Direct(m) => m.get(k),
            AnyMap::Chain(m) => m.get(k),
            AnyMap::Probe(m) => m.get(k),
        }
    }
    fn remove(&mut self, k: i32) {
        match self {
            AnyMap::Direct(m) => m.remove(k),
            AnyMap::Chain(m) => m.remove(k),
            AnyMap::Probe(m) => m.remove(k),
        }
    }
}

fn makers() -> Vec<(&'static str, AnyMap)> {
    vec![
        ("mảng trực tiếp", AnyMap::Direct(DirectMap::new())),
        ("chaining 1009 ô cố định", AnyMap::Chain(ChainMap::new(1009, false))),
        ("chaining tự giãn", AnyMap::Chain(ChainMap::new(16, true))),
        ("dò tuyến tính", AnyMap::Probe(ProbeMap::new(16))),
    ]
}

// Thao tác: Put(k, v), Get(k, x) nghĩa là get(k) phải trả về x, Remove(k).
#[derive(Clone, Copy)]
enum Op {
    Put(i32, i32),
    Get(i32, i32),
    Remove(i32),
}
use Op::*;

fn main() {
    let mut many = Vec::new();
    for k in 0..1000 {
        many.push(Put(k, 2 * k));
    }
    for k in (0..1000).step_by(2) {
        many.push(Remove(k));
    }
    for k in 0..1000 {
        many.push(Get(k, if k % 2 == 0 { -1 } else { 2 * k }));
    }
    let cases: Vec<Vec<Op>> = vec![
        // thêm, đọc, sửa, xóa
        vec![Put(5, 50), Put(7, 70), Get(5, 50), Get(9, -1), Put(7, 71), Get(7, 71), Remove(7), Get(7, -1)],
        // put cùng khóa hai lần rồi xóa: nếu nối thêm nút trùng, bản cũ sẽ hiện lại
        vec![Put(3, 1), Put(3, 2), Get(3, 2), Remove(3), Get(3, -1)],
        // các khóa cùng ô (bội của 16 và của 1009), xóa nút giữa chuỗi
        vec![Put(0, 1), Put(16, 2), Put(32, 3), Put(1009, 4), Put(2018, 5),
             Remove(16), Get(0, 1), Get(16, -1), Get(32, 3), Remove(0), Get(32, 3), Get(2018, 5)],
        // xóa khóa không có, xóa hai lần
        vec![Remove(42), Get(42, -1), Put(42, 0), Remove(42), Remove(42), Get(42, -1)],
        // biên: khóa 0, giá trị 0, khóa và giá trị 10⁶
        vec![Put(0, 0), Get(0, 0), Put(1000000, 1000000), Get(1000000, 1000000), Get(999999, -1)],
        // bia mộ: xóa khóa đứng giữa chuỗi dò, khóa phía sau vẫn tìm được, rồi ghi lại khóa đã xóa
        vec![Put(1, 10), Put(17, 20), Put(33, 30), Remove(17), Get(33, 30), Put(17, 21), Get(17, 21), Get(1, 10)],
        // 1000 khóa, đủ để giãn nhiều lần, rồi xóa các khóa chẵn
        many,
    ];

    let mut ok = 0;
    for ops in &cases {
        let mut pass = true;
        for (name, mut m) in makers() {
            for &op in ops {
                match op {
                    Put(k, v) => m.put(k, v),
                    Remove(k) => m.remove(k),
                    Get(k, want) => {
                        let got = m.get(k);
                        if got != want {
                            pass = false;
                            println!("{name}: get({k}) = {got}, cần {want}");
                        }
                    }
                }
            }
        }
        if pass {
            ok += 1;
        }
    }

    // Ca cuối: 20 000 thao tác ngẫu nhiên (bộ sinh Park-Miller cố định), so với HashMap có sẵn.
    let mut seed: i64 = 706;
    let mut rnd = |m: i64| -> i32 {
        seed = seed * 48271 % 2147483647;
        (seed % m) as i32
    };
    let mut impls: Vec<AnyMap> = makers().into_iter().map(|(_, m)| m).collect();
    let mut oracle: HashMap<i32, i32> = HashMap::new();
    let mut agree = true;
    for _ in 0..20000 {
        let kind = rnd(3);
        let key = rnd(2000);
        match kind {
            0 => {
                let value = rnd(1000001);
                oracle.insert(key, value);
                impls.iter_mut().for_each(|m| m.put(key, value));
            }
            1 => {
                oracle.remove(&key);
                impls.iter_mut().for_each(|m| m.remove(key));
            }
            _ => {
                let want = *oracle.get(&key).unwrap_or(&-1);
                if impls.iter().any(|m| m.get(key) != want) {
                    agree = false;
                }
            }
        }
    }
    if agree {
        ok += 1;
    } else {
        println!("lệch với HashMap ở chuỗi ngẫu nhiên");
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
