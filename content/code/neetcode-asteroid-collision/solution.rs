fn collide_by_rescan(asteroids: &[i32]) -> Vec<i32> {
    let mut alive = asteroids.to_vec();
    while let Some(i) = alive.windows(2).position(|p| p[0] > 0 && p[1] < 0) {
        let left = alive[i];
        let right = -alive[i + 1];
        if left == right {
            alive.drain(i..i + 2);
        } else {
            alive.remove(if left < right { i } else { i + 1 });
        }
    }
    alive
}

fn asteroid_collision(asteroids: &[i32]) -> Vec<i32> {
    let mut alive = Vec::with_capacity(asteroids.len());
    for &asteroid in asteroids {
        while asteroid < 0 && matches!(alive.last(), Some(&top) if 0 < top && top < -asteroid) {
            alive.pop();
        }
        let top = alive.last().copied().unwrap_or(0);
        if asteroid > 0 || top <= 0 {
            alive.push(asteroid);
        } else if top == -asteroid {
            alive.pop();
        }
    }
    alive
}

fn main() {
    let cases: &[(&[i32], &[i32])] = &[
        (&[4, 7, -7, -2], &[4]),
        (&[-8, 2, 3, -5], &[-8, -5]),
        (&[6, -4, 3], &[6, 3]),
        (&[-6, 5], &[-6, 5]),
        (&[90, 3, 5, -9], &[90]),
        (&[2, 4, -9], &[-9]),
        (&[12, -12], &[]),
        (&[-4, -2], &[-4, -2]),
        (&[1, 2, 3], &[1, 2, 3]),
    ];
    for &(input, expected) in cases {
        assert_eq!(asteroid_collision(input), expected);
        assert_eq!(collide_by_rescan(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
