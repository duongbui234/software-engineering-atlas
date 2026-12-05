// LeetCode 399. Evaluate Division: DFS mỗi truy vấn và union-find có trọng số.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/division && /tmp/division
use std::collections::{HashMap, HashSet};

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
fn calc_by_dfs(equations: &[[&str; 2]], values: &[f64], queries: &[[&str; 2]]) -> Vec<f64> {
    let mut adj: HashMap<&str, Vec<(&str, f64)>> = HashMap::new();
    for (&[a, b], &v) in equations.iter().zip(values) {
        adj.entry(a).or_default().push((b, v));
        adj.entry(b).or_default().push((a, 1.0 / v));
    }
    queries
        .iter()
        .map(|&[c, d]| {
            if !adj.contains_key(c) || !adj.contains_key(d) {
                return -1.0;
            }
            let mut seen = HashSet::from([c]);
            let mut stack = vec![(c, 1.0)];
            while let Some((x, product)) = stack.pop() {
                if x == d {
                    return product;
                }
                for &(y, w) in &adj[x] {
                    if seen.insert(y) {
                        stack.push((y, product * w));
                    }
                }
            }
            -1.0
        })
        .collect()
}

// Cách 2: union-find có trọng số trên chỉ số biến.
// ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
struct WeightedDsu {
    parent: Vec<usize>,
    ratio: Vec<f64>,
}

impl WeightedDsu {
    fn find(&mut self, x: usize) -> usize {
        let p = self.parent[x];
        if p == x {
            return x;
        }
        let root = self.find(p);
        self.ratio[x] *= self.ratio[p];
        self.parent[x] = root;
        root
    }
}

fn calc_by_weighted_dsu(equations: &[[&str; 2]], values: &[f64], queries: &[[&str; 2]]) -> Vec<f64> {
    let mut id: HashMap<&str, usize> = HashMap::new();
    let mut dsu = WeightedDsu { parent: Vec::new(), ratio: Vec::new() };
    for (&[a, b], &v) in equations.iter().zip(values) {
        for name in [a, b] {
            if !id.contains_key(name) {
                id.insert(name, dsu.parent.len());
                dsu.parent.push(dsu.parent.len());
                dsu.ratio.push(1.0);
            }
        }
        let (ia, ib) = (id[a], id[b]);
        let (ra, rb) = (dsu.find(ia), dsu.find(ib));
        if ra != rb {
            dsu.parent[ra] = rb;
            dsu.ratio[ra] = v * dsu.ratio[ib] / dsu.ratio[ia];
        }
    }
    queries
        .iter()
        .map(|&[c, d]| match (id.get(c), id.get(d)) {
            (Some(&ic), Some(&id_d)) if dsu.find(ic) == dsu.find(id_d) => dsu.ratio[ic] / dsu.ratio[id_d],
            _ => -1.0,
        })
        .collect()
}

// ---- kiểm tra ----
fn h(i: usize) -> f64 {
    (i % 5 + 1) as f64 + i as f64 / 10.0
}

fn close(got: f64, want: f64) -> bool {
    (got - want).abs() <= 1e-9 * want.abs().max(1.0)
}

fn check(equations: &[[&str; 2]], values: &[f64], queries: &[[&str; 2]], want: &[f64]) -> bool {
    let a = calc_by_dfs(equations, values, queries);
    let b = calc_by_weighted_dsu(equations, values, queries);
    let good = want.iter().enumerate().all(|(i, &w)| close(a[i], w) && close(b[i], w));
    if !good {
        println!("sai: {:?} {:?}", a, b);
    }
    good
}

fn main() {
    let mut ok = 0;
    let mut total = 0;
    let mut run = |good: bool| {
        total += 1;
        if good {
            ok += 1;
        }
    };
    run(check(
        &[["x", "y"], ["y", "z"]],
        &[3.0, 4.0],
        &[["x", "z"], ["z", "x"], ["y", "x"], ["x", "x"], ["w", "w"], ["x", "w"]],
        &[12.0, 1.0 / 12.0, 1.0 / 3.0, 1.0, -1.0, -1.0],
    ));
    run(check(&[["p", "q"], ["r", "s"]], &[2.0, 5.0], &[["p", "s"], ["q", "p"], ["s", "r"]], &[-1.0, 0.5, 0.2]));
    run(check(&[["a", "b"], ["b", "c"], ["a", "c"]], &[2.0, 3.0, 6.0], &[["c", "a"], ["b", "b"]], &[1.0 / 6.0, 1.0]));
    run(check(
        &[["a", "b"], ["c", "d"], ["b", "d"]],
        &[2.0, 3.0, 5.0],
        &[["a", "c"], ["d", "a"], ["c", "b"]],
        &[10.0 / 3.0, 0.1, 0.6],
    ));
    run(check(&[["k1", "k2"]], &[1.5], &[["k2", "k1"], ["k1", "k3"]], &[2.0 / 3.0, -1.0]));
    run(check(
        &[["1", "01"], ["01", "10"]],
        &[2.0, 3.0],
        &[["1", "10"], ["10", "1"], ["01", "01"], ["1", "2"]],
        &[6.0, 1.0 / 6.0, 1.0, -1.0],
    ));

    let names: Vec<String> = (0..30).map(|i| format!("v{}", i)).collect();
    let mut equations = Vec::new();
    let mut values = Vec::new();
    for i in 1..30 {
        let j = (i * 7 + 3) % i;
        equations.push([names[i].as_str(), names[j].as_str()]);
        values.push(h(i) / h(j));
    }
    let mut queries = Vec::new();
    let mut want = Vec::new();
    for i in (0..30).step_by(3) {
        for j in (0..30).step_by(4) {
            queries.push([names[i].as_str(), names[j].as_str()]);
            want.push(h(i) / h(j));
        }
    }
    queries.push(["v1", "zz"]);
    want.push(-1.0);
    run(check(&equations, &values, &queries, &want));

    println!("{}/{} ca đúng", ok, total);
}
