# ==============================================================================
# File: tab4_tinh_khac.py
# Chức năng: Tính Đương lượng thiết bị vệ sinh (TCVN 4513) & Bể tự hoại 3 ngăn
# ==============================================================================
import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import math


class TabTinhKhac(ttk.Frame):
    def __init__(self, parent, shared_data, format_func, sync_callback=None):
        super().__init__(parent)
        self.shared_data = shared_data
        self.format_func = format_func
        self.sync_callback = sync_callback

        # Danh mục thiết bị và đương lượng chuẩn TCVN 4513:1988
        self.fixtures = {
            "Lavabo chậu rửa (0.33)": (0.33, "12"),
            "Tiểu nam treo (0.17)": (0.17, "8"),
            "Xí bệt két nước (0.50)": (0.50, "16"),
            "Vòi rửa sàn/sân (1.00)": (1.00, "4"),
            "Vòi tắm hương sen (0.67)": (0.67, "0"),
            "Chậu rửa bếp (1.00)": (1.00, "2"),
            "Bi-đê vệ sinh (0.35)": (0.35, "0"),
            "Máy giặt / Vòi đơn (1.00)": (1.00, "0")
        }
        self.entries_fixtures = {}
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

        # Cuộn chuột độc lập cho Tab 4
        self.canvas.bind("<Enter>", self._bind_mousewheel)
        self.canvas.bind("<Leave>", self._unbind_mousewheel)

        # Card 1: Bảng thiết bị vệ sinh
        f1 = ttk.LabelFrame(self.scrollable_frame, text=" 🚰 1. Thiết bị & Tính Đương Lượng (TCVN 4513) ", padding=12, style="Card.TLabelframe")
        f1.pack(fill="x", pady=(0, 12))

        grid_f = ttk.Frame(f1, style="CardInner.TFrame")
        grid_f.pack(fill="x", pady=(0, 6))
        grid_f.columnconfigure(0, weight=1)
        grid_f.columnconfigure(2, weight=1)

        row, col = 0, 0
        for name, (_, default_qty) in self.fixtures.items():
            ttk.Label(grid_f, text=f"{name}:", style="Card.TLabel", font=('Segoe UI', 8)).grid(
                row=row, column=col * 2, sticky="w", pady=3, padx=(0, 2)
            )
            ent = ttk.Entry(grid_f, width=5, justify="right")
            ent.insert(0, default_qty)
            ent.grid(row=row, column=col * 2 + 1, sticky="e", pady=3, padx=(0, 8))
            self.entries_fixtures[name] = ent
            row += 1
            if row > 3:
                row = 0
                col += 1

        ttk.Separator(f1).pack(fill='x', pady=8)

        params_f = ttk.Frame(f1, style="CardInner.TFrame")
        params_f.pack(fill="x")
        params_f.columnconfigure(0, weight=1)

        ttk.Label(params_f, text="Loại công trình (Điều 6.7):", style="Card.TLabel").grid(row=0, column=0, sticky="w", pady=4)
        self.cbo_btype = ttk.Combobox(
            params_f,
            values=["Trường học / Tập thể / BV (Mục 6.7b)", "Nhà ở / Hành chính (Mục 6.7a)"],
            state="readonly", width=25
        )
        self.cbo_btype.grid(row=0, column=1, sticky="e", pady=4)
        self.cbo_btype.current(0)
        self.cbo_btype.bind("<<ComboboxSelected>>", self.on_btype_change)

        self.ent_alpha = self.create_row(params_f, "Hệ số phụ thuộc (α):", "2.2", 1)
        self.ent_K = self.create_row(params_f, "Hệ số đồng thời (K):", "0.002", 2)
        self.ent_v_dl = self.create_row(params_f, "Vận tốc kinh tế ống cấp (m/s):", "1.2", 3)

        # Card 2: Bể tự hoại
        f2 = ttk.LabelFrame(self.scrollable_frame, text=" 🏢 2. Thể Tích Bể Tự Hoại 3 Ngăn (TCVN) ", padding=12, style="Card.TLabelframe")
        f2.pack(fill="x", pady=(0, 10))
        f2.columnconfigure(0, weight=1)

        self.ent_N_ng = self.create_row(f2, "Tổng số người sử dụng (N):", "380", 0)
        self.ent_q_tc = self.create_row(f2, "Tiêu chuẩn nước thải vào bể (L):", "20.0", 1)
        self.ent_ty_le_bth = self.create_row(f2, "Tỷ lệ nước thải vào bể tự hoại (%):", "100", 2)

        sync_frame = tk.Frame(f2, bg="#ffffff")
        sync_frame.grid(row=3, column=0, columnspan=2, sticky="ew", pady=(8, 2))

        self.lbl_sync_tab4 = tk.Label(
            sync_frame, text="✅ Tự động đồng bộ với Tab 1",
            bg="#ffffff", fg="#059669", font=('Segoe UI', 8, 'italic')
        )
        self.lbl_sync_tab4.pack(side="left")

        sync_btn = ttk.Button(
            sync_frame, text="🔄 Nhận số người từ Tab 1",
            command=lambda: self.update_info_from_tab1(silent=False), style="Primary.TButton"
        )
        sync_btn.pack(side="right")

        # ================= CỘT PHẢI =================
        right = ttk.Frame(container)
        right.pack(side="left", fill="both", expand=True)

        action_bar = ttk.Frame(right)
        action_bar.pack(fill="x", pady=(0, 10))

        ttk.Button(action_bar, text="⚡ THỰC HIỆN TÍNH TOÁN", command=self.calculate, style="Accent.TButton").pack(side="left", padx=(0, 8))
        ttk.Button(action_bar, text="📋 Sao chép báo cáo", command=self.copy_result, style="Outline.TButton").pack(side="left", padx=(0, 8))
        ttk.Button(action_bar, text="💾 Xuất file (.txt)", command=self.save_report, style="Outline.TButton").pack(side="left")

        # KPI Cards
        self.kpi_frame = ttk.Frame(right)
        self.kpi_frame.pack(fill="x", pady=(0, 10))

        self.card_n = self.create_kpi_card(self.kpi_frame, "TỔNG ĐƯƠNG LƯỢNG", "0.0", "N", "#0284c7")
        self.card_q_max = self.create_kpi_card(self.kpi_frame, "LƯU LƯỢNG ĐỈNH", "0.00", "L/s", "#0f766e")
        self.card_d_ong = self.create_kpi_card(self.kpi_frame, "ỐNG CẤP CHÍNH", "DN0", "Gợi ý chọn", "#7c3aed")
        self.card_w_be = self.create_kpi_card(self.kpi_frame, "BỂ TỰ HOẠI CHỌN", "0", "m³ thực tế", "#b45309")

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

    def create_row(self, parent, text, val, row):
        ttk.Label(parent, text=text, style="Card.TLabel").grid(column=0, row=row, sticky="w", pady=4, padx=(0, 8))
        entry = ttk.Entry(parent, width=12, justify="right")
        entry.insert(0, val)
        entry.grid(column=1, row=row, padx=4, pady=4, sticky="e")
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

    def on_btype_change(self, event):
        if "6.7b" in self.cbo_btype.get():
            self.ent_alpha.delete(0, tk.END); self.ent_alpha.insert(0, "2.2")
            self.ent_K.delete(0, tk.END); self.ent_K.insert(0, "0.002")
        else:
            self.ent_alpha.delete(0, tk.END); self.ent_alpha.insert(0, "1.5")
            self.ent_K.delete(0, tk.END); self.ent_K.insert(0, "0.0015")
        self.calculate()

    def update_info_from_tab1(self, silent=True):
        """Đồng bộ số người và tiêu chuẩn nước từ Tab 1 không gây gián đoạn bằng Popup"""
        n_total = self.shared_data.get("N_total", 380)
        q_tc = self.shared_data.get("q_tc_avg", 20.0)

        self.ent_N_ng.delete(0, tk.END)
        self.ent_N_ng.insert(0, str(int(n_total)))

        self.ent_q_tc.delete(0, tk.END)
        self.ent_q_tc.insert(0, f"{q_tc:.1f}")

        self.lbl_sync_tab4.config(text=f"✅ Đã đồng bộ Tab 1: N = {int(n_total)} người, q = {q_tc:.1f} L")
        self.calculate()
        if not silent:
            messagebox.showinfo("Đồng bộ thành công", f"Đã nhận từ Tab 1:\n• Số người N = {int(n_total)}\n• Tiêu chuẩn nước = {q_tc:.1f} L/người.ngđ")

    def get_standard_pipe(self, d_mm):
        standards = [20, 25, 32, 40, 50, 65, 80, 100, 125, 150]
        for s in standards:
            if s >= d_mm:
                return f"DN{s}"
        return f"DN{int(d_mm)}"

    def calculate(self):
        try:
            total_N = 0.0
            detail_str = ""
            for name, ent in self.entries_fixtures.items():
                qty = float(ent.get())
                if qty > 0:
                    eq_val = self.fixtures[name][0]
                    sub_total = qty * eq_val
                    total_N += sub_total
                    short_name = name.split(" (")[0]
                    detail_str += f"     + {int(qty):3d} thiết bị x {short_name:<22} (N_i={eq_val:.2f}) = {sub_total:.2f}\n"

            a_val = float(self.ent_alpha.get())
            K = float(self.ent_K.get())
            v = float(self.ent_v_dl.get())
            btype = self.cbo_btype.get()

            if a_val <= 0 or v <= 0:
                raise ValueError("Hệ số α và vận tốc v phải lớn hơn 0!")

            # Sửa lỗi logic TCVN 4513:1988 Điều 6.7: + K*N nằm ngoài căn/lũy thừa
            if total_N > 0:
                if "6.7b" in btype:
                    # Trường học, bệnh viện, nhà tập thể: q = 0.2 * N^(1/a) + K*N
                    q_ls = 0.2 * math.pow(total_N, 1.0 / a_val) + (K * total_N)
                    formula_str = f"q = 0.2 x N^(1/α) + K x N = 0.2 x ({total_N:.2f})^(1/{a_val}) + {K} x {total_N:.2f}"
                else:
                    # Nhà ở, công trình hành chính: q = 0.2 * a * sqrt(N) + K*N
                    q_ls = 0.2 * a_val * math.sqrt(total_N) + (K * total_N)
                    formula_str = f"q = 0.2 x α x sqrt(N) + K x N = 0.2 x {a_val} x sqrt({total_N:.2f}) + {K} x {total_N:.2f}"
            else:
                q_ls = 0.0
                formula_str = "Chưa nhập số lượng thiết bị (N = 0)"

            # Lưu vào shared_data để Tab 3 có thể sử dụng
            self.shared_data["q_duong_luong_ls"] = q_ls

            q_m3s = q_ls / 1000.0
            D_mm = (math.sqrt((4.0 * q_m3s) / (math.pi * v)) * 1000.0) if q_m3s > 0 else 0.0
            pipe_sugg = self.get_standard_pipe(D_mm) if D_mm > 0 else "---"

            # 2. Tính Bể tự hoại 3 ngăn
            N_ng = float(self.ent_N_ng.get())
            q_tc = float(self.ent_q_tc.get())
            ty_le = float(self.ent_ty_le_bth.get()) / 100.0
            Q_khoi = (N_ng * q_tc * ty_le) / 1000.0

            if Q_khoi <= 5.5:
                W_uot = 1.5 * Q_khoi
                case_str = "Q_thải ≤ 5.5 m³/ngày (Thời gian lưu nước & lắng cặn tiêu chuẩn)"
                calc_W_str = f"W_ướt = 1.5 x Q_thải = 1.5 x {Q_khoi:.3f} = {W_uot:.2f} m³"
            else:
                W_uot = 0.75 * Q_khoi + 4.25
                case_str = "Q_thải > 5.5 m³/ngày (Công trình công cộng / Trường học đông người)"
                calc_W_str = f"W_ướt = 0.75 x Q_thải + 4.25 = 0.75 x {Q_khoi:.3f} + 4.25 = {W_uot:.2f} m³"

            W_tong = 1.20 * W_uot  # Cộng 20% thể tích lưu không (lớp váng bọt nổi trên mặt)
            W_chon = math.ceil(W_tong)

            # Cập nhật KPI Cards
            self.card_n.config(text=f"{total_N:.2f}")
            self.card_q_max.config(text=f"{q_ls:.2f}")
            self.card_d_ong.config(text=f"{pipe_sugg}")
            self.card_w_be.config(text=f"{W_chon} m³")

            # Xuất báo cáo
            res = "=" * 68 + "\n"
            res += "       BÁO CÁO TÍNH TOÁN ĐƯƠNG LƯỢNG & DUNG TÍCH BỂ TỰ HOẠI\n"
            res += "=" * 68 + "\n\n"

            res += "1. TÍNH LƯU LƯỢNG NƯỚC CẤP THEO ĐƯƠNG LƯỢNG (TCVN 4513:1988 - ĐIỀU 6.7):\n"
            res += f"   • Phân loại công trình áp dụng : {btype}\n"
            if detail_str:
                res += "   • Bảng thống kê thiết bị vệ sinh:\n" + detail_str
            res += f"   • Tổng đương lượng tích lũy    : N = {total_N:.2f}\n"
            res += f"   • Công thức tính toán          : {formula_str}\n"
            res += f"   ==> LƯU LƯỢNG ĐỈNH TÍNH TOÁN (q_c) : {q_ls:.3f} L/s ({q_ls*3.6:.2f} m³/h)\n"
            res += f"   • Đường kính ống cấp chính (v = {v} m/s): d_tt = {D_mm:.1f} mm ==> Chọn ống: {pipe_sugg}\n\n"

            res += "2. TÍNH TOÁN DUNG TÍCH BỂ TỰ HOẠI 3 NGĂN (TCVN):\n"
            res += f"   • Quy mô người sử dụng         : N = {int(N_ng)} người\n"
            res += f"   • Định mức thải phân tiểu      : q = {q_tc} L/người.ngày (Tỷ lệ thu gom: {ty_le*100:.0f}%)\n"
            res += f"   • Lưu lượng nước thải vào bể   : Q_thải = ({int(N_ng)} x {q_tc} x {ty_le:.2f}) / 1000 = {Q_khoi:.3f} m³/ngày\n"
            res += f"   • Trường hợp áp dụng           : {case_str}\n"
            res += f"   • Thể tích hữu ích (Vùng ướt)  : {calc_W_str}\n"
            res += f"   • Tổng dung tích bể (Kể cả 20% chiều cao lưu không chứa bọt khí):\n"
            res += f"     W_tổng = 1.20 x W_ướt = 1.20 x {W_uot:.2f} = {W_tong:.2f} m³\n"
            res += "   -----------------------------------------------------------------\n"
            res += f"   🎯 QUY CÁCH CHỌN BỂ TỰ HOẠI THỰC TẾ: V_bể ≥ {W_chon} m³\n"
            res += f"      • Ngăn chứa (50% V) : ~ {W_chon*0.50:.1f} m³\n"
            res += f"      • Ngăn lắng (25% V) : ~ {W_chon*0.25:.1f} m³\n"
            res += f"      • Ngăn lọc  (25% V) : ~ {W_chon*0.25:.1f} m³"

            self.format_func(self.res_text, res)

            if self.sync_callback:
                self.sync_callback()

        except ValueError as ex:
            messagebox.showerror("Lỗi số liệu (Tab 4)", f"Vui lòng kiểm tra lại dữ liệu số!\nChi tiết: {ex}")

    def copy_result(self):
        text = self.res_text.get(1.0, tk.END).strip()
        if text:
            self.clipboard_clear()
            self.clipboard_append(text)
            messagebox.showinfo("Đã sao chép", "Đã sao chép kết quả vào Clipboard!")

    def save_report(self):
        text = self.res_text.get(1.0, tk.END).strip()
        if not text:
            return
        f_path = filedialog.asksaveasfilename(defaultextension=".txt", filetypes=[("Text files", "*.txt")])
        if f_path:
            with open(f_path, "w", encoding="utf-8") as f:
                f.write(text)
            messagebox.showinfo("Thành công", "Đã lưu báo cáo thành công!")