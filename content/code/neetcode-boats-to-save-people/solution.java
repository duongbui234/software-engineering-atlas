// LeetCode 881: Boats to Save People. Chạy: java solution.java
import java.util.Arrays;
import java.util.Random;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
    static int bruteForce(int[] people, int limit) {
        if (people.length == 0) return 0;
        int[] rest = Arrays.copyOfRange(people, 1, people.length);
        int best = 1 + bruteForce(rest, limit); // đi một mình
        for (int j = 0; j < rest.length; j++) {
            if (people[0] + rest[j] <= limit) {
                int[] others = new int[rest.length - 1];
                for (int k = 0, m = 0; k < rest.length; k++) if (k != j) others[m++] = rest[k];
                best = Math.min(best, 1 + bruteForce(others, limit));
            }
        }
        return best;
    }

    // Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
    // và kéo theo người nhẹ nhất nếu vừa tải.
    static int numRescueBoats(int[] people, int limit) {
        int[] p = people.clone(); // Arrays.sort sắp tại chỗ: không sửa mảng của người gọi
        Arrays.sort(p);
        int i = 0, j = p.length - 1, boats = 0;
        while (i <= j) {
            if (p[i] + p[j] <= limit) i++; // người nhẹ nhất đi chung
            j--; // người nặng nhất luôn đi
            boats++;
        }
        return boats;
    }

    // Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
    static int numRescueBoatsCounting(int[] people, int limit) {
        int[] count = new int[limit + 1];
        for (int w : people) count[w]++;
        int lo = 1, hi = limit, left = people.length, boats = 0;
        while (left > 0) {
            while (count[hi] == 0) hi--;
            count[hi]--; // người nặng nhất còn lại
            left--;
            boats++;
            if (left == 0) break;
            while (count[lo] == 0) lo++;
            if (lo + hi <= limit) { // người nhẹ nhất còn lại đi chung
                count[lo]--;
                left--;
            }
        }
        return boats;
    }
    // END SOLUTION

    public static void main(String[] args) {
        int[][] peoples = {{1, 2}, {3, 2, 2, 1}, {3, 5, 3, 4}, {5}, {1, 1, 2, 2}, {2, 2, 2, 2}, {10, 9, 2, 1}};
        int[] limits = {3, 3, 5, 5, 3, 4, 11};
        int[] expected = {1, 3, 4, 1, 2, 2, 2};
        int ok = 0;
        for (int c = 0; c < peoples.length; c++) {
            int a = bruteForce(peoples[c], limits[c]);
            int b = numRescueBoats(peoples[c], limits[c]);
            int d = numRescueBoatsCounting(peoples[c], limits[c]);
            if (a == expected[c] && b == expected[c] && d == expected[c]) ok++;
            else System.out.println("sai ở " + Arrays.toString(peoples[c]) + ": " + a + " " + b + " " + d);
        }
        // Ca 8: 300 mảng ngẫu nhiên nhỏ, ba cách khớp nhau.
        Random rng = new Random(7);
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int limit = 1 + rng.nextInt(12);
            int[] people = new int[1 + rng.nextInt(8)];
            for (int k = 0; k < people.length; k++) people[k] = 1 + rng.nextInt(limit);
            int r = bruteForce(people, limit);
            if (numRescueBoats(people, limit) != r || numRescueBoatsCounting(people, limit) != r) agree = false;
        }
        if (agree) ok++;
        // Ca 9: 50.000 người, limit 30.000: cách 2 và cách 3 khớp nhau.
        int[] big = new int[50000];
        for (int k = 0; k < big.length; k++) big[k] = 1 + rng.nextInt(30000);
        if (numRescueBoats(big, 30000) == numRescueBoatsCounting(big, 30000)) ok++;
        System.out.println(ok + "/" + (peoples.length + 2) + " ca đúng");
    }
}
