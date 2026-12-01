// Rotate Image (LeetCode 48): ma trận vuông n x n, xoay 90° theo chiều kim đồng hồ, tại chỗ
// Quy ước của đề: 1 <= n <= 20, -1000 <= matrix[i][j] <= 1000, không được cấp phát ma trận thứ hai
// Chạy: java rotate.java
import java.util.Arrays;

public class rotate {
    static long swaps = 0;
    static long writes = 0;

    // Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
    static void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int t = matrix[i][j];
                matrix[i][j] = matrix[j][i];
                matrix[j][i] = t; // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
                swaps++;
            }
        }
        for (int i = 0; i < n; i++) {
            for (int lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
                int t = matrix[i][lo];
                matrix[i][lo] = matrix[i][hi];
                matrix[i][hi] = t; // đảo hàng i
                swaps++;
            }
        }
    }

    // Vét cạn: dựng ma trận mới theo new[j][n-1-i] = old[i][j], rồi copy lại vào matrix — O(n²) thời gian, O(n²) bộ nhớ phụ
    static void rotateBrute(int[][] matrix) {
        int n = matrix.length;
        int[][] out = new int[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                out[j][n - 1 - i] = matrix[i][j];
                writes++;
            }
        }
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                matrix[i][j] = out[i][j];
                writes++;
            }
        }
    }

    static int[][] cloneMat(int[][] m) {
        int[][] out = new int[m.length][];
        for (int i = 0; i < m.length; i++) out[i] = m[i].clone();
        return out;
    }

    static boolean matEq(int[][] a, int[][] b) {
        return Arrays.deepEquals(a, b);
    }

    // Bộ sinh ngẫu nhiên Park-Miller (MINSTD): cùng công thức ở cả bảy ngôn ngữ nên số ca đối chiếu ra giống nhau
    static class Rng {
        long state;

        Rng(long seed) {
            state = seed;
        }

        long next() {
            state = (state * 48271) % 2147483647L;
            return state;
        }

        long range(long lo, long hi) {
            double v = (double) next() / 2147483647.0;
            return lo + (long) (v * (hi - lo + 1));
        }
    }

    static int[][] randomMat(Rng rng, int n) {
        int[][] m = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) m[i][j] = (int) rng.range(-1000, 1000);
        return m;
    }

    static int[][][] cases() {
        return new int[][][] {
            {{7}},
            {{1, 2}, {3, 4}},
            {{2, 4, 6}, {8, 10, 12}, {14, 16, 18}},
            {{-5, 0, 3, 10}, {2, -8, 7, 1}, {9, 4, -1, 6}, {0, 5, 8, -3}},
            {{1, 1}, {1, 1}},
            {{-1000, 1, 2, 3, 4}, {5, 6, 7, 8, 9}, {10, 11, 12, 13, 14}, {15, 16, 17, 18, 1000}, {19, 20, 21, 22, 23}},
        };
    }

    static int[][][] expecteds() {
        return new int[][][] {
            {{7}},
            {{3, 1}, {4, 2}},
            {{14, 8, 2}, {16, 10, 4}, {18, 12, 6}},
            {{0, 9, 2, -5}, {5, 4, -8, 0}, {8, -1, 7, 3}, {-3, 6, 1, 10}},
            {{1, 1}, {1, 1}},
            {{19, 15, 10, 5, -1000}, {20, 16, 11, 6, 1}, {21, 17, 12, 7, 2}, {22, 18, 13, 8, 3}, {23, 1000, 14, 9, 4}},
        };
    }

    static int[] runCases() {
        int ok = 0, total = 0;
        int[][][] cs = cases();
        int[][][] exp = expecteds();

        for (int c = 0; c < cs.length; c++) {
            total++;
            int[][] m = cloneMat(cs[c]);
            rotate(m);
            if (matEq(m, exp[c])) ok++;
        }

        // xoay 90° bốn lần phải quay lại đúng ma trận gốc (360°)
        total++;
        {
            int[][] original = {{-5, 0, 3, 10}, {2, -8, 7, 1}, {9, 4, -1, 6}, {0, 5, 8, -3}};
            int[][] m = cloneMat(original);
            for (int k = 0; k < 4; k++) rotate(m);
            if (matEq(m, original)) ok++;
        }

        // cách chính và vét cạn phải khớp nhau trên một ma trận 6x6 không nằm trong các ca trên
        total++;
        {
            int[][] m6 = new int[6][6];
            for (int i = 0; i < 6; i++)
                for (int j = 0; j < 6; j++) m6[i][j] = i * 6 + j - 18;
            int[][] a = cloneMat(m6);
            int[][] b = cloneMat(m6);
            rotate(a);
            rotateBrute(b);
            if (matEq(a, b)) ok++;
        }

        return new int[] {ok, total};
    }

    static int[] crossCheck(int trials) {
        Rng rng = new Rng(20261128);
        int ok = 0;
        for (int t = 0; t < trials; t++) {
            int n = (int) rng.range(1, 8);
            int[][] m = randomMat(rng, n);
            int[][] a = cloneMat(m);
            int[][] b = cloneMat(m);
            rotate(a);
            rotateBrute(b);
            if (matEq(a, b)) ok++;
        }
        return new int[] {ok, trials};
    }

    static long[] measure(int n) {
        int[][] m = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) m[i][j] = (i * n + j) % 2001 - 1000;
        int[][] a = cloneMat(m);
        int[][] b = cloneMat(m);
        swaps = 0;
        writes = 0;
        rotate(a);
        long s = swaps;
        rotateBrute(b);
        long w = writes;
        if (!matEq(a, b)) throw new AssertionError("rotate và rotateBrute lệch nhau ở phép đo");
        return new long[] {s, w, (long) n * n};
    }

    public static void main(String[] args) {
        int[] r = runCases();
        System.out.println(r[0] + "/" + r[1] + " ca đúng");

        int[] rc = crossCheck(3000);
        System.out.println(rc[0] + "/" + rc[1] + " ca đúng (đối chiếu vét cạn)");

        long[] ms = measure(50);
        System.out.printf("n = 50: tại chỗ %d phép tráo, bộ nhớ phụ 0 ô; vét cạn %d lần viết, bộ nhớ phụ %d ô (ma trận mới)%n", ms[0], ms[1], ms[2]);
    }
}
