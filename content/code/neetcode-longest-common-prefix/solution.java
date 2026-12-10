// LeetCode 14: Longest Common Prefix. Chạy: java solution.java
import java.util.*;
import java.util.function.Function;

public class solution {
    // BEGIN SOLUTION
    // Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
    static String horizontal(String[] strs) {
        String first = strs[0];
        int k = first.length();
        for (int j = 1; j < strs.length && k > 0; j++) {
            String s = strs[j];
            int i = 0;
            while (i < k && i < s.length() && s.charAt(i) == first.charAt(i)) i++;
            k = i;
        }
        return first.substring(0, k);
    }

    // Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
    static String vertical(String[] strs) {
        String first = strs[0];
        for (int i = 0; i < first.length(); i++) {
            char c = first.charAt(i);
            for (int j = 1; j < strs.length; j++) {
                // i == length(): chuỗi j đã hết, gọi charAt(i) sẽ ném StringIndexOutOfBoundsException.
                if (i == strs[j].length() || strs[j].charAt(i) != c) return first.substring(0, i);
            }
        }
        return first;
    }

    static String commonOfTwo(String a, String b) {
        int i = 0;
        while (i < a.length() && i < b.length() && a.charAt(i) == b.charAt(i)) i++;
        return a.substring(0, i);
    }

    // Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
    static String bySorting(String[] strs) {
        String[] sorted = strs.clone(); // sắp bản sao, không đụng vào đầu vào
        Arrays.sort(sorted);
        return commonOfTwo(sorted[0], sorted[sorted.length - 1]);
    }

    // Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
    static String divideConquer(String[] strs, int lo, int hi) {
        if (lo == hi) return strs[lo];
        int mid = (lo + hi) >>> 1;
        return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid + 1, hi));
    }

    // Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
    static String binarySearch(String[] strs) {
        int hi = Integer.MAX_VALUE;
        for (String s : strs) hi = Math.min(hi, s.length()); // độ dài chuỗi ngắn nhất
        int lo = 0; // đáp án luôn nằm trong [lo, hi]
        while (lo < hi) {
            int mid = (lo + hi + 1) >>> 1;
            boolean all = true;
            // regionMatches so tại chỗ, không tạo chuỗi con mới như substring.
            for (String s : strs) {
                if (!s.regionMatches(0, strs[0], 0, mid)) { all = false; break; }
            }
            if (all) lo = mid; else hi = mid - 1;
        }
        return strs[0].substring(0, lo);
    }

    // Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
    static class TrieNode {
        TrieNode[] next = new TrieNode[26];
        int count; // số con khác null
        boolean end;
    }

    static String byTrie(String[] strs) {
        TrieNode root = new TrieNode();
        for (String s : strs) {
            TrieNode node = root;
            for (int i = 0; i < s.length(); i++) {
                int c = s.charAt(i) - 'a';
                if (node.next[c] == null) { node.next[c] = new TrieNode(); node.count++; }
                node = node.next[c];
            }
            node.end = true;
        }
        StringBuilder out = new StringBuilder();
        TrieNode node = root;
        while (!node.end && node.count == 1) {
            for (int c = 0; c < 26; c++) {
                if (node.next[c] != null) { out.append((char) ('a' + c)); node = node.next[c]; break; }
            }
        }
        return out.toString();
    }
    // END SOLUTION

    // Đáp án mẫu: thử mọi độ dài từ chuỗi ngắn nhất trở xuống.
    static String reference(String[] strs) {
        int len = Integer.MAX_VALUE;
        for (String s : strs) len = Math.min(len, s.length());
        for (; len > 0; len--) {
            String p = strs[0].substring(0, len);
            boolean all = true;
            for (String s : strs) if (!s.startsWith(p)) all = false;
            if (all) return p;
        }
        return "";
    }

    static long seed = 14;

    static int rand(int n) {
        seed = (seed * 1103515245L + 12345) % 2147483648L;
        return (int) (seed % n);
    }

    static String word(String alphabet, int len) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < len; i++) sb.append(alphabet.charAt(rand(alphabet.length())));
        return sb.toString();
    }

    public static void main(String[] args) {
        LinkedHashMap<String, Function<String[], String>> methods = new LinkedHashMap<>();
        methods.put("quét ngang", solution::horizontal);
        methods.put("quét dọc", solution::vertical);
        methods.put("sắp xếp", solution::bySorting);
        methods.put("chia để trị", s -> divideConquer(s, 0, s.length - 1));
        methods.put("tìm nhị phân", solution::binarySearch);
        methods.put("trie", solution::byTrie);

        List<String[]> inputs = new ArrayList<>();
        List<String> wants = new ArrayList<>();
        Object[][] hand = {
            {new String[]{"interview", "internet", "interval"}, "inter"},
            {new String[]{"apple", "banana", "cherry"}, ""},
            {new String[]{"solo"}, "solo"},
            {new String[]{"", "abc"}, ""},
            {new String[]{"prefix", "pre", "prepare"}, "pre"}, // chuỗi đầu dài hơn đáp án và dài hơn "pre"
            {new String[]{"same", "same", "same"}, "same"},
            {new String[]{"a", "b"}, ""},
            {new String[]{"", ""}, ""},
        };
        for (Object[] h : hand) { inputs.add((String[]) h[0]); wants.add((String) h[1]); }
        for (int t = 0; t < 12; t++) {
            String prefix = word("ab", rand(7));
            String[] strs = new String[1 + rand(8)];
            for (int j = 0; j < strs.length; j++) strs[j] = prefix + word("abc", rand(6));
            inputs.add(strs);
            wants.add(reference(strs));
        }
        int ok = 0;
        for (int i = 0; i < inputs.size(); i++) {
            String[] strs = inputs.get(i);
            List<String> bad = new ArrayList<>();
            for (var m : methods.entrySet()) {
                if (!m.getValue().apply(strs).equals(wants.get(i))) bad.add(m.getKey());
            }
            if (bad.isEmpty() && reference(strs).equals(wants.get(i))) ok++;
            else System.out.println("sai: " + Arrays.toString(strs) + " " + String.join(", ", bad));
        }
        System.out.println(ok + "/" + inputs.size() + " ca đúng");
    }
}
