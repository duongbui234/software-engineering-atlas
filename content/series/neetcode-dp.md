---
title: "Tuyến NeetCode: Quy hoạch động"
description: "Tám ga về truy hồi một chiều, ba lô, lưới, máy trạng thái, DP khoảng và DP trò chơi."
series: neetcode-dp
code: DP
region: Vùng Thuật toán
draft: false
stations:
  - name: "Truy hồi một chiều"
    concepts: ["DP State", "Recurrence Relation", "Memoization", "Rolling State"]
  - name: "Palindrome mở từ tâm"
    concepts: ["Palindrome Center", "Palindrome Radius"]
  - name: "Ba lô và đổi tiền"
    concepts: ["Knapsack State", "Knapsack Update Order", "0/1 Knapsack", "Unbounded Knapsack", "Coin Combinations", "Signed Subset-Sum Reduction", "Four-Square Theorem"]
  - name: "Cắt chuỗi và dãy con tăng"
    concepts: ["Prefix Reachability", "Increasing Subsequence", "LIS Minimum Tail", "Lower Bound"]
  - name: "Lưới và hai chuỗi"
    concepts: ["Grid Path DP", "Two-Sequence DP", "LCS Table", "Edit Operations"]
  - name: "DP có trạng thái"
    concepts: ["State Machine DP", "Memoized DFS"]
  - name: "DP khoảng và khớp mẫu"
    concepts: ["Interval DP", "Last Split Choice", "Pattern Matching DP"]
  - name: "DP trò chơi"
    concepts: ["Score Difference", "Minimax", "Parity Strategy", "Suffix Sum"]
---

## Nếu bạn mới bắt đầu

Tuyến này cần đệ quy và hash map. Duyệt cây ở [[series/neetcode-link|tuyến Cấu trúc liên kết]] giúp nhìn ra cây đệ quy của mỗi bài.

## Một ga, nhiều bài

Mỗi **ga** là một *pattern*, tức một kỹ thuật giải lặp lại ở nhiều bài. Post của ga dạy kỹ thuật đó qua một bài neo, rồi chỉ ra từng bài còn lại dùng nó khác đi ở đâu. Mỗi bài đã viết có **trang riêng** trong [[problems/index|kho bài NeetCode 250]], giải kỹ bằng bảy ngôn ngữ (TypeScript, Python, Go, Java, JavaScript, PHP, Rust), có độ phức tạp, phép đo và bẫy hay gặp.

## Vì sao xếp theo thứ tự này

- **Ga 1–2** dựng thói quen: viết công thức truy hồi, rồi lưu kết quả con thay vì tính lại.
- **Ga 3–4** là các bài chọn hoặc không chọn: ba lô, đổi tiền, cắt chuỗi, dãy con tăng.
- **Ga 5–7** lên hai chiều: bảng theo lưới hoặc theo hai chuỗi, trạng thái mua bán, và DP trên đoạn con.
- **Ga 8** là DP trò chơi: hai người cùng chơi tối ưu, và mỗi trạng thái chỉ cần lưu hiệu điểm của người đang đi so với đối thủ, từ lấy đá ở hai đầu dãy tới trạng thái (i, M).

## Phiên bản và nguồn

Lời giải chạy thật trên **Node.js 24** (chạy thẳng file `.ts`), **Python 3.12**, **Go 1.25**, **Java 21** (`java File.java`, không cần `javac`), **PHP 8.2** và **Rust 1.99** (`rustc -O`, chỉ thư viện chuẩn). Vài bài LeetCode không mở Rust (bài dựa vào danh tính nút, như Clone Graph) nên trang bài đó có sáu ngôn ngữ. Số đo thời gian đổi theo máy và theo lần chạy; tỉ lệ giữa các cách thì ổn định.

Đề bài thuộc về LeetCode; mỗi trang bài chỉ tóm tắt đề bằng lời của mình và dẫn link. Danh sách và nhóm bài lấy từ dữ liệu công khai của [NeetCode 250](https://neetcode.io/practice/practice/neetcode250); cách gom bài thành ga là của mình. Lời giải, phép đo và sơ đồ là của mình.
