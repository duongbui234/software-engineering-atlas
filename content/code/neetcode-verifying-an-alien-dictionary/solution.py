# LC 953 Verifying an Alien Dictionary: hai cách, cùng chạy trên một bộ ca.


# BEGIN SOLUTION
# Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng phép so chuỗi có sẵn.
def is_alien_sorted_translate(words, order):
    table = str.maketrans(order, "abcdefghijklmnopqrstuvwxyz")
    translated = [w.translate(table) for w in words]
    return all(translated[i] <= translated[i + 1] for i in range(len(translated) - 1))


# Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
def is_alien_sorted(words, order):
    rank = {c: i for i, c in enumerate(order)}
    for a, b in zip(words, words[1:]):
        j = 0
        while j < len(a) and j < len(b) and a[j] == b[j]:
            j += 1
        if j == len(a):
            continue  # a là tiền tố của b (hoặc bằng b): đúng thứ tự
        if j == len(b):
            return False  # b là tiền tố thật của a: sai thứ tự
        if rank[a[j]] > rank[b[j]]:
            return False
    return True
# END SOLUTION


LATIN = "abcdefghijklmnopqrstuvwxyz"
REVERSED = LATIN[::-1]
SWAP_YZ = "abcdefghijklmnopqrstuvwxzy"

cases = [
    (["zoo", "yak", "apple"], REVERSED, True),
    (["yak", "zoo"], REVERSED, False),
    (["apple", "app"], LATIN, False),
    (["app", "apple"], LATIN, True),
    (["abcz", "abcy"], LATIN, False),
    (["abcz", "abcy"], SWAP_YZ, True),
    (["same", "same"], LATIN, True),
]

ok = 0
for words, order, expected in cases:
    if is_alien_sorted_translate(words, order) == expected and is_alien_sorted(words, order) == expected:
        ok += 1

# Ca 8: 300 danh sách ngẫu nhiên, xếp theo một bảng chữ ngẫu nhiên.
seed = 20261205


def rand(n):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % n


random_ok = True
for _ in range(300):
    letters = list(LATIN)
    for i in range(25, 0, -1):
        j = rand(i + 1)
        letters[i], letters[j] = letters[j], letters[i]
    order = "".join(letters)
    words = ["".join(order[rand(3)] for _ in range(1 + rand(4))) for _ in range(1 + rand(8))]
    words.sort(key=lambda w: [order.index(c) for c in w])
    reversed_words = words[::-1]
    all_equal = all(w == words[0] for w in words)
    for solve in (is_alien_sorted_translate, is_alien_sorted):
        if not solve(words, order) or solve(reversed_words, order) != all_equal:
            random_ok = False
if random_ok:
    ok += 1

print(f"{ok}/{len(cases) + 1} ca đúng")
