from heapq import heappop, heappush
from math import inf


def scan_order(tasks):
    done = set()
    order = []
    now = 0
    while len(order) < len(tasks):
        best = None
        next_arrival = inf
        for task_id, (enqueue, duration) in enumerate(tasks):
            if task_id in done:
                continue
            if enqueue > now:
                next_arrival = min(next_arrival, enqueue)
            elif best is None or duration < tasks[best][1]:
                best = task_id
        if best is None:
            now = next_arrival
            continue
        now += tasks[best][1]
        done.add(best)
        order.append(best)
    return order


def heap_order(tasks):
    arrivals = sorted((enqueue, duration, task_id)
                      for task_id, (enqueue, duration) in enumerate(tasks))
    ready = []
    order = []
    now = next_task = 0
    while len(order) < len(tasks):
        if not ready:
            now = max(now, arrivals[next_task][0])
        while next_task < len(arrivals) and arrivals[next_task][0] <= now:
            _, duration, task_id = arrivals[next_task]
            heappush(ready, (duration, task_id))
            next_task += 1
        duration, task_id = heappop(ready)
        order.append(task_id)
        now += duration
    return order


cases = [
    ([(4, 6)], [0]),
    ([(8, 2), (1, 3), (1, 3), (4, 1), (3, 4)], [1, 3, 2, 0, 4]),
    ([(2, 5), (3, 1), (7, 1), (1, 1)], [3, 0, 1, 2]),
    ([(50, 1), (1, 1), (20, 2)], [1, 2, 0]),
    ([(1, 10**9), (2, 10**9), (3, 10**9), (10**9, 1)], [0, 3, 1, 2]),
    ([(6, 4), (6, 2), (6, 2), (6, 1)], [3, 1, 2, 0]),
]
for tasks, expected in cases:
    assert scan_order(tasks) == expected
    assert heap_order(tasks) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
