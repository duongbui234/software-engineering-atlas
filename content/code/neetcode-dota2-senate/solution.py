# LeetCode 649: Dota2 Senate. Chạy: python3 solution.py
from collections import deque


# BEGIN SOLUTION
# Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
# đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
def predict_party_victory_brute(senate: str) -> str:
    n = len(senate)
    alive = [True] * n
    radiant = senate.count("R")
    dire = n - radiant
    i = 0
    while True:
        if alive[i]:
            mine = senate[i]
            if (dire if mine == "R" else radiant) == 0:
                return "Radiant" if mine == "R" else "Dire"
            j = (i + 1) % n
            while not alive[j] or senate[j] == mine:
                j = (j + 1) % n
            alive[j] = False
            if mine == "R":
                dire -= 1
            else:
                radiant -= 1
        i = (i + 1) % n


# Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
# rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
def predict_party_victory(senate: str) -> str:
    n = len(senate)
    r = deque(i for i, ch in enumerate(senate) if ch == "R")
    d = deque(i for i, ch in enumerate(senate) if ch == "D")
    while r and d:
        a, b = r.popleft(), d.popleft()  # deque: lấy đầu O(1), list.pop(0) là O(n)
        if a < b:
            r.append(a + n)
        else:
            d.append(b + n)
    return "Radiant" if r else "Dire"
# END SOLUTION


# ---- kiểm tra
cases = [
    ("R", "Radiant"),
    ("D", "Dire"),
    ("RD", "Radiant"),
    ("RDD", "Dire"),
    ("RRDDD", "Radiant"),
    ("DDRRR", "Dire"),
    ("DRRDRDRDDRD", "Dire"),
    ("R" * 5000 + "D" * 5000, "Radiant"),
]
ok = 0
for s, expected in cases:
    got = [predict_party_victory_brute(s), predict_party_victory(s)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {s[:20]}: {got}")
# Ca 9: 300 chuỗi ngẫu nhiên (bộ sinh Park-Miller cố định), hai cách khớp nhau.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(300):
    length = 1 + rand(14)
    s = "".join("R" if rand(2) == 0 else "D" for _ in range(length))
    if predict_party_victory_brute(s) != predict_party_victory(s):
        agree = False
        print(f"lệch ở {s}")
ok += agree
print(f"{ok}/{len(cases) + 1} ca đúng")
