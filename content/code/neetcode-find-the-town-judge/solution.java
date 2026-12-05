// LC 997 Find the Town Judge: ba cách, cùng chạy trên một bộ ca.
import java.util.*;
import java.util.function.BiFunction;

public class Main {
    // BEGIN SOLUTION
    // Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
    static int findJudgeBrute(int n, int[][] trust) {
        for (int p = 1; p <= n; p++) {
            boolean trustsSomeone = false;
            int trustedBy = 0;
            for (int[] t : trust) {
                if (t[0] == p) trustsSomeone = true;
                if (t[1] == p) trustedBy++;
            }
            if (!trustsSomeone && trustedBy == n - 1) return p;
        }
        return -1;
    }

    // Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
    static int findJudgeDegrees(int n, int[][] trust) {
        int[] inDeg = new int[n + 1];
        int[] outDeg = new int[n + 1];
        for (int[] t : trust) {
            outDeg[t[0]]++;
            inDeg[t[1]]++;
        }
        for (int p = 1; p <= n; p++) {
            if (outDeg[p] == 0 && inDeg[p] == n - 1) return p;
        }
        return -1;
    }

    // Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
    static int findJudge(int n, int[][] trust) {
        int[] score = new int[n + 1];
        for (int[] t : trust) {
            score[t[0]]--;
            score[t[1]]++;
        }
        for (int p = 1; p <= n; p++) {
            if (score[p] == n - 1) return p;
        }
        return -1;
    }
    // END SOLUTION

    static long seed = 20261205L;

    static int rand(int n) {
        seed = seed * 48271L % 2147483647L;
        return (int) (seed % n);
    }

    // Thị trấn n người: thẩm phán 777, mọi người khác tin 777, thêm cạnh ngẫu nhiên tới đủ 10⁴ cạnh.
    static int[][] bigTown(int n, int judge, int edges) {
        Set<Long> seen = new HashSet<>();
        List<int[]> trust = new ArrayList<>();
        for (int p = 1; p <= n; p++) {
            if (p != judge && seen.add((long) p * 2000 + judge)) trust.add(new int[] {p, judge});
        }
        while (trust.size() < edges) {
            int a = 1 + rand(n);
            if (a == judge) continue;
            int b = 1 + rand(n);
            if (a != b && seen.add((long) a * 2000 + b)) trust.add(new int[] {a, b});
        }
        return trust.toArray(new int[0][]);
    }

    public static void main(String[] args) {
        List<BiFunction<Integer, int[][], Integer>> solvers =
            List.of(Main::findJudgeBrute, Main::findJudgeDegrees, Main::findJudge);
        Object[][] cases = {
            {1, new int[][] {}, 1},
            {2, new int[][] {}, -1},
            {4, new int[][] {{1, 3}, {2, 3}, {4, 3}}, 3},
            {4, new int[][] {{1, 3}, {2, 3}, {4, 3}, {3, 2}}, -1},
            {4, new int[][] {{1, 3}, {2, 3}}, -1},
            {3, new int[][] {{1, 2}, {2, 1}, {3, 1}, {3, 2}}, -1},
            {5, new int[][] {{1, 5}, {2, 5}, {3, 5}, {4, 5}, {5, 1}}, -1},
            {1000, bigTown(1000, 777, 10000), 777},
        };
        int ok = 0;
        for (Object[] c : cases) {
            int n = (Integer) c[0];
            int[][] trust = (int[][]) c[1];
            int expected = (Integer) c[2];
            boolean good = true;
            for (BiFunction<Integer, int[][], Integer> solve : solvers) {
                if (solve.apply(n, trust) != expected) good = false;
            }
            if (good) ok++;
        }

        // Ca 9: 300 thị trấn ngẫu nhiên (nửa số có cài sẵn thẩm phán), ba cách phải ra cùng đáp án.
        boolean randomOk = true;
        for (int t = 0; t < 300; t++) {
            int n = 1 + rand(8);
            List<int[]> list = new ArrayList<>();
            for (int a = 1; a <= n; a++) {
                for (int b = 1; b <= n; b++) {
                    if (a != b && rand(3) == 0) list.add(new int[] {a, b});
                }
            }
            if (t % 2 == 0) {
                int judge = 1 + rand(n);
                list.removeIf(e -> e[0] == judge);
                Set<Integer> has = new HashSet<>();
                for (int[] e : list) if (e[1] == judge) has.add(e[0]);
                for (int p = 1; p <= n; p++) if (p != judge && !has.contains(p)) list.add(new int[] {p, judge});
                if (findJudge(n, list.toArray(new int[0][])) != judge) randomOk = false;
            }
            int[][] trust = list.toArray(new int[0][]);
            int first = findJudgeBrute(n, trust);
            for (BiFunction<Integer, int[][], Integer> solve : solvers) {
                if (solve.apply(n, trust) != first) randomOk = false;
            }
        }
        if (randomOk) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
