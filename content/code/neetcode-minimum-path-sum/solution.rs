// LeetCode 64. Minimum Path Sum: tổng nhỏ nhất từ góc trên trái tới góc dưới phải.

// ---- lời giải
fn min_memo(grid: &[Vec<i32>]) -> i32 {
    fn cost(grid: &[Vec<i32>], r: usize, c: usize, cache: &mut Vec<Option<i32>>) -> i32 {
        let (m, n) = (grid.len(), grid[0].len());
        if r == m - 1 && c == n - 1 {
            return grid[r][c];
        }
        if let Some(saved) = cache[r * n + c] {
            return saved;
        }
        let mut best = i32::MAX;
        if r + 1 < m {
            best = best.min(cost(grid, r + 1, c, cache));
        }
        if c + 1 < n {
            best = best.min(cost(grid, r, c + 1, cache));
        }
        cache[r * n + c] = Some(grid[r][c] + best);
        grid[r][c] + best
    }
    let mut cache = vec![None; grid.len() * grid[0].len()];
    cost(grid, 0, 0, &mut cache)
}

fn min_row(grid: &[Vec<i32>]) -> i32 {
    let n = grid[0].len();
    let mut row = vec![i32::MAX; n];
    row[0] = 0;
    for line in grid {
        row[0] += line[0];
        for c in 1..n {
            row[c] = row[c].min(row[c - 1]) + line[c];
        }
    }
    row[n - 1]
}
// ---- hết lời giải

fn min_in_place(grid: &mut [Vec<i32>]) -> i32 {
    let (m, n) = (grid.len(), grid[0].len());
    for r in 0..m {
        for c in 0..n {
            grid[r][c] += match (r, c) {
                (0, 0) => 0,
                (0, _) => grid[r][c - 1],
                (_, 0) => grid[r - 1][c],
                _ => grid[r - 1][c].min(grid[r][c - 1]),
            };
        }
    }
    grid[m - 1][n - 1]
}

fn min_brute(grid: &[Vec<i32>], r: usize, c: usize) -> i32 {
    let (m, n) = (grid.len(), grid[0].len());
    if r == m - 1 && c == n - 1 {
        return grid[r][c];
    }
    let mut best = i32::MAX;
    if r + 1 < m {
        best = best.min(min_brute(grid, r + 1, c));
    }
    if c + 1 < n {
        best = best.min(min_brute(grid, r, c + 1));
    }
    grid[r][c] + best
}

// ---- kiểm tra
fn filled(m: usize, n: usize, v: i32) -> Vec<Vec<i32>> {
    vec![vec![v; n]; m]
}

fn main() {
    let mut seed: i64 = 20261205;
    let mut rand = move || {
        seed = seed * 48271 % 2147483647;
        seed as f64 / 2147483647.0
    };
    let cases: Vec<(Vec<Vec<i32>>, i32)> = vec![
        (vec![vec![2, 4, 1], vec![1, 7, 3], vec![5, 1, 2]], 11),
        (vec![vec![1, 2, 9], vec![5, 9, 9], vec![1, 1, 1]], 9),
        (vec![vec![0]], 0),
        (vec![vec![3, 1, 4, 1, 5]], 14),
        (vec![vec![3], vec![1], vec![4]], 8),
        (filled(200, 200, 200), 79800),
        (filled(200, 200, 0), 0),
        (vec![vec![1, 9, 9, 9], vec![1, 9, 1, 1], vec![1, 1, 1, 9], vec![9, 9, 1, 1]], 7),
    ];
    let mut ok = 0;
    for (grid, want) in &cases {
        if min_memo(grid) == *want && min_row(grid) == *want && min_in_place(&mut grid.clone()) == *want {
            ok += 1;
        }
    }
    let mut agree = true;
    for _ in 0..300 {
        let m = 1 + (rand() * 7.0) as usize;
        let n = 1 + (rand() * 7.0) as usize;
        let mut g = filled(m, n, 0);
        for r in 0..m {
            for c in 0..n {
                g[r][c] = (rand() * 10.0) as i32;
            }
        }
        let want = min_brute(&g, 0, 0);
        if min_memo(&g) != want || min_row(&g) != want || min_in_place(&mut g.clone()) != want {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
