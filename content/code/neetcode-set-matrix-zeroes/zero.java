// Set Matrix Zeroes (LeetCode 73): vét cạn O(mn·(m+n)), cờ hàng/cột O(m+n), marker hàng 0/cột 0 O(1)
// Quy ước: nếu matrix[i][j] == 0 thì cả hàng i và cả cột j phải hoá 0, làm tại chỗ (in place)
// Chạy: java zero.java
import java.util.Arrays;

public class zero {
    static int[][] cloneMat(int[][] m) {
        int[][] out = new int[m.length][];
        for (int i = 0; i < m.length; i++) out[i] = m[i].clone(); // m.clone() chỉ chép mảng ngoài, phải chép từng hàng
        return out;
    }

    // Vét cạn: dò lại cả hàng và cột của ma trận GỐC cho từng ô. O(mn·(m+n)) thời gian, O(mn) bộ nhớ cho bản sao để đọc.
    static int[][] zeroesBrute(int[][] matrix) {
        int[][] src = cloneMat(matrix);
        int m = src.length, n = src[0].length;
        int[][] out = cloneMat(src);
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                boolean zero = false;
                for (int k = 0; k < n && !zero; k++) if (src[i][k] == 0) zero = true;
                for (int k = 0; k < m && !zero; k++) if (src[k][j] == 0) zero = true;
                if (zero) out[i][j] = 0;
            }
        }
        return out;
    }

    // Cờ hàng/cột: quét lượt 1 ghi nhớ hàng/cột nào có 0, quét lượt 2 áp dụng. O(mn) thời gian, O(m + n) bộ nhớ.
    static int[][] zeroesFlags(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean[] zeroRow = new boolean[m];
        boolean[] zeroCol = new boolean[n];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (matrix[i][j] == 0) { zeroRow[i] = true; zeroCol[j] = true; }
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (zeroRow[i] || zeroCol[j]) matrix[i][j] = 0;
        return matrix;
    }

    // Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
    // - Chụp firstRowZero trước khi hàng 0 bị ghi đè.
    // - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
    // - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó
    //   phải tách bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy).
    static int[][] setZeroes(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean firstRowZero = false;
        for (int j = 0; j < n; j++) if (matrix[0][j] == 0) firstRowZero = true;
        for (int i = 1; i < m; i++)
            for (int j = 0; j < n; j++)
                if (matrix[i][j] == 0) { matrix[i][0] = 0; matrix[0][j] = 0; } // j = 0: tự ghi dấu cột 0 vào góc (0,0)
        for (int i = 1; i < m; i++)
            for (int j = 1; j < n; j++)
                if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;
        if (matrix[0][0] == 0) for (int i = 0; i < m; i++) matrix[i][0] = 0; // góc (0,0) báo cột 0 cần hoá 0
        if (firstRowZero) for (int j = 0; j < n; j++) matrix[0][j] = 0;
        return matrix;
    }

    // Bản sai thường gặp: quét một lượt, hễ gặp 0 thì HOÁ 0 NGAY cả hàng cả cột. Số 0 mới tạo ra lại bị coi là 0 "gốc"
    // ở các bước sau trong CÙNG lượt quét, nên lan rộng hơn đáp án đúng.
    static int[][] zeroesNaiveBug(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (matrix[i][j] == 0) {
                    for (int k = 0; k < n; k++) matrix[i][k] = 0;
                    for (int k = 0; k < m; k++) matrix[k][j] = 0;
                }
        return matrix;
    }

    static boolean matEq(int[][] a, int[][] b) {
        if (a.length != b.length) return false;
        for (int i = 0; i < a.length; i++) if (!Arrays.equals(a[i], b[i])) return false;
        return true;
    }

    public static void main(String[] args) {
        int[][][][] cases = {
            {{{0}}, {{0}}},
            {{{5}}, {{5}}},
            {{{1, 0, 3}}, {{0, 0, 0}}},
            {{{1}, {0}, {3}}, {{0}, {0}, {0}}},
            {{{0, 2, 3}, {4, 5, 6}, {7, 8, 9}}, {{0, 0, 0}, {0, 5, 6}, {0, 8, 9}}},
            {{{1, 2}, {3, 4}}, {{1, 2}, {3, 4}}},
            {{{0, 0}, {0, 0}}, {{0, 0}, {0, 0}}},
            {{{1, 2, 3, 4}, {5, 0, 7, 8}}, {{1, 0, 3, 4}, {0, 0, 0, 0}}},
            {{{-1, 0, -3}, {4, 5, 6}}, {{0, 0, 0}, {4, 0, 6}}},
            {{{1, 2, 3}, {4, 5, 6}, {7, 8, 0}}, {{1, 2, 0}, {4, 5, 0}, {0, 0, 0}}},
            {{{1, 0, 1}, {1, 1, 1}, {1, 1, 1}}, {{0, 0, 0}, {1, 0, 1}, {1, 0, 1}}},
            {{{1, 1, 1}, {0, 1, 1}, {1, 1, 1}}, {{0, 1, 1}, {0, 0, 0}, {0, 1, 1}}},
        };
        int ok = 0;
        for (int[][][] c : cases) {
            int[][] in = c[0], want = c[1];
            int[][] brute = zeroesBrute(in);
            int[][] flags = zeroesFlags(cloneMat(in));
            int[][] opt = setZeroes(cloneMat(in));
            if (matEq(brute, want) && matEq(flags, want) && matEq(opt, want)) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(in));
        }
        System.out.println(ok + "/" + cases.length + " ca đúng");

        // Đối chiếu vét cạn: mọi ma trận nhị phân (0/1) với m, n từ 1 đến 4
        int total = 0, good = 0, wrongNaive = 0;
        for (int m = 1; m <= 4; m++) {
            for (int n = 1; n <= 4; n++) {
                int cells = m * n;
                for (int mask = 0; mask < (1 << cells); mask++) {
                    int[][] mat = new int[m][n];
                    for (int i = 0; i < m; i++)
                        for (int j = 0; j < n; j++)
                            mat[i][j] = (mask >> (i * n + j)) & 1;
                    total++;
                    int[][] ref = zeroesBrute(mat);
                    int[][] flags = zeroesFlags(cloneMat(mat));
                    int[][] opt = setZeroes(cloneMat(mat));
                    if (matEq(flags, ref) && matEq(opt, ref)) good++;
                    int[][] naive = zeroesNaiveBug(cloneMat(mat));
                    if (!matEq(naive, ref)) wrongNaive++;
                }
            }
        }
        System.out.println(good + "/" + total + " ca đúng (đối chiếu vét cạn)");
        System.out.println("Quét một lượt, hoá 0 ngay khi gặp: sai " + wrongNaive + "/" + total + " ca");

        // Đo: m = n = 200 (biên trên của đề), rắc 0 theo công thức cố định
        int M = 200, N = 200;
        int[][] big = new int[M][N];
        for (int i = 0; i < M; i++)
            for (int j = 0; j < N; j++)
                big[i][j] = (i * 37 + j * 11) % 23 == 0 ? 0 : i * N + j + 1;
        long t0 = System.nanoTime();
        int[][] rb = zeroesBrute(big);
        double bruteMs = (System.nanoTime() - t0) / 1e6;
        t0 = System.nanoTime();
        int[][] rf = zeroesFlags(cloneMat(big));
        double flagsMs = (System.nanoTime() - t0) / 1e6;
        t0 = System.nanoTime();
        int[][] ro = setZeroes(cloneMat(big));
        double optMs = (System.nanoTime() - t0) / 1e6;
        String match = (matEq(rb, rf) && matEq(rf, ro)) ? "khớp" : "lệch";
        System.out.printf("m = n = %d, ba cách %s: vét cạn %.2f ms, cờ hàng/cột %.2f ms, marker %.2f ms%n", M, match, bruteMs, flagsMs, optMs);
    }
}
