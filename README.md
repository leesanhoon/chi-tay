# Xem Chỉ Tay

https://tuvi.tanninh.id.vn : chụp hai bàn tay bằng camera, Claude Opus 5.6 (high) đọc chỉ tay theo dân gian, vẽ từng đường lên ảnh.

- `site/`: web tĩnh, GitHub Pages tự đăng khi push. Nhận bàn tay ngay trong trình duyệt bằng MediaPipe (`site/vendor/`, Apache-2.0).
- `server/server.py`: máy chủ AI, systemd --user `chitay-api` cổng 8110, ra ngoài qua chitay-api.tanninh.id.vn. Gọi Claude qua Hermes, xoá ảnh và phiên ngay khi đọc xong.
- Mở cho mọi người, không cần mã. `.secrets/ai.json`: `per_device` (lượt mỗi thiết bị mỗi ngày, tử vi và chỉ tay đếm riêng; 0 là không giới hạn). Sửa xong thì `systemctl --user restart chitay-api`.

Kiểm tra cả luồng với AI thật (tốn một lượt): `python test/e2e.py <url> <thư-mục-ra> <camera-giả.y4m> [ảnh-trái ảnh-phải]`.

Ảnh mẫu: Eyefive45, Wikimedia Commons, CC BY-SA 4.0, đã tách nền; ảnh phái sinh giữ cùng giấy phép.
