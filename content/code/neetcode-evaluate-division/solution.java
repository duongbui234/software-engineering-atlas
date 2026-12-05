// LeetCode 399. Evaluate Division: DFS mỗi truy vấn và union-find có trọng số.
// Chạy: java solution.java
import java.util.*;

class Solution {
    record Edge(String to, double weight) {}

    // Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
    static double[] calcByDfs(String[][] equations, double[] values, String[][] queries) {
        Map<String, List<Edge>> adj = new HashMap<>();
        for (int i = 0; i < equations.length; i++) {
            String a = equations[i][0], b = equations[i][1];
            adj.computeIfAbsent(a, k -> new ArrayList<>()).add(new Edge(b, values[i]));
            adj.computeIfAbsent(b, k -> new ArrayList<>()).add(new Edge(a, 1 / values[i]));
        }
        double[] out = new double[queries.length];
        for (int q = 0; q < queries.length; q++) {
            String c = queries[q][0], d = queries[q][1];
            out[q] = -1;
            if (!adj.containsKey(c) || !adj.containsKey(d)) continue;
            Set<String> seen = new HashSet<>(List.of(c));
            Deque<String> nodes = new ArrayDeque<>(List.of(c));
            Deque<Double> products = new ArrayDeque<>(List.of(1.0));
            while (!nodes.isEmpty()) {
                String x = nodes.pop();
                double product = products.pop();
                if (x.equals(d)) {
                    out[q] = product;
                    break;
                }
                for (Edge e : adj.get(x)) {
                    if (seen.add(e.to())) {
                        nodes.push(e.to());
                        products.push(product * e.weight());
                    }
                }
            }
        }
        return out;
    }

    // Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
    static Map<String, String> parent;
    static Map<String, Double> ratio;

    static String find(String x) {
        String p = parent.get(x);
        if (p.equals(x)) return x;
        String root = find(p);
        ratio.put(x, ratio.get(x) * ratio.get(p));
        parent.put(x, root);
        return root;
    }

    static double[] calcByWeightedDsu(String[][] equations, double[] values, String[][] queries) {
        parent = new HashMap<>();
        ratio = new HashMap<>();
        for (int i = 0; i < equations.length; i++) {
            String a = equations[i][0], b = equations[i][1];
            for (String v : equations[i]) {
                if (parent.putIfAbsent(v, v) == null) ratio.put(v, 1.0);
            }
            String ra = find(a), rb = find(b);
            if (!ra.equals(rb)) {
                parent.put(ra, rb);
                ratio.put(ra, values[i] * ratio.get(b) / ratio.get(a));
            }
        }
        double[] out = new double[queries.length];
        for (int q = 0; q < queries.length; q++) {
            String c = queries[q][0], d = queries[q][1];
            if (!parent.containsKey(c) || !parent.containsKey(d) || !find(c).equals(find(d))) out[q] = -1;
            else out[q] = ratio.get(c) / ratio.get(d);
        }
        return out;
    }

    // ---- kiểm tra ----
    record Case(String[][] equations, double[] values, String[][] queries, double[] want) {}

    static double h(int i) {
        return i % 5 + 1 + i / 10.0;
    }

    static Case generated() {
        List<String[]> eqs = new ArrayList<>();
        List<Double> vals = new ArrayList<>();
        for (int i = 1; i < 30; i++) {
            int j = (i * 7 + 3) % i;
            eqs.add(new String[]{"v" + i, "v" + j});
            vals.add(h(i) / h(j));
        }
        List<String[]> qs = new ArrayList<>();
        List<Double> want = new ArrayList<>();
        for (int i = 0; i < 30; i += 3) {
            for (int j = 0; j < 30; j += 4) {
                qs.add(new String[]{"v" + i, "v" + j});
                want.add(h(i) / h(j));
            }
        }
        qs.add(new String[]{"v1", "zz"});
        want.add(-1.0);
        return new Case(eqs.toArray(new String[0][]), vals.stream().mapToDouble(Double::doubleValue).toArray(),
            qs.toArray(new String[0][]), want.stream().mapToDouble(Double::doubleValue).toArray());
    }

    static boolean close(double got, double want) {
        return Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want));
    }

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new String[][]{{"x", "y"}, {"y", "z"}}, new double[]{3, 4},
                new String[][]{{"x", "z"}, {"z", "x"}, {"y", "x"}, {"x", "x"}, {"w", "w"}, {"x", "w"}},
                new double[]{12, 1.0 / 12, 1.0 / 3, 1, -1, -1}),
            new Case(new String[][]{{"p", "q"}, {"r", "s"}}, new double[]{2, 5},
                new String[][]{{"p", "s"}, {"q", "p"}, {"s", "r"}}, new double[]{-1, 0.5, 0.2}),
            new Case(new String[][]{{"a", "b"}, {"b", "c"}, {"a", "c"}}, new double[]{2, 3, 6},
                new String[][]{{"c", "a"}, {"b", "b"}}, new double[]{1.0 / 6, 1}),
            new Case(new String[][]{{"a", "b"}, {"c", "d"}, {"b", "d"}}, new double[]{2, 3, 5},
                new String[][]{{"a", "c"}, {"d", "a"}, {"c", "b"}}, new double[]{10.0 / 3, 1.0 / 10, 3.0 / 5}),
            new Case(new String[][]{{"k1", "k2"}}, new double[]{1.5},
                new String[][]{{"k2", "k1"}, {"k1", "k3"}}, new double[]{2.0 / 3, -1}),
            new Case(new String[][]{{"1", "01"}, {"01", "10"}}, new double[]{2, 3},
                new String[][]{{"1", "10"}, {"10", "1"}, {"01", "01"}, {"1", "2"}}, new double[]{6, 1.0 / 6, 1, -1}),
            generated(),
        };
        int ok = 0;
        for (Case c : cases) {
            double[] a = calcByDfs(c.equations(), c.values(), c.queries());
            double[] b = calcByWeightedDsu(c.equations(), c.values(), c.queries());
            boolean good = true;
            for (int i = 0; i < c.want().length; i++) {
                if (!close(a[i], c.want()[i]) || !close(b[i], c.want()[i])) good = false;
            }
            if (good) ok++;
            else System.out.println("sai: " + Arrays.toString(a) + " " + Arrays.toString(b));
        }
        System.out.println(ok + "/" + cases.length + " ca đúng");
    }
}
