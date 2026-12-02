import java.util.ArrayList;
import java.util.List;

class Solution {
    static String simplifyPath(String path) {
        List<String> parts = new ArrayList<>();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) {
                if (!parts.isEmpty()) parts.remove(parts.size() - 1);
            } else {
                parts.add(part);
            }
        }
        return "/" + String.join("/", parts);
    }

    record Case(String input, String expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("/map//rooms/./north/../", "/map/rooms"),
            new Case("/../../", "/"),
            new Case("/", "/"),
            new Case("/.../x/../....", "/.../...."),
            new Case("/cup/..hidden/_7", "/cup/..hidden/_7"),
            new Case("/a//b/../../c/../", "/"),
            new Case("/alpha/beta", "/alpha/beta"),
        };
        for (Case c : cases) {
            if (!simplifyPath(c.input()).equals(c.expected())) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
