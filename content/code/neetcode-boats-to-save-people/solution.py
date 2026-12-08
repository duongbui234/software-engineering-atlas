# LeetCode 881: Boats to Save People. Chạy: python3 solution.py
# BEGIN SOLUTION
# Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
def brute_force(people: list[int], limit: int) -> int:
    if not people:
        return 0
    first, rest = people[0], people[1:]
    best = 1 + brute_force(rest, limit)  # đi một mình
    for j, w in enumerate(rest):
        if first + w <= limit:
            best = min(best, 1 + brute_force(rest[:j] + rest[j + 1:], limit))
    return best


# Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
# và kéo theo người nhẹ nhất nếu vừa tải.
def num_rescue_boats(people: list[int], limit: int) -> int:
    p = sorted(people)  # không sửa danh sách của người gọi
    i, j = 0, len(p) - 1
    boats = 0
    while i <= j:
        if p[i] + p[j] <= limit:
            i += 1  # người nhẹ nhất đi chung
        j -= 1  # người nặng nhất luôn đi
        boats += 1
    return boats


# Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
def num_rescue_boats_counting(people: list[int], limit: int) -> int:
    count = [0] * (limit + 1)
    for w in people:
        count[w] += 1
    lo, hi = 1, limit
    left = len(people)
    boats = 0
    while left > 0:
        while count[hi] == 0:
            hi -= 1
        count[hi] -= 1  # người nặng nhất còn lại
        left -= 1
        boats += 1
        if left == 0:
            break
        while count[lo] == 0:
            lo += 1
        if lo + hi <= limit:  # người nhẹ nhất còn lại đi chung
            count[lo] -= 1
            left -= 1
    return boats
# END SOLUTION


# ---- kiểm tra
if __name__ == "__main__":
    import random

    cases = [
        ([1, 2], 3, 1),
        ([3, 2, 2, 1], 3, 3),
        ([3, 5, 3, 4], 5, 4),
        ([5], 5, 1),
        ([1, 1, 2, 2], 3, 2),  # ghép hai người nhẹ liền nhau thì ra 3
        ([2, 2, 2, 2], 4, 2),
        ([10, 9, 2, 1], 11, 2),
    ]
    ok = 0
    for people, limit, expected in cases:
        got = [brute_force(people, limit), num_rescue_boats(people, limit), num_rescue_boats_counting(people, limit)]
        if all(v == expected for v in got):
            ok += 1
        else:
            print(f"sai ở {people}, limit={limit}: {got}")
    # Ca 8: 300 mảng ngẫu nhiên nhỏ, ba cách khớp nhau.
    rng = random.Random(7)
    agree = True
    for _ in range(300):
        limit = rng.randint(1, 12)
        people = [rng.randint(1, limit) for _ in range(rng.randint(1, 8))]
        r = brute_force(people, limit)
        if num_rescue_boats(people, limit) != r or num_rescue_boats_counting(people, limit) != r:
            agree = False
    ok += agree
    # Ca 9: 50.000 người, limit 30.000: cách 2 và cách 3 khớp nhau.
    big = [rng.randint(1, 30000) for _ in range(50000)]
    ok += num_rescue_boats(big, 30000) == num_rescue_boats_counting(big, 30000)
    print(f"{ok}/{len(cases) + 2} ca đúng")
