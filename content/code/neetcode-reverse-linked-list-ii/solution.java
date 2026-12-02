import java.util.ArrayList;
import java.util.Collections;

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
    static ListNode reverseWithArray(ListNode head, int left, int right) {
        var nodes = new ArrayList<ListNode>();
        for (var node = head; node != null; node = node.next) nodes.add(node);
        for (int a = left - 1, b = right - 1; a < b; a++, b--) {
            Collections.swap(nodes, a, b);
        }
        for (int i = 0; i + 1 < nodes.size(); i++) nodes.get(i).next = nodes.get(i + 1);
        nodes.getLast().next = null;
        return nodes.getFirst();
    }

    static ListNode reverseBetween(ListNode head, int left, int right) {
        var dummy = new ListNode(0, head);
        var before = dummy;
        for (int pos = 1; pos < left; pos++) before = before.next;
        var tail = before.next;
        for (int pos = left; pos < right; pos++) {
            var moved = tail.next;
            tail.next = moved.next;
            moved.next = before.next;
            before.next = moved;
        }
        return dummy.next;
    }
    // END SOLUTION

    record Test(int[] values, int left, int right, int[] expected) {}

    public static void main(String[] args) {
        int[] large = new int[500], expectedLarge = new int[500];
        for (int i = 0; i < large.length; i++) {
            large[i] = i - 250;
            expectedLarge[i] = 249 - i;
        }
        expectedLarge[0] = -250;
        expectedLarge[499] = 249;
        Test[] cases = {
            new Test(new int[]{9, 2, 7, 5, 8}, 2, 4, new int[]{9, 5, 7, 2, 8}),
            new Test(new int[]{4, -2, 9, 6}, 1, 3, new int[]{9, -2, 4, 6}),
            new Test(new int[]{6, 3, 8, 2}, 3, 4, new int[]{6, 3, 2, 8}),
            new Test(new int[]{5, 5, -4}, 1, 3, new int[]{-4, 5, 5}),
            new Test(new int[]{-6}, 1, 1, new int[]{-6}),
            new Test(large, 2, 499, expectedLarge)
        };
        for (var test : cases) {
            check(test, false);
            check(test, true);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }

    static void check(Test test, boolean inPlace) {
        var nodes = new ListNode[test.values.length];
        for (int i = nodes.length - 1; i >= 0; i--) {
            nodes[i] = new ListNode(test.values[i], i + 1 < nodes.length ? nodes[i + 1] : null);
        }
        var node = inPlace ? reverseBetween(nodes[0], test.left, test.right)
                           : reverseWithArray(nodes[0], test.left, test.right);
        for (int i = 0; i < nodes.length; i++) {
            int original = i >= test.left - 1 && i < test.right ? test.left + test.right - 2 - i : i;
            if (node != nodes[original] || node.val != test.expected[i]) throw new AssertionError();
            node = node.next;
        }
        if (node != null) throw new AssertionError("Unexpected suffix");
    }
}
