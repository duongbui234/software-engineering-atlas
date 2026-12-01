class Merge {
    static String mergeByIndex(String a, String b) {
        StringBuilder out = new StringBuilder(a.length() + b.length());
        for (int i = 0; i < Math.max(a.length(), b.length()); i++) {
            if (i < a.length()) out.append(a.charAt(i));
            if (i < b.length()) out.append(b.charAt(i));
        }
        return out.toString();
    }

    static String mergeAlternately(String a, String b) {
        StringBuilder out = new StringBuilder(a.length() + b.length());
        int paired = Math.min(a.length(), b.length());
        for (int i = 0; i < paired; i++) out.append(a.charAt(i)).append(b.charAt(i));
        return out.append(a, paired, a.length()).append(b, paired, b.length()).toString();
    }

    public static void main(String[] args) {
        String[][] cases = {
            {"xy", "ab", "xayb"}, {"sun", "t", "stun"}, {"e", "fg", "efg"},
            {"q", "r", "qr"}, {"aaa", "bb", "ababa"},
            {"a".repeat(100), "b".repeat(100), "ab".repeat(100)}
        };
        for (int i = 0; i < cases.length; i++) {
            String[] c = cases[i];
            if (!c[2].equals(mergeByIndex(c[0], c[1])) || !c[2].equals(mergeAlternately(c[0], c[1]))) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
