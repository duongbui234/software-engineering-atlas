# LeetCode 752. Open the Lock: BFS trên đồ thị ẩn 10 000 trạng thái.
# Chạy: python3 solution.py
from collections import deque

# Trạng thái "0429" được mã hóa thành số 429; vòng thứ p ứng với lũy thừa 10^p.
POW = (1, 10, 100, 1000)


def neighbors(state):
    """Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0."""
    out = []
    for pw in POW:
        d = state // pw % 10
        base = state - d * pw
        out.append(base + (d + 1) % 10 * pw)
        out.append(base + (d + 9) % 10 * pw)
    return out


def open_lock_bfs(deadends, target):
    """BFS một chiều từ 0000; đánh dấu khi đưa vào hàng."""
    blocked = {int(d) for d in deadends}
    goal = int(target)
    if 0 in blocked:
        return -1
    if goal == 0:
        return 0
    dist = {0: 0}
    queue = deque([0])
    while queue:
        state = queue.popleft()
        for nxt in neighbors(state):
            if nxt in blocked or nxt in dist:
                continue
            dist[nxt] = dist[state] + 1
            if nxt == goal:
                return dist[nxt]
            queue.append(nxt)
    return -1


def open_lock_bidirectional(deadends, target):
    """BFS hai đầu: mỗi vòng mở rộng trọn một tầng của phía nhỏ hơn."""
    blocked = {int(d) for d in deadends}
    goal = int(target)
    if 0 in blocked:
        return -1
    if goal == 0:
        return 0
    front, back = {0}, {goal}
    seen_front, seen_back = {0}, {goal}
    steps = 0
    while front and back:
        if len(front) > len(back):
            front, back = back, front
            seen_front, seen_back = seen_back, seen_front
        steps += 1
        layer = set()
        for state in front:
            for nxt in neighbors(state):
                if nxt in blocked:
                    continue
                if nxt in seen_back:  # hai phía chạm nhau
                    return steps
                if nxt not in seen_front:
                    seen_front.add(nxt)
                    layer.add(nxt)
        front = layer
    return -1


def ring(s):
    return [f"{n:04d}" for n in neighbors(int(s))]


cases = [
    ("đích là 0000", [], "0000", 0),
    ("9 nằm cạnh 0", [], "0009", 1),
    ("xa nhất có thể", [], "5555", 20),
    ("0000 bị chặn", ["0000"], "8888", -1),
    ("đích bị vây kín", ring("3456"), "3456", -1),
    ("chỉ còn một lối ra", ["1000", "9000", "0100", "0900", "0010", "0090", "0001"], "0011", 6),
]

ok = 0
total = len(cases) + 1
for name, deadends, target, want in cases:
    a, b = open_lock_bfs(deadends, target), open_lock_bidirectional(deadends, target)
    if a == want and b == want:
        ok += 1
    else:
        print(f"SAI {name}: muốn {want}, được {a}, {b}")

seed = 752


def next_rand():
    global seed
    seed = seed * 48271 % 2147483647
    return seed


random_ok = True
for _ in range(300):
    deadends = [f"{next_rand() % 10000:04d}" for _ in range(300)]
    target = f"{next_rand() % 10000:04d}"
    while target in deadends:
        target = f"{next_rand() % 10000:04d}"
    if open_lock_bfs(deadends, target) != open_lock_bidirectional(deadends, target):
        random_ok = False
if random_ok:
    ok += 1
else:
    print("SAI: 300 bộ ngẫu nhiên")

print(f"{ok}/{total} ca đúng")
