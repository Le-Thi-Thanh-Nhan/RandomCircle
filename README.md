# RandomCircle — Vòng Quay Ngẫu Nhiên

Ứng dụng web React giúp tạo vòng quay ngẫu nhiên từ danh sách tên do người dùng nhập vào. Phù hợp để chọn người thuyết trình, bốc thăm trúng thưởng, chia nhóm hoặc chơi mini-game.

## Tính năng chính

- **Vòng quay Canvas mượt mà:** Vẽ sắc nét trên màn hình Retina/HiDPI, chuyển động giảm tốc tự nhiên (`easeOutQuint`), kim chỉ trên đỉnh rung nhẹ mỗi khi qua vạch chia.
- **Ngẫu nhiên công bằng:** Sử dụng `crypto.getRandomValues` để chọn kết quả ngẫu nhiên đồng đều.
- **Quản lý danh sách tên linh hoạt:**
  - Thêm từng tên hoặc **nhập nhiều tên cùng lúc** (mỗi dòng hoặc ngăn cách bằng dấu phẩy).
  - Trộn ngẫu nhiên (`Trộn vị trí`), sắp xếp A-Z (hỗ trợ tiếng Việt), khôi phục dữ liệu mẫu, xóa từng tên hoặc xóa tất cả.
- **Tùy chọn khi trúng thưởng:** Modal chúc mừng kèm hiệu ứng pháo giấy, cho phép **Giữ lại tên** hoặc **Xóa tên khỏi vòng quay** để quay tiếp không lặp lại.
- **Âm thanh tổng hợp (Web Audio API):** Tiếng "tạch" theo từng ô khi quay và nhạc chúc mừng khi có kết quả (có nút bật/tắt).
- **Lịch sử & Lưu trữ tự động:** Lưu danh sách tên, lịch sử 30 lượt quay gần nhất và trạng thái âm thanh vào `localStorage`.

## Yêu cầu môi trường

- **Node.js** >= 18
- **npm** >= 9 (đi kèm Node.js)

## Cài đặt và chạy

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy môi trường development
npm run dev
```

Sau đó mở địa chỉ hiển thị trên terminal (mặc định `http://localhost:5173`).

### Build bản production

```bash
npm run build
npm run preview
```

## Tài liệu chi tiết

- [AGENTS.md](./AGENTS.md) — Mô tả tổng quan project, cấu trúc thư mục và quy ước dành cho AI agents / contributors.
- [docs/architecture.md](./docs/architecture.md) — Giải thích chi tiết kiến trúc component, toán học góc quay và hệ thống âm thanh.
