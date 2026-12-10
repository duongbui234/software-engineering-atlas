# Ga ARR-11: quét mảng và chuỗi. Hai bài, một cách nghĩ: biết trước mỗi ô kết quả lấy từ đâu, và dừng đọc ngay khi đã đủ.
import random

compares = 0  # số lần so hai ký tự


# 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
# Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
def longest_common_prefix(strs: list[str]) -> str:
    global compares
    first = strs[0]
    for c, ch in enumerate(first):
        for s in strs[1:]:
            if c == len(s):
                return first[:c]  # chuỗi này đã hết
            compares += 1
            if s[c] != ch:
                return first[:c]  # vị trí khác nhau đầu tiên
    return first  # chuỗi đầu là tiền tố của mọi chuỗi


# Quét ngang: giữ một tiền tố ứng viên, thu hẹp nó với từng chuỗi lần lượt.
def lcp_horizontal(strs: list[str]) -> str:
    global compares
    prefix = strs[0]
    for s in strs[1:]:
        if not prefix:
            break
        j = 0
        while j < len(prefix) and j < len(s):
            compares += 1
            if prefix[j] != s[j]:
                break
            j += 1
        prefix = prefix[:j]
    return prefix


# Sắp xếp rồi chỉ so chuỗi nhỏ nhất với chuỗi lớn nhất theo thứ tự từ điển.
def lcp_sorted(strs: list[str]) -> str:
    a, b = min(strs), max(strs)
    j = 0
    while j < len(a) and j < len(b) and a[j] == b[j]:
        j += 1
    return a[:j]


# 1929. Concatenation of Array: ánh xạ chỉ số. Cấp phát trước 2n ô, ô i và ô i + n đều lấy nums[i].
def get_concatenation(nums: list[int]) -> list[int]:
    n = len(nums)
    ans = [0] * (2 * n)
    for i, x in enumerate(nums):
        ans[i] = x
        ans[i + n] = x
    return ans


# Đáp án mẫu: thử từng độ dài L, kiểm mọi chuỗi có bắt đầu bằng L ký tự đầu của chuỗi đầu không.
def lcp_brute(strs: list[str]) -> str:
    best = ""
    for L in range(len(strs[0]) + 1):
        p = strs[0][:L]
        if all(s.startswith(p) for s in strs):
            best = p
        else:
            break
    return best


ok = 0
total = 0


def check(cond: bool, name: str) -> None:
    global ok, total
    total += 1
    if cond:
        ok += 1
    else:
        print("SAI:", name)


def lcp_all(strs: list[str], want: str) -> bool:
    return all(f(strs) == want for f in (longest_common_prefix, lcp_horizontal, lcp_sorted, lcp_brute))


# Ca viết tay cho bài 14.
check(lcp_all(["interview", "internet", "interval"], "inter"), "inter")
check(lcp_all(["mango", "melon", "mint"], "m"), "m")
check(lcp_all(["solo"], "solo"), "một chuỗi")
check(lcp_all(["", "abc"], ""), "chuỗi rỗng")
check(lcp_all(["abc", "abc"], "abc"), "hai chuỗi giống nhau")
check(lcp_all(["ab", "a"], "a"), "chuỗi ngắn nhất hết trước")
check(lcp_all(["xyz", "abc"], ""), "khác ngay ký tự đầu")

# Ca viết tay cho bài 1929.
check(get_concatenation([4, 9]) == [4, 9, 4, 9], "[4, 9]")
check(get_concatenation([7]) == [7, 7], "một phần tử")
check(get_concatenation([3, 3, 1000, 1]) == [3, 3, 1000, 1, 3, 3, 1000, 1], "có số trùng")

# 10 lượt ngẫu nhiên cho bài 14: mỗi lượt 200 bộ chuỗi trên bảng chữ {a, b}, so với đáp án mẫu.
for t in range(10):
    good = True
    for _ in range(200):
        strs = ["".join(random.choice("ab") for _ in range(random.randrange(7))) for _ in range(1 + random.randrange(5))]
        if not lcp_all(strs, lcp_brute(strs)):
            good = False
    check(good, f"ngẫu nhiên bài 14, lượt {t + 1}")

# 5 lượt ngẫu nhiên cho bài 1929, so với nums + nums.
for t in range(5):
    good = True
    for _ in range(200):
        nums = [1 + random.randrange(1000) for _ in range(1 + random.randrange(50))]
        if get_concatenation(nums) != nums + nums:
            good = False
    check(good, f"ngẫu nhiên bài 1929, lượt {t + 1}")

# Đếm số lần so ký tự: 1000 chuỗi dài 1000, 999 chuỗi đầu giống hệt nhau, chuỗi cuối khác ngay ký tự đầu.
long = "a" * 1000
strs = [long] * 999 + ["b" + "a" * 999]
compares = 0
longest_common_prefix(strs)
vertical = compares
compares = 0
lcp_horizontal(strs)
horizontal = compares
print("1000 chuỗi dài 1000, chỉ chuỗi cuối khác ở ký tự đầu:")
print(f"quét dọc: {vertical} lần so ký tự")
print(f"quét ngang: {horizontal} lần so ký tự")
check(vertical == 999 and horizontal == 998001, "đếm số lần so")

print(f"{ok}/{total} ca đúng")
