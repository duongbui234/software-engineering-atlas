---
title: "Tuyến Vector Database"
description: "Theo một câu hỏi tra runbook từ embedding và exact search qua ANN, phân quyền, hybrid search và vận hành."
series: vector-database
code: VEC
region: Vùng Database
draft: false
stations:
  - name: "Embedding và độ gần"
    concepts: ["Vector Database", "Embedding", "Vector Distance", "Vector Normalization"]
  - name: "Exact top-k và Recall@k"
    concepts: ["Exact Vector Search", "Top-k", "Approximate Nearest Neighbor", "ANN Recall@k"]
  - name: "HNSW và IVFFlat"
    concepts: ["HNSW", "IVFFlat", "Index Search Budget", "Vector Quantization"]
  - name: "Truy vấn pgvector có lọc và phân quyền"
    concepts: ["Metadata Filtering", "Iterative Index Scan", "Vector Query Plan", "Row-Level Security"]
  - name: "Hybrid search và reranking"
    concepts: ["Lexical Search", "Hybrid Search", "Reciprocal Rank Fusion", "Search Reranking"]
  - name: "Đo và vận hành ở production"
    concepts: ["Retrieval Evaluation", "Embedding Freshness", "Embedding Model Migration", "Vector Store Selection"]
---

## Nếu bạn mới bắt đầu

Tuyến bắt đầu từ một mảng số và một kho runbook giả định. Ba ga đầu chỉ cần Node 24. Ga 4 chạy truy vấn PostgreSQL cục bộ bằng Docker. Đến ga cuối, bạn có thể lần theo một truy vấn đã xác thực tới kết quả và giải thích cách so sánh hoặc thay đường truy hồi.

## Vì sao xếp theo thứ tự này

- **VEC-01.** [[posts/2026-12-09-vector-embeddings|Embedding và độ gần]]. Dùng một kho runbook giả định để thấy embedding biểu diễn câu hỏi và cách L2, cosine hay dot product thay đổi kết quả.
- **VEC-02.** [[posts/2026-12-09-vector-exact-search|Exact top-k và Recall@k]]. Chấm mọi hàng hợp lệ để dựng mốc exact rồi đo số hàng bị lượt tìm nhanh bỏ sót.
- **VEC-03.** [[posts/2026-12-09-vector-ann-indexes|HNSW và IVFFlat]]. Theo một truy vấn qua đồ thị và qua các cụm để thấy ngân sách tìm kiếm đổi chi phí và khả năng gặp hàng gần nhất.
- **VEC-04.** [[posts/2026-12-09-vector-pgvector-filters|Truy vấn pgvector có lọc và phân quyền]]. Dùng PostgreSQL để thấy ANN có thể trả thiếu hàng sau lọc ngay khi quyền đọc và câu SQL đều đúng.
- **VEC-05.** [[posts/2026-12-09-vector-hybrid-search|Hybrid search và reranking]]. Gộp ứng viên tìm theo từ và vector với RRF rồi chấm lại một danh sách ngắn theo truy vấn.
- **VEC-06.** [[posts/2026-12-09-vector-production|Đo và vận hành ở production]]. Đánh giá truy hồi, giữ embedding đúng phiên bản và đổi model với đường rollback đã sẵn sàng.

## Phiên bản và nguồn

Lab SQL ghim PostgreSQL 17 và pgvector 0.8.2. Lab kiểm ID kết quả và query plan trên dữ liệu tổng hợp. Đọc về cơ chế và đánh giá trong [paper HNSW](https://arxiv.org/pdf/1603.09320v4), [ANN-Benchmarks](https://arxiv.org/html/1807.05614) và [tài liệu pgvector](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md).
