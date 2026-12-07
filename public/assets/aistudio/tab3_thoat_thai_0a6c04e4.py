# ==============================================================================
# File: tab3_thoat_thai.py
# Chức năng: Tính toán & Kiểm toán Thủy lực Ống thoát nước thải (TCVN 4474:1987)
# ==============================================================================
import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import math


class TabThoatThai(ttk.Frame):
    def __init__(self, parent, shared_data, format_func):
        super().__init__(parent)
        self.shared_data = shared_data
        self.format_func = format_func
        self.setup_ui()

    def setup_ui(self):
        container = ttk.Frame(self)
        container.pack(fill="both", expand=True, padx=10, pady=10)

        # ================= CỘT TRÁI =================
        left = ttk.Frame(container, width=465)
        left.pack(side="left", fill="y", padx=(0, 14))
        left.pack_propagate(False)

        # Banner đồng bộ dữ liệu
        self.sync_frame = tk.Frame(left, bg="#eff6ff", bd=1, relief="solid", highlightbackground="#bfdbfe")
        self.sync_frame.pack(fill="x", pady=(0, 12))

        self.lbl_sync_status = tk.Label(
            self.sync_frame, text="ℹ️ Đồng bộ tự động Q_sh (Tab 1) hoặc q_c (Tab 4)",
            bg="#eff6ff", fg="#1e40af", font=('Segoe UI', 8, 'bold'), padx=8, pady=7
        )
        self.lbl_sync_status.pack(side="left", fill="x", expand=True)

        btn_sync = ttk.Button(
            self.sync_frame, text="🔄 Lấy từ Tab 1 & 4",
            command=lambda: self.update_info_from_tab1(silent=False), style="Primary.TButton"
        )
        btn_sync.pack(side="right", padx=6, pady=4)

        # Card 1: Lưu lượng thải
        f1 = ttk.LabelFrame(left, text=" 🚽 1. Lưu lượng nước thải tính toán (TCVN 4474) ", padding=12, style="Card.TLabelframe")
        f1.pack(fill="x", pady=(0, 12))
        f1.columnconfigure(0, weight=1)

        ttk.Label(f1, text="Phương pháp xác định q_c:", style="Card.TLabel").grid(row=0, column=0, sticky="w", pady=4)
        self.cbo_method = ttk.Combobox(
            f1, values=["Theo Q_sh ngày (Tab 1)", "Theo Đương lượng (Tab 4)"],
            state="readonly", width=22
        )
        self.cbo_method.grid(row=0, column=1, columnspan=2, sticky="e", pady=4)
        self.cbo_method.current(0)
        self.cbo_method.bind("<<ComboboxSelected>>", lambda e: self.calculate())

        self.ent_q_sh = self.create_row(f1, "Lưu lượng SH ngày (Q_sh):", "7.60", "m³/ngày", 1)
        self.ent_k_h = self.create_row(f1, "Hệ số không điều hòa (K_h):", "2.5", "(-)", 2)
        self.ent_q_dl = self.create_row(f1, "Lưu lượng đỉnh ĐL (q_c_đl):", "1.25", "L/s", 3)
        self.ent_q_dc = self.create_row(f1, "Dụng cụ xả lớn nhất (q_dc):", "1.60", "L/s", 4)

        # Card 2: Ống uPVC
        f2 = ttk.LabelFrame(left, text=" 🔬 2. Quy cách & Thủy lực ống thoát uPVC ", padding=12, style="Card.TLabelframe")
        f2.pack(fill="x")
        f2.columnconfigure(0, weight=1)

        self.ent_D_out = self.create_row(f2, "Đường kính danh nghĩa (DN):", "160", "mm", 0)
        self.ent_D_in = self.create_row(f2, "Đường kính trong thực tế (d):", "150", "mm", 1)
        self.ent_i = self.create_row(f2, "Độ dốc đặt ống (i):", "1.0", "%", 2)
        self.ent_h_D = self.create_row(f2, "Độ đầy kiểm tra (h/d):", "0.60", "(-)", 3)
        self.ent_n = self.create_row(f2, "Độ nhám ống nhựa (n):", "0.010", "(-)", 4)

        # ================= CỘT PHẢI =================
        right = ttk.Frame(container)
        right.pack(side="left", fill="both", expand=True)

        action_bar = ttk.Frame(right)
        action_bar.pack(fill="x", pady=(0, 10))

        ttk.Button(action_bar, text="⚡ KIỂM TOÁN THOÁT THẢI", command=self.calculate, style="Accent.TButton").pack(side="left", padx=(0, 8))
        ttk.Button(action_bar, text="📋 Sao chép báo cáo", command=self.copy_result, style="Outline.TButton").pack(side="left", padx=(0, 8))
        ttk.Button(action_bar, text="💾 Xuất file (.txt)", command=self.save_report, style="Outline.TButton").pack(side="left")

        # KPI Cards
        self.kpi_frame = ttk.Frame(right)
        self.kpi_frame.pack(fill="x", pady=(0, 10))

        self.card_q_tt = self.create_kpi_card(self.kpi_frame, "Q THẢI TÍNH TOÁN", "0.00", "L/s", "#0284c7")
        self.card_q_pipe = self.create_kpi_card(self.kpi_frame, "KHẢ NĂNG THOÁT", "0.00", "L/s", "#0f766e")
        self.card_vel = self.create_kpi_card(self.kpi_frame, "VẬN TỐC DÒNG", "0.00", "m/s", "#7c3aed")
        self.card_status = self.create_kpi_card(self.kpi_frame, "KIỂM ĐỊNH KỸ THUẬT", "CHƯA TÍNH", "TCVN 4474", "#475569")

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

    def update_info_from_tab1(self, silent=True):
        q_sh = self.shared_data.get("Q_sh_day_total", 7.60)
        q_dl = self.shared_data.get("q_duong_luong_ls", 0.0)

        self.ent_q_sh.delete(0, tk.END)
        self.ent_q_sh.insert(0, f"{q_sh:.3f}")

        if q_dl > 0:
            self.ent_q_dl.delete(0, tk.END)
            self.ent_q_dl.insert(0, f"{q_dl:.3f}")

        self.lbl_sync_status.config(text=f"✅ Đã đồng bộ: Q_sh = {q_sh:.2f} m³/ngđ | q_đl = {q_dl:.2f} L/s", fg="#059669")
        self.calculate()

    def update_q_from_tab4(self, silent=True):
        q_dl = self.shared_data.get("q_duong_luong_ls", 0.0)
        if q_dl > 0:
            self.ent_q_dl.delete(0, tk.END)
            self.ent_q_dl.insert(0, f"{q_dl:.3f}")
            self.lbl_sync_status.config(text=f"✅ Đã cập nhật q_c đương lượng = {q_dl:.2f} L/s từ Tab 4", fg="#059669")
            self.calculate()

    def calculate(self):
        try:
            Q_sh_ngd = float(self.ent_q_sh.get())
            k_h = float(self.ent_k_h.get())
            q_dl = float(self.ent_q_dl.get())
            q_dc = float(self.ent_q_dc.get())

            method = self.cbo_method.get()
            if method == "Theo Q_sh ngày (Tab 1)":
                qc = (Q_sh_ngd * 1000.0 / 86400.0) * k_h
                qc_explain = f"q_c = (Q_sh x 1000 / 86400) x K_h = ({Q_sh_ngd:.3f} x 1000 / 86400) x {k_h} = {qc:.3f} L/s"
            else:
                qc = q_dl
                qc_explain = f"q_c = Lưu lượng tính theo đương lượng cấp nước (Tab 4) = {qc:.3f} L/s"

            Q_th_tt = qc + q_dc

            D_out = self.ent_D_out.get()
            D_in_mm = float(self.ent_D_in.get())
            D_m = D_in_mm / 1000.0
            i_percent = float(self.ent_i.get())
            i = i_percent / 100.0
            n_val = float(self.ent_n.get())
            h_D = float(self.ent_h_D.get())

            if h_D <= 0 or h_D > 1.0:
                raise ValueError("Độ đầy h/d phải nằm trong khoảng (0, 1.0]!")
            if D_m <= 0 or i <= 0 or n_val <= 0:
                raise ValueError("Đường kính d, độ dốc i và độ nhám n phải lớn hơn 0!")

            cos_val = 1.0 - 2.0 * h_D
            theta = 2.0 * math.acos(max(-1.0, min(1.0, cos_val)))
            omega = ((D_m ** 2) / 8.0) * (theta - math.sin(theta))
            p_wet = (D_m / 2.0) * theta
            R = omega / p_wet if p_wet > 0 else 0

            C_chezy = (1.0 / n_val) * (R ** (1.0 / 6.0)) if R > 0 else 0
            V_thuc = C_chezy * math.sqrt(R * i) if (R > 0 and i > 0) else 0
            Q_cap = V_thuc * omega * 1000.0

            # Tiêu chuẩn TCVN 4474:1987 & TCVN 7957:2008
            max_hd_allowed = 0.60 if D_in_mm <= 200 else 0.70
            is_q_ok = Q_cap >= Q_th_tt
            is_v_clean_ok = 0.70 <= V_thuc <= 4.00  # Vận tốc tự làm sạch >= 0.7m/s, ống nhựa <= 4.0m/s
            is_h_d_ok = h_D <= max_hd_allowed

            status_all = is_q_ok and is_v_clean_ok and is_h_d_ok

            self.card_q_tt.config(text=f"{Q_th_tt:.2f}")
            self.card_q_pipe.config(text=f"{Q_cap:.2f}")
            self.card_vel.config(text=f"{V_thuc:.2f}")

            if status_all:
                self.card_status.config(text="ĐẠT TIÊU CHUẨN", fg="#059669")
            else:
                self.card_status.config(text="CHƯA ĐẠT CHUẨN", fg="#dc2626")

            # Xuất báo cáo
            res = "=" * 68 + "\n"
            res += "       KIỂM TOÁN THỦY LỰC THOÁT NƯỚC THẢI (TCVN 4474:1987)\n"
            res += "=" * 68 + "\n\n"

            res += "1. TÍNH TOÁN LƯU LƯỢNG NƯỚC THẢI THIẾT KẾ:\n"
            res += f"   • Phương pháp xác định q_c : {method}\n"
            res += f"   • {qc_explain}\n"
            res += f"   • Lưu lượng dụng cụ vệ sinh xả lớn nhất: q_dc = {q_dc:.2f} L/s (Xí bệt)\n"
            res += f"   ==> LƯU LƯỢNG THẢI TÍNH TOÁN: q_th = q_c + q_dc = {Q_th_tt:.3f} L/s\n\n"

            res += f"2. KIỂM TOÁN THỦY LỰC ỐNG NHỰA uPVC DN{D_out} (d_trong = {int(D_in_mm)} mm):\n"
            res += f"   • Độ dốc lắp đặt ống     : i = {i_percent}% (i = {i:.4f})\n"
            res += f"   • Độ đầy kiểm tra        : h/d = {h_D:.2f} (Góc ướt ở tâm θ = {math.degrees(theta):.1f}°)\n"
            res += f"   • Diện tích mặt cắt ướt  : ω = {omega:.4f} m²\n"
            res += f"   • Bán kính thủy lực      : R = {R:.4f} m\n"
            res += f"   • Vận tốc dòng chảy      : V = {V_thuc:.2f} m/s\n"
            res += f"   ==> KHẢ NĂNG THOÁT CỦA ỐNG (Q_ống) : {Q_cap:.2f} L/s\n\n"

            res += "3. ĐÁNH GIÁ ĐIỀU KIỆN KỸ THUẬT (TCVN 4474:1987):\n"
            res += f"   [{'ĐẠT' if is_q_ok else 'KHÔNG ĐẠT'}] 1. Công suất thoát nước : Q_ống ({Q_cap:.2f} L/s) {'>=' if is_q_ok else '<'} q_th ({Q_th_tt:.2f} L/s)\n"
            res += f"   [{'ĐẠT' if is_v_clean_ok else 'CẢNH BÁO'}] 2. Vận tốc tự làm sạch  : V = {V_thuc:.2f} m/s (Yêu cầu: 0.70 ≤ V ≤ 4.00 m/s)\n"
            res += f"   [{'ĐẠT' if is_h_d_ok else 'CẢNH BÁO'}] 3. Giới hạn độ đầy h/d  : {h_D:.2f} {'<=' if is_h_d_ok else '>'} {max_hd_allowed:.2f} (Quy định cho ống d={int(D_in_mm)}mm)\n"
            res += "   -----------------------------------------------------------------\n"
            if status_all:
                res += "   🎯 KẾT LUẬN: TUYẾN ỐNG THOÁT NƯỚC THẢI ĐẠT MỌI CHỈ TIÊU KỸ THUẬT."
            else:
                res += "   ⚠️ KẾT LUẬN: CẦN TĂNG ĐỘ DỐC i HOẶC TĂNG ĐƯỜNG KÍNH ỐNG uPVC!"

            self.format_func(self.res_text, res)

        except ValueError as ex:
            messagebox.showerror("Lỗi dữ liệu (Tab 3)", f"Vui lòng kiểm tra lại thông số đầu vào!\nChi tiết: {ex}")

    def copy_result(self):
        text = self.res_text.get(1.0, tk.END).strip()
        if text:
            self.clipboard_clear()
            self.clipboard_append(text)
            messagebox.showinfo("Đã sao chép", "Đã sao chép kết quả thoát nước thải vào Clipboard!")

    def save_report(self):
        text = self.res_text.get(1.0, tk.END).strip()
        if not text:
            return
        f_path = filedialog.asksaveasfilename(defaultextension=".txt", filetypes=[("Text files", "*.txt")])
        if f_path:
            with open(f_path, "w", encoding="utf-8") as f:
                f.write(text)
            messagebox.showinfo("Thành công", "Đã lưu báo cáo kỹ thuật thành công!")