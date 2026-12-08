// LeetCode 135: Candy. Chạy: java solution.java
import java.util.Arrays;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
    // cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
    static int candyBrute(int[] ratings) {
        int n = ratings.length;
        int[] c = new int[n];
        Arrays.fill(c, 1);
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i < n; i++) {
                if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) {
                    c[i] = c[i - 1] + 1;
                    changed = true;
                }
                if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) {
                    c[i] = c[i + 1] + 1;
                    changed = true;
                }
            }
        }
        return Arrays.stream(c).sum();
    }

    // Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
    // lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
    static int candy(int[] ratings) {
        int n = ratings.length;
        int[] c = new int[n];
        Arrays.fill(c, 1); // new int[n] toàn số 0
        for (int i = 1; i < n; i++) {
            if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
        }
        for (int i = n - 2; i >= 0; i--) {
            if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
        }
        int total = 0;
        for (int v : c) total += v;
        return total;
    }

    // Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
    // peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
    static int candyOnePass(int[] ratings) {
        int n = ratings.length;
        if (n == 0) return 0;
        int total = 1, up = 0, down = 0, peak = 0;
        for (int i = 1; i < n; i++) {
            if (ratings[i] > ratings[i - 1]) {
                up++; peak = up; down = 0;
                total += 1 + up;
            } else if (ratings[i] == ratings[i - 1]) {
                up = 0; down = 0; peak = 0;
                total += 1;
            } else {
                up = 0; down++;
                // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
                total += 1 + down - (peak >= down ? 1 : 0);
            }
        }
        return total;
    }
    // END SOLUTION

    // ---- kiểm tra
    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647; // long: tích vượt int
        return (int) (seed % m);
    }

    public static void main(String[] args) {
        int[][] inputs = {{7}, {2, 2}, {1, 3, 2}, {5, 4, 3, 2, 1}, {1, 2, 3, 4, 5}, {1, 3, 4, 5, 2}, {4, 2, 6, 6, 1}, {1, 6, 10, 8, 7, 3, 2}};
        int[] expected = {1, 2, 4, 15, 15, 11, 8, 18};
        int ok = 0;
        for (int k = 0; k < inputs.length; k++) {
            int[] r = inputs[k];
            int a = candyBrute(r), b = candy(r), c = candyOnePass(r);
            if (a == expected[k] && b == expected[k] && c == expected[k]) ok++;
            else System.out.println("sai ở " + Arrays.toString(r) + ": " + a + " " + b + " " + c);
        }
        // Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int[] r = new int[1 + rand(12)];
            for (int k = 0; k < r.length; k++) r[k] = rand(5);
            int a = candyBrute(r);
            if (candy(r) != a || candyOnePass(r) != a) {
                agree = false;
                System.out.println("lệch ở " + Arrays.toString(r));
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (inputs.length + 1) + " ca đúng");
    }
}
