# LeetCode 473: Matchsticks to Square. Chạy: python3 solution.py
# BEGIN SOLUTION
def side_length(sticks: list[int]) -> int:
    """Ba phép loại sớm: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh."""
    if len(sticks) < 4:
        return -1
    perimeter = sum(sticks)
    if perimeter % 4:
        return -1
    side = perimeter // 4
    return -1 if max(sticks) > side else side


# Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
def naive(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    length = [0, 0, 0, 0]

    def place(i: int) -> bool:
        if i == len(sticks):
            return True  # chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
        for s in range(4):
            if length[s] + sticks[i] > side:
                continue
            length[s] += sticks[i]
            if place(i + 1):
                return True
            length[s] -= sticks[i]  # gỡ lựa chọn
        return False

    return place(0)


# Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
def pruned(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    xs = sorted(sticks, reverse=True)
    length = [0, 0, 0, 0]

    def place(i: int) -> bool:
        if i == len(xs):
            return True
        for s in range(4):
            if length[s] + xs[i] > side:
                continue
            if s > 0 and length[s] == length[s - 1]:
                continue  # cùng độ dài với cạnh trước: nhánh y hệt
            length[s] += xs[i]
            if place(i + 1):
                return True
            length[s] -= xs[i]
            if length[s] == 0:
                break  # một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
        return False

    return place(0)


# Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
def by_mask(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    n = len(sticks)
    full = (1 << n) - 1
    dead = bytearray(1 << n)

    # cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
    def fill(mask: int, cur: int) -> bool:
        if mask == full:
            return True
        if dead[mask]:
            return False
        for i in range(n):
            if mask >> i & 1 or cur + sticks[i] > side:
                continue
            nxt = 0 if cur + sticks[i] == side else cur + sticks[i]
            if fill(mask | 1 << i, nxt):
                return True
        dead[mask] = 1
        return False

    return fill(0, 0)


# Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
def subset_dp(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    n = len(sticks)
    dp = [-1] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] < 0:
            continue
        for i in range(n):
            if mask >> i & 1:
                continue
            s = dp[mask] + sticks[i]
            if s <= side:
                dp[mask | 1 << i] = s % side
    return dp[-1] == 0
# END SOLUTION

import random


def reference(sticks: list[int]) -> bool:
    """Thử mọi cách gán mỗi que vào một trong 4 cạnh, chỉ dùng cho n nhỏ."""
    perimeter = sum(sticks)
    if len(sticks) < 4 or perimeter % 4:
        return False
    for code in range(4 ** len(sticks)):
        length = [0] * 4
        c = code
        for x in sticks:
            length[c % 4] += x
            c //= 4
        if all(l == perimeter // 4 for l in length):
            return True
    return False


def cut(total: int, parts: int) -> list[int]:
    """Cắt một cạnh dài total thành parts que, mỗi que dài ít nhất 1."""
    pieces, left = [], total
    for p in range(1, parts):
        x = random.randint(1, left - (parts - p))
        pieces.append(x)
        left -= x
    return pieces + [left]


if __name__ == "__main__":
    methods = [naive, pruned, by_mask, subset_dp]
    ok = total = 0
    hand = [
        ([3, 3, 2, 2, 2, 2, 1, 1], True),
        ([4, 4, 4], False),
        ([5, 5, 5, 5, 1], False),
        ([8, 1, 1, 1, 1, 4, 4], False),
        ([2, 2, 2, 2, 2, 2], False),
        ([100000000] * 4, True),
    ]
    for sticks, want in hand:
        total += 1
        bad = [f.__name__ for f in methods if f(sticks) != want]
        if not bad and reference(sticks) == want:
            ok += 1
        else:
            print("sai:", sticks, bad)
    for _ in range(10):  # 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
        total += 1
        good = True
        for _ in range(300):
            sticks = [random.randint(1, 6) for _ in range(random.randint(1, 8))]
            want = reference(sticks)
            if any(f(sticks) != want for f in methods):
                good = False
                print("sai:", sticks)
                break
        ok += good
    for _ in range(2):  # 2 lượt bộ lớn n = 15: ba cách nhanh phải khớp nhau
        total += 1
        good = True
        for t in range(20):
            built = t % 2 == 0
            if built:
                sticks = [x for parts in (4, 4, 4, 3) for x in cut(60, parts)]
                random.shuffle(sticks)
            else:
                sticks = [random.randint(1, 100) for _ in range(15)]
            a, b, c = pruned(sticks), by_mask(sticks), subset_dp(sticks)
            if a != b or b != c or (built and not a):
                good = False
                print("sai:", sticks)
                break
        ok += good
    print(f"{ok}/{total} ca đúng")
