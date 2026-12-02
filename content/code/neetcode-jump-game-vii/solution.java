class Main {
    static boolean scan(String s, int low, int high) {
        boolean[] reachable = new boolean[s.length()];
        reachable[0] = true;
        for (int i = 1; i < s.length(); i++) {
            if (s.charAt(i) == '1') continue;
            for (int j = Math.max(0, i - high); j <= i - low; j++) {
                if (reachable[j]) {
                    reachable[i] = true;
                    break;
                }
            }
        }
        return reachable[s.length() - 1];
    }

    static boolean frontier(String s, int low, int high) {
        int[] queue = new int[s.length()];
        int size = 1, scanned = 0;
        for (int head = 0; head < size; head++) {
            int i = queue[head];
            if (i == s.length() - 1) return true;
            int end = Math.min(s.length() - 1, i + high);
            for (int j = Math.max(i + low, scanned + 1); j <= end; j++) {
                if (s.charAt(j) == '0') queue[size++] = j;
            }
            scanned = end;
        }
        return false;
    }

    static boolean window(String s, int low, int high) {
        boolean[] reachable = new boolean[s.length()];
        reachable[0] = true;
        int count = 0;
        for (int i = 1; i < s.length(); i++) {
            int enter = i - low, leave = i - high - 1;
            if (enter >= 0 && reachable[enter]) count++;
            if (leave >= 0 && reachable[leave]) count--;
            reachable[i] = s.charAt(i) == '0' && count > 0;
        }
        return reachable[s.length() - 1];
    }

    record Case(String s, int low, int high, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("0010010", 2, 3, true),
            new Case("0011110", 2, 3, false),
            new Case("00", 1, 1, true),
            new Case("01", 1, 1, false),
            new Case("000100", 2, 2, false),
            new Case("00100", 1, 2, true),
            new Case("0101000", 2, 3, true),
            new Case("0000001", 1, 5, false),
            new Case("0000000", 4, 4, false),
        };
        for (var c : cases) {
            if (scan(c.s(), c.low(), c.high()) != c.expected() || frontier(c.s(), c.low(), c.high()) != c.expected() || window(c.s(), c.low(), c.high()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
