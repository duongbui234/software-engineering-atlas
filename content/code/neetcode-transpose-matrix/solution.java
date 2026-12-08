// LeetCode 867: Transpose Matrix. Chạy: java solution.java
import java.util.Arrays;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
    static int[][] transpose(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        int[][] res = new int[n][m]; // n hàng, m cột: ngược với bản gốc
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) res[j][i] = matrix[i][j];
        }
        return res;
    }

    // Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
    static void transposeSquareInPlace(int[][] a) {
        int n = a.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int t = a[i][j]; a[i][j] = a[j][i]; a[j][i] = t;
            }
        }
    }

    // Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
    // Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
    // các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
    static void transposeFlatInPlace(int[] buf, int m, int n) {
        int size = m * n;
        boolean[] done = new boolean[size];
        for (int start = 1; start < size - 1; start++) { // ô đầu và ô cuối không đổi chỗ
            if (done[start]) continue;
            int p = start, carry = buf[start];
            do {
                int next = (p % n) * m + p / n;
                int t = buf[next]; buf[next] = carry; carry = t;
                done[next] = true;
                p = next;
            } while (p != start);
        }
    }
    // END SOLUTION

    static boolean allAgree(int[][] a, int[][] expected) {
        int m = a.length, n = a[0].length;
        if (!Arrays.deepEquals(transpose(a), expected)) return false;
        int[] buf = new int[m * n];
        for (int i = 0; i < m; i++) System.arraycopy(a[i], 0, buf, i * n, n);
        transposeFlatInPlace(buf, m, n);
        int[][] back = new int[n][];
        for (int j = 0; j < n; j++) back[j] = Arrays.copyOfRange(buf, j * m, (j + 1) * m);
        if (!Arrays.deepEquals(back, expected)) return false;
        if (m == n) {
            int[][] copy = new int[m][];
            for (int i = 0; i < m; i++) copy[i] = a[i].clone();
            transposeSquareInPlace(copy);
            if (!Arrays.deepEquals(copy, expected)) return false;
        }
        return true;
    }

    static long seed = 2024;

    static int rand(int k) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % k);
    }

    public static void main(String[] args) {
        int[][][][] cases = {
            {{{1, 2, 3}, {4, 5, 6}}, {{1, 4}, {2, 5}, {3, 6}}},
            {{{1, 2}, {3, 4}}, {{1, 3}, {2, 4}}},
            {{{7}}, {{7}}},
            {{{1, 2, 3, 4}}, {{1}, {2}, {3}, {4}}},
            {{{1}, {2}, {3}}, {{1, 2, 3}}},
            {{{-1000000000, 5}, {0, 1000000000}, {3, -3}}, {{-1000000000, 0, 3}, {5, 1000000000, -3}}},
            {{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}, {{1, 4, 7}, {2, 5, 8}, {3, 6, 9}}},
        };
        int ok = 0;
        for (int[][][] c : cases) {
            if (allAgree(c[0], c[1])) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(c[0]));
        }
        // Ca 8: 200 ma trận ngẫu nhiên tới 7 × 7 (bộ sinh Park-Miller cố định):
        // ba cách khớp với định nghĩa, và transpose hai lần trả lại bản gốc.
        boolean agree = true;
        for (int t = 0; t < 200; t++) {
            int m = 1 + rand(7), n = 1 + rand(7);
            int[][] a = new int[m][n];
            for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) a[i][j] = rand(100) - 50;
            int[][] expected = new int[n][m];
            for (int j = 0; j < n; j++) for (int i = 0; i < m; i++) expected[j][i] = a[i][j];
            if (!allAgree(a, expected) || !Arrays.deepEquals(transpose(transpose(a)), a)) {
                agree = false;
                System.out.println("lệch ở " + Arrays.deepToString(a));
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
