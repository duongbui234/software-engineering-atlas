# LeetCode 52: N-Queens II. Chạy: python3 solution.py
# BEGIN SOLUTION
# Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
# sinh hết rồi mới kiểm tra đường chéo ở lá.
def total_n_queens_brute(n: int) -> int:
    cols: list[int] = []
    used = [False] * n
    count = 0

    def walk() -> None:
        nonlocal count  # thiếu dòng này thì count += 1 báo UnboundLocalError
        if len(cols) == n:
            if diagonals_ok(cols):
                count += 1
            return
        for c in range(n):
            if used[c]:
                continue
            used[c] = True
            cols.append(c)
            walk()
            cols.pop()
            used[c] = False

    walk()
    return count


def diagonals_ok(cols: list[int]) -> bool:
    for a in range(len(cols)):
        for b in range(a + 1, len(cols)):
            if abs(cols[a] - cols[b]) == b - a:
                return False
    return True


# Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
def total_n_queens_sets(n: int) -> int:
    col = [False] * n
    diag = [False] * (2 * n - 1)  # r - c + n - 1
    anti = [False] * (2 * n - 1)  # r + c

    def place(r: int) -> int:
        if r == n:
            return 1  # đặt đủ n hàng: một cách
        total = 0
        for c in range(n):
            d = r - c + n - 1
            if col[c] or diag[d] or anti[r + c]:
                continue
            col[c] = diag[d] = anti[r + c] = True
            total += place(r + 1)
            col[c] = diag[d] = anti[r + c] = False
        return total

    return place(0)


# Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
def total_n_queens(n: int) -> int:
    full = (1 << n) - 1

    def place(cols: int, left: int, right: int) -> int:
        if cols == full:
            return 1
        total = 0
        free = full & ~(cols | left | right)
        while free:
            bit = free & -free  # cột trống thấp nhất
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        return total

    return place(0, 0, 0)


# Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
# n lẻ thì cộng riêng cột giữa.
def total_n_queens_mirror(n: int) -> int:
    full = (1 << n) - 1

    def place(cols: int, left: int, right: int) -> int:
        if cols == full:
            return 1
        total = 0
        free = full & ~(cols | left | right)
        while free:
            bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        return total

    half = n >> 1
    total = 0
    for c in range(half):
        bit = 1 << c
        total += place(bit, (bit << 1) & full, bit >> 1)
    total *= 2
    if n % 2 == 1:
        bit = 1 << half
        total += place(bit, (bit << 1) & full, bit >> 1)
    return total
# END SOLUTION


expected = [1, 0, 0, 2, 10, 4, 40, 92, 352]  # n = 1..9, OEIS A000170
ok = 0
for n in range(1, 10):
    got = [total_n_queens(n), total_n_queens_sets(n), total_n_queens_mirror(n)]
    if n <= 8:
        got.append(total_n_queens_brute(n))
    if all(v == expected[n - 1] for v in got):
        ok += 1
    else:
        print(f"sai ở n={n}: {got}")
# Ca 10: ngoài giới hạn đề, n = 10 và 11 vẫn khớp OEIS ở cả ba cách nhanh.
if all(f(n) == want for n, want in ((10, 724), (11, 2680))
       for f in (total_n_queens, total_n_queens_sets, total_n_queens_mirror)):
    ok += 1
print(f"{ok}/10 ca đúng")
