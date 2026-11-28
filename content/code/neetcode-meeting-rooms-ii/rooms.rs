// Meeting Rooms II (LeetCode 253): vét cạn, min-heap giờ kết thúc, hai mảng đã sắp (quét), danh sách sự kiện +1/−1
// Cuộc họp là khoảng nửa mở [start, end): họp xong lúc 10 thì cuộc bắt đầu lúc 10 dùng lại được phòng đó
// Chạy: rustc --edition 2021 -O rooms.rs -o rooms && ./rooms
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::time::Instant;

// Vét cạn: lúc đông nhất luôn rơi vào giờ bắt đầu của một cuộc họp, nên đếm số cuộc đang diễn ra ở từng giờ bắt đầu
fn rooms_brute(meetings: &[[i32; 2]], steps: &mut u64) -> i32 {
    let mut best = 0;
    for m in meetings {
        let t = m[0];
        let mut live = 0;
        for o in meetings {
            if o[0] <= t && t < o[1] {
                live += 1; // nửa mở: cuộc kết thúc đúng lúc t không còn chiếm phòng
            }
            *steps += 1;
        }
        best = best.max(live);
    }
    best
}

// Heap: sắp theo giờ bắt đầu, heap giữ giờ kết thúc của các phòng đang dùng; phòng rảnh sớm nhất nằm ở đỉnh
fn rooms_heap(meetings: &[[i32; 2]]) -> i32 {
    let mut sorted = meetings.to_vec();
    sorted.sort_unstable_by_key(|m| m[0]);
    let mut ends = BinaryHeap::new(); // BinaryHeap là max-heap: bọc Reverse để lấy giờ nhỏ nhất
    for m in &sorted {
        if let Some(&Reverse(e)) = ends.peek() {
            if e <= m[0] {
                ends.pop(); // phòng đó đã trống: dùng lại
            }
        }
        ends.push(Reverse(m[1]));
    }
    ends.len() as i32 // mỗi cuộc pop tối đa một lần nên heap không bao giờ co lại: cỡ cuối là cỡ lớn nhất
}

// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
fn min_meeting_rooms(meetings: &[[i32; 2]]) -> i32 {
    let mut starts: Vec<i32> = meetings.iter().map(|m| m[0]).collect();
    let mut ends: Vec<i32> = meetings.iter().map(|m| m[1]).collect();
    starts.sort_unstable();
    ends.sort_unstable();
    let mut rooms = 0;
    let mut j = 0; // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    for &s in &starts {
        if s >= ends[j] {
            j += 1; // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        } else {
            rooms += 1; // mọi phòng đều bận: mở thêm một phòng
        }
    }
    rooms
}

// Sự kiện: +1 ở giờ bắt đầu, −1 ở giờ kết thúc; cùng giờ thì kết thúc trước
fn rooms_events(meetings: &[[i32; 2]], end_first: bool) -> i32 {
    let mut ev: Vec<(i32, i32)> = Vec::new();
    for m in meetings {
        ev.push((m[0], 1));
        ev.push((m[1], -1));
    }
    if end_first {
        ev.sort_unstable(); // tuple so từng phần tử: (t, -1) đứng trước (t, 1)
    } else {
        ev.sort_unstable_by_key(|&(t, d)| (t, -d));
    }
    let (mut live, mut best) = (0, 0);
    for &(_, d) in &ev {
        live += d;
        best = best.max(live);
    }
    best
}

fn walk(ms: &mut Vec<[i32; 2]>, spans: &[[i32; 2]], cnt: &mut [u32; 3]) {
    if !ms.is_empty() {
        cnt[0] += 1;
        let b = rooms_brute(ms, &mut 0);
        if b == rooms_heap(ms) && b == min_meeting_rooms(ms) && b == rooms_events(ms, true) {
            cnt[1] += 1;
        }
        if b != rooms_events(ms, false) {
            cnt[2] += 1;
        }
    }
    if ms.len() == 4 {
        return;
    }
    for &sp in spans {
        ms.push(sp);
        walk(ms, spans, cnt);
        ms.pop();
    }
}

fn main() {
    let cases: Vec<(Vec<[i32; 2]>, i32)> = vec![
        (vec![[3, 8]], 1),
        (vec![[1, 4], [4, 6]], 1),
        (vec![[1, 5], [2, 6], [3, 7]], 3),
        (vec![[1, 3], [5, 8], [10, 12]], 1),
        (vec![[9, 12], [1, 4], [2, 10], [5, 7]], 2),
        (vec![[0, 10], [1, 2], [3, 4], [5, 6], [7, 8]], 2),
        (vec![[2, 5], [2, 5], [2, 5]], 3),
        (vec![[1, 10], [2, 3], [3, 4], [4, 5], [9, 12], [10, 11]], 2),
    ];
    let mut ok = 0;
    for (ms, want) in &cases {
        let got = [rooms_brute(ms, &mut 0), rooms_heap(ms), min_meeting_rooms(ms), rooms_events(ms, true)];
        if got.iter().all(|x| x == want) {
            ok += 1;
        } else {
            println!("sai ở {:?} {:?}", ms, got);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());

    // Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
    let mut spans = Vec::new();
    for s in 0..=4 {
        for e in s + 1..=4 {
            spans.push([s, e]);
        }
    }
    let mut cnt = [0u32; 3];
    walk(&mut Vec::new(), &spans, &mut cnt);
    println!("{}/{} ca đúng (đối chiếu vét cạn)", cnt[1], cnt[0]);
    println!("Cùng giờ mà xếp bắt đầu trước kết thúc: sai {}/{} ca", cnt[2], cnt[0]);

    // Đo: n = 5000 cuộc họp, start = (i·7919) mod 100000, dài 1 + (i·104729) mod 2000
    let n = 5000;
    let big: Vec<[i32; 2]> = (0..n)
        .map(|i: i64| {
            let s = (i * 7919 % 100000) as i32;
            [s, s + 1 + (i * 104729 % 2000) as i32]
        })
        .collect();
    let mut bs = 0u64;
    let t0 = Instant::now();
    let rb = rooms_brute(&big, &mut bs);
    let brute_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let t0 = Instant::now();
    let rh = rooms_heap(&big);
    let heap_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let t0 = Instant::now();
    let rs = min_meeting_rooms(&big);
    let sweep_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let m = if rb == rh && rh == rs { "khớp" } else { "lệch" };
    println!("n = {}, {} phòng ({}): vét cạn {} phép so ({:.1} ms), heap {:.2} ms, quét {:.2} ms", n, rs, m, bs, brute_ms, heap_ms, sweep_ms);
}
