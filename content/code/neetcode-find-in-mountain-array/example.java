class Demo {
    interface Mountain {
        int length();
        int get(int index);
    }

    static final class MockMountain implements Mountain {
        private final int[] values;
        int calls;

        MockMountain(int[] values) { this.values = values; }

        public int length() { return values.length; }

        public int get(int index) {
            calls++;
            return values[index];
        }
    }

    static int scan(Mountain a, int x) {
        for (int i = 0; i < a.length(); i++) if (a.get(i) == x) return i;
        return -1;
    }

    static int searchSide(Mountain a, int x, int lo, int hi, boolean ascending) {
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            int value = a.get(mid);
            if (value == x) return mid;
            if (ascending ? value < x : value > x) lo = mid + 1;
            else hi = mid;
        }
        return -1;
    }

    static int find(Mountain a, int x) {
        int lo = 0, hi = a.length() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a.get(mid) < a.get(mid + 1)) lo = mid + 1;
            else hi = mid;
        }
        int left = searchSide(a, x, 0, lo + 1, true);
        return left == -1 ? searchSide(a, x, lo + 1, a.length(), false) : left;
    }

    record Case(int[] values, int x, int expected) {}

    public static void main(String[] args) {
        int[] largest = new int[10000];
        for (int i = 0; i < largest.length; i++) largest[i] = 2 * Math.min(i, 10000 - i);
        Case[] cases = {
            new Case(new int[]{1, 4, 1}, 1, 0),
            new Case(new int[]{1, 4, 1}, 4, 1),
            new Case(new int[]{1, 4, 1}, 0, -1),
            new Case(new int[]{2, 6, 9, 7, 3}, 7, 3),
            new Case(new int[]{1, 5, 8, 12, 10, 8, 3}, 8, 2),
            new Case(new int[]{3, 11, 6, 4}, 3, 0),
            new Case(new int[]{5, 12, 9, 2}, 2, 3),
            new Case(largest, 9999, -1),
        };
        for (int i = 0; i < cases.length; i++) {
            Case c = cases[i];
            MockMountain baseline = new MockMountain(c.values());
            MockMountain candidate = new MockMountain(c.values());
            if (scan(baseline, c.x()) != c.expected() || find(candidate, c.x()) != c.expected()
                    || candidate.calls > 100) {
                throw new AssertionError("case " + (i + 1));
            }
            if (c.values().length == 10000) {
                System.out.printf("get(10000): scan=%d, binary=%d%n", baseline.calls, candidate.calls);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
