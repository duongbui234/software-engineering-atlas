// LeetCode 2707: Extra Characters in a String.
// dp[i] = số ký tự thừa ít nhất của hậu tố s[i..].
import java.util.*;

public class Solution {
    static int minExtraSet(String s, String[] dictionary) {
        var words = new HashSet<>(Arrays.asList(dictionary));
        int n = s.length();
        int[] dp = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            dp[i] = 1 + dp[i + 1]; // bỏ s[i], tính là thừa
            for (int j = i + 1; j <= n; j++) {
                if (words.contains(s.substring(i, j))) dp[i] = Math.min(dp[i], dp[j]);
            }
        }
        return dp[0];
    }

    static final class TrieNode {
        final TrieNode[] children = new TrieNode[26];
        boolean end;
    }

    static int minExtraTrie(String s, String[] dictionary) {
        var root = new TrieNode();
        for (String w : dictionary) {
            var node = root;
            for (char ch : w.toCharArray()) {
                int c = ch - 'a';
                if (node.children[c] == null) node.children[c] = new TrieNode();
                node = node.children[c];
            }
            node.end = true;
        }
        int n = s.length();
        int[] dp = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            dp[i] = 1 + dp[i + 1];
            var node = root;
            for (int j = i; j < n; j++) {
                node = node.children[s.charAt(j) - 'a'];
                if (node == null) break; // không từ nào bắt đầu bằng s[i..j]
                if (node.end) dp[i] = Math.min(dp[i], dp[j + 1]);
            }
        }
        return dp[0];
    }

    record Case(String s, String[] dict, int want) {}

    public static void main(String[] args) {
        var cases = List.of(
            new Case("catsanddog", new String[] {"cat", "cats", "and", "dog"}, 0),
            new Case("xcatyz", new String[] {"cat"}, 3),
            new Case("abc", new String[] {"zzz"}, 3),
            new Case("abcde", new String[] {"ab", "bcde"}, 1),
            new Case("carts", new String[] {"cart", "car", "ts"}, 0),
            new Case("aaaa", new String[] {"a", "aa"}, 0),
            new Case("b".repeat(50), new String[] {"bb", "bbb", "a"}, 0));
        int ok = 0;
        for (var c : cases) {
            int a = minExtraSet(c.s(), c.dict()), b = minExtraTrie(c.s(), c.dict());
            if (a == c.want() && b == c.want()) ok++;
            else System.out.println("sai: " + c.s() + " " + a + " " + b + " mong đợi " + c.want());
        }
        System.out.println(ok + "/" + cases.size() + " ca đúng");
    }
}
