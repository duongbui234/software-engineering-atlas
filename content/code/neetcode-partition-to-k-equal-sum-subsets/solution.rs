// LeetCode 698: Partition to K Equal Sum Subsets.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/partition && /tmp/partition

// BEGIN SOLUTION
// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
fn naive(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    fn place(nums: &[i32], i: usize, load: &mut [i32], target: i32) -> bool {
        // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều bằng target.
        if i == nums.len() {
            return true;
        }
        for b in 0..load.len() {
            if load[b] + nums[i] > target {
                continue;
            }
            load[b] += nums[i];
            if place(nums, i + 1, load, target) {
                return true;
            }
            load[b] -= nums[i]; // gỡ lựa chọn
        }
        false
    }
    place(nums, 0, &mut vec![0; k], total / k as i32)
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
fn pruned(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    let mut xs = nums.to_vec(); // nums là &[i32] mượn, muốn sắp thì phải chép ra Vec riêng
    xs.sort_unstable_by(|a, b| b.cmp(a));
    if xs[0] > target {
        return false;
    }
    fn place(xs: &[i32], i: usize, load: &mut [i32], target: i32) -> bool {
        if i == xs.len() {
            return true;
        }
        let x = xs[i];
        for b in 0..load.len() {
            if load[b] + x > target {
                continue;
            }
            if b > 0 && load[b] == load[b - 1] {
                continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
            }
            load[b] += x;
            if place(xs, i + 1, load, target) {
                return true;
            }
            load[b] -= x;
            if load[b] == 0 {
                break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
            }
        }
        false
    }
    place(&xs, 0, &mut vec![0; k], target)
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
fn by_mask(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    if *nums.iter().max().unwrap() > target {
        return false;
    }
    // cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
    fn fill(nums: &[i32], mask: usize, cur: i32, target: i32, dead: &mut [bool]) -> bool {
        let n = nums.len();
        if mask == (1 << n) - 1 {
            return true;
        }
        if dead[mask] {
            return false;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 || cur + nums[i] > target {
                continue;
            }
            let next = if cur + nums[i] == target { 0 } else { cur + nums[i] };
            if fill(nums, mask | (1 << i), next, target, dead) {
                return true;
            }
        }
        dead[mask] = true;
        false
    }
    fill(nums, 0, 0, target, &mut vec![false; 1 << nums.len()])
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
fn subset_dp(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    let n = nums.len();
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
            let s = dp[mask] + nums[i];
            if s <= target {
                dp[mask | (1 << i)] = s % target;
            }
        }
    }
    dp[(1 << n) - 1] == 0
}
// END SOLUTION

// Đáp án mẫu: thử mọi cách gán mỗi số vào một trong k giỏ, chỉ dùng cho n nhỏ.
fn reference(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let ways = k.pow(nums.len() as u32);
    for code in 0..ways {
        let mut load = vec![0; k];
        let mut c = code;
        for &x in nums {
            load[c % k] += x;
            c /= k;
        }
        if load.iter().all(|&l| l == total / k as i32) {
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
}

fn main() {
    let methods: [fn(&[i32], usize) -> bool; 4] = [naive, pruned, by_mask, subset_dp];
    let seed = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos() as u64;
    let mut rng = Rng(seed | 1);
    let (mut ok, mut total) = (0, 0);
    let hand: [(&[i32], usize, bool); 6] = [
        (&[5, 3, 2, 4, 1, 5], 4, true),
        (&[6, 6, 6, 2], 2, false),
        (&[2, 2, 3], 2, false),
        (&[10, 1, 1], 2, false),
        (&[9], 1, true),
        (&[1, 1, 1, 1], 4, true),
    ];
    for (nums, k, want) in hand {
        total += 1;
        if reference(nums, k) == want && methods.iter().all(|f| f(nums, k) == want) {
            ok += 1;
        } else {
            println!("sai: {:?} {}", nums, k);
        }
    }
    for _ in 0..10 {
        // 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
        total += 1;
        let mut good = true;
        for _ in 0..300 {
            let n = 1 + rng.below(8);
            let k = 1 + rng.below(n.min(4));
            let nums: Vec<i32> = (0..n).map(|_| 1 + rng.below(6) as i32).collect();
            let want = reference(&nums, k);
            if methods.iter().any(|f| f(&nums, k) != want) {
                good = false;
                println!("sai: {:?} {}", nums, k);
                break;
            }
        }
        if good {
            ok += 1;
        }
    }
    for _ in 0..2 {
        // 2 lượt bộ lớn n = 16: ba cách nhanh phải khớp nhau
        total += 1;
        let mut good = true;
        for t in 0..20 {
            let k = 2 + rng.below(4);
            let mut nums: Vec<i32> = Vec::new();
            if t % 2 == 0 {
                // dựng sẵn từ k giỏ tổng 40
                for _ in 0..k {
                    let mut left = 40;
                    while left > 0 && nums.len() < 16 {
                        let x = left.min(1 + rng.below(15) as i32);
                        nums.push(x);
                        left -= x;
                    }
                    if left > 0 {
                        nums.clear();
                        break;
                    }
                }
            }
            let built = !nums.is_empty();
            while !built && nums.len() < 16 {
                nums.push(1 + rng.below(30) as i32);
            }
            let (a, b, c) = (pruned(&nums, k), by_mask(&nums, k), subset_dp(&nums, k));
            if a != b || b != c || (built && !a) {
                good = false;
                println!("sai: {:?} {}", nums, k);
                break;
            }
        }
        if good {
            ok += 1;
        }
    }
    println!("{}/{} ca đúng", ok, total);
}
