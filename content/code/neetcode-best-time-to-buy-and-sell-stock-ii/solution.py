# LeetCode 122: Best Time to Buy and Sell Stock II. Chạy: python3 solution.py
# BEGIN SOLUTION
# Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
def max_profit_brute(prices: list[int]) -> int:
    def go(day: int, holding: bool) -> int:
        if day == len(prices):
            return 0
        skip = go(day + 1, holding)
        act = prices[day] + go(day + 1, False) if holding else -prices[day] + go(day + 1, True)
        return max(skip, act)

    return go(0, False)


# Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
def max_profit_states(prices: list[int]) -> int:
    hold = -prices[0]  # lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
    cash = 0  # lời tốt nhất nếu cuối ngày tay không
    for price in prices:
        hold, cash = max(hold, cash - price), max(cash, hold + price)
    return cash


# Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
def max_profit_greedy(prices: list[int]) -> int:
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))
# END SOLUTION


# ---- kiểm tra
runs = [max_profit_brute, max_profit_states, max_profit_greedy]
cases = [
    ([3, 8, 2, 6, 7, 1], 10),
    ([9, 7, 4, 1], 0),
    ([1, 2, 3, 4, 5, 6], 5),
    ([5], 0),
    ([0, 0, 0], 0),
    ([2, 1, 2, 0, 1], 2),
]
ok = 0
for prices, expected in cases:
    if all(run(prices) == expected for run in runs):
        ok += 1
    else:
        print("sai:", prices)

# Đối chiếu ba cách trên 300 mảng ngẫu nhiên (Park–Miller).
seed = 2026


def rand(k: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % k


agree = True
for _ in range(300):
    prices = [rand(21) for _ in range(1 + rand(12))]
    want = max_profit_brute(prices)
    if max_profit_states(prices) != want or max_profit_greedy(prices) != want:
        agree = False
ok += agree
if not agree:
    print("sai: ngẫu nhiên")

# 30 000 ngày xen kẽ 0 và 10 000: lời lớn nhất 15 000 · 10 000.
zigzag = [0 if i % 2 == 0 else 10000 for i in range(30000)]
if max_profit_states(zigzag) == 150000000 and max_profit_greedy(zigzag) == 150000000:
    ok += 1
else:
    print("sai: 30 000 ngày")
print(f"{ok}/{len(cases) + 2} ca đúng")
