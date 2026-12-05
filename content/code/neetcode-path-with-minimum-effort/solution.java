// LeetCode 1631 · Path With Minimum Effort
// Ba cách: Dijkstra minimax, tìm nhị phân trên ngưỡng + BFS, Kruskal + Union-Find.
// Chạy: java solution.java
import java.util.*;

public class solution {
    static final int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    // BEGIN SOLUTION
    static int minimumEffortDijkstra(int[][] heights) {
        int rows = heights.length, cols = heights[0].length;
        int[] best = new int[rows * cols];
        Arrays.fill(best, Integer.MAX_VALUE);
        best[0] = 0;
        var heap = new PriorityQueue<int[]>((a, b) -> Integer.compare(a[0], b[0]));
        heap.add(new int[] {0, 0});
        while (!heap.isEmpty()) {
            int[] cur = heap.poll();
            int effort = cur[0], cell = cur[1];
            if (effort > best[cell]) continue; // bản ghi cũ
            if (cell == rows * cols - 1) return effort;
            int r = cell / cols, c = cell % cols;
            for (int[] d : DIRS) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                int next = Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]));
                if (next < best[nr * cols + nc]) {
                    best[nr * cols + nc] = next;
                    heap.add(new int[] {next, nr * cols + nc});
                }
            }
        }
        return 0;
    }

    static int minimumEffortBinarySearch(int[][] heights) {
        int lo = 0, hi = 1_000_000;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (reachable(heights, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    static boolean reachable(int[][] heights, int limit) {
        int rows = heights.length, cols = heights[0].length;
        boolean[] seen = new boolean[rows * cols];
        int[] queue = new int[rows * cols];
        int head = 0, tail = 0;
        queue[tail++] = 0;
        seen[0] = true;
        while (head < tail) {
            int cell = queue[head++];
            if (cell == rows * cols - 1) return true;
            int r = cell / cols, c = cell % cols;
            for (int[] d : DIRS) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                int id = nr * cols + nc;
                if (seen[id] || Math.abs(heights[nr][nc] - heights[r][c]) > limit) continue;
                seen[id] = true;
                queue[tail++] = id;
            }
        }
        return false;
    }

    static int minimumEffortKruskal(int[][] heights) {
        int rows = heights.length, cols = heights[0].length;
        int last = rows * cols - 1;
        if (last == 0) return 0;
        var edges = new ArrayList<int[]>();
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (c + 1 < cols) edges.add(new int[] {Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1});
                if (r + 1 < rows) edges.add(new int[] {Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c});
            }
        }
        edges.sort((a, b) -> Integer.compare(a[0], b[0]));
        int[] parent = new int[rows * cols];
        for (int i = 0; i < parent.length; i++) parent[i] = i;
        for (int[] e : edges) {
            parent[find(parent, e[1])] = find(parent, e[2]);
            if (find(parent, 0) == find(parent, last)) return e[0];
        }
        return 0;
    }

    static int find(int[] parent, int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    // END SOLUTION

    static long seed = 2026;

    static int rand(int n) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % n);
    }

    public static void main(String[] args) {
        int[][][] grids = {
            {{5}},
            {{1, 10, 1}, {1, 10, 1}, {1, 1, 1}},
            {{1, 3}, {6, 2}},
            {{1, 9, 1, 2, 3}, {2, 9, 2, 9, 4}, {3, 4, 3, 9, 5}},
            {{1, 4, 2, 8}},
            {{3}, {3}, {10}},
        };
        int[] wants = {0, 0, 2, 1, 6, 7};
        int ok = 0;
        for (int i = 0; i < grids.length; i++) {
            var g = grids[i];
            if (minimumEffortDijkstra(g) == wants[i] && minimumEffortBinarySearch(g) == wants[i]
                    && minimumEffortKruskal(g) == wants[i]) ok++;
            else System.out.println("sai: " + Arrays.deepToString(g));
        }
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int rows = 1 + rand(6), cols = 1 + rand(6);
            int[][] g = new int[rows][cols];
            for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) g[r][c] = 1 + rand(20);
            int a = minimumEffortDijkstra(g);
            if (minimumEffortBinarySearch(g) != a || minimumEffortKruskal(g) != a) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (grids.length + 1) + " ca đúng");
    }
}
