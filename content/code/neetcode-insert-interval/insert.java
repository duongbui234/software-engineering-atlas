// Insert Interval (LeetCode 57): thêm rồi sắp lại, quét một lượt ba pha, tìm nhị phân cửa sổ chồng
// Chạy: java insert.java
// Quy ước: khoảng đóng [start, end]; hai khoảng chồng nhau khi có chung ít nhất một điểm
import java.util.*;

public class insert {
    static long cmp = 0;
    static long copy = 0;

    // Cách 1: thêm khoảng mới vào cuối, sắp lại theo đầu trái, rồi gộp như Merge Intervals
    static int[][] insertResort(int[][] intervals, int[] nw) {
        int[][] all = Arrays.copyOf(intervals, intervals.length + 1);
        all[intervals.length] = nw;
        Arrays.sort(all, (a, b) -> {
            cmp++;
            return Integer.compare(a[0], b[0]);
        });
        List<int[]> out = new ArrayList<>();
        for (int[] iv : all) {
            if (!out.isEmpty() && iv[0] <= out.get(out.size() - 1)[1]) {
                int[] last = out.get(out.size() - 1);
                last[1] = Math.max(last[1], iv[1]); // chạm một điểm cũng là chồng
            } else {
                out.add(new int[] {iv[0], iv[1]}); // chép: không sửa mảng của người gọi
            }
        }
        return out.toArray(new int[0][]);
    }

    // Cách chính: một lượt, ba pha (trước, chồng, sau)
    static int[][] insertScan(int[][] intervals, int[] nw) {
        List<int[]> out = new ArrayList<>();
        int n = intervals.length;
        int i = 0;
        int s = nw[0], e = nw[1];
        // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
        while (i < n && intervals[i][1] < s) {
            out.add(intervals[i]);
            i++;
            cmp++;
        }
        // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
        while (i < n && intervals[i][0] <= e) {
            s = Math.min(s, intervals[i][0]);
            e = Math.max(e, intervals[i][1]);
            i++;
            cmp++;
        }
        out.add(new int[] {s, e});
        // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
        while (i < n) {
            out.add(intervals[i]);
            i++;
            cmp++;
        }
        return out.toArray(new int[0][]);
    }

    // Cách 3: tìm nhị phân hai mép cửa sổ chồng; vẫn O(n) vì phải chép phần còn lại ra mảng mới
    static int[][] insertBinary(int[][] intervals, int[] nw) {
        int n = intervals.length;
        // left: khoảng đầu tiên có end >= start mới (end tăng dần vì các khoảng rời nhau và đã sắp)
        int lo = 0, hi = n;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            cmp++;
            if (intervals[mid][1] < nw[0]) lo = mid + 1;
            else hi = mid;
        }
        int left = lo;
        // right: khoảng đầu tiên có start > end mới
        hi = n;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            cmp++;
            if (intervals[mid][0] <= nw[1]) lo = mid + 1;
            else hi = mid;
        }
        int right = lo;
        int s = nw[0], e = nw[1];
        if (left < right) {
            s = Math.min(s, intervals[left][0]);
            e = Math.max(e, intervals[right - 1][1]);
        }
        int[][] out = new int[n - (right - left) + 1][];
        System.arraycopy(intervals, 0, out, 0, left);
        out[left] = new int[] {s, e};
        System.arraycopy(intervals, right, out, left + 1, n - right);
        copy += n - (right - left);
        return out;
    }

    // Bản sai: so sánh chặt ở cả hai pha, nên hai khoảng chỉ chạm nhau một điểm không được gộp
    static int[][] insertStrict(int[][] intervals, int[] nw) {
        List<int[]> out = new ArrayList<>();
        int n = intervals.length;
        int i = 0;
        int s = nw[0], e = nw[1];
        while (i < n && intervals[i][1] <= s) out.add(intervals[i++]);
        while (i < n && intervals[i][0] < e) {
            s = Math.min(s, intervals[i][0]);
            e = Math.max(e, intervals[i][1]);
            i++;
        }
        out.add(new int[] {s, e});
        while (i < n) out.add(intervals[i++]);
        return out.toArray(new int[0][]);
    }

    // Trọng tài: tô từng điểm trên trục số nhân đôi (ô 2x là điểm x, ô 2x+1 là đoạn giữa x và x+1)
    static int[][] referee(int[][] intervals, int[] nw) {
        int mx = nw[1];
        for (int[] iv : intervals) mx = Math.max(mx, iv[1]);
        boolean[] cov = new boolean[2 * mx + 2];
        for (int x = 2 * nw[0]; x <= 2 * nw[1]; x++) cov[x] = true;
        for (int[] iv : intervals) for (int x = 2 * iv[0]; x <= 2 * iv[1]; x++) cov[x] = true;
        List<int[]> out = new ArrayList<>();
        for (int x = 0; x < cov.length; x++) {
            if (cov[x] && (x == 0 || !cov[x - 1])) {
                int y = x;
                while (cov[y + 1]) y++;
                out.add(new int[] {x / 2, y / 2});
            }
        }
        return out.toArray(new int[0][]);
    }

    static boolean same(int[][] a, int[][] b) {
        return Arrays.deepEquals(a, b);
    }

    static long seed = 1;

    static int rnd(int m) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % m);
    }

    static int[][] genIvs;
    static int[] genNw;

    static void gen() {
        int k = rnd(6);
        List<int[]> ivs = new ArrayList<>();
        int pos = rnd(3);
        for (int j = 0; j < k; j++) {
            int s = pos;
            int e = s + rnd(3);
            ivs.add(new int[] {s, e});
            pos = e + 1 + rnd(3);
        }
        genIvs = ivs.toArray(new int[0][]);
        int s = rnd(18);
        genNw = new int[] {s, s + rnd(6)};
    }

    public static void main(String[] args) {
        int[][][] ivsCases = {
            {}, // danh sách rỗng
            {{5, 6}}, // trước tất cả
            {{1, 2}}, // sau tất cả
            {{2, 3}, {5, 6}, {8, 9}}, // phủ tất cả
            {{1, 3}, {6, 8}}, // chạm đầu mút ở cả hai bên
            {{1, 2}, {7, 9}}, // lọt vào khe
            {{1, 4}, {6, 7}, {9, 12}}, // nuốt hai khoảng
            {{2, 5}}, // nằm gọn bên trong
            {{1, 1}, {3, 3}}, // số nguyên kề nhau vẫn không chồng
        };
        int[][] nws = {{4, 7}, {1, 2}, {5, 6}, {1, 10}, {3, 6}, {4, 5}, {5, 10}, {3, 4}, {2, 2}};
        int[][][] wants = {
            {{4, 7}},
            {{1, 2}, {5, 6}},
            {{1, 2}, {5, 6}},
            {{1, 10}},
            {{1, 8}},
            {{1, 2}, {4, 5}, {7, 9}},
            {{1, 4}, {5, 12}},
            {{2, 5}},
            {{1, 1}, {2, 2}, {3, 3}},
        };
        int ok = 0;
        for (int t = 0; t < ivsCases.length; t++) {
            int[][] ivs = ivsCases[t];
            int[] nw = nws[t];
            int[][][] got = {insertResort(ivs, nw), insertScan(ivs, nw), insertBinary(ivs, nw), referee(ivs, nw)};
            boolean all = true;
            for (int[][] g : got) all &= same(g, wants[t]);
            if (all) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(ivs) + " " + Arrays.toString(nw));
        }
        System.out.println(ok + "/" + ivsCases.length + " ca đúng");

        // Đối chiếu: 20000 bộ ngẫu nhiên (MINSTD, hạt giống 1, giống hệt ở cả bảy ngôn ngữ)
        int trials = 20000, good = 0, wrong = 0;
        for (int t = 0; t < trials; t++) {
            gen();
            int[][] want = referee(genIvs, genNw);
            if (same(insertResort(genIvs, genNw), want) && same(insertScan(genIvs, genNw), want)
                    && same(insertBinary(genIvs, genNw), want)) good++;
            if (!same(insertStrict(genIvs, genNw), want)) wrong++;
        }
        System.out.println(good + "/" + trials + " ca đúng (đối chiếu trọng tài)");
        System.out.println("So sánh chặt (chạm một điểm không gộp): sai " + wrong + "/" + trials + " ca");

        // Đo: n = 200000 khoảng [3i, 3i+1], khoảng mới phủ 40000 khoảng ở giữa
        int n = 200000;
        int[][] big = new int[n][];
        for (int i = 0; i < n; i++) big[i] = new int[] {3 * i, 3 * i + 1};
        int[] nw = {3 * 80000 + 2, 3 * 120000};
        cmp = 0;
        long t0 = System.nanoTime();
        int[][] r1 = insertResort(big, nw);
        double ms1 = (System.nanoTime() - t0) / 1e6;
        long cmp1 = cmp;
        cmp = 0;
        t0 = System.nanoTime();
        int[][] r2 = insertScan(big, nw);
        double ms2 = (System.nanoTime() - t0) / 1e6;
        long cmp2 = cmp;
        cmp = 0;
        copy = 0;
        t0 = System.nanoTime();
        int[][] r3 = insertBinary(big, nw);
        double ms3 = (System.nanoTime() - t0) / 1e6;
        String match = same(r1, r2) && same(r2, r3) ? "khớp" : "lệch";
        System.out.printf(Locale.ROOT,
                "n = %d, %d khoảng (%s): sắp lại %d lần so sánh (%.1f ms), một lượt %d bước (%.1f ms), nhị phân %d lần dò + %d lần chép (%.1f ms)%n",
                n, r2.length, match, cmp1, ms1, cmp2, ms2, cmp, copy, ms3);
    }
}
