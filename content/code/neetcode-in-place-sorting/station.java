// Ga ARR-08: sắp xếp và đổi chỗ tại chỗ. Bốn bài, mỗi bài chỉ dùng O(1) bộ nhớ phụ ngoài mảng đầu vào.
import java.util.Arrays;

public class station {
    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    // 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
    static void sortColors(int[] a) {
        int lo = 0, mid = 0, hi = a.length - 1;
        while (mid <= hi) {
            if (a[mid] == 0) swap(a, lo++, mid++);
            else if (a[mid] == 1) mid++;
            else swap(a, mid, hi--); // không tăng mid: số vừa đổi về chưa được xét
        }
    }

    static void siftDown(int[] a, int i, int size) {
        while (true) {
            int big = i, l = 2 * i + 1, r = l + 1;
            if (l < size && a[l] > a[big]) big = l;
            if (r < size && a[r] > a[big]) big = r;
            if (big == i) return;
            swap(a, i, big);
            i = big;
        }
    }

    // 912. Sort an Array: heap sort.
    static int[] sortArray(int[] a) {
        for (int i = a.length / 2 - 1; i >= 0; i--) siftDown(a, i, a.length);
        for (int end = a.length - 1; end > 0; end--) {
            swap(a, 0, end);
            siftDown(a, 0, end);
        }
        return a;
    }

    // 41. First Missing Positive: giá trị v trong [1, n] thuộc về ô v − 1.
    static int firstMissingPositive(int[] a) {
        int n = a.length;
        for (int i = 0; i < n; i++) {
            while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] != a[i]) swap(a, i, a[i] - 1);
        }
        for (int i = 0; i < n; i++) if (a[i] != i + 1) return i + 1;
        return n + 1;
    }

    static void reverse(int[] a, int i, int j) {
        while (i < j) swap(a, i++, j--);
    }

    // 189. Rotate Array: ba lần đảo.
    static void rotate(int[] a, int k) {
        int n = a.length;
        k %= n;
        reverse(a, 0, n - 1);
        reverse(a, 0, k - 1);
        reverse(a, k, n - 1);
    }

    static int ok = 0, total = 0;

    static void check(boolean good) {
        total++;
        if (good) ok++;
    }

    static int[] colors(int... a) {
        sortColors(a);
        return a;
    }

    static int[] rot(int k, int... a) {
        rotate(a, k);
        return a;
    }

    public static void main(String[] args) {
        check(Arrays.equals(colors(2, 0, 2, 1, 1, 0), new int[] {0, 0, 1, 1, 2, 2}));
        check(Arrays.equals(colors(2, 0, 1), new int[] {0, 1, 2}));
        check(Arrays.equals(colors(0), new int[] {0}));
        check(Arrays.equals(colors(1, 1, 1), new int[] {1, 1, 1}));
        check(Arrays.equals(colors(2, 2, 0, 0), new int[] {0, 0, 2, 2}));
        check(Arrays.equals(sortArray(new int[] {5, 2, 3, 1}), new int[] {1, 2, 3, 5}));
        check(Arrays.equals(sortArray(new int[] {5, 1, 1, 2, 0, 0}), new int[] {0, 0, 1, 1, 2, 5}));
        check(Arrays.equals(sortArray(new int[] {-3, 7, -3, 0}), new int[] {-3, -3, 0, 7}));
        check(Arrays.equals(sortArray(new int[] {1}), new int[] {1}));
        check(firstMissingPositive(new int[] {1, 2, 0}) == 3);
        check(firstMissingPositive(new int[] {3, 4, -1, 1}) == 2);
        check(firstMissingPositive(new int[] {7, 8, 9, 11, 12}) == 1);
        check(firstMissingPositive(new int[] {1, 1}) == 2);
        check(firstMissingPositive(new int[] {2, 1}) == 3);
        check(Arrays.equals(rot(3, 1, 2, 3, 4, 5, 6, 7), new int[] {5, 6, 7, 1, 2, 3, 4}));
        check(Arrays.equals(rot(2, -1, -100, 3, 99), new int[] {3, 99, -1, -100}));
        check(Arrays.equals(rot(5, 1, 2), new int[] {2, 1}));
        check(Arrays.equals(rot(0, 1), new int[] {1}));
        System.out.println(ok + "/" + total + " ca đúng");
    }
}
