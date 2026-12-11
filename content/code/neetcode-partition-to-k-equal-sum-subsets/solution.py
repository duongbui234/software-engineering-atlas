# LeetCode 698: Partition to K Equal Sum Subsets. Chạy: python3 solution.py
# BEGIN SOLUTION
import sys

sys.setrecursionlimit(10000)


# Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
def naive(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    load = [0] * k

    def place(i: int) -> bool:
        if i == len(nums):
            return True  # tổng là k·target và không giỏ nào vượt, nên mọi giỏ đều bằng target
        for b in range(k):
            if load[b] + nums[i] > target:
                continue
            load[b] += nums[i]
            if place(i + 1):
                return True
            load[b] -= nums[i]  # gỡ lựa chọn
        return False

    return place(0)


# Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
def pruned(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    xs = sorted(nums, reverse=True)
    if xs[0] > target:
        return False
    load = [0] * k

    def place(i: int) -> bool:
        if i == len(xs):
            return True
        x = xs[i]
        for b in range(k):
            if load[b] + x > target:
                continue
            if b > 0 and load[b] == load[b - 1]:
                continue  # cùng tải với giỏ trước: nhánh y hệt đã thử
            load[b] += x
            if place(i + 1):
                return True
            load[b] -= x
            if load[b] == 0:
                break  # vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
        return False

    return place(0)


# Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
def by_mask(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    if max(nums) > target:
        return False
    n = len(nums)
    full = (1 << n) - 1
    dead = bytearray(1 << n)

    # cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
    def fill(mask: int, cur: int) -> bool:
        if mask == full:
            return True
        if dead[mask]:
            return False
        for i in range(n):
            if mask >> i & 1 or cur + nums[i] > target:
                continue
            nxt = 0 if cur + nums[i] == target else cur + nums[i]
            if fill(mask | 1 << i, nxt):
                return True
        dead[mask] = 1
        return False

    return fill(0, 0)


# Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
def subset_dp(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    n = len(nums)
    dp = [-1] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] < 0:
            continue
        for i in range(n):
            if mask >> i & 1:
                continue
            s = dp[mask] + nums[i]
            if s <= target:
                dp[mask | 1 << i] = s % target
    return dp[-1] == 0
# END SOLUTION


def reference(nums: list[int], k: int) -> bool:
    """Thử mọi cách gán mỗi số vào một trong k giỏ, chỉ dùng cho n nhỏ."""
    total = sum(nums)
    if total % k:
        return False
    n = len(nums)
    for code in range(k**n):
        load = [0] * k
        c = code
        for i in range(n):
            load[c % k] += nums[i]
            c //= k
        if all(x == total // k for x in load):
            return True
    return False


if __name__ == "__main__":
    import random

    methods = [naive, pruned, by_mask, subset_dp]
    ok = total = 0
    hand = [
        ([5, 3, 2, 4, 1, 5], 4, True),
        ([6, 6, 6, 2], 2, False),
        ([2, 2, 3], 2, False),
        ([10, 1, 1], 2, False),
        ([9], 1, True),
        ([1, 1, 1, 1], 4, True),
    ]
    for nums, k, want in hand:
        total += 1
        bad = [f.__name__ for f in methods if f(nums, k) != want]
        if not bad and reference(nums, k) == want:
            ok += 1
        else:
            print("sai:", nums, k, bad)
    for _ in range(10):  # 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
        total += 1
        good = True
        for _ in range(300):
            n = random.randint(1, 8)
            k = random.randint(1, min(n, 4))
            nums = [random.randint(1, 6) for _ in range(n)]
            want = reference(nums, k)
            if any(f(nums, k) != want for f in methods):
                good = False
                print("sai:", nums, k)
                break
        ok += good
    for _ in range(2):  # 2 lượt bộ lớn n = 16: ba cách nhanh phải khớp nhau
        total += 1
        good = True
        for t in range(20):
            k = random.randint(2, 5)
            nums = []
            built = False
            if t % 2 == 0:  # dựng sẵn từ k giỏ tổng 40
                for _ in range(k):
                    left = 40
                    while left > 0 and len(nums) < 16:
                        x = min(left, random.randint(1, 15))
                        nums.append(x)
                        left -= x
                    if left > 0:
                        nums = []
                        break
                built = bool(nums)
            if not nums:
                nums = [random.randint(1, 30) for _ in range(16)]
            a, b, c = pruned(nums, k), by_mask(nums, k), subset_dp(nums, k)
            if a != b or b != c or (built and not a):
                good = False
                print("sai:", nums, k)
                break
        ok += good
    print(f"{ok}/{total} ca đúng")
