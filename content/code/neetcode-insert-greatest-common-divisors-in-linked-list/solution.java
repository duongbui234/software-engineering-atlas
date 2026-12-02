import java.util.function.IntBinaryOperator;

class Main {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val, ListNode next) {
            this.val = val;
            this.next = next;
        }
    }

    // BEGIN SOLUTION
    static int gcdByTrial(int a, int b) {
        int divisor = Math.min(a, b);
        while (a % divisor != 0 || b % divisor != 0) divisor--;
        return divisor;
    }

    static int gcdEuclid(int a, int b) {
        while (b != 0) {
            int remainder = a % b;
            a = b;
            b = remainder;
        }
        return a;
    }

    static ListNode insertGcds(ListNode head, IntBinaryOperator gcd) {
        for (var current = head; current.next != null; ) {
            var right = current.next;
            current.next = new ListNode(gcd.applyAsInt(current.val, right.val), right);
            current = right;
        }
        return head;
    }
    // END SOLUTION

    record Test(int[] values, int[] expected) {}

    public static void main(String[] args) {
        int[] large = new int[5000], expectedLarge = new int[9999];
        for (int i = 0; i < large.length; i++) {
            large[i] = i % 2 == 0 ? 610 : 987;
            expectedLarge[2 * i] = large[i];
            if (i + 1 < large.length) expectedLarge[2 * i + 1] = 1;
        }
        Test[] cases = {
            new Test(new int[]{20, 12, 9}, new int[]{20, 4, 12, 3, 9}),
            new Test(new int[]{15, 35, 11}, new int[]{15, 5, 35, 1, 11}),
            new Test(new int[]{8, 8, 8}, new int[]{8, 8, 8, 8, 8}),
            new Test(new int[]{1, 1000}, new int[]{1, 1, 1000}),
            new Test(new int[]{23}, new int[]{23}),
            new Test(large, expectedLarge)
        };
        for (var test : cases) {
            check(test, Main::gcdByTrial);
            check(test, Main::gcdEuclid);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }

    static void check(Test test, IntBinaryOperator gcd) {
        var originals = new ListNode[test.values.length];
        for (int i = originals.length - 1; i >= 0; i--) {
            originals[i] = new ListNode(test.values[i], i + 1 < originals.length ? originals[i + 1] : null);
        }
        var node = insertGcds(originals[0], gcd);
        for (int i = 0; i < test.expected.length; i++) {
            if (node == null || node.val != test.expected[i] || (i % 2 == 0 && node != originals[i / 2])) {
                throw new AssertionError();
            }
            node = node.next;
        }
        if (node != null) throw new AssertionError("Unexpected suffix");
    }
}
