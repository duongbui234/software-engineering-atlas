import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.IdentityHashMap;
import java.util.Map;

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

    // BEGIN SOLUTION
    // Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
    static int robBrute(TreeNode node) {
        if (node == null) return 0;
        int take = node.val;
        if (node.left != null) take += robBrute(node.left.left) + robBrute(node.left.right);
        if (node.right != null) take += robBrute(node.right.left) + robBrute(node.right.right);
        return Math.max(take, robBrute(node.left) + robBrute(node.right));
    }

    // Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút.
    static int robMemo(TreeNode root) {
        return memo(root, new IdentityHashMap<>());
    }

    static int memo(TreeNode node, Map<TreeNode, Integer> seen) {
        if (node == null) return 0;
        Integer cached = seen.get(node);
        if (cached != null) return cached;
        int take = node.val;
        if (node.left != null) take += memo(node.left.left, seen) + memo(node.left.right, seen);
        if (node.right != null) take += memo(node.right.left, seen) + memo(node.right.right, seen);
        int best = Math.max(take, memo(node.left, seen) + memo(node.right, seen));
        seen.put(node, best);
        return best;
    }

    // Cách 3: mỗi nút trả một cặp {lấy nút này, bỏ nút này}, duyệt hậu thứ tự.
    static int rob(TreeNode root) {
        int[] p = pair(root);
        return Math.max(p[0], p[1]);
    }

    static int[] pair(TreeNode node) {
        if (node == null) return new int[] {0, 0};
        int[] l = pair(node.left), r = pair(node.right);
        return new int[] {node.val + l[1] + r[1], Math.max(l[0], l[1]) + Math.max(r[0], r[1])};
    }

    // Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
    static int robIterative(TreeNode root) {
        if (root == null) return 0;
        var order = new ArrayList<TreeNode>();
        var stack = new ArrayDeque<TreeNode>();
        stack.push(root);
        while (!stack.isEmpty()) {
            var node = stack.pop();
            order.add(node); // cha luôn đứng trước con trong order
            if (node.left != null) stack.push(node.left);
            if (node.right != null) stack.push(node.right);
        }
        var pairs = new HashMap<TreeNode, int[]>();
        pairs.put(null, new int[] {0, 0});
        for (int i = order.size() - 1; i >= 0; i--) {
            var node = order.get(i);
            int[] l = pairs.get(node.left), r = pairs.get(node.right);
            pairs.put(node, new int[] {node.val + l[1] + r[1], Math.max(l[0], l[1]) + Math.max(r[0], r[1])});
        }
        int[] p = pairs.get(root);
        return Math.max(p[0], p[1]);
    }
    // END SOLUTION

    // Chuỗi chỉ có con trái: 1, 2, 3, ... từ gốc xuống.
    static TreeNode leftChain(int n) {
        var root = new TreeNode(1);
        var node = root;
        for (int v = 2; v <= n; v++) node = node.left = new TreeNode(v);
        return root;
    }

    static long seed = 2024;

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
        Integer[][] arrs = {
            {3, 2, 3, null, 3, null, 1},
            {3, 4, 5, 1, 3, null, 1},
            {7},
            {4, 1, null, 2, null, 3},
            {2, 1, 3, null, 4},
        };
        int[] wants = {7, 9, 7, 7, 7};
        for (int c = 0; c < arrs.length; c++) {
            var root = build(arrs[c]);
            int w = wants[c];
            check("ca " + c, robBrute(root) == w && robMemo(root) == w && rob(root) == w && robIterative(root) == w);
        }

        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int length = 1 + rand(14);
            var arr = new Integer[length];
            arr[0] = rand(21);
            for (int k = 1; k < length; k++) arr[k] = rand(4) == 0 ? null : rand(21);
            var root = build(arr);
            int a = robBrute(root);
            if (a != robMemo(root) || a != rob(root) || a != robIterative(root)) agree = false;
        }
        check("300 cây ngẫu nhiên", agree);

        // Chuỗi n nút (n chẵn): chọn n, n - 2, ..., 2, tổng = n(n + 2) / 4.
        var chain1k = leftChain(1_000);
        check("chuỗi 1 000 nút", robMemo(chain1k) == 250_500 && rob(chain1k) == 250_500 && robIterative(chain1k) == 250_500);
        // Chuỗi 10 000 nút: bản tự giữ ngăn xếp không phụ thuộc kích thước ngăn xếp của luồng.
        check("chuỗi 10 000 nút", robIterative(leftChain(10_000)) == 25_005_000);

        System.out.println(ok + "/" + total + " ca đúng");
    }
}
