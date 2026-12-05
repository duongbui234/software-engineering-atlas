from collections import deque


# BEGIN SOLUTION
# Kahn: trả về thứ tự topo của 1..k, hoặc None nếu điều kiện tạo vòng.
def order_by_kahn(k, conditions):
    nxt = [[] for _ in range(k + 1)]
    indegree = [0] * (k + 1)
    for a, b in conditions:
        nxt[a].append(b)
        indegree[b] += 1
    queue = deque(x for x in range(1, k + 1) if indegree[x] == 0)
    order = []
    while queue:
        x = queue.popleft()
        order.append(x)
        for y in nxt[x]:
            indegree[y] -= 1
            if indegree[y] == 0:
                queue.append(y)
    return order if len(order) == k else None


# DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
def order_by_dfs(k, conditions):
    nxt = [[] for _ in range(k + 1)]
    for a, b in conditions:
        nxt[a].append(b)
    color = [0] * (k + 1)  # 0 trắng, 1 xám, 2 đen
    done = []
    # Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
    for s in range(1, k + 1):
        if color[s]:
            continue
        color[s] = 1
        stack = [[s, 0]]
        while stack:
            top = stack[-1]
            x, i = top
            if i < len(nxt[x]):
                top[1] += 1
                y = nxt[x][i]
                if color[y] == 1:
                    return None
                if color[y] == 0:
                    color[y] = 1
                    stack.append([y, 0])
            else:
                color[x] = 2
                done.append(x)
                stack.pop()
    return done[::-1]


def build_with(order):
    def build(k, row_conditions, col_conditions):
        rows = order(k, row_conditions)
        cols = order(k, col_conditions)
        if rows is None or cols is None:
            return []
        row = {x: i for i, x in enumerate(rows)}
        col = {x: j for j, x in enumerate(cols)}
        matrix = [[0] * k for _ in range(k)]
        for x in range(1, k + 1):
            matrix[row[x]][col[x]] = x
        return matrix

    return build


build_matrix = build_with(order_by_kahn)
build_matrix_by_dfs = build_with(order_by_dfs)
# END SOLUTION


# Đáp án không duy nhất: kiểm từng điều kiện thay vì so với một ma trận cố định.
def valid(k, rc, cc, m):
    if len(m) != k or any(len(r) != k for r in m):
        return False
    where = {}
    for i in range(k):
        for j in range(k):
            x = m[i][j]
            if x == 0:
                continue
            if not 1 <= x <= k or x in where:
                return False
            where[x] = (i, j)
    if len(where) != k:
        return False
    return all(where[a][0] < where[b][0] for a, b in rc) and all(where[a][1] < where[b][1] for a, b in cc)


def chain(k):
    return [[i, i + 1] for i in range(1, k)]


many = [[1 + i % 399, 2 + i % 399] for i in range(10_000)]
cases = [
    (3, [[1, 2], [3, 2]], [[2, 1], [3, 2]], True),
    (3, [[1, 2], [2, 3], [3, 1], [2, 3]], [[2, 1]], False),
    (3, [[1, 2]], [[2, 3], [3, 2]], False),
    (2, [[1, 2], [1, 2], [1, 2]], [[2, 1]], True),
    (4, [[4, 1]], [[1, 4]], True),
    (400, many, chain(400)[::-1], True),
    (400, chain(400), chain(400) + [[400, 1]], False),
]
ok = 0
for k, rc, cc, possible in cases:
    good = True
    for build in (build_matrix, build_matrix_by_dfs):
        m = build(k, rc, cc)
        if not (valid(k, rc, cc, m) if possible else m == []):
            good = False
    ok += good
print(f"{ok}/{len(cases)} ca đúng")
