// Khoảng (NeetCode MISC-05): chọn khóa sắp, rồi quét một lượt và chỉ so với một giá trị đang nhớ.
import java.util.*;
import java.util.function.Supplier;

class Intervals {
    // Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
    static int[][] merge(int[][] intervals) {
        int[][] sorted = intervals.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] iv : sorted) {
            int[] cur = out.isEmpty() ? null : out.get(out.size() - 1);
            if (cur != null && iv[0] <= cur[1]) cur[1] = Math.max(cur[1], iv[1]); // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
            else out.add(new int[]{iv[0], iv[1]}); // chỗ hở: khoảng mới, chép ra để không sửa input
        }
        return out.toArray(new int[0][]);
    }

    // Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
    static int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> out = new ArrayList<>();
        int s = newInterval[0], e = newInterval[1];
        int i = 0, n = intervals.length;
        while (i < n && intervals[i][1] < s) out.add(intervals[i++].clone()); // kết thúc trước khi khoảng mới bắt đầu
        while (i < n && intervals[i][0] <= e) { // giao với khoảng mới: nuốt vào
            s = Math.min(s, intervals[i][0]);
            e = Math.max(e, intervals[i][1]);
            i++;
        }
        out.add(new int[]{s, e});
        while (i < n) out.add(intervals[i++].clone()); // phần còn lại nằm hẳn bên phải
        return out.toArray(new int[0][]);
    }

    // Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
    static int eraseOverlapIntervals(int[][] intervals) {
        int[][] sorted = intervals.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[1], b[1]));
        int kept = 0;
        int lastEnd = Integer.MIN_VALUE; // điểm cuối của khoảng vừa giữ
        for (int[] iv : sorted) {
            if (iv[0] >= lastEnd) { // chỉ chạm nhau thì không tính là chồng
                kept++;
                lastEnd = iv[1];
            }
        }
        return intervals.length - kept;
    }

    // Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
    static int minMeetingRooms(int[][] intervals) {
        int[][] events = new int[2 * intervals.length][];
        for (int i = 0; i < intervals.length; i++) {
            events[2 * i] = new int[]{intervals[i][0], 1};
            events[2 * i + 1] = new int[]{intervals[i][1], -1};
        }
        Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1])); // cùng giờ: −1 đứng trước +1 (họp nửa mở)
        int open = 0, best = 0;
        for (int[] ev : events) {
            open += ev[1];
            best = Math.max(best, open);
        }
        return best;
    }

    record Case(String name, Supplier<Object> run, Object want) {}

    public static void main(String[] args) {
        // Đáp án mong đợi tính trước bằng vét cạn độc lập (tô lưới điểm, thử mọi tập con, tô màu đồ thị xung đột).
        List<Case> cases = List.of(
            new Case("merge lồng và chạm", () -> Arrays.deepToString(merge(new int[][]{{8, 10}, {1, 3}, {15, 18}, {4, 5}, {10, 12}, {2, 6}})), "[[1, 6], [8, 12], [15, 18]]"),
            new Case("merge một khoảng", () -> Arrays.deepToString(merge(new int[][]{{5, 7}})), "[[5, 7]]"),
            new Case("merge nằm gọn", () -> Arrays.deepToString(merge(new int[][]{{1, 10}, {2, 3}, {4, 5}})), "[[1, 10]]"),
            new Case("merge rời nhau", () -> Arrays.deepToString(merge(new int[][]{{5, 6}, {1, 2}, {3, 4}})), "[[1, 2], [3, 4], [5, 6]]"),
            new Case("merge khoảng một điểm", () -> Arrays.deepToString(merge(new int[][]{{2, 2}, {2, 2}, {0, 0}})), "[[0, 0], [2, 2]]"),
            new Case("merge chạm nối tiếp", () -> Arrays.deepToString(merge(new int[][]{{1, 4}, {4, 5}, {5, 5}})), "[[1, 5]]"),
            new Case("insert nuốt hai", () -> Arrays.deepToString(insert(new int[][]{{1, 2}, {5, 7}, {9, 12}}, new int[]{6, 10})), "[[1, 2], [5, 12]]"),
            new Case("insert vào rỗng", () -> Arrays.deepToString(insert(new int[][]{}, new int[]{4, 6})), "[[4, 6]]"),
            new Case("insert đứng đầu", () -> Arrays.deepToString(insert(new int[][]{{3, 4}, {6, 8}}, new int[]{0, 1})), "[[0, 1], [3, 4], [6, 8]]"),
            new Case("insert đứng cuối", () -> Arrays.deepToString(insert(new int[][]{{1, 2}}, new int[]{5, 6})), "[[1, 2], [5, 6]]"),
            new Case("insert chạm hai bên", () -> Arrays.deepToString(insert(new int[][]{{1, 3}, {6, 8}}, new int[]{3, 6})), "[[1, 8]]"),
            new Case("insert bao hết", () -> Arrays.deepToString(insert(new int[][]{{2, 3}, {4, 5}, {6, 7}}, new int[]{1, 10})), "[[1, 10]]"),
            new Case("insert vào khe", () -> Arrays.deepToString(insert(new int[][]{{1, 2}, {8, 9}}, new int[]{4, 5})), "[[1, 2], [4, 5], [8, 9]]"),
            new Case("erase khoảng dài chặn", () -> eraseOverlapIntervals(new int[][]{{1, 10}, {2, 3}, {4, 5}}), 1),
            new Case("erase chỉ chạm", () -> eraseOverlapIntervals(new int[][]{{1, 2}, {2, 3}, {3, 4}}), 0),
            new Case("erase trùng hết", () -> eraseOverlapIntervals(new int[][]{{3, 5}, {3, 5}, {3, 5}, {3, 5}}), 3),
            new Case("erase năm khoảng", () -> eraseOverlapIntervals(new int[][]{{1, 4}, {2, 3}, {3, 6}, {5, 7}, {6, 8}}), 2),
            new Case("erase số âm", () -> eraseOverlapIntervals(new int[][]{{-5, -1}, {-3, 2}, {0, 4}}), 1),
            new Case("erase một khoảng", () -> eraseOverlapIntervals(new int[][]{{0, 1}}), 0),
            new Case("rooms nối đuôi", () -> minMeetingRooms(new int[][]{{9, 12}, {10, 11}, {11, 13}, {12, 14}}), 2),
            new Case("rooms 5 trả phòng cho 5", () -> minMeetingRooms(new int[][]{{1, 5}, {5, 10}}), 1),
            new Case("rooms trùng giờ", () -> minMeetingRooms(new int[][]{{2, 4}, {2, 4}, {2, 4}}), 3),
            new Case("rooms lồng nhau", () -> minMeetingRooms(new int[][]{{1, 10}, {2, 9}, {3, 8}, {11, 12}}), 3),
            new Case("rooms không họp", () -> minMeetingRooms(new int[][]{}), 0),
            new Case("rooms một cuộc", () -> minMeetingRooms(new int[][]{{7, 8}}), 1)
        );
        int ok = 0;
        for (Case c : cases) {
            Object got = c.run().get();
            if (got.equals(c.want())) ok++;
            else System.out.println("SAI " + c.name() + ": được " + got + ", cần " + c.want());
        }
        System.out.println(ok + "/" + cases.size() + " ca đúng");
    }
}
