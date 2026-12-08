# LeetCode 67: Add Binary. Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
# Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
# Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
def add_binary_rounds(a: str, b: str) -> str:
    size = max(len(a), len(b)) + 1  # tổng dài thêm tối đa một bit
    # mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
    x = [0] * size
    y = [0] * size
    for i, ch in enumerate(reversed(a)):
        x[i] = int(ch)
    for i, ch in enumerate(reversed(b)):
        y[i] = int(ch)
    while any(y):
        total = [x[i] ^ y[i] for i in range(size)]
        carry = [0] + [x[i] & y[i] for i in range(size - 1)]
        x, y = total, carry
    top = size - 1
    while top > 0 and x[top] == 0:  # bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
        top -= 1
    return "".join(str(x[i]) for i in range(top, -1, -1))


# Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
# ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
def add_binary(a: str, b: str) -> str:
    out = []
    i, j, carry = len(a) - 1, len(b) - 1, 0
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += ord(a[i]) - 48  # '0' có mã 48
            i -= 1
        if j >= 0:
            total += ord(b[j]) - 48
            j -= 1
        out.append("1" if total & 1 else "0")
        carry = total >> 1
    return "".join(reversed(out))
# END SOLUTION


# ---- kiểm tra
ones70 = "1" * 70
cases = [
    ("0", "0", "0"),
    ("1", "1", "10"),
    ("110", "11", "1001"),
    ("1", "111", "1000"),
    ("1111", "1111", "11110"),
    ("100", "1", "101"),
    ("0", "1011", "1011"),
    (ones70, "1", "1" + "0" * 70),  # 71 bit: vượt mọi kiểu số nguyên 64 bit
]
ok = 0
for a, b, expected in cases:
    got = [add_binary_rounds(a, b), add_binary(a, b)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {a} + {b}: {got}")

# Ca 9: 300 cặp ngẫu nhiên dài tới 80 bit (bộ sinh Park-Miller cố định).
# Hai cách phải khớp nhau và khớp phép cộng số nguyên không giới hạn của Python.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


def random_binary() -> str:
    length = 1 + rand(80)
    if length == 1:
        return str(rand(2))
    return "1" + "".join(str(rand(2)) for _ in range(length - 1))


agree = True
for _ in range(300):
    a = random_binary()
    b = random_binary()
    want = bin(int(a, 2) + int(b, 2))[2:]
    if add_binary_rounds(a, b) != want or add_binary(a, b) != want:
        agree = False
        print(f"lệch ở {a} + {b}")
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
