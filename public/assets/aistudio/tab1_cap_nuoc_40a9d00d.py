# ==============================================================================
# File: tab1_cap_nuoc.py
# Chức năng: Tính toán Cấp nước theo loại công trình (TCVN 4513:1988),
#            Tưới rửa (3h/24h), Bể chứa & Trạm bơm đẩy mái
# ==============================================================================
import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import math


class TabCapNuoc(ttk.Frame):
    def __init__(self, parent, shared_data, format_func, update_callback=None):
        super().__init__(parent)
        self.shared_data = shared_data
        self.format_func = format_func
        self.update_callback = update_callback

        # Cơ sở dữ liệu định mức dùng nước theo TCVN 4513:1988 (Bảng 1 & Bảng 2)
        self.building_presets = {
            "1. Trường học (Phổ thông / Bán trú)": [
                ("Giáo viên / Cán bộ", "20", "người", "20", "L/ng.ngđ"),
                ("Học sinh", "360", "người", "20", "L/ng.ngđ"),
                ("Nhân viên phục vụ / Bảo vệ", "0", "người", "25", "L/ng.ngđ")
            ],
            "2. Trường Mầm non / Mẫu giáo (Bán trú)": [
                ("Giáo viên / Bảo mẫu", "25", "người", "25", "L/ng.ngđ"),
                ("Trẻ em (Bán trú có ăn, tắm)", "200", "cháu", "75", "L/cháu.ngđ"),
                ("Trẻ em (Học theo ca, không ăn)", "0", "cháu", "25", "L/cháu.ngđ")
            ],
            "3. Trường Nội trú / Ký túc xá": [
                ("Học sinh / SV nội trú", "300", "người", "100", "L/ng.ngđ"),
                ("Giảng viên / Cán bộ quản lý", "30", "người", "25", "L/ng.ngđ"),
                ("Học sinh / SV ngoại trú", "100", "người", "20", "L/ng.ngđ")
            ],
            "4. Nhà ở Chung cư / Khu dân cư": [
                ("Cư dân sinh sống", "400", "người", "200", "L/ng.ngđ"),
                ("Nhân viên BQL / Bảo vệ", "15", "người", "25", "L/ng.ca"),
                ("Khách thương mại / Dịch vụ", "50", "lượt", "15", "L/lượt.ngđ")
            ],
            "5. Văn phòng / Trụ sở hành chính": [
                ("Cán bộ / Nhân viên văn phòng", "150", "người", "20", "L/ng.ngđ"),
                ("Khách đến liên hệ công tác", "50", "lượt", "10", "L/lượt.ngđ"),
                ("Nhân viên bảo vệ / Tạp vụ", "10", "người", "25", "L/ng.ca")
            ],
            "6. Nhà máy / Xưởng công nghiệp": [
                ("Công nhân phân xưởng thường", "200", "người", "25", "L/ng.ca"),
                ("Công nhân phân xưởng nóng", "50", "người", "45", "L/ng.ca"),
                ("Nhân viên khối văn phòng", "30", "người", "20", "L/ng.ca")
            ],
            "7. Bệnh viện / Cơ sở y tế": [
                ("Bệnh nhân nội trú", "150", "giường", "250", "L/giường.ngđ"),
                ("Y bác sĩ / Nhân viên y tế", "40", "người", "40", "L/ng.ca"),
                ("Bệnh nhân khám ngoại trú", "200", "lượt", "15", "L/lượt.ngđ")
            ],
            "8. Khách sạn / Khu nghỉ dưỡng": [
                ("Khách lưu trú", "120", "giường", "250", "L/giường.ngđ"),
                ("Nhân viên phục vụ / Vận hành", "30", "người", "25", "L/ng.ca"),
                ("Khách hội nghị / Nhà hàng", "50", "suất", "20", "L/suất.ngđ")
            ],
            "9. Nhà hàng / Nhà ăn tập thể": [
                ("Thực khách ăn uống tại chỗ", "300", "suất", "16", "L/suất"),
                ("Nhân viên bếp & Phục vụ", "20", "người", "25", "L/ng.ca"),
                ("Khách mua mang về / Giải khát", "50", "suất", "4", "L/suất")
            ]
        }

        self.setup_ui()

    def setup_ui(self):
        container = ttk.Frame(self)
        container.pack(fill="both", expand=True, padx=10, pady=10)

        # ================= CỘT TRÁI (CÓ THANH CUỘN) =================
        left_container = ttk.Frame(container, width=480)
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

        # Cuộn chuột mượt độc lập cho Tab 1
        self.canvas.bind("<Enter>", self._bind_mousewheel)
        self.canvas.bind("<Leave>", self._unbind_mousewheel)

        # Card 1: Nhu cầu dùng nước theo loại công trình (TCVN 4513:1988)
        f1 = ttk.LabelFrame(
            self.scrollable_frame,
            text=" 💧 1. Nhu cầu dùng nước (TCVN 4513:1988) ",
            padding=12, style="Card.TLabelframe"
        )
        f1.pack(fill="x", pady=(0, 12))
        f1.columnconfigure(0, weight=1)

        # Combobox chọn loại công trình
        ttk.Label(f1, text="Loại hình công trình:", font=("Segoe UI", 9, "bold"), foreground="#0284c7", background="#ffffff").grid(
            row=0, column=0, sticky="w", pady=(0, 6)
        )
        self.cbo_building = ttk.Combobox(
            f1, values=list(self.building_presets.keys()),
            state="readonly", width=28
        )
        self.cbo_building.grid(row=0, column=1, columnspan=2, sticky="e", pady=(0, 6))
        self.cbo_building.current(0)
        self.cbo_building.bind("<<ComboboxSelected>>", self.on_building_change)

        ttk.Separator(f1).grid(row=1, column=0, columnspan=3, sticky='ew', pady=(2, 6))

        # Nhóm đối tượng 1
        self.lbl_n1, self.ent_n1, self.lbl_u_n1 = self.create_dynamic_row(f1, "SL Giáo viên / Cán bộ:", "20", "người", 2)
        self.lbl_q1, self.ent_q1, self.lbl_u_q1 = self.create_dynamic_row(f1, "TC nước Giáo viên / Cán bộ:", "20", "L/ng.ngđ", 3)

        # Nhóm đối tượng 2
        self.lbl_n2, self.ent_n2, self.lbl_u_n2 = self.create_dynamic_row(f1, "SL Học sinh:", "360", "người", 4)
        self.lbl_q2, self.ent_q2, self.lbl_u_q2 = self.create_dynamic_row(f1, "TC nước Học sinh:", "20", "L/ng.ngđ", 5)

        # Nhóm đối tượng 3 (Phụ trợ / Mở rộng)
        self.lbl_n3, self.ent_n3, self.lbl_u_n3 = self.create_dynamic_row(f1, "SL Nhân viên phục vụ / Bảo vệ:", "0", "người", 6)
        self.lbl_q3, self.ent_q3, self.lbl_u_q3 = self.create_dynamic_row(f1, "TC nước NV phục vụ / Bảo vệ:", "25", "L/ng.ngđ", 7)

        ttk.Separator(f1).grid(row=8, column=0, columnspan=3, sticky='ew', pady=8)

        # Thông số tưới cây & rửa đường
        self.ent_time_tuoi = self.create_row(f1, "Thời gian tưới/rửa (T):", "3.0", "giờ/ngày", 9)
        self.ent_area_tree = self.create_row(f1, "Diện tích tưới cây:", "1819.79", "m²", 10)
        self.ent_q_tree = self.create_row(f1, "TC tưới cây:", "3.0", "L/m²", 11)
        self.ent_area_road = self.create_row(f1, "Diện tích rửa đường:", "2366.31", "m²", 12)
        self.ent_q_road = self.create_row(f1, "TC rửa đường:", "0.5", "L/m²", 13)

        # Card 2: Thông số Bể & Trạm bơm
        f2 = ttk.LabelFrame(
            self.scrollable_frame,
            text=" 🏗️ 2. Bể chứa & Trạm bơm đẩy mái ",
            padding=12, style="Card.TLabelframe"
        )
        f2.pack(fill="x", pady=(0, 10))
        f2.columnconfigure(0, weight=1)

        self.ent_w_cc = self.create_row(f2, "Dung tích PCCC (Wcc):", "72.0", "m³", 0)
        self.ent_h_hh = self.create_row(f2, "Chiều cao hình học (Hhh):", "12.0", "m", 1)
        self.ent_h_td = self.create_row(f2, "Áp lực tự do đỉnh (Htd):", "10.0", "m", 2)
        self.ent_t_bom = self.create_row(f2, "Thời gian bơm lên két:", "2.0", "giờ", 3)
        self.ent_v_bom = self.create_row(f2, "Vận tốc kinh tế (v):", "1.2", "m/s", 4)

        ttk.Separator(f2).grid(row=5, column=0, columnspan=3, sticky='ew', pady=8)

        self.ent_L_ong = self.create_row(f2, "Chiều dài ống đẩy (L):", "25.0", "m", 6)
        self.ent_C_H = self.create_row(f2, "Độ nhám Hazen-Williams:", "130", "(-)", 7)
        self.ent_D_ong = self.create_row(f2, "Đường kính ống chọn:", "65", "mm", 8)

        # ================= CỘT PHẢI (KẾT QUẢ & KPI) =================
        right = ttk.Frame(container)
        right.pack(side="left", fill="both", expand=True)

        # Action Bar
        action_bar = ttk.Frame(right)
        action_bar.pack(fill="x", pady=(0, 10))

        ttk.Button(action_bar, text="⚡ TÍNH TOÁN CẤP NƯỚC", command=self.calculate, style="Accent.TButton").pack(side="left", padx=(0, 8))
        ttk.Button(action_bar, text="📋 Sao chép kết quả", command=self.copy_result, style="Outline.TButton").pack(side="left", padx=(0, 8))
        ttk.Button(action_bar, text="💾 Lưu báo cáo (.txt)", command=self.save_report, style="Outline.TButton").pack(side="left")

        # KPI Quick Cards
        self.kpi_frame = ttk.Frame(right)
        self.kpi_frame.pack(fill="x", pady=(0, 10))

        self.card_q = self.create_kpi_card(self.kpi_frame, "TỔNG Q DÙNG NƯỚC", "0.00", "m³/ngày", "#0284c7")
        self.card_w_ngam = self.create_kpi_card(self.kpi_frame, "BỂ NGẦM CHỌN", "0", "m³", "#0f766e")
        self.card_w_mai = self.create_kpi_card(self.kpi_frame, "BỂ MÁI CHỌN", "0", "m³", "#7c3aed")
        self.card_pump = self.create_kpi_card(self.kpi_frame, "BƠM CẤP (Q - H)", "0m³/h - 0m", "Cột áp H", "#b45309")

        # Khung Text kết quả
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
        entry = ttk.Entry(parent, width=10, justify="right")
        entry.insert(0, default_val)
        entry.grid(column=1, row=row, padx=4, pady=4, sticky="e")
        unit_lbl = ttk.Label(parent, text=unit, style="Unit.TLabel", width=11)
        unit_lbl.grid(column=2, row=row, sticky="w", padx=(4, 0))
        return entry

    def create_dynamic_row(self, parent, text, default_val, unit, row):
        lbl = ttk.Label(parent, text=text, style="Card.TLabel")
        lbl.grid(column=0, row=row, sticky="w", pady=3, padx=(0, 6))
        entry = ttk.Entry(parent, width=10, justify="right")
        entry.insert(0, default_val)
        entry.grid(column=1, row=row, padx=4, pady=3, sticky="e")
        unit_lbl = ttk.Label(parent, text=unit, style="Unit.TLabel", width=11)
        unit_lbl.grid(column=2, row=row, sticky="w", padx=(4, 0))
        return lbl, entry, unit_lbl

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

    def on_building_change(self, event=None):
        b_type = self.cbo_building.get()
        if b_type not in self.building_presets:
            return

        presets = self.building_presets[b_type]
        ui_groups = [
            (self.lbl_n1, self.ent_n1, self.lbl_u_n1, self.lbl_q1, self.ent_q1, self.lbl_u_q1),
            (self.lbl_n2, self.ent_n2, self.lbl_u_n2, self.lbl_q2, self.ent_q2, self.lbl_u_q2),
            (self.lbl_n3, self.ent_n3, self.lbl_u_n3, self.lbl_q3, self.ent_q3, self.lbl_u_q3),
        ]

        for idx, (role_name, def_n, u_n, def_q, u_q) in enumerate(presets):
            lbl_n, ent_n, lbl_un, lbl_q, ent_q, lbl_uq = ui_groups[idx]
            lbl_n.config(text=f"SL {role_name}:")
            lbl_un.config(text=u_n)
            ent_n.delete(0, tk.END)
            ent_n.insert(0, def_n)

            lbl_q.config(text=f"TC {role_name}:")
            lbl_uq.config(text=u_q)
            ent_q.delete(0, tk.END)
            ent_q.insert(0, def_q)

        self.calculate()

    def calculate(self):
        try:
            b_type = self.cbo_building.get()
            presets = self.building_presets.get(b_type, self.building_presets["1. Trường học (Phổ thông / Bán trú)"])

            n1 = float(self.ent_n1.get())
            q1 = float(self.ent_q1.get())
            n2 = float(self.ent_n2.get())
            q2 = float(self.ent_q2.get())
            n3 = float(self.ent_n3.get())
            q3 = float(self.ent_q3.get())

            # 1. Tính Q sinh hoạt theo từng đối tượng của loại công trình
            q1_ngd = (n1 * q1) / 1000.0
            q2_ngd = (n2 * q2) / 1000.0
            q3_ngd = (n3 * q3) / 1000.0
            q_sh_ngd = q1_ngd + q2_ngd + q3_ngd

            # 2. Tính Q tưới & rửa theo tỷ lệ thời gian (time_tuoi / 24.0) - Mặc định 3 giờ/ngày
            f_tree = float(self.ent_area_tree.get())
            q_tree = float(self.ent_q_tree.get())
            f_road = float(self.ent_area_road.get())
            q_road = float(self.ent_q_road.get())
            time_tuoi = float(self.ent_time_tuoi.get())

            if time_tuoi < 0 or time_tuoi > 24:
                raise ValueError("Thời gian tưới/rửa (T) phải nằm trong khoảng từ 0 đến 24 giờ!")

            q_tuoi_day = (f_tree * q_tree / 1000.0) * (time_tuoi / 24.0)
            q_rua_day = (f_road * q_road / 1000.0) * (time_tuoi / 24.0)
            q_tuoi_rua = q_tuoi_day + q_rua_day

            total_use_day = q_sh_ngd + q_tuoi_rua

            # 3. Thể tích bể chứa
            w_dh = 0.75 * q_sh_ngd
            w_cc = float(self.ent_w_cc.get())
            w_be_ngam = w_cc + w_dh
            w_be_ngam_chon = math.ceil(w_be_ngam)

            w_ket_dh = 0.30 * q_sh_ngd
            v_ket = 1.25 * w_ket_dh
            v_be_mai_chon = math.ceil(v_ket)

            # 4. Trạm bơm cấp nước lên mái
            t_bom = float(self.ent_t_bom.get())
            if t_bom <= 0:
                raise ValueError("Thời gian bơm phải lớn hơn 0!")

            q_bom = v_be_mai_chon / t_bom
            q_bom_m3_s = q_bom / 3600.0

            v_bom = float(self.ent_v_bom.get())
            d_bom_mm = (math.sqrt((4.0 * q_bom_m3_s) / (math.pi * v_bom)) * 1000.0) if v_bom > 0 else 0.0

            L_ong = float(self.ent_L_ong.get())
            C_H = float(self.ent_C_H.get())
            D_ong_mm = float(self.ent_D_ong.get())
            D_ong_m = D_ong_mm / 1000.0

            if D_ong_m > 0 and C_H > 0 and q_bom_m3_s > 0:
                denominator = 0.2787 * C_H * math.pow(D_ong_m, 2.63)
                H_w = 1.3 * L_ong * math.pow(q_bom_m3_s / denominator, 1.852)
                v_thuc = (4.0 * q_bom_m3_s) / (math.pi * (D_ong_m ** 2))
            else:
                H_w = 0.0
                v_thuc = 0.0

            h_hh = float(self.ent_h_hh.get())
            h_td = float(self.ent_h_td.get())
            h_bom = h_hh + h_td + H_w
            h_bom_chon = math.ceil(h_bom / 5.0) * 5

            # Đồng bộ dữ liệu liên Tab
            n_total = n1 + n2 + n3
            self.shared_data["Q_sh_day_total"] = q_sh_ngd
            self.shared_data["N_total"] = n_total
            self.shared_data["q_tc_avg"] = ((n1 * q1) + (n2 * q2) + (n3 * q3)) / n_total if n_total > 0 else 20.0
            self.shared_data["building_type"] = b_type

            # Cập nhật KPI Card
            self.card_q.config(text=f"{total_use_day:.2f}")
            self.card_w_ngam.config(text=f"{w_be_ngam_chon}")
            self.card_w_mai.config(text=f"{v_be_mai_chon}")
            self.card_pump.config(text=f"{math.ceil(q_bom)}m³/h - {int(h_bom_chon)}m")

            # Tên & đơn vị đối tượng để in báo cáo
            name1, _, u_n1, _, u_q1 = presets[0]
            name2, _, u_n2, _, u_q2 = presets[1]
            name3, _, u_n3, _, u_q3 = presets[2]

            # Xuất báo cáo chi tiết
            res = "=" * 68 + "\n"
            res += "       BÁO CÁO TÍNH TOÁN KỸ THUẬT CẤP NƯỚC (TCVN 4513:1988)\n"
            res += "=" * 68 + "\n\n"

            res += f"1. CÂN BẰNG NHU CẦU DÙNG NƯỚC ({b_type.split('. ')[-1].upper()}):\n"
            res += f"   • {name1:<26} ({int(n1)} {u_n1} x {q1:g} {u_q1}) : {q1_ngd:.3f} m³/ngày\n"
            if n2 > 0 or q2_ngd > 0:
                res += f"   • {name2:<26} ({int(n2)} {u_n2} x {q2:g} {u_q2}) : {q2_ngd:.3f} m³/ngày\n"
            if n3 > 0:
                res += f"   • {name3:<26} ({int(n3)} {u_n3} x {q3:g} {u_q3}) : {q3_ngd:.3f} m³/ngày\n"
            res += f"   ==> Tổng Q_sinh hoạt (Qsh)             : {q_sh_ngd:.3f} m³/ngày\n\n"

            res += f"   • Nhu cầu tưới & rửa (Thời gian tưới: {time_tuoi}h/ngày):\n"
            res += f"     - Q_tưới cây  = ({f_tree} x {q_tree} / 1000) x ({time_tuoi}/24) = {q_tuoi_day:.3f} m³/ngày\n"
            res += f"     - Q_rửa đường = ({f_road} x {q_road} / 1000) x ({time_tuoi}/24) = {q_rua_day:.3f} m³/ngày\n"
            res += f"   ==> Tổng Q_tưới rửa công cộng          : {q_tuoi_rua:.3f} m³/ngày\n"
            res += "   -----------------------------------------------------------------\n"
            res += f"   🎯 TỔNG NHU CẦU NƯỚC TOÀN KHU          : {total_use_day:.3f} m³/ngày\n\n"

            res += "2. DUNG TÍCH BỂ CHỨA NƯỚC:\n"
            res += f"   • Bể nước ngầm: W_ngầm = W_điều_hòa (75% Qsh) + W_chữa_cháy\n"
            res += f"                          = {w_dh:.2f} + {w_cc:.2f} = {w_be_ngam:.2f} m³\n"
            res += f"   ==> QUY CÁCH CHỌN BỂ NGẦM              : W ≥ {w_be_ngam_chon} m³\n"
            res += f"   • Bể nước mái (Két nước): W_mái = 1.25 x 30% Qsh = {v_ket:.2f} m³\n"
            res += f"   ==> QUY CÁCH CHỌN BỂ MÁI               : W ≥ {v_be_mai_chon} m³\n\n"

            res += "3. TÍNH TOÁN ĐƯỜNG KÍNH ỐNG ĐỨNG & TRẠM BƠM:\n"
            res += f"   • Lưu lượng bơm yêu cầu: Qb = W_két / T_bơm = {v_be_mai_chon}/{t_bom} = {q_bom:.2f} m³/h ({q_bom_m3_s:.5f} m³/s)\n"
            res += f"   • Đường kính ống đứng sơ bộ (v={v_bom} m/s): D_tt = {d_bom_mm:.1f} mm\n"
            res += f"   ==> Chọn ống cấp nước: DN{int(D_ong_mm)} (d trong = {D_ong_m*1000:.0f} mm | v_thực = {v_thuc:.2f} m/s)\n"
            res += f"   • Tổn thất dọc đường & cục bộ (Hazen-Williams, k_cb=1.3):\n"
            res += f"     Hw = 1.3 x L x [Q / (0.2787 x C x D^2.63)]^1.852 = {H_w:.3f} m\n"
            res += f"   • Tổng cột áp bơm: H_bơm = H_hình_học + H_tự_do + Hw\n"
            res += f"                            = {h_hh} + {h_td} + {H_w:.2f} = {h_bom:.2f} m\n"
            res += "   -----------------------------------------------------------------\n"
            res += f"   🎯 THÔNG SỐ CHỌN BƠM CẤP LÊN MÁI (1 Công tác + 1 Dự phòng):\n"
            res += f"      Lưu lượng: Q ≥ {math.ceil(q_bom)} m³/h | Cột áp: H ≥ {int(h_bom_chon)} m"

            self.format_func(self.res_text, res)

            if self.update_callback:
                self.update_callback()

        except ValueError as ex:
            messagebox.showerror("Lỗi dữ liệu (Tab 1)", f"Vui lòng kiểm tra lại các trường nhập liệu số!\nChi tiết: {ex}")

    def copy_result(self):
        text = self.res_text.get(1.0, tk.END).strip()
        if text:
            self.clipboard_clear()
            self.clipboard_append(text)
            messagebox.showinfo("Thông báo", "Đã sao chép toàn bộ kết quả vào Clipboard!")

    def save_report(self):
        text = self.res_text.get(1.0, tk.END).strip()
        if not text:
            return
        f_path = filedialog.asksaveasfilename(defaultextension=".txt", filetypes=[("Text files", "*.txt")])
        if f_path:
            with open(f_path, "w", encoding="utf-8") as f:
                f.write(text)
            messagebox.showinfo("Thành công", "Đã lưu báo cáo kỹ thuật thành công!")