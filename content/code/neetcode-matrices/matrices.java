// Ma trận (NeetCode MISC-06): dùng chính lưới 2D làm bộ nhớ phụ, thay vì cấp phát mảng/tập thứ hai.
import java.util.*;

public class matrices {

    // Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
    static void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int tmp = matrix[i][j]; // chỉ nửa trên, nửa dưới tự khớp
                matrix[i][j] = matrix[j][i];
                matrix[j][i] = tmp;
            }
        }
        for (int[] row : matrix) { // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
            for (int l = 0, r = row.length - 1; l < r; l++, r--) {
                int tmp = row[l];
                row[l] = row[r];
                row[r] = tmp;
            }
        }
    }

    // Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
    static List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1;
        int left = 0, right = matrix[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) res.add(matrix[top][j]);
            top++;
            for (int i = top; i <= bottom; i++) res.add(matrix[i][right]);
            right--;
            if (top <= bottom) { // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
                for (int j = right; j >= left; j--) res.add(matrix[bottom][j]);
                bottom--;
            }
            if (left <= right) { // cột trái còn chưa đi (ma trận không chỉ còn một cột)
                for (int i = bottom; i >= top; i--) res.add(matrix[i][left]);
                left++;
            }
        }
        return res;
    }

    // Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
    static void setZeroes(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean firstRowZero = false;
        for (int v : matrix[0]) if (v == 0) firstRowZero = true; // lưu trước khi bước đánh dấu ghi đè lên (0, *)
        boolean firstColZero = false;
        for (int[] row : matrix) if (row[0] == 0) firstColZero = true; // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (matrix[i][j] == 0) {
                    matrix[i][0] = 0; // đánh dấu hàng i cần hoá 0
                    matrix[0][j] = 0; // đánh dấu cột j cần hoá 0
                }
            }
        }
        for (int i = 1; i < m; i++) { // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
            for (int j = 1; j < n; j++) {
                if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;
            }
        }
        if (firstColZero) for (int i = 0; i < m; i++) matrix[i][0] = 0; // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
        if (firstRowZero) for (int j = 0; j < n; j++) matrix[0][j] = 0; // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
    }

    // DetectSquares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
    static class DetectSquares {
        private final Map<Long, Integer> countMap = new HashMap<>(); // khoá (x,y) đóng gói, số lần add (trùng toạ độ vẫn tính riêng)

        private static long key(int x, int y) {
            return ((long) (x + 2000) << 20) | (long) (y + 2000);
        }

        void add(int[] point) {
            long k = key(point[0], point[1]);
            countMap.merge(k, 1, Integer::sum);
        }

        int count(int[] point) {
            int x = point[0], y = point[1];
            int total = 0;
            for (Map.Entry<Long, Integer> e : countMap.entrySet()) {
                long k = e.getKey();
                int px = (int) (k >> 20) - 2000;
                int py = (int) (k & 0xFFFFF) - 2000;
                if (px != x || py == y) continue; // cần cùng cột x, khác hàng y (cạnh > 0)
                int d = py - y; // cạnh hình vuông, có dấu
                for (int x2 : new int[]{x + d, x - d}) { // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                    int corner1 = countMap.getOrDefault(key(x2, y), 0);
                    int corner2 = countMap.getOrDefault(key(x2, py), 0);
                    total += e.getValue() * corner1 * corner2; // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
                }
            }
            return total;
        }
    }

    // Đáp án mong đợi tính trước bằng vét cạn độc lập (xoay bằng mảng mới, mô phỏng xoắn ốc, tìm 0 bằng Set, thử mọi bộ ba điểm).
    static String show(int[][] x) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < x.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(Arrays.toString(x[i]).replace(" ", ""));
        }
        return sb.append("]").toString();
    }

    static String showInts(List<Integer> x) {
        return x.toString().replace(" ", "");
    }

    static String runRotate(int[][] m) {
        rotate(m);
        return show(m);
    }

    static String runSetZeroes(int[][] m) {
        setZeroes(m);
        return show(m);
    }

    static int runDetect(Object[][] ops) {
        DetectSquares ds = new DetectSquares();
        int last = -1;
        for (Object[] o : ops) {
            String kind = (String) o[0];
            int[] pt = (int[]) o[1];
            if (kind.equals("add")) ds.add(pt);
            else last = ds.count(pt);
        }
        return last;
    }

    public static void main(String[] args) {
        record Case(String name, java.util.function.Supplier<Object> run, Object want) {}
        List<Case> cases = List.of(
            new Case("rotate 1x1", () -> runRotate(new int[][]{{5}}), "[[5]]"),
            new Case("rotate 2x2", () -> runRotate(new int[][]{{1, 2}, {3, 4}}), "[[3,1],[4,2]]"),
            new Case("rotate 3x3 đề gốc", () -> runRotate(new int[][]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}), "[[7,4,1],[8,5,2],[9,6,3]]"),
            new Case("rotate 4x4 đề gốc", () -> runRotate(new int[][]{{5, 1, 9, 11}, {2, 4, 8, 10}, {13, 3, 6, 7}, {15, 14, 12, 16}}), "[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]"),
            new Case("rotate số âm", () -> runRotate(new int[][]{{-1, -2}, {-3, -4}}), "[[-3,-1],[-4,-2]]"),
            new Case("rotate không nhầm hướng", () -> runRotate(new int[][]{{1, 1, 1}, {2, 2, 2}, {3, 3, 3}}), "[[3,2,1],[3,2,1],[3,2,1]]"),
            new Case("spiral 3x3", () -> showInts(spiralOrder(new int[][]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}})), "[1,2,3,6,9,8,7,4,5]"),
            new Case("spiral 3x4 rộng hơn cao", () -> showInts(spiralOrder(new int[][]{{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}})), "[1,2,3,4,8,12,11,10,9,5,6,7]"),
            new Case("spiral 4x3 cao hơn rộng", () -> showInts(spiralOrder(new int[][]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}, {10, 11, 12}})), "[1,2,3,6,9,12,11,10,7,4,5,8]"),
            new Case("spiral một hàng", () -> showInts(spiralOrder(new int[][]{{1, 2, 3, 4}})), "[1,2,3,4]"),
            new Case("spiral một cột", () -> showInts(spiralOrder(new int[][]{{1}, {2}, {3}})), "[1,2,3]"),
            new Case("spiral 1x1", () -> showInts(spiralOrder(new int[][]{{7}})), "[7]"),
            new Case("zeroes không có 0", () -> runSetZeroes(new int[][]{{1, 2}, {3, 4}}), "[[1,2],[3,4]]"),
            new Case("zeroes 0 giữa đề gốc", () -> runSetZeroes(new int[][]{{1, 1, 1}, {1, 0, 1}, {1, 1, 1}}), "[[1,0,1],[0,0,0],[1,0,1]]"),
            new Case("zeroes 0 ở (0,0) đề gốc", () -> runSetZeroes(new int[][]{{0, 1, 2, 0}, {3, 4, 5, 2}, {1, 3, 1, 5}}), "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]"),
            new Case("zeroes 0 chỉ ở cột, không ở hàng 0", () -> runSetZeroes(new int[][]{{1, 2, 3}, {0, 5, 6}, {7, 8, 9}}), "[[0,2,3],[0,0,0],[0,8,9]]"),
            new Case("zeroes toàn 0", () -> runSetZeroes(new int[][]{{0, 0}, {0, 0}}), "[[0,0],[0,0]]"),
            new Case("zeroes một hàng", () -> runSetZeroes(new int[][]{{1, 0, 3}}), "[[0,0,0]]"),
            new Case("detect ví dụ LeetCode: count đầu", () -> runDetect(new Object[][]{{"add", new int[]{3, 10}}, {"add", new int[]{11, 2}}, {"add", new int[]{3, 2}}, {"count", new int[]{11, 10}}}), 1),
            new Case("detect ví dụ LeetCode: không khớp", () -> runDetect(new Object[][]{{"add", new int[]{3, 10}}, {"add", new int[]{11, 2}}, {"add", new int[]{3, 2}}, {"count", new int[]{14, 8}}}), 0),
            new Case("detect ví dụ LeetCode: thêm trùng nhân đôi", () -> runDetect(new Object[][]{{"add", new int[]{3, 10}}, {"add", new int[]{11, 2}}, {"add", new int[]{3, 2}}, {"add", new int[]{11, 2}}, {"count", new int[]{11, 10}}}), 2),
            new Case("detect chưa có điểm nào", () -> runDetect(new Object[][]{{"count", new int[]{1, 1}}}), 0),
            new Case("detect chỉ điểm truy vấn", () -> runDetect(new Object[][]{{"add", new int[]{5, 5}}, {"count", new int[]{5, 5}}}), 0),
            new Case("detect bốn góc trùng nhân chồng", () -> runDetect(new Object[][]{
                {"add", new int[]{0, 0}}, {"add", new int[]{0, 0}}, {"add", new int[]{0, 2}}, {"add", new int[]{0, 2}},
                {"add", new int[]{2, 0}}, {"add", new int[]{2, 0}}, {"add", new int[]{2, 2}}, {"add", new int[]{2, 2}},
                {"count", new int[]{0, 0}}
            }), 8),
            new Case("detect thiếu góc", () -> runDetect(new Object[][]{{"add", new int[]{1, 1}}, {"add", new int[]{1, 5}}, {"count", new int[]{1, 1}}}), 0)
        );

        int ok = 0;
        for (Case c : cases) {
            Object got = c.run().get();
            if (got.equals(c.want())) ok++;
            else System.out.println("SAI " + c.name() + ": được " + got + ", cần " + c.want());
        }
        System.out.println(ok + "/" + cases.size() + " ca đúng");
    }
}
