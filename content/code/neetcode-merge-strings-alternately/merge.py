def merge_by_index(a, b):
    out = []
    for i in range(max(len(a), len(b))):
        if i < len(a):
            out.append(a[i])
        if i < len(b):
            out.append(b[i])
    return "".join(out)


def merge_alternately(a, b):
    out = []
    paired = min(len(a), len(b))
    for i in range(paired):
        out.extend((a[i], b[i]))
    return "".join(out) + a[paired:] + b[paired:]


cases = [
    ("xy", "ab", "xayb"), ("sun", "t", "stun"), ("e", "fg", "efg"),
    ("q", "r", "qr"), ("aaa", "bb", "ababa"), ("a" * 100, "b" * 100, "ab" * 100),
]
for a, b, expected in cases:
    assert merge_by_index(a, b) == expected
    assert merge_alternately(a, b) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
