def collide_by_rescan(asteroids):
    alive = list(asteroids)
    while True:
        for i in range(len(alive) - 1):
            if alive[i] > 0 > alive[i + 1]:
                left, right = alive[i], -alive[i + 1]
                if left == right:
                    del alive[i:i + 2]
                else:
                    del alive[i if left < right else i + 1]
                break
        else:
            return alive


def asteroid_collision(asteroids):
    alive = []
    for asteroid in asteroids:
        while asteroid < 0 and alive and 0 < alive[-1] < -asteroid:
            alive.pop()
        top = alive[-1] if alive else 0
        if asteroid > 0 or top <= 0:
            alive.append(asteroid)
        elif top == -asteroid:
            alive.pop()
    return alive


cases = [
    ([4, 7, -7, -2], [4]),
    ([-8, 2, 3, -5], [-8, -5]),
    ([6, -4, 3], [6, 3]),
    ([-6, 5], [-6, 5]),
    ([90, 3, 5, -9], [90]),
    ([2, 4, -9], [-9]),
    ([12, -12], []),
    ([-4, -2], [-4, -2]),
    ([1, 2, 3], [1, 2, 3]),
]
for given, expected in cases:
    assert asteroid_collision(given) == expected, given
    assert collide_by_rescan(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
