# Meeting Rooms (LeetCode 252): vét cạn so mọi cặp, và cách chính sắp theo điểm đầu rồi so mỗi khoảng với khoảng liền trước
# Cuộc họp là khoảng nửa mở [start, end): chạm nhau ở một điểm không tính là chồng
# Chạy: python3 rooms.py


# Vét cạn: so mọi cặp khoảng, chồng khi a.start < b.end và b.start < a.end (nửa mở)
def can_attend_brute(meetings):
    n = len(meetings)
    for i in range(n):
        for j in range(i + 1, n):
            a_s, a_e = meetings[i]
            b_s, b_e = meetings[j]
            if a_s < b_e and b_s < a_e:
                return False  # hai cuộc chồng nhau: một người không dự hết được
    return True


# Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
def can_attend_meetings(meetings):
    sorted_m = sorted(meetings)
    for i in range(1, len(sorted_m)):
        if sorted_m[i][0] < sorted_m[i - 1][1]:
            return False  # bắt đầu trước khi cuộc liền trước kết thúc: chồng
    return True


# Bản sai: dùng <= thay vì < nên chạm nhau cũng bị tính là chồng
def can_attend_touch_is_overlap(meetings):
    sorted_m = sorted(meetings)
    for i in range(1, len(sorted_m)):
        if sorted_m[i][0] <= sorted_m[i - 1][1]:
            return False  # sai: chạm đúng lúc cuộc trước kết thúc vẫn coi là chồng
    return True


cases = [
    ([[3, 8]], True),
    ([[1, 4], [4, 6]], True),
    ([[1, 5], [2, 6], [3, 7]], False),
    ([[1, 3], [5, 8], [10, 12]], True),
    ([[9, 12], [1, 4], [2, 10], [5, 7]], False),
    ([[0, 10], [1, 2], [3, 4]], False),
    ([[2, 5], [2, 5], [2, 5]], False),
    ([[1, 2], [2, 3], [3, 4], [4, 5]], True),
]
ok = 0
for ms, want in cases:
    got = [can_attend_brute(ms), can_attend_meetings(ms)]
    if all(x == want for x in got):
        ok += 1
    else:
        print("sai ở", ms, got)
print(f"{ok}/{len(cases)} ca đúng")

# Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
spans = [[s, e] for s in range(5) for e in range(s + 1, 5)]
total = good = wrong = 0


def walk(ms):
    global total, good, wrong
    if ms:
        total += 1
        b = can_attend_brute(ms)
        if b == can_attend_meetings(ms):
            good += 1
        if b != can_attend_touch_is_overlap(ms):
            wrong += 1
    if len(ms) == 4:
        return
    for sp in spans:
        walk(ms + [sp])


walk([])
print(f"{good}/{total} ca đúng (đối chiếu vét cạn)")
print(f"Chạm nhau mà tính là chồng (dùng <= thay vì <): sai {wrong}/{total} ca")
