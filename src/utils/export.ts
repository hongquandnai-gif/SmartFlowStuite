import { createDefaultProjectState } from '../data/standards';
import { AllCalculationResults, ProjectState } from '../types/mep';

const STORAGE_KEY = 'mep_water_master_pro_v1';

interface CsvRow {
  module: string;
  group: string;
  parameter: string;
  value: string | number;
  unit: string;
  reference: string;
  status: string;
}

function escapeCsvCell(cell: string | number): string {
  const str = String(cell ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function sanitizeFileName(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'DuAn_MEP';
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function buildTab1CsvRows(project: ProjectState, results: AllCalculationResults): CsvRow[] {
  const { tab1 } = results;
  const [r1, r2, r3] = tab1.preset.roles;
  const mod = '1. Cấp nước (TCVN 4513:1988)';
  return [
    { module: mod, group: 'Nhu cầu dùng nước', parameter: 'Loại hình công trình', value: tab1.preset.shortName, unit: '-', reference: 'Bảng 1 & 2 TCVN 4513', status: 'Thông số' },
    { module: mod, group: 'Nhu cầu dùng nước', parameter: `${r1.roleName} (${project.tab1.n1} ${r1.countUnit} x ${project.tab1.q1} ${r1.normUnit})`, value: tab1.q1Ngd.toFixed(3), unit: 'm³/ngày', reference: 'TCVN 4513:1988', status: 'Tính toán' },
    { module: mod, group: 'Nhu cầu dùng nước', parameter: `${r2.roleName} (${project.tab1.n2} ${r2.countUnit} x ${project.tab1.q2} ${r2.normUnit})`, value: tab1.q2Ngd.toFixed(3), unit: 'm³/ngày', reference: 'TCVN 4513:1988', status: 'Tính toán' },
    { module: mod, group: 'Nhu cầu dùng nước', parameter: `${r3.roleName} (${project.tab1.n3} ${r3.countUnit} x ${project.tab1.q3} ${r3.normUnit})`, value: tab1.q3Ngd.toFixed(3), unit: 'm³/ngày', reference: 'TCVN 4513:1988', status: 'Tính toán' },
    { module: mod, group: 'Nhu cầu dùng nước', parameter: 'Tổng lưu lượng sinh hoạt (Q_sh)', value: tab1.qShNgd.toFixed(3), unit: 'm³/ngày', reference: 'Q1 + Q2 + Q3', status: 'Tổng hợp' },
    { module: mod, group: 'Tưới cây & Rửa đường', parameter: `Nước tưới cây (${project.tab1.areaTree} m², T=${project.tab1.timeTuoi}h/24h)`, value: tab1.qTuoiDay.toFixed(3), unit: 'm³/ngày', reference: `q=${project.tab1.qTree} L/m²`, status: 'Tính toán' },
    { module: mod, group: 'Tưới cây & Rửa đường', parameter: `Nước rửa đường (${project.tab1.areaRoad} m², T=${project.tab1.timeTuoi}h/24h)`, value: tab1.qRuaDay.toFixed(3), unit: 'm³/ngày', reference: `q=${project.tab1.qRoad} L/m²`, status: 'Tính toán' },
    { module: mod, group: 'Cân bằng nước', parameter: 'Tổng nhu cầu nước toàn khu', value: tab1.totalUseDay.toFixed(3), unit: 'm³/ngày', reference: 'Q_sh + Q_tưới_rửa', status: 'KẾT QUẢ CHÍNH' },
    { module: mod, group: 'Bể chứa nước', parameter: 'Thể tích điều hòa bể ngầm (75% Q_sh)', value: tab1.wDh.toFixed(2), unit: 'm³', reference: '0.75 x Q_sh', status: 'Tính toán' },
    { module: mod, group: 'Bể chứa nước', parameter: 'Thể tích dự trữ chữa cháy (W_cc)', value: tab1.wCc.toFixed(2), unit: 'm³', reference: 'Nhập theo PCCC', status: 'Thông số' },
    { module: mod, group: 'Bể chứa nước', parameter: 'Dung tích bể nước ngầm chọn', value: tab1.wBeNgamChon, unit: 'm³', reference: `Tính toán ${tab1.wBeNgam.toFixed(2)} m³`, status: 'CHỌN THIẾT KẾ' },
    { module: mod, group: 'Bể chứa nước', parameter: 'Dung tích bể nước mái chọn (Két mái)', value: tab1.vBeMaiChon, unit: 'm³', reference: `1.25 x 30% Q_sh = ${tab1.vKet.toFixed(2)} m³`, status: 'CHỌN THIẾT KẾ' },
    { module: mod, group: 'Trạm bơm đẩy mái', parameter: 'Lưu lượng bơm yêu cầu (Q_bơm)', value: tab1.qBom.toFixed(2), unit: 'm³/h', reference: `Chọn >= ${tab1.qBomChon} m³/h (T=${project.tab1.tBom}h)`, status: 'CHỌN THIẾT KẾ' },
    { module: mod, group: 'Trạm bơm đẩy mái', parameter: `Đường kính ống đứng chọn (DN${project.tab1.dOng})`, value: project.tab1.dOng, unit: 'mm', reference: `D_sơ_bộ=${tab1.dBomMm.toFixed(1)}mm | v_thực=${tab1.vThuc.toFixed(2)} m/s`, status: tab1.velocityStatus === 'optimal' ? 'ĐẠT' : 'CẢNH BÁO' },
    { module: mod, group: 'Trạm bơm đẩy mái', parameter: 'Tổn thất cột áp Hazen-Williams (H_w)', value: tab1.hW.toFixed(3), unit: 'm', reference: `L=${project.tab1.lOng}m, C=${project.tab1.cH}, k_cb=1.3`, status: 'Tính toán' },
    { module: mod, group: 'Trạm bơm đẩy mái', parameter: 'Tổng cột áp bơm chọn (H_bơm)', value: tab1.hBomChon, unit: 'm', reference: `H_hh(${project.tab1.hHh}) + H_td(${project.tab1.hTd}) + Hw(${tab1.hW.toFixed(2)}) = ${tab1.hBom.toFixed(2)}m`, status: 'CHỌN THIẾT KẾ' },
  ];
}

function buildTab2CsvRows(project: ProjectState, results: AllCalculationResults): CsvRow[] {
  const { tab2 } = results;
  const mod = '2. Thoát nước mưa (TCVN 7957:2023)';
  const secLabel =
    project.tab2.sectionType === 'circular'
      ? `Cống tròn BTCT D${project.tab2.p1}mm, h/D=${project.tab2.p2}`
      : `Mương chữ nhật B=${project.tab2.p1}mm, h=${project.tab2.p2}mm`;

  return [
    { module: mod, group: 'Khí tượng & Lưu vực', parameter: 'Trạm khí tượng (Bảng A.1)', value: project.tab2.city, unit: '-', reference: `A=${project.tab2.A}, C=${project.tab2.C}, b=${project.tab2.b}, n=${project.tab2.n}`, status: 'Thông số' },
    { module: mod, group: 'Khí tượng & Lưu vực', parameter: 'Chu kỳ lặp P / Diện tích F / Thời gian t', value: `P=${project.tab2.P} năm | F=${project.tab2.F} ha | t=${project.tab2.t} phút`, unit: '-', reference: `ψ=${project.tab2.psi}, K=${project.tab2.kClimate}, β=${tab2.beta}`, status: 'Thông số' },
    { module: mod, group: 'Lưu lượng mưa', parameter: 'Cường độ mưa tính toán (q)', value: tab2.qIntensity.toFixed(2), unit: 'L/(s.ha)', reference: 'Công thức (2) - Điều 4.1.2b', status: 'Tính toán' },
    { module: mod, group: 'Lưu lượng mưa', parameter: 'Lưu lượng nước mưa tính toán (Q_mưa)', value: tab2.qRain.toFixed(2), unit: 'L/s', reference: 'Q = q x F x β x ψ', status: 'KẾT QUẢ CHÍNH' },
    { module: mod, group: 'Thủy lực tiết diện', parameter: 'Loại tiết diện kiểm toán', value: secLabel, unit: '-', reference: `i=${project.tab2.iPercent}%, n=${project.tab2.nRough}`, status: 'Thông số' },
    { module: mod, group: 'Thủy lực tiết diện', parameter: 'Diện tích ướt (A) / Bán kính thủy lực (R)', value: `A=${tab2.omega.toFixed(4)} m² | R=${tab2.R.toFixed(4)} m`, unit: '-', reference: `P_ướt=${tab2.pWet.toFixed(4)} m`, status: 'Tính toán' },
    { module: mod, group: 'Thủy lực tiết diện', parameter: 'Vận tốc dòng chảy (V)', value: tab2.vThuc.toFixed(2), unit: 'm/s', reference: `Giới hạn [${tab2.vMinAllow.toFixed(2)} – ${tab2.vMaxAllow.toFixed(2)}] m/s`, status: tab2.isVMinOk && tab2.isVMaxOk ? 'ĐẠT' : 'CẢNH BÁO' },
    { module: mod, group: 'Thủy lực tiết diện', parameter: 'Khả năng thoát của cống/mương (Q_thoát)', value: tab2.qCap.toFixed(2), unit: 'L/s', reference: `Mức mang tải: ${tab2.loadRatio.toFixed(1)}%`, status: tab2.isQOk ? 'ĐẠT' : 'KHÔNG ĐẠT' },
    { module: mod, group: 'Kết luận kiểm toán', parameter: 'Đánh giá tổng hợp TCVN 7957:2023', value: tab2.statusAll ? 'ĐẠT TIÊU CHUẨN' : 'CHƯA ĐẠT', unit: '-', reference: tab2.suggestion ? tab2.suggestion.summary : 'Đảm bảo 4/4 điều kiện', status: tab2.statusAll ? 'ĐẠT' : 'KHÔNG ĐẠT' },
  ];
}

function buildTab3CsvRows(project: ProjectState, results: AllCalculationResults): CsvRow[] {
  const { tab3 } = results;
  const mod = '3. Thoát nước thải (TCVN 4474:1987)';
  return [
    { module: mod, group: 'Lưu lượng thải', parameter: 'Phương pháp xác định q_c', value: project.tab3.method === 'tab1_qsh' ? 'Theo Q_sh ngày (Tab 1)' : 'Theo Đương lượng (Tab 4)', unit: '-', reference: tab3.qcExplain, status: 'Thông số' },
    { module: mod, group: 'Lưu lượng thải', parameter: 'Lưu lượng q_c / Dụng cụ xả lớn nhất q_dc', value: `q_c=${tab3.qc.toFixed(3)} | q_dc=${project.tab3.qDc.toFixed(2)}`, unit: 'L/s', reference: 'TCVN 4474:1987', status: 'Tính toán' },
    { module: mod, group: 'Lưu lượng thải', parameter: 'Lưu lượng nước thải tính toán (q_th)', value: tab3.qThTt.toFixed(3), unit: 'L/s', reference: 'q_th = q_c + q_dc', status: 'KẾT QUẢ CHÍNH' },
    { module: mod, group: 'Thủy lực ống uPVC', parameter: `Ống uPVC DN${project.tab3.dOut} (d_trong = ${project.tab3.dIn} mm)`, value: `i=${project.tab3.iPercent}% | h/d=${project.tab3.hD.toFixed(2)}`, unit: '-', reference: `n=${project.tab3.nRough} | Giới hạn h/d <= ${tab3.maxHdAllowed.toFixed(2)}`, status: tab3.isHdOk ? 'ĐẠT' : 'CẢNH BÁO' },
    { module: mod, group: 'Thủy lực ống uPVC', parameter: 'Diện tích ướt (ω) / Bán kính thủy lực (R)', value: `ω=${tab3.omega.toFixed(4)} m² | R=${tab3.R.toFixed(4)} m`, unit: '-', reference: `Góc ướt θ=${tab3.thetaDeg.toFixed(1)}°`, status: 'Tính toán' },
    { module: mod, group: 'Thủy lực ống uPVC', parameter: 'Vận tốc tự làm sạch (V)', value: tab3.vThuc.toFixed(2), unit: 'm/s', reference: 'Yêu cầu 0.70 <= V <= 4.00 m/s', status: tab3.isVCleanOk ? 'ĐẠT' : 'CẢNH BÁO' },
    { module: mod, group: 'Thủy lực ống uPVC', parameter: 'Khả năng thoát của ống (Q_ống)', value: tab3.qCap.toFixed(2), unit: 'L/s', reference: `Mức mang tải: ${tab3.loadRatio.toFixed(1)}%`, status: tab3.isQOk ? 'ĐẠT' : 'KHÔNG ĐẠT' },
    { module: mod, group: 'Kết luận kiểm toán', parameter: 'Đánh giá tổng hợp TCVN 4474:1987', value: tab3.statusAll ? 'ĐẠT TIÊU CHUẨN' : 'CHƯA ĐẠT', unit: '-', reference: tab3.suggestion ? tab3.suggestion.summary : 'Đảm bảo 3/3 điều kiện', status: tab3.statusAll ? 'ĐẠT' : 'KHÔNG ĐẠT' },
  ];
}

function buildTab4CsvRows(project: ProjectState, results: AllCalculationResults): CsvRow[] {
  const { tab4 } = results;
  const mod = '4. Đương lượng & Bể tự hoại';
  const rows: CsvRow[] = [
    { module: mod, group: 'Đương lượng thiết bị', parameter: 'Phân loại công trình (Điều 6.7 TCVN 4513)', value: project.tab4.buildingCategory === '6.7b' ? 'Mục 6.7b (Trường học / Tập thể / BV)' : 'Mục 6.7a (Nhà ở / Hành chính)', unit: '-', reference: `α=${project.tab4.alpha}, K=${project.tab4.K}`, status: 'Thông số' },
  ];

  for (const item of tab4.fixtureBreakdown) {
    if (item.qty > 0) {
      rows.push({
        module: mod,
        group: 'Thống kê thiết bị',
        parameter: `${item.shortName} (SL: ${item.qty} x N_i=${item.equivalent.toFixed(2)})`,
        value: item.subTotal.toFixed(2),
        unit: 'ĐL',
        reference: 'TCVN 4513:1988',
        status: 'Thành phần',
      });
    }
  }

  rows.push(
    { module: mod, group: 'Đương lượng thiết bị', parameter: 'Tổng đương lượng tích lũy (N)', value: tab4.totalN.toFixed(2), unit: 'N', reference: tab4.formulaStr, status: 'Tính toán' },
    { module: mod, group: 'Đương lượng thiết bị', parameter: 'Lưu lượng đỉnh tính toán (q_c)', value: tab4.qLs.toFixed(3), unit: 'L/s', reference: `${tab4.qM3h.toFixed(2)} m³/h`, status: 'KẾT QUẢ CHÍNH' },
    { module: mod, group: 'Đương lượng thiết bị', parameter: 'Đường kính ống cấp chính gợi ý', value: tab4.pipeSuggested, unit: '-', reference: `d_tt=${tab4.dMm.toFixed(1)}mm tại v=${project.tab4.vDl} m/s`, status: 'CHỌN THIẾT KẾ' },
    { module: mod, group: 'Bể tự hoại 3 ngăn', parameter: `Lưu lượng nước thải vào bể (${Math.round(tab4.effectiveNPeople)} ng x ${tab4.effectiveQTc.toFixed(1)} L x ${project.tab4.septicRatioPercent}%)`, value: tab4.qKhoi.toFixed(3), unit: 'm³/ngày', reference: tab4.caseStr, status: 'Tính toán' },
    { module: mod, group: 'Bể tự hoại 3 ngăn', parameter: 'Thể tích hữu ích vùng ướt (W_ướt)', value: tab4.wUot.toFixed(2), unit: 'm³', reference: tab4.calcWStr, status: 'Tính toán' },
    { module: mod, group: 'Bể tự hoại 3 ngăn', parameter: 'Dung tích tổng kể cả 20% lưu không (W_tổng)', value: tab4.wTong.toFixed(2), unit: 'm³', reference: '1.20 x W_ướt', status: 'Tính toán' },
    { module: mod, group: 'Bể tự hoại 3 ngăn', parameter: 'Quy cách chọn bể tự hoại thực tế (V_bể)', value: tab4.wChon, unit: 'm³', reference: `Ngăn chứa ${tab4.wChamber1.toFixed(1)}m³ | Lắng ${tab4.wChamber2.toFixed(1)}m³ | Lọc ${tab4.wChamber3.toFixed(1)}m³`, status: 'CHỌN THIẾT KẾ' }
  );

  return rows;
}

function serializeCsvDocument(project: ProjectState, rows: CsvRow[]): string {
  const headerLines = [
    ['HỒ SƠ TÍNH TOÁN KỸ THUẬT CẤP THOÁT NƯỚC — MEP WATER MASTER PRO'],
    ['Tên dự án', project.metadata.projectName, 'Mã hồ sơ', project.metadata.projectCode],
    ['Địa điểm', project.metadata.location, 'Người thiết kế', project.metadata.designer, 'Ngày lập', project.metadata.date],
    [],
    ['Hạng mục', 'Nhóm thông số', 'Tên thông số', 'Giá trị', 'Đơn vị', 'Công thức / Tham chiếu TCVN', 'Đánh giá'],
  ];

  const csvBody = [
    ...headerLines.map((line) => line.map(escapeCsvCell).join(',')),
    ...rows.map((r) =>
      [r.module, r.group, r.parameter, r.value, r.unit, r.reference, r.status]
        .map(escapeCsvCell)
        .join(',')
    ),
  ].join('\r\n');

  // UTF-8 BOM so Microsoft Excel on Windows displays Vietnamese diacritics cleanly
  return '\uFEFF' + csvBody;
}

export function exportSingleTabCsv(
  tabIndex: 1 | 2 | 3 | 4,
  project: ProjectState,
  results: AllCalculationResults
) {
  const slug = sanitizeFileName(project.metadata.projectName);
  const dateStr = project.metadata.date || new Date().toISOString().slice(0, 10);
  let rows: CsvRow[] = [];
  let suffix = '';

  if (tabIndex === 1) {
    rows = buildTab1CsvRows(project, results);
    suffix = 'Tab1_CapNuoc';
  } else if (tabIndex === 2) {
    rows = buildTab2CsvRows(project, results);
    suffix = 'Tab2_ThoatMua';
  } else if (tabIndex === 3) {
    rows = buildTab3CsvRows(project, results);
    suffix = 'Tab3_ThoatThai';
  } else {
    rows = buildTab4CsvRows(project, results);
    suffix = 'Tab4_DuongLuong_BeTuHoai';
  }

  const csvContent = serializeCsvDocument(project, rows);
  triggerDownload(`MEP_${suffix}_${slug}_${dateStr}.csv`, csvContent, 'text/csv;charset=utf-8;');
}

export function exportAllTabsCsv(project: ProjectState, results: AllCalculationResults) {
  const slug = sanitizeFileName(project.metadata.projectName);
  const dateStr = project.metadata.date || new Date().toISOString().slice(0, 10);
  const rows: CsvRow[] = [
    ...buildTab1CsvRows(project, results),
    ...buildTab2CsvRows(project, results),
    ...buildTab3CsvRows(project, results),
    ...buildTab4CsvRows(project, results),
  ];
  const csvContent = serializeCsvDocument(project, rows);
  triggerDownload(`MEP_TongHop_4HangMuc_${slug}_${dateStr}.csv`, csvContent, 'text/csv;charset=utf-8;');
}

export function downloadTextReport(prefix: string, project: ProjectState, reportText: string) {
  const slug = sanitizeFileName(project.metadata.projectName);
  const dateStr = project.metadata.date || new Date().toISOString().slice(0, 10);
  const header = `DỰ ÁN: ${project.metadata.projectName}\nĐỊA ĐIỂM: ${project.metadata.location} | NGƯỜI LẬP: ${project.metadata.designer} | NGÀY: ${dateStr}\n\n`;
  triggerDownload(`${prefix}_${slug}_${dateStr}.txt`, header + reportText, 'text/plain;charset=utf-8;');
}

export function exportProjectJson(project: ProjectState) {
  const slug = sanitizeFileName(project.metadata.projectName);
  const dateStr = project.metadata.date || new Date().toISOString().slice(0, 10);
  const json = JSON.stringify(project, null, 2);
  triggerDownload(`MEP_Project_${slug}_${dateStr}.json`, json, 'application/json;charset=utf-8;');
}

export function parseProjectJson(rawText: string): ProjectState {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Nội dung file JSON không hợp lệ.');
  }
  const defaults = createDefaultProjectState();
  if (!parsed.tab1 || !parsed.tab2 || !parsed.tab3 || !parsed.tab4) {
    throw new Error('File JSON thiếu dữ liệu các phân hệ tính toán (tab1–tab4).');
  }
  return {
    version: 1,
    metadata: { ...defaults.metadata, ...(parsed.metadata ?? {}) },
    sync: { ...defaults.sync, ...(parsed.sync ?? {}) },
    tab1: { ...defaults.tab1, ...(parsed.tab1 ?? {}) },
    tab2: { ...defaults.tab2, ...(parsed.tab2 ?? {}) },
    tab3: { ...defaults.tab3, ...(parsed.tab3 ?? {}) },
    tab4: {
      ...defaults.tab4,
      ...(parsed.tab4 ?? {}),
      fixtures: { ...defaults.tab4.fixtures, ...(parsed.tab4?.fixtures ?? {}) },
    },
  };
}

export function loadProjectFromStorage(): ProjectState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProjectState();
    return parseProjectJson(raw);
  } catch {
    return createDefaultProjectState();
  }
}

export function saveProjectToStorage(project: ProjectState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
