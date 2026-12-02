import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    record Frame(StringBuilder prefix, int count) {}

    static String decodeString(String s) {
        Deque<Frame> frames = new ArrayDeque<>();
        StringBuilder text = new StringBuilder();
        int count = 0;
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if ('0' <= ch && ch <= '9') {
                count = count * 10 + (ch - '0');
            } else if (ch == '[') {
                frames.push(new Frame(text, count));
                text = new StringBuilder();
                count = 0;
            } else if (ch == ']') {
                StringBuilder inner = text;
                Frame frame = frames.pop();
                text = frame.prefix();
                for (int j = 0; j < frame.count(); j++) text.append(inner);
            } else {
                text.append(ch);
            }
        }
        return text.toString();
    }

    record Case(String input, String expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("2[x3[y]]z", "xyyyxyyyz"),
            new Case("a12[b]c", "abbbbbbbbbbbbc"),
            new Case("3[ab]2[z]m", "abababzzm"),
            new Case("leaf", "leaf"),
            new Case("1[1[x]]", "x"),
            new Case("2[a2[b]c]", "abbcabbc"),
            new Case("10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"),
        };
        for (Case c : cases) {
            if (!decodeString(c.input()).equals(c.expected())) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
