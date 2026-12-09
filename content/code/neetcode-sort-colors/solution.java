// LeetCode 75: Sort Colors. Chạy: java solution.java
import java.util.Arrays;
import java.util.List;
import java.util.function.Consumer;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
    // theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
    static void sortColorsCounting(int[] nums) {
        int[] count = new int[3];
        for (int x : nums) count[x]++;
        int k = 0;
        for (int color = 0; color < 3; color++) {
            for (int c = 0; c < count[color]; c++) nums[k++] = color;
        }
    }

    // Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
    //   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi] chưa xét, nums(hi..n) toàn 2.
    // Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
    // KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
    static void sortColors(int[] nums) {
        int lo = 0, i = 0, hi = nums.length - 1;
        while (i <= hi) {
            if (nums[i] == 0) {
                int t = nums[lo]; nums[lo] = nums[i]; nums[i] = t;
                lo++;
                i++;
            } else if (nums[i] == 2) {
                int t = nums[i]; nums[i] = nums[hi]; nums[hi] = t;
                hi--;
            } else {
                i++;
            }
        }
    }
    // END SOLUTION

    // bản sai để minh họa bẫy: tiến i cả sau khi đổi với hi
    static void sortColorsBuggy(int[] nums) {
        int lo = 0, i = 0, hi = nums.length - 1;
        while (i <= hi) {
            if (nums[i] == 0) { int t = nums[lo]; nums[lo] = nums[i]; nums[i] = t; lo++; }
            else if (nums[i] == 2) { int t = nums[i]; nums[i] = nums[hi]; nums[hi] = t; hi--; }
            i++;
        }
    }

    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % m);
    }

    static boolean check(int[] c) {
        int[] want = c.clone();
        Arrays.sort(want);
        List<Consumer<int[]>> methods = List.of(solution::sortColorsCounting, solution::sortColors);
        for (Consumer<int[]> f : methods) {
            int[] a = c.clone();
            f.accept(a);
            if (!Arrays.equals(a, want)) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        int[][] cases = {
            {2, 0, 2, 1, 1, 0},
            {2, 0, 1},
            {0},
            {1},
            {2, 2, 2},
            {0, 0, 1, 1, 2, 2},
            {2, 1, 0},
            {1, 2, 0},
        };
        int ok = 0;
        for (int[] c : cases) {
            if (check(c)) ok++;
            else System.out.println("sai ở " + Arrays.toString(c));
        }
        // Ca 9: 300 mảng ngẫu nhiên dài 1..300 (bộ sinh Park-Miller cố định).
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int[] a = new int[1 + rand(300)];
            for (int i = 0; i < a.length; i++) a[i] = rand(3);
            if (!check(a)) {
                agree = false;
                System.out.println("lệch ở " + Arrays.toString(a));
            }
        }
        if (agree) ok++;
        // Ca 10: bản sai cho [1, 0, 2] với [1, 2, 0], đúng như phân tích ở trang bài.
        int[] trap = {1, 2, 0};
        sortColorsBuggy(trap);
        System.out.println("bản tiến i sau khi đổi với hi: [1, 2, 0] thành " + Arrays.toString(trap));
        if (Arrays.equals(trap, new int[] {1, 0, 2})) ok++;
        System.out.println(ok + "/" + (cases.length + 2) + " ca đúng");
    }
}
