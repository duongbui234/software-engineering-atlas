import { deepStrictEqual } from "node:assert";

function collideByRescan(asteroids: number[]): number[] {
  const alive = [...asteroids];
  for (;;) {
    let i = 0;
    while (i + 1 < alive.length && !(alive[i] > 0 && alive[i + 1] < 0)) i++;
    if (i + 1 >= alive.length) return alive;
    const left = alive[i];
    const right = -alive[i + 1];
    if (left === right) alive.splice(i, 2);
    else alive.splice(left < right ? i : i + 1, 1);
  }
}

function asteroidCollision(asteroids: number[]): number[] {
  const alive: number[] = [];
  for (const asteroid of asteroids) {
    while (asteroid < 0 && alive.length && alive.at(-1)! > 0 && alive.at(-1)! < -asteroid) {
      alive.pop();
    }
    const top = alive.at(-1) ?? 0;
    if (asteroid > 0 || top <= 0) alive.push(asteroid);
    else if (top === -asteroid) alive.pop();
  }
  return alive;
}

const cases : [number[], number[]][] = [
  [[4, 7, -7, -2], [4]],
  [[-8, 2, 3, -5], [-8, -5]],
  [[6, -4, 3], [6, 3]],
  [[-6, 5], [-6, 5]],
  [[90, 3, 5, -9], [90]],
  [[2, 4, -9], [-9]],
  [[12, -12], []],
  [[-4, -2], [-4, -2]],
  [[1, 2, 3], [1, 2, 3]],
];
for (const [input, expected] of cases) {
  deepStrictEqual(asteroidCollision(input), expected);
  deepStrictEqual(collideByRescan(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
