---
title: "Reversal Rotation"
description: "Xoay mảng sang phải k bước bằng ba lần đảo ngược tại chỗ: đảo cả mảng, đảo k phần tử đầu, đảo phần còn lại."
tags: [algorithms, arrays]
type: note
region: Vùng Thuật toán
---

Xoay `[1,2,3,4,5,6,7]` sang phải 3 bước được `[5,6,7,1,2,3,4]`: khúc cuối B = `[5,6,7]` lên đầu, khúc đầu A = `[1,2,3,4]` xuống sau. **Xoay bằng đảo ngược** dựa trên một đẳng thức: đảo cả dãy AB cho `rev(B) rev(A)`, rồi đảo riêng từng khúc thì mỗi khúc về lại đúng chiều, được BA. Ba lần đảo, mỗi phần tử bị đổi chỗ khoảng hai lần, nên O(n) thời gian và O(1) bộ nhớ phụ, không như cách chép sang mảng mới (O(n) bộ nhớ) hay xoay từng bước một (O(n·k)).

Hai bẫy: phải lấy `k %= n` trước, vì xoay n bước là không đổi gì và `k > n` làm chỉ số vượt mảng; và chiều xoay quyết định khúc nào đảo trước. Xoay sang trái k bước thì đảo hai khúc `[0, k)` và `[k, n)` trước, đảo cả mảng sau. Cùng ý này xuất hiện khi đảo thứ tự các từ trong một câu: đảo cả câu, rồi đảo lại từng từ.

Đọc thêm trong bài [[posts/2026-12-09-neetcode-in-place-sorting|Sắp xếp và đổi chỗ tại chỗ]] và [[problems/rotate-array|Rotate Array]].
