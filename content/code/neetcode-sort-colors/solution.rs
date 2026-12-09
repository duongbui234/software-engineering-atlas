// LeetCode 75: Sort Colors. Chạy: rustc --edition 2021 -O solution.rs -o colors && ./colors

// BEGIN SOLUTION
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
fn sort_colors_counting(nums: &mut Vec<i32>) {
    let mut count = [0usize; 3];
    for &x in nums.iter() {
        count[x as usize] += 1;
    }
    let mut k = 0;
    for color in 0..3 {
        for _ in 0..count[color] {
            nums[k] = color as i32;
            k += 1;
        }
    }
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi) chưa xét, nums[hi..n) toàn 2.
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: lùi hi rồi đổi ra cuối,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
// `hi` là biên mở (usize không âm được): với mảng 1 phần tử, hi = len - 1 rồi hi -= 1 sẽ tràn.
fn sort_colors(nums: &mut Vec<i32>) {
    let (mut lo, mut i, mut hi) = (0usize, 0usize, nums.len());
    while i < hi {
        match nums[i] {
            0 => {
                nums.swap(lo, i);
                lo += 1;
                i += 1;
            }
            2 => {
                hi -= 1;
                nums.swap(i, hi);
            }
            _ => i += 1,
        }
    }
}
// END SOLUTION

// bản sai để minh họa bẫy: tiến i cả sau khi đổi với hi
fn sort_colors_buggy(nums: &mut Vec<i32>) {
    let (mut lo, mut i, mut hi) = (0usize, 0usize, nums.len());
    while i < hi {
        if nums[i] == 0 {
            nums.swap(lo, i);
            lo += 1;
        } else if nums[i] == 2 {
            hi -= 1;
            nums.swap(i, hi);
        }
        i += 1;
    }
}

fn check(c: &Vec<i32>) -> bool {
    let mut want = c.clone();
    want.sort();
    let methods: [fn(&mut Vec<i32>); 2] = [sort_colors_counting, sort_colors];
    methods.iter().all(|f| {
        let mut a = c.clone();
        f(&mut a);
        a == want
    })
}

fn main() {
    let cases: Vec<Vec<i32>> = vec![
        vec![2, 0, 2, 1, 1, 0],
        vec![2, 0, 1],
        vec![0],
        vec![1],
        vec![2, 2, 2],
        vec![0, 0, 1, 1, 2, 2],
        vec![2, 1, 0],
        vec![1, 2, 0],
    ];
    let mut ok = 0;
    for c in &cases {
        if check(c) {
            ok += 1;
        } else {
            println!("sai ở {:?}", c);
        }
    }
    // Ca 9: 300 mảng ngẫu nhiên dài 1..300 (bộ sinh Park-Miller cố định).
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    let mut agree = true;
    for _ in 0..300 {
        let n = 1 + rand(300);
        let a: Vec<i32> = (0..n).map(|_| rand(3) as i32).collect();
        if !check(&a) {
            agree = false;
            println!("lệch ở {:?}", a);
        }
    }
    if agree {
        ok += 1;
    }
    // Ca 10: bản sai cho [1, 0, 2] với [1, 2, 0], đúng như phân tích ở trang bài.
    let mut trap = vec![1, 2, 0];
    sort_colors_buggy(&mut trap);
    println!("bản tiến i sau khi đổi với hi: [1, 2, 0] thành {:?}", trap);
    if trap == vec![1, 0, 2] {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 2);
}
