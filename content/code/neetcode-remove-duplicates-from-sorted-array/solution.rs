fn deduplicate_by_shift(nums: &mut [i32]) -> usize {
    let mut read = 1;
    let mut end = nums.len();
    while read < end {
        if nums[read] != nums[read - 1] {
            read += 1;
            continue;
        }
        for i in read + 1..end {
            nums[i - 1] = nums[i];
        }
        end -= 1;
    }
    end
}

fn remove_duplicates(nums: &mut [i32]) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        let value = nums[read];
        if write == 0 || value != nums[write - 1] {
            nums[write] = value;
            write += 1;
        }
    }
    write
}

fn main() {
    let cases: &[(&[i32], &[i32])] = &[
        (&[7], &[7]),
        (&[-8, -8, -5, -5, 6], &[-8, -5, 6]),
        (&[7, 7, 7, 7], &[7]),
        (&[-2, -1, 0, 1], &[-2, -1, 0, 1]),
        (&[-100, -100, 0, 100, 100], &[-100, 0, 100]),
        (&[1, 1, 1, 2, 2, 3], &[1, 2, 3]),
    ];

    let methods: [fn(&mut [i32]) -> usize; 2] = [deduplicate_by_shift, remove_duplicates];
    for solve in methods {
        for &(input, expected) in cases {
            let mut nums = input.to_vec();
            let k = solve(&mut nums);
            assert_eq!(k, expected.len());
            assert_eq!(&nums[..k], expected);
        }
    }
    let checks = methods.len() * cases.len();
    println!("{checks}/{checks} ca đúng");
}
