// LeetCode 2709: Greatest Common Divisor Traversal.
// Chạy: rustc --edition 2021 -O solution.rs -o gcd_traversal && ./gcd_traversal

fn gcd(mut a: i32, mut b: i32) -> i32 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

struct DisjointSet {
    parent: Vec<usize>,
    size: Vec<usize>,
    groups: usize,
}

impl DisjointSet {
    fn new(n: usize) -> Self {
        DisjointSet { parent: (0..n).collect(), size: vec![1; n], groups: n }
    }

    fn find(&mut self, mut x: usize) -> usize {
        let mut root = x;
        while self.parent[root] != root {
            root = self.parent[root];
        }
        while self.parent[x] != root {
            let next = self.parent[x];
            self.parent[x] = root;
            x = next;
        }
        root
    }

    fn union(&mut self, a: usize, b: usize) {
        let (mut ra, mut rb) = (self.find(a), self.find(b));
        if ra == rb {
            return;
        }
        if self.size[ra] < self.size[rb] {
            std::mem::swap(&mut ra, &mut rb);
        }
        self.parent[rb] = ra;
        self.size[ra] += self.size[rb];
        self.groups -= 1;
    }
}

// Cách 1: thử mọi cặp chỉ số, nối khi GCD > 1. O(n² log V).
fn can_traverse_by_pairs(nums: &[i32]) -> bool {
    let n = nums.len();
    let mut dsu = DisjointSet::new(n);
    for i in 0..n {
        for j in i + 1..n {
            if gcd(nums[i], nums[j]) > 1 {
                dsu.union(i, j);
            }
        }
    }
    dsu.groups == 1
}

// Cách 2: sàng ước nguyên tố nhỏ nhất, nối chỉ số với chỉ số đầu tiên
// đã mang cùng thừa số nguyên tố.
fn can_traverse_all_pairs(nums: &[i32]) -> bool {
    let n = nums.len();
    if n == 1 {
        return true;
    }
    let max_v = *nums.iter().max().unwrap() as usize;
    let mut spf = vec![0usize; max_v + 1];
    for i in 2..=max_v {
        if spf[i] != 0 {
            continue;
        }
        for j in (i..=max_v).step_by(i) {
            if spf[j] == 0 {
                spf[j] = i;
            }
        }
    }
    let mut owner: Vec<Option<usize>> = vec![None; max_v + 1];
    let mut dsu = DisjointSet::new(n);
    for (i, &value) in nums.iter().enumerate() {
        if value == 1 {
            return false;
        }
        let mut v = value as usize;
        while v > 1 {
            let p = spf[v];
            match owner[p] {
                None => owner[p] = Some(i),
                Some(first) => dsu.union(first, i),
            }
            while v % p == 0 {
                v /= p;
            }
        }
    }
    dsu.groups == 1
}

fn main() {
    let fixed: Vec<(Vec<i32>, bool)> = vec![
        (vec![15, 7, 21, 25], true),
        (vec![10, 7, 21], false),
        (vec![9], true),
        (vec![1, 1], false),
        (vec![4, 1, 8], false),
        (vec![6, 35], false),
        (vec![5, 10, 7, 14], true),
    ];
    let mut cases: Vec<(String, Box<dyn Fn() -> bool>)> = Vec::new();
    for (nums, want) in fixed {
        let name = format!("{:?}", nums);
        cases.push((name, Box::new(move || {
            can_traverse_all_pairs(&nums) == want && can_traverse_by_pairs(&nums) == want
        })));
    }
    cases.push(("300 mảng ngẫu nhiên, hai cách khớp nhau".to_string(), Box::new(|| {
        let mut x: u64 = 2709;
        let mut next = || {
            x = x * 48271 % 2147483647;
            x as usize
        };
        for _ in 0..300 {
            let n = 1 + next() % 60;
            let nums: Vec<i32> = (0..n).map(|_| (1 + next() % 60) as i32).collect();
            if can_traverse_all_pairs(&nums) != can_traverse_by_pairs(&nums) {
                return false;
            }
        }
        true
    })));
    let evens: Vec<i32> = (0..100000).map(|i| 2 + (i % 49999) * 2).collect();
    let evens2 = evens.clone();
    cases.push(("10⁵ số chẵn → true".to_string(), Box::new(move || can_traverse_all_pairs(&evens))));
    cases.push(("10⁵ số chẵn và 99991 → false".to_string(), Box::new(move || {
        let mut nums = evens2[1..].to_vec();
        nums.push(99991);
        !can_traverse_all_pairs(&nums)
    })));

    let mut ok = 0;
    for (name, run) in &cases {
        if run() {
            ok += 1;
        } else {
            println!("sai: {}", name);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
