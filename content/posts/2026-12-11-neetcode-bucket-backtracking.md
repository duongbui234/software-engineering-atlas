---
title: "Quay lui chia nhóm: Partition to K Equal Sum Subsets và Matchsticks to Square"
description: "Ga 9 của tuyến NeetCode Kỹ thuật tổng hợp: chia một mảng số dương thành k nhóm cùng tổng bằng cách đổ từng vật vào một trong k giỏ, và ba cách cắt nhánh đưa 447 777 nút xuống 295."
date: 2026-12-11T21:00:00+07:00
tags: [algorithms, neetcode, backtracking, bitmask]
type: learn
level: advanced
series: neetcode-misc
part: 9
draft: false
sources:
  - https://leetcode.com/problems/partition-to-k-equal-sum-subsets/
  - https://leetcode.com/problems/matchsticks-to-square/
  - https://en.wikipedia.org/wiki/3-partition_problem
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
---

> [!tldr] Đọc nhanh
> - Pattern: có n vật và k giỏ, mỗi giỏ phải đạt đúng **mục tiêu mỗi giỏ** `target = tổng / k`. [[concepts/bucket-filling|Đổ vào giỏ]]: lần lượt từng vật chọn một giỏ còn chỗ, đi sâu, rồi gỡ ra nếu ngõ cụt.
> - Hai phép loại sớm trước khi tìm: tổng không chia hết cho k, hoặc có vật lớn hơn `target`.
> - Ba cách cắt nhánh làm nên khác biệt: [[concepts/largest-first-ordering|xếp vật lớn trước]], [[concepts/empty-bucket-pruning|cắt nhánh giỏ rỗng]] (chỉ thử giỏ rỗng đầu tiên), và bỏ giỏ có cùng tải với một giỏ đã thử. Trên một input 12 số, số nút đi từ 447 777 xuống 18 713, 782, rồi 295.
> - Matchsticks to Square là đúng bài này với k = 4 và mục tiêu là chu vi chia 4.
> - Cách khác không phụ thuộc may rủi: [[concepts/subset-bitmask-dp|DP trên tập con bằng bitmask]], O(n · 2ⁿ) thời gian và O(2ⁿ) bộ nhớ, đủ nhanh vì n ≤ 16.

> [!info] Bối cảnh
> Ga 9, ga cuối của [[series/neetcode-misc|tuyến NeetCode: Kỹ thuật tổng hợp]]. Ở [[posts/2026-11-28-neetcode-subsets-combinations|ga 1]] và [[posts/2026-11-28-neetcode-permutations-search|ga 2]], mỗi nút của cây quay lui chọn *có lấy hay không* một phần tử. Ga này đổi câu hỏi thành *phần tử này vào nhóm nào*, và phần khó là cây có tới kⁿ lá. Bạn chỉ cần biết đệ quy; các thuật ngữ còn lại có trong từ điển ngay dưới.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/backtracking|Backtracking]] (quay lui): thử một lựa chọn, đi tiếp, rồi gỡ nó ra để thử lựa chọn khác.
> - **Giỏ (bucket)**: một nhóm đang được gom; **tải** của giỏ là tổng các vật đang nằm trong nó. Giỏ **đầy** khi tải bằng `target`.
> - **Nút**: một lần gọi hàm đệ quy, tức một trạng thái "đã đặt i vật đầu". Đếm nút là cách đo một phép tìm không phụ thuộc máy.
> - **Nhánh, cắt nhánh (prune)**: nhánh là một lựa chọn tại một nút cùng mọi thứ đi sau nó; cắt nhánh là bỏ hẳn nhánh đó khi chắc nó không dẫn tới đáp án mới. Xem [[concepts/search-space-pruning|Search Space Pruning]].
> - [[concepts/symmetry-pruning|Symmetry Pruning]]: hai nhánh chỉ khác nhau ở cách đặt tên thì kết quả như nhau, nên chỉ đi một nhánh.
> - [[concepts/bitmask|Bitmask]]: dùng bit thứ i của một số nguyên để ghi "vật i đã dùng chưa"; n vật có 2ⁿ mask.

## Hình dung trước: chia đồ cho một nhóm đi phượt

Một nhóm k người đi phượt muốn mỗi ba lô nặng đúng như nhau. Trên sàn có n món đồ đã cân. Trước khi xếp, trưởng nhóm cộng tổng rồi chia k: không chia hết, hoặc có một món nặng hơn phần mỗi người, thì khỏi xếp. Nếu được, họ xếp **món nặng trước**, vì cái lều khó nhét hơn đôi tất. Mỗi món được thử vào từng ba lô còn chỗ; ba lô nào tràn thì bỏ qua. Xếp tới một món không nhét vào đâu được thì lấy món vừa xếp ra, thử ba lô khác. Có hai mẹo: các ba lô còn trống trông y hệt nhau, nên chỉ thử ba lô trống đầu tiên; hai ba lô đang nặng bằng nhau cũng vậy.

| Đời thường | Khái niệm |
|---|---|
| k ba lô phải nặng bằng nhau | k giỏ, mục tiêu mỗi giỏ `target = tổng / k` |
| Tổng không chia hết, hoặc một món nặng hơn phần mỗi người | hai phép loại sớm |
| Mỗi món chọn một ba lô còn chỗ | [[concepts/bucket-filling\|đổ vào giỏ]] |
| Lấy món vừa xếp ra khi kẹt | [[concepts/backtracking\|quay lui]] |
| Xếp lều trước, tất sau | [[concepts/largest-first-ordering\|xếp vật lớn trước]] |
| Ba lô trống trông như nhau, chỉ thử cái đầu tiên | [[concepts/empty-bucket-pruning\|cắt nhánh giỏ rỗng]] |
| Hai ba lô đang nặng bằng nhau, thử một cái là đủ | bỏ giỏ cùng tải |
| Sổ ghi "nhóm đồ này đã thử, xếp không lọt" | [[concepts/subset-bitmask-dp\|DP trên tập con bằng bitmask]] |
| Bốn ba lô là bốn cạnh của một hình vuông | Matchsticks to Square, k = 4 |

```mermaid
flowchart TB
  A["place(i): đặt vật thứ i"] --> B["hết vật?"]
  B -->|"có"| C["mọi giỏ đều đầy:<br/>trả true"]
  B -->|"chưa"| D["thử giỏ b = 0, 1, …"]
  D --> E["giỏ b tràn, hoặc<br/>cùng tải giỏ trước?"]
  E -->|"có"| D
  E -->|"không"| F["bỏ vật vào giỏ b,<br/>gọi place(i + 1)"]
  F -->|"false"| G["gỡ vật ra;<br/>giỏ b rỗng thì dừng"]
  G --> D
```

Ẩn dụ dừng ở chỗ này: người thật nhìn ba lô là biết còn nhét vừa không, còn chương trình phải thử từng nhánh và đếm. Vì thế phần sau đo bằng số nút.

## Vấn đề: chia đều thì dễ kiểm, khó tìm

Partition to K Equal Sum Subsets cho một mảng tối đa 16 số nguyên dương (mỗi số tới 10⁴, mỗi giá trị xuất hiện không quá 4 lần) và một số k từ 1 tới n. Câu hỏi: có chia được mảng thành k nhóm khác rỗng, mỗi phần tử thuộc đúng một nhóm, sao cho tổng các nhóm bằng nhau không? Matchsticks to Square cho tối đa 15 que diêm, mỗi que dài tới 10⁸, và hỏi có ghép đủ mọi que thành một hình vuông không: bốn cạnh bằng nhau, không bẻ que.

Mình từng nghĩ bài này là tham lam: lấy số lớn nhất, ghép thêm số nhỏ cho tới đủ `target`, lặp lại. Với `[5, 4, 3, 3, 2, 1]` và k = 3, cách đó ra ngay 5 + 1, 4 + 2, 3 + 3. Nhưng với `[4, 3, 3, 2, 2, 2]` và k = 2 (mục tiêu 8), nó lấy 4 rồi 3, được 7, còn thiếu 1 mà không có số 1 nào, và nó không quay lại để thử 4 + 2 + 2. Đáp án đúng là `{4, 2, 2}` và `{3, 3, 2}`. Kiểm một cách chia thì dễ, tìm ra nó thì phải thử. Bài toán chia đều tổng quát là NP-khó (bài 3-partition là trường hợp riêng), nên không có mẹo tham lam nào đúng mọi lúc; việc của mình là làm cây tìm kiếm nhỏ lại.

## Cơ chế

### Bước 0: hai phép loại sớm

Gọi S là tổng. Nếu S không chia hết cho k thì không có cách chia. Nếu chia hết, `target = S / k`, và vật nào lớn hơn `target` thì không giỏ nào chứa nổi. Hai phép này tốn O(n) và chặn ngay nhiều input trước khi đệ quy bắt đầu.

### Bài neo Partition to K Equal Sum Subsets: đổ vào giỏ

Giữ mảng `loads` gồm k tải, ban đầu bằng 0. Hàm `place(i)` đặt vật thứ i:

| Bước | Làm gì |
|---|---|
| 1 | đã đặt hết n vật: trả `true` |
| 2 | với từng giỏ b: nếu `loads[b] + x > target` thì bỏ qua |
| 3 | nếu một giỏ trước b có cùng tải thì bỏ qua |
| 4 | bỏ x vào giỏ b, gọi `place(i + 1)`; được thì trả `true` |
| 5 | gỡ x ra; nếu giỏ b rỗng lại thì dừng vòng lặp |
| 6 | thử hết giỏ mà không được: trả `false` |

Bước 1 không cần kiểm từng giỏ có đầy không. Không giỏ nào vượt `target` (bước 2 chặn), và tổng mọi tải là S = k · `target`. Nếu có giỏ thiếu thì phải có giỏ thừa, mà không giỏ nào thừa, nên mọi giỏ đều đúng `target`.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-bucket-backtracking/bucket-search.html" title="Đổ sáu vật vào ba giỏ: ngõ cụt ở chiếc 6 thứ tư và cắt nhánh giỏ rỗng" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Với 6 6 6 6 3 3 và k = 3, chiếc 6 thứ tư không vào được giỏ nào; cắt nhánh giỏ rỗng dừng phép tìm sau 4 nút thay vì 16.</span><a href="../diagrams/neetcode-bucket-backtracking/bucket-search.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Ba cách cắt nhánh, mỗi cách cắt một kiểu lãng phí

**[[concepts/largest-first-ordering|Xếp vật lớn trước]].** Vật lớn có ít chỗ đặt, nên đặt chúng ở gần gốc làm cây hẹp ngay từ tầng đầu, và ngõ cụt lộ ra sớm. Vật nhỏ linh hoạt, để cuối cùng thì chúng lấp chỗ trống còn lại. Đặt vật nhỏ trước thì ngược lại: chúng có chỗ ở mọi giỏ, cây phình ra ở những tầng đầu, và lỗi chỉ lộ ra khi tới vật lớn ở tầng sâu.

**[[concepts/empty-bucket-pruning|Cắt nhánh giỏ rỗng]].** Mọi giỏ rỗng giống hệt nhau. Đặt x vào giỏ rỗng 1 hay giỏ rỗng 2 cho ra hai cây con chỉ khác tên giỏ, tức là [[concepts/symmetry-pruning|đối xứng]]. Vì vậy khi x vừa thất bại trong một giỏ rỗng, mọi giỏ rỗng khác cũng thất bại, và vòng lặp dừng. Một hệ quả: giỏ có đồ luôn nằm liền nhau ở đầu mảng, nên mọi giỏ sau giỏ rỗng đầu tiên cũng rỗng, và `break` không bỏ sót giỏ có đồ nào.

**Bỏ giỏ cùng tải.** Cùng lập luận, rộng hơn: hai giỏ đang cùng tải 7 thì bỏ x vào giỏ nào cũng ra hai trạng thái chỉ khác thứ tự giỏ. Mình chỉ thử giỏ đầu tiên mang tải đó. Giỏ rỗng là trường hợp tải 0.

File code chạy cùng một phép tìm trên một input cố định, `[9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9]` với k = 4 (mục tiêu 13, và không chia được), bật dần từng cách cắt nhánh và đếm số nút:

| Cách tìm | Số nút |
|---|---|
| không sắp xếp, không cắt nhánh | 447 777 |
| xếp vật lớn trước | 18 713 |
| \+ cắt nhánh giỏ rỗng | 782 |
| \+ bỏ giỏ cùng tải | 295 |

Input không chia được là trường hợp tệ nhất cho quay lui, vì phải đi hết cây mới dám nói "không". Con số giống nhau ở cả bảy ngôn ngữ vì nó đếm lời gọi, không đo thời gian. Cắt nhánh không đổi độ phức tạp tệ nhất, vẫn tới O(kⁿ); nó chỉ làm những input thường gặp rẻ đi rất nhiều.

### Cách khác: đổ từng giỏ một, rồi DP trên tập con

Thay vì để mỗi vật chọn giỏ, có thể đổ **một giỏ cho tới khi đầy** rồi mới sang giỏ sau. Trạng thái lúc đó là tập vật đã dùng, viết bằng một [[concepts/bitmask|bitmask]] n bit. Tải của giỏ đang đổ dở luôn bằng tổng các vật trong mask chia lấy dư cho `target`, nên mask là đủ để biết mọi thứ. Nhớ kết quả theo mask thì ra [[concepts/subset-bitmask-dp|DP trên tập con]]:

- `dp[mask]` là tải của giỏ đang đổ dở, hoặc −1 nếu không thể đi tới mask đó.
- Từ một mask tới được, thêm vật i chưa dùng nếu `dp[mask] + nums[i] ≤ target`; giỏ đầy thì tải quay về 0.
- Đáp án là `dp[2ⁿ − 1] == 0`.

Có 2ⁿ mask, mỗi mask thử n vật: O(n · 2ⁿ) thời gian, O(2ⁿ) bộ nhớ. Với n = 16 là khoảng một triệu bước, bất kể input. Quay lui có cắt nhánh thường nhanh hơn nhiều, nhưng có thể tệ hơn trên input xấu; DP thì đều đặn. File code chạy cả hai cách và so với đáp án mẫu.

### Khuôn chung

```text
1. Loại sớm: tổng % k != 0, hoặc vật lớn nhất > target.
2. Sắp vật giảm dần.
3. place(i): thử từng giỏ b còn chỗ, chưa ai
   cùng tải trước nó; đặt, đi sâu, gỡ ra.
   Gỡ xong mà giỏ rỗng thì dừng.
4. Hết vật mà không giỏ nào tràn: mọi giỏ đều đầy.
5. n nhỏ và cần thời gian đều đặn: dùng
   DP trên tập con, O(n · 2^n).
```

### Hai bài, một khuôn

| Bài | Điểm khác |
|---|---|
| [[problems/partition-to-k-equal-sum-subsets\|Partition to K Equal Sum Subsets]] | Bài neo. k tùy ý từ 1 tới n, n ≤ 16. Đổ vào giỏ với ba cách cắt nhánh, hoặc DP trên tập con O(n · 2ⁿ). |
| [[problems/matchsticks-to-square\|Matchsticks to Square]] | Đúng khuôn với k = 4: bốn cạnh là bốn giỏ, mục tiêu là chu vi chia 4. Que dài tới 10⁸ nhưng tổng 15 que vẫn vừa số nguyên 32 bit có dấu. |

## Ví dụ chạy được

Mỗi file giải cả hai bài, rồi tự chạy 26 ca. Mười ba ca viết tay gồm tổng lẻ, một vật lớn hơn mục tiêu, đủ chia nhưng không ghép được, k = 1, mười sáu số 1 chia thành 16 nhóm, bốn que 10⁸ và input cố định ở trên. Mỗi ca chạy lời giải chính, bốn biến thể cắt nhánh và DP trên tập con, tất cả phải cùng kết quả. Mười hai ca ngẫu nhiên, mỗi ca 200 bộ (n tới 7, k tới 4, giá trị 1 tới 6), so mọi cách với đáp án mẫu thử hết kⁿ cách gán. Ca cuối kiểm bảng đếm nút. Bộ sinh số ngẫu nhiên là minstd (`seed · 48271 mod 2³¹ − 1`), nên bảy ngôn ngữ chạy đúng cùng các bộ thử.

Tải [TypeScript](../code/neetcode-bucket-backtracking/station.ts), [Python](../code/neetcode-bucket-backtracking/station.py), [Go](../code/neetcode-bucket-backtracking/station.go), [Java](../code/neetcode-bucket-backtracking/station.java), [JavaScript](../code/neetcode-bucket-backtracking/station.js), [PHP](../code/neetcode-bucket-backtracking/station.php) hoặc [Rust](../code/neetcode-bucket-backtracking/station.rs). Các tab chỉ hiện bài neo và Matchsticks to Square; phần đếm nút, DP và đáp án mẫu nằm trong file.

```ts
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
function canPartitionKSubsets(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false; // tổng không chia hết cho k: loại ngay
  const target = total / k;
  const items = [...nums].sort((a, b) => b - a); // xếp vật lớn trước
  if (items[0] > target) return false; // một vật đã lớn hơn mục tiêu mỗi giỏ

  const loads = new Array<number>(k).fill(0);
  const place = (i: number): boolean => {
    // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
    if (i === items.length) return true;
    const x = items[i];
    for (let b = 0; b < k; b++) {
      if (loads[b] + x > target) continue; // giỏ này sẽ tràn
      if (loads.indexOf(loads[b]) < b) continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
      loads[b] += x;
      if (place(i + 1)) return true;
      loads[b] -= x;
      if (loads[b] === 0) break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
    }
    return false;
  };
  return place(0);
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
function makesquare(matchsticks: number[]): boolean {
  return canPartitionKSubsets(matchsticks, 4);
}
```

```py
# 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
def can_partition_k_subsets(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k != 0:
        return False  # tổng không chia hết cho k: loại ngay
    target = total // k
    items = sorted(nums, reverse=True)  # xếp vật lớn trước
    if items[0] > target:
        return False  # một vật đã lớn hơn mục tiêu mỗi giỏ

    loads = [0] * k

    def place(i: int) -> bool:
        # Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
        if i == len(items):
            return True
        x = items[i]
        for b in range(k):
            if loads[b] + x > target:
                continue  # giỏ này sẽ tràn
            if loads.index(loads[b]) < b:
                continue  # một giỏ trước có cùng tải: nhánh này đã thử rồi
            loads[b] += x
            if place(i + 1):
                return True
            loads[b] -= x
            if loads[b] == 0:
                break  # giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
        return False

    return place(0)


# 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
def makesquare(matchsticks: list[int]) -> bool:
    return can_partition_k_subsets(matchsticks, 4)
```

```go
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
func canPartitionKSubsets(nums []int, k int) bool {
	total := 0
	for _, x := range nums {
		total += x
	}
	if total%k != 0 {
		return false // tổng không chia hết cho k: loại ngay
	}
	target := total / k
	items := slices.Clone(nums)
	sort.Sort(sort.Reverse(sort.IntSlice(items))) // xếp vật lớn trước
	if items[0] > target {
		return false // một vật đã lớn hơn mục tiêu mỗi giỏ
	}

	loads := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		// Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
		if i == len(items) {
			return true
		}
		x := items[i]
		for b := 0; b < k; b++ {
			if loads[b]+x > target {
				continue // giỏ này sẽ tràn
			}
			if slices.Index(loads, loads[b]) < b {
				continue // một giỏ trước có cùng tải: nhánh này đã thử rồi
			}
			loads[b] += x
			if place(i + 1) {
				return true
			}
			loads[b] -= x
			if loads[b] == 0 {
				break // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
			}
		}
		return false
	}
	return place(0)
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
func makesquare(matchsticks []int) bool {
	return canPartitionKSubsets(matchsticks, 4)
}
```

```java
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
static boolean canPartitionKSubsets(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false; // tổng không chia hết cho k: loại ngay
    int target = total / k;
    int[] items = nums.clone();
    Arrays.sort(items); // tăng dần; place đi từ cuối mảng để lấy vật lớn trước
    if (items[items.length - 1] > target) return false; // một vật đã lớn hơn mục tiêu mỗi giỏ
    return place(items, items.length - 1, new int[k], target);
}

static boolean place(int[] items, int i, int[] loads, int target) {
    // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
    if (i < 0) return true;
    int x = items[i];
    for (int b = 0; b < loads.length; b++) {
        if (loads[b] + x > target) continue; // giỏ này sẽ tràn
        if (firstIndex(loads, loads[b]) < b) continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
        loads[b] += x;
        if (place(items, i - 1, loads, target)) return true;
        loads[b] -= x;
        if (loads[b] == 0) break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
    }
    return false;
}

static int firstIndex(int[] a, int v) {
    for (int j = 0; j < a.length; j++) if (a[j] == v) return j;
    return -1;
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
static boolean makesquare(int[] matchsticks) {
    return canPartitionKSubsets(matchsticks, 4);
}
```

```js
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
function canPartitionKSubsets(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false; // tổng không chia hết cho k: loại ngay
  const target = total / k;
  const items = [...nums].sort((a, b) => b - a); // xếp vật lớn trước
  if (items[0] > target) return false; // một vật đã lớn hơn mục tiêu mỗi giỏ

  const loads = new Array(k).fill(0);
  const place = (i) => {
    // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
    if (i === items.length) return true;
    const x = items[i];
    for (let b = 0; b < k; b++) {
      if (loads[b] + x > target) continue; // giỏ này sẽ tràn
      if (loads.indexOf(loads[b]) < b) continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
      loads[b] += x;
      if (place(i + 1)) return true;
      loads[b] -= x;
      if (loads[b] === 0) break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
    }
    return false;
  };
  return place(0);
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
function makesquare(matchsticks) {
  return canPartitionKSubsets(matchsticks, 4);
}
```

```php
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
function canPartitionKSubsets(array $nums, int $k): bool
{
    $total = array_sum($nums);
    if ($total % $k !== 0) return false; // tổng không chia hết cho k: loại ngay
    $target = intdiv($total, $k);
    $items = $nums;
    rsort($items); // xếp vật lớn trước
    if ($items[0] > $target) return false; // một vật đã lớn hơn mục tiêu mỗi giỏ

    $loads = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$loads, $items, $k, $target): bool {
        // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
        if ($i === count($items)) return true;
        $x = $items[$i];
        for ($b = 0; $b < $k; $b++) {
            if ($loads[$b] + $x > $target) continue; // giỏ này sẽ tràn
            if (array_search($loads[$b], $loads, true) < $b) continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
            $loads[$b] += $x;
            if ($place($i + 1)) return true;
            $loads[$b] -= $x;
            if ($loads[$b] === 0) break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
        }
        return false;
    };
    return $place(0);
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
function makesquare(array $matchsticks): bool
{
    return canPartitionKSubsets($matchsticks, 4);
}
```

```rs
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
fn can_partition_k_subsets(nums: Vec<i32>, k: i32) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k != 0 {
        return false; // tổng không chia hết cho k: loại ngay
    }
    let target = total / k;
    let mut items = nums;
    items.sort_unstable_by(|a, b| b.cmp(a)); // xếp vật lớn trước
    if items[0] > target {
        return false; // một vật đã lớn hơn mục tiêu mỗi giỏ
    }
    let mut loads = vec![0; k as usize];
    place(&items, 0, &mut loads, target)
}

fn place(items: &[i32], i: usize, loads: &mut [i32], target: i32) -> bool {
    // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
    if i == items.len() {
        return true;
    }
    let x = items[i];
    for b in 0..loads.len() {
        if loads[b] + x > target {
            continue; // giỏ này sẽ tràn
        }
        if loads.iter().position(|&l| l == loads[b]).unwrap() < b {
            continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
        }
        loads[b] += x;
        if place(items, i + 1, loads, target) {
            return true;
        }
        loads[b] -= x;
        if loads[b] == 0 {
            break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
        }
    }
    false
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
fn makesquare(matchsticks: Vec<i32>) -> bool {
    can_partition_k_subsets(matchsticks, 4)
}
```

```text
$ node station.ts
nums cố định 12 số, k = 4, mục tiêu 13, không chia được:
không sắp xếp, không cắt nhánh: 447777 nút
xếp vật lớn trước: 18713 nút
+ cắt nhánh giỏ rỗng: 782 nút
+ bỏ giỏ cùng tải: 295 nút
26/26 ca đúng
```

Python, Go, Java, JavaScript, PHP và Rust in đúng sáu dòng này. Mình thử hai lỗi trong một bản sao của file TypeScript: bỏ dòng gỡ vật ra (`loads[b] -= x`), hoặc nới điều kiện tràn thành `> target + 1`. Cả hai lần đều chỉ còn 12/26 ca đúng.

## Hiểu lầm và bẫy hay gặp

- **"Tham lam là đủ: lấy số lớn nhất rồi lấp bằng số nhỏ."** Ví dụ `[4, 3, 3, 2, 2, 2]` ở trên cho thấy nó bỏ lỡ cách chia đúng. Xếp lớn trước chỉ là thứ tự thử, không phải một quyết định cuối cùng; quay lui vẫn phải gỡ ra được.
- **Quên gỡ vật ra khi quay lui.** Tải của giỏ bị cộng dồn qua các nhánh và mọi kết luận sau đó sai; bản sao lỗi của mình chỉ còn 12/26 ca đúng.
- **Hết vật thì kiểm lại từng giỏ có đầy chưa.** Không sai, nhưng thừa: không giỏ nào vượt `target` và tổng là k · `target`, nên mọi giỏ đã đầy. Ngược lại, quên kiểm tràn thì cái lập luận đó sụp.
- **Cắt nhánh giỏ rỗng bằng `continue` thay vì `break`.** Kết quả vẫn đúng, nhưng vòng lặp vẫn đi qua mọi giỏ rỗng còn lại; `break` đúng vì giỏ có đồ luôn nằm liền ở đầu mảng.
- **Đánh dấu "đã thử giá trị này" bằng một tập cho cả hàm.** Bỏ giỏ cùng tải chỉ đúng *trong một nút*: cùng tải ở hai nút khác nhau là hai trạng thái khác nhau. Mình so tải ngay trong vòng lặp của nút hiện tại.
- **Tràn số khi cộng que diêm.** 15 que × 10⁸ = 1,5 × 10⁹, vẫn dưới 2³¹ − 1 ≈ 2,147 × 10⁹, nên `int` 32 bit của Java đủ. Nhưng một biến thể cho que dài hơn hay nhiều que hơn sẽ tràn; dùng `long` khi giới hạn đổi.
- **PHP: `array_search` không truyền `true`.** Mặc định nó so lỏng (`==`). Với mảng số nguyên thì không sao, nhưng truyền `true` để so chặt là thói quen an toàn; bản PHP làm vậy.
- **JavaScript và TypeScript: `sort()` không truyền hàm so sánh.** Mặc định nó so theo chuỗi, nên `[10, 9, 2].sort()` ra `[10, 2, 9]`. Thứ tự "lớn trước" hỏng, kết quả vẫn đúng nhưng mất phần lợi của việc sắp xếp. Viết `sort((a, b) => b - a)`.

## Câu hỏi tự kiểm tra

> [!question]- `[2, 2, 2, 2, 3, 3]`, k = 3: hai phép loại sớm cho kết quả gì?
> Tổng là 14, không chia hết cho 3, nên trả `false` ngay mà không cần đệ quy.

> [!question]- Vì sao khi đã đặt hết vật, mình không cần kiểm từng giỏ có đầy không?
> Không giỏ nào vượt `target` vì bước kiểm tràn chặn trước, và tổng mọi tải là k · `target`. Một giỏ thiếu sẽ buộc một giỏ khác thừa, điều không thể xảy ra, nên mọi giỏ đều đúng `target`.

> [!question]- Vật x vừa thất bại trong giỏ rỗng số 1. Vì sao không cần thử x trong giỏ rỗng số 2?
> Hai giỏ rỗng giống hệt nhau, nên cây con khi đặt x vào giỏ 2 chỉ là cây con của giỏ 1 với hai tên giỏ đổi chỗ. Cây con đó đã thất bại, nên cây kia cũng thất bại.

> [!question]- `[6, 6, 6, 6, 3, 3]`, k = 3: kết quả là gì, và vì sao có thể kết luận mà không cần tìm hết?
> `false`. Mục tiêu là 10, mà hai chiếc 6 đã là 12, nên bốn chiếc 6 cần bốn giỏ riêng trong khi chỉ có ba giỏ. Phép tìm có cắt nhánh giỏ rỗng phát hiện điều này sau 4 nút (Hình 1).

> [!question]- Khi nào mình chọn DP trên tập con thay vì quay lui có cắt nhánh?
> Khi n đủ nhỏ để 2ⁿ trạng thái vừa bộ nhớ (n ≤ 20 là khoảng một triệu mask) và cần thời gian đều đặn bất kể input. Quay lui có cắt nhánh thường nhanh hơn trên input thường gặp nhưng có thể chậm trên input xấu, nhất là input không chia được.

## Tham khảo

- LeetCode: [698. Partition to K Equal Sum Subsets](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/), [473. Matchsticks to Square](https://leetcode.com/problems/matchsticks-to-square/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (danh sách và nhóm bài)
- Jeff Erickson, *Algorithms*, [chương 2: Backtracking](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf) (khuôn quay lui và cây đệ quy)
- Wikipedia, [3-partition problem](https://en.wikipedia.org/wiki/3-partition_problem): chia thành các bộ ba cùng tổng là NP-đầy đủ mạnh (Garey và Johnson), nên bài chia đều tổng quát không có lời giải đa thức đã biết
