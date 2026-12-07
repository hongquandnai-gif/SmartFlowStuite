import {
  BUILDING_PRESETS,
  SANITARY_FIXTURES,
  STANDARD_BTCT_PIPES_MM,
  STANDARD_SUPPLY_DN,
  STANDARD_UPVC_PIPES,
} from '../data/standards';
import {
  AllCalculationResults,
  AuditCondition,
  FixtureBreakdownItem,
  ProjectState,
  Tab1Input,
  Tab1PipeSuggestion,
  Tab1Result,
  Tab2Input,
  Tab2Result,
  Tab2Suggestion,
  Tab3Input,
  Tab3Result,
  Tab3Suggestion,
  Tab4Input,
  Tab4Result,
} from '../types/mep';

function isFiniteNum(v: number): boolean {
  return typeof v === 'number' && Number.isFinite(v);
}

export function getBetaFactor(fHa: number): number {
  if (fHa < 500) return 1.0;
  if (fHa < 1000) return 0.95;
  if (fHa < 2000) return 0.9;
  if (fHa < 4000) return 0.85;
  if (fHa < 6000) return 0.8;
  if (fHa < 8000) return 0.7;
  if (fHa < 10000) return 0.6;
  return 0.55;
}

export function getStormPipeLimits(dMm: number): { hdMax: number; vMin: number } {
  let hdMax = 0.8;
  if (dMm <= 300) hdMax = 0.6;
  else if (dMm <= 450) hdMax = 0.7;
  else if (dMm <= 900) hdMax = 0.75;

  let vMin = 1.3;
  if (dMm <= 250) vMin = 0.7;
  else if (dMm <= 400) vMin = 0.8;
  else if (dMm <= 500) vMin = 0.9;
  else if (dMm <= 800) vMin = 1.0;
  else if (dMm <= 1200) vMin = 1.15;
  else if (dMm <= 1500) vMin = 1.2;

  return { hdMax, vMin };
}

export function getStandardSupplyPipe(dMm: number): string {
  const standards = [20, 25, 32, 40, 50, 65, 80, 100, 125, 150];
  for (const s of standards) {
    if (s >= dMm) return `DN${s}`;
  }
  return `DN${Math.ceil(dMm)}`;
}

function calcCircularHydraulics(dMm: number, hD: number, iPercent: number, nRough: number) {
  const dM = dMm / 1000;
  const i = iPercent / 100;
  const cosVal = Math.max(-1, Math.min(1, 1 - 2 * hD));
  const thetaRad = 2 * Math.acos(cosVal);
  const thetaDeg = (thetaRad * 180) / Math.PI;
  const omega = ((dM * dM) / 8) * (thetaRad - Math.sin(thetaRad));
  const pWet = (dM / 2) * thetaRad;
  const R = pWet > 0 ? omega / pWet : 0;
  const cChezy = R > 0 ? (1 / nRough) * Math.pow(R, 1 / 6) : 0;
  const vThuc = R > 0 && i > 0 ? (1 / nRough) * Math.pow(R, 2 / 3) * Math.sqrt(i) : 0;
  const qCap = vThuc * omega * 1000; // L/s
  return { thetaRad, thetaDeg, omega, pWet, R, cChezy, vThuc, qCap };
}

function calcRectHydraulics(bMm: number, hMm: number, iPercent: number, nRough: number) {
  const bM = bMm / 1000;
  const hM = hMm / 1000;
  const i = iPercent / 100;
  const omega = bM * hM;
  const pWet = bM + 2 * hM;
  const R = pWet > 0 ? omega / pWet : 0;
  const cChezy = R > 0 ? (1 / nRough) * Math.pow(R, 1 / 6) : 0;
  const vThuc = R > 0 && i > 0 ? (1 / nRough) * Math.pow(R, 2 / 3) * Math.sqrt(i) : 0;
  const qCap = vThuc * omega * 1000; // L/s
  return { thetaRad: 0, thetaDeg: 0, omega, pWet, R, cChezy, vThuc, qCap };
}

function suggestTab1Pipe(
  qBomM3s: number,
  input: Tab1Input,
  currentVel: number
): Tab1PipeSuggestion | null {
  if (qBomM3s <= 0 || input.cH <= 0) return null;
  if (currentVel >= 0.8 && currentVel <= 2.0) return null;

  const targetV = Math.max(0.9, Math.min(1.8, input.vBom || 1.2));
  let bestDn = STANDARD_SUPPLY_DN[0];
  let bestScore = Number.POSITIVE_INFINITY;
  let bestVel = 0;
  let bestHw = 0;

  for (const dn of STANDARD_SUPPLY_DN) {
    const dM = dn / 1000;
    const v = (4 * qBomM3s) / (Math.PI * dM * dM);
    const denom = 0.2787 * input.cH * Math.pow(dM, 2.63);
    const hw = 1.3 * input.lOng * Math.pow(qBomM3s / denom, 1.852);
    const inRange = v >= 0.8 && v <= 2.0;
    const score = (inRange ? 0 : 10) + Math.abs(v - targetV);
    if (score < bestScore) {
      bestScore = score;
      bestDn = dn;
      bestVel = v;
      bestHw = hw;
    }
  }

  if (bestDn === input.dOng) return null;

  const reason =
    currentVel < 0.8
      ? `Vận tốc thực tế (${currentVel.toFixed(2)} m/s) thấp hơn khoảng kinh tế 0.80–2.00 m/s, ống đang bị chọn dư đường kính.`
      : `Vận tốc thực tế (${currentVel.toFixed(2)} m/s) vượt quá 2.00 m/s, gây tổn thất cột áp cao và tiếng ồn đường ống.`;

  return {
    recommendedDn: bestDn,
    velocityAtRecommended: bestVel,
    headLossAtRecommended: bestHw,
    reason,
  };
}

export function calculateTab1(input: Tab1Input): Tab1Result {
  const preset = BUILDING_PRESETS.find((b) => b.id === input.buildingType) ?? BUILDING_PRESETS[0];

  const baseInvalid = (error: string): Tab1Result => ({
    valid: false,
    error,
    preset,
    q1Ngd: 0,
    q2Ngd: 0,
    q3Ngd: 0,
    qShNgd: 0,
    qTuoiDay: 0,
    qRuaDay: 0,
    qTuoiRua: 0,
    totalUseDay: 0,
    wDh: 0,
    wCc: 0,
    wBeNgam: 0,
    wBeNgamChon: 0,
    wKetDh: 0,
    vKet: 0,
    vBeMaiChon: 0,
    qBom: 0,
    qBomChon: 0,
    qBomM3s: 0,
    dBomMm: 0,
    hW: 0,
    vThuc: 0,
    hBom: 0,
    hBomChon: 0,
    nTotal: 0,
    qTcAvg: 20,
    velocityStatus: 'optimal',
    suggestion: null,
    reportText: `Lỗi dữ liệu đầu vào: ${error}`,
  });

  if (
    !isFiniteNum(input.n1) ||
    !isFiniteNum(input.q1) ||
    !isFiniteNum(input.n2) ||
    !isFiniteNum(input.q2) ||
    !isFiniteNum(input.n3) ||
    !isFiniteNum(input.q3) ||
    input.n1 < 0 ||
    input.q1 < 0 ||
    input.n2 < 0 ||
    input.q2 < 0 ||
    input.n3 < 0 ||
    input.q3 < 0
  ) {
    return baseInvalid('Số lượng và tiêu chuẩn dùng nước phải là số không âm.');
  }
  if (!isFiniteNum(input.timeTuoi) || input.timeTuoi < 0 || input.timeTuoi > 24) {
    return baseInvalid('Thời gian tưới/rửa (T) phải nằm trong khoảng từ 0 đến 24 giờ/ngày.');
  }
  if (!isFiniteNum(input.tBom) || input.tBom <= 0) {
    return baseInvalid('Thời gian bơm lên két phải lớn hơn 0 giờ.');
  }
  if (!isFiniteNum(input.vBom) || input.vBom <= 0) {
    return baseInvalid('Vận tốc kinh tế (v) phải lớn hơn 0 m/s.');
  }
  if (!isFiniteNum(input.dOng) || input.dOng <= 0 || !isFiniteNum(input.cH) || input.cH <= 0) {
    return baseInvalid('Đường kính ống chọn và hệ số nhám Hazen-Williams (C) phải lớn hơn 0.');
  }

  const q1Ngd = (input.n1 * input.q1) / 1000;
  const q2Ngd = (input.n2 * input.q2) / 1000;
  const q3Ngd = (input.n3 * input.q3) / 1000;
  const qShNgd = q1Ngd + q2Ngd + q3Ngd;

  const qTuoiDay = ((input.areaTree * input.qTree) / 1000) * (input.timeTuoi / 24);
  const qRuaDay = ((input.areaRoad * input.qRoad) / 1000) * (input.timeTuoi / 24);
  const qTuoiRua = qTuoiDay + qRuaDay;
  const totalUseDay = qShNgd + qTuoiRua;

  const wDh = 0.75 * qShNgd;
  const wBeNgam = input.wCc + wDh;
  const wBeNgamChon = Math.ceil(wBeNgam);

  const wKetDh = 0.3 * qShNgd;
  const vKet = 1.25 * wKetDh;
  const vBeMaiChon = Math.ceil(vKet);

  const qBom = vBeMaiChon / input.tBom;
  const qBomChon = Math.ceil(qBom);
  const qBomM3s = qBom / 3600;

  const dBomMm =
    input.vBom > 0 && qBomM3s > 0
      ? Math.sqrt((4 * qBomM3s) / (Math.PI * input.vBom)) * 1000
      : 0;

  const dOngM = input.dOng / 1000;
  let hW = 0;
  let vThuc = 0;
  if (dOngM > 0 && input.cH > 0 && qBomM3s > 0) {
    const denominator = 0.2787 * input.cH * Math.pow(dOngM, 2.63);
    hW = 1.3 * input.lOng * Math.pow(qBomM3s / denominator, 1.852);
    vThuc = (4 * qBomM3s) / (Math.PI * dOngM * dOngM);
  }

  const hBom = input.hHh + input.hTd + hW;
  const hBomChon = Math.ceil(hBom / 5) * 5;

  const nTotal = input.n1 + input.n2 + input.n3;
  const qTcAvg =
    nTotal > 0 ? (input.n1 * input.q1 + input.n2 * input.q2 + input.n3 * input.q3) / nTotal : 20;

  const velocityStatus: 'optimal' | 'low' | 'high' =
    vThuc === 0 ? 'optimal' : vThuc < 0.8 ? 'low' : vThuc > 2.0 ? 'high' : 'optimal';

  const suggestion = suggestTab1Pipe(qBomM3s, input, vThuc);

  const [r1, r2, r3] = preset.roles;
  let res = '='.repeat(68) + '\n';
  res += '       BÁO CÁO TÍNH TOÁN KỸ THUẬT CẤP NƯỚC (TCVN 4513:1988)\n';
  res += '='.repeat(68) + '\n\n';

  res += `1. CÂN BẰNG NHU CẦU DÙNG NƯỚC (${preset.shortName.toUpperCase()}):\n`;
  res += `   • ${r1.roleName.padEnd(28)} (${Math.round(input.n1)} ${r1.countUnit} x ${input.q1} ${r1.normUnit}) : ${q1Ngd.toFixed(3)} m³/ngày\n`;
  if (input.n2 > 0 || q2Ngd > 0) {
    res += `   • ${r2.roleName.padEnd(28)} (${Math.round(input.n2)} ${r2.countUnit} x ${input.q2} ${r2.normUnit}) : ${q2Ngd.toFixed(3)} m³/ngày\n`;
  }
  if (input.n3 > 0) {
    res += `   • ${r3.roleName.padEnd(28)} (${Math.round(input.n3)} ${r3.countUnit} x ${input.q3} ${r3.normUnit}) : ${q3Ngd.toFixed(3)} m³/ngày\n`;
  }
  res += `   ==> Tổng Q_sinh hoạt (Qsh)             : ${qShNgd.toFixed(3)} m³/ngày\n\n`;

  res += `   • Nhu cầu tưới & rửa (Thời gian tưới: ${input.timeTuoi}h/ngày):\n`;
  res += `     - Q_tưới cây  = (${input.areaTree} x ${input.qTree} / 1000) x (${input.timeTuoi}/24) = ${qTuoiDay.toFixed(3)} m³/ngày\n`;
  res += `     - Q_rửa đường = (${input.areaRoad} x ${input.qRoad} / 1000) x (${input.timeTuoi}/24) = ${qRuaDay.toFixed(3)} m³/ngày\n`;
  res += `   ==> Tổng Q_tưới rửa công cộng          : ${qTuoiRua.toFixed(3)} m³/ngày\n`;
  res += '   -----------------------------------------------------------------\n';
  res += `   KẾT LUẬN: TỔNG NHU CẦU NƯỚC TOÀN KHU   : ${totalUseDay.toFixed(3)} m³/ngày\n\n`;

  res += '2. DUNG TÍCH BỂ CHỨA NƯỚC:\n';
  res += '   • Bể nước ngầm: W_ngầm = W_điều_hòa (75% Qsh) + W_chữa_cháy\n';
  res += `                          = ${wDh.toFixed(2)} + ${input.wCc.toFixed(2)} = ${wBeNgam.toFixed(2)} m³\n`;
  res += `   ==> QUY CÁCH CHỌN BỂ NGẦM              : W >= ${wBeNgamChon} m³\n`;
  res += `   • Bể nước mái (Két nước): W_mái = 1.25 x 30% Qsh = ${vKet.toFixed(2)} m³\n`;
  res += `   ==> QUY CÁCH CHỌN BỂ MÁI               : W >= ${vBeMaiChon} m³\n\n`;

  res += '3. TÍNH TOÁN ĐƯỜNG KÍNH ỐNG ĐỨNG & TRẠM BƠM:\n';
  res += `   • Lưu lượng bơm yêu cầu: Qb = W_két / T_bơm = ${vBeMaiChon}/${input.tBom} = ${qBom.toFixed(2)} m³/h (${qBomM3s.toFixed(5)} m³/s)\n`;
  res += `   • Đường kính ống đứng sơ bộ (v=${input.vBom} m/s): D_tt = ${dBomMm.toFixed(1)} mm\n`;
  res += `   ==> Chọn ống cấp nước: DN${Math.round(input.dOng)} (d trong = ${Math.round(dOngM * 1000)} mm | v_thực = ${vThuc.toFixed(2)} m/s)\n`;
  res += '   • Tổn thất dọc đường & cục bộ (Hazen-Williams, k_cb=1.3):\n';
  res += `     Hw = 1.3 x L x [Q / (0.2787 x C x D^2.63)]^1.852 = ${hW.toFixed(3)} m\n`;
  res += '   • Tổng cột áp bơm: H_bơm = H_hình_học + H_tự_do + Hw\n';
  res += `                            = ${input.hHh} + ${input.hTd} + ${hW.toFixed(2)} = ${hBom.toFixed(2)} m\n`;
  res += '   -----------------------------------------------------------------\n';
  res += '   THÔNG SỐ CHỌN BƠM CẤP LÊN MÁI (1 Công tác + 1 Dự phòng):\n';
  res += `      Lưu lượng: Q >= ${qBomChon} m³/h | Cột áp: H >= ${hBomChon} m`;

  return {
    valid: true,
    preset,
    q1Ngd,
    q2Ngd,
    q3Ngd,
    qShNgd,
    qTuoiDay,
    qRuaDay,
    qTuoiRua,
    totalUseDay,
    wDh,
    wCc: input.wCc,
    wBeNgam,
    wBeNgamChon,
    wKetDh,
    vKet,
    vBeMaiChon,
    qBom,
    qBomChon,
    qBomM3s,
    dBomMm,
    hW,
    vThuc,
    hBom,
    hBomChon,
    nTotal,
    qTcAvg,
    velocityStatus,
    suggestion,
    reportText: res,
  };
}

function suggestTab2Section(qRain: number, input: Tab2Input): Tab2Suggestion | null {
  if (input.sectionType === 'circular') {
    const candidateSlopes = Array.from(
      new Set([
        Number(input.iPercent.toFixed(2)),
        0.15,
        0.2,
        0.25,
        0.3,
        0.4,
        0.5,
        0.75,
        1.0,
        1.5,
        2.0,
      ])
    ).filter((s) => s > 0);

    // Prefer keeping current slope first, then minimal diameter, then minimal slope change
    let best: { score: number; suggestion: Tab2Suggestion } | null = null;

    for (const dMm of STANDARD_BTCT_PIPES_MM) {
      const { hdMax, vMin } = getStormPipeLimits(dMm);
      const hdTry = Math.min(hdMax, Math.max(0.55, Math.min(input.p2, hdMax)));
      const hdOptions = Array.from(new Set([Number(hdTry.toFixed(2)), hdMax]));

      for (const hd of hdOptions) {
        for (const iPct of candidateSlopes) {
          const hyd = calcCircularHydraulics(dMm, hd, iPct, input.nRough);
          if (hyd.qCap >= qRain && hyd.vThuc >= vMin && hyd.vThuc <= 7.0 && hd <= hdMax) {
            const slopeDiff = Math.abs(iPct - input.iPercent);
            const score = dMm * 0.01 + slopeDiff * 12 + (hd === hdMax ? 0.5 : 0);
            if (!best || score < best.score) {
              best = {
                score,
                suggestion: {
                  sectionType: 'circular',
                  p1: dMm,
                  p2: hd,
                  iPercent: iPct,
                  expectedQCap: hyd.qCap,
                  expectedVel: hyd.vThuc,
                  loadRatio: (qRain / hyd.qCap) * 100,
                  summary: `Đề xuất cống tròn BTCT D${dMm}, độ đầy h/D = ${hd.toFixed(2)}, độ dốc i = ${iPct.toFixed(2)}% (Q_thoát = ${hyd.qCap.toFixed(1)} L/s, V = ${hyd.vThuc.toFixed(2)} m/s).`,
                },
              };
            }
          }
        }
      }
    }
    return best ? best.suggestion : null;
  } else {
    const widths = [300, 400, 500, 600, 800, 1000, 1200, 1500, 2000];
    const depths = [300, 400, 450, 500, 600, 700, 800, 900, 1000];
    const candidateSlopes = Array.from(
      new Set([Number(input.iPercent.toFixed(2)), 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1.0, 1.5])
    ).filter((s) => s > 0);

    let best: { score: number; suggestion: Tab2Suggestion } | null = null;
    for (const bMm of widths) {
      for (const hMm of depths) {
        if (hMm > bMm * 1.1 || hMm > 1000) continue;
        for (const iPct of candidateSlopes) {
          const hyd = calcRectHydraulics(bMm, hMm, iPct, input.nRough);
          if (hyd.qCap >= qRain && hyd.vThuc >= 0.7 && hyd.vThuc <= 4.0) {
            const areaScore = (bMm * hMm) / 100000;
            const slopeDiff = Math.abs(iPct - input.iPercent);
            const score = areaScore + slopeDiff * 15;
            if (!best || score < best.score) {
              best = {
                score,
                suggestion: {
                  sectionType: 'rectangular',
                  p1: bMm,
                  p2: hMm,
                  iPercent: iPct,
                  expectedQCap: hyd.qCap,
                  expectedVel: hyd.vThuc,
                  loadRatio: (qRain / hyd.qCap) * 100,
                  summary: `Đề xuất mương chữ nhật B = ${bMm} mm, h_nước = ${hMm} mm, độ dốc i = ${iPct.toFixed(2)}% (Q_thoát = ${hyd.qCap.toFixed(1)} L/s, V = ${hyd.vThuc.toFixed(2)} m/s).`,
                },
              };
            }
          }
        }
      }
    }
    return best ? best.suggestion : null;
  }
}

export function calculateTab2(input: Tab2Input): Tab2Result {
  const invalid = (error: string): Tab2Result => ({
    valid: false,
    error,
    beta: 1,
    qIntensity: 0,
    qRain: 0,
    omega: 0,
    pWet: 0,
    R: 0,
    thetaRad: 0,
    thetaDeg: 0,
    cChezy: 0,
    vThuc: 0,
    qCap: 0,
    loadRatio: 0,
    hdMaxAllow: 0.75,
    vMinAllow: 1,
    vMaxAllow: 7,
    isQOk: false,
    isHdOk: false,
    isVMinOk: false,
    isVMaxOk: false,
    statusAll: false,
    conditions: [],
    suggestion: null,
    reportText: `Lỗi số liệu đầu vào: ${error}`,
  });

  if (!isFiniteNum(input.P) || input.P <= 0 || !isFiniteNum(input.F) || input.F <= 0 || input.t + input.b <= 0) {
    return invalid('Chu kỳ P, diện tích lưu vực F và thời gian (t + b) phải lớn hơn 0.');
  }
  if (!isFiniteNum(input.kClimate) || input.kClimate < 1.0) {
    return invalid('Theo Điều 4.1.2b (TCVN 7957:2023), hệ số biến đổi khí hậu K phải >= 1.0.');
  }
  if (!isFiniteNum(input.iPercent) || input.iPercent <= 0 || !isFiniteNum(input.nRough) || input.nRough <= 0) {
    return invalid('Độ dốc thủy lực i và hệ số nhám Manning n phải lớn hơn 0.');
  }

  const beta = getBetaFactor(input.F);
  const numerator = input.A * (1 + input.C * Math.log10(input.P));
  const denominator = Math.pow(input.t + input.b, input.n);
  const qIntensity = (numerator / denominator) * input.kClimate;
  const qRain = qIntensity * input.F * beta * input.psi;

  let hdMaxAllow = 0.75;
  let vMinAllow = 1.0;
  let vMaxAllow = 7.0;
  let isHdOk = true;
  let secDesc = '';
  let hdCheckText = '';
  let hyd: ReturnType<typeof calcCircularHydraulics>;

  if (input.sectionType === 'circular') {
    if (!isFiniteNum(input.p1) || input.p1 <= 0) {
      return invalid('Đường kính trong cống D phải lớn hơn 0 mm.');
    }
    if (!isFiniteNum(input.p2) || input.p2 <= 0 || input.p2 > 1.0) {
      return invalid('Độ đầy thiết kế h/D của cống tròn phải nằm trong khoảng (0, 1.0].');
    }
    const limits = getStormPipeLimits(input.p1);
    hdMaxAllow = limits.hdMax;
    vMinAllow = limits.vMin;
    vMaxAllow = 7.0;
    isHdOk = input.p2 <= hdMaxAllow;
    hyd = calcCircularHydraulics(input.p1, input.p2, input.iPercent, input.nRough);
    secDesc = `CỐNG TRÒN BTCT D${Math.round(input.p1)} (Độ đầy thiết kế h/D = ${input.p2})`;
    hdCheckText = `   [${isHdOk ? 'ĐẠT' : 'CẢNH BÁO'}] 2. Độ đầy thiết kế (Bảng 11): h/D (${input.p2.toFixed(2)}) ${isHdOk ? '<=' : '>'} (h/D)_max (${hdMaxAllow.toFixed(2)} với D=${Math.round(input.p1)}mm)\n`;
  } else {
    if (!isFiniteNum(input.p1) || input.p1 <= 0 || !isFiniteNum(input.p2) || input.p2 <= 0) {
      return invalid('Bề rộng lòng mương B và chiều cao mực nước h phải lớn hơn 0 mm.');
    }
    const hM = input.p2 / 1000;
    hdMaxAllow = 1.0;
    vMinAllow = 0.7;
    vMaxAllow = 4.0;
    isHdOk = hM <= 1.0;
    hyd = calcRectHydraulics(input.p1, input.p2, input.iPercent, input.nRough);
    secDesc = `MƯƠNG HỞ CHỮ NHẬT B=${Math.round(input.p1)}mm, h_nước=${Math.round(input.p2)}mm`;
    hdCheckText = `   [${isHdOk ? 'ĐẠT' : 'CẢNH BÁO'}] 2. Chiều sâu nước (Bảng 11) : h_nước (${hM.toFixed(2)} m) ${isHdOk ? '<=' : '>'} 1.00 m (Bờ mương cao hơn mực nước >= 0.2m)\n`;
  }

  const loadRatio = hyd.qCap > 0 ? (qRain / hyd.qCap) * 100 : 999;
  const isQOk = hyd.qCap >= qRain;
  const isVMinOk = hyd.vThuc >= vMinAllow;
  const isVMaxOk = hyd.vThuc <= vMaxAllow;
  const statusAll = isQOk && isHdOk && isVMinOk && isVMaxOk;

  const conditions: AuditCondition[] = [
    {
      id: 'q-cap',
      label: 'Khả năng thoát lưu lượng',
      status: isQOk ? 'pass' : 'fail',
      actualText: `Q_thoát = ${hyd.qCap.toFixed(1)} L/s`,
      limitText: `>= Q_mưa (${qRain.toFixed(1)} L/s)`,
      standardRef: 'Điều 5.3.1',
    },
    {
      id: 'hd-limit',
      label: input.sectionType === 'circular' ? 'Giới hạn độ đầy thiết kế' : 'Giới hạn chiều sâu mực nước',
      status: isHdOk ? 'pass' : 'warn',
      actualText:
        input.sectionType === 'circular'
          ? `h/D = ${input.p2.toFixed(2)}`
          : `h = ${(input.p2 / 1000).toFixed(2)} m`,
      limitText:
        input.sectionType === 'circular'
          ? `<= ${hdMaxAllow.toFixed(2)} (D${Math.round(input.p1)})`
          : '<= 1.00 m (bờ >= 0.2m)',
      standardRef: 'Bảng 11',
    },
    {
      id: 'v-min',
      label: 'Vận tốc chống lắng cặn',
      status: isVMinOk ? 'pass' : 'warn',
      actualText: `v = ${hyd.vThuc.toFixed(2)} m/s`,
      limitText: `>= ${vMinAllow.toFixed(2)} m/s`,
      standardRef: 'Bảng 12',
    },
    {
      id: 'v-max',
      label: 'Vận tốc chống xói mòn',
      status: isVMaxOk ? 'pass' : 'warn',
      actualText: `v = ${hyd.vThuc.toFixed(2)} m/s`,
      limitText: `<= ${vMaxAllow.toFixed(2)} m/s`,
      standardRef: input.sectionType === 'circular' ? 'Điều 5.3.9' : 'Bảng 14',
    },
  ];

  const suggestion = statusAll ? null : suggestTab2Section(qRain, input);

  let res = '='.repeat(68) + '\n';
  res += '       KIỂM TOÁN THỦY LỰC THOÁT NƯỚC MƯA (TCVN 7957:2023)\n';
  res += '='.repeat(68) + '\n\n';

  res += '1. TÍNH TOÁN CƯỜNG ĐỘ MƯA & LƯU LƯỢNG TÍNH TOÁN (ĐIỀU 4.1):\n';
  res += `   • Trạm khí tượng (Bảng A.1) : ${input.city}\n`;
  res += `     Bộ hằng số khí hậu        : A = ${input.A}, C = ${input.C}, b = ${input.b}, n = ${input.n}\n`;
  res += `   • Chu kỳ lặp lại trận mưa   : P = ${input.P} năm | Thời gian mưa t = ${input.t} phút\n`;
  res += `   • Hệ số biến đổi khí hậu    : K = ${input.kClimate.toFixed(2)} | Hệ số phân bố mưa β = ${beta.toFixed(2)} (Bảng 4)\n`;
  res += `   • Cường độ mưa (C.thức 2)   : q = [A x (1 + C x lgP) / (t + b)^n] x K = ${qIntensity.toFixed(2)} L/(s.ha)\n`;
  res += `   • Lưu lượng mưa (C.thức 1)  : Q_mưa = q x F x β x ψ = ${qIntensity.toFixed(2)} x ${input.F} x ${beta.toFixed(2)} x ${input.psi}\n`;
  res += `   ==> LƯU LƯỢNG MƯA TÍNH TOÁN (Q_mưa) : ${qRain.toFixed(2)} L/s\n\n`;

  res += `2. KHẢ NĂNG CHUYỂN TẢI CỦA TIẾT DIỆN (ĐIỀU 5.3): ${secDesc}\n`;
  res += `   • Độ dốc thủy lực thiết kế  : i = ${input.iPercent}% (${(input.iPercent / 100).toFixed(5)}) | Hệ số Manning n = ${input.nRough} (Bảng 9)\n`;
  res += `   • Diện tích mặt cắt ướt     : A = ${hyd.omega.toFixed(4)} m²\n`;
  res += `   • Chu vi ướt                : P_ướt = ${hyd.pWet.toFixed(4)} m\n`;
  res += `   • Bán kính thủy lực         : R = A / P_ướt = ${hyd.R.toFixed(4)} m\n`;
  res += `   • Vận tốc dòng chảy (CT 19) : v = (1/n) x R^(2/3) x i^(1/2) = ${hyd.vThuc.toFixed(2)} m/s (C = ${hyd.cChezy.toFixed(2)})\n`;
  res += `   ==> KHẢ NĂNG THOÁT NƯỚC (Q_thoát)   : ${hyd.qCap.toFixed(2)} L/s (Mức mang tải: ${loadRatio.toFixed(1)}%)\n\n`;

  res += '3. ĐÁNH GIÁ CÁC ĐIỀU KIỆN KỸ THUẬT (TCVN 7957:2023 - ĐIỀU 5.3):\n';
  res += `   [${isQOk ? 'ĐẠT' : 'KHÔNG ĐẠT'}] 1. Khả năng thoát lưu lượng : Q_thoát (${hyd.qCap.toFixed(1)} L/s) ${isQOk ? '>=' : '<'} Q_mưa (${qRain.toFixed(1)} L/s)\n`;
  res += hdCheckText;
  res += `   [${isVMinOk ? 'ĐẠT' : 'CẢNH BÁO'}] 3. Vận tốc chống lắng (B.12): v (${hyd.vThuc.toFixed(2)} m/s) ${isVMinOk ? '>=' : '<'} v_min (${vMinAllow.toFixed(2)} m/s)\n`;
  res += `   [${isVMaxOk ? 'ĐẠT' : 'CẢNH BÁO'}] 4. Vận tốc chống xói (5.3.9): v (${hyd.vThuc.toFixed(2)} m/s) ${isVMaxOk ? '<=' : '>'} v_max (${vMaxAllow.toFixed(2)} m/s)\n`;
  res += '   -----------------------------------------------------------------\n';
  res += statusAll
    ? '   KẾT LUẬN: TIẾT DIỆN VÀ ĐỘ DỐC ĐẢM BẢO YÊU CẦU TCVN 7957:2023.'
    : '   KẾT LUẬN: CHƯA ĐẠT. Vui lòng điều chỉnh kích thước tiết diện, độ đầy hoặc độ dốc i!';

  return {
    valid: true,
    beta,
    qIntensity,
    qRain,
    omega: hyd.omega,
    pWet: hyd.pWet,
    R: hyd.R,
    thetaRad: hyd.thetaRad,
    thetaDeg: hyd.thetaDeg,
    cChezy: hyd.cChezy,
    vThuc: hyd.vThuc,
    qCap: hyd.qCap,
    loadRatio,
    hdMaxAllow,
    vMinAllow,
    vMaxAllow,
    isQOk,
    isHdOk,
    isVMinOk,
    isVMaxOk,
    statusAll,
    conditions,
    suggestion,
    reportText: res,
  };
}

function suggestTab3Pipe(qThTt: number, input: Tab3Input): Tab3Suggestion | null {
  const candidateSlopes = Array.from(
    new Set([Number(input.iPercent.toFixed(2)), 0.5, 0.8, 1.0, 1.2, 1.5, 2.0, 2.5, 3.0])
  ).filter((s) => s > 0);

  let best: { score: number; suggestion: Tab3Suggestion } | null = null;

  for (const pipe of STANDARD_UPVC_PIPES) {
    const maxHd = pipe.dIn <= 200 ? 0.6 : 0.7;
    const hdTry = Math.min(maxHd, Math.max(0.5, Math.min(input.hD, maxHd)));
    const hdOptions = Array.from(new Set([Number(hdTry.toFixed(2)), maxHd]));

    for (const hd of hdOptions) {
      for (const iPct of candidateSlopes) {
        const hyd = calcCircularHydraulics(pipe.dIn, hd, iPct, input.nRough);
        if (hyd.qCap >= qThTt && hyd.vThuc >= 0.7 && hyd.vThuc <= 4.0 && hd <= maxHd) {
          const slopeDiff = Math.abs(iPct - input.iPercent);
          const dnDiff = Math.abs(pipe.dn - input.dOut);
          const score = pipe.dn * 0.05 + slopeDiff * 8 + dnDiff * 0.01;
          if (!best || score < best.score) {
            best = {
              score,
              suggestion: {
                dOut: pipe.dn,
                dIn: pipe.dIn,
                iPercent: iPct,
                hD: hd,
                expectedQCap: hyd.qCap,
                expectedVel: hyd.vThuc,
                summary: `Đề xuất ống uPVC DN${pipe.dn} (d_trong = ${pipe.dIn} mm), độ dốc i = ${iPct.toFixed(2)}%, độ đầy h/d = ${hd.toFixed(2)} (Q_ống = ${hyd.qCap.toFixed(2)} L/s, V = ${hyd.vThuc.toFixed(2)} m/s).`,
              },
            };
          }
        }
      }
    }
  }

  return best ? best.suggestion : null;
}

export function calculateTab3(
  input: Tab3Input,
  effectiveQSh: number,
  effectiveQDl: number
): Tab3Result {
  const invalid = (error: string): Tab3Result => ({
    valid: false,
    error,
    effectiveQSh,
    effectiveQDl,
    qc: 0,
    qcExplain: '',
    qThTt: 0,
    omega: 0,
    pWet: 0,
    R: 0,
    thetaRad: 0,
    thetaDeg: 0,
    cChezy: 0,
    vThuc: 0,
    qCap: 0,
    loadRatio: 0,
    maxHdAllowed: 0.6,
    isQOk: false,
    isVCleanOk: false,
    isHdOk: false,
    statusAll: false,
    conditions: [],
    suggestion: null,
    reportText: `Lỗi dữ liệu đầu vào: ${error}`,
  });

  if (!isFiniteNum(input.hD) || input.hD <= 0 || input.hD > 1.0) {
    return invalid('Độ đầy kiểm tra h/d phải nằm trong khoảng (0, 1.0].');
  }
  if (!isFiniteNum(input.dIn) || input.dIn <= 0 || !isFiniteNum(input.iPercent) || input.iPercent <= 0 || !isFiniteNum(input.nRough) || input.nRough <= 0) {
    return invalid('Đường kính trong d, độ dốc i và độ nhám n phải lớn hơn 0.');
  }

  let qc = 0;
  let qcExplain = '';
  const methodLabel =
    input.method === 'tab1_qsh' ? 'Theo Q_sh ngày (Tab 1)' : 'Theo Đương lượng (Tab 4)';

  if (input.method === 'tab1_qsh') {
    qc = ((effectiveQSh * 1000) / 86400) * input.kH;
    qcExplain = `q_c = (Q_sh x 1000 / 86400) x K_h = (${effectiveQSh.toFixed(3)} x 1000 / 86400) x ${input.kH} = ${qc.toFixed(3)} L/s`;
  } else {
    qc = effectiveQDl;
    qcExplain = `q_c = Lưu lượng tính theo đương lượng cấp nước (Tab 4) = ${qc.toFixed(3)} L/s`;
  }

  const qThTt = qc + input.qDc;
  const hyd = calcCircularHydraulics(input.dIn, input.hD, input.iPercent, input.nRough);
  const maxHdAllowed = input.dIn <= 200 ? 0.6 : 0.7;
  const loadRatio = hyd.qCap > 0 ? (qThTt / hyd.qCap) * 100 : 999;

  const isQOk = hyd.qCap >= qThTt;
  const isVCleanOk = hyd.vThuc >= 0.7 && hyd.vThuc <= 4.0;
  const isHdOk = input.hD <= maxHdAllowed;
  const statusAll = isQOk && isVCleanOk && isHdOk;

  const conditions: AuditCondition[] = [
    {
      id: 'q-pipe',
      label: 'Công suất thoát nước',
      status: isQOk ? 'pass' : 'fail',
      actualText: `Q_ống = ${hyd.qCap.toFixed(2)} L/s`,
      limitText: `>= q_th (${qThTt.toFixed(2)} L/s)`,
      standardRef: 'TCVN 4474',
    },
    {
      id: 'v-clean',
      label: 'Vận tốc tự làm sạch & chống mài mòn',
      status: isVCleanOk ? 'pass' : 'warn',
      actualText: `V = ${hyd.vThuc.toFixed(2)} m/s`,
      limitText: '0.70 <= V <= 4.00 m/s',
      standardRef: 'TCVN 4474',
    },
    {
      id: 'hd-sewage',
      label: 'Giới hạn độ đầy h/d',
      status: isHdOk ? 'pass' : 'warn',
      actualText: `h/d = ${input.hD.toFixed(2)}`,
      limitText: `<= ${maxHdAllowed.toFixed(2)} (d=${Math.round(input.dIn)}mm)`,
      standardRef: 'TCVN 4474',
    },
  ];

  const suggestion = statusAll ? null : suggestTab3Pipe(qThTt, input);

  let res = '='.repeat(68) + '\n';
  res += '       KIỂM TOÁN THỦY LỰC THOÁT NƯỚC THẢI (TCVN 4474:1987)\n';
  res += '='.repeat(68) + '\n\n';

  res += '1. TÍNH TOÁN LƯU LƯỢNG NƯỚC THẢI THIẾT KẾ:\n';
  res += `   • Phương pháp xác định q_c : ${methodLabel}\n`;
  res += `   • ${qcExplain}\n`;
  res += `   • Lưu lượng dụng cụ vệ sinh xả lớn nhất: q_dc = ${input.qDc.toFixed(2)} L/s (Xí bệt)\n`;
  res += `   ==> LƯU LƯỢNG THẢI TÍNH TOÁN: q_th = q_c + q_dc = ${qThTt.toFixed(3)} L/s\n\n`;

  res += `2. KIỂM TOÁN THỦY LỰC ỐNG NHỰA uPVC DN${Math.round(input.dOut)} (d_trong = ${Math.round(input.dIn)} mm):\n`;
  res += `   • Độ dốc lắp đặt ống     : i = ${input.iPercent}% (i = ${(input.iPercent / 100).toFixed(4)})\n`;
  res += `   • Độ đầy kiểm tra        : h/d = ${input.hD.toFixed(2)} (Góc ướt ở tâm θ = ${hyd.thetaDeg.toFixed(1)}°)\n`;
  res += `   • Diện tích mặt cắt ướt  : ω = ${hyd.omega.toFixed(4)} m²\n`;
  res += `   • Bán kính thủy lực      : R = ${hyd.R.toFixed(4)} m\n`;
  res += `   • Vận tốc dòng chảy      : V = ${hyd.vThuc.toFixed(2)} m/s\n`;
  res += `   ==> KHẢ NĂNG THOÁT CỦA ỐNG (Q_ống) : ${hyd.qCap.toFixed(2)} L/s\n\n`;

  res += '3. ĐÁNH GIÁ ĐIỀU KIỆN KỸ THUẬT (TCVN 4474:1987):\n';
  res += `   [${isQOk ? 'ĐẠT' : 'KHÔNG ĐẠT'}] 1. Công suất thoát nước : Q_ống (${hyd.qCap.toFixed(2)} L/s) ${isQOk ? '>=' : '<'} q_th (${qThTt.toFixed(2)} L/s)\n`;
  res += `   [${isVCleanOk ? 'ĐẠT' : 'CẢNH BÁO'}] 2. Vận tốc tự làm sạch  : V = ${hyd.vThuc.toFixed(2)} m/s (Yêu cầu: 0.70 <= V <= 4.00 m/s)\n`;
  res += `   [${isHdOk ? 'ĐẠT' : 'CẢNH BÁO'}] 3. Giới hạn độ đầy h/d  : ${input.hD.toFixed(2)} ${isHdOk ? '<=' : '>'} ${maxHdAllowed.toFixed(2)} (Quy định cho ống d=${Math.round(input.dIn)}mm)\n`;
  res += '   -----------------------------------------------------------------\n';
  res += statusAll
    ? '   KẾT LUẬN: TUYẾN ỐNG THOÁT NƯỚC THẢI ĐẠT MỌI CHỈ TIÊU KỸ THUẬT.'
    : '   KẾT LUẬN: CẦN TĂNG ĐỘ DỐC i HOẶC TĂNG ĐƯỜNG KÍNH ỐNG uPVC!';

  return {
    valid: true,
    effectiveQSh,
    effectiveQDl,
    qc,
    qcExplain,
    qThTt,
    omega: hyd.omega,
    pWet: hyd.pWet,
    R: hyd.R,
    thetaRad: hyd.thetaRad,
    thetaDeg: hyd.thetaDeg,
    cChezy: hyd.cChezy,
    vThuc: hyd.vThuc,
    qCap: hyd.qCap,
    loadRatio,
    maxHdAllowed,
    isQOk,
    isVCleanOk,
    isHdOk,
    statusAll,
    conditions,
    suggestion,
    reportText: res,
  };
}

export function calculateTab4(
  input: Tab4Input,
  effectiveNPeople: number,
  effectiveQTc: number
): Tab4Result {
  const invalid = (error: string): Tab4Result => ({
    valid: false,
    error,
    fixtureBreakdown: [],
    totalN: 0,
    qLs: 0,
    qM3h: 0,
    formulaStr: '',
    dMm: 0,
    pipeSuggested: '---',
    effectiveNPeople,
    effectiveQTc,
    qKhoi: 0,
    caseStr: '',
    calcWStr: '',
    wUot: 0,
    wTong: 0,
    wChon: 0,
    wChamber1: 0,
    wChamber2: 0,
    wChamber3: 0,
    reportText: `Lỗi dữ liệu đầu vào: ${error}`,
  });

  if (!isFiniteNum(input.alpha) || input.alpha <= 0 || !isFiniteNum(input.vDl) || input.vDl <= 0) {
    return invalid('Hệ số α và vận tốc kinh tế v phải lớn hơn 0.');
  }
  if (!isFiniteNum(effectiveNPeople) || effectiveNPeople < 0 || !isFiniteNum(effectiveQTc) || effectiveQTc < 0) {
    return invalid('Số người sử dụng và tiêu chuẩn nước thải vào bể phải không âm.');
  }

  let totalN = 0;
  const fixtureBreakdown: FixtureBreakdownItem[] = [];
  let detailStr = '';

  for (const f of SANITARY_FIXTURES) {
    const qty = Number(input.fixtures[f.id] ?? 0);
    if (!isFiniteNum(qty) || qty < 0) {
      return invalid(`Số lượng thiết bị "${f.shortName}" phải là số không âm.`);
    }
    const subTotal = qty * f.equivalent;
    totalN += subTotal;
    fixtureBreakdown.push({
      id: f.id,
      shortName: f.shortName,
      qty,
      equivalent: f.equivalent,
      subTotal,
    });
    if (qty > 0) {
      detailStr += `     + ${String(Math.round(qty)).padStart(3, ' ')} thiết bị x ${f.shortName.padEnd(22)} (N_i=${f.equivalent.toFixed(2)}) = ${subTotal.toFixed(2)}\n`;
    }
  }

  let qLs = 0;
  let formulaStr = 'Chưa nhập số lượng thiết bị (N = 0)';
  const btypeLabel =
    input.buildingCategory === '6.7b'
      ? 'Trường học / Tập thể / BV (Mục 6.7b)'
      : 'Nhà ở / Hành chính (Mục 6.7a)';

  if (totalN > 0) {
    if (input.buildingCategory === '6.7b') {
      qLs = 0.2 * Math.pow(totalN, 1 / input.alpha) + input.K * totalN;
      formulaStr = `q = 0.2 x N^(1/α) + K x N = 0.2 x (${totalN.toFixed(2)})^(1/${input.alpha}) + ${input.K} x ${totalN.toFixed(2)}`;
    } else {
      qLs = 0.2 * input.alpha * Math.sqrt(totalN) + input.K * totalN;
      formulaStr = `q = 0.2 x α x sqrt(N) + K x N = 0.2 x ${input.alpha} x sqrt(${totalN.toFixed(2)}) + ${input.K} x ${totalN.toFixed(2)}`;
    }
  }

  const qM3s = qLs / 1000;
  const dMm = qM3s > 0 ? Math.sqrt((4 * qM3s) / (Math.PI * input.vDl)) * 1000 : 0;
  const pipeSuggested = dMm > 0 ? getStandardSupplyPipe(dMm) : '---';

  const tyLe = input.septicRatioPercent / 100;
  const qKhoi = (effectiveNPeople * effectiveQTc * tyLe) / 1000;

  let wUot = 0;
  let caseStr = '';
  let calcWStr = '';
  if (qKhoi <= 5.5) {
    wUot = 1.5 * qKhoi;
    caseStr = 'Q_thải <= 5.5 m³/ngày (Thời gian lưu nước & lắng cặn tiêu chuẩn)';
    calcWStr = `W_ướt = 1.5 x Q_thải = 1.5 x ${qKhoi.toFixed(3)} = ${wUot.toFixed(2)} m³`;
  } else {
    wUot = 0.75 * qKhoi + 4.25;
    caseStr = 'Q_thải > 5.5 m³/ngày (Công trình công cộng / Trường học đông người)';
    calcWStr = `W_ướt = 0.75 x Q_thải + 4.25 = 0.75 x ${qKhoi.toFixed(3)} + 4.25 = ${wUot.toFixed(2)} m³`;
  }

  const wTong = 1.2 * wUot;
  const wChon = Math.ceil(wTong);

  let res = '='.repeat(68) + '\n';
  res += '       BÁO CÁO TÍNH TOÁN ĐƯƠNG LƯỢNG & DUNG TÍCH BỂ TỰ HOẠI\n';
  res += '='.repeat(68) + '\n\n';

  res += '1. TÍNH LƯU LƯỢNG NƯỚC CẤP THEO ĐƯƠNG LƯỢNG (TCVN 4513:1988 - ĐIỀU 6.7):\n';
  res += `   • Phân loại công trình áp dụng : ${btypeLabel}\n`;
  if (detailStr) {
    res += '   • Bảng thống kê thiết bị vệ sinh:\n' + detailStr;
  }
  res += `   • Tổng đương lượng tích lũy    : N = ${totalN.toFixed(2)}\n`;
  res += `   • Công thức tính toán          : ${formulaStr}\n`;
  res += `   ==> LƯU LƯỢNG ĐỈNH TÍNH TOÁN (q_c) : ${qLs.toFixed(3)} L/s (${(qLs * 3.6).toFixed(2)} m³/h)\n`;
  res += `   • Đường kính ống cấp chính (v = ${input.vDl} m/s): d_tt = ${dMm.toFixed(1)} mm ==> Chọn ống: ${pipeSuggested}\n\n`;

  res += '2. TÍNH TOÁN DUNG TÍCH BỂ TỰ HOẠI 3 NGĂN (TCVN):\n';
  res += `   • Quy mô người sử dụng         : N = ${Math.round(effectiveNPeople)} người\n`;
  res += `   • Định mức thải phân tiểu      : q = ${effectiveQTc.toFixed(1)} L/người.ngày (Tỷ lệ thu gom: ${input.septicRatioPercent.toFixed(0)}%)\n`;
  res += `   • Lưu lượng nước thải vào bể   : Q_thải = (${Math.round(effectiveNPeople)} x ${effectiveQTc.toFixed(1)} x ${tyLe.toFixed(2)}) / 1000 = ${qKhoi.toFixed(3)} m³/ngày\n`;
  res += `   • Trường hợp áp dụng           : ${caseStr}\n`;
  res += `   • Thể tích hữu ích (Vùng ướt)  : ${calcWStr}\n`;
  res += '   • Tổng dung tích bể (Kể cả 20% chiều cao lưu không chứa bọt khí):\n';
  res += `     W_tổng = 1.20 x W_ướt = 1.20 x ${wUot.toFixed(2)} = ${wTong.toFixed(2)} m³\n`;
  res += '   -----------------------------------------------------------------\n';
  res += `   QUY CÁCH CHỌN BỂ TỰ HOẠI THỰC TẾ: V_bể >= ${wChon} m³\n`;
  res += `      • Ngăn chứa (50% V) : ~ ${(wChon * 0.5).toFixed(1)} m³\n`;
  res += `      • Ngăn lắng (25% V) : ~ ${(wChon * 0.25).toFixed(1)} m³\n`;
  res += `      • Ngăn lọc  (25% V) : ~ ${(wChon * 0.25).toFixed(1)} m³`;

  return {
    valid: true,
    fixtureBreakdown,
    totalN,
    qLs,
    qM3h: qLs * 3.6,
    formulaStr,
    dMm,
    pipeSuggested,
    effectiveNPeople,
    effectiveQTc,
    qKhoi,
    caseStr,
    calcWStr,
    wUot,
    wTong,
    wChon,
    wChamber1: wChon * 0.5,
    wChamber2: wChon * 0.25,
    wChamber3: wChon * 0.25,
    reportText: res,
  };
}

export function calculateAllModules(project: ProjectState): AllCalculationResults {
  const tab1 = calculateTab1(project.tab1);
  const tab2 = calculateTab2(project.tab2);

  const effectiveNPeople =
    project.sync.autoSyncTab1ToTab4 && tab1.valid ? tab1.nTotal : project.tab4.nPeopleCustom;
  const effectiveQTc =
    project.sync.autoSyncTab1ToTab4 && tab1.valid ? tab1.qTcAvg : project.tab4.qTcCustom;
  const tab4 = calculateTab4(project.tab4, effectiveNPeople, effectiveQTc);

  const effectiveQSh =
    project.sync.autoSyncTab1ToTab3 && tab1.valid ? tab1.qShNgd : project.tab3.qShCustom;
  const effectiveQDl =
    project.sync.autoSyncTab4ToTab3 && tab4.valid ? tab4.qLs : project.tab3.qDlCustom;
  const tab3 = calculateTab3(project.tab3, effectiveQSh, effectiveQDl);

  return { tab1, tab2, tab3, tab4 };
}
