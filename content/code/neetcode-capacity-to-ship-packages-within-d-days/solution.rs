fn fits(weights: &[i32], days: usize, capacity: i32) -> bool {
    let (mut used, mut load) = (1, 0);
    for &weight in weights {
        if load + weight > capacity {
            used += 1;
            if used > days {
                return false;
            }
            load = 0;
        }
        load += weight;
    }
    true
}

fn linear_ship(weights: &[i32], days: usize) -> i32 {
    let mut capacity = *weights.iter().max().unwrap();
    while !fits(weights, days, capacity) {
        capacity += 1;
    }
    capacity
}

fn ship_within_days(weights: &[i32], days: usize) -> i32 {
    let mut lo = *weights.iter().max().unwrap();
    let mut hi = weights.iter().sum();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if fits(weights, days, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn main() {
    let cases: &[(&[i32], usize, i32)] = &[
        (&[9], 1, 9),
        (&[8, 2, 5, 3], 2, 10),
        (&[7, 4, 1, 8], 3, 8),
        (&[7, 4, 1, 8], 1, 20),
        (&[7, 4, 1, 8], 4, 8),
        (&[3, 3, 3, 3, 3], 2, 9),
        (&[1, 1, 1, 40], 2, 40),
    ];
    for &(weights, days, expected) in cases {
        assert_eq!(linear_ship(weights, days), expected);
        assert_eq!(ship_within_days(weights, days), expected);
    }
    assert_eq!(ship_within_days(&vec![500; 50_000], 1), 25_000_000);
    println!("{0}/{0} ca đúng", cases.len() + 1);
}
