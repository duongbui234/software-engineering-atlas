# LeetCode 860: Lemonade Change. Chạy: python3 solution.py
# BEGIN SOLUTION
# Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
def brute_force(bills: list[int]) -> bool:
    def go(i: int, fives: int, tens: int) -> bool:
        if i == len(bills):
            return True
        b = bills[i]
        if b == 5:
            return go(i + 1, fives + 1, tens)
        if b == 10:
            return fives > 0 and go(i + 1, fives - 1, tens + 1)
        return (tens > 0 and fives > 0 and go(i + 1, fives - 1, tens - 1)) or \
            (fives >= 3 and go(i + 1, fives - 3, tens))
    return go(0, 0, 0)


# Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
def lemonade_change_states(bills: list[int]) -> bool:
    states = {(0, 0)}  # tuple băm được, dùng thẳng làm phần tử của set
    for b in bills:
        nxt = set()
        for f, t in states:
            if b == 5:
                nxt.add((f + 1, t))
            elif b == 10:
                if f > 0:
                    nxt.add((f - 1, t + 1))
            else:
                if t > 0 and f > 0:
                    nxt.add((f - 1, t - 1))
                if f >= 3:
                    nxt.add((f - 3, t))
        if not nxt:
            return False
        states = nxt
    return True


# Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
def lemonade_change(bills: list[int]) -> bool:
    fives = tens = 0  # tờ 20 không bao giờ dùng để thối, nên không cần đếm
    for b in bills:
        if b == 5:
            fives += 1
        elif b == 10:
            if fives == 0:
                return False
            fives -= 1
            tens += 1
        elif tens > 0 and fives > 0:
            tens -= 1
            fives -= 1
        elif fives >= 3:
            fives -= 3
        else:
            return False
    return True
# END SOLUTION


# ---- kiểm tra
if __name__ == "__main__":
    import random

    cases = [
        ([5, 5, 5, 10, 20], True),
        ([5, 5, 10, 10, 20], False),  # tổng tiền đủ 20 nhưng không có tờ 5 nào
        ([10], False),
        ([20], False),
        ([5, 5, 5, 10, 5, 20, 10], True),  # ưu tiên 5 + 5 + 5 sẽ ra False
        ([5, 5, 5, 5, 20, 20, 5, 5, 20, 5], False),
        ([5, 10, 5, 20], True),
    ]
    ok = 0
    for bills, expected in cases:
        got = [brute_force(bills), lemonade_change_states(bills), lemonade_change(bills)]
        if all(v == expected for v in got):
            ok += 1
        else:
            print(f"sai ở {bills}: {got}")
    # Ca 8: 300 dãy ngẫu nhiên nhỏ, ba cách khớp nhau.
    rng = random.Random(11)
    agree = True
    for _ in range(300):
        bills = [rng.choice([5, 5, 10, 20]) for _ in range(rng.randint(1, 14))]
        r = brute_force(bills)
        if lemonade_change_states(bills) != r or lemonade_change(bills) != r:
            agree = False
    ok += agree
    # Ca 9: 100.000 khách theo mẫu 5, 5, 10, 20 lặp lại: luôn thối được.
    big = [5, 5, 10, 20] * 25000
    ok += lemonade_change(big) and lemonade_change_states(big)
    print(f"{ok}/{len(cases) + 2} ca đúng")
