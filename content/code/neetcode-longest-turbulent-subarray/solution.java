// LeetCode 978: Longest Turbulent Subarray. Chạy: java solution.java
public class solution {
    // BEGIN SOLUTION
    // So sánh hai số: Integer.compare trả dấu, không trừ để khỏi tràn.
    // (a-b)*(c-d) < 0 tràn int với số tới 10⁹.
    static int cmp(int a, int b) {
        return Integer.compare(a, b);
    }

    // Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
    static int bruteForce(int[] arr) {
        int n = arr.length;
        int best = 1;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int c = cmp(arr[j], arr[j - 1]);
                if (c == 0) break; // hai số bằng nhau thì không có chiều nào
                if (j >= i + 2 && c == cmp(arr[j - 1], arr[j - 2])) break; // cùng chiều với cặp trước
                best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }

    // Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
    static int upDown(int[] arr) {
        int up = 1, down = 1, best = 1;
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > arr[i - 1]) {
                up = down + 1; // bước lên nối sau một đoạn kết thúc bằng bước xuống
                down = 1;
            } else if (arr[i] < arr[i - 1]) {
                down = up + 1;
                up = 1;
            } else {
                up = down = 1; // bằng nhau: không đoạn nào vượt qua được chỗ này
            }
            best = Math.max(best, Math.max(up, down));
        }
        return best;
    }

    // Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
    static int maxTurbulenceSize(int[] arr) {
        int start = 0, best = 1;
        for (int i = 1; i < arr.length; i++) {
            int c = cmp(arr[i], arr[i - 1]);
            if (c == 0) start = i; // gãy ở chính i: đoạn mới chỉ có arr[i]
            else if (i >= 2 && c == cmp(arr[i - 1], arr[i - 2])) start = i - 1; // cùng chiều: giữ cặp cuối
            best = Math.max(best, i - start + 1);
        }
        return best;
    }
    // END SOLUTION

    // ---- kiểm tra
    static long seed = 12345;

    static int rand() { // Park-Miller; long để tích không tràn
        seed = seed * 48271 % 2147483647;
        return (int) seed;
    }

    public static void main(String[] args) {
        int[][] inputs = {{9, 4, 2, 10, 7, 8, 8, 1, 9}, {4, 8, 12, 16}, {100}, {5, 5, 5}, {2, 2, 1}, {0, 1, 0, 1, 0, 1}, {1000000000, 0, 1000000000, 0}};
        int[] expected = {5, 2, 1, 1, 2, 6, 4};
        int ok = 0;
        for (int k = 0; k < inputs.length; k++) {
            int[] arr = inputs[k];
            int a = bruteForce(arr), b = upDown(arr), c = maxTurbulenceSize(arr);
            if (a == expected[k] && b == expected[k] && c == expected[k]) ok++;
            else System.out.println("sai ở ca " + (k + 1) + ": " + a + " " + b + " " + c);
        }
        // Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
        boolean agree = true;
        for (int t = 0; t < 500; t++) {
            int n = 1 + rand() % 12;
            int[] arr = new int[n];
            for (int i = 0; i < n; i++) arr[i] = rand() % 4;
            int r = bruteForce(arr);
            if (upDown(arr) != r || maxTurbulenceSize(arr) != r) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (inputs.length + 1) + " ca đúng");
    }
}
