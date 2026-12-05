# LeetCode 140: Word Break II. Chạy: python3 solution.py
# BEGIN SOLUTION
# Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
def word_break_backtrack(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    sentences: list[str] = []
    picked: list[str] = []

    def go(start: int) -> None:
        if start == len(s):
            sentences.append(" ".join(picked))
            return
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word in words:
                picked.append(word)
                go(end)
                picked.pop()  # gỡ lựa chọn trước khi thử từ khác

    go(0)
    return sentences


# Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
def word_break_pruned(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    max_len = max(len(w) for w in word_dict)
    n = len(s)
    can_finish = [False] * (n + 1)
    can_finish[n] = True
    for i in range(n - 1, -1, -1):
        for end in range(i + 1, min(n, i + max_len) + 1):
            if can_finish[end] and s[i:end] in words:
                can_finish[i] = True
                break
    sentences: list[str] = []
    picked: list[str] = []

    def go(start: int) -> None:
        if start == n:
            sentences.append(" ".join(picked))
            return
        for end in range(start + 1, min(n, start + max_len) + 1):
            if not can_finish[end]:
                continue  # nhánh này chắc chắn cụt
            word = s[start:end]
            if word in words:
                picked.append(word)
                go(end)
                picked.pop()

    if can_finish[0]:
        go(0)
    return sentences


# Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
def word_break_memo(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    memo: dict[int, list[str]] = {}

    def tail(start: int) -> list[str]:
        if start == len(s):
            return [""]
        if start in memo:  # đừng viết `if memo.get(start)`: [] là falsy
            return memo[start]
        result: list[str] = []
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word in words:
                for rest in tail(end):
                    result.append(word if rest == "" else f"{word} {rest}")
        memo[start] = result
        return result

    return tail(0)
# END SOLUTION


# ---- kiểm tra
runs = [word_break_backtrack, word_break_pruned, word_break_memo]
a_words = ["a" * (k + 1) for k in range(10)]
cases = [
    ("sunrise", ["sun", "sunr", "rise", "sunrise"], ["sun rise", "sunrise"]),
    ("icecream", ["i", "ice", "ce", "cream", "icecream"], ["ice cream", "icecream", "i ce cream"]),
    ("bookx", ["book", "boo", "k"], []),
    ("a", ["a"], ["a"]),
    ("aaaa", ["a", "aa"], ["a a a a", "a a aa", "a aa a", "aa a a", "aa aa"]),
    ("a" * 19 + "b", a_words, []),
]
ok = 0
for s, d, expected in cases:
    if all(sorted(run(s, d)) == sorted(expected) for run in runs):
        ok += 1
    else:
        print("sai:", s)

# Đối chiếu ba cách trên 300 bộ ngẫu nhiên (Park–Miller).
seed = 2026


def rand(k: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % k


agree = True
for _ in range(300):
    s = "".join("ab"[rand(2)] for _ in range(1 + rand(14)))
    size = 1 + rand(6)
    d: list[str] = []
    while len(d) < size:
        w = "".join("ab"[rand(2)] for _ in range(1 + rand(4)))
        if w not in d:
            d.append(w)
    want = sorted(word_break_backtrack(s, d))
    if sorted(word_break_pruned(s, d)) != want or sorted(word_break_memo(s, d)) != want:
        agree = False
ok += agree
if not agree:
    print("sai: ngẫu nhiên")
print(f"{ok}/{len(cases) + 1} ca đúng")
