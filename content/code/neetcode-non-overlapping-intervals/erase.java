// Non-overlapping Intervals (LeetCode 435): vét cạn mọi tập con, DP chuỗi dài nhất, tham lam theo đầu phải
// Quy ước: khoảng đóng [đầu, cuối], hai khoảng chỉ chạm nhau ([1,2] và [2,3]) KHÔNG tính là chồng
// Chạy: java erase.java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

public class erase {
    static long steps = 0;

    // Chồng nhau khi mỗi khoảng bắt đầu trước khi khoảng kia kết thúc (dấu <, nên chạm nhau không tính)
    static boolean overlap(int[] a, int[] b) {
        return a[0] < b[1] && b[0] < a[1];
    }

    static final Comparator<int[]> BY_START =
        Comparator.<int[]>comparingInt(x -> x[0]).thenComparingInt(x -> x[1]);

    // Vét cạn: thử mọi tập con, giữ tập lớn nhất không có cặp nào chồng nhau
    static int eraseBrute(int[][] iv) {
        int n = iv.length;
        int best = 0;
        for (int mask = 0; mask < 1 << n; mask++) {
            List<int[]> pick = new ArrayList<>();
            for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) pick.add(iv[i]);
            boolean fine = true;
            for (int i = 0; i < pick.size() && fine; i++)
                for (int j = i + 1; j < pick.size(); j++) if (overlap(pick.get(i), pick.get(j))) fine = false;
            if (fine) best = Math.max(best, pick.size());
        }
        return n - best;
    }

    // DP: sắp theo đầu trái, keep[i] = chuỗi dài nhất kết thúc ở khoảng i (giống LIS), O(n²)
    static int eraseDP(int[][] iv) {
        int[][] a = iv.clone();
        Arrays.sort(a, BY_START);
        int n = a.length;
        int[] keep = new int[n];
        int best = 0;
        for (int i = 0; i < n; i++) {
            keep[i] = 1;
            for (int j = 0; j < i; j++) {
                steps++;
                if (a[j][1] <= a[i][0]) keep[i] = Math.max(keep[i], keep[j] + 1); // j xong trước khi i bắt đầu
            }
            best = Math.max(best, keep[i]);
        }
        return n - best;
    }

    // Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
    static int eraseOverlapIntervals(int[][] iv) {
        int[][] a = iv.clone(); // sort sắp tại chỗ: chép trước
        Arrays.sort(a, Comparator.<int[]>comparingInt(x -> x[1]).thenComparingInt(x -> x[0]));
        int kept = 0;
        int lastEnd = Integer.MIN_VALUE; // đầu phải của khoảng giữ gần nhất
        for (int[] x : a) {
            steps++;
            if (x[0] >= lastEnd) {
                kept++; // kết thúc sớm nhất trong số còn chọn được: giữ
                lastEnd = x[1];
            }
        }
        return a.length - kept;
    }

    // Biến thể tương đương: sắp theo đầu trái, gặp chồng thì bỏ khoảng có đầu phải lớn hơn
    static int eraseByStart(int[][] iv) {
        int[][] a = iv.clone();
        Arrays.sort(a, BY_START);
        int removed = 0;
        int prevEnd = a[0][1];
        for (int i = 1; i < a.length; i++) {
            if (a[i][0] < prevEnd) {
                removed++;
                prevEnd = Math.min(prevEnd, a[i][1]); // giữ khoảng kết thúc sớm hơn
            } else prevEnd = a[i][1];
        }
        return removed;
    }

    // Bản sai 1: sắp theo đầu trái, gặp chồng thì luôn giữ khoảng đến trước
    static int eraseKeepFirst(int[][] iv) {
        int[][] a = iv.clone();
        Arrays.sort(a, BY_START);
        int removed = 0;
        int prevEnd = a[0][1];
        for (int i = 1; i < a.length; i++) {
            if (a[i][0] < prevEnd) removed++;
            else prevEnd = a[i][1];
        }
        return removed;
    }

    // Bản sai 2: giữ khoảng ngắn nhất trước, miễn không chồng khoảng nào đã giữ
    static int eraseShortest(int[][] iv) {
        int[][] a = iv.clone();
        Arrays.sort(a, Comparator.<int[]>comparingInt(x -> x[1] - x[0]).thenComparingInt(x -> x[0]));
        List<int[]> kept = new ArrayList<>();
        for (int[] x : a) {
            boolean fine = true;
            for (int[] k : kept) if (overlap(k, x)) fine = false;
            if (fine) kept.add(x);
        }
        return a.length - kept.size();
    }

    static int[][] pool;
    static int total = 0, good = 0, wrongFirst = 0, wrongShort = 0;

    static void walk(List<int[]> cur) {
        if (!cur.isEmpty()) {
            total++;
            int[][] iv = cur.toArray(new int[0][]);
            int b = eraseBrute(iv);
            if (b == eraseDP(iv) && b == eraseOverlapIntervals(iv) && b == eraseByStart(iv)) good++;
            if (b != eraseKeepFirst(iv)) wrongFirst++;
            if (b != eraseShortest(iv)) wrongShort++;
        }
        if (cur.size() == 4) return;
        for (int[] p : pool) {
            cur.add(p);
            walk(cur);
            cur.remove(cur.size() - 1);
        }
    }

    public static void main(String[] args) {
        int[][][] cases = {
            {{1, 2}},
            {{1, 3}, {3, 5}},
            {{5, 8}, {5, 8}, {5, 8}, {5, 8}},
            {{1, 10}, {2, 3}, {4, 5}},
            {{1, 5}, {4, 7}, {6, 10}},
            {{0, 2}, {1, 3}, {2, 4}, {3, 5}},
            {{-5, -1}, {-3, 2}, {0, 4}},
            {{1, 100}, {10, 20}, {30, 40}, {50, 60}},
            {{7, 9}, {1, 3}, {2, 8}, {3, 6}},
        };
        int[] wants = {0, 0, 3, 1, 1, 2, 1, 1, 1};
        int ok = 0;
        for (int c = 0; c < cases.length; c++) {
            int[] got = {eraseBrute(cases[c]), eraseDP(cases[c]), eraseOverlapIntervals(cases[c]), eraseByStart(cases[c])};
            final int want = wants[c];
            if (Arrays.stream(got).allMatch(x -> x == want)) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(cases[c]) + " " + Arrays.toString(got));
        }
        System.out.println(ok + "/" + cases.length + " ca đúng");

        // Đối chiếu: mọi dãy 1–4 khoảng có hai đầu trong 0..5 (15 khoảng khác nhau)
        List<int[]> p = new ArrayList<>();
        for (int s = 0; s <= 5; s++) for (int e = s + 1; e <= 5; e++) p.add(new int[] {s, e});
        pool = p.toArray(new int[0][]);
        walk(new ArrayList<>());
        System.out.println(good + "/" + total + " ca đúng (đối chiếu vét cạn)");
        System.out.println("Sắp theo đầu trái, giữ khoảng đến trước: sai " + wrongFirst + "/" + total + " ca");
        System.out.println("Giữ khoảng ngắn nhất trước: sai " + wrongShort + "/" + total + " ca");

        // Đo: n = 10000 khoảng dựng theo công thức cố định
        int n = 10000;
        int[][] big = new int[n][];
        for (int i = 0; i < n; i++) {
            int s = (i * 37) % 10007;
            big[i] = new int[] {s, s + 1 + (i * 13) % 50};
        }
        steps = 0;
        long t0 = System.nanoTime();
        int d = eraseDP(big);
        double dpMs = (System.nanoTime() - t0) / 1e6;
        long ds = steps;
        steps = 0;
        t0 = System.nanoTime();
        int g = eraseOverlapIntervals(big);
        double greedyMs = (System.nanoTime() - t0) / 1e6;
        System.out.printf("n = %d, bỏ %d khoảng (%s): DP %d bước (%.1f ms), tham lam %d bước (%.2f ms)%n",
            n, g, d == g ? "khớp" : "lệch", ds, dpMs, steps, greedyMs);
    }
}
