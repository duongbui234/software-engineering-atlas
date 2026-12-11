# LeetCode 1406: Stone Game III. Chạy: python3 solution.py
# BEGIN SOLUTION
# Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.
import math


# Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
def diff_brute(v: list[int], i: int = 0) -> int:
    if i >= len(v):
        return 0
    best = -math.inf  # phải là âm vô cùng: có thể mọi lựa chọn đều âm
    taken = 0
    for k in range(min(3, len(v) - i)):
        taken += v[i + k]
        best = max(best, taken - diff_brute(v, i + k + 1))
    return best


# Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
def diff_memo(v: list[int]) -> int:
    memo: list[int | None] = [None] * len(v)

    def go(i: int) -> int:
        if i >= len(v):
            return 0
        if memo[i] is not None:
            return memo[i]
        best = -math.inf
        taken = 0
        for k in range(min(3, len(v) - i)):
            taken += v[i + k]
            best = max(best, taken - go(i + k + 1))
        memo[i] = best
        return best

    return go(0)


# Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
def diff_table(v: list[int]) -> int:
    n = len(v)
    dp = [0] * (n + 1)  # dp[n] = 0: hết đá, hiệu điểm 0
    for i in range(n - 1, -1, -1):
        best = -math.inf
        taken = 0
        for k in range(min(3, n - i)):
            taken += v[i + k]
            best = max(best, taken - dp[i + k + 1])
        dp[i] = best
    return dp[0]


# Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
def diff_rolling(v: list[int]) -> int:
    n = len(v)
    dp = [0, 0, 0, 0]
    for i in range(n - 1, -1, -1):
        best = -math.inf
        taken = 0
        for k in range(min(3, n - i)):
            taken += v[i + k]
            best = max(best, taken - dp[(i + k + 1) % 4])
        dp[i % 4] = best
    return dp[0]


def stone_game_iii(stone_value: list[int]) -> str:
    d = diff_rolling(stone_value)
    return "Alice" if d > 0 else "Bob" if d < 0 else "Tie"
# END SOLUTION


# Đáp án mẫu viết theo kiểu khác hẳn: theo dõi điểm thật của Alice.
# Alice chọn để điểm mình lớn nhất, Bob chọn để điểm Alice nhỏ nhất (tổng điểm cố định).
def alice_score(v, i, alice_turn):
    if i >= len(v):
        return 0
    best = -math.inf if alice_turn else math.inf
    taken = 0
    for k in range(min(3, len(v) - i)):
        taken += v[i + k]
        rest = alice_score(v, i + k + 1, not alice_turn)
        best = max(best, taken + rest) if alice_turn else min(best, rest)
    return best


def reference_diff(v):
    a = alice_score(v, 0, True)
    return a - (sum(v) - a)


# Hai bản sai để thấy bẫy.
def diff_zero_init(v):
    n = len(v)
    dp = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        best = 0  # SAI: bỏ qua trường hợp mọi lựa chọn đều âm
        taken = 0
        for k in range(min(3, n - i)):
            taken += v[i + k]
            best = max(best, taken - dp[i + k + 1])
        dp[i] = best
    return dp[0]


def diff_greedy(v):
    # SAI: mỗi lượt lấy phần đầu (1 tới 3 viên) có tổng lớn nhất, không nhìn trước.
    i, turn, diff = 0, 1, 0
    while i < len(v):
        best_k, best_sum, s = 0, -math.inf, 0
        for k in range(min(3, len(v) - i)):
            s += v[i + k]
            if s > best_sum:
                best_sum, best_k = s, k + 1
        diff += turn * best_sum
        turn = -turn
        i += best_k
    return diff


def label(d):
    return "Alice" if d > 0 else "Bob" if d < 0 else "Tie"


seed = 1406


def rand():
    global seed
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648


def random_stones(n, lo, hi):
    return [lo + math.floor(rand() * (hi - lo + 1)) for _ in range(n)]


cases = []
hand = [
    ([5], "Alice"),
    ([-2], "Bob"),
    ([0], "Tie"),
    ([1, 1, 1, 9], "Bob"),
    ([2, -10, 5], "Alice"),
    ([-1, -2, -3], "Tie"),
]
for v, want in hand:
    def run(v=v, want=want):
        ds = [diff_brute(v), diff_memo(v), diff_table(v), diff_rolling(v), reference_diff(v)]
        return all(d == ds[0] for d in ds) and stone_game_iii(v) == want
    cases.append((str(v), run))

for r in range(12):
    def run():
        for _ in range(300):
            v = random_stones(1 + math.floor(rand() * 12), -5, 5)
            want = reference_diff(v)
            if diff_brute(v) != want or diff_memo(v) != want or diff_table(v) != want or diff_rolling(v) != want:
                return False
            if stone_game_iii(v) != label(want):
                return False
        return True
    cases.append((f"ngẫu nhiên {r}", run))


def run_big():
    v = random_stones(50000, -1000, 1000)
    return diff_table(v) == diff_rolling(v)


cases.append(("n = 50000", run_big))

print(f"khởi tạo best = 0 với [-2]: {label(diff_zero_init([-2]))} (đúng là {label(diff_table([-2]))})")
greedy_case = [-3, 4, -2, -3]
print(f"tham lam với {greedy_case}: {label(diff_greedy(greedy_case))} (đúng là {label(diff_table(greedy_case))})")
try:
    diff_memo(random_stones(50000, -1000, 1000))
    print("n=50000: đệ quy có nhớ chạy xong")
except RecursionError:
    print("n=50000: đệ quy có nhớ lỗi RecursionError")

ok = 0
for name, run in cases:
    if run():
        ok += 1
    else:
        print(f"SAI: {name}")
print(f"{ok}/{len(cases)} ca đúng")
