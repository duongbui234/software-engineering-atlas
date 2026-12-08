# LeetCode 1094: Car Pooling. Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
# đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
def car_pooling_brute(trips: list[list[int]], capacity: int) -> bool:
    far = max(to for _, _, to in trips)
    for km in range(far):
        load = sum(p for p, frm, to in trips if frm <= km < to)
        if load > capacity:
            return False
    return True


# Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
# sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
def car_pooling_sweep(trips: list[list[int]], capacity: int) -> bool:
    events = []
    for p, frm, to in trips:
        events.append((frm, p))
        events.append((to, -p))
    events.sort()  # tuple so theo phần tử đầu, bằng nhau thì so phần tử sau: −p < +p
    load = 0
    for _, delta in events:
        load += delta
        if load > capacity:
            return False
    return True


# Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
# rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
def car_pooling(trips: list[list[int]], capacity: int) -> bool:
    diff = [0] * 1001
    for p, frm, to in trips:  # `from` là từ khóa của Python, phải đặt tên khác
        diff[frm] += p
        diff[to] -= p
    load = 0
    for d in diff:
        load += d
        if load > capacity:
            return False
    return True
# END SOLUTION


# ---- kiểm tra
cases = [
    ([[2, 1, 5], [3, 5, 7]], 3, True),
    ([[2, 1, 5], [3, 4, 7]], 4, False),
    ([[2, 1, 5], [3, 4, 7]], 5, True),
    ([[5, 0, 1000]], 5, True),
    ([[5, 0, 1000]], 4, False),
    ([[3, 2, 7], [3, 7, 9], [8, 3, 9]], 11, True),
    ([[9, 0, 1], [3, 3, 7]], 4, False),
    ([[1, 1, 2], [1, 1, 2], [1, 1, 2]], 3, True),
    ([[1, 1, 2], [1, 1, 2], [1, 1, 2]], 2, False),
]
ok = 0
for trips, cap, expected in cases:
    got = [car_pooling_brute(trips, cap), car_pooling_sweep(trips, cap), car_pooling(trips, cap)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {trips}, cap={cap}: {got}")

# Ca 10: 300 bộ chuyến ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(300):
    trips = []
    k = 1 + rand(6)
    for _ in range(k):
        frm = rand(20)
        trips.append([1 + rand(5), frm, frm + 1 + rand(10)])
    cap = 1 + rand(12)
    a = car_pooling_brute(trips, cap)
    if car_pooling_sweep(trips, cap) != a or car_pooling(trips, cap) != a:
        agree = False
        print(f"lệch ở {trips}, cap={cap}")
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
