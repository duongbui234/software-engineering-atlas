// LeetCode 2709: Greatest Common Divisor Traversal.
// Chạy: java solution.java
import java.util.*;
import java.util.function.BooleanSupplier;

public class solution {
    static class DisjointSet {
        int[] parent, size;
        int groups;

        DisjointSet(int n) {
            parent = new int[n];
            size = new int[n];
            groups = n;
            for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        }

        int find(int x) {
            int root = x;
            while (parent[root] != root) root = parent[root];
            while (parent[x] != root) { int next = parent[x]; parent[x] = root; x = next; }
            return root;
        }

        void union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra == rb) return;
            if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
            parent[rb] = ra;
            size[ra] += size[rb];
            groups--;
        }
    }
    static int gcd(int a, int b) {
        while (b != 0) { int t = a % b; a = b; b = t; }
        return a;
    }

    // Cách 1: thử mọi cặp chỉ số, nối khi GCD > 1. O(n² log V).
    static boolean canTraverseByPairs(int[] nums) {
        int n = nums.length;
        DisjointSet dsu = new DisjointSet(n);
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (gcd(nums[i], nums[j]) > 1) dsu.union(i, j);
        return dsu.groups == 1;
    }

    // Cách 2: sàng ước nguyên tố nhỏ nhất, nối chỉ số với chỉ số đầu tiên
    // đã mang cùng thừa số nguyên tố.
    static boolean canTraverseAllPairs(int[] nums) {
        int n = nums.length;
        if (n == 1) return true;
        int maxV = 0;
        for (int v : nums) maxV = Math.max(maxV, v);
        int[] spf = new int[maxV + 1];
        for (int i = 2; i <= maxV; i++) {
            if (spf[i] != 0) continue;
            for (int j = i; j <= maxV; j += i) if (spf[j] == 0) spf[j] = i;
        }
        int[] owner = new int[maxV + 1];
        Arrays.fill(owner, -1);
        DisjointSet dsu = new DisjointSet(n);
        for (int i = 0; i < n; i++) {
            int v = nums[i];
            if (v == 1) return false;
            while (v > 1) {
                int p = spf[v];
                if (owner[p] == -1) owner[p] = i;
                else dsu.union(owner[p], i);
                while (v % p == 0) v /= p;
            }
        }
        return dsu.groups == 1;
    }

    static long x;
    static int next() { x = x * 48271 % 2147483647L; return (int) x; }

    public static void main(String[] args) {
        int[][] fixed = { {15, 7, 21, 25}, {10, 7, 21}, {9}, {1, 1}, {4, 1, 8}, {6, 35}, {5, 10, 7, 14} };
        boolean[] want = { true, false, true, false, false, false, true };
        List<String> names = new ArrayList<>();
        List<BooleanSupplier> runs = new ArrayList<>();
        for (int k = 0; k < fixed.length; k++) {
            int[] nums = fixed[k];
            boolean w = want[k];
            names.add(Arrays.toString(nums));
            runs.add(() -> canTraverseAllPairs(nums) == w && canTraverseByPairs(nums) == w);
        }
        names.add("300 mảng ngẫu nhiên, hai cách khớp nhau");
        runs.add(() -> {
            x = 2709;
            for (int t = 0; t < 300; t++) {
                int n = 1 + next() % 60;
                int[] nums = new int[n];
                for (int i = 0; i < n; i++) nums[i] = 1 + next() % 60;
                if (canTraverseAllPairs(nums) != canTraverseByPairs(nums)) return false;
            }
            return true;
        });
        int[] evens = new int[100000];
        for (int i = 0; i < evens.length; i++) evens[i] = 2 + (i % 49999) * 2;
        names.add("10⁵ số chẵn → true");
        runs.add(() -> canTraverseAllPairs(evens));
        names.add("10⁵ số chẵn và 99991 → false");
        runs.add(() -> {
            int[] nums = Arrays.copyOfRange(evens, 1, evens.length + 1);
            nums[nums.length - 1] = 99991;
            return !canTraverseAllPairs(nums);
        });

        int ok = 0;
        for (int k = 0; k < runs.size(); k++) {
            if (runs.get(k).getAsBoolean()) ok++;
            else System.out.println("sai: " + names.get(k));
        }
        System.out.println(ok + "/" + runs.size() + " ca đúng");
    }
}
