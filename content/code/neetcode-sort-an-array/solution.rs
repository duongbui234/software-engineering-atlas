// LeetCode 912: Sort an Array. Chạy: rustc --edition 2021 -O solution.rs -o sort && ./sort
// BEGIN SOLUTION
use std::time::{SystemTime, UNIX_EPOCH};

// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
fn merge_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sort(nums: &mut [i32], buf: &mut [i32]) {
        let n = nums.len();
        if n < 2 {
            return;
        }
        let mid = n / 2;
        sort(&mut nums[..mid], &mut buf[..mid]);
        sort(&mut nums[mid..], &mut buf[mid..]);
        let (mut i, mut j, mut k) = (0, mid, 0);
        while i < mid && j < n {
            if nums[i] <= nums[j] { // <= giữ ổn định
                buf[k] = nums[i];
                i += 1;
            } else {
                buf[k] = nums[j];
                j += 1;
            }
            k += 1;
        }
        buf[k..k + mid - i].copy_from_slice(&nums[i..mid]);
        k += mid - i;
        buf[k..k + n - j].copy_from_slice(&nums[j..n]);
        nums.copy_from_slice(&buf[..n]);
    }
    let mut buf = vec![0; nums.len()];
    sort(&mut nums, &mut buf);
    nums
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
fn heap_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sift_down(nums: &mut [i32], mut i: usize, size: usize) {
        loop {
            let (l, r) = (2 * i + 1, 2 * i + 2);
            let mut big = i;
            if l < size && nums[l] > nums[big] {
                big = l;
            }
            if r < size && nums[r] > nums[big] {
                big = r;
            }
            if big == i {
                return;
            }
            nums.swap(i, big);
            i = big;
        }
    }
    let n = nums.len();
    for i in (0..n / 2).rev() { // heapify O(n)
        sift_down(&mut nums, i, n);
    }
    for end in (1..n).rev() {
        nums.swap(0, end);
        sift_down(&mut nums, 0, end);
    }
    nums
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
// Thư viện chuẩn của Rust không có bộ sinh số ngẫu nhiên, nên dùng xorshift tự viết.
fn quick_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sort(nums: &mut [i32], rng: &mut u64) {
        let mut s = nums; // khúc đang sắp, co lại sau mỗi vòng
        while s.len() > 1 {
            *rng ^= *rng << 13;
            *rng ^= *rng >> 7;
            *rng ^= *rng << 17;
            let pivot = s[(*rng % s.len() as u64) as usize];
            let (mut lt, mut i, mut gt) = (0usize, 0usize, s.len()); // gt là biên mở: (gt-1) là ô chưa xét cuối
            while i < gt {
                if s[i] < pivot {
                    s.swap(i, lt);
                    lt += 1;
                    i += 1;
                } else if s[i] > pivot {
                    gt -= 1;
                    s.swap(i, gt); // i đứng yên: ô vừa đổi về chưa xét
                } else {
                    i += 1;
                }
            }
            // [0, lt) < chốt, [lt, gt) = chốt, [gt, len) > chốt
            let (left, rest) = s.split_at_mut(lt);
            let right = &mut rest[gt - lt..];
            if left.len() < right.len() {
                sort(left, rng);
                s = right;
            } else {
                sort(right, rng);
                s = left;
            }
        }
    }
    let mut rng = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos() as u64 | 1;
    sort(&mut nums, &mut rng);
    nums
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
fn counting_sort(mut nums: Vec<i32>) -> Vec<i32> {
    const OFFSET: i32 = 50000;
    let mut count = vec![0usize; (2 * OFFSET + 1) as usize];
    for &x in &nums {
        count[(x + OFFSET) as usize] += 1;
    }
    let mut k = 0;
    for (v, &c) in count.iter().enumerate() {
        for _ in 0..c {
            nums[k] = v as i32 - OFFSET;
            k += 1;
        }
    }
    nums
}
// END SOLUTION

fn main() {
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i64 {
        seed = seed * 48271 % 2147483647;
        seed % m
    };
    let methods: [fn(Vec<i32>) -> Vec<i32>; 4] = [merge_sort, heap_sort, quick_sort, counting_sort];
    let all_match = |a: &Vec<i32>| -> bool {
        let mut want = a.clone();
        want.sort();
        methods.iter().all(|f| f(a.clone()) == want)
    };
    let cases: Vec<Vec<i32>> = vec![
        vec![5, 2, 3, 1],
        vec![5, 1, 1, 2, 0, 0],
        vec![7],
        vec![3, 3, 3, 3, 3],
        vec![1, 2, 3, 4, 5, 6],
        vec![6, 5, 4, 3, 2, 1],
        vec![50000, -50000, 0, -1, 1, 50000, -50000],
        vec![2, 1],
    ];
    let mut ok = 0;
    for c in &cases {
        if all_match(c) {
            ok += 1;
        } else {
            println!("sai ở {:?}", c);
        }
    }
    // Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), cả bốn cách khớp với sort().
    let mut agree = true;
    for _ in 0..300 {
        let n = 1 + rand(60);
        let range = 1 + rand(100001);
        let a: Vec<i32> = (0..n).map(|_| (rand(range) - range / 2) as i32).collect();
        if !all_match(&a) {
            agree = false;
            println!("lệch ở {:?}", a);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
