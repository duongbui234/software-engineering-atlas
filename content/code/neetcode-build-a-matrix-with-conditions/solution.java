import java.util.*;
import java.util.function.BiFunction;

public class solution {
    // BEGIN SOLUTION
    // Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
    static int[] orderByKahn(int k, int[][] conditions) {
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i <= k; i++) next.add(new ArrayList<>());
        int[] indegree = new int[k + 1];
        for (int[] c : conditions) {
            next.get(c[0]).add(c[1]);
            indegree[c[1]]++;
        }
        int[] order = new int[k];
        int tail = 0;
        for (int x = 1; x <= k; x++) if (indegree[x] == 0) order[tail++] = x;
        for (int head = 0; head < tail; head++)
            for (int y : next.get(order[head]))
                if (--indegree[y] == 0) order[tail++] = y;
        return tail == k ? order : null;
    }

    // DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
    static int[] orderByDfs(int k, int[][] conditions) {
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i <= k; i++) next.add(new ArrayList<>());
        for (int[] c : conditions) next.get(c[0]).add(c[1]);
        int[] color = new int[k + 1]; // 0 trắng, 1 xám, 2 đen
        int[] order = new int[k];
        int filled = k; // điền từ cuối mảng lên = đảo danh sách "xong"
        // Tự giữ ngăn xếp: mỗi phần tử là {đỉnh, chỉ số hàng xóm kế tiếp}.
        for (int s = 1; s <= k; s++) {
            if (color[s] != 0) continue;
            color[s] = 1;
            Deque<int[]> stack = new ArrayDeque<>();
            stack.push(new int[] {s, 0});
            while (!stack.isEmpty()) {
                int[] top = stack.peek();
                int x = top[0];
                if (top[1] < next.get(x).size()) {
                    int y = next.get(x).get(top[1]++);
                    if (color[y] == 1) return null;
                    if (color[y] == 0) {
                        color[y] = 1;
                        stack.push(new int[] {y, 0});
                    }
                } else {
                    color[x] = 2;
                    order[--filled] = x;
                    stack.pop();
                }
            }
        }
        return order;
    }

    static int[][] buildWith(BiFunction<Integer, int[][], int[]> order, int k, int[][] rowConditions, int[][] colConditions) {
        int[] rows = order.apply(k, rowConditions), cols = order.apply(k, colConditions);
        if (rows == null || cols == null) return new int[0][0];
        int[] row = new int[k + 1], col = new int[k + 1];
        for (int i = 0; i < k; i++) row[rows[i]] = i;
        for (int j = 0; j < k; j++) col[cols[j]] = j;
        int[][] matrix = new int[k][k];
        for (int x = 1; x <= k; x++) matrix[row[x]][col[x]] = x;
        return matrix;
    }

    static int[][] buildMatrix(int k, int[][] rowConditions, int[][] colConditions) {
        return buildWith(solution::orderByKahn, k, rowConditions, colConditions);
    }

    static int[][] buildMatrixByDfs(int k, int[][] rowConditions, int[][] colConditions) {
        return buildWith(solution::orderByDfs, k, rowConditions, colConditions);
    }
    // END SOLUTION

    // Đáp án không duy nhất: kiểm từng điều kiện thay vì so với một ma trận cố định.
    static boolean valid(int k, int[][] rc, int[][] cc, int[][] m) {
        if (m.length != k) return false;
        int[] row = new int[k + 1], col = new int[k + 1];
        Arrays.fill(row, -1);
        for (int i = 0; i < k; i++) {
            if (m[i].length != k) return false;
            for (int j = 0; j < k; j++) {
                int x = m[i][j];
                if (x == 0) continue;
                if (x < 1 || x > k || row[x] != -1) return false;
                row[x] = i;
                col[x] = j;
            }
        }
        for (int x = 1; x <= k; x++) if (row[x] == -1) return false;
        for (int[] c : rc) if (row[c[0]] >= row[c[1]]) return false;
        for (int[] c : cc) if (col[c[0]] >= col[c[1]]) return false;
        return true;
    }

    static int[][] chain(int k) {
        int[][] out = new int[k - 1][];
        for (int i = 1; i < k; i++) out[i - 1] = new int[] {i, i + 1};
        return out;
    }

    interface Builder { int[][] build(int k, int[][] rc, int[][] cc); }

    public static void main(String[] args) {
        int[][] many = new int[10000][];
        for (int i = 0; i < 10000; i++) many[i] = new int[] {1 + i % 399, 2 + i % 399};
        int[][] reversed = chain(400);
        Collections.reverse(Arrays.asList(reversed));
        int[][] cyclic = Arrays.copyOf(chain(400), 400);
        cyclic[399] = new int[] {400, 1};
        Object[][] cases = {
            {3, new int[][] {{1, 2}, {3, 2}}, new int[][] {{2, 1}, {3, 2}}, true},
            {3, new int[][] {{1, 2}, {2, 3}, {3, 1}, {2, 3}}, new int[][] {{2, 1}}, false},
            {3, new int[][] {{1, 2}}, new int[][] {{2, 3}, {3, 2}}, false},
            {2, new int[][] {{1, 2}, {1, 2}, {1, 2}}, new int[][] {{2, 1}}, true},
            {4, new int[][] {{4, 1}}, new int[][] {{1, 4}}, true},
            {400, many, reversed, true},
            {400, chain(400), cyclic, false},
        };
        Builder[] builders = {solution::buildMatrix, solution::buildMatrixByDfs};
        int ok = 0;
        for (Object[] c : cases) {
            int k = (int) c[0];
            int[][] rc = (int[][]) c[1], cc = (int[][]) c[2];
            boolean possible = (boolean) c[3], good = true;
            for (Builder b : builders) {
                int[][] m = b.build(k, rc, cc);
                if (possible ? !valid(k, rc, cc, m) : m.length != 0) good = false;
            }
            if (good) ok++;
        }
        System.out.println(ok + "/" + cases.length + " ca đúng");
    }
}
