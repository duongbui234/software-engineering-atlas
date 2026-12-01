# Set Matrix Zeroes (LeetCode 73): vét cạn O(mn·(m+n)), cờ hàng/cột O(m+n), marker hàng 0/cột 0 O(1)
# Quy ước: nếu matrix[i][j] == 0 thì cả hàng i và cả cột j phải hoá 0, làm tại chỗ (in place)
# Chạy: python3 -B zero.py
import time


def clone_mat(m):
    return [row[:] for row in m]  # m[:] chỉ chép danh sách ngoài, phải chép từng hàng


# Vét cạn: dò lại cả hàng và cột của ma trận GỐC cho từng ô. O(mn·(m+n)) thời gian, O(mn) bộ nhớ cho bản sao để đọc.
def zeroes_brute(matrix):
    src = clone_mat(matrix)
    m = len(src)
    n = len(src[0])
    out = clone_mat(src)
    for i in range(m):
        for j in range(n):
            zero = any(src[i][k] == 0 for k in range(n)) or any(src[k][j] == 0 for k in range(m))
            if zero:
                out[i][j] = 0
    return out


# Cờ hàng/cột: quét lượt 1 ghi nhớ hàng/cột nào có 0 vào hai mảng boolean, quét lượt 2 áp dụng. O(mn) thời gian, O(m + n) bộ nhớ.
def zeroes_flags(matrix):
    m = len(matrix)
    n = len(matrix[0])
    zero_row = [False] * m
    zero_col = [False] * n
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                zero_row[i] = True
                zero_col[j] = True
    for i in range(m):
        for j in range(n):
            if zero_row[i] or zero_col[j]:
                matrix[i][j] = 0
    return matrix


# Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
# - Chụp first_row_zero trước khi hàng 0 bị ghi đè.
# - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
# - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó phải
#   tách bằng first_row_zero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy trên trang bài).
def set_zeroes(matrix):
    m = len(matrix)
    n = len(matrix[0])
    first_row_zero = any(matrix[0][j] == 0 for j in range(n))
    for i in range(1, m):
        for j in range(n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0
                matrix[0][j] = 0  # j = 0: tự ghi dấu cột 0 vào góc (0,0)
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if matrix[0][0] == 0:  # góc (0,0) báo cột 0 cần hoá 0
        for i in range(m):
            matrix[i][0] = 0
    if first_row_zero:
        for j in range(n):
            matrix[0][j] = 0
    return matrix


# Bản sai thường gặp: quét một lượt, hễ gặp 0 thì HOÁ 0 NGAY cả hàng cả cột. Số 0 mới tạo ra lại bị coi là 0 "gốc"
# ở các bước sau trong CÙNG lượt quét, nên lan rộng hơn đáp án đúng.
def zeroes_naive_bug(matrix):
    m = len(matrix)
    n = len(matrix[0])
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                for k in range(n):
                    matrix[i][k] = 0
                for k in range(m):
                    matrix[k][j] = 0
    return matrix


cases = [
    ([[0]], [[0]]),
    ([[5]], [[5]]),
    ([[1, 0, 3]], [[0, 0, 0]]),
    ([[1], [0], [3]], [[0], [0], [0]]),
    ([[0, 2, 3], [4, 5, 6], [7, 8, 9]], [[0, 0, 0], [0, 5, 6], [0, 8, 9]]),
    ([[1, 2], [3, 4]], [[1, 2], [3, 4]]),
    ([[0, 0], [0, 0]], [[0, 0], [0, 0]]),
    ([[1, 2, 3, 4], [5, 0, 7, 8]], [[1, 0, 3, 4], [0, 0, 0, 0]]),
    ([[-1, 0, -3], [4, 5, 6]], [[0, 0, 0], [4, 0, 6]]),
    ([[1, 2, 3], [4, 5, 6], [7, 8, 0]], [[1, 2, 0], [4, 5, 0], [0, 0, 0]]),
    ([[1, 0, 1], [1, 1, 1], [1, 1, 1]], [[0, 0, 0], [1, 0, 1], [1, 0, 1]]),
    ([[1, 1, 1], [0, 1, 1], [1, 1, 1]], [[0, 1, 1], [0, 0, 0], [0, 1, 1]]),
]
ok = 0
for input_, want in cases:
    brute = zeroes_brute(input_)
    flags = zeroes_flags(clone_mat(input_))
    opt = set_zeroes(clone_mat(input_))
    if brute == want and flags == want and opt == want:
        ok += 1
    else:
        print("sai ở", input_, brute, flags, opt, want)
print(f"{ok}/{len(cases)} ca đúng")

# Đối chiếu vét cạn: mọi ma trận nhị phân (0/1) với m, n từ 1 đến 4
total = 0
good = 0
wrong_naive = 0
for m in range(1, 5):
    for n in range(1, 5):
        cells = m * n
        for mask in range(1 << cells):
            mat = [[(mask >> (i * n + j)) & 1 for j in range(n)] for i in range(m)]
            total += 1
            ref = zeroes_brute(mat)
            flags = zeroes_flags(clone_mat(mat))
            opt = set_zeroes(clone_mat(mat))
            if flags == ref and opt == ref:
                good += 1
            naive = zeroes_naive_bug(clone_mat(mat))
            if naive != ref:
                wrong_naive += 1
print(f"{good}/{total} ca đúng (đối chiếu vét cạn)")
print(f"Quét một lượt, hoá 0 ngay khi gặp: sai {wrong_naive}/{total} ca")

# Đo: m = n = 200 (biên trên của đề), rắc 0 theo công thức cố định
M = 200
N = 200
big = [[0 if (i * 37 + j * 11) % 23 == 0 else i * N + j + 1 for j in range(N)] for i in range(M)]
t0 = time.perf_counter()
rb = zeroes_brute(big)
brute_ms = (time.perf_counter() - t0) * 1000
t0 = time.perf_counter()
rf = zeroes_flags(clone_mat(big))
flags_ms = (time.perf_counter() - t0) * 1000
t0 = time.perf_counter()
ro = set_zeroes(clone_mat(big))
opt_ms = (time.perf_counter() - t0) * 1000
match = "khớp" if rb == rf and rf == ro else "lệch"
print(f"m = n = {M}, ba cách {match}: vét cạn {brute_ms:.2f} ms, cờ hàng/cột {flags_ms:.2f} ms, marker {opt_ms:.2f} ms")
