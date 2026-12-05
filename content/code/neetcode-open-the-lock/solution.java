// LeetCode 752. Open the Lock: BFS trên đồ thị ẩn 10 000 trạng thái.
// Chạy: java solution.java

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class solution {
    // Trạng thái "0429" được mã hóa thành số 429; vòng thứ p ứng với lũy thừa 10^p.
    static final int[] POW = {1, 10, 100, 1000};

    // Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
    static int[] neighbors(int state) {
        int[] out = new int[8];
        for (int i = 0; i < 4; i++) {
            int d = state / POW[i] % 10;
            int base = state - d * POW[i];
            out[2 * i] = base + (d + 1) % 10 * POW[i];
            out[2 * i + 1] = base + (d + 9) % 10 * POW[i];
        }
        return out;
    }

    static boolean[] blockedOf(String[] deadends) {
        boolean[] blocked = new boolean[10000];
        for (String d : deadends) blocked[Integer.parseInt(d)] = true; // "0042" → 42
        return blocked;
    }

    // Cách 1: BFS một chiều từ "0000"; đánh dấu khi đưa vào hàng.
    static int openLockBfs(String[] deadends, String target) {
        boolean[] blocked = blockedOf(deadends);
        int goal = Integer.parseInt(target);
        if (blocked[0]) return -1;
        if (goal == 0) return 0;
        int[] dist = new int[10000];
        Arrays.fill(dist, -1);
        dist[0] = 0;
        int[] queue = new int[10000];
        int head = 0, tail = 0;
        queue[tail++] = 0;
        while (head < tail) {
            int state = queue[head++];
            for (int next : neighbors(state)) {
                if (blocked[next] || dist[next] != -1) continue;
                dist[next] = dist[state] + 1;
                if (next == goal) return dist[next];
                queue[tail++] = next;
            }
        }
        return -1;
    }

    // Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
    static int openLockBidirectional(String[] deadends, String target) {
        boolean[] blocked = blockedOf(deadends);
        int goal = Integer.parseInt(target);
        if (blocked[0]) return -1;
        if (goal == 0) return 0;
        byte[] side = new byte[10000]; // 1: phía 0000 đã gặp, 2: phía đích đã gặp
        side[0] = 1;
        side[goal] = 2;
        List<Integer> front = new ArrayList<>(List.of(0)), back = new ArrayList<>(List.of(goal));
        int frontSide = 1, steps = 0;
        while (!front.isEmpty() && !back.isEmpty()) {
            if (front.size() > back.size()) {
                List<Integer> tmp = front;
                front = back;
                back = tmp;
                frontSide = 3 - frontSide;
            }
            steps++;
            List<Integer> layer = new ArrayList<>();
            for (int state : front) {
                for (int next : neighbors(state)) {
                    if (blocked[next]) continue;
                    if (side[next] == 3 - frontSide) return steps; // hai phía chạm nhau
                    if (side[next] == 0) {
                        side[next] = (byte) frontSide;
                        layer.add(next);
                    }
                }
            }
            front = layer;
        }
        return -1;
    }

    static String[] ring(String s) {
        return Arrays.stream(neighbors(Integer.parseInt(s)))
            .mapToObj(n -> String.format("%04d", n)).toArray(String[]::new);
    }

    static long seed = 752;

    static long nextRand() {
        seed = seed * 48271 % 2147483647L;
        return seed;
    }

    record Case(String name, String[] deadends, String target, int want) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("đích là 0000", new String[] {}, "0000", 0),
            new Case("9 nằm cạnh 0", new String[] {}, "0009", 1),
            new Case("xa nhất có thể", new String[] {}, "5555", 20),
            new Case("0000 bị chặn", new String[] {"0000"}, "8888", -1),
            new Case("đích bị vây kín", ring("3456"), "3456", -1),
            new Case("chỉ còn một lối ra",
                new String[] {"1000", "9000", "0100", "0900", "0010", "0090", "0001"}, "0011", 6),
        };
        int ok = 0, total = cases.length + 1;
        for (Case t : cases) {
            int a = openLockBfs(t.deadends(), t.target());
            int b = openLockBidirectional(t.deadends(), t.target());
            if (a == t.want() && b == t.want()) ok++;
            else System.out.printf("SAI %s: muốn %d, được %d, %d%n", t.name(), t.want(), a, b);
        }
        boolean randomOk = true;
        for (int t = 0; t < 300; t++) {
            String[] deadends = new String[300];
            Set<String> dead = new HashSet<>();
            for (int i = 0; i < 300; i++) {
                deadends[i] = String.format("%04d", nextRand() % 10000);
                dead.add(deadends[i]);
            }
            String target = String.format("%04d", nextRand() % 10000);
            while (dead.contains(target)) target = String.format("%04d", nextRand() % 10000);
            if (openLockBfs(deadends, target) != openLockBidirectional(deadends, target)) randomOk = false;
        }
        if (randomOk) ok++;
        else System.out.println("SAI: 300 bộ ngẫu nhiên");
        System.out.printf("%d/%d ca đúng%n", ok, total);
    }
}
