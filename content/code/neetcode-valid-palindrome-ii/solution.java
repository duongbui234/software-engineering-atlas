class PalindromeCheck {
    static boolean isPalindrome(String s, int left, int right) {
        while (left < right) {
            if (s.charAt(left) != s.charAt(right)) return false;
            left++;
            right--;
        }
        return true;
    }

    static boolean brute(String s) {
        if (isPalindrome(s, 0, s.length() - 1)) return true;
        for (int i = 0; i < s.length(); i++) {
            String shorter = s.substring(0, i) + s.substring(i + 1);
            if (isPalindrome(shorter, 0, shorter.length() - 1)) return true;
        }
        return false;
    }

    static boolean validPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right && s.charAt(left) == s.charAt(right)) {
            left++;
            right--;
        }
        return left >= right || isPalindrome(s, left + 1, right)
                || isPalindrome(s, left, right - 1);
    }

record Case(String value, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("x", true),
            new Case("abba", true),
            new Case("abxba", true),
            new Case("baa", true),
            new Case("aabb", false),
            new Case("raceacar", true),
            new Case("aab", true),
            new Case("aebadda", false),
            new Case("abbad", true),
            new Case("abddbaq", true),
        };
        for (Case c : cases) {
            if (brute(c.value()) != c.expected() ||
                    validPalindrome(c.value()) != c.expected()) {
                throw new AssertionError(c);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
