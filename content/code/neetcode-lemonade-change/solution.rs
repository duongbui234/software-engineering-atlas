// LeetCode 860: Lemonade Change.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/lemonade && /tmp/lemonade
use std::collections::HashSet;

// BEGIN SOLUTION
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
fn brute_force(bills: &[i32]) -> bool {
    fn go(bills: &[i32], i: usize, fives: i32, tens: i32) -> bool {
        if i == bills.len() {
            return true;
        }
        match bills[i] {
            5 => go(bills, i + 1, fives + 1, tens),
            10 => fives > 0 && go(bills, i + 1, fives - 1, tens + 1),
            _ => {
                (tens > 0 && fives > 0 && go(bills, i + 1, fives - 1, tens - 1))
                    || (fives >= 3 && go(bills, i + 1, fives - 3, tens))
            }
        }
    }
    go(bills, 0, 0, 0)
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
fn lemonade_change_states(bills: &[i32]) -> bool {
    let mut states: HashSet<(i32, i32)> = HashSet::from([(0, 0)]);
    for &b in bills {
        let mut next = HashSet::new();
        for &(f, t) in &states {
            match b {
                5 => {
                    next.insert((f + 1, t));
                }
                10 => {
                    if f > 0 {
                        next.insert((f - 1, t + 1));
                    }
                }
                _ => {
                    if t > 0 && f > 0 {
                        next.insert((f - 1, t - 1));
                    }
                    if f >= 3 {
                        next.insert((f - 3, t));
                    }
                }
            }
        }
        if next.is_empty() {
            return false;
        }
        states = next;
    }
    true
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
fn lemonade_change(bills: &[i32]) -> bool {
    // tờ 20 không bao giờ dùng để thối, nên không cần đếm
    let (mut fives, mut tens) = (0, 0);
    for &b in bills {
        if b == 5 {
            fives += 1;
        } else if b == 10 {
            if fives == 0 {
                return false;
            }
            fives -= 1;
            tens += 1;
        } else if tens > 0 && fives > 0 {
            tens -= 1;
            fives -= 1;
        } else if fives >= 3 {
            fives -= 3;
        } else {
            return false;
        }
    }
    true
}
// END SOLUTION

fn main() {
    let cases: Vec<(Vec<i32>, bool)> = vec![
        (vec![5, 5, 5, 10, 20], true),
        (vec![5, 5, 10, 10, 20], false), // tổng tiền đủ 20 nhưng không có tờ 5 nào
        (vec![10], false),
        (vec![20], false),
        (vec![5, 5, 5, 10, 5, 20, 10], true), // ưu tiên 5 + 5 + 5 sẽ ra false
        (vec![5, 5, 5, 5, 20, 20, 5, 5, 20, 5], false),
        (vec![5, 10, 5, 20], true),
    ];
    let mut ok = 0;
    for (bills, expected) in &cases {
        let got = [brute_force(bills), lemonade_change_states(bills), lemonade_change(bills)];
        if got.iter().all(|v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}: {:?}", bills, got);
        }
    }
    // Ca 8: 300 dãy ngẫu nhiên nhỏ, ba cách khớp nhau.
    let mut seed: u64 = 11;
    let mut rand = |m: u64| -> usize {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        (seed % m) as usize
    };
    let pick = [5, 5, 10, 20];
    let mut agree = true;
    for _ in 0..300 {
        let n = 1 + rand(14);
        let bills: Vec<i32> = (0..n).map(|_| pick[rand(4)]).collect();
        let r = brute_force(&bills);
        if lemonade_change_states(&bills) != r || lemonade_change(&bills) != r {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    // Ca 9: 100.000 khách theo mẫu 5, 5, 10, 20 lặp lại: luôn thối được.
    let big: Vec<i32> = [5, 5, 10, 20].repeat(25000);
    if lemonade_change(&big) && lemonade_change_states(&big) {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 2);
}
