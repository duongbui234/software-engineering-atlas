# LeetCode 2707: Extra Characters in a String.
# dp[i] = số ký tự thừa ít nhất của hậu tố s[i:].


def min_extra_set(s, dictionary):
    words = set(dictionary)
    n = len(s)
    dp = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        dp[i] = 1 + dp[i + 1]  # bỏ s[i], tính là thừa
        for j in range(i + 1, n + 1):
            if s[i:j] in words:
                dp[i] = min(dp[i], dp[j])
    return dp[0]


def min_extra_trie(s, dictionary):
    root = {}
    for word in dictionary:
        node = root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True  # dấu hết từ; "$" không phải chữ thường
    n = len(s)
    dp = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        dp[i] = 1 + dp[i + 1]
        node = root
        for j in range(i, n):
            node = node.get(s[j])
            if node is None:
                break  # không từ nào bắt đầu bằng s[i..j]
            if "$" in node:
                dp[i] = min(dp[i], dp[j + 1])
    return dp[0]


cases = [
    ("catsanddog", ["cat", "cats", "and", "dog"], 0),
    ("xcatyz", ["cat"], 3),
    ("abc", ["zzz"], 3),
    ("abcde", ["ab", "bcde"], 1),
    ("carts", ["cart", "car", "ts"], 0),
    ("aaaa", ["a", "aa"], 0),
    ("b" * 50, ["bb", "bbb", "a"], 0),
]

ok = 0
for s, d, want in cases:
    a, b = min_extra_set(s, d), min_extra_trie(s, d)
    if a == want and b == want:
        ok += 1
    else:
        print("sai:", s, a, b, "mong đợi", want)
print(f"{ok}/{len(cases)} ca đúng")
