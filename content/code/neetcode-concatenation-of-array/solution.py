# LeetCode 1929: Concatenation of Array. Chạy: python3 solution.py
# BEGIN SOLUTION
# Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

# Cách 1: phép nối có sẵn. Tạo list mới dài 2n, O(n).
def concat_builtin(nums: list[int]) -> list[int]:
    return nums + nums  # nums * 2 cũng được


# Cách 2: append từng phần tử vào list đang lớn dần, hai lượt.
def concat_push(nums: list[int]) -> list[int]:
    ans: list[int] = []
    for _ in range(2):
        for x in nums:
            ans.append(x)
    return ans


# Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
def concat_index(nums: list[int]) -> list[int]:
    n = len(nums)
    ans = [0] * (2 * n)
    for i in range(n):
        ans[i] = nums[i]
        ans[i + n] = nums[i]
    return ans


# Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
def repeat_k(nums: list[int], k: int) -> list[int]:
    n = len(nums)
    return [nums[j % n] for j in range(k * n)]
# END SOLUTION


def is_concat(nums: list[int], ans: list[int], k: int) -> bool:
    n = len(nums)
    if len(ans) != k * n:
        return False
    return all(ans[r * n + i] == nums[i] for r in range(k) for i in range(n))


seed = 1929


def rand(lo: int, hi: int) -> int:
    global seed
    seed = (seed * 1103515245 + 12345) % 2147483648
    return lo + seed % (hi - lo + 1)


cases = [[1, 2, 1], [1, 3, 2, 1], [7], [1000, 1, 1000]]
for _ in range(10):
    n = rand(1, 1000)
    cases.append([rand(1, 1000) for _ in range(n)])

ok = 0
for nums in cases:
    before = nums[:]
    good = (
        is_concat(nums, concat_builtin(nums), 2)
        and is_concat(nums, concat_push(nums), 2)
        and is_concat(nums, concat_index(nums), 2)
        and is_concat(nums, repeat_k(nums, 2), 2)
        and is_concat(nums, repeat_k(nums, 3), 3)
        and nums == before
    )
    ok += good

# Bẫy: nhân một list chứa list chỉ chép tham chiếu, hai ô trỏ cùng một list con.
grid = [[]] * 2
grid[0].append(1)
print(f"[[]] * 2 rồi grid[0].append(1): {grid}")

print(f"{ok}/{len(cases)} ca đúng")
