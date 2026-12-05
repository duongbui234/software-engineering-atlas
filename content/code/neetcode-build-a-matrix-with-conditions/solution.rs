use std::collections::VecDeque;

// BEGIN SOLUTION
// Kahn: trả về thứ tự topo của 1..k, hoặc None nếu điều kiện tạo vòng.
fn order_by_kahn(k: usize, conditions: &[Vec<i32>]) -> Option<Vec<usize>> {
    let mut next = vec![Vec::new(); k + 1];
    let mut indegree = vec![0; k + 1];
    for c in conditions {
        next[c[0] as usize].push(c[1] as usize);
        indegree[c[1] as usize] += 1;
    }
    let mut queue: VecDeque<usize> = (1..=k).filter(|&x| indegree[x] == 0).collect();
    let mut order = Vec::with_capacity(k);
    while let Some(x) = queue.pop_front() {
        order.push(x);
        for &y in &next[x] {
            indegree[y] -= 1;
            if indegree[y] == 0 {
                queue.push_back(y);
            }
        }
    }
    (order.len() == k).then_some(order)
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
fn order_by_dfs(k: usize, conditions: &[Vec<i32>]) -> Option<Vec<usize>> {
    let mut next = vec![Vec::new(); k + 1];
    for c in conditions {
        next[c[0] as usize].push(c[1] as usize);
    }
    let mut color = vec![0u8; k + 1]; // 0 trắng, 1 xám, 2 đen
    let mut done = Vec::with_capacity(k);
    // Tự giữ ngăn xếp: mỗi phần tử là (đỉnh, chỉ số hàng xóm kế tiếp).
    for s in 1..=k {
        if color[s] != 0 {
            continue;
        }
        color[s] = 1;
        let mut stack = vec![(s, 0usize)];
        while let Some(&(x, i)) = stack.last() {
            if i < next[x].len() {
                stack.last_mut().unwrap().1 += 1;
                let y = next[x][i];
                if color[y] == 1 {
                    return None;
                }
                if color[y] == 0 {
                    color[y] = 1;
                    stack.push((y, 0));
                }
            } else {
                color[x] = 2;
                done.push(x);
                stack.pop();
            }
        }
    }
    done.reverse();
    Some(done)
}

type Order = fn(usize, &[Vec<i32>]) -> Option<Vec<usize>>;

fn build_with(order: Order, k: i32, row_conditions: &[Vec<i32>], col_conditions: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let k = k as usize;
    let (Some(rows), Some(cols)) = (order(k, row_conditions), order(k, col_conditions)) else {
        return vec![];
    };
    let mut row = vec![0; k + 1];
    let mut col = vec![0; k + 1];
    for (i, &x) in rows.iter().enumerate() {
        row[x] = i;
    }
    for (j, &x) in cols.iter().enumerate() {
        col[x] = j;
    }
    let mut matrix = vec![vec![0; k]; k];
    for x in 1..=k {
        matrix[row[x]][col[x]] = x as i32;
    }
    matrix
}

fn build_matrix(k: i32, row_conditions: Vec<Vec<i32>>, col_conditions: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    build_with(order_by_kahn, k, &row_conditions, &col_conditions)
}

fn build_matrix_by_dfs(k: i32, row_conditions: Vec<Vec<i32>>, col_conditions: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    build_with(order_by_dfs, k, &row_conditions, &col_conditions)
}
// END SOLUTION

// Đáp án không duy nhất: kiểm từng điều kiện thay vì so với một ma trận cố định.
fn valid(k: usize, rc: &[Vec<i32>], cc: &[Vec<i32>], m: &[Vec<i32>]) -> bool {
    if m.len() != k || m.iter().any(|r| r.len() != k) {
        return false;
    }
    let mut pos: Vec<Option<(usize, usize)>> = vec![None; k + 1];
    for (i, r) in m.iter().enumerate() {
        for (j, &x) in r.iter().enumerate() {
            if x == 0 {
                continue;
            }
            if x < 1 || x as usize > k || pos[x as usize].is_some() {
                return false;
            }
            pos[x as usize] = Some((i, j));
        }
    }
    let Some(pos) = pos[1..].iter().copied().collect::<Option<Vec<_>>>() else {
        return false;
    };
    let at = |x: i32| pos[x as usize - 1];
    rc.iter().all(|c| at(c[0]).0 < at(c[1]).0) && cc.iter().all(|c| at(c[0]).1 < at(c[1]).1)
}

fn chain(k: i32) -> Vec<Vec<i32>> {
    (1..k).map(|i| vec![i, i + 1]).collect()
}

type Builder = fn(i32, Vec<Vec<i32>>, Vec<Vec<i32>>) -> Vec<Vec<i32>>;

fn main() {
    let v = |xs: &[[i32; 2]]| xs.iter().map(|e| e.to_vec()).collect::<Vec<_>>();
    let many: Vec<Vec<i32>> = (0..10_000).map(|i| vec![1 + i % 399, 2 + i % 399]).collect();
    let mut reversed = chain(400);
    reversed.reverse();
    let mut cyclic = chain(400);
    cyclic.push(vec![400, 1]);
    let cases = vec![
        (3, v(&[[1, 2], [3, 2]]), v(&[[2, 1], [3, 2]]), true),
        (3, v(&[[1, 2], [2, 3], [3, 1], [2, 3]]), v(&[[2, 1]]), false),
        (3, v(&[[1, 2]]), v(&[[2, 3], [3, 2]]), false),
        (2, v(&[[1, 2], [1, 2], [1, 2]]), v(&[[2, 1]]), true),
        (4, v(&[[4, 1]]), v(&[[1, 4]]), true),
        (400, many, reversed, true),
        (400, chain(400), cyclic, false),
    ];
    let builders: [Builder; 2] = [build_matrix, build_matrix_by_dfs];
    let mut ok = 0;
    for (k, rc, cc, possible) in &cases {
        let good = builders.iter().all(|b| {
            let m = b(*k, rc.clone(), cc.clone());
            if *possible { valid(*k as usize, rc, cc, &m) } else { m.is_empty() }
        });
        if good {
            ok += 1;
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
