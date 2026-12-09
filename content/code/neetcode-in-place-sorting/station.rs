// Ga ARR-08: sắp xếp và đổi chỗ tại chỗ. Bốn bài, mỗi bài chỉ dùng O(1) bộ nhớ phụ ngoài mảng đầu vào.

// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
fn sort_colors(a: &mut [i32]) {
    let (mut lo, mut mid, mut hi) = (0usize, 0usize, a.len());
    // hi ở đây là biên mở: (hi − 1) là ô chưa xét cuối cùng, để usize không âm khi mảng rỗng
    while mid < hi {
        match a[mid] {
            0 => {
                a.swap(lo, mid);
                lo += 1;
                mid += 1;
            }
            1 => mid += 1,
            _ => {
                hi -= 1;
                a.swap(mid, hi); // không tăng mid: số vừa đổi về chưa được xét
            }
        }
    }
}

fn sift_down(a: &mut [i32], mut i: usize, size: usize) {
    loop {
        let (l, r) = (2 * i + 1, 2 * i + 2);
        let mut big = i;
        if l < size && a[l] > a[big] {
            big = l;
        }
        if r < size && a[r] > a[big] {
            big = r;
        }
        if big == i {
            return;
        }
        a.swap(i, big);
        i = big;
    }
}

// 912. Sort an Array: heap sort.
fn sort_array(mut a: Vec<i32>) -> Vec<i32> {
    let n = a.len();
    for i in (0..n / 2).rev() {
        sift_down(&mut a, i, n);
    }
    for end in (1..n).rev() {
        a.swap(0, end);
        sift_down(&mut a, 0, end);
    }
    a
}

// 41. First Missing Positive: giá trị v trong [1, n] thuộc về ô v − 1.
fn first_missing_positive(mut a: Vec<i32>) -> i32 {
    let n = a.len();
    for i in 0..n {
        while a[i] >= 1 && (a[i] as usize) <= n && a[a[i] as usize - 1] != a[i] {
            let j = a[i] as usize - 1;
            a.swap(i, j);
        }
    }
    for i in 0..n {
        if a[i] != i as i32 + 1 {
            return i as i32 + 1;
        }
    }
    n as i32 + 1
}

// 189. Rotate Array: ba lần đảo.
fn rotate(a: &mut [i32], k: usize) {
    let n = a.len();
    let k = k % n;
    a.reverse();
    a[..k].reverse();
    a[k..].reverse();
}

fn main() {
    let mut ok = 0;
    let mut total = 0;
    let mut check = |good: bool| {
        total += 1;
        if good {
            ok += 1;
        }
    };
    let colors = |mut a: Vec<i32>| {
        sort_colors(&mut a);
        a
    };
    let rot = |mut a: Vec<i32>, k: usize| {
        rotate(&mut a, k);
        a
    };
    check(colors(vec![2, 0, 2, 1, 1, 0]) == vec![0, 0, 1, 1, 2, 2]);
    check(colors(vec![2, 0, 1]) == vec![0, 1, 2]);
    check(colors(vec![0]) == vec![0]);
    check(colors(vec![1, 1, 1]) == vec![1, 1, 1]);
    check(colors(vec![2, 2, 0, 0]) == vec![0, 0, 2, 2]);
    check(sort_array(vec![5, 2, 3, 1]) == vec![1, 2, 3, 5]);
    check(sort_array(vec![5, 1, 1, 2, 0, 0]) == vec![0, 0, 1, 1, 2, 5]);
    check(sort_array(vec![-3, 7, -3, 0]) == vec![-3, -3, 0, 7]);
    check(sort_array(vec![1]) == vec![1]);
    check(first_missing_positive(vec![1, 2, 0]) == 3);
    check(first_missing_positive(vec![3, 4, -1, 1]) == 2);
    check(first_missing_positive(vec![7, 8, 9, 11, 12]) == 1);
    check(first_missing_positive(vec![1, 1]) == 2);
    check(first_missing_positive(vec![2, 1]) == 3);
    check(rot(vec![1, 2, 3, 4, 5, 6, 7], 3) == vec![5, 6, 7, 1, 2, 3, 4]);
    check(rot(vec![-1, -100, 3, 99], 2) == vec![3, 99, -1, -100]);
    check(rot(vec![1, 2], 5) == vec![2, 1]);
    check(rot(vec![1], 0) == vec![1]);
    println!("{}/{} ca đúng", ok, total);
}
