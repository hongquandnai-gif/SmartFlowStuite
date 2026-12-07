# ==============================================================================
# File: main.py
# Chức năng: Khởi tạo ứng dụng, quản lý Theme, Styles, Shared Data & điều hướng
# ==============================================================================
import tkinter as tk
from tkinter import ttk
import sys

from tab1_cap_nuoc import TabCapNuoc
from tab2_thoat_mua import TabThoatMua
from tab3_thoat_thai import TabThoatThai
from tab4_tinh_khac import TabTinhKhac

# Kích hoạt HiDPI cho Windows giúp font chữ sắc nét
try:
    if sys.platform.startswith('win'):
        import ctypes
        ctypes.windll.shcore.SetProcessDpiAwareness(1)
except Exception:
    pass


def apply_report_formatting(text_widget, content):
    """Hàm tiện ích định dạng màu sắc tự động cho báo cáo kỹ thuật"""
    text_widget.config(state=tk.NORMAL)
    text_widget.delete(1.0, tk.END)
    text_widget.insert(tk.END, content)

    # Cấu hình các thẻ màu (Tags)
    text_widget.tag_configure("header", foreground="#0f172a", font=("Consolas", 10, "bold"), background="#e2e8f0")
    text_widget.tag_configure("section", foreground="#0284c7", font=("Consolas", 10, "bold"))
    text_widget.tag_configure("pass", foreground="#059669", font=("Consolas", 10, "bold"))
    text_widget.tag_configure("fail", foreground="#dc2626", font=("Consolas", 10, "bold"))
    text_widget.tag_configure("highlight", foreground="#7c3aed", font=("Consolas", 10, "bold"))

    lines = content.split("\n")
    for idx, line in enumerate(lines, start=1):
        if line.startswith("===") or "BÁO CÁO" in line or "KIỂM TOÁN" in line:
            text_widget.tag_add("header", f"{idx}.0", f"{idx}.end")
        elif line.strip().startswith(("1.", "2.", "3.", "4.")):
            text_widget.tag_add("section", f"{idx}.0", f"{idx}.end")
        elif "[ĐẠT]" in line or "🎯" in line:
            if "KHÔNG ĐẠT" in line or "CẦN ĐIỀU CHỈNH" in line:
                text_widget.tag_add("fail", f"{idx}.0", f"{idx}.end")
            else:
                text_widget.tag_add("pass", f"{idx}.0", f"{idx}.end")
        elif "[KHÔNG ĐẠT]" in line or "[CẢNH BÁO]" in line or "⚠️" in line:
            text_widget.tag_add("fail", f"{idx}.0", f"{idx}.end")
        elif "==>" in line:
            text_widget.tag_add("highlight", f"{idx}.0", f"{idx}.end")

    text_widget.config(state=tk.DISABLED)


class MainApp:
    def __init__(self, root):
        self.root = root
        self.root.title("MEP Water Master Pro - Tính Toán Cấp Thoát Nước Công Trình (TCVN)")
        self.root.geometry("1260x880")
        self.root.minsize(1040, 740)

        self.setup_styles()

        # Kho dữ liệu liên thông giữa các Tab
        self.shared_data = {
            "Q_sh_day_total": 7.60,
            "N_total": 380,
            "q_tc_avg": 20.0,
            "q_duong_luong_ls": 0.0
        }

        # Header Banner hiện đại
        header = tk.Frame(root, bg="#0f172a", height=54)
        header.pack(fill="x")
        header.pack_propagate(False)

        title_lbl = tk.Label(
            header,
            text="⚡ MEP WATER MASTER PRO  |  HỆ THỐNG TÍNH TOÁN CẤP THOÁT NƯỚC CÔNG TRÌNH",
            bg="#0f172a", fg="#f8fafc", font=("Segoe UI", 11, "bold")
        )
        title_lbl.pack(side="left", padx=20)

        std_badge = tk.Label(
            header,
            text="TCVN 4513:1988 • TCVN 7957:2023 • TCVN 4474:1987",
            bg="#1e293b", fg="#38bdf8", font=("Segoe UI", 8, "bold"), padx=10, pady=4
        )
        std_badge.pack(side="right", padx=20)

        # Tab Notebook
        self.notebook = ttk.Notebook(root)
        self.notebook.pack(pady=(10, 6), padx=14, expand=True, fill="both")

        # Callbacks đồng bộ dữ liệu tự động
        def sync_from_tab1():
            self.tab3.update_info_from_tab1(silent=True)
            self.tab4.update_info_from_tab1(silent=True)
            self.set_status("● Đã tự động đồng bộ Lưu lượng & Số người từ Tab 1 sang Tab 3 và Tab 4.")

        def sync_from_tab4():
            self.tab3.update_q_from_tab4(silent=True)
            self.set_status("● Đã cập nhật Lưu lượng đỉnh đương lượng từ Tab 4 sang Tab 3.")

        # Khởi tạo 4 Tabs
        self.tab3 = TabThoatThai(self.notebook, self.shared_data, apply_report_formatting)
        self.tab4 = TabTinhKhac(self.notebook, self.shared_data, apply_report_formatting, sync_from_tab4)
        self.tab1 = TabCapNuoc(self.notebook, self.shared_data, apply_report_formatting, sync_from_tab1)
        self.tab2 = TabThoatMua(self.notebook, apply_report_formatting)

        self.notebook.add(self.tab1, text="  💧 1. Cấp Nước (TCVN 4513)  ")
        self.notebook.add(self.tab2, text="  🌧️ 2. Thoát Nước Mưa (TCVN 7957)  ")
        self.notebook.add(self.tab3, text="  🚽 3. Thoát Nước Thải (TCVN 4474)  ")
        self.notebook.add(self.tab4, text="  🚰 4. Đương Lượng & Bể Tự Hoại  ")

        # Status Bar
        status_frame = tk.Frame(root, bg="#e2e8f0", height=28)
        status_frame.pack(side="bottom", fill="x")
        status_frame.pack_propagate(False)

        self.status_bar = tk.Label(
            status_frame, text="● Sẵn sàng làm việc", anchor="w",
            font=("Segoe UI", 9), bg="#e2e8f0", fg="#334155", padx=12
        )
        self.status_bar.pack(side="left", fill="y")

        shortcut_lbl = tk.Label(
            status_frame, text="Mẹo: Cuộn chuột trực tiếp trên bảng thông số để xem thêm",
            anchor="e", font=("Segoe UI", 8, "italic"), bg="#e2e8f0", fg="#64748b", padx=12
        )
        shortcut_lbl.pack(side="right", fill="y")

        # Tự động chạy tính toán khởi tạo lần đầu
        self.root.after(100, self.initial_calculations)

    def initial_calculations(self):
        self.tab1.calculate()
        self.tab2.calculate()
        self.tab4.calculate()
        self.tab3.calculate()
        self.set_status("● Đã nạp thông số mặc định và hoàn tất kiểm toán sơ bộ.")

    def set_status(self, message):
        self.status_bar.config(text=message)

    def setup_styles(self):
        style = ttk.Style()
        if 'clam' in style.theme_names():
            style.theme_use('clam')

        bg_main = "#f1f5f9"
        card_bg = "#ffffff"
        primary = "#0284c7"
        text_color = "#0f172a"

        self.root.configure(bg=bg_main)
        style.configure(".", background=bg_main, foreground=text_color, font=('Segoe UI', 9))

        # Notebook tabs
        style.configure("TNotebook", background=bg_main, borderwidth=0)
        style.configure(
            "TNotebook.Tab", padding=[18, 9], font=('Segoe UI', 10, 'bold'),
            background="#cbd5e1", foreground="#475569", borderwidth=0
        )
        style.map(
            "TNotebook.Tab",
            background=[("selected", primary), ("active", "#94a3b8")],
            foreground=[("selected", "#ffffff"), ("active", "#0f172a")]
        )

        # Cards & Frames
        style.configure("Card.TLabelframe", background=card_bg, borderwidth=1, relief="solid", bordercolor="#cbd5e1")
        style.configure("Card.TLabelframe.Label", background=card_bg, foreground=primary, font=('Segoe UI', 10, 'bold'))
        style.configure("TFrame", background=bg_main)
        style.configure("CardInner.TFrame", background=card_bg)
        style.configure("Card.TLabel", background=card_bg, foreground=text_color, font=('Segoe UI', 9))
        style.configure("Unit.TLabel", background=card_bg, foreground="#64748b", font=('Segoe UI', 8))

        # Buttons
        style.configure("Accent.TButton", font=('Segoe UI', 10, 'bold'), background="#059669", foreground="white", padding=(14, 7), borderwidth=0)
        style.map("Accent.TButton", background=[('active', '#047857'), ('pressed', '#065f46')])

        style.configure("Primary.TButton", font=('Segoe UI', 9, 'bold'), background="#0284c7", foreground="white", padding=(10, 5), borderwidth=0)
        style.map("Primary.TButton", background=[('active', '#0369a1')])

        style.configure("Outline.TButton", font=('Segoe UI', 9), background="#ffffff", foreground="#334155", padding=(10, 6), borderwidth=1)
        style.map("Outline.TButton", background=[('active', '#e2e8f0')])

        # Entry & Combobox
        style.configure("TEntry", fieldbackground="#f8fafc", bordercolor="#cbd5e1", padding=5)
        style.map("TEntry", bordercolor=[('focus', primary)], fieldbackground=[('focus', '#ffffff')])
        style.configure("TCombobox", fieldbackground="#f8fafc", bordercolor="#cbd5e1", padding=4)


if __name__ == "__main__":
    root = tk.Tk()
    app = MainApp(root)
    root.mainloop()