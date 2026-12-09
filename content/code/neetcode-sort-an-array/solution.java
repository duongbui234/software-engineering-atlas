// LeetCode 912: Sort an Array. Chạy: java solution.java
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.UnaryOperator;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
    // Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
    static int[] mergeSort(int[] nums) {
        mergeSortRange(nums, new int[nums.length], 0, nums.length);
        return nums;
    }

    static void mergeSortRange(int[] nums, int[] buf, int lo, int hi) { // sắp nums[lo..hi)
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1;
        mergeSortRange(nums, buf, lo, mid);
        mergeSortRange(nums, buf, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) buf[k++] = nums[i] <= nums[j] ? nums[i++] : nums[j++]; // <= giữ ổn định
        while (i < mid) buf[k++] = nums[i++];
        while (j < hi) buf[k++] = nums[j++];
        System.arraycopy(buf, lo, nums, lo, hi - lo);
    }

    // Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
    // về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
    static int[] heapSort(int[] nums) {
        int n = nums.length;
        for (int i = n / 2 - 1; i >= 0; i--) siftDown(nums, i, n); // heapify O(n)
        for (int end = n - 1; end > 0; end--) {
            int t = nums[0]; nums[0] = nums[end]; nums[end] = t;
            siftDown(nums, 0, end);
        }
        return nums;
    }

    static void siftDown(int[] nums, int i, int size) {
        while (true) {
            int l = 2 * i + 1, r = l + 1, big = i;
            if (l < size && nums[l] > nums[big]) big = l;
            if (r < size && nums[r] > nums[big]) big = r;
            if (big == i) return;
            int t = nums[i]; nums[i] = nums[big]; nums[big] = t;
            i = big;
        }
    }

    // Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
    // Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
    // Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
    static int[] quickSort(int[] nums) {
        quickSortRange(nums, 0, nums.length - 1);
        return nums;
    }

    static void quickSortRange(int[] nums, int lo, int hi) { // sắp nums[lo..hi]
        while (lo < hi) {
            int pivot = nums[ThreadLocalRandom.current().nextInt(lo, hi + 1)];
            int lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                int x = nums[i];
                if (x < pivot) { nums[i] = nums[lt]; nums[lt] = x; lt++; i++; }
                else if (x > pivot) { nums[i] = nums[gt]; nums[gt] = x; gt--; } // i đứng yên: ô vừa đổi về chưa xét
                else i++;
            }
            // [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
            if (lt - lo < hi - gt) { quickSortRange(nums, lo, lt - 1); lo = gt + 1; }
            else { quickSortRange(nums, gt + 1, hi); hi = lt - 1; }
        }
    }

    // Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
    // xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
    static int[] countingSort(int[] nums) {
        final int OFFSET = 50000;
        int[] count = new int[2 * OFFSET + 1];
        for (int x : nums) count[x + OFFSET]++;
        int k = 0;
        for (int v = 0; v < count.length; v++) {
            for (int c = count[v]; c > 0; c--) nums[k++] = v - OFFSET;
        }
        return nums;
    }
    // END SOLUTION

    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % m);
    }

    static boolean allMatch(int[] a) {
        int[] want = a.clone();
        Arrays.sort(want);
        List<UnaryOperator<int[]>> methods =
            List.of(solution::mergeSort, solution::heapSort, solution::quickSort, solution::countingSort);
        for (UnaryOperator<int[]> f : methods) {
            if (!Arrays.equals(f.apply(a.clone()), want)) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        int[][] cases = {
            {5, 2, 3, 1},
            {5, 1, 1, 2, 0, 0},
            {7},
            {3, 3, 3, 3, 3},
            {1, 2, 3, 4, 5, 6},
            {6, 5, 4, 3, 2, 1},
            {50000, -50000, 0, -1, 1, 50000, -50000},
            {2, 1},
        };
        int ok = 0;
        for (int[] c : cases) {
            if (allMatch(c)) ok++;
            else System.out.println("sai ở " + Arrays.toString(c));
        }
        // Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), cả bốn cách khớp với Arrays.sort.
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int n = 1 + rand(60);
            int range = 1 + rand(100001);
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = rand(range) - range / 2;
            if (!allMatch(a)) {
                agree = false;
                System.out.println("lệch ở " + Arrays.toString(a));
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
