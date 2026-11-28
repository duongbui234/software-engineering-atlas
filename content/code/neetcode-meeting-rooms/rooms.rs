// Meeting Rooms (LeetCode 252): vét cạn so mọi cặp, và cách chính sắp theo điểm đầu rồi so mỗi khoảng với khoảng liền trước
// Cuộc họp là khoảng nửa mở [start, end): chạm nhau ở một điểm không tính là chồng
// Bài là premium nên mình không xem được chữ ký Rust của LeetCode cho đúng bài này; chữ ký dưới đây tự chọn, theo kiểu mảng cặp dùng chung cả file
// Chạy: rustc --edition 2021 -O rooms.rs -o /tmp/rooms && /tmp/rooms

// Vét cạn: so mọi cặp khoảng, chồng khi a.start < b.end và b.start < a.end (nửa mở)
fn can_attend_brute(meetings: &[[i32; 2]]) -> bool {
    for i in 0..meetings.len() {
        for j in (i + 1)..meetings.len() {
            let [a_s, a_e] = meetings[i];
            let [b_s, b_e] = meetings[j];
            if a_s < b_e && b_s < a_e {
                return false; // hai cuộc chồng nhau: một người không dự hết được
            }
        }
    }
    true
}

// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
fn can_attend_meetings(meetings: &[[i32; 2]]) -> bool {
    let mut sorted = meetings.to_vec();
    sorted.sort_by_key(|iv| iv[0]);
    for i in 1..sorted.len() {
        if sorted[i][0] < sorted[i - 1][1] {
            return false; // bắt đầu trước khi cuộc liền trước kết thúc: chồng
        }
    }
    true
}

// Bản sai: dùng <= thay vì < nên chạm nhau cũng bị tính là chồng
fn can_attend_touch_is_overlap(meetings: &[[i32; 2]]) -> bool {
    let mut sorted = meetings.to_vec();
    sorted.sort_by_key(|iv| iv[0]);
    for i in 1..sorted.len() {
        if sorted[i][0] <= sorted[i - 1][1] {
            return false; // sai: chạm đúng lúc cuộc trước kết thúc vẫn coi là chồng
        }
    }
    true
}

fn main() {
    let cases: Vec<(Vec<[i32; 2]>, bool)> = vec![
        (vec![[3, 8]], true),
        (vec![[1, 4], [4, 6]], true),
        (vec![[1, 5], [2, 6], [3, 7]], false),
        (vec![[1, 3], [5, 8], [10, 12]], true),
        (vec![[9, 12], [1, 4], [2, 10], [5, 7]], false),
        (vec![[0, 10], [1, 2], [3, 4]], false),
        (vec![[2, 5], [2, 5], [2, 5]], false),
        (vec![[1, 2], [2, 3], [3, 4], [4, 5]], true),
    ];
    let mut ok = 0;
    for (ms, want) in &cases {
        let got = [can_attend_brute(ms), can_attend_meetings(ms)];
        if got.iter().all(|&x| x == *want) {
            ok += 1;
        } else {
            println!("sai ở {:?} {:?}", ms, got);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());

    // Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
    let mut spans: Vec<[i32; 2]> = Vec::new();
    for s in 0..=4 {
        for e in (s + 1)..=4 {
            spans.push([s, e]);
        }
    }
    let mut total = 0;
    let mut good = 0;
    let mut wrong = 0;

    fn walk(
        ms: &mut Vec<[i32; 2]>,
        spans: &[[i32; 2]],
        total: &mut i32,
        good: &mut i32,
        wrong: &mut i32,
    ) {
        if !ms.is_empty() {
            *total += 1;
            let b = can_attend_brute(ms);
            if b == can_attend_meetings(ms) {
                *good += 1;
            }
            if b != can_attend_touch_is_overlap(ms) {
                *wrong += 1;
            }
        }
        if ms.len() == 4 {
            return;
        }
        for sp in spans {
            ms.push(*sp);
            walk(ms, spans, total, good, wrong);
            ms.pop();
        }
    }
    walk(&mut Vec::new(), &spans, &mut total, &mut good, &mut wrong);
    println!("{}/{} ca đúng (đối chiếu vét cạn)", good, total);
    println!(
        "Chạm nhau mà tính là chồng (dùng <= thay vì <): sai {}/{} ca",
        wrong, total
    );
}
