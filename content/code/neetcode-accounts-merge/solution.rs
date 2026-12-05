// LeetCode 721. Accounts Merge: ba cách, kiểm trên cùng bộ ca.
// Chạy: rustc --edition 2021 -O solution.rs -o /tmp/accounts && /tmp/accounts
use std::collections::{HashMap, HashSet};

type Account = Vec<String>;

// Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
fn merge_by_rescan(accounts: &[Account]) -> Vec<Account> {
    let mut groups: Vec<(String, HashSet<String>)> = accounts
        .iter()
        .map(|acc| (acc[0].clone(), acc[1..].iter().cloned().collect()))
        .collect();
    let mut changed = true;
    while changed {
        changed = false;
        let mut i = 0;
        while i < groups.len() {
            let mut j = i + 1;
            while j < groups.len() {
                if groups[i].1.is_disjoint(&groups[j].1) {
                    j += 1;
                } else {
                    let (_, other) = groups.remove(j);
                    groups[i].1.extend(other);
                    changed = true;
                }
            }
            i += 1;
        }
    }
    groups
        .into_iter()
        .map(|(name, set)| {
            let mut emails: Vec<String> = set.into_iter().collect();
            emails.sort();
            std::iter::once(name).chain(emails).collect()
        })
        .collect()
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
fn find(parent: &mut [usize], mut x: usize) -> usize {
    while x != parent[x] {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    x
}

fn merge_by_dsu(accounts: &[Account]) -> Vec<Account> {
    let mut parent: Vec<usize> = (0..accounts.len()).collect();
    let mut owner: HashMap<&str, usize> = HashMap::new();
    for (i, acc) in accounts.iter().enumerate() {
        for email in &acc[1..] {
            match owner.get(email.as_str()) {
                Some(&j) => {
                    let (ri, rj) = (find(&mut parent, i), find(&mut parent, j));
                    parent[ri] = rj;
                }
                None => {
                    owner.insert(email, i);
                }
            }
        }
    }
    let mut by_root: HashMap<usize, Vec<String>> = HashMap::new();
    for (email, &i) in &owner {
        let root = find(&mut parent, i);
        by_root.entry(root).or_default().push(email.to_string());
    }
    by_root
        .into_iter()
        .map(|(root, mut emails)| {
            emails.sort();
            std::iter::once(accounts[root][0].clone()).chain(emails).collect()
        })
        .collect()
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
fn merge_by_dfs(accounts: &[Account]) -> Vec<Account> {
    let mut adj: HashMap<&str, Vec<&str>> = HashMap::new();
    let mut name_of: HashMap<&str, &str> = HashMap::new();
    let mut order: Vec<&str> = Vec::new();
    for acc in accounts {
        for k in 1..acc.len() {
            name_of.insert(&acc[k], &acc[0]);
            if !adj.contains_key(acc[k].as_str()) {
                adj.insert(&acc[k], Vec::new());
                order.push(&acc[k]);
            }
            if k > 1 {
                adj.get_mut(acc[1].as_str()).unwrap().push(&acc[k]);
                adj.get_mut(acc[k].as_str()).unwrap().push(&acc[1]);
            }
        }
    }
    let mut seen: HashSet<&str> = HashSet::new();
    let mut out = Vec::new();
    for start in order {
        if !seen.insert(start) {
            continue;
        }
        let mut stack = vec![start];
        let mut group: Vec<String> = Vec::new();
        while let Some(email) = stack.pop() {
            group.push(email.to_string());
            for &next in &adj[email] {
                if seen.insert(next) {
                    stack.push(next);
                }
            }
        }
        group.sort();
        out.push(std::iter::once(name_of[start].to_string()).chain(group).collect());
    }
    out
}

// ---- kiểm tra ----
fn canon(accs: &[Account]) -> String {
    let mut rows: Vec<String> = accs.iter().map(|a| a.join(",")).collect();
    rows.sort();
    rows.join(" | ")
}

fn acc(rows: &[&[&str]]) -> Vec<Account> {
    rows.iter().map(|r| r.iter().map(|s| s.to_string()).collect()).collect()
}

fn chained(n: usize, groups: usize) -> Vec<Account> {
    (0..n)
        .map(|i| vec![format!("G{}", i % groups), format!("m{}@g", i), format!("m{}@g", i + groups)])
        .collect()
}

fn main() {
    let cases: Vec<(Vec<Account>, Option<Vec<Account>>, usize)> = vec![
        (
            acc(&[&["Lan", "lan@a", "lan@b"], &["Lan", "lan@c"], &["Lan", "lan@b", "lan@d"], &["Minh", "minh@a"]]),
            Some(acc(&[&["Lan", "lan@a", "lan@b", "lan@d"], &["Lan", "lan@c"], &["Minh", "minh@a"]])),
            0,
        ),
        (acc(&[&["An", "x@1"], &["An", "y@1"]]), Some(acc(&[&["An", "x@1"], &["An", "y@1"]])), 0),
        (
            acc(&[&["Ha", "a@h", "b@h"], &["Ha", "c@h", "d@h"], &["Ha", "b@h", "c@h"]]),
            Some(acc(&[&["Ha", "a@h", "b@h", "c@h", "d@h"]])),
            0,
        ),
        (acc(&[&["Tu", "t@x", "t@x", "t@y"]]), Some(acc(&[&["Tu", "t@x", "t@y"]])), 0),
        (acc(&[&["Vy", "vy@z"]]), Some(acc(&[&["Vy", "vy@z"]])), 0),
        (acc(&[&["Kim", "z@k", "a_2@k", "a@k"]]), Some(acc(&[&["Kim", "a@k", "a_2@k", "z@k"]])), 0),
        (chained(300, 7), None, 7),
    ];
    let mut ok = 0;
    for (input, want, count) in &cases {
        let r1 = canon(&merge_by_rescan(input));
        let r2 = canon(&merge_by_dsu(input));
        let r3 = canon(&merge_by_dfs(input));
        let right = match want {
            Some(w) => r1 == canon(w),
            None => merge_by_dsu(input).len() == *count,
        };
        if r1 == r2 && r2 == r3 && right {
            ok += 1;
        } else {
            println!("sai: {} / {} / {}", r1, r2, r3);
        }
    }
    println!("{}/{} ca đúng", ok, cases.len());
}
