import java.util.HashSet;
import java.util.Set;

class Happy {
    static int digitSquareSum(int n) {
        int sum = 0;
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        return sum;
    }

    static boolean happySet(int n) {
        Set<Integer> seen = new HashSet<>();
        while (n != 1 && seen.add(n)) {
            n = digitSquareSum(n);
        }
        return n == 1;
    }

    static boolean happyFloyd(int n) {
        int slow = digitSquareSum(n);
        int fast = digitSquareSum(slow);
        while (slow != fast) {
            slow = digitSquareSum(slow);
            fast = digitSquareSum(digitSquareSum(fast));
        }
        return slow == 1;
    }

    record Test(int n, boolean want) {}

    public static void main(String[] args) {
        var cases = new Test[]{new Test(1, true), new Test(7, true), new Test(23, true),
            new Test(4, false), new Test(11, false), new Test(Integer.MAX_VALUE, false)};
        for (var test : cases) {
            if (happySet(test.n()) != test.want() || happyFloyd(test.n()) != test.want()) {
                throw new AssertionError(test);
            }
        }
        for (int n = 1; n <= 10000; n++) {
            if (happySet(n) != happyFloyd(n)) throw new AssertionError(n);
        }
        System.out.println(cases.length + "/" + cases.length + " ca đúng");
    }
}
