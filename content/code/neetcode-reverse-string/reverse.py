def reverse_with_copy(s):
    original = s[:]
    for i in range(len(s)):
        s[i] = original[len(s) - 1 - i]


def reverse_string(s):
    left, right = 0, len(s) - 1
    while left < right:
        s[left], s[right] = s[right], s[left]
        left += 1
        right -= 1


cases = [
    ("r", "r"), ("zx", "xz"), ("atlas", "salta"), ("AaBb", "bBaA"),
    ("A 9!", "!9 A"), ("aaaa", "aaaa"),
    ("a" * 50000 + "B" * 50000, "B" * 50000 + "a" * 50000),
]
for word, expected in cases:
    for solve in (reverse_with_copy, reverse_string):
        letters = list(word)
        assert solve(letters) is None
        assert "".join(letters) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
