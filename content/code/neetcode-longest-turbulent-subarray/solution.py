# LeetCode 978: Longest Turbulent Subarray. Chạy: python3 solution.py
# BEGIN SOLUTION
# So sánh hai số: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
def cmp(a: int, b: int) -> int:
    return (a > b) - (a < b)


# Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
def brute_force(arr: list[int]) -> int:
    n = len(arr)
    best = 1
    for i in range(n):
        for j in range(i + 1, n):
            c = cmp(arr[j], arr[j - 1])
            if c == 0:
                break  # hai số bằng nhau thì không có chiều nào
            if j >= i + 2 and c == cmp(arr[j - 1], arr[j - 2]):
                break  # cùng chiều với cặp trước
            best = max(best, j - i + 1)
    return best


# Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
def up_down(arr: list[int]) -> int:
    up = down = best = 1
    for i in range(1, len(arr)):
        if arr[i] > arr[i - 1]:
            up, down = down + 1, 1  # bước lên nối sau một đoạn kết thúc bằng bước xuống
        elif arr[i] < arr[i - 1]:
            up, down = 1, up + 1
        else:
            up = down = 1  # bằng nhau: không đoạn nào vượt qua được chỗ này
        best = max(best, up, down)
    return best


# Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
def max_turbulence_size(arr: list[int]) -> int:
    start = 0
    best = 1
    for i in range(1, len(arr)):
        c = cmp(arr[i], arr[i - 1])
        if c == 0:
            start = i  # gãy ở chính i: đoạn mới chỉ có arr[i]
        elif i >= 2 and c == cmp(arr[i - 1], arr[i - 2]):
            start = i - 1  # cùng chiều: giữ cặp cuối
        best = max(best, i - start + 1)
    return best
# END SOLUTION


# ---- kiểm tra
cases = [
    ([9, 4, 2, 10, 7, 8, 8, 1, 9], 5),
    ([4, 8, 12, 16], 2),
    ([100], 1),
    ([5, 5, 5], 1),
    ([2, 2, 1], 2),
    ([0, 1, 0, 1, 0, 1], 6),
    ([1000000000, 0, 1000000000, 0], 4),
]
ok = 0
for arr, expected in cases:
    got = [brute_force(arr), up_down(arr), max_turbulence_size(arr)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {arr}: {got}")
# Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
seed = 12345


def rand() -> int:
    global seed
    seed = seed * 48271 % 2147483647  # Park-Miller
    return seed


agree = True
for _ in range(500):
    n = 1 + rand() % 12
    arr = [rand() % 4 for _ in range(n)]
    r = brute_force(arr)
    if up_down(arr) != r or max_turbulence_size(arr) != r:
        agree = False
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
