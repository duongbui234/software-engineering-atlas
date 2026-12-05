// LeetCode 140: Word Break II. Chạy: java solution.java
import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
    static List<String> wordBreakBacktrack(String s, List<String> wordDict) {
        Set<String> words = new HashSet<>(wordDict);
        List<String> sentences = new ArrayList<>();
        backtrack(s, 0, words, new ArrayDeque<>(), sentences);
        return sentences;
    }

    static void backtrack(String s, int start, Set<String> words, Deque<String> picked, List<String> out) {
        if (start == s.length()) {
            out.add(String.join(" ", picked));
            return;
        }
        for (int end = start + 1; end <= s.length(); end++) {
            String word = s.substring(start, end);
            if (!words.contains(word)) continue;
            picked.addLast(word);
            backtrack(s, end, words, picked, out);
            picked.removeLast(); // gỡ lựa chọn trước khi thử từ khác
        }
    }

    // Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
    static List<String> wordBreakPruned(String s, List<String> wordDict) {
        Set<String> words = new HashSet<>(wordDict);
        int maxLen = 0;
        for (String w : wordDict) maxLen = Math.max(maxLen, w.length());
        int n = s.length();
        boolean[] canFinish = new boolean[n + 1];
        canFinish[n] = true;
        for (int i = n - 1; i >= 0; i--) {
            for (int end = i + 1; end <= Math.min(n, i + maxLen); end++) {
                if (canFinish[end] && words.contains(s.substring(i, end))) {
                    canFinish[i] = true;
                    break;
                }
            }
        }
        List<String> sentences = new ArrayList<>();
        if (canFinish[0]) pruned(s, 0, maxLen, words, canFinish, new ArrayDeque<>(), sentences);
        return sentences;
    }

    static void pruned(String s, int start, int maxLen, Set<String> words, boolean[] canFinish,
                       Deque<String> picked, List<String> out) {
        if (start == s.length()) {
            out.add(String.join(" ", picked));
            return;
        }
        for (int end = start + 1; end <= Math.min(s.length(), start + maxLen); end++) {
            if (!canFinish[end]) continue; // nhánh này chắc chắn cụt
            String word = s.substring(start, end);
            if (!words.contains(word)) continue;
            picked.addLast(word);
            pruned(s, end, maxLen, words, canFinish, picked, out);
            picked.removeLast();
        }
    }

    // Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
    static List<String> wordBreakMemo(String s, List<String> wordDict) {
        return tail(s, 0, new HashSet<>(wordDict), new HashMap<>());
    }

    static List<String> tail(String s, int start, Set<String> words, Map<Integer, List<String>> memo) {
        if (start == s.length()) return List.of("");
        List<String> saved = memo.get(start);
        if (saved != null) return saved; // danh sách rỗng vẫn khác null
        List<String> result = new ArrayList<>();
        for (int end = start + 1; end <= s.length(); end++) {
            String word = s.substring(start, end);
            if (!words.contains(word)) continue;
            for (String rest : tail(s, end, words, memo)) {
                result.add(rest.isEmpty() ? word : word + " " + rest);
            }
        }
        memo.put(start, result);
        return result;
    }
    // END SOLUTION

    // ---- kiểm tra
    static long seed = 2026;

    static int rand(int k) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % k);
    }

    static boolean same(List<String> a, List<String> b) {
        List<String> x = new ArrayList<>(a), y = new ArrayList<>(b);
        Collections.sort(x);
        Collections.sort(y);
        return x.equals(y);
    }

    public static void main(String[] args) {
        List<java.util.function.BiFunction<String, List<String>, List<String>>> runs =
            List.of(solution::wordBreakBacktrack, solution::wordBreakPruned, solution::wordBreakMemo);
        List<String> aWords = new ArrayList<>();
        for (int k = 1; k <= 10; k++) aWords.add("a".repeat(k));
        Object[][] cases = {
            {"sunrise", List.of("sun", "sunr", "rise", "sunrise"), List.of("sun rise", "sunrise")},
            {"icecream", List.of("i", "ice", "ce", "cream", "icecream"), List.of("ice cream", "icecream", "i ce cream")},
            {"bookx", List.of("book", "boo", "k"), List.of()},
            {"a", List.of("a"), List.of("a")},
            {"aaaa", List.of("a", "aa"), List.of("a a a a", "a a aa", "a aa a", "aa a a", "aa aa")},
            {"a".repeat(19) + "b", aWords, List.of()},
        };
        int ok = 0;
        for (Object[] c : cases) {
            @SuppressWarnings("unchecked") List<String> dict = (List<String>) c[1];
            @SuppressWarnings("unchecked") List<String> expected = (List<String>) c[2];
            boolean good = true;
            for (var run : runs) if (!same(run.apply((String) c[0], dict), expected)) good = false;
            if (good) ok++;
            else System.out.println("sai: " + c[0]);
        }
        // Đối chiếu ba cách trên 300 bộ ngẫu nhiên (Park–Miller).
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            StringBuilder sb = new StringBuilder();
            int length = 1 + rand(14);
            for (int i = 0; i < length; i++) sb.append("ab".charAt(rand(2)));
            String s = sb.toString();
            int size = 1 + rand(6);
            List<String> dict = new ArrayList<>();
            while (dict.size() < size) {
                StringBuilder wb = new StringBuilder();
                int wordLen = 1 + rand(4);
                for (int i = 0; i < wordLen; i++) wb.append("ab".charAt(rand(2)));
                if (!dict.contains(wb.toString())) dict.add(wb.toString());
            }
            List<String> want = wordBreakBacktrack(s, dict);
            if (!same(wordBreakPruned(s, dict), want) || !same(wordBreakMemo(s, dict), want)) agree = false;
        }
        if (agree) ok++;
        else System.out.println("sai: ngẫu nhiên");
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
