// LeetCode 189: Rotate Array.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/rotate_array && /tmp/rotate_array

// BEGIN SOLUTION
// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
fn rotate_step(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    for _ in 0..k {
        let last = nums[n - 1];
        for i in (1..n).rev() {
            nums[i] = nums[i - 1];
        }
        nums[0] = last;
    }
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
// O(n) thời gian, O(n) bộ nhớ phụ.
fn rotate_copy(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    let mut out = vec![0; n];
    for (i, &v) in nums.iter().enumerate() {
        out[(i + k) % n] = v;
    }
    nums.copy_from_slice(&out);
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ. reverse() của slice đảo tại chỗ.
fn rotate(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n; // k có thể lớn hơn n; xoay n bước là về chỗ cũ
    nums.reverse();
    nums[..k].reverse();
    nums[k..].reverse();
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
fn rotate_cycles(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    let mut moved = 0;
    let mut start = 0;
    while moved < n {
        let mut cur = start;
        let mut carry = nums[start];
        loop {
            let next = (cur + k) % n;
            std::mem::swap(&mut nums[next], &mut carry);
            cur = next;
            moved += 1;
            if cur == start {
                break;
            }
        }
        start += 1;
    }
}
// END SOLUTION

type RotateFn = fn(&mut Vec<i32>, i32);

fn run(f: RotateFn, nums: &[i32], k: i32) -> Vec<i32> {
    let mut a = nums.to_vec();
    f(&mut a, k);
    a
}

fn main() {
    let cases: Vec<(Vec<i32>, i32, Vec<i32>)> = vec![
        (vec![1, 2, 3, 4, 5, 6, 7], 3, vec![5, 6, 7, 1, 2, 3, 4]),
        (vec![-1, -100, 3, 99], 2, vec![3, 99, -1, -100]),
        (vec![1], 0, vec![1]),
        (vec![1], 5, vec![1]),
        (vec![1, 2], 3, vec![2, 1]),
        (vec![1, 2, 3, 4, 5, 6], 6, vec![1, 2, 3, 4, 5, 6]),
        (vec![1, 2, 3, 4, 5, 6], 2, vec![5, 6, 1, 2, 3, 4]),
        (vec![1, 2, 3, 4, 5, 6], 4, vec![3, 4, 5, 6, 1, 2]),
        (vec![1, 2, 3, 4, 5, 6, 7, 8, 9], 100000, vec![9, 1, 2, 3, 4, 5, 6, 7, 8]),
    ];
    let fns: [RotateFn; 4] = [rotate_step, rotate_copy, rotate, rotate_cycles];
    let mut ok = 0;
    for (nums, k, expected) in &cases {
        if fns.iter().all(|&f| run(f, nums, *k) == *expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}, k={}", nums, k);
        }
    }
    // Ca 10: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    let mut agree = true;
    for _ in 0..500 {
        let n = 1 + rand(15);
        let nums: Vec<i32> = (0..n).map(|_| rand(100) as i32).collect();
        let k = rand(40) as i32;
        let first = run(fns[0], &nums, k);
        if fns[1..].iter().any(|&f| run(f, &nums, k) != first) {
            agree = false;
            println!("lệch ở {:?}, k={}", nums, k);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
