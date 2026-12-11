# Ga MISC-09: Quay lui chia nhóm.
# 698. Partition to K Equal Sum Subsets (bài neo) và 473. Matchsticks to Square (k = 4).
# Chạy: python3 station.py
import sys

sys.setrecursionlimit(10000)


# BEGIN SOLUTION
# 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
def can_partition_k_subsets(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k != 0:
        return False  # tổng không chia hết cho k: loại ngay
    target = total // k
    items = sorted(nums, reverse=True)  # xếp vật lớn trước
    if items[0] > target:
        return False  # một vật đã lớn hơn mục tiêu mỗi giỏ

    loads = [0] * k

    def place(i: int) -> bool:
        # Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
        if i == len(items):
            return True
        x = items[i]
        for b in range(k):
            if loads[b] + x > target:
                continue  # giỏ này sẽ tràn
            if loads.index(loads[b]) < b:
                continue  # một giỏ trước có cùng tải: nhánh này đã thử rồi
            loads[b] += x
            if place(i + 1):
                return True
            loads[b] -= x
            if loads[b] == 0:
                break  # giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
        return False

    return place(0)


# 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
def makesquare(matchsticks: list[int]) -> bool:
    return can_partition_k_subsets(matchsticks, 4)
# END SOLUTION


# Cùng phép tìm, bật tắt từng cách cắt nhánh để đếm số nút (số lần gọi place).
def count_nodes(nums, k, sort, empty, same):
    target = sum(nums) // k
    items = sorted(nums, reverse=True) if sort else list(nums)
    loads = [0] * k
    nodes = 0

    def place(i):
        nonlocal nodes
        nodes += 1
        if i == len(items):
            return True
        for b in range(k):
            if loads[b] + items[i] > target:
                continue
            if same and loads.index(loads[b]) < b:
                continue
            loads[b] += items[i]
            if place(i + 1):
                return True
            loads[b] -= items[i]
            if empty and loads[b] == 0:
                break
        return False

    return place(0), nodes


def with_rejects(nums, k, opts):
    total = sum(nums)
    if total % k != 0 or max(nums) > total // k:
        return False
    return count_nodes(nums, k, *opts)[0]


# DP trên tập con: dp[mask] = tải của giỏ đang đổ dở sau khi đã dùng các vật trong mask, -1 nếu không tới được.
def bitmask_dp(nums, k):
    total = sum(nums)
    if total % k != 0:
        return False
    target = total // k
    n = len(nums)
    dp = [-1] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] < 0:
            continue
        for i in range(n):
            if mask & (1 << i) or dp[mask] + nums[i] > target:
                continue
            dp[mask | (1 << i)] = (dp[mask] + nums[i]) % target
    return dp[(1 << n) - 1] == 0


# Đáp án mẫu: thử mọi cách gán mỗi vật vào một trong k giỏ (k^n cách), chỉ dùng cho n nhỏ.
def brute(nums, k):
    loads = [0] * k

    def go(i):
        if i == len(nums):
            return all(x == loads[0] for x in loads)
        for b in range(k):
            loads[b] += nums[i]
            if go(i + 1):
                return True
            loads[b] -= nums[i]
        return False

    return go(0)


VARIANTS = [(False, False, False), (True, False, False), (True, True, False), (True, True, True)]


def all_agree(nums, k, want):
    if can_partition_k_subsets(nums, k) != want or bitmask_dp(nums, k) != want:
        return False
    return all(with_rejects(nums, k, o) == want for o in VARIANTS)


ok = 0
total = 0


def check(cond):
    global ok, total
    total += 1
    if cond:
        ok += 1


hand698 = [
    ([6, 1, 5, 2, 4, 3], 3, True),
    ([5, 2, 5, 2, 5, 2, 5, 2], 4, True),
    ([8, 1, 1, 1, 1], 2, False),  # 8 lớn hơn mục tiêu 6
    ([3, 3, 3, 4], 2, False),  # tổng 13 lẻ
    ([3, 3, 3, 3, 4, 4], 4, False),  # mục tiêu 5, không vật nào ghép được với 3
    ([7, 2, 9], 1, True),
    ([1] * 16, 16, True),
    ([9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9], 4, False),
]
for nums, k, want in hand698:
    check(all_agree(nums, k, want))

hand473 = [
    ([1, 1, 2, 2, 2], True),
    ([3, 3, 3, 3, 4], False),
    ([100000000] * 4, True),
    ([5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3], True),
    ([1] * 15, False),  # chu vi 15 không chia hết cho 4
]
for sticks, want in hand473:
    check(makesquare(sticks) == want and all_agree(sticks, 4, want))

# Ngẫu nhiên: minstd (seed * 48271 mod 2^31 - 1), giống nhau ở cả bảy ngôn ngữ.
seed = 2026


def rnd(m):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


for _ in range(12):
    good = True
    for _ in range(200):
        n = 1 + rnd(7)
        k = 1 + rnd(min(4, n))
        nums = [1 + rnd(6) for _ in range(n)]
        if not all_agree(nums, k, brute(nums, k)):
            good = False
    check(good)

fixed = [9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9]
counts = [count_nodes(fixed, 4, *o)[1] for o in VARIANTS]
print("nums cố định 12 số, k = 4, mục tiêu 13, không chia được:")
print(f"không sắp xếp, không cắt nhánh: {counts[0]} nút")
print(f"xếp vật lớn trước: {counts[1]} nút")
print(f"+ cắt nhánh giỏ rỗng: {counts[2]} nút")
print(f"+ bỏ giỏ cùng tải: {counts[3]} nút")
check(counts == [447777, 18713, 782, 295])

print(f"{ok}/{total} ca đúng")
