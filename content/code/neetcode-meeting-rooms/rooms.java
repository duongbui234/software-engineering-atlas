// Meeting Rooms (LeetCode 252): vét cạn so mọi cặp, và cách chính sắp theo điểm đầu rồi so mỗi khoảng với khoảng liền trước
// Cuộc họp là khoảng nửa mở [start, end): chạm nhau ở một điểm không tính là chồng
// Chạy: java rooms.java

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class rooms {

    // Vét cạn: so mọi cặp khoảng, chồng khi a.start < b.end và b.start < a.end (nửa mở)
    static boolean canAttendBrute(int[][] meetings) {
        for (int i = 0; i < meetings.length; i++) {
            for (int j = i + 1; j < meetings.length; j++) {
                int aS = meetings[i][0], aE = meetings[i][1];
                int bS = meetings[j][0], bE = meetings[j][1];
                if (aS < bE && bS < aE) return false; // hai cuộc chồng nhau: một người không dự hết được
            }
        }
        return true;
    }

    // Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
    static boolean canAttendMeetings(int[][] meetings) {
        int[][] sorted = meetings.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
        for (int i = 1; i < sorted.length; i++) {
            if (sorted[i][0] < sorted[i - 1][1]) return false; // bắt đầu trước khi cuộc liền trước kết thúc: chồng
        }
        return true;
    }

    // Bản sai: dùng <= thay vì < nên chạm nhau cũng bị tính là chồng
    static boolean canAttendTouchIsOverlap(int[][] meetings) {
        int[][] sorted = meetings.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
        for (int i = 1; i < sorted.length; i++) {
            if (sorted[i][0] <= sorted[i - 1][1]) return false; // sai: chạm đúng lúc cuộc trước kết thúc vẫn coi là chồng
        }
        return true;
    }

    public static void main(String[] args) {
        Object[][] cases = {
            {new int[][]{{3, 8}}, true},
            {new int[][]{{1, 4}, {4, 6}}, true},
            {new int[][]{{1, 5}, {2, 6}, {3, 7}}, false},
            {new int[][]{{1, 3}, {5, 8}, {10, 12}}, true},
            {new int[][]{{9, 12}, {1, 4}, {2, 10}, {5, 7}}, false},
            {new int[][]{{0, 10}, {1, 2}, {3, 4}}, false},
            {new int[][]{{2, 5}, {2, 5}, {2, 5}}, false},
            {new int[][]{{1, 2}, {2, 3}, {3, 4}, {4, 5}}, true},
        };
        int ok = 0;
        for (Object[] c : cases) {
            int[][] ms = (int[][]) c[0];
            boolean want = (boolean) c[1];
            boolean[] got = {canAttendBrute(ms), canAttendMeetings(ms)};
            boolean match = got[0] == want && got[1] == want;
            if (match) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(ms) + " " + Arrays.toString(got));
        }
        System.out.println(ok + "/" + cases.length + " ca đúng");

        // Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
        List<int[]> spans = new ArrayList<>();
        for (int s = 0; s <= 4; s++) for (int e = s + 1; e <= 4; e++) spans.add(new int[]{s, e});
        int[] counters = {0, 0, 0}; // total, good, wrong
        walk(new ArrayList<>(), spans, counters);
        System.out.println(counters[1] + "/" + counters[0] + " ca đúng (đối chiếu vét cạn)");
        System.out.println("Chạm nhau mà tính là chồng (dùng <= thay vì <): sai " + counters[2] + "/" + counters[0] + " ca");
    }

    static void walk(List<int[]> ms, List<int[]> spans, int[] counters) {
        if (!ms.isEmpty()) {
            counters[0]++; // total
            int[][] arr = ms.toArray(new int[0][]);
            boolean b = canAttendBrute(arr);
            if (b == canAttendMeetings(arr)) counters[1]++; // good
            if (b != canAttendTouchIsOverlap(arr)) counters[2]++; // wrong
        }
        if (ms.size() == 4) return;
        for (int[] sp : spans) {
            List<int[]> next = new ArrayList<>(ms);
            next.add(sp);
            walk(next, spans, counters);
        }
    }
}
