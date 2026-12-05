// LeetCode 463. Island Perimeter: ba cách đếm chu vi của một hòn đảo.
// Chạy: rustc --edition 2021 -O solution.rs -o island && ./island

const DIRS: [(i32, i32); 4] = [(1, 0), (-1, 0), (0, 1), (0, -1)];

// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
fn perimeter_by_count(grid: &[Vec<i32>]) -> i32 {
    let mut perimeter = 0;
    for r in 0..grid.len() {
        for c in 0..grid[r].len() {
            if grid[r][c] != 1 {
                continue;
            }
            perimeter += 4;
            if r > 0 && grid[r - 1][c] == 1 {
                perimeter -= 2; // cặp với ô phía trên
            }
            if c > 0 && grid[r][c - 1] == 1 {
                perimeter -= 2; // cặp với ô bên trái
            }
        }
    }
    perimeter
}

// Trả về Some(chỉ số ô) nếu (r, c) là ô đất, None nếu là nước hoặc ngoài lưới.
fn land_at(grid: &[Vec<i32>], r: i32, c: i32) -> Option<(usize, usize)> {
    if r < 0 || c < 0 || r as usize >= grid.len() || c as usize >= grid[0].len() {
        return None;
    }
    let (r, c) = (r as usize, c as usize);
    if grid[r][c] == 1 { Some((r, c)) } else { None }
}

// Cách 2: với mỗi ô đất, đếm mặt nhìn ra nước hoặc ra ngoài lưới.
fn perimeter_by_sides(grid: &[Vec<i32>]) -> i32 {
    let mut perimeter = 0;
    for r in 0..grid.len() {
        for c in 0..grid[r].len() {
            if grid[r][c] != 1 {
                continue;
            }
            for (dr, dc) in DIRS {
                if land_at(grid, r as i32 + dr, c as i32 + dc).is_none() {
                    perimeter += 1;
                }
            }
        }
    }
    perimeter
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
fn perimeter_by_dfs(grid: &[Vec<i32>]) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    let start = match (0..rows * cols).find(|&i| grid[i / cols][i % cols] == 1) {
        Some(i) => (i / cols, i % cols),
        None => return 0,
    };
    let mut seen = vec![false; rows * cols];
    seen[start.0 * cols + start.1] = true;
    let mut stack = vec![start];
    let mut perimeter = 0;
    while let Some((r, c)) = stack.pop() {
        for (dr, dc) in DIRS {
            match land_at(grid, r as i32 + dr, c as i32 + dc) {
                None => perimeter += 1,
                Some((nr, nc)) => {
                    if !seen[nr * cols + nc] {
                        seen[nr * cols + nc] = true; // đánh dấu khi đưa vào ngăn xếp
                        stack.push((nr, nc));
                    }
                }
            }
        }
    }
    perimeter
}

// Hàng chẵn toàn đất, hàng lẻ chỉ một ô nối ở hai mép xen kẽ.
fn snake_grid(n: usize) -> Vec<Vec<i32>> {
    let mut grid = vec![vec![0; n]; n];
    for r in 0..n {
        if r % 2 == 0 {
            grid[r] = vec![1; n];
        } else {
            grid[r][if r % 4 == 1 { n - 1 } else { 0 }] = 1;
        }
    }
    grid
}

struct Rand(u64);
impl Rand {
    fn next(&mut self) -> u64 {
        self.0 = self.0 * 48271 % 2147483647;
        self.0
    }
}

fn main() {
    let cases: Vec<(&str, Vec<Vec<i32>>, i32)> = vec![
        ("một ô", vec![vec![1]], 4),
        ("một ô cạnh nước", vec![vec![1, 0]], 4),
        ("khối 2 × 2", vec![vec![1, 1], vec![1, 1]], 8),
        ("dấu cộng", vec![vec![0, 1, 0], vec![1, 1, 1], vec![0, 1, 0]], 12),
        ("một hàng 4 ô", vec![vec![1, 1, 1, 1]], 10),
        ("chữ L", vec![vec![1, 0], vec![1, 0], vec![1, 1]], 10),
        ("rắn 100 × 100", snake_grid(100), 10102),
    ];
    let total = cases.len() + 1;
    let mut ok = 0;
    for (name, grid, want) in &cases {
        let got = [perimeter_by_count(grid), perimeter_by_sides(grid), perimeter_by_dfs(grid)];
        if got.iter().all(|g| g == want) {
            ok += 1;
        } else {
            println!("SAI {}: muốn {}, được {:?}", name, want, got);
        }
    }
    let mut rng = Rand(463);
    let mut random_ok = true;
    for _ in 0..200 {
        let rows = 1 + (rng.next() % 12) as usize;
        let cols = 1 + (rng.next() % 12) as usize;
        let grid: Vec<Vec<i32>> = (0..rows)
            .map(|_| (0..cols).map(|_| if rng.next() % 100 < 45 { 1 } else { 0 }).collect())
            .collect();
        if perimeter_by_count(&grid) != perimeter_by_sides(&grid) {
            random_ok = false;
        }
    }
    if random_ok {
        ok += 1;
    } else {
        println!("SAI: 200 lưới ngẫu nhiên");
    }
    println!("{}/{} ca đúng", ok, total);
}
