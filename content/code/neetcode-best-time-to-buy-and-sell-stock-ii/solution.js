// LeetCode 122: Best Time to Buy and Sell Stock II. Chạy: node solution.js
// BEGIN SOLUTION
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
function maxProfitBrute(prices) {
  const go = (day, holding) => {
    if (day === prices.length) return 0
    const skip = go(day + 1, holding)
    const act = holding ? prices[day] + go(day + 1, false) : -prices[day] + go(day + 1, true)
    return Math.max(skip, act)
  }
  return go(0, false)
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
function maxProfitStates(prices) {
  let hold = -prices[0] // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
  let cash = 0 // lời tốt nhất nếu cuối ngày tay không
  for (const price of prices) {
    const prevHold = hold
    hold = Math.max(hold, cash - price)
    cash = Math.max(cash, prevHold + price)
  }
  return cash
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
function maxProfitGreedy(prices) {
  let profit = 0
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1]
  }
  return profit
}
// END SOLUTION

// ---- kiểm tra
const runs = [maxProfitBrute, maxProfitStates, maxProfitGreedy]
const cases = [
  [[3, 8, 2, 6, 7, 1], 10],
  [[9, 7, 4, 1], 0],
  [[1, 2, 3, 4, 5, 6], 5],
  [[5], 0],
  [[0, 0, 0], 0],
  [[2, 1, 2, 0, 1], 2],
]
let ok = 0
for (const [prices, expected] of cases) {
  if (runs.every((run) => run(prices) === expected)) ok++
  else console.log("sai:", prices)
}

// Đối chiếu ba cách trên 300 mảng ngẫu nhiên (Park–Miller).
let seed = 2026
const rand = (k) => (seed = (seed * 48271) % 2147483647) % k
let agree = true
for (let t = 0; t < 300; t++) {
  const prices = Array.from({ length: 1 + rand(12) }, () => rand(21))
  const want = maxProfitBrute(prices)
  if (maxProfitStates(prices) !== want || maxProfitGreedy(prices) !== want) agree = false
}
if (agree) ok++
else console.log("sai: ngẫu nhiên")

// 30 000 ngày xen kẽ 0 và 10 000: lời lớn nhất 15 000 · 10 000.
const zigzag = Array.from({ length: 30000 }, (_, i) => (i % 2 === 0 ? 0 : 10000))
if (maxProfitStates(zigzag) === 150000000 && maxProfitGreedy(zigzag) === 150000000) ok++
else console.log("sai: 30 000 ngày")
console.log(`${ok}/${cases.length + 2} ca đúng`)
