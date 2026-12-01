fn scan(matrix: &[Vec<i32>], top: usize, left: usize, bottom: usize, right: usize) -> i32 {
    matrix[top..=bottom]
        .iter()
        .map(|row| row[left..=right].iter().sum::<i32>())
        .sum()
}

struct NumMatrix {
    prefix: Vec<Vec<i32>>,
}

impl NumMatrix {
    fn new(matrix: &[Vec<i32>]) -> Self {
        let (rows, cols) = (matrix.len(), matrix[0].len());
        let mut prefix = vec![vec![0; cols + 1]; rows + 1];
        for r in 1..=rows {
            let mut row_sum = 0;
            for c in 1..=cols {
                row_sum += matrix[r - 1][c - 1];
                prefix[r][c] = prefix[r - 1][c] + row_sum;
            }
        }
        Self { prefix }
    }

    fn sum_region(&self, top: usize, left: usize, bottom: usize, right: usize) -> i32 {
        let p = &self.prefix;
        p[bottom + 1][right + 1] - p[top][right + 1] - p[bottom + 1][left] + p[top][left]
    }
}

fn main() {
    let matrix = [vec![2, -1, 4], vec![3, 5, -2], vec![-4, 6, 1]];
    let tests = [
        (1, 1, 2, 2, 10),
        (0, 0, 2, 2, 14),
        (0, 0, 0, 2, 5),
        (0, 2, 2, 2, 3),
        (2, 0, 2, 0, -4),
        (1, 0, 1, 1, 8),
    ];
    let table = NumMatrix::new(&matrix);
    for (top, left, bottom, right, expected) in tests {
        assert_eq!(scan(&matrix, top, left, bottom, right), expected);
        assert_eq!(table.sum_region(top, left, bottom, right), expected);
    }
    println!("{0}/{0} ca đúng", tests.len());
}
