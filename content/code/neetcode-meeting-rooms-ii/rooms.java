// Meeting Rooms II (LeetCode 253): vét cạn, min-heap giờ kết thúc, hai mảng đã sắp (quét), danh sách sự kiện +1/−1
// Cuộc họp là khoảng nửa mở [start, end): họp xong lúc 10 thì cuộc bắt đầu lúc 10 dùng lại được phòng đó
// Chạy: java rooms.java
import java.util.*;

class rooms {
    static long steps = 0;

    // Vét cạn: lúc đông nhất luôn rơi vào giờ bắt đầu của một cuộc họp, nên đếm số cuộc đang diễn ra ở từng giờ bắt đầu
    static int roomsBrute(int[][] meetings) {
        int best = 0;
        for (int[] m : meetings) {
            int t = m[0];
            int live = 0;
            for (int[] o : meetings) {
                if (o[0] <= t && t < o[1]) live++; // nửa mở: cuộc kết thúc đúng lúc t không còn chiếm phòng
                steps++;
            }
            best = Math.max(best, live);
        }
        return best;
    }

    // Heap: sắp theo giờ bắt đầu, heap giữ giờ kết thúc của các phòng đang dùng; phòng rảnh sớm nhất nằm ở đỉnh
    static int roomsHeap(int[][] meetings) {
        int[][] sorted = meetings.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
        PriorityQueue<Integer> ends = new PriorityQueue<>(); // mặc định là min-heap
        for (int[] m : sorted) {
            if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll(); // phòng đó đã trống: dùng lại
            ends.offer(m[1]);
        }
        return ends.size(); // mỗi cuộc pop tối đa một lần nên heap không bao giờ co lại: cỡ cuối là cỡ lớn nhất
    }

    // Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
    static int minMeetingRooms(int[][] meetings) {
        int n = meetings.length;
        int[] starts = new int[n];
        int[] ends = new int[n];
        for (int i = 0; i < n; i++) {
            starts[i] = meetings[i][0];
            ends[i] = meetings[i][1];
        }
        Arrays.sort(starts);
        Arrays.sort(ends);
        int rooms = 0;
        int j = 0; // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
        for (int s : starts) {
            if (s >= ends[j]) j++; // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
            else rooms++; // mọi phòng đều bận: mở thêm một phòng
        }
        return rooms;
    }

    // Sự kiện: +1 ở giờ bắt đầu, −1 ở giờ kết thúc; cùng giờ thì kết thúc trước
    static int roomsEvents(int[][] meetings, boolean endFirst) {
        int[][] ev = new int[2 * meetings.length][];
        for (int i = 0; i < meetings.length; i++) {
            ev[2 * i] = new int[] {meetings[i][0], 1};
            ev[2 * i + 1] = new int[] {meetings[i][1], -1};
        }
        Arrays.sort(ev, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0])
                : endFirst ? Integer.compare(a[1], b[1]) : Integer.compare(b[1], a[1]));
        int live = 0, best = 0;
        for (int[] e : ev) {
            live += e[1];
            best = Math.max(best, live);
        }
        return best;
    }

    static int total = 0, good = 0, wrong = 0;
    static List<int[]> spans = new ArrayList<>();

    static void walk(List<int[]> ms) {
        if (!ms.isEmpty()) {
            total++;
            int[][] a = ms.toArray(new int[0][]);
            int b = roomsBrute(a);
            if (b == roomsHeap(a) && b == minMeetingRooms(a) && b == roomsEvents(a, true)) good++;
            if (b != roomsEvents(a, false)) wrong++;
        }
        if (ms.size() == 4) return;
        for (int[] sp : spans) {
            ms.add(sp);
            walk(ms);
            ms.remove(ms.size() - 1);
        }
    }

    public static void main(String[] args) {
        int[][][] cs = {
            {{3, 8}},
            {{1, 4}, {4, 6}},
            {{1, 5}, {2, 6}, {3, 7}},
            {{1, 3}, {5, 8}, {10, 12}},
            {{9, 12}, {1, 4}, {2, 10}, {5, 7}},
            {{0, 10}, {1, 2}, {3, 4}, {5, 6}, {7, 8}},
            {{2, 5}, {2, 5}, {2, 5}},
            {{1, 10}, {2, 3}, {3, 4}, {4, 5}, {9, 12}, {10, 11}},
        };
        int[] want = {1, 1, 3, 1, 2, 2, 3, 2};
        int ok = 0;
        for (int i = 0; i < cs.length; i++) {
            int[] got = {roomsBrute(cs[i]), roomsHeap(cs[i]), minMeetingRooms(cs[i]), roomsEvents(cs[i], true)};
            int w = want[i];
            if (Arrays.stream(got).allMatch(x -> x == w)) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(cs[i]) + " " + Arrays.toString(got));
        }
        System.out.println(ok + "/" + cs.length + " ca đúng");

        // Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
        for (int s = 0; s <= 4; s++) for (int e = s + 1; e <= 4; e++) spans.add(new int[] {s, e});
        walk(new ArrayList<>());
        System.out.println(good + "/" + total + " ca đúng (đối chiếu vét cạn)");
        System.out.println("Cùng giờ mà xếp bắt đầu trước kết thúc: sai " + wrong + "/" + total + " ca");

        // Đo: n = 5000 cuộc họp, start = (i·7919) mod 100000, dài 1 + (i·104729) mod 2000
        int n = 5000;
        int[][] big = new int[n][];
        for (int i = 0; i < n; i++) {
            int s = (int) (((long) i * 7919) % 100000);
            big[i] = new int[] {s, s + 1 + (int) (((long) i * 104729) % 2000)};
        }
        steps = 0;
        long t0 = System.nanoTime();
        int rb = roomsBrute(big);
        double bruteMs = (System.nanoTime() - t0) / 1e6;
        t0 = System.nanoTime();
        int rh = roomsHeap(big);
        double heapMs = (System.nanoTime() - t0) / 1e6;
        t0 = System.nanoTime();
        int rs = minMeetingRooms(big);
        double sweepMs = (System.nanoTime() - t0) / 1e6;
        String match = rb == rh && rh == rs ? "khớp" : "lệch";
        System.out.println(String.format(Locale.ROOT, "n = %d, %d phòng (%s): vét cạn %d phép so (%.1f ms), heap %.2f ms, quét %.2f ms", n, rs, match, steps, bruteMs, heapMs, sweepMs));
    }
}
