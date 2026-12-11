---
title: "Tuyến NeetCode: Kỹ thuật tổng hợp"
description: "Chín ga về quay lui, tham lam, khoảng, số học, hình học và thao tác bit."
series: neetcode-misc
code: MISC
region: Vùng Thuật toán
draft: false
stations:
  - name: "Quay lui: tập con và tổ hợp"
    concepts: ["Backtracking", "Choice Tree", "Start Index", "Duplicate Skipping", "Bit Contribution"]
  - name: "Quay lui: hoán vị và tìm kiếm"
    concepts: ["Used Marker", "Visit-and-Restore", "Conflict Sets", "Symmetry Pruning"]
  - name: "Tham lam trên mảng"
    concepts: ["Greedy Choice", "Kadane's Algorithm", "Farthest Reach", "Jump Layers", "Restart Argument", "Circular Subarray"]
  - name: "Tham lam theo nhóm"
    concepts: ["Smallest-First Grouping", "Last Occurrence Boundary", "Safe Candidate Filter", "Open Count Range", "Exchange Argument", "Two-Pass Neighbor Constraints", "Next Opponent Ban"]
  - name: "Khoảng"
    concepts: ["Interval Overlap", "Interval Merging", "Earliest End First", "Sweep Line", "Difference Array"]
  - name: "Ma trận"
    concepts: ["In-Place Transpose", "Boundary Shrinking", "Marker Row And Column", "Axis-Aligned Square Counting"]
  - name: "Số học"
    concepts: ["Digit Decomposition", "Carry Propagation", "Digit-Square Cycle", "Binary Exponentiation", "Overflow Guard", "Bijective Numeration", "String Commutation", "Subtractive Notation"]
  - name: "Thao tác bit"
    concepts: ["XOR Cancellation", "Clear Lowest Set Bit", "Bit Count Recurrence", "Fixed-Width Bits", "Bitwise Carry", "Common Bit Prefix", "Bit Deposit"]
  - name: "Quay lui chia nhóm"
    concepts: ["Bucket Filling", "Empty Bucket Pruning", "Largest-First Ordering", "Subset Bitmask DP"]
---

## Nếu bạn mới bắt đầu

Các ga trong tuyến này khá độc lập với nhau; quay lui dùng đệ quy, khoảng dùng sắp xếp.

## Một ga, nhiều bài

Mỗi **ga** là một *pattern*, tức một kỹ thuật giải lặp lại ở nhiều bài. Post của ga dạy kỹ thuật đó qua một bài neo, rồi chỉ ra từng bài còn lại dùng nó khác đi ở đâu. Mỗi bài đã viết có **trang riêng** trong [[problems/index|kho bài NeetCode 250]], giải kỹ bằng bảy ngôn ngữ (TypeScript, Python, Go, Java, JavaScript, PHP, Rust), có độ phức tạp, phép đo và bẫy hay gặp.

## Vì sao xếp theo thứ tự này

- **Ga 1–2** là quay lui: thử, đi sâu, rồi gỡ lựa chọn.
- **Ga 3–5** là tham lam và khoảng: chứng minh vì sao chọn cục bộ vẫn ra tối ưu, sắp xếp theo điểm đầu hoặc điểm cuối.
- **Ga 6–8** là các mẹo nhỏ: duyệt ma trận, số học không tràn số, và thao tác trên từng bit.
- **Ga 9** đổ từng vật vào một trong k giỏ cùng mục tiêu; xếp vật lớn trước, cắt nhánh giỏ rỗng và bỏ giỏ cùng tải giảm số nút rất mạnh, còn DP trên tập con bằng bitmask giải đều đặn trong O(n · 2ⁿ).

## Phiên bản và nguồn

Lời giải chạy thật trên **Node.js 24** (chạy thẳng file `.ts`), **Python 3.12**, **Go 1.25**, **Java 21** (`java File.java`, không cần `javac`), **PHP 8.2** và **Rust 1.99** (`rustc -O`, chỉ thư viện chuẩn). Vài bài LeetCode không mở Rust (bài dựa vào danh tính nút, như Clone Graph) nên trang bài đó có sáu ngôn ngữ. Số đo thời gian đổi theo máy và theo lần chạy; tỉ lệ giữa các cách thì ổn định.

Đề bài thuộc về LeetCode; mỗi trang bài chỉ tóm tắt đề bằng lời của mình và dẫn link. Danh sách và nhóm bài lấy từ dữ liệu công khai của [NeetCode 250](https://neetcode.io/practice/practice/neetcode250); cách gom bài thành ga là của mình. Lời giải, phép đo và sơ đồ là của mình.
