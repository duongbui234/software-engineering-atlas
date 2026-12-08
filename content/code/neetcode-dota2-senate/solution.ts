// LeetCode 649: Dota2 Senate. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
function predictPartyVictoryBrute(senate: string): string {
    const n = senate.length
    const alive = new Array<boolean>(n).fill(true)
    let radiant = 0
    for (const ch of senate) if (ch === 'R') radiant++
    let dire = n - radiant
    for (let i = 0; ; i = (i + 1) % n) {
        if (!alive[i]) continue
        const mine = senate[i]
        if (mine === 'R' ? dire === 0 : radiant === 0) return mine === 'R' ? 'Radiant' : 'Dire'
        let j = (i + 1) % n
        while (!alive[j] || senate[j] === mine) j = (j + 1) % n
        alive[j] = false
        if (mine === 'R') dire--
        else radiant--
    }
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
function predictPartyVictory(senate: string): string {
    const n = senate.length
    const r: number[] = []
    const d: number[] = []
    for (let i = 0; i < n; i++) (senate[i] === 'R' ? r : d).push(i)
    let hr = 0, hd = 0 // con trỏ đầu hàng: tránh Array.shift tốn O(n)
    while (hr < r.length && hd < d.length) {
        const a = r[hr++], b = d[hd++]
        if (a < b) r.push(a + n)
        else d.push(b + n)
    }
    return hr < r.length ? 'Radiant' : 'Dire'
}
// END SOLUTION

// ---- kiểm tra
const cases: [string, string][] = [
    ['R', 'Radiant'],
    ['D', 'Dire'],
    ['RD', 'Radiant'],
    ['RDD', 'Dire'],
    ['RRDDD', 'Radiant'],
    ['DDRRR', 'Dire'],
    ['DRRDRDRDDRD', 'Dire'],
    ['R'.repeat(5000) + 'D'.repeat(5000), 'Radiant'],
]
let ok = 0
for (const [s, expected] of cases) {
    const got = [predictPartyVictoryBrute(s), predictPartyVictory(s)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở ${s.slice(0, 20)}: ${got}`)
}
// Ca 9: 300 chuỗi ngẫu nhiên (bộ sinh Park-Miller cố định), hai cách khớp nhau.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 300; t++) {
    let s = ''
    const len = 1 + rand(14)
    for (let k = 0; k < len; k++) s += rand(2) === 0 ? 'R' : 'D'
    if (predictPartyVictoryBrute(s) !== predictPartyVictory(s)) { agree = false; console.log(`lệch ở ${s}`) }
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)

// Đo: chuỗi dồn khối R…RD…D là ca nặng của quét vòng: mỗi R quét qua các R còn lại mới gặp D.
for (const n of [2000, 10000]) {
    const s = 'R'.repeat(n / 2) + 'D'.repeat(n / 2)
    let t0 = performance.now()
    predictPartyVictoryBrute(s)
    const msBrute = performance.now() - t0
    t0 = performance.now()
    predictPartyVictory(s)
    console.log(`n=${n}: quét vòng ${msBrute.toFixed(1)} ms; hai hàng đợi ${(performance.now() - t0).toFixed(2)} ms`)
}
