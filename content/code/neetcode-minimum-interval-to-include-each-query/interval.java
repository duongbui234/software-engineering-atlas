// Minimum Interval to Include Each Query (LeetCode 1851): khoảng [left, right] đóng, trả lời offline theo truy vấn tăng dần
// Với mỗi truy vấn q, trả về kích thước (right - left + 1) của khoảng nhỏ nhất chứa q, hoặc -1 nếu không khoảng nào chứa q
// Chạy: java interval.java
import java.util.*;

class interval {

    // Vét cạn: với mỗi truy vấn, quét hết khoảng, giữ kích thước nhỏ nhất trong số khoảng chứa truy vấn đó
    static int[] bruteMinInterval(int[][] intervals, int[] queries) {
        int[] out = new int[queries.length];
        for (int qi = 0; qi < queries.length; qi++) {
            int q = queries[qi];
            int best = -1;
            for (int[] iv : intervals) {
                int l = iv[0], r = iv[1];
                if (l <= q && q <= r) { // đóng cả hai đầu: chạm biên vẫn tính là chứa
                    int size = r - l + 1;
                    if (best == -1 || size < best) best = size;
                }
            }
            out[qi] = best;
        }
        return out;
    }

    // Comparator so theo cả cặp [khóa, giá trị kèm theo] như tuple (khóa trước, hòa thì so giá trị kèm theo)
    // — giống cách Python so sánh tuple — để kết quả của biến thể sai không phụ thuộc cách mỗi ngôn ngữ phá hòa.
    // PriorityQueue<int[]> không có comparator mặc định sẽ ném ClassCastException vì int[] không Comparable.
    static final Comparator<int[]> PAIR_CMP = Comparator.<int[]>comparingInt(p -> p[0]).thenComparingInt(p -> p[1]);

    // Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
    // mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
    static int[] minInterval(int[][] intervals, int[] queries) {
        int n = queries.length;
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(queries[a], queries[b]));
        int[][] sorted = intervals.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
        int[] answer = new int[n];
        Arrays.fill(answer, -1);
        PriorityQueue<int[]> heap = new PriorityQueue<>(PAIR_CMP); // mỗi phần tử {kích thước, điểm phải} của một khoảng đang mở
        int i = 0;
        for (int idx : order) {
            int q = queries[idx];
            while (i < sorted.length && sorted[i][0] <= q) {
                int l = sorted[i][0], r = sorted[i][1];
                heap.offer(new int[] {r - l + 1, r}); // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
                i++;
            }
            while (!heap.isEmpty() && heap.peek()[1] < q) heap.poll(); // hết hạn: điểm phải đã lùi lại sau truy vấn
            if (!heap.isEmpty()) answer[idx] = heap.peek()[0];
        }
        return answer;
    }

    // Biến thể sai: heap theo điểm phải (end) thay vì kích thước — đỉnh là khoảng hết hạn sớm nhất, không phải khoảng nhỏ nhất
    static int[] minIntervalWrongKey(int[][] intervals, int[] queries) {
        int n = queries.length;
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(queries[a], queries[b]));
        int[][] sorted = intervals.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
        int[] answer = new int[n];
        Arrays.fill(answer, -1);
        PriorityQueue<int[]> heap = new PriorityQueue<>(PAIR_CMP); // giờ phần tử là {điểm phải, kích thước} -> so sai theo điểm phải
        int i = 0;
        for (int idx : order) {
            int q = queries[idx];
            while (i < sorted.length && sorted[i][0] <= q) {
                int l = sorted[i][0], r = sorted[i][1];
                heap.offer(new int[] {r, r - l + 1}); // sai: khóa so sánh là điểm phải, không phải kích thước
                i++;
            }
            while (!heap.isEmpty() && heap.peek()[0] < q) heap.poll();
            if (!heap.isEmpty()) answer[idx] = heap.peek()[1];
        }
        return answer;
    }

    public static void main(String[] args) {
        int[][][] casesIntervals = {
            {{1, 4}, {2, 4}, {3, 6}, {4, 4}},
            {{2, 3}, {2, 5}, {1, 8}, {20, 25}},
            {{5, 5}},
            {{1, 2}, {8, 10}},
            {{1, 10}, {1, 10}, {1, 5}},
            {{1, 10}},
            {{1, 4}, {4, 8}},
            {{1, 5}, {2, 3}},
        };
        int[][] casesQueries = {
            {2, 3, 4, 5},
            {2, 19, 5, 22},
            {5},
            {5},
            {3},
            {9, 1, 10, 11},
            {4},
            {2, 2, 2},
        };
        int[][] casesWant = {
            {3, 3, 1, 4},
            {2, -1, 4, 6},
            {1},
            {-1},
            {5},
            {10, 10, 10, -1},
            {4},
            {2, 2, 2},
        };
        int ok = 0;
        for (int c = 0; c < casesIntervals.length; c++) {
            int[] got = minInterval(casesIntervals[c], casesQueries[c]);
            if (Arrays.equals(got, casesWant[c])) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(casesIntervals[c]) + " " + Arrays.toString(casesQueries[c]) + " " + Arrays.toString(got));
        }
        System.out.println(ok + "/" + casesIntervals.length + " ca đúng");

        // Đối chiếu: nhiều bộ (khoảng, truy vấn) nhỏ sinh ngẫu nhiên bằng một LCG (Park-Miller) để mọi ngôn ngữ ra cùng dữ liệu
        long[] seedBox = {12345};
        java.util.function.Supplier<Long> rnd = () -> seedBox[0] = (seedBox[0] * 48271) % 2147483647;
        java.util.function.Function<Integer, Integer> rndRange = (n) -> (int) (rnd.get() % n);

        int trials = 2000, good = 0, wrongKeyBad = 0;
        for (int t = 0; t < trials; t++) {
            int numIntervals = 1 + rndRange.apply(30);
            int numQueries = 1 + rndRange.apply(30);
            int[][] intervals = new int[numIntervals][2];
            for (int k = 0; k < numIntervals; k++) {
                int l = 1 + rndRange.apply(50);
                int sz = 1 + rndRange.apply(20);
                intervals[k] = new int[] {l, l + sz - 1};
            }
            int[] queries = new int[numQueries];
            for (int k = 0; k < numQueries; k++) queries[k] = 1 + rndRange.apply(70);
            int[] brute = bruteMinInterval(intervals, queries);
            int[] got = minInterval(intervals, queries);
            if (Arrays.equals(got, brute)) good++;
            int[] wrongGot = minIntervalWrongKey(intervals, queries);
            if (!Arrays.equals(wrongGot, brute)) wrongKeyBad++;
        }
        System.out.println(good + "/" + trials + " ca đúng (đối chiếu vét cạn)");
        System.out.println("Heap theo điểm phải thay vì kích thước: sai " + wrongKeyBad + "/" + trials + " ca");

        // Đo: n = 100 000 khoảng, q = 100 000 truy vấn (đúng cỡ giới hạn đề), sinh có công thức để các ngôn ngữ ra cùng một ca
        int n = 100000, qn = 100000;
        int[][] bigIntervals = new int[n][2];
        for (int i = 0; i < n; i++) {
            int l = 1 + (i * 9973) % 9000000;
            int sz = 1 + (i * 7919) % 1000;
            bigIntervals[i] = new int[] {l, l + sz - 1};
        }
        int[] bigQueries = new int[qn];
        for (int j = 0; j < qn; j++) bigQueries[j] = 1 + (j * 15485) % 9500000;
        long t0 = System.nanoTime();
        int[] bigAnswer = minInterval(bigIntervals, bigQueries);
        double ms = (System.nanoTime() - t0) / 1e6;
        int unmatched = 0, sumValid = 0;
        for (int a : bigAnswer) {
            if (a == -1) unmatched++;
            else sumValid += a;
        }
        System.out.println(String.format(Locale.ROOT, "n = %d, q = %d: heap %.2f ms (trên máy mình), %d truy vấn không khớp khoảng nào, tổng kích thước hợp lệ %d", n, qn, ms, unmatched, sumValid));
    }
}
