// LeetCode 41: First Missing Positive. Chạy: java solution.java
import java.util.Arrays;
import java.util.HashSet;
import java.util.function.ToIntFunction;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
    // gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
    static int firstMissingSort(int[] nums) {
        int[] a = nums.clone();
        Arrays.sort(a);
        int want = 1;
        for (int v : a) {
            if (v == want) want++;
        }
        return want;
    }

    // Cách 2: tập băm. Bỏ hết số vào HashSet rồi hỏi 1, 2, 3… tới n + 1.
    static int firstMissingSet(int[] nums) {
        HashSet<Integer> seen = new HashSet<>();
        for (int v : nums) seen.add(v);
        int want = 1;
        while (seen.contains(want)) want++;
        return want;
    }

    // Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
    // Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
    // (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
    static int firstMissingPositive(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                int j = nums[i] - 1;
                int tmp = nums[i];
                nums[i] = nums[j];
                nums[j] = tmp;
            }
        }
        for (int i = 0; i < n; i++) {
            if (nums[i] != i + 1) return i + 1;
        }
        return n + 1;
    }

    // Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
    // rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
    static int firstMissingSign(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            if (nums[i] <= 0 || nums[i] > n) nums[i] = n + 1;
        }
        for (int i = 0; i < n; i++) {
            int v = Math.abs(nums[i]);
            if (v <= n) nums[v - 1] = -Math.abs(nums[v - 1]);
        }
        for (int i = 0; i < n; i++) {
            if (nums[i] > 0) return i + 1;
        }
        return n + 1;
    }
    // END SOLUTION

    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647L;
        return (int) (seed % m);
    }

    public static void main(String[] args) {
        int[][] inputs = {
            {1, 2, 0}, {3, 4, -1, 1}, {7, 8, 9, 11, 12}, {1}, {2},
            {1, 1}, {2, 2, 2, 1}, {-5, -3, 0}, {5, 4, 3, 2, 1}, {2147483647, -2147483648, 1},
        };
        int[] expected = {3, 2, 1, 2, 1, 2, 3, 1, 6, 2};
        @SuppressWarnings("unchecked")
        ToIntFunction<int[]>[] fns = new ToIntFunction[] {
            (ToIntFunction<int[]>) solution::firstMissingSort,
            (ToIntFunction<int[]>) solution::firstMissingSet,
            (ToIntFunction<int[]>) solution::firstMissingPositive,
            (ToIntFunction<int[]>) solution::firstMissingSign,
        };
        int ok = 0;
        for (int c = 0; c < inputs.length; c++) {
            boolean good = true;
            for (ToIntFunction<int[]> f : fns) {
                if (f.applyAsInt(inputs[c].clone()) != expected[c]) good = false;
            }
            if (good) ok++;
            else System.out.println("sai ở " + Arrays.toString(inputs[c]));
        }
        // Ca 11: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
        boolean agree = true;
        for (int t = 0; t < 500; t++) {
            int n = 1 + rand(12);
            int[] nums = new int[n];
            for (int i = 0; i < n; i++) nums[i] = rand(16) - 3;
            int first = fns[0].applyAsInt(nums.clone());
            for (int k = 1; k < fns.length; k++) {
                if (fns[k].applyAsInt(nums.clone()) != first) {
                    agree = false;
                    System.out.println("lệch ở " + Arrays.toString(nums));
                }
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (inputs.length + 1) + " ca đúng");
    }
}
