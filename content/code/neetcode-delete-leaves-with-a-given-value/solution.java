import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Set;
import java.util.function.BiFunction;

class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;

        TreeNode(int val) {
            this.val = val;
        }
    }

    // Dựng cây từ mảng theo tầng kiểu LeetCode: null là chỗ trống.
    static TreeNode build(Integer[] arr) {
        if (arr.length == 0 || arr[0] == null) return null;
        var root = new TreeNode(arr[0]);
        var queue = new ArrayList<TreeNode>();
        queue.add(root);
        int i = 1;
        for (int head = 0; head < queue.size() && i < arr.length; head++) {
            var node = queue.get(head);
            if (arr[i] != null) queue.add(node.left = new TreeNode(arr[i]));
            i++;
            if (i < arr.length && arr[i] != null) queue.add(node.right = new TreeNode(arr[i]));
            i++;
        }
        return root;
    }

    // Đọc cây ra mảng theo tầng, bỏ các null ở cuối.
    static List<Integer> serialize(TreeNode root) {
        var out = new ArrayList<Integer>();
        var queue = new ArrayList<TreeNode>();
        queue.add(root);
        for (int head = 0; head < queue.size(); head++) {
            var node = queue.get(head);
            out.add(node == null ? null : node.val);
            if (node != null) {
                queue.add(node.left);
                queue.add(node.right);
            }
        }
        while (!out.isEmpty() && out.getLast() == null) out.removeLast();
        return out;
    }

    static boolean isLeaf(TreeNode node) {
        return node.left == null && node.right == null;
    }

    // BEGIN SOLUTION
    // Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
    static TreeNode removeByPasses(TreeNode root, int target) {
        while (root != null) {
            if (isLeaf(root) && root.val == target) return null;
            if (pass(root, target) == 0) break;
        }
        return root;
    }

    static int pass(TreeNode node, int target) {
        int removed = 0;
        if (node.left != null && isLeaf(node.left) && node.left.val == target) {
            node.left = null;
            removed++;
        }
        if (node.right != null && isLeaf(node.right) && node.right.val == target) {
            node.right = null;
            removed++;
        }
        if (node.left != null) removed += pass(node.left, target);
        if (node.right != null) removed += pass(node.right, target);
        return removed;
    }

    // Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
    static TreeNode removeLeafNodes(TreeNode node, int target) {
        if (node == null) return null;
        node.left = removeLeafNodes(node.left, target);
        node.right = removeLeafNodes(node.right, target);
        return isLeaf(node) && node.val == target ? null : node;
    }

    // Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
    static TreeNode removeIterative(TreeNode root, int target) {
        if (root == null) return null;
        var order = new ArrayList<TreeNode>();
        var stack = new ArrayDeque<TreeNode>();
        stack.push(root);
        while (!stack.isEmpty()) {
            var node = stack.pop();
            order.add(node); // cha luôn đứng trước con trong order
            if (node.left != null) stack.push(node.left);
            if (node.right != null) stack.push(node.right);
        }
        Set<TreeNode> gone = Collections.newSetFromMap(new IdentityHashMap<>());
        for (int i = order.size() - 1; i >= 0; i--) {
            var node = order.get(i);
            if (node.left != null && gone.contains(node.left)) node.left = null;
            if (node.right != null && gone.contains(node.right)) node.right = null;
            if (isLeaf(node) && node.val == target) gone.add(node);
        }
        return gone.contains(root) ? null : root;
    }
    // END SOLUTION

    // Chuỗi chỉ có con trái, mọi nút cùng giá trị.
    static TreeNode leftChain(int n, int val) {
        var root = new TreeNode(val);
        var node = root;
        for (int k = 1; k < n; k++) node = node.left = new TreeNode(val);
        return root;
    }

    static long seed = 1325;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % m);
    }

    static int ok = 0, total = 0;

    static void check(String name, boolean cond) {
        total++;
        if (cond) ok++;
        else System.out.println("SAI: " + name);
    }

    public static void main(String[] args) {
        List<BiFunction<TreeNode, Integer, TreeNode>> solvers =
            List.of(Main::removeByPasses, Main::removeLeafNodes, Main::removeIterative);
        Integer[][] arrs = {
            {1, 2, 3, 2, null, 2, 4},
            {1, 3, 3, 3, 2},
            {1, 2, null, 2, null, 2},
            {1, 1, 1},
            {1, 2, 3},
        };
        int[] targets = {2, 3, 2, 1, 1};
        Integer[][] wants = {{1, null, 3, null, 4}, {1, 3, null, null, 2}, {1}, {}, {1, 2, 3}};
        for (int c = 0; c < arrs.length; c++) {
            boolean good = true;
            for (var solve : solvers) {
                good &= serialize(solve.apply(build(arrs[c]), targets[c])).equals(Arrays.asList(wants[c]));
            }
            check(Arrays.toString(arrs[c]), good);
        }

        // Nút được giữ lại vẫn là chính nút cũ, không phải bản sao.
        var keep = build(new Integer[] {5, 2, 7});
        var keptRight = keep.right;
        check("giữ danh tính nút", removeLeafNodes(keep, 2) == keep && keep.right == keptRight && keep.left == null);

        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int length = 1 + rand(14);
            var arr = new Integer[length];
            arr[0] = 1 + rand(3);
            for (int k = 1; k < length; k++) arr[k] = rand(4) == 0 ? null : 1 + rand(3);
            int target = 1 + rand(3);
            var first = serialize(solvers.get(0).apply(build(arr), target));
            for (var solve : solvers.subList(1, 3)) {
                if (!first.equals(serialize(solve.apply(build(arr), target)))) agree = false;
            }
        }
        check("300 cây ngẫu nhiên", agree);

        // Chuỗi 3 000 nút (giới hạn của đề) toàn giá trị target: xóa sạch.
        check("chuỗi 3 000 nút", removeLeafNodes(leftChain(3_000, 5), 5) == null
            && removeIterative(leftChain(3_000, 5), 5) == null);

        System.out.println(ok + "/" + total + " ca đúng");
    }
}
