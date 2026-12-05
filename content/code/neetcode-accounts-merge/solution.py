# LeetCode 721. Accounts Merge: ba cách, kiểm trên cùng bộ ca.
# Chạy: python3 solution.py


def merge_by_rescan(accounts):
    """Gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp."""
    groups = [[acc[0], set(acc[1:])] for acc in accounts]
    changed = True
    while changed:
        changed = False
        i = 0
        while i < len(groups):
            j = i + 1
            while j < len(groups):
                if groups[i][1] & groups[j][1]:
                    groups[i][1] |= groups[j][1]
                    groups.pop(j)
                    changed = True
                else:
                    j += 1
            i += 1
    return [[name] + sorted(emails) for name, emails in groups]


def merge_by_dsu(accounts):
    """DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản."""
    parent = list(range(len(accounts)))

    def find(x):
        while x != parent[x]:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    owner = {}
    for i, acc in enumerate(accounts):
        for email in acc[1:]:
            if email in owner:
                parent[find(i)] = find(owner[email])
            else:
                owner[email] = i
    by_root = {}
    for email, i in owner.items():
        by_root.setdefault(find(i), []).append(email)
    return [[accounts[root][0]] + sorted(emails) for root, emails in by_root.items()]


def merge_by_dfs(accounts):
    """Đồ thị email: nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS."""
    adj, name_of = {}, {}
    for acc in accounts:
        for k, email in enumerate(acc[1:], start=1):
            name_of[email] = acc[0]
            adj.setdefault(email, [])
            if k > 1:
                adj[acc[1]].append(email)
                adj[email].append(acc[1])
    seen, out = set(), []
    for start in adj:
        if start in seen:
            continue
        seen.add(start)
        stack, group = [start], []
        while stack:
            email = stack.pop()
            group.append(email)
            for nxt in adj[email]:
                if nxt not in seen:
                    seen.add(nxt)
                    stack.append(nxt)
        out.append([name_of[start]] + sorted(group))
    return out


# ---- kiểm tra ----
def canon(accs):
    return " | ".join(sorted(",".join(a) for a in accs))


def chained(n, groups):
    return [[f"G{i % groups}", f"m{i}@g", f"m{i + groups}@g"] for i in range(n)]


cases = [
    (
        [["Lan", "lan@a", "lan@b"], ["Lan", "lan@c"], ["Lan", "lan@b", "lan@d"], ["Minh", "minh@a"]],
        [["Lan", "lan@a", "lan@b", "lan@d"], ["Lan", "lan@c"], ["Minh", "minh@a"]],
    ),
    ([["An", "x@1"], ["An", "y@1"]], [["An", "x@1"], ["An", "y@1"]]),
    (
        [["Ha", "a@h", "b@h"], ["Ha", "c@h", "d@h"], ["Ha", "b@h", "c@h"]],
        [["Ha", "a@h", "b@h", "c@h", "d@h"]],
    ),
    ([["Tu", "t@x", "t@x", "t@y"]], [["Tu", "t@x", "t@y"]]),
    ([["Vy", "vy@z"]], [["Vy", "vy@z"]]),
    ([["Kim", "z@k", "a_2@k", "a@k"]], [["Kim", "a@k", "a_2@k", "z@k"]]),
    (chained(300, 7), 7),
]

ok = 0
for accounts, want in cases:
    results = [canon(f([list(a) for a in accounts])) for f in (merge_by_rescan, merge_by_dsu, merge_by_dfs)]
    same = all(r == results[0] for r in results)
    if isinstance(want, int):
        right = len(merge_by_dsu(accounts)) == want
    else:
        right = results[0] == canon(want)
    if same and right:
        ok += 1
    else:
        print("sai:", accounts[:2], results)
print(f"{ok}/{len(cases)} ca đúng")
