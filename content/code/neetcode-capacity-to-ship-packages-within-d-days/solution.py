def fits(weights, days, capacity):
    used, load = 1, 0
    for weight in weights:
        if load + weight > capacity:
            used += 1
            if used > days:
                return False
            load = 0
        load += weight
    return True


def linear_ship(weights, days):
    capacity = max(weights)
    while not fits(weights, days, capacity):
        capacity += 1
    return capacity


def ship_within_days(weights, days):
    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if fits(weights, days, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


cases = [
    ([9], 1, 9), ([8, 2, 5, 3], 2, 10), ([7, 4, 1, 8], 3, 8),
    ([7, 4, 1, 8], 1, 20), ([7, 4, 1, 8], 4, 8),
    ([3, 3, 3, 3, 3], 2, 9), ([1, 1, 1, 40], 2, 40),
]
for weights, days, expected in cases:
    assert linear_ship(weights, days) == ship_within_days(weights, days) == expected
assert ship_within_days([500] * 50_000, 1) == 25_000_000
count = len(cases) + 1
print(f"{count}/{count} ca đúng")
