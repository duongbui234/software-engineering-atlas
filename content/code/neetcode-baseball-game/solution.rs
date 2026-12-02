fn cal_points(operations: &[&str]) -> i32 {
    let mut scores = Vec::with_capacity(operations.len());
    for &op in operations {
        let n = scores.len();
        match op {
            "C" => {
                scores.pop();
            }
            "D" => scores.push(2 * scores[n - 1]),
            "+" => scores.push(scores[n - 2] + scores[n - 1]),
            _ => scores.push(op.parse().expect("valid score")),
        }
    }
    scores.iter().sum()
}

fn main() {
    let cases: &[(&[&str], i32)] = &[
        (&["-4", "6", "+", "D", "C", "+"], 12),
        (&["7", "C"], 0),
        (&["-3", "D", "+"], -18),
        (&["1", "2", "+", "+"], 11),
        (&["3", "C", "-8", "D"], -24),
        (&["0", "D", "C", "0", "+"], 0),
        (
            &[
                "30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D",
            ],
            983010000,
        ),
    ];
    for &(input, expected) in cases {
        assert_eq!(cal_points(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
