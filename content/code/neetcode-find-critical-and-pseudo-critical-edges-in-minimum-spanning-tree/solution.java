// LeetCode 1489 · Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree
// Kruskal một lần lấy giá MST, rồi với từng cạnh chạy lại Kruskal khi bỏ nó và khi ép nó.
// Đối chiếu với định nghĩa: duyệt mọi tập n - 1 cạnh trên đồ thị nhỏ.
// Chạy: java solution.java
import java.util.*;

public class solution {
    static class DSU {
        int[] parent, size;

        DSU(int n) {
            parent = new int[n];
            size = new int[n];
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        int find(int x) {
            while (parent[x] != x) {
                parent[x] = parent[parent[x]];
                x = parent[x];
            }
            return x;
        }

        boolean union(int a, int b) {
            a = find(a);
            b = find(b);
            if (a == b) return false;
            if (size[a] < size[b]) {
                int t = a; a = b; b = t;
            }
            parent[b] = a;
            size[a] += size[b];
            return true;
        }
    }

    // BEGIN SOLUTION
    static List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
        Integer[] order = new Integer[edges.length];
        for (int i = 0; i < order.length; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(edges[a][2], edges[b][2]));

        int base = mstWeight(n, edges, order, -1, -1);
        List<Integer> critical = new ArrayList<>(), pseudo = new ArrayList<>();
        for (int i = 0; i < edges.length; i++) {
            if (mstWeight(n, edges, order, i, -1) > base) critical.add(i); // thiếu nó thì đắt hơn hoặc đứt
            else if (mstWeight(n, edges, order, -1, i) == base) pseudo.add(i); // có nó vẫn đạt giá tốt nhất
        }
        return List.of(critical, pseudo);
    }

    static int mstWeight(int n, int[][] edges, Integer[] order, int skip, int force) {
        DSU dsu = new DSU(n);
        int weight = 0, used = 0;
        if (force >= 0) {
            dsu.union(edges[force][0], edges[force][1]);
            weight = edges[force][2];
            used = 1;
        }
        for (int i : order) {
            if (i != skip && dsu.union(edges[i][0], edges[i][1])) {
                weight += edges[i][2];
                used++;
            }
        }
        return used == n - 1 ? weight : Integer.MAX_VALUE;
    }
    // END SOLUTION

    static int best;
    static boolean[] inAll, inSome;

    static List<List<Integer>> bruteForce(int n, int[][] edges) {
        int m = edges.length;
        best = Integer.MAX_VALUE;
        inAll = new boolean[m];
        inSome = new boolean[m];
        choose(n, edges, 0, new ArrayDeque<>());
        List<Integer> critical = new ArrayList<>(), pseudo = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            if (inAll[i]) critical.add(i);
            else if (inSome[i]) pseudo.add(i);
        }
        return List.of(critical, pseudo);
    }

    static void choose(int n, int[][] edges, int start, Deque<Integer> pick) {
        if (pick.size() == n - 1) {
            DSU dsu = new DSU(n);
            int w = 0;
            for (int i : pick) {
                if (!dsu.union(edges[i][0], edges[i][1])) return;
                w += edges[i][2];
            }
            if (w < best) {
                best = w;
                for (int i = 0; i < edges.length; i++) inAll[i] = inSome[i] = pick.contains(i);
            } else if (w == best) {
                for (int i = 0; i < edges.length; i++) {
                    if (pick.contains(i)) inSome[i] = true;
                    else inAll[i] = false;
                }
            }
            return;
        }
        for (int i = start; i < edges.length; i++) {
            pick.addLast(i);
            choose(n, edges, i + 1, pick);
            pick.removeLast();
        }
    }

    static long seed = 2026;

    static int rand(int n) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % n);
    }

    static int[][] randomGraph(int n, int extraOneIn, int maxW) {
        List<int[]> edges = new ArrayList<>();
        Set<Integer> has = new HashSet<>();
        for (int v = 1; v < n; v++) {
            int u = rand(v);
            edges.add(new int[] {u, v, 1 + rand(maxW)});
            has.add(u * n + v);
        }
        for (int a = 0; a < n; a++)
            for (int b = a + 1; b < n; b++)
                if (!has.contains(a * n + b) && rand(extraOneIn) == 0) edges.add(new int[] {a, b, 1 + rand(maxW)});
        return edges.toArray(new int[0][]);
    }

    static boolean same(List<List<Integer>> got, List<List<Integer>> want) {
        List<List<Integer>> sorted = new ArrayList<>();
        for (var l : got) {
            var c = new ArrayList<>(l);
            Collections.sort(c);
            sorted.add(c);
        }
        return sorted.equals(want);
    }

    public static void main(String[] args) {
        int[] ns = {3, 3, 4, 4, 5, 2};
        int[][][] graphs = {
            {{0, 1, 1}, {1, 2, 2}, {0, 2, 3}},
            {{0, 1, 1}, {1, 2, 1}, {0, 2, 1}},
            {{0, 1, 5}, {1, 2, 3}, {2, 3, 7}},
            {{0, 1, 1}, {1, 2, 1}, {2, 3, 1}, {3, 0, 1}, {0, 2, 2}},
            {{0, 1, 1}, {1, 2, 1}, {2, 0, 1}, {2, 3, 4}, {3, 4, 2}, {2, 4, 2}},
            {{0, 1, 1000}},
        };
        List<List<List<Integer>>> wants = List.of(
            List.of(List.of(0, 1), List.of()),
            List.of(List.of(), List.of(0, 1, 2)),
            List.of(List.of(0, 1, 2), List.of()),
            List.of(List.of(), List.of(0, 1, 2, 3)),
            List.of(List.of(4, 5), List.of(0, 1, 2)),
            List.of(List.of(0), List.of()));
        int ok = 0;
        for (int i = 0; i < ns.length; i++) {
            if (same(findCriticalAndPseudoCriticalEdges(ns[i], graphs[i]), wants.get(i))) ok++;
            else System.out.println("sai: " + Arrays.deepToString(graphs[i]));
        }
        boolean agree = true;
        for (int t = 0; t < 200; t++) {
            int n = 2 + rand(5);
            int[][] edges = randomGraph(n, 2, 3);
            if (!same(findCriticalAndPseudoCriticalEdges(n, edges), bruteForce(n, edges))) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (ns.length + 1) + " ca đúng");
    }
}
