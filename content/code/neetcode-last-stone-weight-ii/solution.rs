// BEGIN SOLUTION
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
fn by_signs(stones: &[i32]) -> i32 {
    fn go(stones: &[i32], i: usize, sum: i32, best: &mut i32) {
        if i == stones.len() {
            *best = (*best).min(sum.abs());
            return;
        }
        go(stones, i + 1, sum + stones[i], best);
        go(stones, i + 1, sum - stones[i], best);
    }
    let mut best = i32::MAX;
    go(stones, 1, stones[0], &mut best);
    best
}

// Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
fn by_knapsack(stones: &[i32]) -> i32 {
    let total: i32 = stones.iter().sum();
    let half = (total / 2) as usize;
    let mut can = vec![false; half + 1];
    can[0] = true;
    for &x in stones {
        let x = x as usize;
        // đi từ lớn xuống: mỗi viên chỉ dùng một lần
        for s in (x..=half).rev() {
            if can[s - x] {
                can[s] = true;
            }
        }
    }
    let best = (0..=half).rev().find(|&s| can[s]).unwrap();
    total - 2 * best as i32
}

// Cách 3: Vec<u64>. Bit s bật khi có tổng s; chỉ giữ các tổng ≤ half.
fn by_bitset(stones: &[i32]) -> i32 {
    let total: i32 = stones.iter().sum();
    let half = (total / 2) as usize;
    let mut bits = vec![0u64; half / 64 + 1];
    bits[0] = 1;
    for &x in stones {
        let (q, r) = (x as usize / 64, x as u32 % 64);
        // Duyệt từ khối cao xuống để mỗi khối nguồn vẫn là giá trị trước khi thêm x.
        for i in (q..bits.len()).rev() {
            let mut v = bits[i - q] << r;
            // r = 0 thì bỏ qua: dịch u64 đúng 64 bước làm bản debug panic.
            if r > 0 && i > q {
                v |= bits[i - q - 1] >> (64 - r);
            }
            bits[i] |= v;
        }
    }
    let best = (0..=half).rev().find(|&s| bits[s / 64] >> (s % 64) & 1 == 1).unwrap();
    total - 2 * best as i32
}
// END SOLUTION

// ---- kiểm tra
struct Rng(u64);
impl Rng {
    fn next(&mut self, n: u64) -> u64 {
        self.0 = self.0 * 48271 % 2147483647;
        self.0 % n
    }
    fn stones(&mut self, len: usize) -> Vec<i32> {
        (0..len).map(|_| 1 + self.next(100) as i32).collect()
    }
}

fn main() {
    let fixed: Vec<(Vec<i32>, i32)> = vec![
        (vec![1], 1),
        (vec![5, 5], 0),
        (vec![1, 2], 1),
        (vec![10, 4, 3], 3),
        (vec![7, 1, 1], 5),
        (vec![3, 3, 2, 2, 2], 0),
        (vec![99, 100, 1, 2, 3], 1),
        (vec![100; 30], 0),
    ];
    let (mut ok, mut n) = (0, 0);
    for (stones, want) in &fixed {
        n += 1;
        let mut got = vec![by_knapsack(stones), by_bitset(stones)];
        if stones.len() <= 20 {
            got.push(by_signs(stones));
        }
        if got.iter().all(|g| g == want) {
            ok += 1;
        } else {
            println!("sai {:?} {:?} mong {}", stones, got, want);
        }
    }
    let mut rng = Rng(20491);
    // 300 mảng ngẫu nhiên n ≤ 16: cả ba cách phải trùng nhau
    n += 1;
    let mut agree = true;
    for _ in 0..300 {
        let len = 1 + rng.next(16) as usize;
        let s = rng.stones(len);
        let a = by_signs(&s);
        if by_knapsack(&s) != a || by_bitset(&s) != a {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    // 200 mảng ngẫu nhiên đủ 30 viên: ba lô và bit phải trùng nhau
    n += 1;
    agree = true;
    for _ in 0..200 {
        let s = rng.stones(30);
        if by_knapsack(&s) != by_bitset(&s) {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, n);
}
