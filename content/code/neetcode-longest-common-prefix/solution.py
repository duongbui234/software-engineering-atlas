# LeetCode 14: Longest Common Prefix. Chạy: python3 solution.py
# BEGIN SOLUTION
# Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
def horizontal(strs: list[str]) -> str:
    first = strs[0]
    k = len(first)
    for s in strs[1:]:
        if k == 0:
            break
        i = 0
        while i < k and i < len(s) and s[i] == first[i]:
            i += 1
        k = i
    return first[:k]


# Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
def vertical(strs: list[str]) -> str:
    first = strs[0]
    for i, c in enumerate(first):
        for s in strs[1:]:
            # i == len(s): chuỗi s đã hết, không đọc ra ngoài chuỗi.
            if i == len(s) or s[i] != c:
                return first[:i]
    return first


def common_of_two(a: str, b: str) -> str:
    i = 0
    while i < len(a) and i < len(b) and a[i] == b[i]:
        i += 1
    return a[:i]


# Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
def by_sorting(strs: list[str]) -> str:
    # min và max cho đúng hai chuỗi đó mà không cần sắp cả danh sách.
    return common_of_two(min(strs), max(strs))


# Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
def divide_conquer(strs: list[str], lo: int = 0, hi: int | None = None) -> str:
    if hi is None:
        hi = len(strs) - 1
    if lo == hi:
        return strs[lo]
    mid = (lo + hi) // 2
    return common_of_two(divide_conquer(strs, lo, mid), divide_conquer(strs, mid + 1, hi))


# Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
def all_share_prefix(strs: list[str], length: int) -> bool:
    p = strs[0][:length]
    return all(s.startswith(p) for s in strs)


def binary_search(strs: list[str]) -> str:
    lo, hi = 0, min(len(s) for s in strs)  # đáp án luôn nằm trong [lo, hi]
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if all_share_prefix(strs, mid):
            lo = mid
        else:
            hi = mid - 1
    return strs[0][:lo]


# Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
def by_trie(strs: list[str]) -> str:
    END = "$"  # khóa đánh dấu "có chuỗi kết thúc ở đây"; chuỗi chỉ có chữ thường nên không trùng
    root: dict = {}
    for s in strs:
        node = root
        for c in s:
            node = node.setdefault(c, {})
        node[END] = True
    out = []
    node = root
    while len(node) == 1 and END not in node:
        (c, child), = node.items()
        out.append(c)
        node = child
    return "".join(out)
# END SOLUTION


# Đáp án mẫu: thử mọi độ dài từ chuỗi ngắn nhất trở xuống.
def reference(strs: list[str]) -> str:
    for length in range(min(len(s) for s in strs), 0, -1):
        p = strs[0][:length]
        if all(s.startswith(p) for s in strs):
            return p
    return ""


methods = [horizontal, vertical, by_sorting, divide_conquer, binary_search, by_trie]

cases = [
    (["interview", "internet", "interval"], "inter"),
    (["apple", "banana", "cherry"], ""),
    (["solo"], "solo"),
    (["", "abc"], ""),
    (["prefix", "pre", "prepare"], "pre"),  # chuỗi đầu dài hơn đáp án và dài hơn "pre"
    (["same", "same", "same"], "same"),
    (["a", "b"], ""),
    (["", ""], ""),
]

seed = 14


def rand(n: int) -> int:
    global seed
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed % n


def word(alphabet: str, length: int) -> str:
    return "".join(alphabet[rand(len(alphabet))] for _ in range(length))


for _ in range(12):
    prefix = word("ab", rand(7))
    strs = [prefix + word("abc", rand(6)) for _ in range(1 + rand(8))]
    cases.append((strs, reference(strs)))

ok = 0
for strs, want in cases:
    bad = [f.__name__ for f in methods if f(strs) != want]
    if not bad and reference(strs) == want:
        ok += 1
    else:
        print("sai:", strs, ", ".join(bad))

print(f"{ok}/{len(cases)} ca đúng")
