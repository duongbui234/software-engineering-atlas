import java.util.*;

public class squares {

    // Cách chính (axis-aligned-square-counting): bảng tần suất freq theo tọa độ, cộng một chỉ
    // mục cols theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định
    // cạnh d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số
    // lại (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
    static class DetectSquares implements Squares {
        private final Map<Long, Integer> freq = new HashMap<>();
        private final Map<Integer, Map<Integer, Integer>> cols = new HashMap<>(); // x -> (y -> số lần)

        private static long key(int x, int y) { return (long) x * 2001 + y; }

        public void add(int[] p) {
            int x = p[0], y = p[1];
            freq.merge(key(x, y), 1, Integer::sum);
            cols.computeIfAbsent(x, k -> new HashMap<>()).merge(y, 1, Integer::sum);
        }

        public int count(int[] q, long[] steps) {
            int x = q[0], y = q[1];
            Map<Integer, Integer> col = cols.get(x);
            if (col == null) return 0;
            int total = 0;
            for (Map.Entry<Integer, Integer> e : col.entrySet()) {
                if (steps != null) steps[0]++;
                int y2 = e.getKey(), c2 = e.getValue();
                if (y2 == y) continue; // chính cột của điểm truy vấn: không có cạnh
                int d = y2 - y;
                for (int cx : new int[]{x + d, x - d}) {
                    total += c2 * freq.getOrDefault(key(cx, y), 0) * freq.getOrDefault(key(cx, y2), 0);
                }
            }
            return total;
        }
    }

    // So sánh: cùng công thức, nhưng KHÔNG có chỉ mục theo cột. Mỗi lần count phải quét toàn bộ
    // các tọa độ khác nhau đã thêm để tìm những điểm cùng cột — bản năng đầu tiên khi chỉ có một
    // bảng tần suất phẳng. Đúng như cách chính, nhưng mỗi lần count tốn O(số tọa độ khác nhau)
    // thay vì O(số điểm trong đúng cột đó).
    static class FullScanSquares implements Squares {
        private final Map<Long, Integer> freq = new HashMap<>();
        private final List<int[]> distinct = new ArrayList<>(); // mọi tọa độ khác nhau đã gặp

        private static long key(int x, int y) { return (long) x * 2001 + y; }

        public void add(int[] p) {
            int x = p[0], y = p[1];
            long k = key(x, y);
            if (!freq.containsKey(k)) distinct.add(new int[]{x, y});
            freq.merge(k, 1, Integer::sum);
        }

        public int count(int[] q, long[] steps) {
            int x = q[0], y = q[1];
            int total = 0;
            for (int[] p : distinct) {
                if (steps != null) steps[0]++;
                int px = p[0], y2 = p[1];
                if (px != x || y2 == y) continue; // phải lọc từng điểm, không có cột để tra sẵn
                int d = y2 - y;
                int c2 = freq.getOrDefault(key(x, y2), 0);
                for (int cx : new int[]{x + d, x - d}) {
                    total += c2 * freq.getOrDefault(key(cx, y), 0) * freq.getOrDefault(key(cx, y2), 0);
                }
            }
            return total;
        }
    }

    interface Squares {
        void add(int[] p);
        int count(int[] p, long[] steps);
    }

    // Một lệnh: {"add", x, y} | {"count", x, y, kỳ vọng}
    static final Object[][][] cases = {
        {{"ví dụ của đề"}, {"add", 3, 10}, {"add", 11, 2}, {"add", 3, 2},
            {"count", 11, 10, 1}, {"count", 14, 8, 0}, {"add", 11, 2}, {"count", 11, 10, 2}},
        {{"chưa thêm điểm nào"}, {"count", 5, 5, 0}},
        {{"mới có hai điểm, chưa đủ ba góc"}, {"add", 0, 0}, {"add", 0, 5}, {"count", 0, 2, 0}},
        {{"điểm trùng tọa độ nhân tần suất"},
            {"add", 0, 0}, {"add", 0, 0},
            {"add", 0, 4}, {"add", 0, 4}, {"add", 0, 4},
            {"add", 4, 0}, {"add", 4, 0}, {"add", 4, 0}, {"add", 4, 0}, {"add", 4, 0},
            {"add", 4, 4}, {"count", 0, 0, 15}},
        {{"hình chữ nhật không phải hình vuông"},
            {"add", 0, 0}, {"add", 0, 5}, {"add", 3, 0}, {"add", 3, 5}, {"count", 0, 0, 0}},
        {{"hai hình vuông khác cỡ chung một góc"},
            {"add", 5, 7}, {"add", 7, 5}, {"add", 7, 7},
            {"add", 5, 9}, {"add", 9, 5}, {"add", 9, 9}, {"count", 5, 5, 2}},
        {{"góc tại biên 0 và 1000"},
            {"add", 0, 1000}, {"add", 1000, 0}, {"add", 1000, 1000}, {"count", 0, 0, 1}},
        {{"thiếu một góc thì không tính"},
            {"add", 2, 2}, {"add", 2, 6}, {"add", 6, 2}, {"count", 2, 2, 0}},
        {{"điểm truy vấn cũng được thêm trùng, không tự nhân với chính nó"},
            {"add", 1, 1}, {"add", 1, 1}, {"add", 1, 4}, {"add", 4, 1}, {"add", 4, 4}, {"count", 1, 1, 1}},
    };

    static void check(String name, java.util.function.Supplier<Squares> make) {
        List<String> bad = new ArrayList<>();
        for (Object[][] c : cases) {
            String label = (String) c[0][0];
            Squares sq = make.get();
            List<Integer> got = new ArrayList<>();
            boolean ok = true;
            for (int i = 1; i < c.length; i++) {
                Object[] o = c[i];
                String kind = (String) o[0];
                int x = (Integer) o[1], y = (Integer) o[2];
                if (kind.equals("add")) {
                    sq.add(new int[]{x, y});
                } else {
                    int expected = (Integer) o[3];
                    int r = sq.count(new int[]{x, y}, null);
                    got.add(r);
                    if (r != expected) ok = false;
                }
            }
            if (!ok) bad.add(label + " → " + got);
        }
        String msg = bad.isEmpty() ? "" : "; sai ở: " + String.join("; ", bad);
        System.out.printf("%-16s %d/%d ca đúng%s%n", name, cases.length - bad.size(), cases.length, msg);
    }

    public static void main(String[] args) {
        check("DetectSquares", DetectSquares::new);
        check("FullScanSquares", FullScanSquares::new);

        // Đo: 3 000 điểm theo công thức cố định, rồi 3 000 lần count. So bản chính (chỉ mục theo
        // cột) với quét toàn bộ. x chỉ nhận 50 giá trị, y chỉ nhận 60 giá trị: các cột dùng lại
        // đúng những y giống nhau nên nhiều hình vuông thật sự khớp nhau (một công thức rải đều
        // cả x, y làm mỗi cột chỉ có một điểm và không hình vuông nào khớp).
        final int n = 3000;
        int[][] pts = new int[n][2];
        for (int i = 0; i < n; i++) pts[i] = new int[]{i % 50, i % 60};

        DetectSquares m = new DetectSquares();
        FullScanSquares s = new FullScanSquares();
        for (int[] p : pts) { m.add(p); s.add(p); }

        long[] mainSteps = {0}, scanSteps = {0};
        long mainTotal = 0, t0 = System.nanoTime();
        for (int[] p : pts) mainTotal += m.count(p, mainSteps);
        double tMain = (System.nanoTime() - t0) / 1_000_000.0;

        long scanTotal = 0;
        t0 = System.nanoTime();
        for (int[] p : pts) scanTotal += s.count(p, scanSteps);
        double tScan = (System.nanoTime() - t0) / 1_000_000.0;

        String match = mainTotal == scanTotal ? " (khớp)" : " (LỆCH!)";
        System.out.printf("%nn = %d điểm, %d lần count: chỉ mục theo cột %d bước (%.2f ms), quét toàn bộ %d bước (%.2f ms), cùng ra %d hình vuông%s%n",
            n, n, mainSteps[0], tMain, scanSteps[0], tScan, mainTotal, match);
    }
}
