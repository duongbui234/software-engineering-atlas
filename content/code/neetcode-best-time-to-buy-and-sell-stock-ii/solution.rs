// LeetCode 122: Best Time to Buy and Sell Stock II.
// Chạy: rustc --edition 2021 -O solution.rs -o stock2 && ./stock2

// BEGIN SOLUTION
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
fn max_profit_brute(prices: &[i32]) -> i32 {
    fn go(prices: &[i32], day: usize, holding: bool) -> i32 {
        if day == prices.len() {
            return 0;
        }
        let skip = go(prices, day + 1, holding);
        let act = if holding {
            prices[day] + go(prices, day + 1, false)
        } else {
            -prices[day] + go(prices, day + 1, true)
        };
        skip.max(act)
    }
    go(prices, 0, false)
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
fn max_profit_states(prices: &[i32]) -> i32 {
    let mut hold = -prices[0]; // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
    let mut cash = 0; // lời tốt nhất nếu cuối ngày tay không
    for &price in prices {
        (hold, cash) = (hold.max(cash - price), cash.max(hold + price));
    }
    cash
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
fn max_profit_greedy(prices: &[i32]) -> i32 {
    prices.windows(2).map(|w| (w[1] - w[0]).max(0)).sum()
}
// END SOLUTION

// ---- kiểm tra
struct Rng(u64);
impl Rng {
    fn next(&mut self, k: u64) -> i32 {
        self.0 = self.0 * 48271 % 2147483647;
        (self.0 % k) as i32
    }
}

fn main() {
    let runs: [fn(&[i32]) -> i32; 3] = [max_profit_brute, max_profit_states, max_profit_greedy];
    let cases: Vec<(Vec<i32>, i32)> = vec![
        (vec![3, 8, 2, 6, 7, 1], 10),
        (vec![9, 7, 4, 1], 0),
        (vec![1, 2, 3, 4, 5, 6], 5),
        (vec![5], 0),
        (vec![0, 0, 0], 0),
        (vec![2, 1, 2, 0, 1], 2),
    ];
    let mut ok = 0;
    for (prices, expected) in &cases {
        if runs.iter().all(|run| run(prices) == *expected) {
            ok += 1;
        } else {
            println!("sai: {prices:?}");
        }
    }
    // Đối chiếu ba cách trên 300 mảng ngẫu nhiên (Park–Miller).
    let mut rng = Rng(2026);
    let mut agree = true;
    for _ in 0..300 {
        let length = 1 + rng.next(12);
        let prices: Vec<i32> = (0..length).map(|_| rng.next(21)).collect();
        let want = max_profit_brute(&prices);
        if max_profit_states(&prices) != want || max_profit_greedy(&prices) != want {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    } else {
        println!("sai: ngẫu nhiên");
    }
    // 30 000 ngày xen kẽ 0 và 10 000: lời lớn nhất 15 000 · 10 000.
    let zigzag: Vec<i32> = (0..30000).map(|i| if i % 2 == 0 { 0 } else { 10000 }).collect();
    if max_profit_states(&zigzag) == 150_000_000 && max_profit_greedy(&zigzag) == 150_000_000 {
        ok += 1;
    } else {
        println!("sai: 30 000 ngày");
    }
    println!("{}/{} ca đúng", ok, cases.len() + 2);
}
