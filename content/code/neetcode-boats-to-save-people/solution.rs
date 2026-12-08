// LeetCode 881: Boats to Save People.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/boats && /tmp/boats

// BEGIN SOLUTION
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
fn brute_force(people: &[i32], limit: i32) -> i32 {
    let Some((&first, rest)) = people.split_first() else {
        return 0;
    };
    let mut best = 1 + brute_force(rest, limit); // đi một mình
    for j in 0..rest.len() {
        if first + rest[j] <= limit {
            let mut others = rest.to_vec();
            others.remove(j);
            best = best.min(1 + brute_force(&others, limit));
        }
    }
    best
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
fn num_rescue_boats(people: &[i32], limit: i32) -> i32 {
    let mut p = people.to_vec();
    p.sort_unstable();
    // dùng i32 có dấu cho j: với usize, j - 1 khi j = 0 sẽ tràn
    let (mut i, mut j, mut boats) = (0i32, p.len() as i32 - 1, 0);
    while i <= j {
        if p[i as usize] + p[j as usize] <= limit {
            i += 1; // người nhẹ nhất đi chung
        }
        j -= 1; // người nặng nhất luôn đi
        boats += 1;
    }
    boats
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
fn num_rescue_boats_counting(people: &[i32], limit: i32) -> i32 {
    let mut count = vec![0usize; limit as usize + 1];
    for &w in people {
        count[w as usize] += 1;
    }
    let (mut lo, mut hi) = (1usize, limit as usize);
    let (mut left, mut boats) = (people.len(), 0);
    while left > 0 {
        while count[hi] == 0 {
            hi -= 1;
        }
        count[hi] -= 1; // người nặng nhất còn lại
        left -= 1;
        boats += 1;
        if left == 0 {
            break;
        }
        while count[lo] == 0 {
            lo += 1;
        }
        if (lo + hi) as i32 <= limit {
            // người nhẹ nhất còn lại đi chung
            count[lo] -= 1;
            left -= 1;
        }
    }
    boats
}
// END SOLUTION

fn main() {
    let cases: Vec<(Vec<i32>, i32, i32)> = vec![
        (vec![1, 2], 3, 1),
        (vec![3, 2, 2, 1], 3, 3),
        (vec![3, 5, 3, 4], 5, 4),
        (vec![5], 5, 1),
        (vec![1, 1, 2, 2], 3, 2), // ghép hai người nhẹ liền nhau thì ra 3
        (vec![2, 2, 2, 2], 4, 2),
        (vec![10, 9, 2, 1], 11, 2),
    ];
    let mut ok = 0;
    for (people, limit, expected) in &cases {
        let got = [
            brute_force(people, *limit),
            num_rescue_boats(people, *limit),
            num_rescue_boats_counting(people, *limit),
        ];
        if got.iter().all(|v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}, limit={}: {:?}", people, limit, got);
        }
    }
    // Ca 8: 300 mảng ngẫu nhiên nhỏ, ba cách khớp nhau.
    let mut seed: u64 = 7;
    let mut rand = |m: i32| -> i32 {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        (seed % m as u64) as i32
    };
    let mut agree = true;
    for _ in 0..300 {
        let limit = 1 + rand(12);
        let n = 1 + rand(8);
        let people: Vec<i32> = (0..n).map(|_| 1 + rand(limit)).collect();
        let r = brute_force(&people, limit);
        if num_rescue_boats(&people, limit) != r || num_rescue_boats_counting(&people, limit) != r {
            agree = false;
        }
    }
    if agree {
        ok += 1;
    }
    // Ca 9: 50.000 người, limit 30.000: cách 2 và cách 3 khớp nhau.
    let big: Vec<i32> = (0..50000).map(|_| 1 + rand(30000)).collect();
    if num_rescue_boats(&big, 30000) == num_rescue_boats_counting(&big, 30000) {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 2);
}
