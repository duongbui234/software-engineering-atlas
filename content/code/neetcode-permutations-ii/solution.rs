// LeetCode 47: Permutations II. Chạy: rustc --edition 2021 -O solution.rs -o perm2 && ./perm2
use std::collections::{BTreeMap, HashSet};

// BEGIN SOLUTION
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
fn permute_unique_brute(nums: &[i32]) -> Vec<Vec<i32>> {
    fn walk(nums: &[i32], used: &mut Vec<bool>, path: &mut Vec<i32>,
            seen: &mut HashSet<Vec<i32>>, result: &mut Vec<Vec<i32>>) {
        if path.len() == nums.len() {
            if seen.insert(path.clone()) { // insert trả false nếu đã có
                result.push(path.clone());
            }
            return;
        }
        for i in 0..nums.len() {
            if used[i] { continue; }
            used[i] = true;
            path.push(nums[i]);
            walk(nums, used, path, seen, result);
            path.pop();
            used[i] = false;
        }
    }
    let mut result = Vec::new();
    walk(nums, &mut vec![false; nums.len()], &mut Vec::new(), &mut HashSet::new(), &mut result);
    result
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
fn permute_unique(nums: Vec<i32>) -> Vec<Vec<i32>> {
    fn walk(a: &[i32], used: &mut Vec<bool>, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == a.len() {
            result.push(path.clone());
            return;
        }
        for i in 0..a.len() {
            if used[i] { continue; }
            // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if i > 0 && a[i] == a[i - 1] && !used[i - 1] { continue; }
            used[i] = true;
            path.push(a[i]);
            walk(a, used, path, result);
            path.pop();
            used[i] = false;
        }
    }
    let mut a = nums;
    a.sort_unstable();
    let mut result = Vec::new();
    walk(&a, &mut vec![false; a.len()], &mut Vec::new(), &mut result);
    result
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
fn permute_unique_count(nums: &[i32]) -> Vec<Vec<i32>> {
    fn walk(n: usize, counts: &mut Vec<(i32, usize)>, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == n {
            result.push(path.clone());
            return;
        }
        for k in 0..counts.len() {
            if counts[k].1 == 0 { continue; }
            counts[k].1 -= 1;
            path.push(counts[k].0);
            walk(n, counts, path, result);
            path.pop();
            counts[k].1 += 1; // trả lại một bản
        }
    }
    let mut map = BTreeMap::new();
    for &x in nums { *map.entry(x).or_insert(0usize) += 1; }
    // Chép ra Vec để vừa đọc vừa sửa trong vòng lặp mà không vướng borrow checker.
    let mut counts: Vec<(i32, usize)> = map.into_iter().collect();
    let mut result = Vec::new();
    walk(nums.len(), &mut counts, &mut Vec::new(), &mut result);
    result
}
// END SOLUTION

fn canon(mut perms: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    perms.sort();
    perms
}

fn main() {
    let cases: Vec<(Vec<i32>, Vec<Vec<i32>>)> = vec![
        (vec![1, 1, 2], vec![vec![1, 1, 2], vec![1, 2, 1], vec![2, 1, 1]]),
        (vec![1, 2, 3], vec![vec![1, 2, 3], vec![1, 3, 2], vec![2, 1, 3], vec![2, 3, 1], vec![3, 1, 2], vec![3, 2, 1]]),
        (vec![1], vec![vec![1]]),
        (vec![2, 2, 2], vec![vec![2, 2, 2]]),
        (vec![1, 1, 2, 2], vec![vec![1, 1, 2, 2], vec![1, 2, 1, 2], vec![1, 2, 2, 1], vec![2, 1, 1, 2], vec![2, 1, 2, 1], vec![2, 2, 1, 1]]),
        (vec![3, 3, 0, 3], vec![vec![0, 3, 3, 3], vec![3, 0, 3, 3], vec![3, 3, 0, 3], vec![3, 3, 3, 0]]),
        (vec![10, -10, 2], vec![vec![-10, 10, 2], vec![-10, 2, 10], vec![10, -10, 2], vec![10, 2, -10], vec![2, -10, 10], vec![2, 10, -10]]),
    ];
    let mut ok = 0;
    for (nums, expected) in &cases {
        let want = canon(expected.clone());
        if canon(permute_unique(nums.clone())) == want
            && canon(permute_unique_count(nums)) == want
            && canon(permute_unique_brute(nums)) == want {
            ok += 1;
        } else {
            println!("sai ở {:?}", nums);
        }
    }
    // Ca 8: mảng 8 số có lặp: 8!/(3!·3!·2!) = 560 hoán vị, ba cách khớp nhau và không có hoán vị nào lặp.
    let big = vec![-1, 2, -1, 2, 1, -1, 2, 1];
    let r2 = canon(permute_unique(big.clone()));
    let distinct: HashSet<&Vec<i32>> = r2.iter().collect();
    if r2.len() == 560 && distinct.len() == 560
        && r2 == canon(permute_unique_count(&big)) && r2 == canon(permute_unique_brute(&big)) {
        ok += 1;
    } else {
        println!("sai ở ca 8: {} hoán vị", r2.len());
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
