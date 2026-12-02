fn scan_spans(prices: &[i32]) -> Vec<i32> {
    prices
        .iter()
        .enumerate()
        .map(|(day, &price)| {
            let mut start = day;
            while start > 0 && prices[start - 1] <= price {
                start -= 1;
            }
            (day - start + 1) as i32
        })
        .collect()
}

#[derive(Default)]
struct StockSpanner {
    stack: Vec<(i32, i32)>,
}

impl StockSpanner {
    fn next(&mut self, price: i32) -> i32 {
        let mut span = 1;
        while let Some(&(top_price, top_span)) = self.stack.last() {
            if top_price > price {
                break;
            }
            self.stack.pop();
            span += top_span;
        }
        self.stack.push((price, span));
        span
    }
}

fn main() {
    let cases = [
        (vec![43], vec![1]),
        (vec![15, 12, 9, 5], vec![1, 1, 1, 1]),
        (vec![5, 9, 12, 15], vec![1, 2, 3, 4]),
        (vec![25, 25, 25], vec![1, 2, 3]),
        (vec![40, 32, 30, 34, 33, 38], vec![1, 1, 1, 3, 1, 5]),
        (vec![100000, 1, 100000], vec![1, 1, 3]),
        ((1..=10000).rev().collect(), vec![1; 10000]),
    ];
    for (prices, expected) in &cases {
        let mut s = StockSpanner::default();
        assert_eq!(scan_spans(prices), *expected);
        let spans: Vec<_> = prices.iter().map(|&price| s.next(price)).collect();
        assert_eq!(spans, *expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
