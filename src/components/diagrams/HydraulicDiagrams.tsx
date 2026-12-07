import React from 'react';
import { Tab1Input, Tab1Result, Tab2Input, Tab2Result, Tab3Input, Tab3Result, Tab4Result } from '../../types/mep';

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/* ============================================================================
   1. TAB 1 — SƠ ĐỒ BỂ CHỨA & TRẠM BƠM ĐẨY MÁI (TCVN 4513:1988)
   ============================================================================ */
export const PumpSystemDiagram: React.FC<{ input: Tab1Input; result: Tab1Result; compact?: boolean }> = ({
  input,
  result,
  compact = false,
}) => {
  const totalTank = Math.max(1, result.wBeNgam);
  const ccRatio = clamp(result.wCc / totalTank, 0.08, 0.88);
  const dhRatio = clamp(1 - ccRatio, 0.08, 0.92);

  const tankInteriorH = 74;
  const ccH = tankInteriorH * ccRatio;
  const dhH = tankInteriorH * dhRatio;

  const totalWater = Math.max(0.001, result.totalUseDay);
  const shPct = (result.qShNgd / totalWater) * 100;
  const treePct = (result.qTuoiDay / totalWater) * 100;
  const roadPct = (result.qRuaDay / totalWater) * 100;

  return (
    <div className="space-y-4">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 640 235"
          className={`w-full ${compact ? 'max-h-[195px]' : 'max-h-[235px]'} h-auto select-none`}
          role="img"
          aria-label="Sơ đồ nguyên lý bể chứa và trạm bơm đẩy mái"
        >
          <defs>
            <pattern id="pcccHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="2" />
            </pattern>
            <linearGradient id="waterBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          {/* Ground level dashed reference */}
          <line x1="20" y1="198" x2="620" y2="198" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="5 4" strokeWidth="1.2" />
          <text x="24" y="214" className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono">
            COS ±0.000 (Nền công trình)
          </text>

          {/* Underground Tank */}
          <g transform="translate(36, 110)">
            <rect
              x="0"
              y="0"
              width="148"
              height="86"
              rx="3"
              className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-500 dark:stroke-slate-400"
              strokeWidth="2"
            />
            {/* W_dh (top water zone) */}
            <rect x="3" y={83 - ccH - dhH} width="142" height={dhH} fill="url(#waterBlue)" />
            {/* W_cc (bottom reserve zone) */}
            <rect x="3" y={83 - ccH} width="142" height={ccH} fill="#fef3c7" fillOpacity="0.7" />
            <rect x="3" y={83 - ccH} width="142" height={ccH} fill="url(#pcccHatch)" />
            <line x1="3" y1={83 - ccH} x2="145" y2={83 - ccH} stroke="#d97706" strokeWidth="1.2" strokeDasharray="3 2" />

            <text x="74" y="-8" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold">
              Bể ngầm: W ≥ {result.wBeNgamChon} m³
            </text>
            <text x="74" y={Math.max(18, 83 - ccH - dhH / 2 + 4)} textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">
              W_đh {result.wDh.toFixed(1)} m³
            </text>
            <text x="74" y={Math.min(79, 83 - ccH / 2 + 4)} textAnchor="middle" className="fill-amber-900 text-[10px] font-mono font-semibold">
              PCCC {result.wCc.toFixed(1)} m³
            </text>
          </g>

          {/* Suction & Pump Unit */}
          <path
            d="M 184 176 L 236 176"
            className="stroke-sky-600 dark:stroke-sky-400"
            strokeWidth="4"
            fill="none"
          />
          <g transform="translate(262, 176)">
            <circle cx="0" cy="0" r="20" className="fill-white dark:fill-slate-900 stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.5" />
            <polygon points="-7,-8 10,0 -7,8" className="fill-sky-600 dark:fill-sky-400" />
            <text x="0" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono font-semibold">
              Bơm (1CT+1DP)
            </text>
            <text x="0" y="48" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono">
              Q≥{result.qBomChon}m³/h · H≥{result.hBomChon}m
            </text>
          </g>

          {/* Rising Main Pipe */}
          <path
            d="M 282 176 L 352 176 L 352 52 L 430 52"
            className="stroke-sky-600 dark:stroke-sky-400"
            strokeWidth="4"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Pipe Flow Label */}
          <g transform="translate(362, 108)">
            <text x="0" y="0" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold">
              Ống đẩy DN{Math.round(input.dOng)}
            </text>
            <text x="0" y="15" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              L = {input.lOng} m · C = {input.cH}
            </text>
            <text
              x="0"
              y="30"
              className={`text-[10px] font-mono font-semibold ${
                result.velocityStatus === 'optimal'
                  ? 'fill-emerald-600 dark:fill-emerald-400'
                  : 'fill-amber-600 dark:fill-amber-400'
              }`}
            >
              v = {result.vThuc.toFixed(2)} m/s · Hw = {result.hW.toFixed(2)} m
            </text>
          </g>

          {/* Roof Tank */}
          <g transform="translate(430, 32)">
            <rect
              x="0"
              y="0"
              width="128"
              height="66"
              rx="3"
              className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-500 dark:stroke-slate-400"
              strokeWidth="2"
            />
            <rect x="3" y="18" width="122" height="45" fill="url(#waterBlue)" />
            <text x="64" y="-8" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold">
              Két nước mái: W ≥ {result.vBeMaiChon} m³
            </text>
            <text x="64" y="45" textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">
              30% Qsh × 1.25
            </text>
            {/* Roof Slab */}
            <line x1="-12" y1="68" x2="140" y2="68" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
          </g>

          {/* Elevation Dimension Line (H_hh + H_td) */}
          <g transform="translate(580, 0)">
            <line x1="0" y1="52" x2="0" y2="196" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.2" />
            <line x1="-5" y1="52" x2="5" y2="52" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.2" />
            <line x1="-5" y1="196" x2="5" y2="196" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.2" />
            <text x="8" y="114" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              H_hh={input.hHh}m
            </text>
            <text x="8" y="128" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              H_td={input.hTd}m
            </text>
            <text x="8" y="142" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono font-semibold">
              H={result.hBom.toFixed(1)}m
            </text>
          </g>
        </svg>
      </div>

      {/* Water Demand Proportional Bar */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-slate-600 dark:text-slate-300">Cơ cấu lưu lượng dùng nước ngày</span>
          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-semibold">
            {result.totalUseDay.toFixed(2)} m³/ngày
          </span>
        </div>
        <div className="h-2.5 w-full rounded-sm overflow-hidden flex bg-slate-100 dark:bg-slate-800">
          <div style={{ width: `${shPct}%` }} className="bg-sky-600 dark:bg-sky-500 transition-all duration-200" />
          <div style={{ width: `${treePct}%` }} className="bg-emerald-500 dark:bg-emerald-400 transition-all duration-200" />
          <div style={{ width: `${roadPct}%` }} className="bg-amber-500 dark:bg-amber-400 transition-all duration-200" />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          <span>
            <strong className="text-sky-700 dark:text-sky-400 font-semibold">Sinh hoạt:</strong> {result.qShNgd.toFixed(2)} m³ ({shPct.toFixed(0)}%)
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-emerald-700 dark:text-emerald-400 font-semibold">Tưới cây:</strong> {result.qTuoiDay.toFixed(2)} m³ ({treePct.toFixed(0)}%)
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-amber-700 dark:text-amber-400 font-semibold">Rửa đường:</strong> {result.qRuaDay.toFixed(2)} m³ ({roadPct.toFixed(0)}%)
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   HELPER — VELOCITY & LOAD GAUGE PANEL (SHARED BY TAB 2 & TAB 3)
   ============================================================================ */
const HydraulicGaugePanel: React.FC<{
  velocity: number;
  vMin: number;
  vMax: number;
  qActual: number;
  qCap: number;
  qLabel: string;
  loadRatio: number;
  hdLabel: string;
  hdActual: number;
  hdMax: number;
  hdUnit?: string;
}> = ({ velocity, vMin, vMax, qActual, qCap, qLabel, loadRatio, hdLabel, hdActual, hdMax, hdUnit = '' }) => {
  const scaleMax = Math.max(vMax * 1.18, velocity * 1.1, 1);
  const vMinPct = clamp((vMin / scaleMax) * 100, 0, 100);
  const vMaxPct = clamp((vMax / scaleMax) * 100, 0, 100);
  const vPinPct = clamp((velocity / scaleMax) * 100, 0, 99);
  const vOk = velocity >= vMin && velocity <= vMax;

  const loadBarPct = clamp(loadRatio, 0, 100);
  const qOk = qCap >= qActual;
  const hdOk = hdActual <= hdMax;

  return (
    <div className="flex flex-col justify-center space-y-4">
      {/* Velocity Gauge */}
      <div>
        <div className="flex items-baseline justify-between text-xs mb-1.5">
          <span className="font-medium text-slate-600 dark:text-slate-300">Vận tốc dòng chảy (V)</span>
          <span
            className={`font-mono tabular-nums font-semibold ${
              vOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {velocity.toFixed(2)} m/s ({vOk ? 'ĐẠT' : velocity < vMin ? 'THẤP' : 'CAO'})
          </span>
        </div>
        <div className="relative h-3 w-full rounded-sm bg-slate-200 dark:bg-slate-800 overflow-hidden">
          {/* Compliant zone */}
          <div
            className="absolute top-0 bottom-0 bg-emerald-500/25 dark:bg-emerald-400/25 border-x border-emerald-600/60 dark:border-emerald-400/60"
            style={{ left: `${vMinPct}%`, width: `${Math.max(2, vMaxPct - vMinPct)}%` }}
          />
          {/* Actual velocity marker */}
          <div
            className={`absolute top-0 bottom-0 w-1.5 -ml-0.5 transition-all duration-200 ${
              vOk ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-rose-600 dark:bg-rose-400'
            }`}
            style={{ left: `${vPinPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1">
          <span>0</span>
          <span>V_min: {vMin.toFixed(2)}</span>
          <span>V_max: {vMax.toFixed(2)} m/s</span>
        </div>
      </div>

      {/* Load Utilization Bar */}
      <div>
        <div className="flex items-baseline justify-between text-xs mb-1.5">
          <span className="font-medium text-slate-600 dark:text-slate-300">Mức mang tải ({qLabel} / Q_thoát)</span>
          <span
            className={`font-mono tabular-nums font-semibold ${
              qOk ? 'text-sky-700 dark:text-sky-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {loadRatio.toFixed(1)}% ({qOk ? 'ĐỦ TẢI' : 'QUÁ TẢI'})
          </span>
        </div>
        <div className="h-2.5 w-full rounded-sm bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-200 ${
              !qOk
                ? 'bg-rose-600 dark:bg-rose-500'
                : loadRatio > 85
                ? 'bg-amber-500 dark:bg-amber-400'
                : 'bg-sky-600 dark:bg-sky-500'
            }`}
            style={{ width: `${loadBarPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1">
          <span>{qLabel}: {qActual.toFixed(1)} L/s</span>
          <span>Q_thoát: {qCap.toFixed(1)} L/s</span>
        </div>
      </div>

      {/* Fill / Depth Ratio Summary */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-600 dark:text-slate-300">{hdLabel}</span>
        <span
          className={`font-mono tabular-nums font-semibold ${
            hdOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
          }`}
        >
          {hdActual.toFixed(2)}
          {hdUnit} / max {hdMax.toFixed(2)}
          {hdUnit}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   2. TAB 2 — MẶT CẮT THỦY LỰC CỐNG TRÒN BTCT / MƯƠNG CHỮ NHẬT (TCVN 7957:2023)
   ============================================================================ */
export const StormSectionDiagram: React.FC<{ input: Tab2Input; result: Tab2Result; idSuffix?: string }> = ({
  input,
  result,
  idSuffix = 'tab2',
}) => {
  const clipId = `storm-pipe-clip-${idSuffix}`;

  if (input.sectionType === 'circular') {
    const cx = 118;
    const cy = 104;
    const rIn = 64;
    const rOut = 76;
    const hD = clamp(input.p2, 0.01, 1.0);
    const hdMax = clamp(result.hdMaxAllow, 0.01, 1.0);
    const waterTopY = cy + rIn - hD * (2 * rIn);
    const maxLineY = cy + rIn - hdMax * (2 * rIn);

    // Chord endpoints on inner circle for angle visualization
    const dy = waterTopY - cy;
    const dx = Math.sqrt(Math.max(0, rIn * rIn - dy * dy));

    return (
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
        <div className="sm:col-span-6 flex justify-center">
          <svg
            viewBox="0 0 250 212"
            className="w-full max-w-[245px] h-auto select-none"
            role="img"
            aria-label={`Mặt cắt cống tròn BTCT D${input.p1}mm`}
          >
            <defs>
              <clipPath id={clipId}>
                <circle cx={cx} cy={cy} r={rIn} />
              </clipPath>
            </defs>

            {/* Outer Concrete Wall */}
            <circle
              cx={cx}
              cy={cy}
              r={rOut}
              className="fill-slate-200 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-400"
              strokeWidth="1.8"
            />
            {/* Inner Pipe Bore */}
            <circle
              cx={cx}
              cy={cy}
              r={rIn}
              className="fill-white dark:fill-slate-950 stroke-slate-500 dark:stroke-slate-500"
              strokeWidth="1.5"
            />

            {/* Water Fill clipped inside bore */}
            <g clipPath={`url(#${clipId})`}>
              <rect
                x={cx - rIn}
                y={waterTopY}
                width={rIn * 2}
                height={cy + rIn - waterTopY + 2}
                className={
                  result.statusAll
                    ? 'fill-sky-500/40 dark:fill-sky-400/35'
                    : 'fill-rose-500/35 dark:fill-rose-400/35'
                }
              />
              <line
                x1={cx - rIn}
                y1={waterTopY}
                x2={cx + rIn}
                y2={waterTopY}
                className={result.statusAll ? 'stroke-sky-600 dark:stroke-sky-400' : 'stroke-rose-600 dark:stroke-rose-400'}
                strokeWidth="2"
              />
            </g>

            {/* Wetted Central Angle Radii */}
            {hD < 0.99 && (
              <g className="stroke-slate-400/70 dark:stroke-slate-500/70" strokeDasharray="2 2" strokeWidth="1">
                <line x1={cx} y1={cy} x2={cx - dx} y2={waterTopY} />
                <line x1={cx} y1={cy} x2={cx + dx} y2={waterTopY} />
              </g>
            )}

            {/* Max Allowable h/D Dashed Reference Line */}
            <line
              x1={cx - rOut - 4}
              y1={maxLineY}
              x2={cx + rOut + 10}
              y2={maxLineY}
              stroke="#dc2626"
              strokeDasharray="4 3"
              strokeWidth="1.2"
            />
            <text x={cx + rOut + 12} y={maxLineY + 3} className="fill-rose-600 dark:fill-rose-400 text-[9px] font-mono font-semibold">
              max {hdMax.toFixed(2)}
            </text>

            {/* Center dot */}
            <circle cx={cx} cy={cy} r="2" className="fill-slate-500 dark:fill-slate-400" />

            {/* Water depth dimension on left */}
            <line x1="22" y1={waterTopY} x2="22" y2={cy + rIn} className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.2" />
            <line x1="18" y1={waterTopY} x2="26" y2={waterTopY} className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.2" />
            <line x1="18" y1={cy + rIn} x2="26" y2={cy + rIn} className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.2" />
            <text x="16" y={(waterTopY + cy + rIn) / 2 + 3} textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono">
              h
            </text>

            {/* Bottom captions */}
            <text x={cx} y="198" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold">
              BTCT D{Math.round(input.p1)} · h/D = {hD.toFixed(2)} · θ = {result.thetaDeg.toFixed(0)}°
            </text>
          </svg>
        </div>

        <div className="sm:col-span-6">
          <HydraulicGaugePanel
            velocity={result.vThuc}
            vMin={result.vMinAllow}
            vMax={result.vMaxAllow}
            qActual={result.qRain}
            qCap={result.qCap}
            qLabel="Q_mưa"
            loadRatio={result.loadRatio}
            hdLabel="Độ đầy thiết kế (Bảng 11)"
            hdActual={input.p2}
            hdMax={result.hdMaxAllow}
          />
        </div>
      </div>
    );
  }

  // Rectangular Open Channel Cross-Section
  const bMm = Math.max(100, input.p1);
  const hMm = Math.max(50, input.p2);
  const wallH = hMm + 200; // Include 0.2m safety freeboard per TCVN 7957
  const maxDim = Math.max(bMm, wallH);
  const scale = 128 / maxDim;
  const drawW = clamp(bMm * scale, 58, 138);
  const drawWallH = clamp(wallH * scale, 64, 128);
  const drawWaterH = clamp((hMm / wallH) * drawWallH, 16, drawWallH - 14);

  const x0 = 125 - drawW / 2;
  const yBottom = 166;
  const yTop = yBottom - drawWallH;
  const yWater = yBottom - drawWaterH;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
      <div className="sm:col-span-6 flex justify-center">
        <svg
          viewBox="0 0 250 212"
          className="w-full max-w-[245px] h-auto select-none"
          role="img"
          aria-label={`Mặt cắt mương chữ nhật B=${input.p1}mm, h=${input.p2}mm`}
        >
          {/* Water Fill */}
          <rect
            x={x0}
            y={yWater}
            width={drawW}
            height={drawWaterH}
            className={
              result.statusAll
                ? 'fill-sky-500/40 dark:fill-sky-400/35'
                : 'fill-rose-500/35 dark:fill-rose-400/35'
            }
          />
          <line
            x1={x0}
            y1={yWater}
            x2={x0 + drawW}
            y2={yWater}
            className={result.statusAll ? 'stroke-sky-600 dark:stroke-sky-400' : 'stroke-rose-600 dark:stroke-rose-400'}
            strokeWidth="2"
          />

          {/* U-shaped Concrete Channel Walls */}
          <path
            d={`M ${x0 - 12} ${yTop} L ${x0} ${yTop} L ${x0} ${yBottom} L ${x0 + drawW} ${yBottom} L ${x0 + drawW} ${yTop} L ${x0 + drawW + 12} ${yTop} L ${x0 + drawW + 12} ${yBottom + 12} L ${x0 - 12} ${yBottom + 12} Z`}
            className="fill-slate-200 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-400"
            strokeWidth="1.6"
          />

          {/* Freeboard label */}
          <text x={x0 + drawW + 18} y={(yTop + yWater) / 2 + 3} className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">
            ≥0.2m
          </text>

          {/* Depth h label */}
          <line x1={x0 - 20} y1={yWater} x2={x0 - 20} y2={yBottom} className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.2" />
          <text x={x0 - 24} y={(yWater + yBottom) / 2 + 3} textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono">
            h={Math.round(hMm)}
          </text>

          {/* Width B label */}
          <text x="125" y="198" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold">
            Mương B={Math.round(bMm)} mm · h={Math.round(hMm)} mm
          </text>
        </svg>
      </div>

      <div className="sm:col-span-6">
        <HydraulicGaugePanel
          velocity={result.vThuc}
          vMin={result.vMinAllow}
          vMax={result.vMaxAllow}
          qActual={result.qRain}
          qCap={result.qCap}
          qLabel="Q_mưa"
          loadRatio={result.loadRatio}
          hdLabel="Chiều sâu mực nước (Bảng 11)"
          hdActual={input.p2 / 1000}
          hdMax={1.0}
          hdUnit=" m"
        />
      </div>
    </div>
  );
};

/* ============================================================================
   3. TAB 3 — MẶT CẮT ỐNG NHỰA uPVC THOÁT NƯỚC THẢI (TCVN 4474:1987)
   ============================================================================ */
export const SewagePipeDiagram: React.FC<{ input: Tab3Input; result: Tab3Result; idSuffix?: string }> = ({
  input,
  result,
  idSuffix = 'tab3',
}) => {
  const clipId = `sewage-pipe-clip-${idSuffix}`;
  const cx = 118;
  const cy = 104;
  const rIn = 64;
  const rOut = 74;
  const hD = clamp(input.hD, 0.01, 1.0);
  const hdMax = clamp(result.maxHdAllowed, 0.01, 1.0);
  const waterTopY = cy + rIn - hD * (2 * rIn);
  const maxLineY = cy + rIn - hdMax * (2 * rIn);
  const dy = waterTopY - cy;
  const dx = Math.sqrt(Math.max(0, rIn * rIn - dy * dy));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
      <div className="sm:col-span-6 flex justify-center">
        <svg
          viewBox="0 0 250 212"
          className="w-full max-w-[245px] h-auto select-none"
          role="img"
          aria-label={`Mặt cắt ống nhựa uPVC DN${input.dOut}`}
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx={cx} cy={cy} r={rIn} />
            </clipPath>
          </defs>

          {/* uPVC Pipe Outer Wall */}
          <circle
            cx={cx}
            cy={cy}
            r={rOut}
            className="fill-sky-100 dark:fill-sky-950/60 stroke-sky-600 dark:stroke-sky-500"
            strokeWidth="2"
          />
          <circle
            cx={cx}
            cy={cy}
            r={rIn}
            className="fill-white dark:fill-slate-950 stroke-slate-400 dark:stroke-slate-600"
            strokeWidth="1.2"
          />

          {/* Wastewater Fill */}
          <g clipPath={`url(#${clipId})`}>
            <rect
              x={cx - rIn}
              y={waterTopY}
              width={rIn * 2}
              height={cy + rIn - waterTopY + 2}
              className={
                result.statusAll
                  ? 'fill-teal-500/40 dark:fill-teal-400/35'
                  : 'fill-rose-500/35 dark:fill-rose-400/35'
              }
            />
            <line
              x1={cx - rIn}
              y1={waterTopY}
              x2={cx + rIn}
              y2={waterTopY}
              className={result.statusAll ? 'stroke-teal-600 dark:stroke-teal-400' : 'stroke-rose-600 dark:stroke-rose-400'}
              strokeWidth="2"
            />
          </g>

          {/* Wetted Angle */}
          {hD < 0.99 && (
            <g className="stroke-slate-400/70 dark:stroke-slate-500/70" strokeDasharray="2 2" strokeWidth="1">
              <line x1={cx} y1={cy} x2={cx - dx} y2={waterTopY} />
              <line x1={cx} y1={cy} x2={cx + dx} y2={waterTopY} />
            </g>
          )}

          {/* Max Allowable h/d Line */}
          <line
            x1={cx - rOut - 4}
            y1={maxLineY}
            x2={cx + rOut + 10}
            y2={maxLineY}
            stroke="#dc2626"
            strokeDasharray="4 3"
            strokeWidth="1.2"
          />
          <text x={cx + rOut + 12} y={maxLineY + 3} className="fill-rose-600 dark:fill-rose-400 text-[9px] font-mono font-semibold">
            max {hdMax.toFixed(2)}
          </text>

          <circle cx={cx} cy={cy} r="2" className="fill-slate-500 dark:fill-slate-400" />

          <text x={cx} y="198" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold">
            uPVC DN{Math.round(input.dOut)} (d={Math.round(input.dIn)}) · h/d = {hD.toFixed(2)}
          </text>
        </svg>
      </div>

      <div className="sm:col-span-6">
        <HydraulicGaugePanel
          velocity={result.vThuc}
          vMin={0.7}
          vMax={4.0}
          qActual={result.qThTt}
          qCap={result.qCap}
          qLabel="q_th"
          loadRatio={result.loadRatio}
          hdLabel="Độ đầy cho phép (TCVN 4474)"
          hdActual={input.hD}
          hdMax={result.maxHdAllowed}
        />
      </div>
    </div>
  );
};

/* ============================================================================
   4. TAB 4 — MẶT CẮT DỌC BỂ TỰ HOẠI 3 NGĂN (50% / 25% / 25% + 20% LƯU KHÔNG)
   ============================================================================ */
export const SepticTankDiagram: React.FC<{ result: Tab4Result }> = ({ result }) => {
  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 640 215"
        className="w-full max-h-[215px] h-auto select-none"
        role="img"
        aria-label={`Mặt cắt dọc bể tự hoại 3 ngăn dung tích ${result.wChon} m³`}
      >
        {/* Inlet Pipe */}
        <path
          d="M 18 76 L 86 76 L 86 124"
          className="stroke-slate-600 dark:stroke-slate-300"
          strokeWidth="6"
          fill="none"
          strokeLinejoin="round"
        />
        <text x="16" y="65" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono font-semibold">
          Vào ({result.qKhoi.toFixed(2)} m³/ngđ)
        </text>

        {/* Outlet Pipe */}
        <path
          d="M 554 122 L 554 84 L 622 84"
          className="stroke-slate-600 dark:stroke-slate-300"
          strokeWidth="6"
          fill="none"
          strokeLinejoin="round"
        />
        <text x="572" y="72" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono font-semibold">
          Ra cống
        </text>

        {/* Vent Pipe */}
        <line x1="175" y1="22" x2="175" y2="48" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="4" />
        <text x="184" y="34" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
          Ống thông hơi
        </text>

        {/* Tank Outer Concrete Shell */}
        <rect
          x="64"
          y="48"
          width="512"
          height="132"
          rx="3"
          className="fill-slate-100 dark:fill-slate-900 stroke-slate-600 dark:stroke-slate-400"
          strokeWidth="3"
        />

        {/* Freeboard 20% Zone */}
        <rect x="66" y="50" width="508" height="28" className="fill-amber-100/60 dark:fill-amber-900/25" />

        {/* Liquid Zone 80% */}
        <rect x="66" y="78" width="508" height="78" className="fill-sky-500/30 dark:fill-sky-400/25" />
        <line x1="66" y1="78" x2="574" y2="78" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.8" strokeDasharray="5 3" />

        {/* Sludge Layer Bottom */}
        <path
          d="M 66 156 Q 190 144 316 160 L 316 178 L 66 178 Z"
          className="fill-amber-700/35 dark:fill-amber-600/35"
        />
        <path
          d="M 324 166 Q 384 160 444 168 L 444 178 L 324 178 Z"
          className="fill-amber-700/25 dark:fill-amber-600/25"
        />
        <path
          d="M 452 170 Q 512 167 574 172 L 574 178 L 452 178 Z"
          className="fill-amber-700/15 dark:fill-amber-600/15"
        />

        {/* Baffle Wall 1 (50% mark at x = 64 + 256 = 320) with submerged slot */}
        <rect x="316" y="50" width="8" height="60" className="fill-slate-500 dark:fill-slate-400" />
        <rect x="316" y="132" width="8" height="46" className="fill-slate-500 dark:fill-slate-400" />

        {/* Baffle Wall 2 (75% mark at x = 64 + 384 = 448) with submerged slot */}
        <rect x="444" y="50" width="8" height="54" className="fill-slate-500 dark:fill-slate-400" />
        <rect x="444" y="126" width="8" height="52" className="fill-slate-500 dark:fill-slate-400" />

        {/* Freeboard Annotation */}
        <text x="568" y="67" textAnchor="end" className="fill-amber-800 dark:fill-amber-300 text-[9.5px] font-mono font-semibold">
          Lưu không +20% (Bọt khí)
        </text>

        {/* Chamber Labels */}
        <g textAnchor="middle">
          <text x="190" y="110" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">
            NGĂN CHỨA (50%)
          </text>
          <text x="190" y="126" className="fill-sky-800 dark:fill-sky-300 text-[11px] font-mono font-bold">
            ≈ {result.wChamber1.toFixed(1)} m³
          </text>

          <text x="384" y="110" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">
            NGĂN LẮNG (25%)
          </text>
          <text x="384" y="126" className="fill-sky-800 dark:fill-sky-300 text-[11px] font-mono font-bold">
            ≈ {result.wChamber2.toFixed(1)} m³
          </text>

          <text x="512" y="110" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">
            NGĂN LỌC (25%)
          </text>
          <text x="512" y="126" className="fill-sky-800 dark:fill-sky-300 text-[11px] font-mono font-bold">
            ≈ {result.wChamber3.toFixed(1)} m³
          </text>
        </g>

        {/* Overall Dimension Caption */}
        <text x="320" y="202" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono font-semibold">
          Tổng dung tích chọn: V_bể ≥ {result.wChon} m³ (W_ướt = {result.wUot.toFixed(2)} m³ · W_tổng = {result.wTong.toFixed(2)} m³)
        </text>
      </svg>
    </div>
  );
};
