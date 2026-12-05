// LC 450 Delete Node in a BST: dựng lại từ trung thứ tự, đệ quy chép giá trị nút kế tiếp,
// và vòng lặp nối lại chính nút kế tiếp (giữ danh tính nút).
// Chạy: java solution.java
import java.util.*;
import java.util.function.Supplier;

public class solution {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val) { this.val = val; }
        TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
    }

    // Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
    static TreeNode deleteByRebuild(TreeNode root, int key) {
        var vals = new ArrayList<Integer>();
        for (var n : inorderNodes(root)) if (n.val != key) vals.add(n.val);
        return build(vals, 0, vals.size() - 1);
    }

    static TreeNode build(List<Integer> vals, int lo, int hi) {
        if (lo > hi) return null;
        int mid = (lo + hi) >>> 1;
        return new TreeNode(vals.get(mid), build(vals, lo, mid - 1), build(vals, mid + 1, hi));
    }

    // Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
    // rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
    static TreeNode deleteRecursive(TreeNode root, int key) {
        if (root == null) return null;
        if (key < root.val) { root.left = deleteRecursive(root.left, key); return root; }
        if (key > root.val) { root.right = deleteRecursive(root.right, key); return root; }
        if (root.left == null) return root.right;
        if (root.right == null) return root.left;
        var succ = root.right;
        while (succ.left != null) succ = succ.left;
        root.val = succ.val;
        root.right = deleteRecursive(root.right, succ.val);
        return root;
    }

    // Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
    // O(h) thời gian, O(1) bộ nhớ phụ.
    static TreeNode deleteNode(TreeNode root, int key) {
        TreeNode parent = null, node = root;
        while (node != null && node.val != key) {
            parent = node;
            node = key < node.val ? node.left : node.right;
        }
        if (node == null) return root; // key không có trong cây
        TreeNode replacement;
        if (node.left == null) replacement = node.right;
        else if (node.right == null) replacement = node.left;
        else {
            var succParent = node;
            var succ = node.right;
            while (succ.left != null) { succParent = succ; succ = succ.left; }
            if (succParent != node) {
                succParent.left = succ.right; // succ không có con trái; con phải của nó lên thế chỗ
                succ.right = node.right;
            }
            succ.left = node.left;
            replacement = succ;
        }
        if (parent == null) return replacement;
        if (parent.left == node) parent.left = replacement;
        else parent.right = replacement;
        return root;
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

    static TreeNode insert(TreeNode root, int val) {
        var leaf = new TreeNode(val);
        if (root == null) return leaf;
        var node = root;
        while (true) {
            if (val < node.val) { if (node.left == null) { node.left = leaf; return root; } node = node.left; }
            else { if (node.right == null) { node.right = leaf; return root; } node = node.right; }
        }
    }

    static boolean same(TreeNode root, List<Integer> expected) {
        var nodes = inorderNodes(root);
        if (!isBST(root) || nodes.size() != expected.size()) return false;
        for (int i = 0; i < nodes.size(); i++) if (nodes.get(i).val != expected.get(i)) return false;
        return true;
    }

    // Chạy cả ba cách trên bản sao riêng. Với cách 3 còn kiểm: các nút còn lại đúng là nút cũ trừ nút có key.
    static boolean allWays(Supplier<TreeNode> make, int key) {
        var expected = new ArrayList<Integer>();
        for (var n : inorderNodes(make.get())) if (n.val != key) expected.add(n.val);
        if (!same(deleteByRebuild(make.get(), key), expected)) return false;
        if (!same(deleteRecursive(make.get(), key), expected)) return false;
        var root = make.get();
        var before = inorderNodes(root);
        before.removeIf(n -> n.val == key);
        var after = deleteNode(root, key);
        var left = Collections.newSetFromMap(new IdentityHashMap<TreeNode, Boolean>());
        left.addAll(inorderNodes(after));
        return same(after, expected) && left.containsAll(before);
    }

    static long seed = 12345;
    static int rand(int n) { seed = seed * 48271 % 2147483647; return (int) (seed % n); }

    static boolean randomCase() {
        for (int t = 0; t < 300; t++) {
            int size = rand(40);
            var set = new LinkedHashSet<Integer>();
            while (set.size() < size) set.add(rand(201) - 100);
            var vals = new ArrayList<>(set);
            // 3/4 số lần xóa một khóa có thật, còn lại một khóa ngẫu nhiên (thường không có).
            int key = !vals.isEmpty() && rand(4) != 0 ? vals.get(rand(vals.size())) : rand(201) - 100;
            Supplier<TreeNode> make = () -> {
                TreeNode r = null;
                for (int v : vals) r = insert(r, v);
                return r;
            };
            if (!allWays(make, key)) return false;
        }
        return true;
    }

    // Chuỗi lệch 10^4 nút: xóa nút giữa bằng vòng lặp, không tốn ngăn xếp gọi hàm.
    static boolean chainCase() {
        int n = 10_000;
        var root = new TreeNode(1);
        var tail = root;
        for (int v = 2; v <= n; v++) { tail.right = new TreeNode(v); tail = tail.right; }
        var out = deleteNode(root, 5_000);
        var nodes = inorderNodes(out);
        return out == root && nodes.size() == n - 1 && nodes.stream().noneMatch(x -> x.val == 5_000) && isBST(out);
    }

    public static void main(String[] args) {
        Integer[] sample = {5, 3, 6, 2, 4, null, 7};
        boolean[] results = {
            allWays(() -> fromLevel(sample), 3),
            allWays(() -> fromLevel(sample), 0),
            allWays(() -> fromLevel(), 0),
            allWays(() -> fromLevel(5), 5),
            allWays(() -> fromLevel(5, 3, 8, null, null, null, 9), 5), // nút kế tiếp là con phải
            allWays(() -> fromLevel(50, 30, 70, 20, 40, 60, 80, null, null, null, null, 55, 65), 50), // nút kế tiếp nằm sâu
            allWays(() -> fromLevel(50, 30, 70, 20, 40, 60, 80), 20), // xóa lá
            randomCase(),
            chainCase(),
        };
        int passed = 0;
        for (var r : results) if (r) passed++;
        System.out.println(passed + "/" + results.length + " ca đúng");
    }
}
