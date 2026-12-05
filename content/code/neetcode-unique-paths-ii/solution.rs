// LeetCode 63. Unique Paths II: đếm đường đi qua lưới có vật cản.

// ---- lời giải
fn paths_memo(grid: &[Vec<i32>]) -> i32 {
    fn walk(grid: &[Vec<i32>], r: usize, c: usize, cache: &mut Vec<Option<i32>>) -> i32 {
        let (m, n) = (grid.len(), grid[0].len());
        if r >= m || c >= n || grid[r][c] == 1 {
            return 0;
        }
        if r == m - 1 && c == n - 1 {
            return 1;
        }
        if let Some(saved) = cache[r * n + c] {
            return saved;
        }
        let total = walk(grid, r + 1, c, cache) + walk(grid, r, c + 1, cache);
        cache[r * n + c] = Some(total);
        total
    }
    let mut cache = vec![None; grid.len() * grid[0].len()];
    walk(grid, 0, 0, &mut cache)
}

fn paths_row(grid: &[Vec<i32>]) -> i32 {
    let n = grid[0].len();
    let mut row = vec![0i32; n];
    row[0] = 1;
    for line in grid {
        for c in 0..n {
            if line[c] == 1 {
                row[c] = 0;
            } else if c > 0 {
                // Ô không tới được đích có thể vượt i32; wrapping_add giữ đúng các ô tới được.
                row[c] = row[c].wrapping_add(row[c - 1]);
            }
        }
    }
    row[n - 1]
}
// ---- hết lời giải

fn paths_table(grid: &[Vec<i32>]) -> i32 {
    let (m, n) = (grid.len(), grid[0].len());
    let mut ways = vec![vec![0i32; n]; m];
    for r in 0..m {
        for c in 0..n {
            if grid[r][c] == 1 {
                continue;
            }
            ways[r][c] = if r == 0 && c == 0 {
                1
            } else {
                let up = if r > 0 { ways[r - 1][c] } else { 0 };
                let left = if c > 0 { ways[r][c - 1] } else { 0 };
                up.wrapping_add(left)
            };
        }
    }
    ways[m - 1][n - 1]
}

fn paths_brute(grid: &[Vec<i32>], r: usize, c: usize) -> i32 {
    let (m, n) = (grid.len(), grid[0].len());
    if r >= m || c >= n || grid[r][c] == 1 {
        return 0;
    }
    if r == m - 1 && c == n - 1 {
        return 1;
    }
    paths_brute(grid, r + 1, c) + paths_brute(grid, r, c + 1)
}

// ---- kiểm tra
fn filled(m: usize, n: usize) -> Vec<Vec<i32>> {
    vec![vec![0; n]; m]
}

fn main() {
    let mut seed: i64 = 20261205;
    let mut rand = move || {
        seed = seed * 48271 % 2147483647;
        seed as f64 / 2147483647.0
    };
    let mut walled = filled(100, 100);
    for r in 1..100 {
        walled[r][98] = 1;
    }
    let cases: Vec<(Vec<Vec<i32>>, i32)> = vec![
        (vec![vec![0, 0, 0], vec![0, 1, 0], vec![0, 0, 0]], 2),
        (vec![vec![0, 1], vec![0, 0]], 1),
        (vec![vec![1]], 0),
        (vec![vec![0]], 1),
        (vec![vec![0, 0], vec![0, 1]], 0),
        (vec![vec![0, 1, 0, 0]], 0),
        (vec![vec![0], vec![0], vec![1], vec![0]], 0),
        (filled(17, 18), 1166803110),
        (walled, 1),
    ];
    let mut ok = 0;
    for (grid, want) in &cases {
        if paths_memo(grid) == *want && paths_row(grid) == *want && paths_table(grid) == *want {
            ok += 1;
        }
    }
    let mut agree = true;
    for _ in 0..300 {
        let m = 1 + (rand() * 8.0) as usize;
        let n = 1 + (rand() * 8.0) as usize;
        let mut g = filled(m, n);
        for r in 0..m {
            for c in 0..n {
                if rand() < 0.25 {
                    g[r][c] = 1;
                }
            }
        }
        let want = paths_brute(&g, 0, 0);
        if paths_memo(&g) != want || paths_row(&g) != want || paths_table(&g) != want {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
