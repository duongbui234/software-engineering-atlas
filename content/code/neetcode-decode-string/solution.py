def decode_string(s):
    frames = []
    text = []
    count = 0
    for ch in s:
        if "0" <= ch <= "9":
            count = count * 10 + int(ch)
        elif ch == "[":
            frames.append((text, count))
            text = []
            count = 0
        elif ch == "]":
            parent, repeat = frames.pop()
            parent.append("".join(text) * repeat)
            text = parent
        else:
            text.append(ch)
    return "".join(text)


cases = [
    ('2[x3[y]]z', 'xyyyxyyyz'),
    ('a12[b]c', 'abbbbbbbbbbbbc'),
    ('3[ab]2[z]m', 'abababzzm'),
    ('leaf', 'leaf'),
    ('1[1[x]]', 'x'),
    ('2[a2[b]c]', 'abbcabbc'),
    ('10[10[z]]', 'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz'),
]
for given, expected in cases:
    assert decode_string(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
