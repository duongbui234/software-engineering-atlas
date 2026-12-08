// LeetCode 47: Permutations II. Chạy: java solution.java
import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
    static List<List<Integer>> permuteUniqueBrute(int[] nums) {
        Set<List<Integer>> seen = new HashSet<>(); // List có equals và hashCode theo nội dung
        List<List<Integer>> result = new ArrayList<>();
        walkBrute(nums, new boolean[nums.length], new ArrayList<>(), seen, result);
        return result;
    }
    static void walkBrute(int[] nums, boolean[] used, List<Integer> path, Set<List<Integer>> seen, List<List<Integer>> result) {
        if (path.size() == nums.length) {
            List<Integer> copy = new ArrayList<>(path);
            if (seen.add(copy)) result.add(copy);
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.add(nums[i]);
            walkBrute(nums, used, path, seen, result);
            path.remove(path.size() - 1); // xóa theo vị trí, không phải theo giá trị
            used[i] = false;
        }
    }

    // Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
    static List<List<Integer>> permuteUnique(int[] nums) {
        int[] a = nums.clone();
        Arrays.sort(a);
        List<List<Integer>> result = new ArrayList<>();
        walk(a, new boolean[a.length], new ArrayList<>(), result);
        return result;
    }
    static void walk(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> result) {
        if (path.size() == a.length) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int i = 0; i < a.length; i++) {
            if (used[i]) continue;
            // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;
            used[i] = true;
            path.add(a[i]);
            walk(a, used, path, result);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }

    // Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
    static List<List<Integer>> permuteUniqueCount(int[] nums) {
        Map<Integer, Integer> count = new LinkedHashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        List<List<Integer>> result = new ArrayList<>();
        walkCount(nums.length, count, new ArrayList<>(), result);
        return result;
    }
    static void walkCount(int n, Map<Integer, Integer> count, List<Integer> path, List<List<Integer>> result) {
        if (path.size() == n) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (Map.Entry<Integer, Integer> e : count.entrySet()) {
            int c = e.getValue();
            if (c == 0) continue;
            e.setValue(c - 1); // sửa giá trị qua entry không làm hỏng vòng lặp
            path.add(e.getKey());
            walkCount(n, count, path, result);
            path.remove(path.size() - 1);
            e.setValue(c); // trả lại một bản
        }
    }
    // END SOLUTION

    static String canon(List<List<Integer>> perms) {
        List<String> keys = new ArrayList<>();
        for (List<Integer> p : perms) keys.add(p.toString());
        Collections.sort(keys);
        return String.join(" | ", keys);
    }

    public static void main(String[] args) {
        int[][] inputs = {{1, 1, 2}, {1, 2, 3}, {1}, {2, 2, 2}, {1, 1, 2, 2}, {3, 3, 0, 3}, {10, -10, 2}};
        int[][][] expected = {
            {{1, 1, 2}, {1, 2, 1}, {2, 1, 1}},
            {{1, 2, 3}, {1, 3, 2}, {2, 1, 3}, {2, 3, 1}, {3, 1, 2}, {3, 2, 1}},
            {{1}},
            {{2, 2, 2}},
            {{1, 1, 2, 2}, {1, 2, 1, 2}, {1, 2, 2, 1}, {2, 1, 1, 2}, {2, 1, 2, 1}, {2, 2, 1, 1}},
            {{0, 3, 3, 3}, {3, 0, 3, 3}, {3, 3, 0, 3}, {3, 3, 3, 0}},
            {{-10, 10, 2}, {-10, 2, 10}, {10, -10, 2}, {10, 2, -10}, {2, -10, 10}, {2, 10, -10}},
        };
        int ok = 0;
        for (int k = 0; k < inputs.length; k++) {
            List<List<Integer>> exp = new ArrayList<>();
            for (int[] p : expected[k]) exp.add(Arrays.stream(p).boxed().toList());
            String want = canon(exp);
            int[] nums = inputs[k];
            if (canon(permuteUnique(nums)).equals(want) && canon(permuteUniqueCount(nums)).equals(want)
                    && canon(permuteUniqueBrute(nums)).equals(want)) ok++;
            else System.out.println("sai ở " + Arrays.toString(nums));
        }
        // Ca 8: mảng 8 số có lặp: 8!/(3!·3!·2!) = 560 hoán vị, ba cách khớp nhau và không có hoán vị nào lặp.
        int[] big = {-1, 2, -1, 2, 1, -1, 2, 1};
        List<List<Integer>> r2 = permuteUnique(big);
        if (r2.size() == 560 && new HashSet<>(r2).size() == 560 && canon(r2).equals(canon(permuteUniqueCount(big)))
                && canon(r2).equals(canon(permuteUniqueBrute(big)))) ok++;
        else System.out.println("sai ở ca 8: " + r2.size() + " hoán vị");
        System.out.println(ok + "/" + (inputs.length + 1) + " ca đúng");
    }
}
