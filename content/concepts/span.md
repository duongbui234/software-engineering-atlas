---
title: "Span"
description: "Một đoạn việc trong trace: tên, giờ bắt đầu và kết thúc, span cha, attributes, events, links, status và kind."
tags: ["observability", "tracing"]
type: note
region: Vùng Vận hành
---

Span là một lần quét ở một bưu cục: việc gì, bắt đầu và kết thúc lúc nào, ai là span cha, kèm attributes và events có giờ. Status mặc định là `Unset`, nghĩa là xong không lỗi; `Error` báo có lỗi; `Ok` là lời chốt tường minh của người viết code. Kind cho biết vai trò: `Server` nhận lời gọi, `Client` gọi ra ngoài và chờ, `Internal` chạy trong process, `Producer` và `Consumer` hai đầu của một hàng đợi. Link nối span sang span khác có quan hệ nhân quả nhưng không phải cha con.

Đọc thêm trong bài [[posts/2026-12-12-obs-tracing|Distributed tracing và trace context]].
