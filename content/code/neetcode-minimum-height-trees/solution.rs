use std::collections::VecDeque;

// BEGIN SOLUTION
fn adjacency(n: usize, edges: &[Vec<i32>]) -> Vec<Vec<usize>> {
    let mut adj = vec![Vec::new(); n];
    for e in edges {
        let (a, b) = (e[0] as usize, e[1] as usize);
        adj[a].push(b);
        adj[b].push(a);
    }
    adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
fn distances_from(adj: &[Vec<usize>], start: usize) -> Vec<i32> {
    let mut dist = vec![-1; adj.len()];
    dist[start] = 0;
    let mut queue = VecDeque::from([start]);
    while let Some(x) = queue.pop_front() {
        for &y in &adj[x] {
            if dist[y] == -1 {
                dist[y] = dist[x] + 1;
                queue.push_back(y);
            }
        }
    }
    dist
}

fn argmax(xs: &[i32]) -> usize {
    (0..xs.len()).fold(0, |best, i| if xs[i] > xs[best] { i } else { best })
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
fn roots_by_brute_force(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    let adj = adjacency(n as usize, &edges);
    let heights: Vec<i32> = (0..adj.len())
        .map(|r| *distances_from(&adj, r).iter().max().unwrap())
        .collect();
    let best = *heights.iter().min().unwrap();
    (0..n).filter(|&r| heights[r as usize] == best).collect()
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    if n == 1 {
        return vec![0];
    }
    let adj = adjacency(n as usize, &edges);
    let mut degree: Vec<usize> = adj.iter().map(|a| a.len()).collect();
    let mut leaves: Vec<usize> = (0..adj.len()).filter(|&i| degree[i] == 1).collect();
    let mut remaining = adj.len();
    while remaining > 2 {
        remaining -= leaves.len();
        let mut next_leaves = Vec::new();
        for &leaf in &leaves {
            for &y in &adj[leaf] {
                degree[y] -= 1;
                if degree[y] == 1 {
                    next_leaves.push(y);
                }
            }
        }
        leaves = next_leaves;
    }
    leaves.into_iter().map(|x| x as i32).collect()
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
fn roots_by_diameter(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    let adj = adjacency(n as usize, &edges);
    let a = argmax(&distances_from(&adj, 0));
    let from_a = distances_from(&adj, a);
    let b = argmax(&from_a);
    // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    let mut path = vec![b];
    while *path.last().unwrap() != a {
        let x = *path.last().unwrap();
        let y = *adj[x].iter().find(|&&y| from_a[y] == from_a[x] - 1).unwrap();
        path.push(y);
    }
    let mid = (path.len() - 1) / 2;
    if path.len() % 2 == 1 {
        vec![path[mid] as i32]
    } else {
        vec![path[mid] as i32, path[mid + 1] as i32]
    }
}
// END SOLUTION

struct Rng(u64);
impl Rng {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
    }
}

fn sorted(mut xs: Vec<i32>) -> Vec<i32> {
    xs.sort();
    xs
}

type Solver = fn(i32, Vec<Vec<i32>>) -> Vec<i32>;

fn main() {
    let solvers: [Solver; 3] = [roots_by_brute_force, find_min_height_trees, roots_by_diameter];
    let v = |xs: &[[i32; 2]]| xs.iter().map(|e| e.to_vec()).collect::<Vec<_>>();
    let cases = vec![
        (1, v(&[]), vec![0]),
        (2, v(&[[0, 1]]), vec![0, 1]),
        (4, v(&[[1, 0], [1, 2], [1, 3]]), vec![1]),
        (6, v(&[[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]]), vec![3, 4]),
        (7, v(&[[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]), vec![3]),
    ];
    let total = cases.len() + 1;
    let mut ok = 0;
    for (n, edges, expected) in &cases {
        if solvers.iter().all(|s| sorted(s(*n, edges.clone())) == *expected) {
            ok += 1;
        }
    }
    let mut rng = Rng(310);
    let mut agree = true;
    for _ in 0..300 {
        let n = 1 + rng.below(60);
        let edges: Vec<Vec<i32>> = (1..n).map(|i| vec![i as i32, rng.below(i) as i32]).collect();
        let a = sorted(solvers[0](n as i32, edges.clone()));
        if a != sorted(solvers[1](n as i32, edges.clone())) || a != sorted(solvers[2](n as i32, edges)) {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, total);
}
