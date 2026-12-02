from heapq import heappop, heappush


def most_used(counts):
    return max(range(len(counts)), key=counts.__getitem__)


def scan_rooms(n, meetings):
    finish = [0] * n
    counts = [0] * n
    for start, end in sorted(meetings):
        best = 0
        for room in range(n):
            if finish[room] <= start:
                best = room
                break
            if finish[room] < finish[best]:
                best = room
        finish[best] = max(start, finish[best]) + (end - start)
        counts[best] += 1
    return most_used(counts)


def heap_rooms(n, meetings):
    free = list(range(n))
    busy = []
    counts = [0] * n
    for start, end in sorted(meetings):
        while busy and busy[0][0] <= start:
            _, room = heappop(busy)
            heappush(free, room)
        if free:
            room = heappop(free)
        else:
            available_at, room = heappop(busy)
            end = available_at + (end - start)
        heappush(busy, (end, room))
        counts[room] += 1
    return most_used(counts)


long_queue = [(s, s + (500_000 if s == 0 else 400_000)) for s in range(11_000)]
cases = [
    (1, [(4, 6), (1, 3)], 0),
    (2, [(9, 19), (11, 17), (17, 18), (19, 32)], 0),
    (2, [(0, 12), (3, 6), (4, 9), (18, 19)], 0),
    (2, [(5, 18), (0, 13), (4, 11), (3, 6)], 0),
    (2, [(0, 15), (1, 3), (2, 4), (4, 6)], 1),
    (2, long_queue, 0),
]
for rooms, meetings, expected in cases:
    assert scan_rooms(rooms, meetings) == expected
    assert heap_rooms(rooms, meetings) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
