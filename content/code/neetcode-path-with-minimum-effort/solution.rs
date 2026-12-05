// LeetCode 1631 · Path With Minimum Effort
// Ba cách: Dijkstra minimax, tìm nhị phân trên ngưỡng + BFS, Kruskal + Union-Find.
// Chạy: rustc --edition 2021 -O solution.rs -o solution && ./solution
use std::cmp::Reverse;
use std::collections::{BinaryHeap, VecDeque};

const DIRS: [(i32, i32); 4] = [(1, 0), (-1, 0), (0, 1), (0, -1)];

// BEGIN SOLUTION
fn minimum_effort_dijkstra(heights: &Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (heights.len(), heights[0].len());
    let mut best = vec![i32::MAX; rows * cols];
    best[0] = 0;
    let mut heap = BinaryHeap::new(); // max-heap, bọc Reverse để lấy nhỏ nhất
    heap.push(Reverse((0, 0usize)));
    while let Some(Reverse((effort, cell))) = heap.pop() {
        if effort > best[cell] {
            continue; // bản ghi cũ
        }
        if cell == rows * cols - 1 {
            return effort;
        }
        let (r, c) = (cell / cols, cell % cols);
        for (dr, dc) in DIRS {
            let (nr, nc) = (r as i32 + dr, c as i32 + dc);
            if nr < 0 || nr >= rows as i32 || nc < 0 || nc >= cols as i32 {
                continue;
            }
            let (nr, nc) = (nr as usize, nc as usize);
            let next = effort.max((heights[nr][nc] - heights[r][c]).abs());
            if next < best[nr * cols + nc] {
                best[nr * cols + nc] = next;
                heap.push(Reverse((next, nr * cols + nc)));
            }
        }
    }
    0
}

fn minimum_effort_binary_search(heights: &Vec<Vec<i32>>) -> i32 {
    let (mut lo, mut hi) = (0, 1_000_000);
    while lo < hi {
        let mid = (lo + hi) / 2;
        if reachable(heights, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn reachable(heights: &Vec<Vec<i32>>, limit: i32) -> bool {
    let (rows, cols) = (heights.len(), heights[0].len());
    let mut seen = vec![false; rows * cols];
    seen[0] = true;
    let mut queue = VecDeque::from([0usize]);
    while let Some(cell) = queue.pop_front() {
        if cell == rows * cols - 1 {
            return true;
        }
        let (r, c) = (cell / cols, cell % cols);
        for (dr, dc) in DIRS {
            let (nr, nc) = (r as i32 + dr, c as i32 + dc);
            if nr < 0 || nr >= rows as i32 || nc < 0 || nc >= cols as i32 {
                continue;
            }
            let (nr, nc) = (nr as usize, nc as usize);
            let id = nr * cols + nc;
            if seen[id] || (heights[nr][nc] - heights[r][c]).abs() > limit {
                continue;
            }
            seen[id] = true;
            queue.push_back(id);
        }
    }
    false
}

fn minimum_effort_kruskal(heights: &Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (heights.len(), heights[0].len());
    let last = rows * cols - 1;
    if last == 0 {
        return 0;
    }
    let mut edges = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if c + 1 < cols {
                edges.push(((heights[r][c] - heights[r][c + 1]).abs(), r * cols + c, r * cols + c + 1));
            }
            if r + 1 < rows {
                edges.push(((heights[r][c] - heights[r + 1][c]).abs(), r * cols + c, (r + 1) * cols + c));
            }
        }
    }
    edges.sort_unstable();
    let mut parent: Vec<usize> = (0..rows * cols).collect();
    fn find(parent: &mut Vec<usize>, mut x: usize) -> usize {
        while parent[x] != x {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        x
    }
    for (w, a, b) in edges {
        let (ra, rb) = (find(&mut parent, a), find(&mut parent, b));
        parent[ra] = rb;
        if find(&mut parent, 0) == find(&mut parent, last) {
            return w;
        }
    }
    0
}
// END SOLUTION

fn main() {
    let mut seed: u64 = 2026;
    let mut rand = |n: u64| -> i32 {
        seed = seed * 48271 % 2147483647;
        (seed % n) as i32
    };
    let cases: Vec<(Vec<Vec<i32>>, i32)> = vec![
        (vec![vec![5]], 0),
        (vec![vec![1, 10, 1], vec![1, 10, 1], vec![1, 1, 1]], 0),
        (vec![vec![1, 3], vec![6, 2]], 2),
        (vec![vec![1, 9, 1, 2, 3], vec![2, 9, 2, 9, 4], vec![3, 4, 3, 9, 5]], 1),
        (vec![vec![1, 4, 2, 8]], 6),
        (vec![vec![3], vec![3], vec![10]], 7),
    ];
    let mut ok = 0;
    for (grid, want) in &cases {
        if minimum_effort_dijkstra(grid) == *want
            && minimum_effort_binary_search(grid) == *want
            && minimum_effort_kruskal(grid) == *want
        {
            ok += 1;
        } else {
            println!("sai: {:?}", grid);
        }
    }
    let mut agree = true;
    for _ in 0..300 {
        let rows = 1 + rand(6) as usize;
        let cols = 1 + rand(6) as usize;
        let mut grid = vec![vec![0; cols]; rows];
        for r in 0..rows {
            for c in 0..cols {
                grid[r][c] = 1 + rand(20);
            }
        }
        let a = minimum_effort_dijkstra(&grid);
        if minimum_effort_binary_search(&grid) != a || minimum_effort_kruskal(&grid) != a {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
