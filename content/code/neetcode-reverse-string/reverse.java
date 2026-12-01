class Reverse {
    static void reverseWithCopy(char[] s) {
        char[] original = s.clone();
        for (int i = 0; i < s.length; i++) s[i] = original[s.length - 1 - i];
    }

    static void reverseString(char[] s) {
        int left = 0, right = s.length - 1;
        while (left < right) {
            char first = s[left];
            s[left] = s[right];
            s[right] = first;
            left++;
            right--;
        }
    }

    public static void main(String[] args) {
        String[][] cases = {
            {"r", "r"}, {"zx", "xz"}, {"atlas", "salta"}, {"AaBb", "bBaA"},
            {"A 9!", "!9 A"}, {"aaaa", "aaaa"},
            {"a".repeat(50000) + "B".repeat(50000), "B".repeat(50000) + "a".repeat(50000)}
        };
        for (int i = 0; i < cases.length; i++) {
            char[] copy = cases[i][0].toCharArray();
            char[] inPlace = copy.clone();
            reverseWithCopy(copy);
            reverseString(inPlace);
            if (!cases[i][1].equals(new String(copy)) || !cases[i][1].equals(new String(inPlace))) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
