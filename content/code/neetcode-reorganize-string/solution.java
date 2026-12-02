import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

class Solution {
    record Entry(int count, int id) {}

    static PriorityQueue<Entry> maxHeap() {
        return new PriorityQueue<>(Comparator.comparingInt(Entry::count).reversed());
    }

    static void check(boolean ok) {
        if (!ok) {
            throw new AssertionError("Sai kết quả");
        }
    }

    static int[] counts(String s) {
        int[] left = new int[26];
        for (int i = 0; i < s.length(); i++) {
            left[s.charAt(i) - 'a']++;
        }
        return left;
    }

    static boolean visit(int[] left, StringBuilder path, int last, int size) {
        if (path.length() == size) {
            return true;
        }
        for (int i = 0; i < left.length; i++) {
            if (left[i] == 0 || i == last) {
                continue;
            }
            left[i]--;
            path.append((char) ('a' + i));
            if (visit(left, path, i, size)) {
                return true;
            }
            path.setLength(path.length() - 1);
            left[i]++;
        }
        return false;
    }

    static String brute(String s) {
        StringBuilder path = new StringBuilder();
        return visit(counts(s), path, -1, s.length()) ? path.toString() : "";
    }

    static String byHeap(String s) {
        int[] left = counts(s);
        var queue = maxHeap();
        for (int i = 0; i < left.length; i++) {
            if (left[i] > 0) {
                queue.add(new Entry(left[i], i));
            }
        }
        var out = new StringBuilder(s.length());
        var held = new Entry(0, -1);
        while (!queue.isEmpty()) {
            var chosen = queue.remove();
            out.append((char) ('a' + chosen.id()));
            if (held.count() > 0) {
                queue.add(held);
            }
            held = new Entry(chosen.count() - 1, chosen.id());
        }
        return held.count() == 0 ? out.toString() : "";
    }

    static String bySlots(String s) {
        int[] left = counts(s);
        int most = 0;
        for (int i = 1; i < left.length; i++) {
            if (left[i] > left[most]) {
                most = i;
            }
        }
        if (left[most] > (s.length() + 1) / 2) {
            return "";
        }
        char[] out = new char[s.length()];
        int slot = fill(out, 0, most, left[most]);
        for (int i = 0; i < left.length; i++) {
            if (i != most) {
                slot = fill(out, slot, i, left[i]);
            }
        }
        return new String(out);
    }

    static int fill(char[] out, int slot, int id, int count) {
        for (int copies = 0; copies < count; copies++) {
            if (slot >= out.length) {
                slot = 1;
            }
            out[slot] = (char) ('a' + id);
            slot += 2;
        }
        return slot;
    }

    public static void main(String[] args) {
        String[] cases = {
            "g", "kkjkj", "vvvvx", "aabbcc", "bbbddd", "xxxxxyyyyyz",
            "z".repeat(251) + "a".repeat(249), "m".repeat(250) + "n".repeat(250)
        };
        boolean[] expected = {true, true, false, true, true, true, false, true};
        for (int i = 0; i < cases.length; i++) {
            String s = cases[i];
            boolean possible = expected[i];
            String[] outputs = s.length() <= 12
                ? new String[]{byHeap(s), bySlots(s), brute(s)}
                : new String[]{byHeap(s), bySlots(s)};
            for (String out : outputs) {
                check(!out.isEmpty() == possible);
                if (possible) {
                    check(Arrays.equals(counts(out), counts(s)));
                }
                for (int j = 1; j < out.length(); j++) {
                    check(out.charAt(j - 1) != out.charAt(j));
                }
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
