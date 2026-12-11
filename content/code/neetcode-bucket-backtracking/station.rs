// Ga MISC-09: Quay lui chia nhóm.
// 698. Partition to K Equal Sum Subsets (bài neo) và 473. Matchsticks to Square (k = 4).
// Chạy: rustc --edition 2021 -O station.rs -o station && ./station

// BEGIN SOLUTION
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
fn can_partition_k_subsets(nums: Vec<i32>, k: i32) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k != 0 {
        return false; // tổng không chia hết cho k: loại ngay
    }
    let target = total / k;
    let mut items = nums;
    items.sort_unstable_by(|a, b| b.cmp(a)); // xếp vật lớn trước
    if items[0] > target {
        return false; // một vật đã lớn hơn mục tiêu mỗi giỏ
    }
    let mut loads = vec![0; k as usize];
    place(&items, 0, &mut loads, target)
}

fn place(items: &[i32], i: usize, loads: &mut [i32], target: i32) -> bool {
    // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
    if i == items.len() {
        return true;
    }
    let x = items[i];
    for b in 0..loads.len() {
        if loads[b] + x > target {
            continue; // giỏ này sẽ tràn
        }
        if loads.iter().position(|&l| l == loads[b]).unwrap() < b {
            continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
        }
        loads[b] += x;
        if place(items, i + 1, loads, target) {
            return true;
        }
        loads[b] -= x;
        if loads[b] == 0 {
            break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
        }
    }
    false
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
fn makesquare(matchsticks: Vec<i32>) -> bool {
    can_partition_k_subsets(matchsticks, 4)
}
// END SOLUTION

#[derive(Clone, Copy)]
struct Opts {
    sort: bool,
    empty: bool,
    same: bool,
}

// Cùng phép tìm, bật tắt từng cách cắt nhánh để đếm số nút (số lần gọi place).
fn count_place(items: &[i32], i: usize, loads: &mut [i32], target: i32, o: Opts, nodes: &mut u64) -> bool {
    *nodes += 1;
    if i == items.len() {
        return true;
    }
    for b in 0..loads.len() {
        if loads[b] + items[i] > target {
            continue;
        }
        if o.same && loads.iter().position(|&l| l == loads[b]).unwrap() < b {
            continue;
        }
        loads[b] += items[i];
        if count_place(items, i + 1, loads, target, o, nodes) {
            return true;
        }
        loads[b] -= items[i];
        if o.empty && loads[b] == 0 {
            break;
        }
    }
    false
}

fn count_nodes(nums: &[i32], k: i32, o: Opts) -> (bool, u64) {
    let target = nums.iter().sum::<i32>() / k;
    let mut items = nums.to_vec();
    if o.sort {
        items.sort_unstable_by(|a, b| b.cmp(a));
    }
    let mut loads = vec![0; k as usize];
    let mut nodes = 0;
    let r = count_place(&items, 0, &mut loads, target, o, &mut nodes);
    (r, nodes)
}

fn with_rejects(nums: &[i32], k: i32, o: Opts) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k != 0 || *nums.iter().max().unwrap() > total / k {
        return false;
    }
    count_nodes(nums, k, o).0
}

// DP trên tập con: dp[mask] = tải của giỏ đang đổ dở sau khi đã dùng các vật trong mask, -1 nếu không tới được.
fn bitmask_dp(nums: &[i32], k: i32) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k != 0 {
        return false;
    }
    let target = total / k;
    let n = nums.len();
    let mut dp = vec![-1i32; 1 << n];
    dp[0] = 0;
    for mask in 0..(1usize << n) {
        if dp[mask] < 0 {
            continue;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 || dp[mask] + nums[i] > target {
                continue;
            }
            dp[mask | (1 << i)] = (dp[mask] + nums[i]) % target;
        }
    }
    dp[(1 << n) - 1] == 0
}

// Đáp án mẫu: thử mọi cách gán mỗi vật vào một trong k giỏ (k^n cách), chỉ dùng cho n nhỏ.
fn brute(nums: &[i32], i: usize, loads: &mut [i32]) -> bool {
    if i == nums.len() {
        return loads.iter().all(|&x| x == loads[0]);
    }
    for b in 0..loads.len() {
        loads[b] += nums[i];
        if brute(nums, i + 1, loads) {
            return true;
        }
        loads[b] -= nums[i];
    }
    false
}

const VARIANTS: [Opts; 4] = [
    Opts { sort: false, empty: false, same: false },
    Opts { sort: true, empty: false, same: false },
    Opts { sort: true, empty: true, same: false },
    Opts { sort: true, empty: true, same: true },
];

fn all_agree(nums: &[i32], k: i32, want: bool) -> bool {
    if can_partition_k_subsets(nums.to_vec(), k) != want || bitmask_dp(nums, k) != want {
        return false;
    }
    VARIANTS.iter().all(|&o| with_rejects(nums, k, o) == want)
}

fn main() {
    let mut ok = 0;
    let mut total = 0;
    let mut check = |cond: bool| {
        total += 1;
        if cond {
            ok += 1;
        }
    };

    let hand698: Vec<(Vec<i32>, i32, bool)> = vec![
        (vec![6, 1, 5, 2, 4, 3], 3, true),
        (vec![5, 2, 5, 2, 5, 2, 5, 2], 4, true),
        (vec![8, 1, 1, 1, 1], 2, false),    // 8 lớn hơn mục tiêu 6
        (vec![3, 3, 3, 4], 2, false),       // tổng 13 lẻ
        (vec![3, 3, 3, 3, 4, 4], 4, false), // mục tiêu 5, không vật nào ghép được với 3
        (vec![7, 2, 9], 1, true),
        (vec![1; 16], 16, true),
        (vec![9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9], 4, false),
    ];
    for (nums, k, want) in &hand698 {
        check(all_agree(nums, *k, *want));
    }

    let hand473: Vec<(Vec<i32>, bool)> = vec![
        (vec![1, 1, 2, 2, 2], true),
        (vec![3, 3, 3, 3, 4], false),
        (vec![100000000; 4], true),
        (vec![5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3], true),
        (vec![1; 15], false), // chu vi 15 không chia hết cho 4
    ];
    for (sticks, want) in &hand473 {
        check(makesquare(sticks.clone()) == *want && all_agree(sticks, 4, *want));
    }

    // Ngẫu nhiên: minstd (seed * 48271 mod 2^31 - 1), giống nhau ở cả bảy ngôn ngữ.
    let mut seed: i64 = 2026;
    let mut rnd = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    for _ in 0..12 {
        let mut good = true;
        for _ in 0..200 {
            let n = 1 + rnd(7);
            let k = 1 + rnd(n.min(4));
            let nums: Vec<i32> = (0..n).map(|_| (1 + rnd(6)) as i32).collect();
            let want = brute(&nums, 0, &mut vec![0; k as usize]);
            if !all_agree(&nums, k as i32, want) {
                good = false;
            }
        }
        check(good);
    }

    let fixed = [9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9];
    let counts: Vec<u64> = VARIANTS.iter().map(|&o| count_nodes(&fixed, 4, o).1).collect();
    println!("nums cố định 12 số, k = 4, mục tiêu 13, không chia được:");
    println!("không sắp xếp, không cắt nhánh: {} nút", counts[0]);
    println!("xếp vật lớn trước: {} nút", counts[1]);
    println!("+ cắt nhánh giỏ rỗng: {} nút", counts[2]);
    println!("+ bỏ giỏ cùng tải: {} nút", counts[3]);
    check(counts == vec![447777, 18713, 782, 295]);

    println!("{}/{} ca đúng", ok, total);
}
