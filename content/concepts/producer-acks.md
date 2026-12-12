---
title: "Producer Acks"
description: "Cấu hình acks chọn producer chờ bao nhiêu bản sao xác nhận trước khi coi một lần gửi là xong."
tags: [kafka, messaging, reliability]
type: note
region: Vùng Messaging
---

**Producer acks** là mức xác nhận producer đòi: `acks=0` không chờ gì, `acks=1` chờ leader ghi vào log của nó, `acks=all` (hay `-1`) chờ mọi bản sao đang trong ISR. Mặc định là `all` từ Kafka 3.0. "All" chỉ là mọi bản sao *đang* trong ISR, nên phải đi cùng `min.insync.replicas` để broker từ chối ghi khi còn quá ít bản sao. `acks` không đổi lúc consumer thấy bản ghi; nó chỉ đổi lúc producer yên tâm.

Đọc thêm trong bài [[posts/2026-12-13-kafka-producer|Producer: key, batch, acks]].
