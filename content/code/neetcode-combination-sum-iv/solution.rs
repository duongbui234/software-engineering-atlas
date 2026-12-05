use std::collections::HashMap;

// Cách 1: vét cạn. Thử từng số làm số hạng đầu, rồi đếm phần còn lại.
fn count_brute(nums: &[i32], target: i32) -> i64 {
    if target == 0 {
        return 1;
    }
    nums.iter().filter(|&&x| x <= target).map(|&x| count_brute(nums, target - x)).sum()
}

// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
fn count_memo(nums: &[i32], target: i32, seen: &mut HashMap<i32, i32>) -> i32 {
    if target == 0 {
        return 1;
    }
    if let Some(&v) = seen.get(&target) {
        return v;
    }
    let mut ways = 0;
    for &x in nums {
        if x <= target {
            ways += count_memo(nums, target - x, seen);
        }
    }
    seen.insert(target, ways);
    ways
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {
    let t = target as usize;
    let mut ways = vec![0_i32; t + 1];
    ways[0] = 1;
    for total in 1..=t {
        for &x in &nums {
            let x = x as usize;
            if x <= total {
                ways[total] = ways[total].saturating_add(ways[total - x]);
            }
        }
    }
    ways[t]
}

fn main() {
    let mut tens: Vec<i32> = (1..=99).map(|i| 10 * i).collect();
    tens.push(111);
    let cases: Vec<(Vec<i32>, i32, i32)> = vec![
        (vec![1, 2, 3], 4, 7),
        (vec![9], 3, 0),
        (vec![3, 4], 12, 2),
        (vec![2, 5, 7], 10, 2),
        (vec![1], 1, 1),
        (vec![5, 1, 8], 20, 270),
        (vec![4, 2, 1], 32, 39882198),
        (tens, 999, 1),
    ];
    let mut ok = 0;
    for (nums, target, expected) in &cases {
        let mut good = combination_sum4(nums.clone(), *target) == *expected
            && count_memo(nums, *target, &mut HashMap::new()) == *expected;
        if *target <= 20 {
            good = good && count_brute(nums, *target) == *expected as i64;
        }
        if good {
            ok += 1;
        } else {
            println!("sai: {:?} {}", nums, target);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
