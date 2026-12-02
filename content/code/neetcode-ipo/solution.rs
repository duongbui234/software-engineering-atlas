use std::collections::BinaryHeap;

fn brute(k: usize, w: i32, profits: &[i32], capital: &[i32]) -> i32 {
    fn visit(
        remaining: usize,
        funds: i32,
        profits: &[i32],
        capital: &[i32],
        used: &mut [bool],
    ) -> i32 {
        let mut best = funds;
        if remaining == 0 {
            return best;
        }
        for (i, &profit) in profits.iter().enumerate() {
            if used[i] || capital[i] > funds {
                continue;
            }
            used[i] = true;
            best = best.max(visit(remaining - 1, funds + profit, profits, capital, used));
            used[i] = false;
        }
        best
    }
    visit(
        k.min(profits.len()),
        w,
        profits,
        capital,
        &mut vec![false; profits.len()],
    )
}

fn by_scan(k: usize, mut w: i32, profits: &[i32], capital: &[i32]) -> i32 {
    let mut used = vec![false; profits.len()];
    for _ in 0..k {
        let best = (0..profits.len())
            .filter(|&i| !used[i] && capital[i] <= w)
            .max_by_key(|&i| profits[i]);
        let Some(i) = best else { break };
        if profits[i] == 0 {
            break;
        }
        used[i] = true;
        w += profits[i];
    }
    w
}

fn by_heap(k: usize, mut w: i32, profits: &[i32], capital: &[i32]) -> i32 {
    let mut projects: Vec<_> = capital
        .iter()
        .copied()
        .zip(profits.iter().copied())
        .collect();
    projects.sort_unstable_by_key(|&(required, _)| required);
    let mut ready = BinaryHeap::new();
    let mut next = 0;
    for _ in 0..k {
        while next < projects.len() && projects[next].0 <= w {
            ready.push(projects[next].1);
            next += 1;
        }
        let Some(profit) = ready.pop() else { break };
        if profit == 0 {
            break;
        }
        w += profit;
    }
    w
}

fn main() {
    let cases = [
        (2, 1, vec![2, 8, 4], vec![1, 3, 2], 11),
        (1, 3, vec![7, 4], vec![3, 0], 10),
        (4, 0, vec![2, 8], vec![1, 2], 0),
        (5, 0, vec![0, 8], vec![0, 1], 0),
        (5, 4, vec![1, 2], vec![4, 4], 7),
        (2, 0, vec![2, 2, 9], vec![0, 0, 2], 11),
        (
            1,
            1_000_000_000,
            vec![10_000],
            vec![1_000_000_000],
            1_000_010_000,
        ),
        (3, 2, vec![1, 1, 6, 10], vec![2, 3, 4, 9], 10),
    ];
    for (k, w, profits, capital, expected) in &cases {
        for solve in [brute, by_scan, by_heap] {
            assert_eq!(solve(*k, *w, profits, capital), *expected);
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
