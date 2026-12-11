# Ga DP-08: DP trò chơi. Hai người chơi tối ưu, mình lưu HIỆU ĐIỂM (người đang đi trừ đối thủ)
# thay vì điểm của từng người, nên mỗi trạng thái chỉ cần một con số.
import sys
from functools import lru_cache

sys.setrecursionlimit(10000)


# 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
# diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
def stone_game_iii(values: list[int]) -> str:
    n = len(values)
    diff = [0] * (n + 1)  # diff[n] = 0: hết đá, hòa
    for i in range(n - 1, -1, -1):
        best = float("-inf")
        taken = 0
        for k in range(1, 4):
            if i + k > n:
                break
            taken += values[i + k - 1]
            # mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
            best = max(best, taken - diff[i + k])
        diff[i] = best
    if diff[0] > 0:
        return "Alice"
    if diff[0] < 0:
        return "Bob"
    return "Tie"


# 877. Stone Game: lấy một đống ở đầu hoặc ở cuối. Số đống chẵn, tổng lẻ.
# Bảng khoảng: d[l][r] = hiệu điểm tốt nhất của người đang đi trên đoạn l..r.
def stone_game_diff(piles: list[int]) -> int:
    n = len(piles)
    d = [[0] * n for _ in range(n)]
    for i in range(n):
        d[i][i] = piles[i]
    for length in range(2, n + 1):
        for l in range(0, n - length + 1):
            r = l + length - 1
            d[l][r] = max(piles[l] - d[l + 1][r], piles[r] - d[l][r - 1])
    return d[0][n - 1]


# Chiến lược chẵn lẻ: người đi trước luôn lấy được mọi đống chỉ số chẵn, hoặc mọi đống chỉ số lẻ.
# Tổng lẻ nên hai nhóm không bằng nhau, người đi trước chọn nhóm lớn hơn và luôn thắng.
def stone_game(piles: list[int]) -> bool:
    return True


# 1140. Stone Game II: trạng thái (i, M), được lấy X đống đầu với 1 ≤ X ≤ 2M, rồi M = max(M, X).
# best(i, M) = số đá nhiều nhất người đang đi lấy được từ phần còn lại = suffix[i] − phần đối thủ lấy.
def stone_game_ii(piles: list[int]) -> int:
    n = len(piles)
    suffix = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        suffix[i] = suffix[i + 1] + piles[i]

    @lru_cache(maxsize=None)
    def best(i: int, m: int) -> int:
        if i + 2 * m >= n:
            return suffix[i]  # lấy được hết phần còn lại
        return max(suffix[i] - best(i + x, max(m, x)) for x in range(1, 2 * m + 1))

    return best(0, 1)


# ---------- Đáp án mẫu: minimax đầy đủ, không nhớ gì, tính điểm của từng người ----------

def brute_iii(values: list[int], i: int) -> tuple[int, int]:
    if i == len(values):
        return (0, 0)
    best = None
    taken = 0
    for k in range(1, 4):
        if i + k > len(values):
            break
        taken += values[i + k - 1]
        opp_me, opp_other = brute_iii(values, i + k)
        me, other = taken + opp_other, opp_me
        if best is None or me - other > best[0] - best[1]:
            best = (me, other)
    return best


def brute_i(piles: list[int], l: int, r: int) -> int:
    if l > r:
        return 0
    return max(piles[l] - brute_i(piles, l + 1, r), piles[r] - brute_i(piles, l, r - 1))


def brute_ii(piles: list[int], i: int, m: int) -> tuple[int, int]:
    if i == len(piles):
        return (0, 0)
    best = (-1, 0)
    taken = 0
    for x in range(1, 2 * m + 1):
        if i + x > len(piles):
            break
        taken += piles[i + x - 1]
        opp_me, opp_other = brute_ii(piles, i + x, max(m, x))
        if taken + opp_other > best[0]:
            best = (taken + opp_other, opp_me)
    return best


# ---------- Đếm số lời gọi: đệ quy trơn so với có nhớ ----------

calls = 0


def plain_iii(values: list[int], i: int) -> int:
    global calls
    calls += 1
    if i == len(values):
        return 0
    best = float("-inf")
    taken = 0
    for k in range(1, 4):
        if i + k > len(values):
            break
        taken += values[i + k - 1]
        best = max(best, taken - plain_iii(values, i + k))
    return best


def memo_iii(values: list[int], i: int, memo: dict[int, int]) -> int:
    global calls
    calls += 1
    if i == len(values):
        return 0
    if i in memo:
        return memo[i]
    best = float("-inf")
    taken = 0
    for k in range(1, 4):
        if i + k > len(values):
            break
        taken += values[i + k - 1]
        best = max(best, taken - memo_iii(values, i + k, memo))
    memo[i] = best
    return best


# ---------- Bộ sinh số giả ngẫu nhiên cố định (giống nhau ở mọi ngôn ngữ) ----------

seed = 12345


def rnd(mod: int) -> int:
    global seed
    seed = (seed * 48271) % 2147483647  # Park–Miller
    return seed % mod


ok = 0
total = 0


def check(cond: bool, label: str) -> None:
    global ok, total
    total += 1
    if cond:
        ok += 1
    else:
        print("SAI:", label)


# Ca viết tay
check(stone_game_iii([4, -2, 7, 1]) == "Alice", "III [4,-2,7,1]")
check(stone_game_iii([1, 2, 3, 7]) == "Bob", "III [1,2,3,7]")
check(stone_game_iii([-1, -2, -3]) == "Tie", "III [-1,-2,-3]")
check(stone_game_iii([-3]) == "Bob", "III [-3]")
check(stone_game_iii([6, 1, 1, 1, -9, 8]) == "Alice", "III [6,1,1,1,-9,8]")
check(stone_game([3, 9, 1, 2]) and stone_game_diff([3, 9, 1, 2]) > 0, "I [3,9,1,2]")
check(stone_game_diff([8, 1, 1, 7]) == 1, "I diff [8,1,1,7]")
check(stone_game_ii([5, 3, 4, 8, 2]) == 15, "II [5,3,4,8,2]")
check(stone_game_ii([7]) == 7, "II [7]")
check(stone_game_ii([1, 1, 100]) == 2, "II [1,1,100]")

# Ca ngẫu nhiên: so với minimax đầy đủ
for rnd_round in range(4):
    good = True
    for _ in range(200):
        n = 1 + rnd(12)
        v = [rnd(21) - 10 for _ in range(n)]
        a, b = brute_iii(v, 0)
        want = "Alice" if a > b else "Bob" if a < b else "Tie"
        if stone_game_iii(v) != want:
            good = False
    check(good, f"III ngẫu nhiên lượt {rnd_round}")
for rnd_round in range(4):
    good = True
    for _ in range(200):
        n = 2 * (1 + rnd(6))
        p = [1 + rnd(20) for _ in range(n)]
        if stone_game_diff(p) != brute_i(p, 0, n - 1):
            good = False
        if sum(p) % 2 == 1 and stone_game_diff(p) <= 0:
            good = False  # tổng lẻ thì người đi trước thắng
    check(good, f"I ngẫu nhiên lượt {rnd_round}")
for rnd_round in range(4):
    good = True
    for _ in range(200):
        n = 1 + rnd(12)
        p = [1 + rnd(30) for _ in range(n)]
        if stone_game_ii(p) != brute_ii(p, 0, 1)[0]:
            good = False
    check(good, f"II ngẫu nhiên lượt {rnd_round}")

# Đếm lời gọi trên 24 đống
big = [(i * 7) % 11 - 5 for i in range(24)]
calls = 0
plain_ans = plain_iii(big, 0)
plain_calls = calls
calls = 0
memo_ans = memo_iii(big, 0, {})
memo_calls = calls
check(plain_ans == memo_ans, "đệ quy trơn và có nhớ cùng kết quả")
print(f"24 đống, Stone Game III: đệ quy trơn {plain_calls} lời gọi, có nhớ {memo_calls} lời gọi")

print(f"{ok}/{total} ca đúng")
