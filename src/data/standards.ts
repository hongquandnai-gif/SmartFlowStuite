import { BuildingPreset, FixtureDefinition, MeteorologicalStation, ProjectState } from '../types/mep';

export const BUILDING_PRESETS: BuildingPreset[] = [
  {
    id: '1. Trường học (Phổ thông / Bán trú)',
    label: '1. Trường học (Phổ thông / Bán trú)',
    shortName: 'Trường học (Phổ thông / Bán trú)',
    roles: [
      { roleName: 'Giáo viên / Cán bộ', defaultCount: 20, countUnit: 'người', defaultNorm: 20, normUnit: 'L/ng.ngđ' },
      { roleName: 'Học sinh', defaultCount: 360, countUnit: 'người', defaultNorm: 20, normUnit: 'L/ng.ngđ' },
      { roleName: 'Nhân viên phục vụ / Bảo vệ', defaultCount: 0, countUnit: 'người', defaultNorm: 25, normUnit: 'L/ng.ngđ' },
    ],
  },
  {
    id: '2. Trường Mầm non / Mẫu giáo (Bán trú)',
    label: '2. Trường Mầm non / Mẫu giáo (Bán trú)',
    shortName: 'Trường Mầm non / Mẫu giáo (Bán trú)',
    roles: [
      { roleName: 'Giáo viên / Bảo mẫu', defaultCount: 25, countUnit: 'người', defaultNorm: 25, normUnit: 'L/ng.ngđ' },
      { roleName: 'Trẻ em (Bán trú có ăn, tắm)', defaultCount: 200, countUnit: 'cháu', defaultNorm: 75, normUnit: 'L/cháu.ngđ' },
      { roleName: 'Trẻ em (Học theo ca, không ăn)', defaultCount: 0, countUnit: 'cháu', defaultNorm: 25, normUnit: 'L/cháu.ngđ' },
    ],
  },
  {
    id: '3. Trường Nội trú / Ký túc xá',
    label: '3. Trường Nội trú / Ký túc xá',
    shortName: 'Trường Nội trú / Ký túc xá',
    roles: [
      { roleName: 'Học sinh / SV nội trú', defaultCount: 300, countUnit: 'người', defaultNorm: 100, normUnit: 'L/ng.ngđ' },
      { roleName: 'Giảng viên / Cán bộ quản lý', defaultCount: 30, countUnit: 'người', defaultNorm: 25, normUnit: 'L/ng.ngđ' },
      { roleName: 'Học sinh / SV ngoại trú', defaultCount: 100, countUnit: 'người', defaultNorm: 20, normUnit: 'L/ng.ngđ' },
    ],
  },
  {
    id: '4. Nhà ở Chung cư / Khu dân cư',
    label: '4. Nhà ở Chung cư / Khu dân cư',
    shortName: 'Nhà ở Chung cư / Khu dân cư',
    roles: [
      { roleName: 'Cư dân sinh sống', defaultCount: 400, countUnit: 'người', defaultNorm: 200, normUnit: 'L/ng.ngđ' },
      { roleName: 'Nhân viên BQL / Bảo vệ', defaultCount: 15, countUnit: 'người', defaultNorm: 25, normUnit: 'L/ng.ca' },
      { roleName: 'Khách thương mại / Dịch vụ', defaultCount: 50, countUnit: 'lượt', defaultNorm: 15, normUnit: 'L/lượt.ngđ' },
    ],
  },
  {
    id: '5. Văn phòng / Trụ sở hành chính',
    label: '5. Văn phòng / Trụ sở hành chính',
    shortName: 'Văn phòng / Trụ sở hành chính',
    roles: [
      { roleName: 'Cán bộ / Nhân viên văn phòng', defaultCount: 150, countUnit: 'người', defaultNorm: 20, normUnit: 'L/ng.ngđ' },
      { roleName: 'Khách đến liên hệ công tác', defaultCount: 50, countUnit: 'lượt', defaultNorm: 10, normUnit: 'L/lượt.ngđ' },
      { roleName: 'Nhân viên bảo vệ / Tạp vụ', defaultCount: 10, countUnit: 'người', defaultNorm: 25, normUnit: 'L/ng.ca' },
    ],
  },
  {
    id: '6. Nhà máy / Xưởng công nghiệp',
    label: '6. Nhà máy / Xưởng công nghiệp',
    shortName: 'Nhà máy / Xưởng công nghiệp',
    roles: [
      { roleName: 'Công nhân phân xưởng thường', defaultCount: 200, countUnit: 'người', defaultNorm: 25, normUnit: 'L/ng.ca' },
      { roleName: 'Công nhân phân xưởng nóng', defaultCount: 50, countUnit: 'người', defaultNorm: 45, normUnit: 'L/ng.ca' },
      { roleName: 'Nhân viên khối văn phòng', defaultCount: 30, countUnit: 'người', defaultNorm: 20, normUnit: 'L/ng.ca' },
    ],
  },
  {
    id: '7. Bệnh viện / Cơ sở y tế',
    label: '7. Bệnh viện / Cơ sở y tế',
    shortName: 'Bệnh viện / Cơ sở y tế',
    roles: [
      { roleName: 'Bệnh nhân nội trú', defaultCount: 150, countUnit: 'giường', defaultNorm: 250, normUnit: 'L/giường.ngđ' },
      { roleName: 'Y bác sĩ / Nhân viên y tế', defaultCount: 40, countUnit: 'người', defaultNorm: 40, normUnit: 'L/ng.ca' },
      { roleName: 'Bệnh nhân khám ngoại trú', defaultCount: 200, countUnit: 'lượt', defaultNorm: 15, normUnit: 'L/lượt.ngđ' },
    ],
  },
  {
    id: '8. Khách sạn / Khu nghỉ dưỡng',
    label: '8. Khách sạn / Khu nghỉ dưỡng',
    shortName: 'Khách sạn / Khu nghỉ dưỡng',
    roles: [
      { roleName: 'Khách lưu trú', defaultCount: 120, countUnit: 'giường', defaultNorm: 250, normUnit: 'L/giường.ngđ' },
      { roleName: 'Nhân viên phục vụ / Vận hành', defaultCount: 30, countUnit: 'người', defaultNorm: 25, normUnit: 'L/ng.ca' },
      { roleName: 'Khách hội nghị / Nhà hàng', defaultCount: 50, countUnit: 'suất', defaultNorm: 20, normUnit: 'L/suất.ngđ' },
    ],
  },
  {
    id: '9. Nhà hàng / Nhà ăn tập thể',
    label: '9. Nhà hàng / Nhà ăn tập thể',
    shortName: 'Nhà hàng / Nhà ăn tập thể',
    roles: [
      { roleName: 'Thực khách ăn uống tại chỗ', defaultCount: 300, countUnit: 'suất', defaultNorm: 16, normUnit: 'L/suất' },
      { roleName: 'Nhân viên bếp & Phục vụ', defaultCount: 20, countUnit: 'người', defaultNorm: 25, normUnit: 'L/ng.ca' },
      { roleName: 'Khách mua mang về / Giải khát', defaultCount: 50, countUnit: 'suất', defaultNorm: 4, normUnit: 'L/suất' },
    ],
  },
];

// Toàn bộ 50 trạm khí tượng theo Bảng A.1 - Phụ lục A (TCVN 7957:2023)
export const METEOROLOGICAL_STATIONS: MeteorologicalStation[] = [
  { name: 'Hồ Chí Minh', region: 'Nam', A: 7290, C: 0.59, b: 32, n: 0.88 },
  { name: 'Đồng Nai (Tham khảo TP.HCM - Điều 4.1.2b)', region: 'Nam', A: 7290, C: 0.59, b: 32, n: 0.88 },
  { name: 'Bình Dương', region: 'Nam', A: 7923, C: 0.53, b: 30, n: 0.87 },
  { name: 'Phan Thiết (Bình Thuận)', region: 'Trung', A: 7070, C: 0.55, b: 25, n: 0.92 },
  { name: 'Bảo Lộc (Lâm Đồng)', region: 'Tây Nguyên', A: 8130, C: 0.58, b: 30, n: 0.85 },
  { name: 'Liên Khương (Lâm Đồng)', region: 'Tây Nguyên', A: 9230, C: 0.52, b: 29, n: 0.92 },
  { name: 'Hà Nội', region: 'Bắc', A: 5890, C: 0.65, b: 20, n: 0.84 },
  { name: 'Đà Nẵng', region: 'Trung', A: 2170, C: 0.52, b: 10, n: 0.65 },
  { name: 'Ba Xuyên (Sóc Trăng)', region: 'Nam', A: 9430, C: 0.55, b: 30, n: 0.90 },
  { name: 'Bắc Cạn', region: 'Bắc', A: 8150, C: 0.53, b: 27, n: 0.87 },
  { name: 'Bắc Giang', region: 'Bắc', A: 7650, C: 0.55, b: 28, n: 0.85 },
  { name: 'Bắc Quang (Hà Giang)', region: 'Bắc', A: 8860, C: 0.57, b: 29, n: 0.82 },
  { name: 'Buôn Mê Thuột (Đắk Lắk)', region: 'Tây Nguyên', A: 8920, C: 0.58, b: 28, n: 0.89 },
  { name: 'Cà Mau', region: 'Nam', A: 9210, C: 0.48, b: 25, n: 0.92 },
  { name: 'Cửa Tùng (Quảng Trị)', region: 'Trung', A: 2340, C: 0.49, b: 14, n: 0.62 },
  { name: 'Đô Lương (Nghệ An)', region: 'Trung', A: 3540, C: 0.55, b: 19, n: 0.70 },
  { name: 'Hà Giang', region: 'Bắc', A: 4640, C: 0.42, b: 22, n: 0.79 },
  { name: 'Hà Nam', region: 'Bắc', A: 4850, C: 0.51, b: 19, n: 0.80 },
  { name: 'Hải Dương', region: 'Bắc', A: 4260, C: 0.42, b: 18, n: 0.78 },
  { name: 'Hải Phòng', region: 'Bắc', A: 5950, C: 0.55, b: 21, n: 0.82 },
  { name: 'Hoà Bình', region: 'Bắc', A: 5500, C: 0.45, b: 19, n: 0.82 },
  { name: 'Hòn Gai (Quảng Ninh)', region: 'Bắc', A: 4720, C: 0.42, b: 20, n: 0.78 },
  { name: 'Huế', region: 'Trung', A: 2610, C: 0.55, b: 12, n: 0.55 },
  { name: 'Hưng Yên', region: 'Bắc', A: 4760, C: 0.59, b: 20, n: 0.79 },
  { name: 'Lai Châu', region: 'Bắc', A: 4200, C: 0.50, b: 16, n: 0.80 },
  { name: 'Lào Cai', region: 'Bắc', A: 6210, C: 0.58, b: 22, n: 0.84 },
  { name: 'Móng Cái (Quảng Ninh)', region: 'Bắc', A: 4860, C: 0.46, b: 20, n: 0.79 },
  { name: 'Nam Định', region: 'Bắc', A: 4320, C: 0.55, b: 19, n: 0.79 },
  { name: 'Nha Trang (Khánh Hòa)', region: 'Trung', A: 1810, C: 0.55, b: 12, n: 0.65 },
  { name: 'Ninh Bình', region: 'Bắc', A: 4930, C: 0.48, b: 19, n: 0.80 },
  { name: 'Plây Cu (Gia Lai)', region: 'Tây Nguyên', A: 8820, C: 0.49, b: 29, n: 0.92 },
  { name: 'Quảng Ngãi', region: 'Trung', A: 2590, C: 0.58, b: 16, n: 0.67 },
  { name: 'Quảng Trị', region: 'Trung', A: 2230, C: 0.48, b: 15, n: 0.62 },
  { name: 'Quy Nhơn (Bình Định)', region: 'Trung', A: 2610, C: 0.55, b: 14, n: 0.68 },
  { name: 'Sa Pa (Lào Cai)', region: 'Bắc', A: 3720, C: 0.50, b: 10, n: 0.56 },
  { name: 'Sơn La', region: 'Bắc', A: 4120, C: 0.42, b: 20, n: 0.80 },
  { name: 'Sơn Tây (Hà Nội)', region: 'Bắc', A: 5210, C: 0.62, b: 19, n: 0.82 },
  { name: 'Tam Đảo (Vĩnh Phúc)', region: 'Bắc', A: 5460, C: 0.55, b: 20, n: 0.81 },
  { name: 'Tây Hiếu (Nghệ An)', region: 'Trung', A: 3360, C: 0.54, b: 19, n: 0.69 },
  { name: 'Thái Bình', region: 'Bắc', A: 5220, C: 0.45, b: 19, n: 0.81 },
  { name: 'Thái Nguyên', region: 'Bắc', A: 7710, C: 0.52, b: 28, n: 0.85 },
  { name: 'Thanh Hoá', region: 'Trung', A: 3640, C: 0.53, b: 19, n: 0.72 },
  { name: 'Trà Vinh', region: 'Nam', A: 9150, C: 0.53, b: 28, n: 0.97 },
  { name: 'Tuy Hoà (Phú Yên)', region: 'Trung', A: 2820, C: 0.48, b: 15, n: 0.72 },
  { name: 'Tuyên Quang', region: 'Bắc', A: 8670, C: 0.55, b: 30, n: 0.87 },
  { name: 'Văn Lý (Nam Định)', region: 'Bắc', A: 4560, C: 0.52, b: 21, n: 0.79 },
  { name: 'Việt Trì (Phú Thọ)', region: 'Bắc', A: 5830, C: 0.55, b: 18, n: 0.85 },
  { name: 'Vinh (Nghệ An)', region: 'Trung', A: 3430, C: 0.55, b: 20, n: 0.69 },
  { name: 'Vĩnh Yên (Vĩnh Phúc)', region: 'Bắc', A: 5670, C: 0.53, b: 21, n: 0.80 },
  { name: 'Yên Bái', region: 'Bắc', A: 7500, C: 0.54, b: 29, n: 0.85 },
];

export const SANITARY_FIXTURES: FixtureDefinition[] = [
  { id: 'lavabo', name: 'Lavabo chậu rửa (0.33)', shortName: 'Lavabo chậu rửa', equivalent: 0.33, defaultQty: 12 },
  { id: 'tieu_nam', name: 'Tiểu nam treo (0.17)', shortName: 'Tiểu nam treo', equivalent: 0.17, defaultQty: 8 },
  { id: 'xi_bet', name: 'Xí bệt két nước (0.50)', shortName: 'Xí bệt két nước', equivalent: 0.50, defaultQty: 16 },
  { id: 'voi_rua', name: 'Vòi rửa sàn/sân (1.00)', shortName: 'Vòi rửa sàn/sân', equivalent: 1.00, defaultQty: 4 },
  { id: 'huong_sen', name: 'Vòi tắm hương sen (0.67)', shortName: 'Vòi tắm hương sen', equivalent: 0.67, defaultQty: 0 },
  { id: 'chau_bep', name: 'Chậu rửa bếp (1.00)', shortName: 'Chậu rửa bếp', equivalent: 1.00, defaultQty: 2 },
  { id: 'bi_de', name: 'Bi-đê vệ sinh (0.35)', shortName: 'Bi-đê vệ sinh', equivalent: 0.35, defaultQty: 0 },
  { id: 'may_giat', name: 'Máy giặt / Vòi đơn (1.00)', shortName: 'Máy giặt / Vòi đơn', equivalent: 1.00, defaultQty: 0 },
];

export const STANDARD_SUPPLY_DN = [20, 25, 32, 40, 50, 65, 80, 100, 125, 150, 200];

export const STANDARD_BTCT_PIPES_MM = [300, 400, 500, 600, 800, 1000, 1200, 1500, 1800, 2000];

export const STANDARD_UPVC_PIPES: Array<{ dn: number; dIn: number }> = [
  { dn: 90, dIn: 84 },
  { dn: 110, dIn: 103 },
  { dn: 140, dIn: 132 },
  { dn: 160, dIn: 150 },
  { dn: 200, dIn: 188 },
  { dn: 250, dIn: 235 },
  { dn: 315, dIn: 296 },
];

// Bảng tra nhanh TCVN 7957:2023 cho Drawer tham khảo kỹ thuật
export const TCVN_RUNOFF_COEFFICIENTS = [
  { surface: 'Mái nhà, đường bê tông nhựa (Atphan)', value: '0.85 – 0.95' },
  { surface: 'Mặt đường bê tông xi măng / sân lát gạch kín', value: '0.75 – 0.85' },
  { surface: 'Mặt đường đá dăm, sân trải nhựa thấm nhẹ', value: '0.50 – 0.60' },
  { surface: 'Khu dân cư mật độ trung bình (hỗn hợp)', value: '0.55 – 0.70' },
  { surface: 'Bãi đất nén, đường cấp phối', value: '0.30 – 0.40' },
  { surface: 'Công viên, thảm cỏ, đất trồng cây xanh', value: '0.10 – 0.20' },
];

export const TCVN_MANNING_ROUGHNESS = [
  { material: 'Ống nhựa uPVC / HDPE trơn (lòng nhẵn)', n: '0.009 – 0.011' },
  { material: 'Cống tròn bê tông cốt thép ly tâm (BTCT)', n: '0.013 – 0.014' },
  { material: 'Mương bê tông đổ tại chỗ / trát vữa phẳng', n: '0.014 – 0.016' },
  { material: 'Mương xây gạch / đá hộc trát vữa', n: '0.017 – 0.020' },
  { material: 'Kênh đất chỉnh trị tốt', n: '0.022 – 0.025' },
];

export const TCVN_PIPE_LIMITS_TABLE = [
  { range: 'D ≤ 300 mm', hdMax: '0.60', vMin: '0.70 – 0.80 m/s' },
  { range: '300 < D ≤ 450 mm', hdMax: '0.70', vMin: '0.80 – 0.90 m/s' },
  { range: '450 < D ≤ 900 mm', hdMax: '0.75', vMin: '0.90 – 1.15 m/s' },
  { range: 'D > 900 mm', hdMax: '0.80', vMin: '1.15 – 1.30 m/s' },
];

export function createDefaultProjectState(): ProjectState {
  const defaultFixtures: Record<string, number> = {};
  for (const f of SANITARY_FIXTURES) {
    defaultFixtures[f.id] = f.defaultQty;
  }

  return {
    version: 1,
    metadata: {
      projectName: 'Trường Phổ Thông Cơ Sở — Khu B',
      location: 'TP. Hồ Chí Minh',
      designer: 'Kỹ sư Thiết kế MEP',
      projectCode: 'MEP-CTN-2026',
      date: new Date().toISOString().slice(0, 10),
    },
    sync: {
      autoSyncTab1ToTab3: true,
      autoSyncTab1ToTab4: true,
      autoSyncTab4ToTab3: true,
    },
    tab1: {
      buildingType: BUILDING_PRESETS[0].id,
      n1: 20,
      q1: 20,
      n2: 360,
      q2: 20,
      n3: 0,
      q3: 25,
      timeTuoi: 3.0,
      areaTree: 1819.79,
      qTree: 3.0,
      areaRoad: 2366.31,
      qRoad: 0.5,
      wCc: 72.0,
      hHh: 12.0,
      hTd: 10.0,
      tBom: 2.0,
      vBom: 1.2,
      lOng: 25.0,
      cH: 130,
      dOng: 65,
    },
    tab2: {
      city: METEOROLOGICAL_STATIONS[0].name,
      A: 7290,
      C: 0.59,
      b: 32,
      n: 0.88,
      P: 2.0,
      F: 0.50,
      t: 15.0,
      psi: 0.75,
      kClimate: 1.0,
      sectionType: 'circular',
      p1: 600,
      p2: 0.75,
      iPercent: 0.25,
      nRough: 0.013,
    },
    tab3: {
      method: 'tab1_qsh',
      qShCustom: 7.6,
      kH: 2.5,
      qDlCustom: 1.25,
      qDc: 1.6,
      dOut: 160,
      dIn: 150,
      iPercent: 1.0,
      hD: 0.60,
      nRough: 0.010,
    },
    tab4: {
      fixtures: defaultFixtures,
      buildingCategory: '6.7b',
      alpha: 2.2,
      K: 0.002,
      vDl: 1.2,
      nPeopleCustom: 380,
      qTcCustom: 20.0,
      septicRatioPercent: 100,
    },
  };
}
