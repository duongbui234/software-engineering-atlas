# LC 997 Find the Town Judge: ba cách, cùng chạy trên một bộ ca.


# BEGIN SOLUTION
# Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
def find_judge_brute(n, trust):
    for p in range(1, n + 1):
        trusts_someone = any(a == p for a, _ in trust)
        trusted_by = sum(1 for _, b in trust if b == p)
        if not trusts_someone and trusted_by == n - 1:
            return p
    return -1


# Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
def find_judge_degrees(n, trust):
    in_deg = [0] * (n + 1)
    out_deg = [0] * (n + 1)
    for a, b in trust:
        out_deg[a] += 1
        in_deg[b] += 1
    for p in range(1, n + 1):
        if out_deg[p] == 0 and in_deg[p] == n - 1:
            return p
    return -1


# Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
def find_judge(n, trust):
    score = [0] * (n + 1)
    for a, b in trust:
        score[a] -= 1
        score[b] += 1
    for p in range(1, n + 1):
        if score[p] == n - 1:
            return p
    return -1
# END SOLUTION


solvers = (find_judge_brute, find_judge_degrees, find_judge)
seed = 20261205


def rand(n):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % n


# Thị trấn n người: thẩm phán 777, mọi người khác tin 777, thêm cạnh ngẫu nhiên tới đủ 10⁴ cạnh.
def big_town(n, judge, edges):
    seen = set()
    trust = []

    def add(a, b):
        if a != b and (a, b) not in seen:
            seen.add((a, b))
            trust.append([a, b])

    for p in range(1, n + 1):
        add(p, judge)
    while len(trust) < edges:
        a = 1 + rand(n)
        if a != judge:
            add(a, 1 + rand(n))
    return trust


cases = [
    (1, [], 1),
    (2, [], -1),
    (4, [[1, 3], [2, 3], [4, 3]], 3),
    (4, [[1, 3], [2, 3], [4, 3], [3, 2]], -1),
    (4, [[1, 3], [2, 3]], -1),
    (3, [[1, 2], [2, 1], [3, 1], [3, 2]], -1),
    (5, [[1, 5], [2, 5], [3, 5], [4, 5], [5, 1]], -1),
    (1000, big_town(1000, 777, 10000), 777),
]

ok = sum(1 for n, trust, expected in cases if all(solve(n, trust) == expected for solve in solvers))

# Ca 9: 300 thị trấn ngẫu nhiên (nửa số có cài sẵn thẩm phán), ba cách phải ra cùng đáp án.
random_ok = True
for t in range(300):
    n = 1 + rand(8)
    pairs = [[a, b] for a in range(1, n + 1) for b in range(1, n + 1) if a != b]
    trust = [p for p in pairs if rand(3) == 0]
    if t % 2 == 0:
        judge = 1 + rand(n)
        trust = [[a, b] for a, b in trust if a != judge]
        for p in range(1, n + 1):
            if p != judge and [p, judge] not in trust:
                trust.append([p, judge])
        if find_judge(n, trust) != judge:
            random_ok = False
    answers = [solve(n, trust) for solve in solvers]
    if any(x != answers[0] for x in answers):
        random_ok = False
if random_ok:
    ok += 1

print(f"{ok}/{len(cases) + 1} ca đúng")
