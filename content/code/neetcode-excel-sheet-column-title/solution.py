# LeetCode 168: Excel Sheet Column Title. Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
# Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
def convert_to_title_count(n: int) -> str:
    s = [0]  # 0 là A, 25 là Z
    for _ in range(1, n):
        i = len(s) - 1
        while i >= 0 and s[i] == 25:
            s[i] = 0
            i -= 1
        if i < 0:
            s.insert(0, 0)  # ZZ…Z → AA…A, thêm một chữ ở đầu
        else:
            s[i] += 1
    return "".join(chr(65 + d) for d in s)


# Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
# Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
def convert_to_title(n: int) -> str:
    out = []
    while n > 0:
        n, r = divmod(n - 1, 26)  # Z là 26: divmod(25, 26) = (0, 25) → "Z", dừng
        out.append(chr(65 + r))
    return "".join(reversed(out))


# Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
def title_to_number(title: str) -> int:
    n = 0
    for ch in title:
        n = n * 26 + (ord(ch) - 64)
    return n
# END SOLUTION


# ---- kiểm tra
cases = [
    (1, "A"),
    (26, "Z"),
    (27, "AA"),
    (28, "AB"),
    (52, "AZ"),
    (701, "ZY"),
    (702, "ZZ"),
    (703, "AAA"),
    (18278, "ZZZ"),
    (2147483647, "FXSHRXW"),
]
ok = 0
for n, expected in cases:
    got = convert_to_title(n)
    count = convert_to_title_count(n) if n <= 20000 else got  # cách 1 quá chậm với n lớn
    if got == expected and count == expected:
        ok += 1
    else:
        print(f"sai ở {n}: {got} {count}")
# Ca 11: với n = 1..5000, cách 1 và cách 2 cho cùng tên cột.
agree = all(convert_to_title_count(n) == convert_to_title(n) for n in range(1, 5001))
if agree:
    ok += 1
else:
    print("cách 1 và cách 2 lệch nhau")
# Ca 12: 300 số ngẫu nhiên (bộ sinh Park-Miller cố định), đổi đi rồi đổi về.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


round_trip = True
for _ in range(300):
    n = 1 + rand(2147483647)
    if title_to_number(convert_to_title(n)) != n:
        round_trip = False
        print(f"khứ hồi sai ở {n}")
if round_trip:
    ok += 1
print(f"{ok}/{len(cases) + 2} ca đúng")
