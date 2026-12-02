import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

class Solution {
    static void check(boolean ok) {
        if (!ok) {
            throw new AssertionError("Sai kết quả");
        }
    }

    record Project(int required, int profit) {}
    record Test(int k, int w, int[] profits, int[] capital, int expected) {}

    static int visit(int remaining, int funds, int[] profits, int[] capital, boolean[] used) {
        int best = funds;
        if (remaining == 0) {
            return best;
        }
        for (int i = 0; i < profits.length; i++) {
            if (used[i] || capital[i] > funds) {
                continue;
            }
            used[i] = true;
            best = Math.max(best, visit(remaining - 1, funds + profits[i], profits, capital, used));
            used[i] = false;
        }
        return best;
    }

    static int brute(int k, int w, int[] profits, int[] capital) {
        return visit(Math.min(k, profits.length), w, profits, capital, new boolean[profits.length]);
    }

    static int byScan(int k, int w, int[] profits, int[] capital) {
        boolean[] used = new boolean[profits.length];
        for (int round = 0; round < k; round++) {
            int best = -1;
            for (int i = 0; i < profits.length; i++) {
                if (!used[i] && capital[i] <= w && (best < 0 || profits[i] > profits[best])) {
                    best = i;
                }
            }
            if (best < 0 || profits[best] == 0) {
                break;
            }
            used[best] = true;
            w += profits[best];
        }
        return w;
    }

    static int byHeap(int k, int w, int[] profits, int[] capital) {
        Project[] projects = new Project[profits.length];
        for (int i = 0; i < profits.length; i++) {
            projects[i] = new Project(capital[i], profits[i]);
        }
        Arrays.sort(projects, Comparator.comparingInt(Project::required));
        var ready = new PriorityQueue<Integer>(Comparator.reverseOrder());
        int next = 0;
        for (int round = 0; round < k; round++) {
            while (next < projects.length && projects[next].required() <= w) {
                ready.add(projects[next++].profit());
            }
            if (ready.isEmpty()) {
                break;
            }
            int profit = ready.remove();
            if (profit == 0) {
                break;
            }
            w += profit;
        }
        return w;
    }

    public static void main(String[] args) {
        Test[] cases = {
            new Test(2, 1, new int[]{2,8,4}, new int[]{1,3,2}, 11),
            new Test(1, 3, new int[]{7,4}, new int[]{3,0}, 10),
            new Test(4, 0, new int[]{2,8}, new int[]{1,2}, 0),
            new Test(5, 0, new int[]{0,8}, new int[]{0,1}, 0),
            new Test(5, 4, new int[]{1,2}, new int[]{4,4}, 7),
            new Test(2, 0, new int[]{2,2,9}, new int[]{0,0,2}, 11),
            new Test(1, 1_000_000_000, new int[]{10_000}, new int[]{1_000_000_000}, 1_000_010_000),
            new Test(3, 2, new int[]{1,1,6,10}, new int[]{2,3,4,9}, 10),
        };
        for (Test test : cases) {
            check(brute(test.k(), test.w(), test.profits(), test.capital()) == test.expected());
            check(byScan(test.k(), test.w(), test.profits(), test.capital()) == test.expected());
            check(byHeap(test.k(), test.w(), test.profits(), test.capital()) == test.expected());
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
