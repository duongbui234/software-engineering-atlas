// LeetCode 473: Matchsticks to Square.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/matchsticks && /tmp/matchsticks

// BEGIN SOLUTION
// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
// Chu vi tối đa 15 · 10^8 vẫn vừa i32 (tới khoảng 2,1 · 10^9).
fn side_length(sticks: &[i32]) -> Option<i32> {
    if sticks.len() < 4 {
        return None;
    }
    let perimeter: i32 = sticks.iter().sum();
    if perimeter % 4 != 0 || *sticks.iter().max().unwrap() > perimeter / 4 {
        return None;
    }
    Some(perimeter / 4)
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
fn naive(sticks: &[i32]) -> bool {
    fn place(sticks: &[i32], i: usize, len: &mut [i32; 4], side: i32) -> bool {
        if i == sticks.len() {
            return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
        }
        for s in 0..4 {
            if len[s] + sticks[i] > side {
                continue;
            }
            len[s] += sticks[i];
            if place(sticks, i + 1, len, side) {
                return true;
            }
            len[s] -= sticks[i]; // gỡ lựa chọn
        }
        false
    }
    match side_length(sticks) {
        Some(side) => place(sticks, 0, &mut [0; 4], side),
        None => false,
    }
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
fn pruned(sticks: &[i32]) -> bool {
    fn place(xs: &[i32], i: usize, len: &mut [i32; 4], side: i32) -> bool {
        if i == xs.len() {
            return true;
        }
        for s in 0..4 {
            if len[s] + xs[i] > side {
                continue;
            }
            if s > 0 && len[s] == len[s - 1] {
                continue; // cùng độ dài với cạnh trước: nhánh y hệt
            }
            len[s] += xs[i];
            if place(xs, i + 1, len, side) {
                return true;
            }
            len[s] -= xs[i];
            if len[s] == 0 {
                break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
            }
        }
        false
    }
    let Some(side) = side_length(sticks) else { return false };
    let mut xs = sticks.to_vec(); // sticks là &[i32] mượn, muốn sắp thì chép ra Vec riêng
    xs.sort_unstable_by(|a, b| b.cmp(a));
    place(&xs, 0, &mut [0; 4], side)
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
fn by_mask(sticks: &[i32]) -> bool {
    // cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
    fn fill(sticks: &[i32], mask: usize, cur: i32, side: i32, dead: &mut [bool]) -> bool {
        let n = sticks.len();
        if mask == (1 << n) - 1 {
            return true;
        }
        if dead[mask] {
            return false;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 || cur + sticks[i] > side {
                continue;
            }
            let next = if cur + sticks[i] == side { 0 } else { cur + sticks[i] };
            if fill(sticks, mask | (1 << i), next, side, dead) {
                return true;
            }
        }
        dead[mask] = true;
        false
    }
    let Some(side) = side_length(sticks) else { return false };
    fill(sticks, 0, 0, side, &mut vec![false; 1 << sticks.len()])
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
fn subset_dp(sticks: &[i32]) -> bool {
    let Some(side) = side_length(sticks) else { return false };
    let n = sticks.len();
    let mut dp = vec![-1i32; 1 << n];
    dp[0] = 0;
    for mask in 0..1usize << n {
        if dp[mask] < 0 {
            continue;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 {
                continue;
            }
            let s = dp[mask] + sticks[i];
            if s <= side {
                dp[mask | (1 << i)] = s % side;
            }
        }
    }
    dp[(1 << n) - 1] == 0
}
// END SOLUTION

// Đáp án mẫu: thử mọi cách gán mỗi que vào một trong 4 cạnh, chỉ dùng cho n nhỏ.
fn reference(sticks: &[i32]) -> bool {
    let perimeter: i64 = sticks.iter().map(|&x| x as i64).sum();
    if sticks.len() < 4 || perimeter % 4 != 0 {
        return false;
    }
    for code in 0..1usize << (2 * sticks.len()) {
        let mut len = [0i64; 4];
        let mut c = code;
        for &x in sticks {
            len[c % 4] += x as i64;
            c /= 4;
        }
        if len.iter().all(|&l| l == perimeter / 4) {
            return true;
        }
    }
    false
}

// Sinh số giả ngẫu nhiên (xorshift), chỉ dùng thư viện chuẩn.
struct Rng(u64);
impl Rng {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
    }
    // Cắt một cạnh dài total thành parts que, mỗi que dài ít nhất 1.
    fn cut(&mut self, total: i32, parts: i32) -> Vec<i32> {
        let mut pieces = Vec::new();
        let mut left = total;
        for p in 1..parts {
            let x = 1 + self.below((left - (parts - p)) as usize) as i32;
            pieces.push(x);
            left -= x;
        }
        pieces.push(left);
        pieces
    }
}

fn main() {
    let methods: [fn(&[i32]) -> bool; 4] = [naive, pruned, by_mask, subset_dp];
    let seed = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos() as u64;
    let mut rng = Rng(seed | 1);
    let (mut ok, mut total) = (0, 0);
    let hand: [(&[i32], bool); 6] = [
        (&[3, 3, 2, 2, 2, 2, 1, 1], true),
        (&[4, 4, 4], false),
        (&[5, 5, 5, 5, 1], false),
        (&[8, 1, 1, 1, 1, 4, 4], false),
        (&[2, 2, 2, 2, 2, 2], false),
        (&[100000000, 100000000, 100000000, 100000000], true),
    ];
    for (sticks, want) in hand {
        total += 1;
        if reference(sticks) == want && methods.iter().all(|f| f(sticks) == want) {
            ok += 1;
        } else {
            println!("sai: {:?}", sticks);
        }
    }
    for _ in 0..10 {
        // 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
        total += 1;
        let mut good = true;
        for _ in 0..300 {
            let n = 1 + rng.below(8);
            let sticks: Vec<i32> = (0..n).map(|_| 1 + rng.below(6) as i32).collect();
            let want = reference(&sticks);
            if methods.iter().any(|f| f(&sticks) != want) {
                good = false;
                println!("sai: {:?}", sticks);
                break;
            }
        }
        if good {
            ok += 1;
        }
    }
    for _ in 0..2 {
        // 2 lượt bộ lớn n = 15: ba cách nhanh phải khớp nhau
        total += 1;
        let mut good = true;
        for t in 0..20 {
            let built = t % 2 == 0;
            let mut sticks: Vec<i32> = Vec::new();
            if built {
                for parts in [4, 4, 4, 3] {
                    let pieces = rng.cut(60, parts);
                    sticks.extend(pieces);
                }
                for i in (1..sticks.len()).rev() {
                    let j = rng.below(i + 1);
                    sticks.swap(i, j);
                }
            } else {
                while sticks.len() < 15 {
                    sticks.push(1 + rng.below(100) as i32);
                }
            }
            let (a, b, c) = (pruned(&sticks), by_mask(&sticks), subset_dp(&sticks));
            if a != b || b != c || (built && !a) {
                good = false;
                println!("sai: {:?}", sticks);
                break;
            }
        }
        if good {
            ok += 1;
        }
    }
    println!("{}/{} ca đúng", ok, total);
}
