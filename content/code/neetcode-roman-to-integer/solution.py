# LeetCode 13: Roman to Integer. Chạy: python3 solution.py

# BEGIN SOLUTION
VALUE = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}

# Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
# Chỉ làm được vì đề chặn giá trị ở 3999.
PAIRS = [
    (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
    (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
]


def int_to_roman(n: int) -> str:
    out = []
    for v, sym in PAIRS:
        while n >= v:
            out.append(sym)
            n -= v
    return "".join(out)


_table: dict[str, int] = {}


def roman_to_int_table(s: str) -> int:
    if not _table:
        for n in range(1, 4000):
            _table[int_to_roman(n)] = n
    return _table.get(s, -1)


# Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
# thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
SUBTRACTIVE = {"IV": 4, "IX": 9, "XL": 40, "XC": 90, "CD": 400, "CM": 900}


def roman_to_int_pairs(s: str) -> int:
    total, i = 0, 0
    while i < len(s):
        pair = SUBTRACTIVE.get(s[i:i + 2])
        if pair is not None:
            total += pair
            i += 2
        else:
            total += VALUE[s[i]]
            i += 1
    return total


# Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
def roman_to_int(s: str) -> int:
    total = 0
    for i, ch in enumerate(s):
        v = VALUE[ch]
        if i + 1 < len(s) and v < VALUE[s[i + 1]]:
            total -= v
        else:
            total += v
    return total
# END SOLUTION


# ---- kiểm tra
cases = [
    ("I", 1),
    ("IV", 4),
    ("IX", 9),
    ("XLII", 42),
    ("CDXLIV", 444),
    ("DCCCXC", 890),
    ("MMXXVI", 2026),
    ("MMMCMXCIX", 3999),
]
ok = 0
for s, expected in cases:
    got = [roman_to_int_table(s), roman_to_int_pairs(s), roman_to_int(s)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {s}: {got}")
# Ca 9: mọi số từ 1 tới 3999, viết sang La Mã rồi đọc lại bằng cả ba cách.
round_trip = True
for n in range(1, 4000):
    s = int_to_roman(n)
    if roman_to_int_table(s) != n or roman_to_int_pairs(s) != n or roman_to_int(s) != n:
        round_trip = False
        print(f"lệch ở {n} = {s}")
if round_trip:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
