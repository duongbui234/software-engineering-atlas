// Khoảng (NeetCode MISC-05): chọn khóa sắp, rồi quét một lượt và chỉ so với một giá trị đang nhớ.

// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
fn merge(intervals: &[[i32; 2]]) -> Vec<[i32; 2]> {
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|iv| iv[0]);
    let mut out: Vec<[i32; 2]> = Vec::new();
    for [s, e] in sorted {
        match out.last_mut() {
            Some(cur) if s <= cur[1] => cur[1] = cur[1].max(e), // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
            _ => out.push([s, e]), // chỗ hở: khoảng mới
        }
    }
    out
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
fn insert(intervals: &[[i32; 2]], new_interval: [i32; 2]) -> Vec<[i32; 2]> {
    let mut out = Vec::new();
    let [mut s, mut e] = new_interval;
    let mut i = 0;
    while i < intervals.len() && intervals[i][1] < s {
        out.push(intervals[i]); // kết thúc trước khi khoảng mới bắt đầu
        i += 1;
    }
    while i < intervals.len() && intervals[i][0] <= e {
        // giao với khoảng mới: nuốt vào
        s = s.min(intervals[i][0]);
        e = e.max(intervals[i][1]);
        i += 1;
    }
    out.push([s, e]);
    out.extend_from_slice(&intervals[i..]); // phần còn lại nằm hẳn bên phải
    out
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
fn erase_overlap_intervals(intervals: &[[i32; 2]]) -> i32 {
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|iv| iv[1]);
    let mut kept = 0;
    let mut last_end = i32::MIN; // điểm cuối của khoảng vừa giữ
    for [s, e] in sorted {
        if s >= last_end {
            // chỉ chạm nhau thì không tính là chồng
            kept += 1;
            last_end = e;
        }
    }
    intervals.len() as i32 - kept
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
fn min_meeting_rooms(intervals: &[[i32; 2]]) -> i32 {
    let mut events: Vec<(i32, i32)> = Vec::new();
    for &[s, e] in intervals {
        events.push((s, 1));
        events.push((e, -1));
    }
    events.sort(); // tuple so theo giờ rồi theo dấu: −1 đứng trước +1 (họp nửa mở)
    let (mut open, mut best) = (0, 0);
    for (_, d) in events {
        open += d;
        best = best.max(open);
    }
    best
}

fn main() {
    let show = |v: Vec<[i32; 2]>| format!("{:?}", v);
    // Đáp án mong đợi tính trước bằng vét cạn độc lập (tô lưới điểm, thử mọi tập con, tô màu đồ thị xung đột).
    let cases: Vec<(&str, String, &str)> = vec![
        ("merge lồng và chạm", show(merge(&[[8, 10], [1, 3], [15, 18], [4, 5], [10, 12], [2, 6]])), "[[1, 6], [8, 12], [15, 18]]"),
        ("merge một khoảng", show(merge(&[[5, 7]])), "[[5, 7]]"),
        ("merge nằm gọn", show(merge(&[[1, 10], [2, 3], [4, 5]])), "[[1, 10]]"),
        ("merge rời nhau", show(merge(&[[5, 6], [1, 2], [3, 4]])), "[[1, 2], [3, 4], [5, 6]]"),
        ("merge khoảng một điểm", show(merge(&[[2, 2], [2, 2], [0, 0]])), "[[0, 0], [2, 2]]"),
        ("merge chạm nối tiếp", show(merge(&[[1, 4], [4, 5], [5, 5]])), "[[1, 5]]"),
        ("insert nuốt hai", show(insert(&[[1, 2], [5, 7], [9, 12]], [6, 10])), "[[1, 2], [5, 12]]"),
        ("insert vào rỗng", show(insert(&[], [4, 6])), "[[4, 6]]"),
        ("insert đứng đầu", show(insert(&[[3, 4], [6, 8]], [0, 1])), "[[0, 1], [3, 4], [6, 8]]"),
        ("insert đứng cuối", show(insert(&[[1, 2]], [5, 6])), "[[1, 2], [5, 6]]"),
        ("insert chạm hai bên", show(insert(&[[1, 3], [6, 8]], [3, 6])), "[[1, 8]]"),
        ("insert bao hết", show(insert(&[[2, 3], [4, 5], [6, 7]], [1, 10])), "[[1, 10]]"),
        ("insert vào khe", show(insert(&[[1, 2], [8, 9]], [4, 5])), "[[1, 2], [4, 5], [8, 9]]"),
        ("erase khoảng dài chặn", erase_overlap_intervals(&[[1, 10], [2, 3], [4, 5]]).to_string(), "1"),
        ("erase chỉ chạm", erase_overlap_intervals(&[[1, 2], [2, 3], [3, 4]]).to_string(), "0"),
        ("erase trùng hết", erase_overlap_intervals(&[[3, 5], [3, 5], [3, 5], [3, 5]]).to_string(), "3"),
        ("erase năm khoảng", erase_overlap_intervals(&[[1, 4], [2, 3], [3, 6], [5, 7], [6, 8]]).to_string(), "2"),
        ("erase số âm", erase_overlap_intervals(&[[-5, -1], [-3, 2], [0, 4]]).to_string(), "1"),
        ("erase một khoảng", erase_overlap_intervals(&[[0, 1]]).to_string(), "0"),
        ("rooms nối đuôi", min_meeting_rooms(&[[9, 12], [10, 11], [11, 13], [12, 14]]).to_string(), "2"),
        ("rooms 5 trả phòng cho 5", min_meeting_rooms(&[[1, 5], [5, 10]]).to_string(), "1"),
        ("rooms trùng giờ", min_meeting_rooms(&[[2, 4], [2, 4], [2, 4]]).to_string(), "3"),
        ("rooms lồng nhau", min_meeting_rooms(&[[1, 10], [2, 9], [3, 8], [11, 12]]).to_string(), "3"),
        ("rooms không họp", min_meeting_rooms(&[]).to_string(), "0"),
        ("rooms một cuộc", min_meeting_rooms(&[[7, 8]]).to_string(), "1"),
    ];
    let mut ok = 0;
    for (name, got, want) in &cases {
        if got == want {
            ok += 1;
        } else {
            println!("SAI {}: được {}, cần {}", name, got, want);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
