# ==============================================================================
# File: tab2_thoat_mua.py
# Chức năng: Tính toán Cường độ mưa & Kiểm toán Cống/Mương (TCVN 7957:2023)
# ==============================================================================
import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import math


class TabThoatMua(ttk.Frame):
    def __init__(self, parent, format_func):
        super().__init__(parent)
        self.format_func = format_func

        # Toàn bộ 49 trạm khí tượng theo Bảng A.1 - Phụ lục A (TCVN 7957:2023)
        # Các tỉnh miền Nam / Nam Trung Bộ thường dùng được xếp lên đầu để tiện chọn nhanh
        self.city_data = {
            "Hồ Chí Minh": {"A": 7290, "C": 0.59, "b": 32, "n": 0.88},
            "Đồng Nai (Tham khảo TP.HCM - Điều 4.1.2b)": {"A": 7290, "C": 0.59, "b": 32, "n": 0.88},
            "Bình Dương": {"A": 7923, "C": 0.53, "b": 30, "n": 0.87},
            "Phan Thiết (Bình Thuận)": {"A": 7070, "C": 0.55, "b": 25, "n": 0.92},
            "Bảo Lộc (Lâm Đồng)": {"A": 8130, "C": 0.58, "b": 30, "n": 0.85},
            "Liên Khương (Lâm Đồng)": {"A": 9230, "C": 0.52, "b": 29, "n": 0.92},
            "Hà Nội": {"A": 5890, "C": 0.65, "b": 20, "n": 0.84},
            "Đà Nẵng": {"A": 2170, "C": 0.52, "b": 10, "n": 0.65},
            "Ba Xuyên (Sóc Trăng)": {"A": 9430, "C": 0.55, "b": 30, "n": 0.90},
            "Bắc Cạn": {"A": 8150, "C": 0.53, "b": 27, "n": 0.87},
            "Bắc Giang": {"A": 7650, "C": 0.55, "b": 28, "n": 0.85},
            "Bắc Quang (Hà Giang)": {"A": 8860, "C": 0.57, "b": 29, "n": 0.82},
            "Buôn Mê Thuột (Đắk Lắk)": {"A": 8920, "C": 0.58, "b": 28, "n": 0.89},
            "Cà Mau": {"A": 9210, "C": 0.48, "b": 25, "n": 0.92},
            "Cửa Tùng (Quảng Trị)": {"A": 2340, "C": 0.49, "b": 14, "n": 0.62},
            "Đô Lương (Nghệ An)": {"A": 3540, "C": 0.55, "b": 19, "n": 0.70},
            "Hà Giang": {"A": 4640, "C": 0.42, "b": 22, "n": 0.79},
            "Hà Nam": {"A": 4850, "C": 0.51, "b": 19, "n": 0.80},
            "Hải Dương": {"A": 4260, "C": 0.42, "b": 18, "n": 0.78},
            "Hải Phòng": {"A": 5950, "C": 0.55, "b": 21, "n": 0.82},
            "Hoà Bình": {"A": 5500, "C": 0.45, "b": 19, "n": 0.82},
            "Hòn Gai (Quảng Ninh)": {"A": 4720, "C": 0.42, "b": 20, "n": 0.78},
            "Huế": {"A": 2610, "C": 0.55, "b": 12, "n": 0.55},
            "Hưng Yên": {"A": 4760, "C": 0.59, "b": 20, "n": 0.79},
            "Lai Châu": {"A": 4200, "C": 0.50, "b": 16, "n": 0.80},
            "Lào Cai": {"A": 6210, "C": 0.58, "b": 22, "n": 0.84},
            "Móng Cái (Quảng Ninh)": {"A": 4860, "C": 0.46, "b": 20, "n": 0.79},
            "Nam Định": {"A": 4320, "C": 0.55, "b": 19, "n": 0.79},
            "Nha Trang (Khánh Hòa)": {"A": 1810, "C": 0.55, "b": 12, "n": 0.65},
            "Ninh Bình": {"A": 4930, "C": 0.48, "b": 19, "n": 0.80},
            "Plây Cu (Gia Lai)": {"A": 8820, "C": 0.49, "b": 29, "n": 0.92},
            "Quảng Ngãi": {"A": 2590, "C": 0.58, "b": 16, "n": 0.67},
            "Quảng Trị": {"A": 2230, "C": 0.48, "b": 15, "n": 0.62},
            "Quy Nhơn (Bình Định)": {"A": 2610, "C": 0.55, "b": 14, "n": 0.68},
            "Sa Pa (Lào Cai)": {"A": 3720, "C": 0.50, "b": 10, "n": 0.56},
            "Sơn La": {"A": 4120, "C": 0.42, "b": 20, "n": 0.80},
            "Sơn Tây (Hà Nội)": {"A": 5210, "C": 0.62, "b": 19, "n": 0.82},
            "Tam Đảo (Vĩnh Phúc)": {"A": 5460, "C": 0.55, "b": 20, "n": 0.81},
            "Tây Hiếu (Nghệ An)": {"A": 3360, "C": 0.54, "b": 19, "n": 0.69},
            "Thái Bình": {"A": 5220, "C": 0.45, "b": 19, "n": 0.81},
            "Thái Nguyên": {"A": 7710, "C": 0.52, "b": 28, "n": 0.85},
            "Thanh Hoá": {"A": 3640, "C": 0.53, "b": 19, "n": 0.72},
            "Trà Vinh": {"A": 9150, "C": 0.53, "b": 28, "n": 0.97},
            "Tuy Hoà (Phú Yên)": {"A": 2820, "C": 0.48, "b": 15, "n": 0.72},
            "Tuyên Quang": {"A": 8670, "C": 0.55, "b": 30, "n": 0.87},
            "Văn Lý (Nam Định)": {"A": 4560, "C": 0.52, "b": 21, "n": 0.79},
            "Việt Trì (Phú Thọ)": {"A": 5830, "C": 0.55, "b": 18, "n": 0.85},
            "Vinh (Nghệ An)": {"A": 3430, "C": 0.55, "b": 20, "n": 0.69},
            "Vĩnh Yên (Vĩnh Phúc)": {"A": 5670, "C": 0.53, "b": 21, "n": 0.80},
            "Yên Bái": {"A": 7500, "C": 0.54, "b": 29, "n": 0.85}
        }
        self.setup_ui()

    def setup_ui(self):
        container = ttk.Frame(self)
        container.pack(fill="both", expand=True, padx=10, pady=10)

        # ================= CỘT TRÁI (CÓ THANH CUỘN) =================
        left_container = ttk.Frame(container, width=465)
        left_container.pack(side="left", fill="y", padx=(0, 14))
        left_container.pack_propagate(False)

        self.canvas = tk.Canvas(left_container, bg="#f1f5f9", highlightthickness=0)
        v_scroll = ttk.Scrollbar(left_container, orient="vertical", command=self.canvas.yview)
        self.scrollable_frame = ttk.Frame(self.canvas)

        self.scrollable_frame.bind(
            "<Configure>",
            lambda e: self.canvas.configure(scrollregion=self.canvas.bbox("all"))
        )
        self.canvas_window = self.canvas.create_window((0, 0), window=self.scrollable_frame, anchor="nw")
        self.canvas.bind("<Configure>", lambda e: self.canvas.itemconfig(self.canvas_window, width=e.width - 4))
        self.canvas.configure(yscrollcommand=v_scroll.set)

        self.canvas.pack(side="left", fill="both", expand=True)
        v_scroll.pack(side="right", fill="y")

        self.canvas.bind("<Enter>", self._bind_mousewheel)
        self.canvas.bind("<Leave>", self._unbind_mousewheel)

        # Card 1: Địa phương & Mưa (TCVN 7957:2023)
        f1 = ttk.LabelFrame(
            self.scrollable_frame,
            text=" 🌧️ 1. Cường độ mưa & Lưu vực (TCVN 7957:2023) ",
            padding=12, style="Card.TLabelframe"
        )
        f1.pack(fill="x", pady=(0, 12))
        f1.columnconfigure(0, weight=1)

        ttk.Label(f1, text="Trạm khí tượng (Bảng A.1):", style="Card.TLabel").grid(row=0, column=0, sticky="w", pady=4)
        self.cbo_city = ttk.Combobox(f1, values=list(self.city_data.keys()), state="readonly", width=25)
        self.cbo_city.grid(row=0, column=1, columnspan=2, pady=4, sticky="e")
        self.cbo_city.current(0)
        self.cbo_city.bind("<<ComboboxSelected>>", self.on_city_select)

        self.ent_A = self.create_row(f1, "Hằng số khí hậu A:", "7290", "(-)", 1)
        self.ent_C_rain = self.create_row(f1, "Hằng số khí hậu C:", "0.59", "(-)", 2)
        self.ent_b = self.create_row(f1, "Hằng số khí hậu b:", "32", "(-)", 3)
        self.ent_n = self.create_row(f1, "Hằng số khí hậu n:", "0.88", "(-)", 4)

        ttk.Separator(f1).grid(row=5, column=0, columnspan=3, sticky='ew', pady=8)

        self.ent_P = self.create_row(f1, "Chu kỳ lặp tràn cống (P):", "2.0", "năm", 6)
        self.ent_F = self.create_row(f1, "Diện tích lưu vực (F):", "0.50", "ha", 7)
        self.ent_t = self.create_row(f1, "Thời gian dòng chảy mưa (t):", "15.0", "phút", 8)
        self.ent_psi = self.create_row(f1, "Hệ số dòng chảy (ψ - Bảng 3):", "0.75", "(-)", 9)
        self.ent_K_climate = self.create_row(f1, "Hệ số biến đổi khí hậu (K ≥ 1):", "1.00", "(-)", 10)

        # Card 2: Tiết diện thoát nước
        f2 = ttk.LabelFrame(
            self.scrollable_frame,
            text=" 📐 2. Thông số Thủy lực Tuyến Cống / Mương ",
            padding=12, style="Card.TLabelframe"
        )
        f2.pack(fill="x", pady=(0, 10))
        f2.columnconfigure(0, weight=1)

        ttk.Label(f2, text="Loại tiết diện thoát nước:", style="Card.TLabel").grid(row=0, column=0, sticky="w", pady=4)
        self.cbo_type = ttk.Combobox(f2, values=["Cống tròn BTCT", "Mương hở chữ nhật"], state="readonly", width=20)
        self.cbo_type.grid(row=0, column=1, columnspan=2, sticky="e", pady=4)
        self.cbo_type.current(0)
        self.cbo_type.bind("<<ComboboxSelected>>", self.on_type_change)

        self.lbl_p1 = ttk.Label(f2, text="Đường kính trong cống (D):", style="Card.TLabel")
        self.lbl_p1.grid(row=1, column=0, sticky="w", pady=4)
        self.ent_p1 = ttk.Entry(f2, width=11, justify="right")
        self.ent_p1.insert(0, "600")
        self.ent_p1.grid(row=1, column=1, pady=4, padx=4, sticky="e")
        self.lbl_u1 = ttk.Label(f2, text="mm", style="Unit.TLabel", width=9)
        self.lbl_u1.grid(row=1, column=2, sticky="w", padx=(4, 0))

        self.lbl_p2 = ttk.Label(f2, text="Độ đầy thiết kế (h/D):", style="Card.TLabel")
        self.lbl_p2.grid(row=2, column=0, sticky="w", pady=4)
        self.ent_p2 = ttk.Entry(f2, width=11, justify="right")
        self.ent_p2.insert(0, "0.75")
        self.ent_p2.grid(row=2, column=1, pady=4, padx=4, sticky="e")
        self.lbl_u2 = ttk.Label(f2, text="(-)", style="Unit.TLabel", width=9)
        self.lbl_u2.grid(row=2, column=2, sticky="w", padx=(4, 0))

        self.ent_i = self.create_row(f2, "Độ dốc thủy lực (i):", "0.25", "%", 3)
        self.ent_n_rough = self.create_row(f2, "Hệ số nhám Manning (n - Bảng 9):", "0.013", "(-)", 4)

        # ================= CỘT PHẢI =================
        right = ttk.Frame(container)
        right.pack(side="left", fill="both", expand=True)

        action_bar = ttk.Frame(right)
        action_bar.pack(fill="x", pady=(0, 10))

        ttk.Button(action_bar, text="⚡ KIỂM TOÁN THỦY LỰC", command=self.calculate, style="Accent.TButton").pack(side="left", padx=(0, 8))
        ttk.Button(action_bar, text="📋 Sao chép báo cáo", command=self.copy_result, style="Outline.TButton").pack(side="left", padx=(0, 8))
        ttk.Button(action_bar, text="💾 Xuất file (.txt)", command=self.save_report, style="Outline.TButton").pack(side="left")

        # KPI Cards
        self.kpi_frame = ttk.Frame(right)
        self.kpi_frame.pack(fill="x", pady=(0, 10))

        self.card_q_rain = self.create_kpi_card(self.kpi_frame, "LƯU LƯỢNG MƯA", "0.00", "L/s", "#0284c7")
        self.card_q_cap = self.create_kpi_card(self.kpi_frame, "KHẢ NĂNG THOÁT", "0.00", "L/s", "#0f766e")
        self.card_vel = self.create_kpi_card(self.kpi_frame, "VẬN TỐC DÒNG CHẢY", "0.00", "m/s", "#7c3aed")
        self.card_status = self.create_kpi_card(self.kpi_frame, "KẾT LUẬN KIỂM TOÁN", "CHƯA TÍNH", "TCVN 7957:2023", "#475569")

        # Output text
        res_container = ttk.Frame(right)
        res_container.pack(fill="both", expand=True)

        self.res_text = tk.Text(
            res_container, font=("Consolas", 10), wrap="word", bg="#ffffff", fg="#1e293b",
            relief="solid", borderwidth=1, padx=16, pady=14
        )
        self.res_text.pack(side="left", fill="both", expand=True)

        scrollbar = ttk.Scrollbar(res_container, orient="vertical", command=self.res_text.yview)
        scrollbar.pack(side="right", fill="y")
        self.res_text.configure(yscrollcommand=scrollbar.set)

    def _bind_mousewheel(self, event):
        self.canvas.bind_all("<MouseWheel>", self._on_mousewheel)

    def _unbind_mousewheel(self, event):
        self.canvas.unbind_all("<MouseWheel>")

    def _on_mousewheel(self, event):
        self.canvas.yview_scroll(int(-1 * (event.delta / 120)), "units")

    def create_row(self, parent, text, default_val, unit, row):
        lbl = ttk.Label(parent, text=text, style="Card.TLabel")
        lbl.grid(column=0, row=row, sticky="w", pady=4, padx=(0, 6))
        entry = ttk.Entry(parent, width=11, justify="right")
        entry.insert(0, default_val)
        entry.grid(column=1, row=row, pady=4, padx=4, sticky="e")
        unit_lbl = ttk.Label(parent, text=unit, style="Unit.TLabel", width=9)
        unit_lbl.grid(column=2, row=row, sticky="w", padx=(4, 0))
        return entry

    def create_kpi_card(self, parent, title, val, unit, color):
        frame = tk.Frame(parent, bg="#ffffff", bd=1, relief="solid", highlightbackground="#cbd5e1")
        frame.pack(side="left", fill="both", expand=True, padx=4)
        bar = tk.Frame(frame, bg=color, height=4)
        bar.pack(fill="x", side="top")
        tk.Label(frame, text=title, font=("Segoe UI", 8, "bold"), fg="#64748b", bg="#ffffff").pack(pady=(6, 2))
        val_lbl = tk.Label(frame, text=val, font=("Segoe UI", 13, "bold"), fg=color, bg="#ffffff")
        val_lbl.pack()
        tk.Label(frame, text=unit, font=("Segoe UI", 8), fg="#94a3b8", bg="#ffffff").pack(pady=(0, 6))
        return val_lbl

    def get_beta_factor(self, f_ha):
        """Xác định hệ số phân bố mưa beta theo Bảng 4 - Điều 4.1.6 (TCVN 7957:2023)"""
        if f_ha < 500:
            return 1.00
        elif f_ha < 1000:
            return 0.95
        elif f_ha < 2000:
            return 0.90
        elif f_ha < 4000:
            return 0.85
        elif f_ha < 6000:
            return 0.80
        elif f_ha < 8000:
            return 0.70
        elif f_ha < 10000:
            return 0.60
        else:
            return 0.55

    def get_pipe_limits(self, d_mm):
        """Tra độ đầy tối đa (Bảng 11 - Điều 5.3.5) và V_min (Bảng 12 - Điều 5.3.6) theo TCVN 7957:2023"""
        # Độ đầy lớn nhất cho phép (Bảng 11)
        if d_mm <= 300:
            hd_max = 0.60
        elif d_mm <= 450:
            hd_max = 0.70
        elif d_mm <= 900:
            hd_max = 0.75
        else:
            hd_max = 0.80

        # Vận tốc nhỏ nhất cho phép (Bảng 12)
        if d_mm <= 250:
            v_min = 0.70
        elif d_mm <= 400:
            v_min = 0.80
        elif d_mm <= 500:
            v_min = 0.90
        elif d_mm <= 800:
            v_min = 1.00
        elif d_mm <= 1200:
            v_min = 1.15
        elif d_mm <= 1500:
            v_min = 1.20
        else:
            v_min = 1.30

        return hd_max, v_min

    def on_city_select(self, event):
        city = self.cbo_city.get()
        if city in self.city_data:
            d = self.city_data[city]
            self.ent_A.delete(0, tk.END); self.ent_A.insert(0, str(d['A']))
            self.ent_C_rain.delete(0, tk.END); self.ent_C_rain.insert(0, str(d['C']))
            self.ent_b.delete(0, tk.END); self.ent_b.insert(0, str(d['b']))
            self.ent_n.delete(0, tk.END); self.ent_n.insert(0, str(d['n']))
            self.calculate()

    def on_type_change(self, event):
        if self.cbo_type.get() == "Cống tròn BTCT":
            self.lbl_p1.config(text="Đường kính trong cống (D):")
            self.lbl_u1.config(text="mm")
            self.lbl_p2.config(text="Độ đầy thiết kế (h/D):")
            self.lbl_u2.config(text="(-)")
            self.ent_p1.delete(0, tk.END); self.ent_p1.insert(0, "600")
            self.ent_p2.delete(0, tk.END); self.ent_p2.insert(0, "0.75")
            self.ent_n_rough.delete(0, tk.END); self.ent_n_rough.insert(0, "0.013")
        else:
            self.lbl_p1.config(text="Bề rộng lòng mương (B):")
            self.lbl_u1.config(text="mm")
            self.lbl_p2.config(text="Chiều cao mực nước (h_nước):")
            self.lbl_u2.config(text="mm")
            self.ent_p1.delete(0, tk.END); self.ent_p1.insert(0, "600")
            self.ent_p2.delete(0, tk.END); self.ent_p2.insert(0, "450")
            self.ent_n_rough.delete(0, tk.END); self.ent_n_rough.insert(0, "0.015")
        self.calculate()

    def calculate(self):
        try:
            A = float(self.ent_A.get())
            C_rain = float(self.ent_C_rain.get())
            b = float(self.ent_b.get())
            n = float(self.ent_n.get())
            P = float(self.ent_P.get())
            F = float(self.ent_F.get())
            t = float(self.ent_t.get())
            psi = float(self.ent_psi.get())
            K_climate = float(self.ent_K_climate.get())

            if P <= 0 or (t + b) <= 0 or F <= 0:
                raise ValueError("Chu kỳ P, diện tích F và thời gian (t + b) phải lớn hơn 0!")
            if K_climate < 1.0:
                raise ValueError("Theo Điều 4.1.2b (TCVN 7957:2023), hệ số biến đổi khí hậu K phải ≥ 1.0!")

            # Hệ số phân bố mưa beta (Bảng 4 - Điều 4.1.6)
            beta = self.get_beta_factor(F)

            # Cường độ mưa q (L/s.ha) - Công thức (2) Điều 4.1.2b TCVN 7957:2023
            numerator = A * (1.0 + C_rain * math.log10(P))
            denominator = (t + b) ** n
            q = (numerator / denominator) * K_climate

            # Lưu lượng nước mưa tính toán Q (L/s) - Công thức (1) Điều 4.1.1 TCVN 7957:2023
            Q_rain = q * F * beta * psi

            i_percent = float(self.ent_i.get())
            i = i_percent / 100.0
            n_rough = float(self.ent_n_rough.get())
            tiet_dien = self.cbo_type.get()

            if i <= 0 or n_rough <= 0:
                raise ValueError("Độ dốc i và hệ số nhám n phải lớn hơn 0!")

            if tiet_dien == "Cống tròn BTCT":
                D_mm = float(self.ent_p1.get())
                h_D = float(self.ent_p2.get())
                D_m = D_mm / 1000.0

                if h_D <= 0 or h_D > 1.0:
                    raise ValueError("Độ đầy h/D của cống tròn phải nằm trong khoảng (0, 1.0]!")

                hd_max_allow, v_min_allow = self.get_pipe_limits(D_mm)
                v_max_allow = 7.0  # Điều 5.3.9: Cống phi kim loại dẫn nước mưa V_max = 7.0 m/s
                is_hd_ok = h_D <= hd_max_allow
                hd_check_str = f"   [{'ĐẠT' if is_hd_ok else 'CẢNH BÁO'}] 2. Độ đầy thiết kế (Bảng 11): h/D ({h_D:.2f}) {'<=' if is_hd_ok else '>'} (h/D)_max ({hd_max_allow:.2f} với D={int(D_mm)}mm)\n"

                cos_val = 1.0 - 2.0 * h_D
                theta = 2.0 * math.acos(max(-1.0, min(1.0, cos_val)))
                omega = ((D_m ** 2) / 8.0) * (theta - math.sin(theta))
                p_wet = (D_m / 2.0) * theta
                R = omega / p_wet if p_wet > 0 else 0.0
                sec_desc = f"CỐNG TRÒN BTCT D{int(D_mm)} (Độ đầy thiết kế h/D = {h_D})"
            else:
                B_mm = float(self.ent_p1.get())
                h_mm = float(self.ent_p2.get())
                if B_mm <= 0 or h_mm <= 0:
                    raise ValueError("Bề rộng B và chiều cao nước h phải lớn hơn 0!")
                B_m = B_mm / 1000.0
                h_m = h_mm / 1000.0

                v_min_allow = 0.70
                v_max_allow = 4.00  # Bảng 14 - Điều 5.3.10: Mương gia cố bê tông V_max = 4.0 m/s
                is_hd_ok = h_m <= 1.0  # Chú thích 4 Bảng 11: Chiều sâu nước mương không quá 1.0m
                hd_check_str = f"   [{'ĐẠT' if is_hd_ok else 'CẢNH BÁO'}] 2. Chiều sâu nước (Bảng 11) : h_nước ({h_m:.2f} m) {'<=' if is_hd_ok else '>'} 1.00 m (Bờ mương cao hơn mực nước ≥ 0.2m)\n"

                omega = B_m * h_m
                p_wet = B_m + 2.0 * h_m
                R = omega / p_wet if p_wet > 0 else 0.0
                sec_desc = f"MƯƠNG HỞ CHỮ NHẬT B={int(B_mm)}mm, h_nước={int(h_mm)}mm"

            # Công thức Manning (Công thức 19 - Điều 5.3.2): v = (1/n) * R^(2/3) * i^(1/2)
            C_chezy = (1.0 / n_rough) * (R ** (1.0 / 6.0)) if R > 0 else 0.0
            V_thuc = (1.0 / n_rough) * (R ** (2.0 / 3.0)) * math.sqrt(i) if (R > 0 and i > 0) else 0.0
            Q_cap = V_thuc * omega * 1000.0  # L/s
            load_ratio = (Q_rain / Q_cap * 100.0) if Q_cap > 0 else 999.0

            # Kiểm toán tiêu chuẩn TCVN 7957:2023
            is_q_ok = Q_cap >= Q_rain
            is_v_min_ok = V_thuc >= v_min_allow
            is_v_max_ok = V_thuc <= v_max_allow

            status_all = is_q_ok and is_hd_ok and is_v_min_ok and is_v_max_ok

            self.card_q_rain.config(text=f"{Q_rain:.1f}")
            self.card_q_cap.config(text=f"{Q_cap:.1f}")
            self.card_vel.config(text=f"{V_thuc:.2f}")

            if status_all:
                self.card_status.config(text="ĐẠT TIÊU CHUẨN", fg="#059669")
            else:
                self.card_status.config(text="CẦN ĐIỀU CHỈNH", fg="#dc2626")

            # Xuất báo cáo
            res = "=" * 68 + "\n"
            res += "       KIỂM TOÁN THỦY LỰC THOÁT NƯỚC MƯA (TCVN 7957:2023)\n"
            res += "=" * 68 + "\n\n"

            res += "1. TÍNH TOÁN CƯỜNG ĐỘ MƯA & LƯU LƯỢNG TÍNH TOÁN (ĐIỀU 4.1):\n"
            res += f"   • Trạm khí tượng (Bảng A.1) : {self.cbo_city.get()}\n"
            res += f"     Bộ hằng số khí hậu        : A = {A:g}, C = {C_rain}, b = {b:g}, n = {n}\n"
            res += f"   • Chu kỳ lặp lại trận mưa   : P = {P} năm | Thời gian mưa t = {t} phút\n"
            res += f"   • Hệ số biến đổi khí hậu    : K = {K_climate:.2f} | Hệ số phân bố mưa β = {beta:.2f} (Bảng 4)\n"
            res += f"   • Cường độ mưa (C.thức 2)   : q = [A x (1 + C x lgP) / (t + b)^n] x K = {q:.2f} L/(s.ha)\n"
            res += f"   • Lưu lượng mưa (C.thức 1)  : Q_mưa = q x F x β x ψ = {q:.2f} x {F} x {beta:.2f} x {psi}\n"
            res += f"   ==> LƯU LƯỢNG MƯA TÍNH TOÁN (Q_mưa) : {Q_rain:.2f} L/s\n\n"

            res += f"2. KHẢ NĂNG CHUYỂN TẢI CỦA TIẾT DIỆN (ĐIỀU 5.3): {sec_desc}\n"
            res += f"   • Độ dốc thủy lực thiết kế  : i = {i_percent}% ({i:.5f}) | Hệ số Manning n = {n_rough} (Bảng 9)\n"
            res += f"   • Diện tích mặt cắt ướt     : A = {omega:.4f} m²\n"
            res += f"   • Chu vi ướt                : P_ướt = {p_wet:.4f} m\n"
            res += f"   • Bán kính thủy lực         : R = A / P_ướt = {R:.4f} m\n"
            res += f"   • Vận tốc dòng chảy (CT 19) : v = (1/n) x R^(2/3) x i^(1/2) = {V_thuc:.2f} m/s (C = {C_chezy:.2f})\n"
            res += f"   ==> KHẢ NĂNG THOÁT NƯỚC (Q_thoát)   : {Q_cap:.2f} L/s (Mức mang tải: {load_ratio:.1f}%)\n\n"

            res += "3. ĐÁNH GIÁ CÁC ĐIỀU KIỆN KỸ THUẬT (TCVN 7957:2023 - ĐIỀU 5.3):\n"
            res += f"   [{'ĐẠT' if is_q_ok else 'KHÔNG ĐẠT'}] 1. Khả năng thoát lưu lượng : Q_thoát ({Q_cap:.1f} L/s) {'>=' if is_q_ok else '<'} Q_mưa ({Q_rain:.1f} L/s)\n"
            res += hd_check_str
            res += f"   [{'ĐẠT' if is_v_min_ok else 'CẢNH BÁO'}] 3. Vận tốc chống lắng (B.12): v ({V_thuc:.2f} m/s) {'>=' if is_v_min_ok else '<'} v_min ({v_min_allow:.2f} m/s)\n"
            res += f"   [{'ĐẠT' if is_v_max_ok else 'CẢNH BÁO'}] 4. Vận tốc chống xói (5.3.9): v ({V_thuc:.2f} m/s) {'<=' if is_v_max_ok else '>'} v_max ({v_max_allow:.2f} m/s)\n"
            res += "   -----------------------------------------------------------------\n"
            if status_all:
                res += "   🎯 KẾT LUẬN: TIẾT DIỆN VÀ ĐỘ DỐC ĐẢM BẢO YÊU CẦU TCVN 7957:2023."
            else:
                res += "   ⚠️ KẾT LUẬN: CHƯA ĐẠT. Vui lòng điều chỉnh kích thước tiết diện, độ đầy hoặc độ dốc i!"

            self.format_func(self.res_text, res)

        except ValueError as ex:
            messagebox.showerror("Lỗi số liệu (Tab 2)", f"Vui lòng kiểm tra lại dữ liệu nhập!\nChi tiết: {ex}")

    def copy_result(self):
        text = self.res_text.get(1.0, tk.END).strip()
        if text:
            self.clipboard_clear()
            self.clipboard_append(text)
            messagebox.showinfo("Đã sao chép", "Đã sao chép kết quả thoát nước mưa vào Clipboard!")

    def save_report(self):
        text = self.res_text.get(1.0, tk.END).strip()
        if not text:
            return
        f_path = filedialog.asksaveasfilename(defaultextension=".txt", filetypes=[("Text files", "*.txt")])
        if f_path:
            with open(f_path, "w", encoding="utf-8") as f:
                f.write(text)
            messagebox.showinfo("Thành công", "Đã lưu báo cáo thoát nước mưa thành công!")