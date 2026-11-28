// Minimum Interval to Include Each Query (LeetCode 1851): khoảng [left, right] đóng, trả lời offline theo truy vấn tăng dần
// Với mỗi truy vấn q, trả về kích thước (right - left + 1) của khoảng nhỏ nhất chứa q, hoặc -1 nếu không khoảng nào chứa q
// Chạy: rustc --edition 2021 -O interval.rs -o interval && ./interval
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::time::Instant;

// Vét cạn: với mỗi truy vấn, quét hết khoảng, giữ kích thước nhỏ nhất trong số khoảng chứa truy vấn đó
fn brute_min_interval(intervals: &[(i64, i64)], queries: &[i64]) -> Vec<i64> {
    queries
        .iter()
        .map(|&q| {
            let mut best: i64 = -1;
            for &(l, r) in intervals {
                if l <= q && q <= r {
                    // đóng cả hai đầu: chạm biên vẫn tính là chứa
                    let size = r - l + 1;
                    if best == -1 || size < best {
                        best = size;
                    }
                }
            }
            best
        })
        .collect()
}

// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q).
// BinaryHeap là max-heap, nên bọc Reverse((kích thước, điểm phải)): tuple so lexicographic — giống Python —
// nên kết quả của biến thể sai không phụ thuộc cách mỗi ngôn ngữ phá hòa.
fn min_interval(intervals: &[(i64, i64)], queries: &[i64]) -> Vec<i64> {
    let n = queries.len();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by_key(|&i| queries[i]);
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|&(l, _)| l);
    let mut answer = vec![-1i64; n];
    let mut heap: BinaryHeap<Reverse<(i64, i64)>> = BinaryHeap::new(); // mỗi phần tử (kích thước, điểm phải) của một khoảng đang mở
    let mut i = 0;
    for idx in order {
        let q = queries[idx];
        while i < sorted.len() && sorted[i].0 <= q {
            let (l, r) = sorted[i];
            heap.push(Reverse((r - l + 1, r))); // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            i += 1;
        }
        while let Some(&Reverse((_, r))) = heap.peek() {
            if r < q {
                heap.pop(); // hết hạn: điểm phải đã lùi lại sau truy vấn
            } else {
                break;
            }
        }
        if let Some(&Reverse((size, _))) = heap.peek() {
            answer[idx] = size;
        }
    }
    answer
}

// Biến thể sai: heap theo điểm phải (end) thay vì kích thước — đỉnh là khoảng hết hạn sớm nhất, không phải khoảng nhỏ nhất
fn min_interval_wrong_key(intervals: &[(i64, i64)], queries: &[i64]) -> Vec<i64> {
    let n = queries.len();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by_key(|&i| queries[i]);
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|&(l, _)| l);
    let mut answer = vec![-1i64; n];
    let mut heap: BinaryHeap<Reverse<(i64, i64)>> = BinaryHeap::new(); // giờ phần tử là (điểm phải, kích thước) -> so sai theo điểm phải
    let mut i = 0;
    for idx in order {
        let q = queries[idx];
        while i < sorted.len() && sorted[i].0 <= q {
            let (l, r) = sorted[i];
            heap.push(Reverse((r, r - l + 1))); // sai: khóa so sánh là điểm phải, không phải kích thước
            i += 1;
        }
        while let Some(&Reverse((r, _))) = heap.peek() {
            if r < q {
                heap.pop();
            } else {
                break;
            }
        }
        if let Some(&Reverse((_, size))) = heap.peek() {
            answer[idx] = size;
        }
    }
    answer
}

fn main() {
    let cases: Vec<(Vec<(i64, i64)>, Vec<i64>, Vec<i64>)> = vec![
        (vec![(1, 4), (2, 4), (3, 6), (4, 4)], vec![2, 3, 4, 5], vec![3, 3, 1, 4]),
        (vec![(2, 3), (2, 5), (1, 8), (20, 25)], vec![2, 19, 5, 22], vec![2, -1, 4, 6]),
        (vec![(5, 5)], vec![5], vec![1]),
        (vec![(1, 2), (8, 10)], vec![5], vec![-1]),
        (vec![(1, 10), (1, 10), (1, 5)], vec![3], vec![5]),
        (vec![(1, 10)], vec![9, 1, 10, 11], vec![10, 10, 10, -1]),
        (vec![(1, 4), (4, 8)], vec![4], vec![4]),
        (vec![(1, 5), (2, 3)], vec![2, 2, 2], vec![2, 2, 2]),
    ];
    let mut ok = 0;
    for (intervals, queries, want) in &cases {
        let got = min_interval(intervals, queries);
        if &got == want {
            ok += 1;
        } else {
            println!("sai ở {:?} {:?} {:?}", intervals, queries, got);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());

    // Đối chiếu: nhiều bộ (khoảng, truy vấn) nhỏ sinh ngẫu nhiên bằng một LCG (Park-Miller) để mọi ngôn ngữ ra cùng dữ liệu
    let mut seed: i64 = 12345;
    let mut rnd = || {
        seed = (seed * 48271) % 2147483647;
        seed
    };
    let rnd_range = |rng: &mut dyn FnMut() -> i64, n: i64| rng() % n;

    let trials = 2000;
    let mut good = 0;
    let mut wrong_key_bad = 0;
    for _ in 0..trials {
        let num_intervals = 1 + rnd_range(&mut rnd, 30);
        let num_queries = 1 + rnd_range(&mut rnd, 30);
        let mut intervals = Vec::new();
        for _ in 0..num_intervals {
            let l = 1 + rnd_range(&mut rnd, 50);
            let sz = 1 + rnd_range(&mut rnd, 20);
            intervals.push((l, l + sz - 1));
        }
        let mut queries = Vec::new();
        for _ in 0..num_queries {
            queries.push(1 + rnd_range(&mut rnd, 70));
        }
        let brute = brute_min_interval(&intervals, &queries);
        let got = min_interval(&intervals, &queries);
        if got == brute {
            good += 1;
        }
        let wrong_got = min_interval_wrong_key(&intervals, &queries);
        if wrong_got != brute {
            wrong_key_bad += 1;
        }
    }
    println!("{}/{} ca đúng (đối chiếu vét cạn)", good, trials);
    println!("Heap theo điểm phải thay vì kích thước: sai {}/{} ca", wrong_key_bad, trials);

    // Đo: n = 100 000 khoảng, q = 100 000 truy vấn (đúng cỡ giới hạn đề), sinh có công thức để các ngôn ngữ ra cùng một ca
    let n: i64 = 100000;
    let qn: i64 = 100000;
    let big_intervals: Vec<(i64, i64)> = (0..n)
        .map(|i| {
            let l = 1 + (i * 9973) % 9000000;
            let sz = 1 + (i * 7919) % 1000;
            (l, l + sz - 1)
        })
        .collect();
    let big_queries: Vec<i64> = (0..qn).map(|j| 1 + (j * 15485) % 9500000).collect();
    let t0 = Instant::now();
    let big_answer = min_interval(&big_intervals, &big_queries);
    let ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mut unmatched = 0;
    let mut sum_valid: i64 = 0;
    for &a in &big_answer {
        if a == -1 {
            unmatched += 1;
        } else {
            sum_valid += a;
        }
    }
    println!(
        "n = {}, q = {}: heap {:.2} ms (trên máy mình), {} truy vấn không khớp khoảng nào, tổng kích thước hợp lệ {}",
        n, qn, ms, unmatched, sum_valid
    );
}
