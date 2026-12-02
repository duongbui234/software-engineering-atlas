use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn scan_order(tasks: &[[i64; 2]]) -> Vec<usize> {
    let mut done = vec![false; tasks.len()];
    let mut order = Vec::with_capacity(tasks.len());
    let mut now = 0;
    while order.len() < tasks.len() {
        let mut best: Option<usize> = None;
        let mut next_arrival = i64::MAX;
        for (id, &[enqueue, duration]) in tasks.iter().enumerate() {
            if done[id] {
                continue;
            }
            if enqueue > now {
                next_arrival = next_arrival.min(enqueue);
            } else if best.is_none_or(|current| duration < tasks[current][1]) {
                best = Some(id);
            }
        }
        let Some(id) = best else {
            now = next_arrival;
            continue;
        };
        now += tasks[id][1];
        done[id] = true;
        order.push(id);
    }
    order
}

fn heap_order(tasks: &[[i64; 2]]) -> Vec<usize> {
    let mut arrivals: Vec<_> = tasks.iter().enumerate().collect();
    arrivals.sort_unstable_by_key(|&(_, task)| task[0]);
    let mut ready = BinaryHeap::new();
    let mut order = Vec::with_capacity(tasks.len());
    let mut now = 0;
    let mut next = 0;
    while order.len() < tasks.len() {
        if ready.is_empty() {
            now = now.max(arrivals[next].1[0]);
        }
        while next < arrivals.len() && arrivals[next].1[0] <= now {
            let (id, &[_, duration]) = arrivals[next];
            ready.push(Reverse((duration, id)));
            next += 1;
        }
        let Reverse((duration, id)) = ready.pop().unwrap();
        order.push(id);
        now += duration;
    }
    order
}

fn main() {
    let cases = [
        (vec![[4, 6]], vec![0]),
        (
            vec![[8, 2], [1, 3], [1, 3], [4, 1], [3, 4]],
            vec![1, 3, 2, 0, 4],
        ),
        (vec![[2, 5], [3, 1], [7, 1], [1, 1]], vec![3, 0, 1, 2]),
        (vec![[50, 1], [1, 1], [20, 2]], vec![1, 2, 0]),
        (
            vec![
                [1, 1_000_000_000],
                [2, 1_000_000_000],
                [3, 1_000_000_000],
                [1_000_000_000, 1],
            ],
            vec![0, 3, 1, 2],
        ),
        (vec![[6, 4], [6, 2], [6, 2], [6, 1]], vec![3, 1, 2, 0]),
    ];
    for (tasks, expected) in &cases {
        assert_eq!(scan_order(tasks), *expected);
        assert_eq!(heap_order(tasks), *expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
