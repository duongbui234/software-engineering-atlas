// LeetCode 918: Maximum Sum Circular Subarray. Chạy: java solution.java
public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
    static int bruteForce(int[] nums) {
        int n = nums.length;
        int best = Integer.MIN_VALUE;
        for (int start = 0; start < n; start++) {
            int sum = 0;
            for (int len = 1; len <= n; len++) {
                sum += nums[(start + len - 1) % n];
                best = Math.max(best, sum);
            }
        }
        return best;
    }

    // Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
    static int prefixSuffix(int[] nums) {
        int n = nums.length;
        int run = nums[0], best = nums[0]; // Kadane thường cho đoạn không vòng
        for (int i = 1; i < n; i++) {
            run = run < 0 ? nums[i] : run + nums[i];
            best = Math.max(best, run);
        }
        int[] leftMax = new int[n]; // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
        int prefix = nums[0];
        leftMax[0] = prefix;
        for (int i = 1; i < n; i++) {
            prefix += nums[i];
            leftMax[i] = Math.max(leftMax[i - 1], prefix);
        }
        int suffix = 0;
        for (int j = n - 1; j >= 1; j--) {
            suffix += nums[j]; // tổng nums[j..n-1]
            best = Math.max(best, suffix + leftMax[j - 1]);
        }
        return best;
    }

    // Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
    static int maxSubarraySumCircular(int[] nums) {
        int total = 0;
        int curMax = 0, bestMax = nums[0];
        int curMin = 0, bestMin = nums[0];
        for (int x : nums) {
            curMax = Math.max(curMax + x, x);
            bestMax = Math.max(bestMax, curMax);
            curMin = Math.min(curMin + x, x);
            bestMin = Math.min(bestMin, curMin);
            total += x;
        }
        // Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
        if (bestMax < 0) return bestMax;
        return Math.max(bestMax, total - bestMin);
    }
    // END SOLUTION

    // ---- kiểm tra
    static long seed = 12345;

    static int rand() { // Park-Miller; long để tích không tràn
        seed = seed * 48271 % 2147483647;
        return (int) seed;
    }

    public static void main(String[] args) {
        int[][] inputs = {{1, -2, 3, -2}, {5, -3, 5}, {-3, -2, -3}, {3, -1, 2, -1}, {3, -2, 2, -3}, {-2}, {8, -1, -9, 4, 5}};
        int[] expected = {3, 10, -2, 4, 3, -2, 17};
        int ok = 0;
        for (int k = 0; k < inputs.length; k++) {
            int[] nums = inputs[k];
            int a = bruteForce(nums), b = prefixSuffix(nums), c = maxSubarraySumCircular(nums);
            if (a == expected[k] && b == expected[k] && c == expected[k]) ok++;
            else System.out.println("sai ở ca " + (k + 1) + ": " + a + " " + b + " " + c);
        }
        // Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
        boolean agree = true;
        for (int t = 0; t < 500; t++) {
            int n = 1 + rand() % 12;
            int[] nums = new int[n];
            for (int i = 0; i < n; i++) nums[i] = rand() % 21 - 10;
            int r = bruteForce(nums);
            if (prefixSuffix(nums) != r || maxSubarraySumCircular(nums) != r) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (inputs.length + 1) + " ca đúng");
    }
}
