// LeetCode 705: Design HashSet.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/design_hashset && /tmp/design_hashset
use std::collections::HashSet;

// BEGIN SOLUTION
// Khóa nằm trong [0, 10^6]. Mỗi kiểu có add, remove, contains như đề.

// Cách 1: một Vec, quét từng phần tử. O(n) mỗi thao tác.
struct ListSet {
    items: Vec<i32>,
}
impl ListSet {
    fn new() -> Self { ListSet { items: Vec::new() } }
    fn add(&mut self, key: i32) {
        if !self.contains(key) {
            self.items.push(key);
        }
    }
    fn remove(&mut self, key: i32) {
        if let Some(i) = self.items.iter().position(|&v| v == key) {
            self.items.swap_remove(i); // đổi với phần tử cuối rồi bỏ cuối, O(1)
        }
    }
    fn contains(&self, key: i32) -> bool { self.items.contains(&key) }
}

// Cách 2: địa chỉ trực tiếp, 1 byte mỗi ô.
struct BoolSet {
    seen: Vec<bool>,
}
impl BoolSet {
    fn new() -> Self { BoolSet { seen: vec![false; 1_000_001] } }
    fn add(&mut self, key: i32) { self.seen[key as usize] = true; }
    fn remove(&mut self, key: i32) { self.seen[key as usize] = false; }
    fn contains(&self, key: i32) -> bool { self.seen[key as usize] }
}

// Cách 2b: mỗi khóa 1 bit, 15 626 từ u64.
struct BitSet {
    words: Vec<u64>,
}
impl BitSet {
    fn new() -> Self { BitSet { words: vec![0; (1_000_001 + 63) / 64] } }
    fn add(&mut self, key: i32) { self.words[key as usize >> 6] |= 1u64 << (key & 63); }
    fn remove(&mut self, key: i32) { self.words[key as usize >> 6] &= !(1u64 << (key & 63)); }
    fn contains(&self, key: i32) -> bool { self.words[key as usize >> 6] >> (key & 63) & 1 == 1 }
}

// Cách 3: xâu chuỗi. Mỗi ô là một Vec các khóa có cùng key % m. Bắt đầu m = 769
// (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
struct ChainSet {
    buckets: Vec<Vec<i32>>,
    size: usize,
}
impl ChainSet {
    fn new() -> Self { ChainSet { buckets: vec![Vec::new(); 769], size: 0 } }
    fn slot(&self, key: i32) -> usize { key as usize % self.buckets.len() }
    fn add(&mut self, key: i32) {
        let h = self.slot(key);
        if self.buckets[h].contains(&key) {
            return;
        }
        self.buckets[h].push(key);
        self.size += 1;
        if self.size * 4 > 3 * self.buckets.len() {
            self.grow();
        }
    }
    fn remove(&mut self, key: i32) {
        let h = self.slot(key);
        if let Some(i) = self.buckets[h].iter().position(|&v| v == key) {
            self.buckets[h].swap_remove(i);
            self.size -= 1;
        }
    }
    fn contains(&self, key: i32) -> bool { self.buckets[self.slot(key)].contains(&key) }
    fn grow(&mut self) {
        let m = 2 * self.buckets.len() + 1;
        let old = std::mem::replace(&mut self.buckets, vec![Vec::new(); m]);
        for key in old.into_iter().flatten() {
            self.buckets[key as usize % m].push(key);
        }
    }
}

// Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ TOMB.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const EMPTY: i32 = -1;
const TOMB: i32 = -2;

struct ProbeSet {
    slots: Vec<i32>,
    size: usize,
    tombs: usize,
}
impl ProbeSet {
    fn new() -> Self { ProbeSet { slots: vec![EMPTY; 17], size: 0, tombs: 0 } }
    fn find(&self, key: i32) -> Option<usize> {
        let n = self.slots.len();
        let mut i = key as usize % n;
        while self.slots[i] != EMPTY { // bia mộ không dừng vòng dò
            if self.slots[i] == key {
                return Some(i);
            }
            i = (i + 1) % n;
        }
        None
    }
    fn add(&mut self, key: i32) {
        if self.find(key).is_some() {
            return;
        }
        let n = self.slots.len();
        if (self.size + self.tombs + 1) * 2 > n {
            self.rebuild(if self.size * 4 > n { 2 * n + 1 } else { n });
        }
        let n = self.slots.len();
        let mut i = key as usize % n;
        while self.slots[i] != EMPTY && self.slots[i] != TOMB {
            i = (i + 1) % n;
        }
        if self.slots[i] == TOMB {
            self.tombs -= 1; // tái dùng bia mộ đầu tiên gặp
        }
        self.slots[i] = key;
        self.size += 1;
    }
    fn remove(&mut self, key: i32) {
        if let Some(i) = self.find(key) {
            self.slots[i] = TOMB;
            self.size -= 1;
            self.tombs += 1;
        }
    }
    fn contains(&self, key: i32) -> bool { self.find(key).is_some() }
    fn rebuild(&mut self, n: usize) {
        let old = std::mem::replace(&mut self.slots, vec![EMPTY; n]);
        self.size = 0;
        self.tombs = 0;
        for key in old {
            if key >= 0 {
                self.add(key);
            }
        }
    }
}
// END SOLUTION

// Gộp năm kiểu vào một enum để chạy chung một bộ kiểm.
enum AnySet {
    L(ListSet),
    B(BoolSet),
    T(BitSet),
    C(ChainSet),
    P(ProbeSet),
}
impl AnySet {
    fn add(&mut self, k: i32) {
        match self { AnySet::L(s) => s.add(k), AnySet::B(s) => s.add(k), AnySet::T(s) => s.add(k), AnySet::C(s) => s.add(k), AnySet::P(s) => s.add(k) }
    }
    fn remove(&mut self, k: i32) {
        match self { AnySet::L(s) => s.remove(k), AnySet::B(s) => s.remove(k), AnySet::T(s) => s.remove(k), AnySet::C(s) => s.remove(k), AnySet::P(s) => s.remove(k) }
    }
    fn contains(&self, k: i32) -> bool {
        match self { AnySet::L(s) => s.contains(k), AnySet::B(s) => s.contains(k), AnySet::T(s) => s.contains(k), AnySet::C(s) => s.contains(k), AnySet::P(s) => s.contains(k) }
    }
}
fn make_all() -> Vec<AnySet> {
    vec![AnySet::L(ListSet::new()), AnySet::B(BoolSet::new()), AnySet::T(BitSet::new()), AnySet::C(ChainSet::new()), AnySet::P(ProbeSet::new())]
}

#[derive(Clone, Copy)]
enum Op {
    A(i32),
    R(i32),
    C(i32, bool),
}

fn main() {
    use Op::*;
    let names = ["danh sách", "mảng bool", "mảng bit", "xâu chuỗi", "dò tuyến tính"];
    let mut big: Vec<Op> = (0..1000).map(|i| A(i * 7)).collect();
    big.extend((0..500).map(|i| R(i * 14)));
    big.extend([C(7, true), C(14, false), C(6993, true), C(6986, false)]);
    let cases: Vec<Vec<Op>> = vec![
        vec![A(1), A(2), C(1, true), C(3, false), A(2), C(2, true), R(2), C(2, false)],
        vec![A(0), A(1_000_000), C(0, true), C(1_000_000, true), C(999_999, false)],
        vec![R(5), C(5, false), A(5), A(5), A(5), R(5), C(5, false)],
        vec![A(3), A(3 + 769), A(3 + 2 * 769), A(3 + 17), R(3 + 769), C(3, true), C(3 + 2 * 769, true), C(3 + 769, false), C(3 + 17, true)],
        vec![A(4), A(21), A(38), R(4), C(21, true), C(38, true), A(4), C(4, true)],
        big,
    ];
    let (mut ok, mut total) = (0, 0);
    for ops in &cases {
        total += 1;
        let mut good = true;
        for (i, mut s) in make_all().into_iter().enumerate() {
            for op in ops {
                match *op {
                    A(k) => s.add(k),
                    R(k) => s.remove(k),
                    C(k, want) => {
                        if s.contains(k) != want {
                            good = false;
                            println!("sai ở {}: contains({})", names[i], k);
                        }
                    }
                }
            }
        }
        if good {
            ok += 1;
        }
    }
    let mut seed: i64 = 705;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    for range in [300i64, 1_000_001] {
        total += 1;
        let mut sets = make_all();
        let mut oracle: HashSet<i32> = HashSet::new();
        let mut good = true;
        for _ in 0..20000 {
            let kind = rand(3);
            let key = rand(range) as i32;
            match kind {
                0 => {
                    oracle.insert(key);
                    sets.iter_mut().for_each(|s| s.add(key));
                }
                1 => {
                    oracle.remove(&key);
                    sets.iter_mut().for_each(|s| s.remove(key));
                }
                _ => {
                    let want = oracle.contains(&key);
                    for (i, s) in sets.iter().enumerate() {
                        if s.contains(key) != want {
                            good = false;
                            println!("lệch ở {}, khóa {}", names[i], key);
                        }
                    }
                }
            }
            if !good {
                break;
            }
        }
        if good {
            ok += 1;
        }
    }
    println!("{}/{} ca đúng", ok, total);
}
