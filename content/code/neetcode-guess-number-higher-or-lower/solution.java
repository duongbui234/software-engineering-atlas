import java.util.function.IntUnaryOperator;

class Solution {
    static int linearGuess(int n, IntUnaryOperator guess) {
        for (int i = 1; i <= n; i++) {
            if (guess.applyAsInt(i) == 0) return i;
        }
        throw new AssertionError("No match");
    }

    static int guessNumber(int n, IntUnaryOperator guess) {
        int lo = 1, hi = n;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int response = guess.applyAsInt(mid);
            if (response == 0) return mid;
            if (response > 0) lo = mid + 1;
            else hi = mid - 1;
        }
        throw new AssertionError("No match");
    }

    static class Judge implements IntUnaryOperator {
        final int n, pick;
        int calls;
        Judge(int n, int pick) { this.n = n; this.pick = pick; }
        public int applyAsInt(int mid) {
            if (mid < 1 || mid > n) throw new AssertionError("Out of range");
            calls++;
            return Integer.compare(pick, mid);
        }
    }

    public static void main(String[] args) {
        int[][] cases = {{1,1}, {2,2}, {9,1}, {9,9}, {11,6}, {1000,1000}, {2147483647,2147483646}, {2147483647,2147483647}};
        for (int[] c : cases) {
            int n = c[0], pick = c[1];
            Judge judge = new Judge(n, pick);
            if (guessNumber(n, judge) != pick || judge.calls > 31) throw new AssertionError(pick);
            if (n <= 1000) {
                judge.calls = 0;
                if (linearGuess(n, judge) != pick || judge.calls != pick) throw new AssertionError(pick);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
