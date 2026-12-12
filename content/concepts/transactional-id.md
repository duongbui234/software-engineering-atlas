---
title: "Transactional ID"
description: "Tên cố định của một producer qua mọi lần khởi động lại, để bản mới abort transaction dở và chặn bản cũ còn sống."
tags: [kafka, messaging, transactions]
type: note
region: Vùng Messaging
---

`transactional.id` là tên mình đặt cho một **vai** (ví dụ "dịch vụ tính tiền số 0"), không phải cho một process. Mỗi lần producer khởi tạo với tên đó, coordinator tăng epoch và abort transaction còn dở của bản trước; bản cũ mà còn sống (zombie) ghi tiếp sẽ bị broker từ chối vì epoch cũ. Đặt nó cũng ngầm bật idempotence. Đổi tên mỗi lần khởi động là mất hết lớp bảo vệ này.

Đọc thêm trong bài [[posts/2026-12-13-kafka-exactly-once|Exactly-once trong Kafka]].
