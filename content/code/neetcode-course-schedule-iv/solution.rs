use std::collections::VecDeque;

// BEGIN SOLUTION
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
fn graph_of(n: usize, prerequisites: &[Vec<i32>]) -> Vec<Vec<usize>> {
    let mut next = vec![Vec::new(); n];
    for e in prerequisites {
        next[e[0] as usize].push(e[1] as usize);
    }
    next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
fn check_by_dfs(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let next = graph_of(n, &prerequisites);
    queries
        .iter()
        .map(|q| {
            let (u, v) = (q[0] as usize, q[1] as usize);
            let mut seen = vec![false; n];
            seen[u] = true;
            let mut stack = vec![u];
            while let Some(x) = stack.pop() {
                for &y in &next[x] {
                    if y == v {
                        return true;
                    }
                    if !seen[y] {
                        seen[y] = true;
                        stack.push(y);
                    }
                }
            }
            false
        })
        .collect()
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
fn check_by_floyd(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let mut reach = vec![vec![false; n]; n];
    for e in &prerequisites {
        reach[e[0] as usize][e[1] as usize] = true;
    }
    for k in 0..n {
        let row_k = reach[k].clone();
        for i in 0..n {
            if !reach[i][k] {
                continue;
            }
            for j in 0..n {
                if row_k[j] {
                    reach[i][j] = true;
                }
            }
        }
    }
    queries.iter().map(|q| reach[q[0] as usize][q[1] as usize]).collect()
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
fn check_if_prerequisite(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let next = graph_of(n, &prerequisites);
    let mut indegree = vec![0; n];
    for e in &prerequisites {
        indegree[e[1] as usize] += 1;
    }
    // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
    let mut before = vec![vec![false; n]; n];
    let mut queue: VecDeque<usize> = (0..n).filter(|&i| indegree[i] == 0).collect();
    while let Some(a) = queue.pop_front() {
        for &b in &next[a] {
            before[b][a] = true;
            for c in 0..n {
                if before[a][c] {
                    before[b][c] = true;
                }
            }
            indegree[b] -= 1;
            if indegree[b] == 0 {
                queue.push_back(b);
            }
        }
    }
    queries.iter().map(|q| before[q[1] as usize][q[0] as usize]).collect()
}
// END SOLUTION

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0
    }
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
    fn unit(&mut self) -> f64 {
        (self.next() >> 11) as f64 / (1u64 << 53) as f64
    }
}

fn random_dag(n: usize, p: f64, rng: &mut Rng) -> Vec<Vec<i32>> {
    let mut label: Vec<i32> = (0..n as i32).collect();
    for i in (1..n).rev() {
        let j = rng.below(i + 1);
        label.swap(i, j);
    }
    let mut edges = Vec::new();
    for i in 0..n {
        for j in i + 1..n {
            if rng.unit() < p {
                edges.push(vec![label[i], label[j]]);
            }
        }
    }
    edges
}

type Solver = fn(i32, Vec<Vec<i32>>, Vec<Vec<i32>>) -> Vec<bool>;

fn main() {
    let solvers: [Solver; 3] = [check_by_dfs, check_by_floyd, check_if_prerequisite];
    let v = |xs: &[[i32; 2]]| xs.iter().map(|e| e.to_vec()).collect::<Vec<_>>();
    let cases = vec![
        (2, v(&[[1, 0]]), v(&[[0, 1], [1, 0]]), vec![false, true]),
        (2, v(&[]), v(&[[1, 0], [0, 1]]), vec![false, false]),
        (3, v(&[[1, 2], [1, 0], [2, 0]]), v(&[[1, 0], [1, 2]]), vec![true, true]),
        (4, v(&[[0, 1], [1, 2], [2, 3]]), v(&[[0, 3], [3, 0], [1, 3]]), vec![true, false, true]),
        (5, v(&[[0, 1], [0, 2], [3, 4]]), v(&[[0, 4], [3, 4], [1, 2], [0, 2]]), vec![false, true, false, true]),
    ];
    let total = cases.len() + 1;
    let mut ok = 0;
    for (n, pre, qs, expected) in &cases {
        if solvers.iter().all(|s| s(*n, pre.clone(), qs.clone()) == *expected) {
            ok += 1;
        }
    }
    let mut rng = Rng(1462);
    let mut agree = true;
    for _ in 0..200 {
        let n = 2 + rng.below(30);
        let p = rng.unit() * 0.4;
        let pre = random_dag(n, p, &mut rng);
        let qs: Vec<Vec<i32>> = (0..40)
            .map(|_| {
                let u = rng.below(n);
                let w = rng.below(n - 1);
                vec![u as i32, if w >= u { w + 1 } else { w } as i32]
            })
            .collect();
        let a = solvers[0](n as i32, pre.clone(), qs.clone());
        if a != solvers[1](n as i32, pre.clone(), qs.clone()) || a != solvers[2](n as i32, pre, qs) {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, total);
}
