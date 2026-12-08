// LeetCode 1863: Sum of All Subset XOR Totals. Chạy: java solution.java
import java.util.Arrays;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
    // cur là XOR của tập đó, nên cộng cur ở mọi nút.
    static int xorSumBacktrack(int[] nums) {
        return walk(nums, 0, 0);
    }

    // Trả về tổng XOR của nút này và mọi nút con, nên không cần biến dùng chung.
    static int walk(int[] nums, int start, int cur) {
        int total = cur; // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for (int i = start; i < nums.length; i++) {
            total += walk(nums, i + 1, cur ^ nums[i]); // cur là số, truyền giá trị nên không cần gỡ
        }
        return total;
    }

    // Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
    static int xorSumBitmask(int[] nums) {
        int n = nums.length, total = 0;
        for (int mask = 0; mask < 1 << n; mask++) {
            int x = 0;
            for (int j = 0; j < n; j++) {
                if ((mask & (1 << j)) != 0) x ^= nums[j];
            }
            total += x;
        }
        return total;
    }

    // Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
    // ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
    static int subsetXORSum(int[] nums) {
        int or = 0;
        for (int x : nums) or |= x;
        return or << (nums.length - 1);
    }
    // END SOLUTION

    // ---- kiểm tra
    public static void main(String[] args) {
        int[] twelve = new int[12];
        Arrays.fill(twelve, 20);
        int[][] inputs = {{1, 3}, {5, 1, 6}, {3, 4, 5, 6, 7, 8}, {7}, {0, 0, 0}, twelve};
        int[] expected = {6, 28, 480, 7, 0, 20 * 2048};
        int ok = 0;
        for (int c = 0; c < inputs.length; c++) {
            int[] nums = inputs[c];
            int a = xorSumBacktrack(nums), b = xorSumBitmask(nums), f = subsetXORSum(nums);
            if (a == expected[c] && b == expected[c] && f == expected[c]) ok++;
            else System.out.println("sai ở " + Arrays.toString(nums) + ": " + a + " " + b + " " + f);
        }
        // Ca 7: ba cách khớp nhau trên 12 mảng dựng sẵn, dài 1..12, giá trị 0..20.
        boolean agree = true;
        for (int n = 1; n <= 12; n++) {
            int[] nums = new int[n];
            for (int i = 0; i < n; i++) nums[i] = (i * 7 + n * 3) % 21;
            int a = xorSumBacktrack(nums);
            if (xorSumBitmask(nums) != a || subsetXORSum(nums) != a) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (inputs.length + 1) + " ca đúng");
    }
}
