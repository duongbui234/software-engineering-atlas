import java.util.*;

class Main {
    static boolean scan(int[] a, int k) {
        for (int i = 0; i < a.length; i++) {
            for (int j = Math.max(0, i - k); j < i; j++) {
                if (a[j] == a[i]) return true;
            }
        }
        return false;
    }

    static boolean lastIndex(int[] a, int k) {
        Map<Integer, Integer> last = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer previous = last.put(a[i], i);
            if (previous != null && i - previous <= k) return true;
        }
        return false;
    }

    static boolean window(int[] a, int k) {
        Set<Integer> seen = new HashSet<>();
        for (int i = 0; i < a.length; i++) {
            if (i > k) seen.remove(a[i - k - 1]);
            if (!seen.add(a[i])) return true;
        }
        return false;
    }

    record Case(int[] a, int k, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{7, -2, 7}, 2, true),
            new Case(new int[]{7, -2, 7}, 1, false),
            new Case(new int[]{9, 9}, 0, false),
            new Case(new int[]{0, 4, 0, 0}, 1, true),
            new Case(new int[]{-1000000000, 1000000000, -1000000000}, 4, true),
            new Case(new int[]{5}, 25, false),
            new Case(new int[]{6, 1, 4, 6}, 3, true),
            new Case(new int[]{6, 1, 4, 6}, 2, false),
        };
        for (var c : cases) {
            if (scan(c.a(), c.k()) != c.expected() || lastIndex(c.a(), c.k()) != c.expected() || window(c.a(), c.k()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
