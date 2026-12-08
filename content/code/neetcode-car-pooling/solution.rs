// LeetCode 1094: Car Pooling.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/car_pooling && /tmp/car_pooling
// BEGIN SOLUTION
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
fn car_pooling_brute(trips: &[Vec<i32>], capacity: i32) -> bool {
    let far = trips.iter().map(|t| t[2]).max().unwrap_or(0);
    for km in 0..far {
        let load: i32 = trips
            .iter()
            .filter(|t| t[1] <= km && km < t[2])
            .map(|t| t[0])
            .sum();
        if load > capacity {
            return false;
        }
    }
    true
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
fn car_pooling_sweep(trips: &[Vec<i32>], capacity: i32) -> bool {
    let mut events: Vec<(i32, i32)> = Vec::with_capacity(2 * trips.len());
    for t in trips {
        events.push((t[1], t[0]));
        events.push((t[2], -t[0]));
    }
    events.sort_unstable(); // tuple so phần tử đầu trước, bằng nhau thì so phần tử sau
    let mut load = 0;
    for (_, delta) in events {
        load += delta;
        if load > capacity {
            return false;
        }
    }
    true
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
fn car_pooling(trips: &[Vec<i32>], capacity: i32) -> bool {
    let mut diff = [0i32; 1001];
    for t in trips {
        diff[t[1] as usize] += t[0]; // chỉ số mảng phải là usize
        diff[t[2] as usize] -= t[0];
    }
    let mut load = 0;
    for d in diff {
        load += d;
        if load > capacity {
            return false;
        }
    }
    true
}
// END SOLUTION

fn main() {
    let cases: Vec<(Vec<Vec<i32>>, i32, bool)> = vec![
        (vec![vec![2, 1, 5], vec![3, 5, 7]], 3, true),
        (vec![vec![2, 1, 5], vec![3, 4, 7]], 4, false),
        (vec![vec![2, 1, 5], vec![3, 4, 7]], 5, true),
        (vec![vec![5, 0, 1000]], 5, true),
        (vec![vec![5, 0, 1000]], 4, false),
        (vec![vec![3, 2, 7], vec![3, 7, 9], vec![8, 3, 9]], 11, true),
        (vec![vec![9, 0, 1], vec![3, 3, 7]], 4, false),
        (vec![vec![1, 1, 2], vec![1, 1, 2], vec![1, 1, 2]], 3, true),
        (vec![vec![1, 1, 2], vec![1, 1, 2], vec![1, 1, 2]], 2, false),
    ];
    let mut ok = 0;
    for (trips, cap, expected) in &cases {
        let got = [
            car_pooling_brute(trips, *cap),
            car_pooling_sweep(trips, *cap),
            car_pooling(trips, *cap),
        ];
        if got.iter().all(|v| v == expected) {
            ok += 1;
        } else {
            println!("sai ở {:?}, cap={}: {:?}", trips, cap, got);
        }
    }
    // Ca 10: 300 bộ chuyến ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
    let mut seed: i64 = 2024;
    let mut rand = |m: i64| -> i32 {
        seed = seed * 48271 % 2147483647;
        (seed % m) as i32
    };
    let mut agree = true;
    for _ in 0..300 {
        let k = 1 + rand(6);
        let mut trips = Vec::new();
        for _ in 0..k {
            let from = rand(20);
            let p = 1 + rand(5);
            trips.push(vec![p, from, from + 1 + rand(10)]);
        }
        let cap = 1 + rand(12);
        let a = car_pooling_brute(&trips, cap);
        if car_pooling_sweep(&trips, cap) != a || car_pooling(&trips, cap) != a {
            agree = false;
            println!("lệch ở {:?}, cap={}", trips, cap);
        }
    }
    if agree {
        ok += 1;
    }
    println!("{}/{} ca đúng", ok, cases.len() + 1);
}
