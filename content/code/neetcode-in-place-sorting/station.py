# Ga ARR-08: sắp xếp và đổi chỗ tại chỗ. Bốn bài, mỗi bài chỉ dùng O(1) bộ nhớ phụ ngoài mảng đầu vào.


def sort_colors(a: list[int]) -> None:  # 75, bài neo
    # [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1  # không tăng mid: số vừa đổi về chưa được xét


def _sift_down(a: list[int], i: int, size: int) -> None:
    while True:
        big, l, r = i, 2 * i + 1, 2 * i + 2
        if l < size and a[l] > a[big]:
            big = l
        if r < size and a[r] > a[big]:
            big = r
        if big == i:
            return
        a[i], a[big] = a[big], a[i]
        i = big


def sort_array(a: list[int]) -> list[int]:  # 912: heap sort
    for i in range(len(a) // 2 - 1, -1, -1):
        _sift_down(a, i, len(a))
    for end in range(len(a) - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        _sift_down(a, 0, end)
    return a


def first_missing_positive(a: list[int]) -> int:  # 41
    n = len(a)
    for i in range(n):
        while 1 <= a[i] <= n and a[a[i] - 1] != a[i]:
            j = a[i] - 1  # tính chỉ số TRƯỚC khi đổi: a[i], a[a[i]-1] = ... sẽ đọc a[i] đã bị ghi đè
            a[i], a[j] = a[j], a[i]
    for i in range(n):
        if a[i] != i + 1:
            return i + 1
    return n + 1


def _reverse(a: list[int], i: int, j: int) -> None:
    while i < j:
        a[i], a[j] = a[j], a[i]
        i += 1
        j -= 1


def rotate(a: list[int], k: int) -> None:  # 189
    n = len(a)
    k %= n
    _reverse(a, 0, n - 1)
    _reverse(a, 0, k - 1)
    _reverse(a, k, n - 1)


def _sorted_colors(a):
    sort_colors(a)
    return a


def _rotated(a, k):
    rotate(a, k)
    return a


cases = [
    (_sorted_colors([2, 0, 2, 1, 1, 0]), [0, 0, 1, 1, 2, 2]),
    (_sorted_colors([2, 0, 1]), [0, 1, 2]),
    (_sorted_colors([0]), [0]),
    (_sorted_colors([1, 1, 1]), [1, 1, 1]),
    (_sorted_colors([2, 2, 0, 0]), [0, 0, 2, 2]),
    (sort_array([5, 2, 3, 1]), [1, 2, 3, 5]),
    (sort_array([5, 1, 1, 2, 0, 0]), [0, 0, 1, 1, 2, 5]),
    (sort_array([-3, 7, -3, 0]), [-3, -3, 0, 7]),
    (sort_array([1]), [1]),
    (first_missing_positive([1, 2, 0]), 3),
    (first_missing_positive([3, 4, -1, 1]), 2),
    (first_missing_positive([7, 8, 9, 11, 12]), 1),
    (first_missing_positive([1, 1]), 2),
    (first_missing_positive([2, 1]), 3),
    (_rotated([1, 2, 3, 4, 5, 6, 7], 3), [5, 6, 7, 1, 2, 3, 4]),
    (_rotated([-1, -100, 3, 99], 2), [3, 99, -1, -100]),
    (_rotated([1, 2], 5), [2, 1]),
    (_rotated([1], 0), [1]),
]
ok = sum(got == want for got, want in cases)
print(f"{ok}/{len(cases)} ca đúng")
