// LeetCode 52: N-Queens II. Chạy: java solution.java
public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
    // sinh hết rồi mới kiểm tra đường chéo ở lá.
    static int totalNQueensBrute(int n) {
        return walk(n, new int[n], 0, new boolean[n]);
    }
    static int walk(int n, int[] cols, int r, boolean[] used) {
        if (r == n) return diagonalsOk(cols) ? 1 : 0;
        int count = 0;
        for (int c = 0; c < n; c++) {
            if (used[c]) continue;
            used[c] = true;
            cols[r] = c; // ghi đè theo hàng, không cần xóa khi quay lui
            count += walk(n, cols, r + 1, used);
            used[c] = false;
        }
        return count;
    }
    static boolean diagonalsOk(int[] cols) {
        for (int a = 0; a < cols.length; a++)
            for (int b = a + 1; b < cols.length; b++)
                if (Math.abs(cols[a] - cols[b]) == b - a) return false;
        return true;
    }

    // Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
    static int totalNQueensSets(int n) {
        return place(n, 0, new boolean[n], new boolean[2 * n - 1], new boolean[2 * n - 1]);
    }
    static int place(int n, int r, boolean[] col, boolean[] diag, boolean[] anti) {
        if (r == n) return 1; // đặt đủ n hàng: một cách
        int total = 0;
        for (int c = 0; c < n; c++) {
            int d = r - c + n - 1; // dời r - c về 0..2n-2
            if (col[c] || diag[d] || anti[r + c]) continue;
            col[c] = diag[d] = anti[r + c] = true;
            total += place(n, r + 1, col, diag, anti);
            col[c] = diag[d] = anti[r + c] = false;
        }
        return total;
    }

    // Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
    static int totalNQueens(int n) {
        return bits((1 << n) - 1, 0, 0, 0);
    }
    static int bits(int full, int cols, int left, int right) {
        if (cols == full) return 1;
        int total = 0;
        int free = full & ~(cols | left | right);
        while (free != 0) {
            int bit = free & -free; // cột trống thấp nhất
            free ^= bit;
            total += bits(full, cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1);
        }
        return total;
    }

    // Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
    // n lẻ thì cộng riêng cột giữa.
    static int totalNQueensMirror(int n) {
        int full = (1 << n) - 1;
        int half = n / 2;
        int total = 0;
        for (int c = 0; c < half; c++) {
            int bit = 1 << c;
            total += bits(full, bit, (bit << 1) & full, bit >> 1);
        }
        total *= 2;
        if (n % 2 == 1) {
            int bit = 1 << half;
            total += bits(full, bit, (bit << 1) & full, bit >> 1);
        }
        return total;
    }
    // END SOLUTION

    public static void main(String[] args) {
        int[] expected = {1, 0, 0, 2, 10, 4, 40, 92, 352}; // n = 1..9, OEIS A000170
        int ok = 0;
        for (int n = 1; n <= 9; n++) {
            int want = expected[n - 1];
            boolean good = totalNQueens(n) == want && totalNQueensSets(n) == want && totalNQueensMirror(n) == want
                    && (n > 8 || totalNQueensBrute(n) == want);
            if (good) ok++;
            else System.out.println("sai ở n=" + n);
        }
        // Ca 10: ngoài giới hạn đề, n = 10 và 11 vẫn khớp OEIS ở cả ba cách nhanh.
        int[][] more = {{10, 724}, {11, 2680}};
        boolean agree = true;
        for (int[] m : more) {
            if (totalNQueens(m[0]) != m[1] || totalNQueensSets(m[0]) != m[1] || totalNQueensMirror(m[0]) != m[1]) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/10 ca đúng");
    }
}
