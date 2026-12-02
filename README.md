# VESA 3D — Trực Quan Hóa Hệ Thống Giám Sát An Ninh Từ Xa

Trang web giới thiệu và trực quan hóa tương tác 3D (**Digital Twin**) mô phỏng giải pháp giám sát an ninh & vận hành trạm xử lý nước từ xa qua Internet về trung tâm điều hành VESA tại Hà Nội.

## Tính năng nổi bật

- **Mô hình 3D tương tác 2 phân khu**:
  - **Hiện trường (Tầng trên)**: Khu vực bể xử lý nước thải ngoài trời (Camera 1 trên cột cao, lan can inox, nắp thăm bể) và nhà điều hành thiết bị cắt lớp (3 tủ điện PLC + màn hình HMI, 2 máy thổi khí công nghiệp, 2 bồn hóa chất màu vàng + bơm định lượng, Switch mạng 8 cổng, Camera 2 gắn trần).
  - **Trung tâm điều hành — Văn phòng VESA tại Hà Nội (Tầng dưới)**: Bàn làm việc, PC trạm, kỹ thuật viên mặc đồng phục VESA và **Màn hình TV 55 inch** hiển thị đồng thời luồng hình ảnh 3D trực tiếp từ Camera 1 và Camera 2.
- **Luồng dữ liệu Internet động**: Mô phỏng gói tin truyền tải thời gian thực từ Camera 1 & Camera 2 → Switch mạng → Internet → TV 55 inch tại Hà Nội.
- **Công cụ trình chiếu & tương tác**:
  - 6 góc quay camera nhanh (`Tổng quan 3D`, `Bể xử lý (Cam 1)`, `Nhà điều hành (Cam 2)`, `Switch & Internet`, `Văn phòng Hà Nội`, `TV 55 inch`).
  - Chế độ thuyết minh tự động 5 bước (Guided Tour).
  - Bật/tắt vùng quét FOV, luồng dữ liệu, nhãn 3D, chế độ Ngày/Đêm hồng ngoại IR, tách lớp 3D.
  - Giao diện **VESA VMS Live View** hỗ trợ xem song song 2 kênh tỷ lệ 16:9 và xoay thử hướng camera PTZ.

## Cài đặt & Chạy cục bộ

```bash
npm install
npm run dev
```

Build bản production:

```bash
npm run build
```
