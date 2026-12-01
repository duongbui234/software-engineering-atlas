fn merge_by_sorting(a: &mut [i32], m: usize, b: &[i32], n: usize) {
    a[m..m + n].copy_from_slice(&b[..n]);
    a.sort_unstable();
}

fn merge_with_buffer(a: &mut [i32], m: usize, b: &[i32], n: usize) {
    let left = a[..m].to_vec();
    let (mut i, mut j) = (0, 0);
    for slot in &mut a[..m + n] {
        if i < m && (j == n || left[i] <= b[j]) {
            *slot = left[i];
            i += 1;
        } else {
            *slot = b[j];
            j += 1;
        }
    }
}

fn merge(a: &mut [i32], m: usize, b: &[i32], n: usize) {
    let (mut i, mut j, mut write) = (m, n, m + n);
    while j > 0 {
        write -= 1;
        if i > 0 && a[i - 1] > b[j - 1] {
            i -= 1;
            a[write] = a[i];
        } else {
            j -= 1;
            a[write] = b[j];
        }
    }
}

fn main() {
    let cases: &[(&[i32], usize, &[i32], &[i32])] = &[
        (&[3, 8, 0, 0], 2, &[1, 10], &[1, 3, 8, 10]),
        (&[0, 0], 0, &[-2, 0], &[-2, 0]),
        (&[-2, 8], 2, &[], &[-2, 8]),
        (&[-6, 0, 0, 0], 2, &[-5, 0], &[-6, -5, 0, 0]),
        (&[9, 12, 0, 0], 2, &[-2, 3], &[-2, 3, 9, 12]),
        (&[1, 2, 0, 0], 2, &[3, 4], &[1, 2, 3, 4]),
        (
            &[-1000000000, 0, 0],
            1,
            &[2, 1000000000],
            &[-1000000000, 2, 1000000000],
        ),
    ];

    let methods: [fn(&mut [i32], usize, &[i32], usize); 3] =
        [merge_by_sorting, merge_with_buffer, merge];
    for solve in methods {
        for &(input, m, b, expected) in cases {
            let mut a = input.to_vec();
            solve(&mut a, m, b, b.len());
            assert_eq!(a, expected);
        }
    }
    let checks = methods.len() * cases.len();
    println!("{checks}/{checks} ca đúng");
}
