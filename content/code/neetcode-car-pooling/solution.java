// LeetCode 1094: Car Pooling. Chạy: java solution.java
import java.util.Arrays;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
    // đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
    static boolean carPoolingBrute(int[][] trips, int capacity) {
        int far = 0;
        for (int[] t : trips) far = Math.max(far, t[2]);
        for (int km = 0; km < far; km++) {
            int load = 0;
            for (int[] t : trips) {
                if (t[1] <= km && km < t[2]) load += t[0];
            }
            if (load > capacity) return false;
        }
        return true;
    }

    // Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
    // sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
    static boolean carPoolingSweep(int[][] trips, int capacity) {
        int[][] events = new int[2 * trips.length][];
        for (int i = 0; i < trips.length; i++) {
            events[2 * i] = new int[] {trips[i][1], trips[i][0]};
            events[2 * i + 1] = new int[] {trips[i][2], -trips[i][0]};
        }
        Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        int load = 0;
        for (int[] e : events) {
            load += e[1];
            if (load > capacity) return false;
        }
        return true;
    }

    // Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
    // rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
    static boolean carPooling(int[][] trips, int capacity) {
        int[] diff = new int[1001];
        for (int[] t : trips) {
            diff[t[1]] += t[0];
            diff[t[2]] -= t[0];
        }
        int load = 0;
        for (int d : diff) {
            load += d;
            if (load > capacity) return false;
        }
        return true;
    }
    // END SOLUTION

    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % m);
    }

    public static void main(String[] args) {
        Object[][] cases = {
            {new int[][] {{2, 1, 5}, {3, 5, 7}}, 3, true},
            {new int[][] {{2, 1, 5}, {3, 4, 7}}, 4, false},
            {new int[][] {{2, 1, 5}, {3, 4, 7}}, 5, true},
            {new int[][] {{5, 0, 1000}}, 5, true},
            {new int[][] {{5, 0, 1000}}, 4, false},
            {new int[][] {{3, 2, 7}, {3, 7, 9}, {8, 3, 9}}, 11, true},
            {new int[][] {{9, 0, 1}, {3, 3, 7}}, 4, false},
            {new int[][] {{1, 1, 2}, {1, 1, 2}, {1, 1, 2}}, 3, true},
            {new int[][] {{1, 1, 2}, {1, 1, 2}, {1, 1, 2}}, 2, false},
        };
        int ok = 0;
        for (Object[] c : cases) {
            int[][] trips = (int[][]) c[0];
            int cap = (int) c[1];
            boolean expected = (boolean) c[2];
            boolean a = carPoolingBrute(trips, cap), b = carPoolingSweep(trips, cap), d = carPooling(trips, cap);
            if (a == expected && b == expected && d == expected) ok++;
            else System.out.println("sai ở " + Arrays.deepToString(trips) + ", cap=" + cap);
        }
        // Ca 10: 300 bộ chuyến ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int k = 1 + rand(6);
            int[][] trips = new int[k][];
            for (int i = 0; i < k; i++) {
                int from = rand(20);
                int p = 1 + rand(5);
                trips[i] = new int[] {p, from, from + 1 + rand(10)};
            }
            int cap = 1 + rand(12);
            boolean a = carPoolingBrute(trips, cap);
            if (carPoolingSweep(trips, cap) != a || carPooling(trips, cap) != a) {
                agree = false;
                System.out.println("lệch ở " + Arrays.deepToString(trips) + ", cap=" + cap);
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
