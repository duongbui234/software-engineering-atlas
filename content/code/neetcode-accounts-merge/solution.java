// LeetCode 721. Accounts Merge: ba cách, kiểm trên cùng bộ ca.
// Chạy: java solution.java
import java.util.*;

class Solution {
    // Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
    static List<List<String>> mergeByRescan(List<List<String>> accounts) {
        List<String> names = new ArrayList<>();
        List<Set<String>> groups = new ArrayList<>();
        for (List<String> acc : accounts) {
            names.add(acc.get(0));
            groups.add(new HashSet<>(acc.subList(1, acc.size())));
        }
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i < groups.size(); i++) {
                for (int j = i + 1; j < groups.size(); j++) {
                    if (!Collections.disjoint(groups.get(i), groups.get(j))) {
                        groups.get(i).addAll(groups.get(j));
                        groups.remove(j);
                        names.remove(j);
                        j--;
                        changed = true;
                    }
                }
            }
        }
        List<List<String>> out = new ArrayList<>();
        for (int i = 0; i < groups.size(); i++) {
            List<String> emails = new ArrayList<>(groups.get(i));
            Collections.sort(emails);
            emails.add(0, names.get(i));
            out.add(emails);
        }
        return out;
    }

    // Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
    static int[] parent;

    static int find(int x) {
        while (x != parent[x]) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }

    static List<List<String>> mergeByDsu(List<List<String>> accounts) {
        parent = new int[accounts.size()];
        for (int i = 0; i < parent.length; i++) parent[i] = i;
        Map<String, Integer> owner = new HashMap<>();
        for (int i = 0; i < accounts.size(); i++) {
            List<String> acc = accounts.get(i);
            for (int k = 1; k < acc.size(); k++) {
                Integer j = owner.putIfAbsent(acc.get(k), i);
                if (j != null) parent[find(i)] = find(j);
            }
        }
        Map<Integer, List<String>> byRoot = new HashMap<>();
        for (Map.Entry<String, Integer> e : owner.entrySet()) {
            byRoot.computeIfAbsent(find(e.getValue()), r -> new ArrayList<>()).add(e.getKey());
        }
        List<List<String>> out = new ArrayList<>();
        for (Map.Entry<Integer, List<String>> e : byRoot.entrySet()) {
            List<String> emails = e.getValue();
            Collections.sort(emails);
            emails.add(0, accounts.get(e.getKey()).get(0));
            out.add(emails);
        }
        return out;
    }

    // Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
    static List<List<String>> mergeByDfs(List<List<String>> accounts) {
        Map<String, List<String>> adj = new LinkedHashMap<>();
        Map<String, String> nameOf = new HashMap<>();
        for (List<String> acc : accounts) {
            for (int k = 1; k < acc.size(); k++) {
                String e = acc.get(k);
                nameOf.put(e, acc.get(0));
                adj.computeIfAbsent(e, x -> new ArrayList<>());
                if (k > 1) {
                    adj.get(acc.get(1)).add(e);
                    adj.get(e).add(acc.get(1));
                }
            }
        }
        Set<String> seen = new HashSet<>();
        List<List<String>> out = new ArrayList<>();
        for (String start : adj.keySet()) {
            if (!seen.add(start)) continue;
            Deque<String> stack = new ArrayDeque<>(List.of(start));
            List<String> group = new ArrayList<>();
            while (!stack.isEmpty()) {
                String e = stack.pop();
                group.add(e);
                for (String next : adj.get(e)) {
                    if (seen.add(next)) stack.push(next);
                }
            }
            Collections.sort(group);
            group.add(0, nameOf.get(start));
            out.add(group);
        }
        return out;
    }

    // ---- kiểm tra ----
    static String canon(List<List<String>> accs) {
        List<String> rows = new ArrayList<>();
        for (List<String> a : accs) rows.add(String.join(",", a));
        Collections.sort(rows);
        return String.join(" | ", rows);
    }

    static List<List<String>> acc(String[]... rows) {
        List<List<String>> out = new ArrayList<>();
        for (String[] r : rows) out.add(new ArrayList<>(Arrays.asList(r)));
        return out;
    }

    static List<List<String>> chained(int n, int groups) {
        List<List<String>> out = new ArrayList<>();
        for (int i = 0; i < n; i++) out.add(new ArrayList<>(List.of("G" + i % groups, "m" + i + "@g", "m" + (i + groups) + "@g")));
        return out;
    }

    static List<List<String>> copy(List<List<String>> a) {
        List<List<String>> out = new ArrayList<>();
        for (List<String> r : a) out.add(new ArrayList<>(r));
        return out;
    }

    public static void main(String[] args) {
        Object[][] cases = {
            {acc(new String[]{"Lan", "lan@a", "lan@b"}, new String[]{"Lan", "lan@c"}, new String[]{"Lan", "lan@b", "lan@d"}, new String[]{"Minh", "minh@a"}),
             acc(new String[]{"Lan", "lan@a", "lan@b", "lan@d"}, new String[]{"Lan", "lan@c"}, new String[]{"Minh", "minh@a"})},
            {acc(new String[]{"An", "x@1"}, new String[]{"An", "y@1"}), acc(new String[]{"An", "x@1"}, new String[]{"An", "y@1"})},
            {acc(new String[]{"Ha", "a@h", "b@h"}, new String[]{"Ha", "c@h", "d@h"}, new String[]{"Ha", "b@h", "c@h"}),
             acc(new String[]{"Ha", "a@h", "b@h", "c@h", "d@h"})},
            {acc(new String[]{"Tu", "t@x", "t@x", "t@y"}), acc(new String[]{"Tu", "t@x", "t@y"})},
            {acc(new String[]{"Vy", "vy@z"}), acc(new String[]{"Vy", "vy@z"})},
            {acc(new String[]{"Kim", "z@k", "a_2@k", "a@k"}), acc(new String[]{"Kim", "a@k", "a_2@k", "z@k"})},
            {chained(300, 7), 7},
        };
        int ok = 0;
        for (Object[] c : cases) {
            @SuppressWarnings("unchecked")
            List<List<String>> in = (List<List<String>>) c[0];
            String r1 = canon(mergeByRescan(copy(in)));
            String r2 = canon(mergeByDsu(copy(in)));
            String r3 = canon(mergeByDfs(copy(in)));
            boolean right;
            if (c[1] instanceof Integer count) right = mergeByDsu(copy(in)).size() == count;
            else {
                @SuppressWarnings("unchecked")
                List<List<String>> want = (List<List<String>>) c[1];
                right = r1.equals(canon(want));
            }
            if (r1.equals(r2) && r2.equals(r3) && right) ok++;
            else System.out.println("sai: " + r1 + " / " + r2 + " / " + r3);
        }
        System.out.println(ok + "/" + cases.length + " ca đúng");
    }
}
