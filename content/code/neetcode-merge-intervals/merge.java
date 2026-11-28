// Merge Intervals (LeetCode 56): vét cạn gộp từng cặp, sắp theo đầu trái rồi quét, đếm theo đầu trái
// Chạy: java merge.java
import java.util.*;
import java.util.function.Function;

public class merge {
    static long steps = 0;

    // Khoảng đóng [a, b] và [c, d] chồng nhau khi a <= d và c <= b (chạm nhau ở một đầu cũng tính)
    static boolean overlap(int[] x, int[] y) {
        return x[0] <= y[1] && y[0] <= x[1];
    }

    static int[][] copyAll(int[][] intervals) {
        int[][] out = new int[intervals.length][];
        for (int i = 0; i < intervals.length; i++) out[i] = intervals[i].clone();
        return out;
    }

    static final Comparator<int[]> BY_START = (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]);

    // Vét cạn: còn cặp nào chồng nhau thì gộp cặp đó rồi quét lại từ đầu, O(n³) trường hợp xấu
    static int[][] mergeBrute(int[][] intervals) {
        List<int[]> list = new ArrayList<>(Arrays.asList(copyAll(intervals)));
        boolean changed = true;
        while (changed) {
            changed = false;
            outer:
            for (int i = 0; i < list.size(); i++) {
                for (int j = i + 1; j < list.size(); j++) {
                    steps++;
                    if (overlap(list.get(i), list.get(j))) {
                        int[] x = list.get(i), y = list.get(j);
                        list.set(i, new int[] {Math.min(x[0], y[0]), Math.max(x[1], y[1])});
                        list.remove(j);
                        changed = true;
                        break outer;
                    }
                }
            }
        }
        list.sort(BY_START);
        return list.toArray(new int[0][]);
    }

    // Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
    static int[][] mergeIntervals(int[][] intervals) {
        int[][] sorted = copyAll(intervals);
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0])); // không dùng a[0] - b[0]: có thể tràn số
        List<int[]> out = new ArrayList<>();
        out.add(sorted[0]);
        for (int i = 1; i < sorted.length; i++) {
            int[] last = out.get(out.size() - 1);
            if (sorted[i][0] <= last[1]) {
                last[1] = Math.max(last[1], sorted[i][1]); // khoảng sau có thể nằm gọn trong khoảng trước
            } else {
                out.add(sorted[i]); // có khe hở: khoảng đang gộp đã xong
            }
        }
        return out.toArray(new int[0][]);
    }

    // Đếm theo đầu trái: far[v] = đầu phải xa nhất của các khoảng bắt đầu ở v, O(n + V)
    static int[][] mergeBucket(int[][] intervals) {
        int maxV = 0;
        for (int[] iv : intervals) maxV = Math.max(maxV, iv[1]);
        int[] far = new int[maxV + 1];
        Arrays.fill(far, -1);
        for (int[] iv : intervals) far[iv[0]] = Math.max(far[iv[0]], iv[1]);
        List<int[]> out = new ArrayList<>();
        for (int v = 0; v <= maxV; v++) {
            if (far[v] < 0) continue;
            if (!out.isEmpty() && v <= out.get(out.size() - 1)[1]) {
                int[] last = out.get(out.size() - 1);
                last[1] = Math.max(last[1], far[v]);
            } else out.add(new int[] {v, far[v]});
        }
        return out.toArray(new int[0][]);
    }

    // Bản sai 1: không sắp xếp, vẫn chỉ so với khoảng cuối
    static int[][] mergeNoSort(int[][] intervals) {
        int[][] list = copyAll(intervals);
        List<int[]> out = new ArrayList<>();
        out.add(list[0]);
        for (int i = 1; i < list.length; i++) {
            int[] last = out.get(out.size() - 1);
            if (list[i][0] <= last[1] && last[0] <= list[i][1]) {
                last[0] = Math.min(last[0], list[i][0]);
                last[1] = Math.max(last[1], list[i][1]);
            } else out.add(list[i]);
        }
        out.sort(BY_START);
        return out.toArray(new int[0][]);
    }

    // Bản sai 2: bỏ max, gán thẳng end của khoảng sau
    static int[][] mergeNoMax(int[][] intervals) {
        int[][] sorted = copyAll(intervals);
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> out = new ArrayList<>();
        out.add(sorted[0]);
        for (int i = 1; i < sorted.length; i++) {
            if (sorted[i][0] <= out.get(out.size() - 1)[1]) out.get(out.size() - 1)[1] = sorted[i][1];
            else out.add(sorted[i]);
        }
        return out.toArray(new int[0][]);
    }

    // Bản sai 3: so bằng <, hai khoảng chỉ chạm nhau ở một đầu không được gộp
    static int[][] mergeStrict(int[][] intervals) {
        int[][] sorted = copyAll(intervals);
        Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> out = new ArrayList<>();
        out.add(sorted[0]);
        for (int i = 1; i < sorted.length; i++) {
            int[] last = out.get(out.size() - 1);
            if (sorted[i][0] < last[1]) last[1] = Math.max(last[1], sorted[i][1]);
            else out.add(sorted[i]);
        }
        return out.toArray(new int[0][]);
    }

    static int[][] pool;
    static int total = 0, good = 0;
    static int[] wrong = new int[3];
    static List<Function<int[][], int[][]>> wrongs = List.of(merge::mergeNoSort, merge::mergeNoMax, merge::mergeStrict);

    static void walk(List<int[]> list) {
        if (!list.isEmpty()) {
            total++;
            int[][] in = list.toArray(new int[0][]);
            int[][] b = mergeBrute(in);
            if (Arrays.deepEquals(b, mergeIntervals(in)) && Arrays.deepEquals(b, mergeBucket(in))) good++;
            for (int k = 0; k < 3; k++) if (!Arrays.deepEquals(b, wrongs.get(k).apply(in))) wrong[k]++;
        }
        if (list.size() == 4) return;
        for (int[] iv : pool) {
            list.add(iv);
            walk(list);
            list.remove(list.size() - 1);
        }
    }

    public static void main(String[] args) {
        int[][][][] cases = {
            {{{5, 5}}, {{5, 5}}},
            {{{1, 2}, {3, 4}}, {{1, 2}, {3, 4}}},
            {{{2, 5}, {5, 9}}, {{2, 9}}},
            {{{1, 10}, {2, 3}, {4, 5}}, {{1, 10}}},
            {{{6, 8}, {1, 3}, {2, 4}}, {{1, 4}, {6, 8}}},
            {{{3, 3}, {3, 3}}, {{3, 3}}},
            {{{0, 0}, {1, 1}}, {{0, 0}, {1, 1}}},
            {{{1, 3}, {7, 9}, {2, 8}}, {{1, 9}}},
            {{{0, 10000}, {5000, 5000}}, {{0, 10000}}},
            {{{4, 6}, {1, 2}, {9, 12}, {5, 7}, {11, 11}}, {{1, 2}, {4, 7}, {9, 12}}},
        };
        int ok = 0;
        for (int[][][] c : cases) {
            int[][] b = mergeBrute(c[0]), m = mergeIntervals(c[0]), k = mergeBucket(c[0]);
            if (Arrays.deepEquals(b, c[1]) && Arrays.deepEquals(m, c[1]) && Arrays.deepEquals(k, c[1])) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(c[0]));
        }
        System.out.println(ok + "/" + cases.length + " ca đúng");

        // Đối chiếu: mọi danh sách 1–4 khoảng [s, e] với 0 <= s <= e <= 3
        List<int[]> p = new ArrayList<>();
        for (int s = 0; s <= 3; s++) for (int e = s; e <= 3; e++) p.add(new int[] {s, e});
        pool = p.toArray(new int[0][]);
        walk(new ArrayList<>());
        System.out.println(good + "/" + total + " ca đúng (đối chiếu vét cạn)");
        System.out.println("Không sắp xếp: sai " + wrong[0] + "/" + total + " ca");
        System.out.println("Bỏ max (gán end của khoảng sau): sai " + wrong[1] + "/" + total + " ca");
        System.out.println("So bằng < (khoảng chạm nhau không gộp): sai " + wrong[2] + "/" + total + " ca");

        // Đo: n = 5000 khoảng rời [2k, 2k + 1], xáo theo k = i * 2003 mod 5000
        int n = 5000;
        int[][] big = new int[n][];
        for (int i = 0; i < n; i++) {
            int k = (i * 2003) % n;
            big[i] = new int[] {2 * k, 2 * k + 1};
        }
        steps = 0;
        long t0 = System.nanoTime();
        int[][] b = mergeBrute(big);
        double bruteMs = (System.nanoTime() - t0) / 1e6;
        t0 = System.nanoTime();
        int[][] m = mergeIntervals(big);
        double sortMs = (System.nanoTime() - t0) / 1e6;
        t0 = System.nanoTime();
        int[][] k = mergeBucket(big);
        double bucketMs = (System.nanoTime() - t0) / 1e6;
        String match = Arrays.deepEquals(b, m) && Arrays.deepEquals(b, k) ? "khớp" : "lệch";
        System.out.printf(Locale.ROOT, "n = %d, %d khoảng (%s): vét cạn %d lần so cặp (%.1f ms), sắp + quét %.2f ms, đếm theo đầu trái %.2f ms%n",
            n, m.length, match, steps, bruteMs, sortMs, bucketMs);
    }
}
