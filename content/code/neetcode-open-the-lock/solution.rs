// LeetCode 752. Open the Lock: BFS trên đồ thị ẩn 10 000 trạng thái.
// Chạy: rustc --edition 2021 -O solution.rs -o lock && ./lock
use std::collections::{HashSet, VecDeque};

// Trạng thái "0429" được mã hóa thành số 429; vòng thứ p ứng với lũy thừa 10^p.
const POW: [usize; 4] = [1, 10, 100, 1000];

// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
fn neighbors(state: usize) -> [usize; 8] {
    let mut out = [0; 8];
    for (i, &pw) in POW.iter().enumerate() {
        let d = state / pw % 10;
        let base = state - d * pw;
        out[2 * i] = base + (d + 1) % 10 * pw;
        out[2 * i + 1] = base + (d + 9) % 10 * pw;
    }
    out
}

fn parse(deadends: &[String], target: &str) -> (Vec<bool>, usize) {
    let mut blocked = vec![false; 10000];
    for d in deadends {
        blocked[d.parse::<usize>().unwrap()] = true; // "0042" → 42
    }
    (blocked, target.parse().unwrap())
}

// Cách 1: BFS một chiều từ "0000"; đánh dấu khi đưa vào hàng.
fn open_lock_bfs(deadends: &[String], target: &str) -> i32 {
    let (blocked, goal) = parse(deadends, target);
    if blocked[0] {
        return -1;
    }
    if goal == 0 {
        return 0;
    }
    let mut dist = vec![-1i32; 10000];
    dist[0] = 0;
    let mut queue = VecDeque::from([0usize]);
    while let Some(state) = queue.pop_front() {
        for next in neighbors(state) {
            if blocked[next] || dist[next] != -1 {
                continue;
            }
            dist[next] = dist[state] + 1;
            if next == goal {
                return dist[next];
            }
            queue.push_back(next);
        }
    }
    -1
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
fn open_lock_bidirectional(deadends: &[String], target: &str) -> i32 {
    let (blocked, goal) = parse(deadends, target);
    if blocked[0] {
        return -1;
    }
    if goal == 0 {
        return 0;
    }
    let mut side = vec![0u8; 10000]; // 1: phía 0000 đã gặp, 2: phía đích đã gặp
    side[0] = 1;
    side[goal] = 2;
    let (mut front, mut back) = (vec![0usize], vec![goal]);
    let (mut front_side, mut steps) = (1u8, 0);
    while !front.is_empty() && !back.is_empty() {
        if front.len() > back.len() {
            std::mem::swap(&mut front, &mut back);
            front_side = 3 - front_side;
        }
        steps += 1;
        let mut layer = Vec::new();
        for &state in &front {
            for next in neighbors(state) {
                if blocked[next] {
                    continue;
                }
                if side[next] == 3 - front_side {
                    return steps; // hai phía chạm nhau
                }
                if side[next] == 0 {
                    side[next] = front_side;
                    layer.push(next);
                }
            }
        }
        front = layer;
    }
    -1
}

fn strs(v: &[&str]) -> Vec<String> {
    v.iter().map(|s| s.to_string()).collect()
}

fn ring(s: &str) -> Vec<String> {
    neighbors(s.parse().unwrap()).iter().map(|n| format!("{:04}", n)).collect()
}

struct Rand(u64);
impl Rand {
    fn next(&mut self) -> u64 {
        self.0 = self.0 * 48271 % 2147483647;
        self.0
    }
}

fn main() {
    let cases: Vec<(&str, Vec<String>, &str, i32)> = vec![
        ("đích là 0000", vec![], "0000", 0),
        ("9 nằm cạnh 0", vec![], "0009", 1),
        ("xa nhất có thể", vec![], "5555", 20),
        ("0000 bị chặn", strs(&["0000"]), "8888", -1),
        ("đích bị vây kín", ring("3456"), "3456", -1),
        (
            "chỉ còn một lối ra",
            strs(&["1000", "9000", "0100", "0900", "0010", "0090", "0001"]),
            "0011",
            6,
        ),
    ];
    let total = cases.len() + 1;
    let mut ok = 0;
    for (name, deadends, target, want) in &cases {
        let a = open_lock_bfs(deadends, target);
        let b = open_lock_bidirectional(deadends, target);
        if a == *want && b == *want {
            ok += 1;
        } else {
            println!("SAI {}: muốn {}, được {}, {}", name, want, a, b);
        }
    }
    let mut rng = Rand(752);
    let mut random_ok = true;
    for _ in 0..300 {
        let deadends: Vec<String> = (0..300).map(|_| format!("{:04}", rng.next() % 10000)).collect();
        let dead: HashSet<&String> = deadends.iter().collect();
        let mut target = format!("{:04}", rng.next() % 10000);
        while dead.contains(&target) {
            target = format!("{:04}", rng.next() % 10000);
        }
        if open_lock_bfs(&deadends, &target) != open_lock_bidirectional(&deadends, &target) {
            random_ok = false;
        }
    }
    if random_ok {
        ok += 1;
    } else {
        println!("SAI: 300 bộ ngẫu nhiên");
    }
    println!("{}/{} ca đúng", ok, total);
}
