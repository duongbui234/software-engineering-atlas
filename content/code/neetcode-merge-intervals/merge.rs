// Merge Intervals (LeetCode 56): vét cạn gộp từng cặp, sắp theo đầu trái rồi quét, đếm theo đầu trái
// Chạy: rustc --edition 2021 -O merge.rs -o merge && ./merge
use std::time::Instant;

// Khoảng đóng [a, b] và [c, d] chồng nhau khi a <= d và c <= b (chạm nhau ở một đầu cũng tính)
fn overlap(x: &[i32], y: &[i32]) -> bool {
    x[0] <= y[1] && y[0] <= x[1]
}

// Vét cạn: còn cặp nào chồng nhau thì gộp cặp đó rồi quét lại từ đầu, O(n³) trường hợp xấu
fn merge_brute(intervals: &[Vec<i32>], steps: &mut u64) -> Vec<Vec<i32>> {
    let mut list: Vec<Vec<i32>> = intervals.to_vec();
    let mut changed = true;
    while changed {
        changed = false;
        'outer: for i in 0..list.len() {
            for j in i + 1..list.len() {
                *steps += 1;
                if overlap(&list[i], &list[j]) {
                    list[i] = vec![list[i][0].min(list[j][0]), list[i][1].max(list[j][1])];
                    list.remove(j);
                    changed = true;
                    break 'outer;
                }
            }
        }
    }
    list.sort();
    list
}

// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    intervals.sort_unstable_by_key(|iv| iv[0]);
    let mut out: Vec<Vec<i32>> = Vec::with_capacity(intervals.len());
    for iv in intervals {
        if let Some(last) = out.last_mut() {
            if iv[0] <= last[1] {
                last[1] = last[1].max(iv[1]); // khoảng sau có thể nằm gọn trong khoảng trước
                continue;
            }
        }
        out.push(iv); // có khe hở: khoảng đang gộp đã xong
    }
    out
}

// Đếm theo đầu trái: far[v] = đầu phải xa nhất của các khoảng bắt đầu ở v, O(n + V)
fn merge_bucket(intervals: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let max_v = intervals.iter().map(|iv| iv[1]).max().unwrap() as usize;
    let mut far = vec![-1i32; max_v + 1];
    for iv in intervals {
        let s = iv[0] as usize;
        far[s] = far[s].max(iv[1]);
    }
    let mut out: Vec<Vec<i32>> = Vec::new();
    for v in 0..=max_v {
        if far[v] < 0 {
            continue;
        }
        match out.last_mut() {
            Some(last) if v as i32 <= last[1] => last[1] = last[1].max(far[v]),
            _ => out.push(vec![v as i32, far[v]]),
        }
    }
    out
}

// Bản sai 1: không sắp xếp, vẫn chỉ so với khoảng cuối
fn merge_no_sort(intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = Vec::new();
    for iv in intervals {
        match out.last_mut() {
            Some(last) if iv[0] <= last[1] && last[0] <= iv[1] => {
                last[0] = last[0].min(iv[0]);
                last[1] = last[1].max(iv[1]);
            }
            _ => out.push(iv),
        }
    }
    out.sort();
    out
}

// Bản sai 2: bỏ max, gán thẳng end của khoảng sau
fn merge_no_max(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    intervals.sort_by_key(|iv| iv[0]);
    let mut out: Vec<Vec<i32>> = Vec::new();
    for iv in intervals {
        match out.last_mut() {
            Some(last) if iv[0] <= last[1] => last[1] = iv[1],
            _ => out.push(iv),
        }
    }
    out
}

// Bản sai 3: so bằng <, hai khoảng chỉ chạm nhau ở một đầu không được gộp
fn merge_strict(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    intervals.sort_by_key(|iv| iv[0]);
    let mut out: Vec<Vec<i32>> = Vec::new();
    for iv in intervals {
        match out.last_mut() {
            Some(last) if iv[0] < last[1] => last[1] = last[1].max(iv[1]),
            _ => out.push(iv),
        }
    }
    out
}

fn to_vecs(a: &[[i32; 2]]) -> Vec<Vec<i32>> {
    a.iter().map(|p| p.to_vec()).collect()
}

fn walk(list: &mut Vec<Vec<i32>>, pool: &[Vec<i32>], total: &mut u32, good: &mut u32, wrong: &mut [u32; 3]) {
    if !list.is_empty() {
        *total += 1;
        let mut d = 0;
        let b = merge_brute(list, &mut d);
        if b == merge(list.clone()) && b == merge_bucket(list) {
            *good += 1;
        }
        let fs: [fn(Vec<Vec<i32>>) -> Vec<Vec<i32>>; 3] = [merge_no_sort, merge_no_max, merge_strict];
        for (k, f) in fs.iter().enumerate() {
            if f(list.clone()) != b {
                wrong[k] += 1;
            }
        }
    }
    if list.len() == 4 {
        return;
    }
    for iv in pool {
        list.push(iv.clone());
        walk(list, pool, total, good, wrong);
        list.pop();
    }
}

fn main() {
    let cases: Vec<(Vec<Vec<i32>>, Vec<Vec<i32>>)> = vec![
        (to_vecs(&[[5, 5]]), to_vecs(&[[5, 5]])),
        (to_vecs(&[[1, 2], [3, 4]]), to_vecs(&[[1, 2], [3, 4]])),
        (to_vecs(&[[2, 5], [5, 9]]), to_vecs(&[[2, 9]])),
        (to_vecs(&[[1, 10], [2, 3], [4, 5]]), to_vecs(&[[1, 10]])),
        (to_vecs(&[[6, 8], [1, 3], [2, 4]]), to_vecs(&[[1, 4], [6, 8]])),
        (to_vecs(&[[3, 3], [3, 3]]), to_vecs(&[[3, 3]])),
        (to_vecs(&[[0, 0], [1, 1]]), to_vecs(&[[0, 0], [1, 1]])),
        (to_vecs(&[[1, 3], [7, 9], [2, 8]]), to_vecs(&[[1, 9]])),
        (to_vecs(&[[0, 10000], [5000, 5000]]), to_vecs(&[[0, 10000]])),
        (to_vecs(&[[4, 6], [1, 2], [9, 12], [5, 7], [11, 11]]), to_vecs(&[[1, 2], [4, 7], [9, 12]])),
    ];
    let mut ok = 0;
    let mut d = 0;
    for (input, want) in &cases {
        let b = merge_brute(input, &mut d);
        let m = merge(input.clone());
        let k = merge_bucket(input);
        if &b == want && &m == want && &k == want {
            ok += 1;
        } else {
            println!("sai ở {:?}", input);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());

    // Đối chiếu: mọi danh sách 1–4 khoảng [s, e] với 0 <= s <= e <= 3
    let mut pool = Vec::new();
    for s in 0..=3 {
        for e in s..=3 {
            pool.push(vec![s, e]);
        }
    }
    let (mut total, mut good, mut wrong) = (0u32, 0u32, [0u32; 3]);
    walk(&mut Vec::new(), &pool, &mut total, &mut good, &mut wrong);
    println!("{}/{} ca đúng (đối chiếu vét cạn)", good, total);
    println!("Không sắp xếp: sai {}/{} ca", wrong[0], total);
    println!("Bỏ max (gán end của khoảng sau): sai {}/{} ca", wrong[1], total);
    println!("So bằng < (khoảng chạm nhau không gộp): sai {}/{} ca", wrong[2], total);

    // Đo: n = 5000 khoảng rời [2k, 2k + 1], xáo theo k = i * 2003 mod 5000
    let n = 5000;
    let big: Vec<Vec<i32>> = (0..n).map(|i| {
        let k = (i * 2003) % n;
        vec![2 * k, 2 * k + 1]
    }).collect();
    let mut steps = 0u64;
    let t0 = Instant::now();
    let b = merge_brute(&big, &mut steps);
    let brute_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let t0 = Instant::now();
    let m = merge(big.clone());
    let sort_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let t0 = Instant::now();
    let k = merge_bucket(&big);
    let bucket_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let matched = if b == m && b == k { "khớp" } else { "lệch" };
    println!(
        "n = {}, {} khoảng ({}): vét cạn {} lần so cặp ({:.1} ms), sắp + quét {:.2} ms, đếm theo đầu trái {:.2} ms",
        n, m.len(), matched, steps, brute_ms, sort_ms, bucket_ms
    );
}
