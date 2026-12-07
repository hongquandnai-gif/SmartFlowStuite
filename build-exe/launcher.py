# ==============================================================================
# File: build-exe/launcher.py
# Chức năng: Khởi chạy máy chủ web local (127.0.0.1) phục vụ bản build dist/
#            và tự động mở trình duyệt mặc định (đóng gói gọn ~10MB bằng PyInstaller)
# ==============================================================================
import functools
import http.server
import os
import socket
import socketserver
import sys
import threading
import time
import webbrowser

HOST = "127.0.0.1"
START_PORT = 3456


def get_dist_dir() -> str:
    """Xác định đường dẫn thư mục dist/ khi chạy trực tiếp hoặc sau khi đóng gói PyInstaller."""
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return os.path.join(sys._MEIPASS, "dist")
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base_dir, "dist")


def find_free_port(start_port: int) -> int:
    for port in range(start_port, start_port + 100):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind((HOST, port))
                return port
            except OSError:
                continue
    raise RuntimeError("Khong tim thay cong (port) trong de khoi chay may chu local.")


class SpaRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Phục vụ file tĩnh và tự động chuyển hướng SPA về index.html."""

    def do_GET(self):
        clean_path = self.path.split("?", 1)[0].lstrip("/")
        target = os.path.join(self.directory, clean_path)
        if clean_path and not os.path.exists(target):
            self.path = "/index.html"
        return super().do_GET()

    def log_message(self, format, *args):
        # Giữ cửa sổ console sạch gọn
        pass


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    dist_dir = get_dist_dir()
    index_file = os.path.join(dist_dir, "index.html")
    if not os.path.isfile(index_file):
        print("[LOI] Khong tim thay thu muc dist/index.html.")
        print("Hay chay lenh 'npm run build' truoc khi dong goi .exe.")
        input("Nhan Enter de thoat...")
        sys.exit(1)

    port = find_free_port(START_PORT)
    url = f"http://{HOST}:{port}"

    handler = functools.partial(SpaRequestHandler, directory=dist_dir)

    with ReusableTCPServer((HOST, port), handler) as httpd:
        print("=" * 62)
        print("  MEP WATER MASTER PRO — MAY CHU WEB LOCAL")
        print("=" * 62)
        print(f"  Dia chi truy cap : {url}")
        print("  Trang thai       : Dang chay (Hoan toan offline)")
        print("  De thoat         : Nhan Ctrl + C hoac dong cua so nay.")
        print("=" * 62)

        def open_browser():
            time.sleep(0.4)
            webbrowser.open(url)

        threading.Thread(target=open_browser, daemon=True).start()

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nDang dong may chu MEP Water Master Pro...")


if __name__ == "__main__":
    main()
