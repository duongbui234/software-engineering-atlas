// LC 701 Insert into a Binary Search Tree: chèn đệ quy và chèn bằng vòng lặp.
// Chạy: java solution.java
import java.util.*;
import java.util.function.BiFunction;

public class solution {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val) { this.val = val; }
    }

    // Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
    static TreeNode insertRecursive(TreeNode root, int val) {
        if (root == null) return new TreeNode(val);
        if (val < root.val) root.left = insertRecursive(root.left, val);
        else root.right = insertRecursive(root.right, val);
        return root;
    }

    // Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
    static TreeNode insertIntoBST(TreeNode root, int val) {
        var leaf = new TreeNode(val);
        if (root == null) return leaf;
        var node = root;
        while (true) {
            if (val < node.val) {
                if (node.left == null) { node.left = leaf; return root; }
                node = node.left;
            } else {
                if (node.right == null) { node.right = leaf; return root; }
                node = node.right;
            }
        }
    }

    // ---------- kiểm tra ----------

    static TreeNode fromLevel(Integer... arr) {
        if (arr.length == 0 || arr[0] == null) return null;
        var root = new TreeNode(arr[0]);
        var queue = new ArrayList<TreeNode>(List.of(root));
        int i = 1;
        for (int q = 0; q < queue.size() && i < arr.length; q++) {
            var node = queue.get(q);
            if (arr[i] != null) { node.left = new TreeNode(arr[i]); queue.add(node.left); }
            i++;
            if (i < arr.length && arr[i] != null) { node.right = new TreeNode(arr[i]); queue.add(node.right); }
            i++;
        }
        return root;
    }

    static List<TreeNode> inorderNodes(TreeNode root) {
        var out = new ArrayList<TreeNode>();
        var stack = new ArrayDeque<TreeNode>();
        var node = root;
        while (node != null || !stack.isEmpty()) {
            while (node != null) { stack.push(node); node = node.left; }
            node = stack.pop();
            out.add(node);
            node = node.right;
        }
        return out;
    }

    // BST hợp lệ: mọi nút nằm trong khoảng mở do tổ tiên đặt ra. Cận là long để chứa cả ±2^31.
    record Frame(TreeNode node, long lo, long hi) {}

    static boolean isBST(TreeNode root) {
        var stack = new ArrayDeque<Frame>();
        stack.push(new Frame(root, Long.MIN_VALUE, Long.MAX_VALUE));
        while (!stack.isEmpty()) {
            var f = stack.pop();
            if (f.node() == null) continue;
            if (f.node().val <= f.lo() || f.node().val >= f.hi()) return false;
            stack.push(new Frame(f.node().left, f.lo(), f.node().val));
            stack.push(new Frame(f.node().right, f.node().val, f.hi()));
        }
        return true;
    }

    // Sau khi chèn: cây vẫn là BST, trung thứ tự đúng dãy mong đợi, và mọi nút cũ vẫn còn.
    static boolean ok(TreeNode root, List<Integer> expected, List<TreeNode> oldNodes) {
        var nodes = inorderNodes(root);
        if (!isBST(root) || nodes.size() != expected.size()) return false;
        for (int i = 0; i < nodes.size(); i++) if (nodes.get(i).val != expected.get(i)) return false;
        var kept = Collections.newSetFromMap(new IdentityHashMap<TreeNode, Boolean>());
        kept.addAll(nodes);
        return kept.containsAll(oldNodes);
    }

    static final List<BiFunction<TreeNode, Integer, TreeNode>> METHODS =
        List.of(solution::insertRecursive, solution::insertIntoBST);

    static boolean bothWays(Integer[] arr, int val) {
        var expected = new ArrayList<Integer>();
        for (var v : arr) if (v != null) expected.add(v);
        expected.add(val);
        Collections.sort(expected);
        for (var insert : METHODS) {
            var root = fromLevel(arr);
            var old = inorderNodes(root);
            var out = insert.apply(root, val);
            if (!ok(out, expected, old) || (root != null && out != root)) return false;
        }
        return true;
    }

    // Bộ sinh số MINSTD, giống các bản ngôn ngữ khác.
    static long seed = 12345;
    static int rand(int n) { seed = seed * 48271 % 2147483647; return (int) (seed % n); }

    static boolean randomCase() {
        for (int t = 0; t < 300; t++) {
            int size = rand(40);
            var vals = new LinkedHashSet<Integer>();
            while (vals.size() < size) vals.add(rand(201) - 100);
            int val = rand(201) - 100;
            while (vals.contains(val)) val = rand(201) - 100;
            var expected = new ArrayList<>(vals);
            expected.add(val);
            Collections.sort(expected);
            for (var insert : METHODS) {
                TreeNode root = null;
                for (int v : vals) root = insertIntoBST(root, v);
                var old = inorderNodes(root);
                if (!ok(insert.apply(root, val), expected, old)) return false;
            }
        }
        return true;
    }

    // Chuỗi lệch 10^4 nút (chèn theo thứ tự tăng): bản vòng lặp không tốn ngăn xếp gọi hàm.
    static boolean chainCase() {
        int n = 10_000;
        var root = new TreeNode(1);
        var tail = root;
        for (int v = 2; v <= n; v++) { tail.right = new TreeNode(v); tail = tail.right; }
        var out = insertIntoBST(root, n + 1);
        return out == root && tail.right != null && tail.right.val == n + 1 && isBST(out);
    }

    public static void main(String[] args) {
        boolean[] results = {
            bothWays(new Integer[] {4, 2, 7, 1, 3}, 5),
            bothWays(new Integer[] {}, 5),
            bothWays(new Integer[] {40, 20, 60, 10, 30, 50, 70}, 25),
            bothWays(new Integer[] {8, null, 12, null, 15}, -3),
            randomCase(),
            chainCase(),
        };
        int passed = 0;
        for (var r : results) if (r) passed++;
        System.out.println(passed + "/" + results.length + " ca đúng");
    }
}
