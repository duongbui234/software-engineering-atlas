import java.util.*;
import java.util.function.Function;

public class solution {
    static class Node {
        public boolean val;
        public boolean isLeaf;
        public Node topLeft, topRight, bottomLeft, bottomRight;

        Node(boolean val, boolean isLeaf) { this.val = val; this.isLeaf = isLeaf; }

        Node(boolean val, boolean isLeaf, Node topLeft, Node topRight, Node bottomLeft, Node bottomRight) {
            this(val, isLeaf);
            this.topLeft = topLeft;
            this.topRight = topRight;
            this.bottomLeft = bottomLeft;
            this.bottomRight = bottomRight;
        }
    }

    // BEGIN SOLUTION
    // Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
    static Node constructNaive(int[][] grid) { return naive(grid, 0, 0, grid.length); }

    static Node naive(int[][] grid, int r, int c, int size) {
        int first = grid[r][c];
        boolean uniform = true;
        for (int i = r; i < r + size && uniform; i++) {
            for (int j = c; j < c + size; j++) {
                if (grid[i][j] != first) { uniform = false; break; }
            }
        }
        if (uniform) return new Node(first == 1, true);
        int h = size / 2;
        return new Node(true, false, naive(grid, r, c, h), naive(grid, r, c + h, h),
                naive(grid, r + h, c, h), naive(grid, r + h, c + h, h));
    }

    // Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
    static Node constructPrefix(int[][] grid) {
        int n = grid.length;
        int[][] sum = new int[n + 1][n + 1];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                sum[i + 1][j + 1] = grid[i][j] + sum[i][j + 1] + sum[i + 1][j] - sum[i][j];
            }
        }
        return prefix(sum, 0, 0, n);
    }

    static Node prefix(int[][] sum, int r, int c, int size) {
        int ones = sum[r + size][c + size] - sum[r][c + size] - sum[r + size][c] + sum[r][c];
        if (ones == 0 || ones == size * size) return new Node(ones > 0, true);
        int h = size / 2;
        return new Node(true, false, prefix(sum, r, c, h), prefix(sum, r, c + h, h),
                prefix(sum, r + h, c, h), prefix(sum, r + h, c + h, h));
    }

    // Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
    static Node construct(int[][] grid) { return merge(grid, 0, 0, grid.length); }

    static Node merge(int[][] grid, int r, int c, int size) {
        if (size == 1) return new Node(grid[r][c] == 1, true);
        int h = size / 2;
        Node tl = merge(grid, r, c, h), tr = merge(grid, r, c + h, h);
        Node bl = merge(grid, r + h, c, h), br = merge(grid, r + h, c + h, h);
        if (tl.isLeaf && tr.isLeaf && bl.isLeaf && br.isLeaf
                && tl.val == tr.val && tl.val == bl.val && tl.val == br.val) {
            return new Node(tl.val, true);
        }
        return new Node(true, false, tl, tr, bl, br);
    }
    // END SOLUTION

    // Lá ghi 1 hoặc 0, nút trong ghi (bốn con theo thứ tự TL, TR, BL, BR).
    static String show(Node n) {
        if (n.isLeaf) return n.val ? "1" : "0";
        return "(" + show(n.topLeft) + show(n.topRight) + show(n.bottomLeft) + show(n.bottomRight) + ")";
    }

    public static void main(String[] args) {
        int[][][] grids = {
            {{1}},
            {{0, 1}, {1, 0}},
            {{0, 0, 0, 0}, {0, 0, 0, 0}, {0, 0, 0, 0}, {0, 0, 0, 0}},
            {{1, 1, 0, 0}, {1, 1, 0, 0}, {0, 0, 0, 0}, {0, 0, 0, 0}},
            {{0, 0, 1, 0}, {0, 0, 0, 1}, {1, 1, 1, 1}, {1, 1, 1, 1}},
        };
        String[] expected = {"1", "(0110)", "0", "(1000)", "(0(1001)11)"};
        List<Function<int[][], Node>> solvers =
                List.of(solution::constructNaive, solution::constructPrefix, solution::construct);
        int ok = 0;
        for (int i = 0; i < grids.length; i++) {
            final int k = i;
            if (solvers.stream().allMatch(f -> show(f.apply(grids[k])).equals(expected[k]))) ok++;
        }

        // Ca lớn: lưới 64×64 ghép từ các khối 8×8 đồng màu (MINSTD, seed 42); ba cách phải ra cùng cây.
        long seed = 42;
        int[][] blocks = new int[8][8];
        for (int i = 0; i < 8; i++) {
            for (int j = 0; j < 8; j++) {
                seed = seed * 48271 % 2147483647;
                blocks[i][j] = (int) (seed % 2);
            }
        }
        int[][] big = new int[64][64];
        for (int i = 0; i < 64; i++) for (int j = 0; j < 64; j++) big[i][j] = blocks[i >> 3][j >> 3];
        String first = show(constructNaive(big));
        if (!first.contains("(0000)") && !first.contains("(1111)")
                && solvers.stream().allMatch(f -> show(f.apply(big)).equals(first))) ok++;
        System.out.println(ok + "/" + (grids.length + 1) + " ca đúng");
    }
}
