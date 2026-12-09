// LeetCode 189: Rotate Array. Chạy: java solution.java
import java.util.Arrays;
import java.util.function.ObjIntConsumer;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
    // rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
    static void rotateStep(int[] nums, int k) {
        int n = nums.length;
        k %= n;
        for (int s = 0; s < k; s++) {
            int last = nums[n - 1];
            System.arraycopy(nums, 0, nums, 1, n - 1); // chép đè chồng lấn vẫn đúng
            nums[0] = last;
        }
    }

    // Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
    // O(n) thời gian, O(n) bộ nhớ phụ.
    static void rotateCopy(int[] nums, int k) {
        int n = nums.length;
        int[] out = new int[n];
        for (int i = 0; i < n; i++) out[(i + k) % n] = nums[i];
        System.arraycopy(out, 0, nums, 0, n); // gán `nums = out` chỉ đổi tham chiếu cục bộ
    }

    // Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
    // O(n) thời gian, O(1) bộ nhớ phụ.
    static void reverse(int[] nums, int lo, int hi) {
        while (lo < hi) {
            int tmp = nums[lo];
            nums[lo++] = nums[hi];
            nums[hi--] = tmp;
        }
    }

    static void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n; // k có thể lớn hơn n; xoay n bước là về chỗ cũ
        reverse(nums, 0, n - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, n - 1);
    }

    // Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
    // cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
    static void rotateCycles(int[] nums, int k) {
        int n = nums.length;
        k %= n;
        int moved = 0;
        for (int start = 0; moved < n; start++) {
            int cur = start, carry = nums[start];
            do {
                int next = (cur + k) % n;
                int tmp = nums[next];
                nums[next] = carry;
                carry = tmp;
                cur = next;
                moved++;
            } while (cur != start);
        }
    }
    // END SOLUTION

    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647L;
        return (int) (seed % m);
    }

    @SuppressWarnings("unchecked")
    static final ObjIntConsumer<int[]>[] FNS = new ObjIntConsumer[] {
        (ObjIntConsumer<int[]>) solution::rotateStep,
        (ObjIntConsumer<int[]>) solution::rotateCopy,
        (ObjIntConsumer<int[]>) solution::rotate,
        (ObjIntConsumer<int[]>) solution::rotateCycles,
    };

    static int[] run(ObjIntConsumer<int[]> f, int[] nums, int k) {
        int[] a = nums.clone();
        f.accept(a, k);
        return a;
    }

    public static void main(String[] args) {
        int[][] inputs = {
            {1, 2, 3, 4, 5, 6, 7}, {-1, -100, 3, 99}, {1}, {1}, {1, 2},
            {1, 2, 3, 4, 5, 6}, {1, 2, 3, 4, 5, 6}, {1, 2, 3, 4, 5, 6}, {1, 2, 3, 4, 5, 6, 7, 8, 9},
        };
        int[] ks = {3, 2, 0, 5, 3, 6, 2, 4, 100000};
        int[][] expected = {
            {5, 6, 7, 1, 2, 3, 4}, {3, 99, -1, -100}, {1}, {1}, {2, 1},
            {1, 2, 3, 4, 5, 6}, {5, 6, 1, 2, 3, 4}, {3, 4, 5, 6, 1, 2}, {9, 1, 2, 3, 4, 5, 6, 7, 8},
        };
        int ok = 0;
        for (int c = 0; c < inputs.length; c++) {
            boolean good = true;
            for (ObjIntConsumer<int[]> f : FNS) {
                if (!Arrays.equals(run(f, inputs[c], ks[c]), expected[c])) good = false;
            }
            if (good) ok++;
            else System.out.println("sai ở " + Arrays.toString(inputs[c]) + ", k=" + ks[c]);
        }
        // Ca 10: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
        boolean agree = true;
        for (int t = 0; t < 500; t++) {
            int n = 1 + rand(15);
            int[] nums = new int[n];
            for (int i = 0; i < n; i++) nums[i] = rand(100);
            int k = rand(40);
            int[] first = run(FNS[0], nums, k);
            for (int f = 1; f < FNS.length; f++) {
                if (!Arrays.equals(run(FNS[f], nums, k), first)) {
                    agree = false;
                    System.out.println("lệch ở " + Arrays.toString(nums) + ", k=" + k);
                }
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (inputs.length + 1) + " ca đúng");
    }
}
