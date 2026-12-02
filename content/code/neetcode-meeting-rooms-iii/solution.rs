use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn most_used(counts: &[usize]) -> usize {
    let mut best = 0;
    for (room, &count) in counts.iter().enumerate() {
        if count > counts[best] {
            best = room;
        }
    }
    best
}

fn scan_rooms(n: usize, meetings: &[[i64; 2]]) -> usize {
    let mut ordered = meetings.to_vec();
    ordered.sort_unstable_by_key(|m| m[0]);
    let mut finish = vec![0; n];
    let mut counts = vec![0; n];
    for [start, end] in ordered {
        let mut best = 0;
        for room in 0..n {
            if finish[room] <= start {
                best = room;
                break;
            }
            if finish[room] < finish[best] {
                best = room;
            }
        }
        finish[best] = start.max(finish[best]) + (end - start);
        counts[best] += 1;
    }
    most_used(&counts)
}

fn heap_rooms(n: usize, meetings: &[[i64; 2]]) -> usize {
    let mut ordered = meetings.to_vec();
    ordered.sort_unstable_by_key(|m| m[0]);
    let mut free = BinaryHeap::from((0..n).map(Reverse).collect::<Vec<_>>());
    let mut busy: BinaryHeap<Reverse<(i64, usize)>> = BinaryHeap::new();
    let mut counts = vec![0; n];
    for [start, end] in ordered {
        while busy
            .peek()
            .is_some_and(|Reverse((finish, _))| *finish <= start)
        {
            let Reverse((_, room)) = busy.pop().unwrap();
            free.push(Reverse(room));
        }
        let (finish, room) = match free.pop() {
            Some(Reverse(room)) => (end, room),
            None => {
                let Reverse((available_at, room)) = busy.pop().unwrap();
                (available_at + (end - start), room)
            }
        };
        busy.push(Reverse((finish, room)));
        counts[room] += 1;
    }
    most_used(&counts)
}

fn main() {
    let long_queue = (0..11_000)
        .map(|s| [s, s + if s == 0 { 500_000 } else { 400_000 }])
        .collect();
    let cases = [
        (1, vec![[4, 6], [1, 3]], 0),
        (2, vec![[9, 19], [11, 17], [17, 18], [19, 32]], 0),
        (2, vec![[0, 12], [3, 6], [4, 9], [18, 19]], 0),
        (2, vec![[5, 18], [0, 13], [4, 11], [3, 6]], 0),
        (2, vec![[0, 15], [1, 3], [2, 4], [4, 6]], 1),
        (2, long_queue, 0),
    ];
    for (n, meetings, expected) in &cases {
        assert_eq!(scan_rooms(*n, meetings), *expected);
        assert_eq!(heap_rooms(*n, meetings), *expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
