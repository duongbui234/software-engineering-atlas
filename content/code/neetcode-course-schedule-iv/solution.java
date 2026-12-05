import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
    static List<List<Integer>> graphOf(int n, int[][] prerequisites) {
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i < n; i++) next.add(new ArrayList<>());
        for (int[] e : prerequisites) next.get(e[0]).add(e[1]);
        return next;
    }

    // Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
    static List<Boolean> checkByDfs(int n, int[][] prerequisites, int[][] queries) {
        var next = graphOf(n, prerequisites);
        List<Boolean> ans = new ArrayList<>();
        for (int[] q : queries) {
            boolean found = false;
            boolean[] seen = new boolean[n];
            seen[q[0]] = true;
            Deque<Integer> stack = new ArrayDeque<>(List.of(q[0]));
            while (!stack.isEmpty() && !found) {
                int x = stack.pop();
                for (int y : next.get(x)) {
                    if (y == q[1]) { found = true; break; }
                    if (!seen[y]) { seen[y] = true; stack.push(y); }
                }
            }
            ans.add(found);
        }
        return ans;
    }

    // Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
    static List<Boolean> checkByFloyd(int n, int[][] prerequisites, int[][] queries) {
        boolean[][] reach = new boolean[n][n];
        for (int[] e : prerequisites) reach[e[0]][e[1]] = true;
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++) {
                if (!reach[i][k]) continue;
                for (int j = 0; j < n; j++) if (reach[k][j]) reach[i][j] = true;
            }
        List<Boolean> ans = new ArrayList<>();
        for (int[] q : queries) ans.add(reach[q[0]][q[1]]);
        return ans;
    }

    // Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
    static List<Boolean> checkIfPrerequisite(int n, int[][] prerequisites, int[][] queries) {
        var next = graphOf(n, prerequisites);
        int[] indegree = new int[n];
        for (int[] e : prerequisites) indegree[e[1]]++;
        // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
        boolean[][] before = new boolean[n][n];
        Deque<Integer> queue = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (indegree[i] == 0) queue.add(i);
        while (!queue.isEmpty()) {
            int a = queue.poll();
            for (int b : next.get(a)) {
                before[b][a] = true;
                for (int c = 0; c < n; c++) if (before[a][c]) before[b][c] = true;
                if (--indegree[b] == 0) queue.add(b);
            }
        }
        List<Boolean> ans = new ArrayList<>();
        for (int[] q : queries) ans.add(before[q[1]][q[0]]);
        return ans;
    }
    // END SOLUTION

    interface Solver { List<Boolean> solve(int n, int[][] pre, int[][] qs); }

    static int[][] randomDag(int n, double p, Random rng) {
        List<Integer> label = new ArrayList<>();
        for (int i = 0; i < n; i++) label.add(i);
        Collections.shuffle(label, rng);
        List<int[]> edges = new ArrayList<>();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (rng.nextDouble() < p) edges.add(new int[] {label.get(i), label.get(j)});
        return edges.toArray(new int[0][]);
    }

    public static void main(String[] args) {
        Solver[] solvers = {solution::checkByDfs, solution::checkByFloyd, solution::checkIfPrerequisite};
        Object[][] cases = {
            {2, new int[][] {{1, 0}}, new int[][] {{0, 1}, {1, 0}}, List.of(false, true)},
            {2, new int[][] {}, new int[][] {{1, 0}, {0, 1}}, List.of(false, false)},
            {3, new int[][] {{1, 2}, {1, 0}, {2, 0}}, new int[][] {{1, 0}, {1, 2}}, List.of(true, true)},
            {4, new int[][] {{0, 1}, {1, 2}, {2, 3}}, new int[][] {{0, 3}, {3, 0}, {1, 3}}, List.of(true, false, true)},
            {5, new int[][] {{0, 1}, {0, 2}, {3, 4}}, new int[][] {{0, 4}, {3, 4}, {1, 2}, {0, 2}}, List.of(false, true, false, true)},
        };
        int ok = 0, total = cases.length + 1;
        for (Object[] c : cases) {
            boolean good = true;
            for (Solver s : solvers)
                if (!s.solve((int) c[0], (int[][]) c[1], (int[][]) c[2]).equals(c[3])) good = false;
            if (good) ok++;
        }
        Random rng = new Random(1462);
        boolean agree = true;
        for (int t = 0; t < 200; t++) {
            int n = 2 + rng.nextInt(30);
            int[][] pre = randomDag(n, rng.nextDouble() * 0.4, rng);
            int[][] qs = new int[40][];
            for (int i = 0; i < 40; i++) {
                int u = rng.nextInt(n), v = rng.nextInt(n - 1);
                qs[i] = new int[] {u, v >= u ? v + 1 : v};
            }
            var a = solvers[0].solve(n, pre, qs);
            if (!a.equals(solvers[1].solve(n, pre, qs)) || !a.equals(solvers[2].solve(n, pre, qs))) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + total + " ca đúng");
    }
}
