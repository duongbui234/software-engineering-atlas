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

    static boolean blocked(StringBuilder out, int id) {
        int n = out.length();
        char ch = (char) ('a' + id);
        return n >= 2 && out.charAt(n - 1) == ch && out.charAt(n - 2) == ch;
    }

    static int bruteLength(int[] left, StringBuilder path) {
        int best = path.length();
        for (int i = 0; i < left.length; i++) {
            if (left[i] == 0 || blocked(path, i)) {
                continue;
            }
            left[i]--;
            path.append((char) ('a' + i));
            best = Math.max(best, bruteLength(left, path));
            path.setLength(path.length() - 1);
            left[i]++;
        }
        return best;
    }

    static String byScan(int[] inventory) {
        int[] left = inventory.clone();
        var out = new StringBuilder();
        while (true) {
            int best = -1;
            for (int i = 0; i < left.length; i++) {
                if (left[i] > 0 && !blocked(out, i) && (best < 0 || left[i] > left[best])) {
                    best = i;
                }
            }
            if (best < 0) {
                return out.toString();
            }
            out.append((char) ('a' + best));
            left[best]--;
        }
    }

    static String byHeap(int[] inventory) {
        var queue = maxHeap();
        for (int i = 0; i < inventory.length; i++) {
            if (inventory[i] > 0) {
                queue.add(new Entry(inventory[i], i));
            }
        }
        var out = new StringBuilder();
        while (!queue.isEmpty()) {
            var first = queue.remove();
            var chosen = first;
            if (blocked(out, first.id())) {
                if (queue.isEmpty()) {
                    break;
                }
                chosen = queue.remove();
                queue.add(first);
            }
            out.append((char) ('a' + chosen.id()));
            if (chosen.count() > 1) {
                queue.add(new Entry(chosen.count() - 1, chosen.id()));
            }
        }
        return out.toString();
    }

    public static void main(String[] args) {
        int[][] cases = {{0,0,4}, {5,0,1}, {2,2,2}, {8,1,2}, {12,2,1}, {1,3,5}, {100,0,0}, {100,100,100}};
        int[] expected = {2, 5, 6, 11, 11, 9, 2, 300};
        for (int i = 0; i < cases.length; i++) {
            int[] inventory = cases[i];
            if (Arrays.stream(inventory).sum() <= 15) {
                check(bruteLength(inventory.clone(), new StringBuilder()) == expected[i]);
            }
            for (String out : new String[]{byScan(inventory), byHeap(inventory)}) {
                check(out.length() == expected[i]);
                for (int id = 0; id < inventory.length; id++) {
                    char ch = (char) ('a' + id);
                    check(!out.contains(String.valueOf(ch).repeat(3)));
                    check(out.chars().filter(c -> c == ch).count() <= inventory[id]);
                }
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
