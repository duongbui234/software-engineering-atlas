// LeetCode 1929: Concatenation of Array. Chạy: java solution.java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class solution {
    // BEGIN SOLUTION
    // Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

    // Cách 1: hàm chép có sẵn. copyOf cấp 2n ô và chép nửa đầu, arraycopy chép nửa sau.
    static int[] concatBuiltin(int[] nums) {
        int n = nums.length;
        int[] ans = Arrays.copyOf(nums, 2 * n);
        System.arraycopy(nums, 0, ans, n, n);
        return ans;
    }

    // Cách 2: add từng phần tử vào ArrayList đang lớn dần, hai lượt, rồi đổi về int[].
    static int[] concatPush(int[] nums) {
        List<Integer> list = new ArrayList<>();
        for (int pass = 0; pass < 2; pass++) {
            for (int x : nums) list.add(x); // mỗi x được đóng hộp thành Integer
        }
        int[] ans = new int[list.size()];
        for (int i = 0; i < ans.length; i++) ans[i] = list.get(i);
        return ans;
    }

    // Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
    static int[] concatIndex(int[] nums) {
        int n = nums.length;
        int[] ans = new int[2 * n];
        for (int i = 0; i < n; i++) {
            ans[i] = nums[i];
            ans[i + n] = nums[i];
        }
        return ans;
    }

    // Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
    static int[] repeatK(int[] nums, int k) {
        int n = nums.length;
        int[] ans = new int[k * n];
        for (int j = 0; j < k * n; j++) ans[j] = nums[j % n];
        return ans;
    }
    // END SOLUTION

    static boolean isConcat(int[] nums, int[] ans, int k) {
        int n = nums.length;
        if (ans.length != k * n) return false;
        for (int r = 0; r < k; r++)
            for (int i = 0; i < n; i++)
                if (ans[r * n + i] != nums[i]) return false;
        return true;
    }

    static long seed = 1929;

    static int rand(int lo, int hi) {
        seed = (seed * 1103515245L + 12345L) % 2147483648L;
        return lo + (int) (seed % (hi - lo + 1));
    }

    public static void main(String[] args) {
        List<int[]> cases = new ArrayList<>(List.of(
                new int[] {1, 2, 1}, new int[] {1, 3, 2, 1}, new int[] {7}, new int[] {1000, 1, 1000}));
        for (int t = 0; t < 10; t++) {
            int n = rand(1, 1000);
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = rand(1, 1000);
            cases.add(a);
        }
        int ok = 0;
        for (int[] nums : cases) {
            int[] before = nums.clone();
            if (isConcat(nums, concatBuiltin(nums), 2)
                    && isConcat(nums, concatPush(nums), 2)
                    && isConcat(nums, concatIndex(nums), 2)
                    && isConcat(nums, repeatK(nums, 2), 2)
                    && isConcat(nums, repeatK(nums, 3), 3)
                    && Arrays.equals(before, nums)) ok++;
        }
        System.out.println(ok + "/" + cases.size() + " ca đúng");
    }
}
