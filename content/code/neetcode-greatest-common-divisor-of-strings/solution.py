# LeetCode 1071: Greatest Common Divisor of Strings. Chạy: python3 solution.py
# BEGIN SOLUTION
from math import gcd


# Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
# và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
def gcd_of_strings_brute(str1: str, str2: str) -> str:
    for k in range(min(len(str1), len(str2)), 0, -1):
        if len(str1) % k or len(str2) % k:
            continue
        base = str1[:k]
        if base * (len(str1) // k) == str1 and base * (len(str2) // k) == str2:
            return base
    return ""


# Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
# cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
def gcd_of_strings_euclid(str1: str, str2: str) -> str:
    a, b = str1, str2
    while a and b:
        if len(a) < len(b):
            a, b = b, a
        if not a.startswith(b):
            return ""
        a = a[len(b):]
    return a or b


# Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
# Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
def gcd_of_strings(str1: str, str2: str) -> str:
    if str1 + str2 != str2 + str1:
        return ""
    return str1[: gcd(len(str1), len(str2))]
# END SOLUTION


# ---- kiểm tra
cases = [
    ("ABCABC", "ABC", "ABC"),
    ("ABABAB", "ABAB", "AB"),
    ("LEET", "CODE", ""),
    ("A", "A", "A"),
    ("AAAA", "AA", "AA"),
    ("ABAB", "ABA", ""),
    ("TAUXX" * 5, "TAUXX" * 9, "TAUXX"),
    ("ABCDEF", "ABC", ""),
    ("AB", "ABAB", "AB"),
    ("ABCABCABC", "ABCABC", "ABC"),
]
ok = 0
for s1, s2, expected in cases:
    got = [gcd_of_strings_brute(s1, s2), gcd_of_strings_euclid(s1, s2), gcd_of_strings(s1, s2)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {s1}, {s2}: {got}")
# Ca 11: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định): lặp cùng một gốc,
# một phần ba số cặp bị đổi một chữ trong chuỗi thứ hai. Ba cách phải khớp nhau.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(300):
    base = "".join("AB"[rand(2)] for _ in range(1 + rand(3)))
    s1 = base * (1 + rand(6))
    s2 = base * (1 + rand(6))
    if rand(3) == 0:
        i = rand(len(s2))
        s2 = s2[:i] + ("B" if s2[i] == "A" else "A") + s2[i + 1:]
    a = gcd_of_strings_brute(s1, s2)
    if gcd_of_strings_euclid(s1, s2) != a or gcd_of_strings(s1, s2) != a:
        agree = False
        print(f"lệch ở {s1}, {s2}")
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
