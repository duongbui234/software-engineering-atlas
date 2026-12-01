// Spiral Matrix (LeetCode 54): ma trận m×n, không nhất thiết vuông, đi theo chiều kim đồng hồ
// Quy ước: hàng trên → cột phải → hàng dưới → cột trái, mỗi lần đi hết một cạnh thì co biên đó vào
// Chạy: java spiral.java
import java.util.*;

public class spiral {
    // Trọng tài: mô phỏng bốn hướng phải/xuống/trái/lên bằng ma trận visited, đổi hướng khi ô kế
    // tiếp ra ngoài biên hoặc đã đi qua. Cách viết độc lập với cách chính, dùng để đối chiếu.
    static List<Integer> spiralOrderSim(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean[][] visited = new boolean[m][n];
        int[][] dirs = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}}; // phải, xuống, trái, lên
        List<Integer> res = new ArrayList<>();
        int row = 0, col = 0, d = 0;
        for (int step = 0; step < m * n; step++) {
            res.add(matrix[row][col]);
            visited[row][col] = true;
            int nr = row + dirs[d][0], nc = col + dirs[d][1];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) {
                d = (d + 1) % 4;
            }
            row += dirs[d][0];
            col += dirs[d][1];
        }
        return res;
    }

    // Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
    static List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1;
        int left = 0, right = matrix[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int col = left; col <= right; col++) res.add(matrix[top][col]);
            top++;
            if (top > bottom) break; // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
            for (int row = top; row <= bottom; row++) res.add(matrix[row][right]);
            right--;
            if (left > right) break; // chỉ còn 1 cột: đừng đi lại theo hàng dưới
            for (int col = right; col >= left; col--) res.add(matrix[bottom][col]);
            bottom--;
            if (top > bottom) break;
            for (int row = bottom; row >= top; row--) res.add(matrix[row][left]);
            left++;
        }
        return res;
    }

    // Sai lầm A: giả định ma trận vuông, lấy luôn số hàng làm số cột
    static List<Double> spiralOrderSquareBug(int[][] matrix) {
        List<Double> res = new ArrayList<>();
        int size = matrix.length; // BUG: bỏ qua số cột thật của matrix[0]
        int top = 0, bottom = size - 1;
        int left = 0, right = size - 1;
        while (top <= bottom && left <= right) {
            for (int col = left; col <= right; col++) res.add(get(matrix, top, col));
            top++;
            if (top > bottom) break;
            for (int row = top; row <= bottom; row++) res.add(get(matrix, row, right));
            right--;
            if (left > right) break;
            for (int col = right; col >= left; col--) res.add(get(matrix, bottom, col));
            bottom--;
            if (top > bottom) break;
            for (int row = bottom; row >= top; row--) res.add(get(matrix, row, left));
            left++;
        }
        return res;
    }

    static double get(int[][] matrix, int r, int c) {
        if (r >= 0 && r < matrix.length && c >= 0 && c < matrix[r].length) return matrix[r][c];
        return Double.NaN;
    }

    // Sai lầm B: thiếu hai lần kiểm tra biên giữa các cạnh
    static List<Integer> spiralOrderNoCheckBug(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1;
        int left = 0, right = matrix[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int col = left; col <= right; col++) res.add(matrix[top][col]);
            top++;
            for (int row = top; row <= bottom; row++) res.add(matrix[row][right]);
            right--;
            for (int col = right; col >= left; col--) res.add(matrix[bottom][col]);
            bottom--;
            for (int row = bottom; row >= top; row--) res.add(matrix[row][left]);
            left++;
        }
        return res;
    }

    static boolean eqIntList(List<Integer> a, List<Integer> b) {
        return a.equals(b);
    }

    static boolean eqDoubleList(List<Double> a, List<Integer> b) {
        if (a.size() != b.size()) return false;
        for (int i = 0; i < a.size(); i++) if (a.get(i) != (double) b.get(i)) return false;
        return true;
    }

    static int[][] buildMatrix(int m, int n, int v) {
        int[][] res = new int[m][n];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                res[i][j] = ((v * 97 + m * 31 + n * 19 + i * 13 + j * 7) % 201) - 100;
        return res;
    }

    public static void main(String[] args) {
        Object[][] hardCases = {
            {new int[][] {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}, new int[] {1, 2, 3, 6, 9, 8, 7, 4, 5}},
            {new int[][] {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}}, new int[] {1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7}},
            {new int[][] {{7}}, new int[] {7}},
            {new int[][] {{1, 2, 3, 4, 5}}, new int[] {1, 2, 3, 4, 5}},
            {new int[][] {{1}, {2}, {3}, {4}}, new int[] {1, 2, 3, 4}},
            {new int[][] {{1, 2}, {3, 4}}, new int[] {1, 2, 4, 3}},
            {new int[][] {{1, 2, 3}, {4, 5, 6}}, new int[] {1, 2, 3, 6, 5, 4}},
            {new int[][] {{1, 2}, {3, 4}, {5, 6}}, new int[] {1, 2, 4, 6, 5, 3}},
            {new int[][] {{-1, -2}, {-3, -4}}, new int[] {-1, -2, -4, -3}},
        };
        int ok = 0;
        for (Object[] c : hardCases) {
            int[][] matrix = (int[][]) c[0];
            int[] expected = (int[]) c[1];
            List<Integer> got = spiralOrder(matrix);
            boolean same = got.size() == expected.length;
            if (same) for (int i = 0; i < expected.length; i++) if (!got.get(i).equals(expected[i])) same = false;
            if (same) ok++;
        }
        System.out.println(ok + "/" + hardCases.length + " ca đúng");

        int total = 0, okMain = 0, failSquare = 0, failNoCheck = 0;
        for (int m = 1; m <= 8; m++) {
            for (int n = 1; n <= 8; n++) {
                for (int v = 0; v < 3; v++) {
                    int[][] matrix = buildMatrix(m, n, v);
                    total++;
                    List<Integer> ref = spiralOrderSim(matrix);
                    if (eqIntList(spiralOrder(matrix), ref)) okMain++;
                    if (!eqDoubleList(spiralOrderSquareBug(matrix), ref)) failSquare++;
                    if (!eqIntList(spiralOrderNoCheckBug(matrix), ref)) failNoCheck++;
                }
            }
        }
        System.out.println(okMain + "/" + total + " ca đúng (đối chiếu mô phỏng bốn hướng)");
        System.out.println("Giả định ma trận vuông: sai " + failSquare + "/" + total + " ca");
        System.out.println("Thiếu kiểm tra biên giữa các cạnh: sai " + failNoCheck + "/" + total + " ca");
    }
}
