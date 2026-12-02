import java.util.Arrays;
import java.util.Comparator;

class Demo {
    static int[] rank(int[] a, int k, int x) {
        Integer[] ordered = Arrays.stream(a).boxed().toArray(Integer[]::new);
        Arrays.sort(ordered, Comparator.<Integer>comparingInt(v -> Math.abs(v - x)).thenComparingInt(v -> v));
        int[] best = new int[k];
        for (int i = 0; i < k; i++) best[i] = ordered[i];
        Arrays.sort(best);
        return best;
    }

    static int[] trim(int[] a, int k, int x) {
        int lo = 0, hi = a.length - 1;
        while (hi - lo + 1 > k) {
            if (x - a[lo] <= a[hi] - x) hi--;
            else lo++;
        }
        return Arrays.copyOfRange(a, lo, hi + 1);
    }

    static int[] windowSearch(int[] a, int k, int x) {
        int lo = 0, hi = a.length - k;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (x - a[mid] > a[mid + k] - x) lo = mid + 1;
            else hi = mid;
        }
        return Arrays.copyOfRange(a, lo, lo + k);
    }

    record Case(int[] a, int k, int x, int[] expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{-3, -1, 1, 3, 5}, 2, 0, new int[]{-1, 1}),
            new Case(new int[]{1, 2, 4, 5, 6, 7}, 3, 5, new int[]{4, 5, 6}),
            new Case(new int[]{2, 3, 3, 3, 8}, 3, 4, new int[]{3, 3, 3}),
            new Case(new int[]{1, 1, 7, 11}, 1, 9, new int[]{7}),
            new Case(new int[]{-8, -3, -3, 2}, 2, -10, new int[]{-8, -3}),
            new Case(new int[]{-8, -3, -3, 2}, 2, 20, new int[]{-3, 2}),
            new Case(new int[]{2, 2, 4}, 3, 0, new int[]{2, 2, 4}),
        };
        for (int i = 0; i < cases.length; i++) {
            Case c = cases[i];
            if (!Arrays.equals(rank(c.a(), c.k(), c.x()), c.expected()) || !Arrays.equals(trim(c.a(), c.k(), c.x()), c.expected()) || !Arrays.equals(windowSearch(c.a(), c.k(), c.x()), c.expected())) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
