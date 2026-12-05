// LC 94 Binary Tree Inorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
// Chạy: java solution.java
import java.util.*;
import java.util.function.Supplier;

public class solution {
    static class TreeNode {
        int val;
        TreeNode left, right;

        TreeNode(int val, TreeNode left, TreeNode right) {
            this.val = val;
            this.left = left;
            this.right = right;
        }
    }

    // Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
    static List<Integer> inorderRecursive(TreeNode root) {
        var out = new ArrayList<Integer>();
        walk(root, out);
        return out;
    }

    static void walk(TreeNode node, List<Integer> out) {
        if (node == null) return;
        walk(node.left, out);
        out.add(node.val);
        walk(node.right, out);
    }

    // Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
    static List<Integer> inorderStack(TreeNode root) {
        var out = new ArrayList<Integer>();
        var stack = new ArrayDeque<TreeNode>();
        var cur = root;
        while (cur != null || !stack.isEmpty()) {
            while (cur != null) {
                stack.push(cur);
                cur = cur.left;
            }
            var node = stack.pop();
            out.add(node.val);
            cur = node.right;
        }
        return out;
    }

    // Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
    static List<Integer> inorderMorris(TreeNode root) {
        var out = new ArrayList<Integer>();
        var cur = root;
        while (cur != null) {
            if (cur.left == null) {
                out.add(cur.val);
                cur = cur.right;
                continue;
            }
            var pred = cur.left;
            while (pred.right != null && pred.right != cur) pred = pred.right;
            if (pred.right == null) {
                pred.right = cur; // lần đầu tới: bắc cầu về rồi đi trái
                cur = cur.left;
            } else {
                pred.right = null; // lần hai: gỡ cầu, thăm nút, sang phải
                out.add(cur.val);
                cur = cur.right;
            }
        }
        return out;
    }

    // build dựng cây từ mảng theo tầng kiểu LeetCode (null là chỗ trống).
    static TreeNode build(Integer[] level) {
        if (level.length == 0 || level[0] == null) return null;
        var root = new TreeNode(level[0], null, null);
        var queue = new ArrayDeque<TreeNode>(List.of(root));
        for (int i = 1; i < level.length; ) {
            var node = queue.poll();
            if (level[i] != null) queue.add(node.left = new TreeNode(level[i], null, null));
            i++;
            if (i < level.length && level[i] != null) queue.add(node.right = new TreeNode(level[i], null, null));
            i++;
        }
        return root;
    }

    // chain dựng cây lệch n nút, giá trị 1..n từ gốc xuống.
    static TreeNode chain(int n, boolean left) {
        TreeNode root = null;
        for (int v = n; v >= 1; v--) root = left ? new TreeNode(v, root, null) : new TreeNode(v, null, root);
        return root;
    }

    // shape ghi lại hình cây (có # cho chỗ trống) để kiểm Morris đã trả cây về như cũ.
    static String shape(TreeNode node) {
        return node == null ? "#" : node.val + "(" + shape(node.left) + "," + shape(node.right) + ")";
    }

    static List<Integer> seq(int a, int b) {
        var out = new ArrayList<Integer>();
        int step = a <= b ? 1 : -1;
        for (int v = a; v != b + step; v += step) out.add(v);
        return out;
    }

    record Case(Supplier<TreeNode> make, List<Integer> want) {}

    public static void main(String[] args) {
        var cases = List.of(
            new Case(() -> build(new Integer[] {5, 3, 8, null, 4, 7}), List.of(3, 4, 5, 7, 8)),
            new Case(() -> build(new Integer[] {}), List.of()),
            new Case(() -> build(new Integer[] {1}), List.of(1)),
            new Case(() -> build(new Integer[] {2, 1, 3}), List.of(1, 2, 3)),
            new Case(() -> build(new Integer[] {0, -100, 100, -100, null, null, 0}), List.of(-100, -100, 0, 100, 0)),
            new Case(() -> chain(100, true), seq(100, 1)),
            new Case(() -> chain(100, false), seq(1, 100)));
        int ok = 0;
        for (var c : cases) {
            var root = c.make().get();
            var before = shape(root);
            var got = List.of(inorderRecursive(root), inorderStack(root), inorderMorris(root));
            // List.equals so từng phần tử bằng equals, không phải ==.
            if (got.stream().allMatch(c.want()::equals) && shape(root).equals(before)) ok++;
            else System.out.println("sai: " + c.want() + " " + got);
        }
        System.out.println(ok + "/" + cases.size() + " ca đúng");
    }
}
