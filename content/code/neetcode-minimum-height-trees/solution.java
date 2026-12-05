import java.util.*;

public class solution {
    // BEGIN SOLUTION
    static List<List<Integer>> adjacency(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }
        return adj;
    }

    // BFS từ start, trả về khoảng cách tới mọi đỉnh.
    static int[] distancesFrom(List<List<Integer>> adj, int start) {
        int[] dist = new int[adj.size()];
        Arrays.fill(dist, -1);
        dist[start] = 0;
        int[] queue = new int[adj.size()];
        int tail = 0;
        queue[tail++] = start;
        for (int head = 0; head < tail; head++) {
            int x = queue[head];
            for (int y : adj.get(x)) {
                if (dist[y] == -1) {
                    dist[y] = dist[x] + 1;
                    queue[tail++] = y;
                }
            }
        }
        return dist;
    }

    static int argmax(int[] xs) {
        int best = 0;
        for (int i = 1; i < xs.length; i++) if (xs[i] > xs[best]) best = i;
        return best;
    }

    // Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
    static List<Integer> rootsByBruteForce(int n, int[][] edges) {
        var adj = adjacency(n, edges);
        int best = n;
        List<Integer> roots = new ArrayList<>();
        for (int r = 0; r < n; r++) {
            int[] dist = distancesFrom(adj, r);
            int height = dist[argmax(dist)];
            if (height < best) {
                best = height;
                roots = new ArrayList<>(List.of(r));
            } else if (height == best) roots.add(r);
        }
        return roots;
    }

    // Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
    static List<Integer> findMinHeightTrees(int n, int[][] edges) {
        if (n == 1) return List.of(0);
        var adj = adjacency(n, edges);
        int[] degree = new int[n];
        List<Integer> leaves = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            degree[i] = adj.get(i).size();
            if (degree[i] == 1) leaves.add(i);
        }
        int remaining = n;
        while (remaining > 2) {
            remaining -= leaves.size();
            List<Integer> nextLeaves = new ArrayList<>();
            for (int leaf : leaves)
                for (int y : adj.get(leaf))
                    if (--degree[y] == 1) nextLeaves.add(y);
            leaves = nextLeaves;
        }
        return leaves;
    }

    // Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
    static List<Integer> rootsByDiameter(int n, int[][] edges) {
        var adj = adjacency(n, edges);
        int a = argmax(distancesFrom(adj, 0));
        int[] fromA = distancesFrom(adj, a);
        int b = argmax(fromA);
        // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
        List<Integer> path = new ArrayList<>(List.of(b));
        while (path.getLast() != a) {
            int x = path.getLast();
            for (int y : adj.get(x)) {
                if (fromA[y] == fromA[x] - 1) { path.add(y); break; }
            }
        }
        int mid = (path.size() - 1) / 2;
        return path.size() % 2 == 1 ? List.of(path.get(mid)) : List.of(path.get(mid), path.get(mid + 1));
    }
    // END SOLUTION

    interface Solver { List<Integer> solve(int n, int[][] edges); }

    static List<Integer> sorted(List<Integer> xs) {
        List<Integer> ys = new ArrayList<>(xs);
        Collections.sort(ys);
        return ys;
    }

    public static void main(String[] args) {
        Solver[] solvers = {solution::rootsByBruteForce, solution::findMinHeightTrees, solution::rootsByDiameter};
        Object[][] cases = {
            {1, new int[][] {}, List.of(0)},
            {2, new int[][] {{0, 1}}, List.of(0, 1)},
            {4, new int[][] {{1, 0}, {1, 2}, {1, 3}}, List.of(1)},
            {6, new int[][] {{3, 0}, {3, 1}, {3, 2}, {3, 4}, {5, 4}}, List.of(3, 4)},
            {7, new int[][] {{0, 1}, {1, 2}, {2, 3}, {3, 4}, {4, 5}, {5, 6}}, List.of(3)},
        };
        int ok = 0, total = cases.length + 1;
        for (Object[] c : cases) {
            boolean good = true;
            for (Solver s : solvers)
                if (!sorted(s.solve((int) c[0], (int[][]) c[1])).equals(c[2])) good = false;
            if (good) ok++;
        }
        Random rng = new Random(310);
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int n = 1 + rng.nextInt(60);
            int[][] edges = new int[n - 1][];
            for (int i = 1; i < n; i++) edges[i - 1] = new int[] {i, rng.nextInt(i)};
            var a = sorted(solvers[0].solve(n, edges));
            if (!a.equals(sorted(solvers[1].solve(n, edges))) || !a.equals(sorted(solvers[2].solve(n, edges)))) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + total + " ca đúng");
    }
}
