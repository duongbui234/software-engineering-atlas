# LeetCode 47: Permutations II. Chạy: python3 solution.py
# BEGIN SOLUTION
from collections import Counter


# Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
def permute_unique_brute(nums: list[int]) -> list[list[int]]:
    seen: set[tuple[int, ...]] = set()
    result: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(nums)

    def walk() -> None:
        if len(path) == len(nums):
            key = tuple(path)  # list không băm được, tuple thì được
            if key not in seen:
                seen.add(key)
                result.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            walk()
            path.pop()
            used[i] = False

    walk()
    return result


# Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
def permute_unique(nums: list[int]) -> list[list[int]]:
    a = sorted(nums)
    result: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(a)

    def walk() -> None:
        if len(path) == len(a):
            result.append(path[:])
            return
        for i in range(len(a)):
            if used[i]:
                continue
            # Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if i > 0 and a[i] == a[i - 1] and not used[i - 1]:
                continue
            used[i] = True
            path.append(a[i])
            walk()
            path.pop()
            used[i] = False

    walk()
    return result


# Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
def permute_unique_count(nums: list[int]) -> list[list[int]]:
    count = Counter(nums)
    values = list(count)
    result: list[list[int]] = []
    path: list[int] = []

    def walk() -> None:
        if len(path) == len(nums):
            result.append(path[:])
            return
        for v in values:
            if count[v] == 0:
                continue
            count[v] -= 1
            path.append(v)
            walk()
            path.pop()
            count[v] += 1  # trả lại một bản

    walk()
    return result
# END SOLUTION


def canon(perms: list[list[int]]) -> list[tuple[int, ...]]:
    return sorted(tuple(p) for p in perms)


cases = [
    ([1, 1, 2], [[1, 1, 2], [1, 2, 1], [2, 1, 1]]),
    ([1, 2, 3], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]),
    ([1], [[1]]),
    ([2, 2, 2], [[2, 2, 2]]),
    ([1, 1, 2, 2], [[1, 1, 2, 2], [1, 2, 1, 2], [1, 2, 2, 1], [2, 1, 1, 2], [2, 1, 2, 1], [2, 2, 1, 1]]),
    ([3, 3, 0, 3], [[0, 3, 3, 3], [3, 0, 3, 3], [3, 3, 0, 3], [3, 3, 3, 0]]),
    ([10, -10, 2], [[-10, 10, 2], [-10, 2, 10], [10, -10, 2], [10, 2, -10], [2, -10, 10], [2, 10, -10]]),
]
ok = 0
for nums, expected in cases:
    want = canon(expected)
    got = [canon(f(nums)) for f in (permute_unique, permute_unique_count, permute_unique_brute)]
    if all(g == want for g in got):
        ok += 1
    else:
        print(f"sai ở {nums}: {got}")
# Ca 8: mảng 8 số có lặp: 8!/(3!·3!·2!) = 560 hoán vị, ba cách khớp nhau và không có hoán vị nào lặp.
big = [-1, 2, -1, 2, 1, -1, 2, 1]
r2 = permute_unique(big)
if (len(r2) == 560 and len(set(map(tuple, r2))) == 560
        and canon(r2) == canon(permute_unique_count(big)) == canon(permute_unique_brute(big))):
    ok += 1
else:
    print(f"sai ở ca 8: {len(r2)} hoán vị")
print(f"{ok}/{len(cases) + 1} ca đúng")
