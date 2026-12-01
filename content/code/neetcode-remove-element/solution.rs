fn remove_by_shift(nums: &mut [i32], val: i32) -> usize {
    let mut read = 0;
    let mut end = nums.len();
    while read < end {
        if nums[read] != val {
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

fn remove_element(nums: &mut [i32], val: i32) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        let value = nums[read];
        if value != val {
            nums[write] = value;
            write += 1;
        }
    }
    write
}

fn remove_by_tail(nums: &mut [i32], val: i32) -> usize {
    let mut read = 0;
    let mut end = nums.len();
    while read < end {
        if nums[read] == val {
            end -= 1;
            nums[read] = nums[end];
        } else {
            read += 1;
        }
    }
    end
}

fn main() {
    let cases: &[(&[i32], i32, &[i32])] = &[
        (&[], 3, &[]),
        (&[4, 2, 4, 6, 4], 4, &[2, 6]),
        (&[5, 5, 5], 5, &[]),
        (&[3, 1, 3], 100, &[3, 1, 3]),
        (&[7, 4, 4], 4, &[7]),
        (&[4, 9, 9], 4, &[9, 9]),
        (&[2, 4, 4, 1], 4, &[2, 1]),
    ];

    let methods: [fn(&mut [i32], i32) -> usize; 3] =
        [remove_by_shift, remove_element, remove_by_tail];
    for (method, solve) in methods.iter().enumerate() {
        for &(input, val, expected) in cases {
            let mut nums = input.to_vec();
            let k = solve(&mut nums, val);
            let mut want = expected.to_vec();
            assert_eq!(k, want.len());
            if method == 2 {
                nums[..k].sort_unstable();
                want.sort_unstable();
            }
            assert_eq!(nums[..k], want);
        }
    }
    let checks = methods.len() * cases.len();
    println!("{checks}/{checks} ca đúng");
}
