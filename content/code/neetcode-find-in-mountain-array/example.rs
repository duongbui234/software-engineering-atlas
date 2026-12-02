use std::cell::Cell;

struct MountainArray<'a> {
    values: &'a [i32],
    calls: Cell<usize>,
}

impl<'a> MountainArray<'a> {
    fn new(values: &'a [i32]) -> Self {
        Self {
            values,
            calls: Cell::new(0),
        }
    }

    fn length(&self) -> usize {
        self.values.len()
    }

    fn get(&self, i: usize) -> i32 {
        self.calls.set(self.calls.get() + 1);
        self.values[i]
    }
}

fn scan(a: &MountainArray, x: i32) -> i32 {
    (0..a.length())
        .find(|&i| a.get(i) == x)
        .map_or(-1, |i| i as i32)
}

fn search_side(a: &MountainArray, x: i32, mut lo: usize, mut hi: usize, ascending: bool) -> i32 {
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        let value = a.get(mid);
        if value == x {
            return mid as i32;
        }
        if if ascending { value < x } else { value > x } {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    -1
}

fn find(a: &MountainArray, x: i32) -> i32 {
    let (mut lo, mut hi) = (0, a.length() - 1);
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if a.get(mid) < a.get(mid + 1) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    let left = search_side(a, x, 0, lo + 1, true);
    if left == -1 {
        search_side(a, x, lo + 1, a.length(), false)
    } else {
        left
    }
}

fn main() {
    let largest: Vec<i32> = (0..10000).map(|i| 2 * i.min(10000 - i)).collect();
    let cases: &[(&[i32], i32, i32)] = &[
        (&[1, 4, 1], 1, 0),
        (&[1, 4, 1], 4, 1),
        (&[1, 4, 1], 0, -1),
        (&[2, 6, 9, 7, 3], 7, 3),
        (&[1, 5, 8, 12, 10, 8, 3], 8, 2),
        (&[3, 11, 6, 4], 3, 0),
        (&[5, 12, 9, 2], 2, 3),
        (&largest, 9999, -1),
    ];
    for &(values, x, expected) in cases {
        let (baseline, candidate) = (MountainArray::new(values), MountainArray::new(values));
        assert_eq!(scan(&baseline, x), expected);
        assert_eq!(find(&candidate, x), expected);
        assert!(candidate.calls.get() <= 100);
        if values.len() == 10000 {
            println!(
                "get(10000): scan={}, binary={}",
                baseline.calls.get(),
                candidate.calls.get()
            );
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
