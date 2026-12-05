---
title: "Tuyến NeetCode: Đồ thị"
description: "Graphs và Advanced Graphs của NeetCode 150 gom thành 6 ga: duyệt lưới, duyệt đồ thị và BFS, sắp xếp topo, Union-Find, đường đi ngắn nhất, cây khung."
series: neetcode-grph
code: GRPH
region: Vùng Thuật toán
draft: false
stations:
  - name: "Duyệt lưới"
    concepts: [Grid Graph, Flood Fill, Connected Component, Multi-source BFS, Mark on Enqueue]
  - name: "Duyệt đồ thị và BFS"
    concepts: [Adjacency List, Clone Map, Reverse Reachability, Implicit Graph, Bidirectional BFS]
  - name: "Sắp xếp topo"
    concepts: [Directed Acyclic Graph, Topological Sort, In-degree, Three-Color DFS, Precedence Constraint, Out-degree, Lexicographic Order, Transitive Closure, Tree Center]
  - name: "Union-Find"
    concepts: ["Disjoint Set Union", "Path Compression", "Union by Size", "Weighted Union-Find", "Smallest Prime Factor Sieve"]
  - name: "Đường đi ngắn nhất"
    concepts: ["Dijkstra", "Đường đi minimax", "Relaxation theo lớp cạnh"]
  - name: "Cây khung và hành trình"
    concepts: ["Minimum Spanning Tree", "Cut Property", "Eulerian Trail", "Hierholzer's Algorithm", "Kruskal's Algorithm"]
---

## Nếu bạn mới bắt đầu

Tuyến này cần hàng đợi, ngăn xếp, đệ quy và heap từ các tuyến trước.

## Một ga, nhiều bài

Mỗi **ga** là một *pattern*, tức một kỹ thuật giải lặp lại ở nhiều bài. Post của ga dạy kỹ thuật đó qua một bài neo, rồi chỉ ra từng bài còn lại dùng nó khác đi ở đâu. Mỗi bài đã viết có **trang riêng** trong [[problems/index|kho bài NeetCode 250]], giải kỹ bằng bảy ngôn ngữ (TypeScript, Python, Go, Java, JavaScript, PHP, Rust), có độ phức tạp, phép đo và bẫy hay gặp.

## Vì sao xếp theo thứ tự này

- **Ga 1–2** là DFS và BFS, trước trên lưới (mỗi ô là một đỉnh), rồi trên đồ thị tổng quát.
- **Ga 3–4** là hai công cụ cấu trúc: thứ tự topo cho đồ thị có hướng, Union-Find cho các thành phần liên thông.
- **Ga 5–6** thêm trọng số: Dijkstra, Bellman-Ford có giới hạn bước, cây khung nhỏ nhất và hành trình Euler.

## Phiên bản và nguồn

Lời giải chạy thật trên **Node.js 24** (chạy thẳng file `.ts`), **Python 3.12**, **Go 1.25**, **Java 21** (`java File.java`, không cần `javac`), **PHP 8.2** và **Rust 1.99** (`rustc -O`, chỉ thư viện chuẩn). Vài bài LeetCode không mở Rust (bài dựa vào danh tính nút, như Clone Graph) nên trang bài đó có sáu ngôn ngữ. Số đo thời gian đổi theo máy và theo lần chạy; tỉ lệ giữa các cách thì ổn định.

Đề bài thuộc về LeetCode; mỗi trang bài chỉ tóm tắt đề bằng lời của mình và dẫn link. Danh sách và nhóm bài lấy từ dữ liệu công khai của [NeetCode 250](https://neetcode.io/practice/practice/neetcode250); cách gom bài thành ga là của mình. Lời giải, phép đo và sơ đồ là của mình.
