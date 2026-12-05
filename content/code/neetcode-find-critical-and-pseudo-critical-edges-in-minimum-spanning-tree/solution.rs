// LeetCode 1489 · Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree
// Kruskal một lần lấy giá MST, rồi với từng cạnh chạy lại Kruskal khi bỏ nó và khi ép nó.
// Đối chiếu với định nghĩa: duyệt mọi tập n - 1 cạnh trên đồ thị nhỏ.
// Chạy: rustc --edition 2021 -O solution.rs -o solution && ./solution
use std::collections::HashSet;

struct Dsu {
    parent: Vec<usize>,
    size: Vec<usize>,
}

impl Dsu {
    fn new(n: usize) -> Self {
        Dsu { parent: (0..n).collect(), size: vec![1; n] }
    }
    fn find(&mut self, mut x: usize) -> usize {
        while self.parent[x] != x {
            self.parent[x] = self.parent[self.parent[x]];
            x = self.parent[x];
        }
        x
    }
    fn union(&mut self, a: usize, b: usize) -> bool {
        let (mut a, mut b) = (self.find(a), self.find(b));
        if a == b {
            return false;
        }
        if self.size[a] < self.size[b] {
            std::mem::swap(&mut a, &mut b);
        }
        self.parent[b] = a;
        self.size[a] += self.size[b];
        true
    }
}

// BEGIN SOLUTION
fn find_critical_and_pseudo_critical_edges(n: i32, edges: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let n = n as usize;
    let mut order: Vec<usize> = (0..edges.len()).collect();
    order.sort_by_key(|&i| edges[i][2]);

    // Giá MST khi bỏ `skip` và/hoặc ép `force`; None nếu không nối hết.
    let mst_weight = |skip: Option<usize>, force: Option<usize>| -> Option<i32> {
        let mut dsu = Dsu::new(n);
        let (mut weight, mut used) = (0, 0);
        if let Some(f) = force {
            dsu.union(edges[f][0] as usize, edges[f][1] as usize);
            weight += edges[f][2];
            used += 1;
        }
        for &i in &order {
            if Some(i) != skip && dsu.union(edges[i][0] as usize, edges[i][1] as usize) {
                weight += edges[i][2];
                used += 1;
            }
        }
        if used == n - 1 { Some(weight) } else { None }
    };

    let base = mst_weight(None, None).unwrap();
    let (mut critical, mut pseudo) = (vec![], vec![]);
    for i in 0..edges.len() {
        match mst_weight(Some(i), None) {
            Some(w) if w == base => {
                if mst_weight(None, Some(i)) == Some(base) {
                    pseudo.push(i as i32); // có nó vẫn đạt giá tốt nhất
                }
            }
            _ => critical.push(i as i32), // thiếu nó thì đắt hơn hoặc đứt
        }
    }
    vec![critical, pseudo]
}
// END SOLUTION

fn brute_force(n: usize, edges: &Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let m = edges.len();
    let mut best = i32::MAX;
    let (mut in_all, mut in_some) = (vec![false; m], vec![false; m]);
    // Duyệt mọi tập con có đúng n - 1 cạnh bằng mặt nạ bit (m nhỏ).
    for mask in 0u32..(1 << m) {
        if mask.count_ones() as usize != n - 1 {
            continue;
        }
        let mut dsu = Dsu::new(n);
        let mut w = 0;
        let mut tree = true;
        for i in 0..m {
            if mask >> i & 1 == 1 {
                if !dsu.union(edges[i][0] as usize, edges[i][1] as usize) {
                    tree = false;
                    break;
                }
                w += edges[i][2];
            }
        }
        if !tree {
            continue;
        }
        if w < best {
            best = w;
            for i in 0..m {
                in_all[i] = mask >> i & 1 == 1;
                in_some[i] = in_all[i];
            }
        } else if w == best {
            for i in 0..m {
                if mask >> i & 1 == 1 {
                    in_some[i] = true;
                } else {
                    in_all[i] = false;
                }
            }
        }
    }
    let (mut critical, mut pseudo) = (vec![], vec![]);
    for i in 0..m {
        if in_all[i] {
            critical.push(i as i32);
        } else if in_some[i] {
            pseudo.push(i as i32);
        }
    }
    vec![critical, pseudo]
}

fn main() {
    let mut seed: u64 = 2026;
    let mut rand = |n: u64| -> usize {
        seed = seed * 48271 % 2147483647;
        (seed % n) as usize
    };
    let cases: Vec<(i32, Vec<Vec<i32>>, Vec<Vec<i32>>)> = vec![
        (3, vec![vec![0, 1, 1], vec![1, 2, 2], vec![0, 2, 3]], vec![vec![0, 1], vec![]]),
        (3, vec![vec![0, 1, 1], vec![1, 2, 1], vec![0, 2, 1]], vec![vec![], vec![0, 1, 2]]),
        (4, vec![vec![0, 1, 5], vec![1, 2, 3], vec![2, 3, 7]], vec![vec![0, 1, 2], vec![]]),
        (
            4,
            vec![vec![0, 1, 1], vec![1, 2, 1], vec![2, 3, 1], vec![3, 0, 1], vec![0, 2, 2]],
            vec![vec![], vec![0, 1, 2, 3]],
        ),
        (
            5,
            vec![vec![0, 1, 1], vec![1, 2, 1], vec![2, 0, 1], vec![2, 3, 4], vec![3, 4, 2], vec![2, 4, 2]],
            vec![vec![4, 5], vec![0, 1, 2]],
        ),
        (2, vec![vec![0, 1, 1000]], vec![vec![0], vec![]]),
    ];
    let sorted = |mut v: Vec<Vec<i32>>| {
        for l in v.iter_mut() {
            l.sort();
        }
        v
    };
    let mut ok = 0;
    for (n, edges, want) in &cases {
        if sorted(find_critical_and_pseudo_critical_edges(*n, edges.clone())) == *want {
            ok += 1;
        } else {
            println!("sai: {} {:?}", n, edges);
        }
    }
    let mut agree = true;
    for _ in 0..200 {
        let n = 2 + rand(5);
        let mut edges: Vec<Vec<i32>> = vec![];
        let mut has = HashSet::new();
        for v in 1..n {
            let u = rand(v as u64);
            edges.push(vec![u as i32, v as i32, 1 + rand(3) as i32]);
            has.insert((u, v));
        }
        for a in 0..n {
            for b in a + 1..n {
                if !has.contains(&(a, b)) && rand(2) == 0 {
                    edges.push(vec![a as i32, b as i32, 1 + rand(3) as i32]);
                }
            }
        }
        let want = brute_force(n, &edges);
        if sorted(find_critical_and_pseudo_critical_edges(n as i32, edges)) != want {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
