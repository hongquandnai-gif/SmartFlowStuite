# Hướng dẫn đóng gói `.exe` chạy Web Local trên Windows

Ứng dụng **MEP Water Master Pro** đã tích hợp sẵn bộ đóng gói tự động để tạo ra **1 file duy nhất `release\MEP_Water_Master_Pro.exe`**. Khi bấm đúp file `.exe`, chương trình sẽ tự mở máy chủ web local (`http://127.0.0.1:3456`) và tự động bật trình duyệt mặc định (Chrome/Edge) — chạy hoàn toàn offline, không cần cài thêm phần mềm trên máy đích.

## Cách 1: Đóng gói bằng Python + PyInstaller (Khuyên dùng — file gọn nhẹ ~10 MB)
1. Tải mã nguồn dự án về máy Windows và giải nén.
2. Nhấp đúp chuột vào file **`BUILD_EXE_PYTHON.bat`**.
3. Chờ hoàn tất, lấy file tại **`release\MEP_Water_Master_Pro.exe`**.

## Cách 2: Đóng gói bằng Node.js (Không cần Python — file ~45 MB)
1. Tải mã nguồn dự án về máy Windows và giải nén.
2. Nhấp đúp chuột vào file **`BUILD_EXE_NODE.bat`** (hoặc chạy lệnh `npm run build:exe` trong Terminal).
3. Chờ hoàn tất, lấy file tại **`release\MEP_Water_Master_Pro.exe`**.

## Chạy thử máy chủ local ngay không cần build `.exe`
- Với Node.js: `npm run build && node build-exe/launcher.cjs`
- Với Python: `npm run build && python build-exe/launcher.py`
