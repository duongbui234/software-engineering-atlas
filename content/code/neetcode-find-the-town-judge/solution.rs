// LC 997 Find the Town Judge: ba cách, cùng chạy trên một bộ ca.
use std::collections::HashSet;

// BEGIN SOLUTION
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
fn find_judge_brute(n: i32, trust: &[Vec<i32>]) -> i32 {
    for p in 1..=n {
        let trusts_someone = trust.iter().any(|t| t[0] == p);
        let trusted_by = trust.iter().filter(|t| t[1] == p).count() as i32;
        if !trusts_someone && trusted_by == n - 1 {
            return p;
        }
    }
    -1
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
fn find_judge_degrees(n: i32, trust: &[Vec<i32>]) -> i32 {
    let mut in_deg = vec![0; n as usize + 1];
    let mut out_deg = vec![0; n as usize + 1];
    for t in trust {
        out_deg[t[0] as usize] += 1;
        in_deg[t[1] as usize] += 1;
    }
    (1..=n)
        .find(|&p| out_deg[p as usize] == 0 && in_deg[p as usize] == n - 1)
        .unwrap_or(-1)
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
fn find_judge(n: i32, trust: &[Vec<i32>]) -> i32 {
    let mut score = vec![0i32; n as usize + 1];
    for t in trust {
        score[t[0] as usize] -= 1;
        score[t[1] as usize] += 1;
    }
    (1..=n).find(|&p| score[p as usize] == n - 1).unwrap_or(-1)
}
// END SOLUTION

struct Rng(u64);
impl Rng {
    fn next(&mut self, n: i32) -> i32 {
        self.0 = self.0 * 48271 % 2147483647;
        (self.0 % n as u64) as i32
    }
}

// Thị trấn n người: thẩm phán 777, mọi người khác tin 777, thêm cạnh ngẫu nhiên tới đủ 10⁴ cạnh.
fn big_town(rng: &mut Rng, n: i32, judge: i32, edges: usize) -> Vec<Vec<i32>> {
    let mut seen = HashSet::new();
    let mut trust = Vec::new();
    for p in 1..=n {
        if p != judge && seen.insert((p, judge)) {
            trust.push(vec![p, judge]);
        }
    }
    while trust.len() < edges {
        let a = 1 + rng.next(n);
        if a == judge {
            continue;
        }
        let b = 1 + rng.next(n);
        if a != b && seen.insert((a, b)) {
            trust.push(vec![a, b]);
        }
    }
    trust
}

fn pairs(list: &[[i32; 2]]) -> Vec<Vec<i32>> {
    list.iter().map(|p| p.to_vec()).collect()
}

fn main() {
    let mut rng = Rng(20261205);
    let solvers: [fn(i32, &[Vec<i32>]) -> i32; 3] = [find_judge_brute, find_judge_degrees, find_judge];
    let cases: Vec<(i32, Vec<Vec<i32>>, i32)> = vec![
        (1, vec![], 1),
        (2, vec![], -1),
        (4, pairs(&[[1, 3], [2, 3], [4, 3]]), 3),
        (4, pairs(&[[1, 3], [2, 3], [4, 3], [3, 2]]), -1),
        (4, pairs(&[[1, 3], [2, 3]]), -1),
        (3, pairs(&[[1, 2], [2, 1], [3, 1], [3, 2]]), -1),
        (5, pairs(&[[1, 5], [2, 5], [3, 5], [4, 5], [5, 1]]), -1),
        (1000, big_town(&mut rng, 1000, 777, 10000), 777),
    ];
    let mut ok = 0;
    for (n, trust, expected) in &cases {
        if solvers.iter().all(|solve| solve(*n, trust) == *expected) {
            ok += 1;
        }
    }

    // Ca 9: 300 thị trấn ngẫu nhiên (nửa số có cài sẵn thẩm phán), ba cách phải ra cùng đáp án.
    let mut random_ok = true;
    for t in 0..300 {
        let n = 1 + rng.next(8);
        let mut trust: Vec<Vec<i32>> = Vec::new();
        for a in 1..=n {
            for b in 1..=n {
                if a != b && rng.next(3) == 0 {
                    trust.push(vec![a, b]);
                }
            }
        }
        if t % 2 == 0 {
            let judge = 1 + rng.next(n);
            trust.retain(|e| e[0] != judge);
            let has: HashSet<i32> = trust.iter().filter(|e| e[1] == judge).map(|e| e[0]).collect();
            for p in 1..=n {
                if p != judge && !has.contains(&p) {
                    trust.push(vec![p, judge]);
                }
            }
            if find_judge(n, &trust) != judge {
                random_ok = false;
            }
        }
        let first = find_judge_brute(n, &trust);
        if solvers.iter().any(|solve| solve(n, &trust) != first) {
            random_ok = false;
        }
    }
    if random_ok {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
