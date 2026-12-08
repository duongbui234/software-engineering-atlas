// LeetCode 77: Combinations. Chạy: java solution.java
import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
    static List<List<Integer>> combineBitmask(int n, int k) {
        List<List<Integer>> result = new ArrayList<>();
        for (int mask = 0; mask < 1 << n; mask++) {
            if (Integer.bitCount(mask) != k) continue; // đếm bit bật, bỏ sớm
            List<Integer> pick = new ArrayList<>();
            for (int j = 0; j < n; j++) {
                if ((mask & (1 << j)) != 0) pick.add(j + 1);
            }
            result.add(pick);
        }
        return result;
    }

    // Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
    static List<List<Integer>> combineBasic(int n, int k) {
        List<List<Integer>> result = new ArrayList<>();
        walkBasic(n, k, 1, new ArrayList<>(), result);
        return result;
    }

    static void walkBasic(int n, int k, int start, List<Integer> path, List<List<Integer>> result) {
        if (path.size() == k) {
            result.add(new ArrayList<>(path)); // chép, vì path còn bị sửa tiếp
            return;
        }
        for (int i = start; i <= n; i++) {
            path.add(i);                  // chọn
            walkBasic(n, k, i + 1, path, result); // đi sâu
            path.remove(path.size() - 1); // gỡ lựa chọn theo chỉ số, không phải remove(Integer)
        }
    }

    // Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - path.size() số,
    // nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
    static List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> result = new ArrayList<>();
        walk(n, k, 1, new ArrayList<>(), result);
        return result;
    }

    static void walk(int n, int k, int start, List<Integer> path, List<List<Integer>> result) {
        int need = k - path.size();
        if (need == 0) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int i = start; i <= n - need + 1; i++) {
            path.add(i);
            walk(n, k, i + 1, path, result);
            path.remove(path.size() - 1);
        }
    }
    // END SOLUTION

    // ---- kiểm tra
    static String key(List<List<Integer>> combos) {
        List<String> parts = new ArrayList<>();
        for (List<Integer> c : combos) parts.add(c.toString());
        Collections.sort(parts);
        return String.join("|", parts);
    }

    static long binom(int n, int k) {
        long r = 1;
        for (int i = 1; i <= k; i++) r = r * (n - k + i) / i;
        return r;
    }

    static List<List<Integer>> lists(int[][] rows) {
        List<List<Integer>> out = new ArrayList<>();
        for (int[] row : rows) {
            List<Integer> l = new ArrayList<>();
            for (int v : row) l.add(v);
            out.add(l);
        }
        return out;
    }

    public static void main(String[] args) {
        int[][] nk = {{4, 2}, {1, 1}, {5, 5}, {4, 1}, {5, 3}};
        int[][][] expected = {
            {{1, 2}, {1, 3}, {1, 4}, {2, 3}, {2, 4}, {3, 4}},
            {{1}},
            {{1, 2, 3, 4, 5}},
            {{1}, {2}, {3}, {4}},
            {{1, 2, 3}, {1, 2, 4}, {1, 2, 5}, {1, 3, 4}, {1, 3, 5}, {1, 4, 5}, {2, 3, 4}, {2, 3, 5}, {2, 4, 5}, {3, 4, 5}},
        };
        int ok = 0;
        for (int c = 0; c < nk.length; c++) {
            int n = nk[c][0], k = nk[c][1];
            String want = key(lists(expected[c]));
            if (key(combineBitmask(n, k)).equals(want) && key(combineBasic(n, k)).equals(want) && key(combine(n, k)).equals(want)) ok++;
            else System.out.println("sai ở n=" + n + ", k=" + k);
        }
        // Ca 6: n = 20, k = 10. Đúng C(20, 10) = 184756 tổ hợp, mỗi tổ hợp tăng dần, không trùng.
        List<List<Integer>> all = combine(20, 10);
        Set<List<Integer>> seen = new HashSet<>(all);
        boolean increasing = true;
        for (List<Integer> c : all) {
            if (c.size() != 10) increasing = false;
            for (int i = 1; i < c.size(); i++) if (c.get(i - 1) >= c.get(i)) increasing = false;
        }
        if (all.size() == 184756 && seen.size() == 184756 && increasing && combineBasic(20, 10).size() == 184756) ok++;
        else System.out.println("sai ở n=20, k=10");
        // Ca 7: ba cách khớp nhau với mọi 1 ≤ k ≤ n ≤ 10, và số tổ hợp bằng C(n, k).
        boolean agree = true;
        for (int n = 1; n <= 10; n++) {
            for (int k = 1; k <= n; k++) {
                List<List<Integer>> a = combine(n, k);
                if (a.size() != binom(n, k) || !key(combineBasic(n, k)).equals(key(a)) || !key(combineBitmask(n, k)).equals(key(a))) agree = false;
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (nk.length + 2) + " ca đúng");
    }
}
