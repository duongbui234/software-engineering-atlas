class Demo {
    static boolean scan(int[] a, int x) {
        for (int value : a) if (value == x) return true;
        return false;
    }

    static boolean search(int[] a, int x) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == x) return true;
            if (a[lo] == a[mid] && a[mid] == a[hi]) {
                lo++;
                hi--;
            } else if (a[lo] <= a[mid]) {
                if (a[lo] <= x && x < a[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else if (a[mid] < x && x <= a[hi]) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return false;
    }

    record Case(int[] a, int x, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{5, 5, 6, 7, 0, 1, 5}, 0, true),
            new Case(new int[]{5, 5, 6, 7, 0, 1, 5}, 3, false),
            new Case(new int[]{3, 1, 3, 3, 3}, 1, true),
            new Case(new int[]{3, 3, 3, 1, 3}, 1, true),
            new Case(new int[]{6}, 6, true),
            new Case(new int[]{6}, 3, false),
            new Case(new int[]{1, 1, 1, 1, 1}, 2, false),
            new Case(new int[]{0, 2, 2, 4, 7}, 7, true),
        };
        for (int i = 0; i < cases.length; i++) {
            Case c = cases[i];
            if (scan(c.a(), c.x()) != c.expected() || search(c.a(), c.x()) != c.expected()) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
