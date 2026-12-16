import React from 'react';
import { Tab1Input, Tab1Result, Tab2Input, Tab2Result, Tab3Input, Tab3Result, Tab4Result } from '../../types/mep';

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/* ============================================================================
   1. TAB 1 — SƠ ĐỒ BỂ CHỨA & TRẠM BƠM ĐẨY MÁI (TCVN 4513:1988)
   ============================================================================ */
export const PumpSystemDiagram: React.FC<{
  input: Tab1Input;
  result: Tab1Result;
  compact?: boolean;
  pdfMode?: boolean;
  idSuffix?: string;
}> = ({ input, result, compact = false, pdfMode = false, idSuffix = 'ui' }) => {
  const hatchId = `pcccHatch-${idSuffix}`;
  const gradId = `waterBlue-${idSuffix}`;

  const totalTank = Math.max(1, result.wBeNgam);
  // Guarantee both regulation and PCCC zones remain visually legible even when W_cc >> W_dh
  const rawCcRatio = result.wCc / totalTank;
  const ccRatio = clamp(rawCcRatio, 0.24, 0.72);
  const dhRatio = 1 - ccRatio;

  const tankInteriorH = 74;
  const ccH = tankInteriorH * ccRatio;
  const dhH = tankInteriorH * dhRatio;

  const totalWater = Math.max(0.001, result.totalUseDay);
  const shPct = (result.qShNgd / totalWater) * 100;
  const treePct = (result.qTuoiDay / totalWater) * 100;
  const roadPct = (result.qRuaDay / totalWater) * 100;

  const vOptimal = result.velocityStatus === 'optimal';

  // Explicit hex palette guarantees crisp rendering in SVG-to-PNG PDF export (never falls back to black)
  const c = pdfMode
    ? {
        ground: '#cbd5e1',
        muted: '#64748b',
        text: '#0f172a',
        subText: '#334155',
        tankBg: '#f8fafc',
        tankStroke: '#475569',
        pipe: '#0284c7',
        pumpFill: '#ffffff',
        accent: '#0369a1',
        velColor: vOptimal ? '#059669' : '#d97706',
        roofSlab: '#94a3b8',
      }
    : undefined;

  return (
    <div className="space-y-3">
      <div className={pdfMode ? 'w-full overflow-visible' : 'w-full overflow-x-auto'}>
        <svg
          viewBox="0 0 680 236"
          className={`w-full ${compact ? 'max-h-[180px]' : 'max-h-[235px]'} h-auto select-none`}
          role="img"
          aria-label="Sơ đồ nguyên lý bể chứa và trạm bơm đẩy mái"
        >
          <defs>
            <pattern id={hatchId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="2" />
            </pattern>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.92" />
            </linearGradient>
          </defs>

          {/* Ground level dashed reference */}
          <line
            x1="18"
            y1="196"
            x2="660"
            y2="196"
            stroke={c ? c.ground : undefined}
            className={c ? undefined : 'stroke-slate-300 dark:stroke-slate-700'}
            strokeDasharray="5 4"
            strokeWidth="1.2"
          />
          <text
            x="30"
            y="214"
            fill={c ? c.muted : undefined}
            className={c ? 'text-[10px] font-mono' : 'fill-slate-400 dark:fill-slate-500 text-[10px] font-mono'}
          >
            COS ±0.000 (Mặt nền)
          </text>

          {/* Underground Tank */}
          <g transform="translate(30, 108)">
            <rect
              x="0"
              y="0"
              width="162"
              height="86"
              rx="3"
              fill={c ? c.tankBg : undefined}
              stroke={c ? c.tankStroke : undefined}
              className={c ? undefined : 'fill-slate-100 dark:fill-slate-800/80 stroke-slate-500 dark:stroke-slate-400'}
              strokeWidth="2"
            />
            {/* W_dh (top water zone) */}
            <rect x="3" y={83 - ccH - dhH} width="156" height={dhH} fill={`url(#${gradId})`} />
            {/* W_cc (bottom reserve zone) */}
            <rect x="3" y={83 - ccH} width="156" height={ccH} fill="#fef3c7" fillOpacity="0.9" />
            <rect x="3" y={83 - ccH} width="156" height={ccH} fill={`url(#${hatchId})`} />
            <line x1="3" y1={83 - ccH} x2="159" y2={83 - ccH} stroke="#d97706" strokeWidth="1.2" strokeDasharray="3 2" />

            <text
              x="81"
              y="-9"
              textAnchor="middle"
              fill={c ? c.text : undefined}
              className={c ? 'text-[11px] font-semibold' : 'fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold'}
            >
              Bể ngầm: W ≥ {result.wBeNgamChon} m³
            </text>
            <text
              x="81"
              y={83 - ccH - dhH / 2 + 4}
              textAnchor="middle"
              fill="#ffffff"
              className="text-[10px] font-mono font-semibold"
            >
              W_đh {result.wDh.toFixed(1)} m³
            </text>
            <text
              x="81"
              y={83 - ccH / 2 + 4}
              textAnchor="middle"
              fill="#78350f"
              className="text-[10px] font-mono font-semibold"
            >
              PCCC {result.wCc.toFixed(1)} m³
            </text>
          </g>

          {/* Suction & Pump Unit */}
          <path
            d="M 192 172 L 254 172"
            stroke={c ? c.pipe : undefined}
            className={c ? undefined : 'stroke-sky-600 dark:stroke-sky-400'}
            strokeWidth="4"
            fill="none"
          />
          <g transform="translate(278, 172)">
            <circle
              cx="0"
              cy="0"
              r="20"
              fill={c ? c.pumpFill : undefined}
              stroke={c ? c.pipe : undefined}
              className={c ? undefined : 'fill-white dark:fill-slate-900 stroke-sky-600 dark:stroke-sky-400'}
              strokeWidth="2.5"
            />
            <polygon
              points="-7,-8 10,0 -7,8"
              fill={c ? c.pipe : undefined}
              className={c ? undefined : 'fill-sky-600 dark:fill-sky-400'}
            />
            <text
              x="0"
              y="36"
              textAnchor="middle"
              fill={c ? c.text : undefined}
              className={c ? 'text-[10.5px] font-mono font-semibold' : 'fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold'}
            >
              Bơm (1CT+1DP)
            </text>
            <text
              x="0"
              y="51"
              textAnchor="middle"
              fill={c ? c.accent : undefined}
              className={c ? 'text-[10px] font-mono font-semibold' : 'fill-sky-700 dark:fill-sky-300 text-[10px] font-mono font-semibold'}
            >
              Q≥{result.qBomChon}m³/h · H≥{result.hBomChon}m
            </text>
          </g>

          {/* Rising Main Pipe */}
          <path
            d="M 298 172 L 368 172 L 368 48 L 456 48"
            stroke={c ? c.pipe : undefined}
            className={c ? undefined : 'stroke-sky-600 dark:stroke-sky-400'}
            strokeWidth="4"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Pipe Flow Label */}
          <g transform="translate(382, 118)">
            <text
              x="0"
              y="0"
              fill={c ? c.text : undefined}
              className={c ? 'text-[10.5px] font-mono font-semibold' : 'fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold'}
            >
              Ống đẩy DN{Math.round(input.dOng)}
            </text>
            <text
              x="0"
              y="15"
              fill={c ? c.muted : undefined}
              className={c ? 'text-[10px] font-mono' : 'fill-slate-500 dark:fill-slate-400 text-[10px] font-mono'}
            >
              L = {input.lOng} m · C = {input.cH}
            </text>
            <text
              x="0"
              y="30"
              fill={c ? c.velColor : undefined}
              className={
                c
                  ? 'text-[10px] font-mono font-semibold'
                  : `text-[10px] font-mono font-semibold ${
                      vOptimal ? 'fill-emerald-600 dark:fill-emerald-400' : 'fill-amber-600 dark:fill-amber-400'
                    }`
              }
            >
              v = {result.vThuc.toFixed(2)} m/s · Hw = {result.hW.toFixed(2)} m
            </text>
          </g>

          {/* Roof Tank */}
          <g transform="translate(456, 28)">
            <rect
              x="0"
              y="0"
              width="126"
              height="66"
              rx="3"
              fill={c ? c.tankBg : undefined}
              stroke={c ? c.tankStroke : undefined}
              className={c ? undefined : 'fill-slate-100 dark:fill-slate-800/80 stroke-slate-500 dark:stroke-slate-400'}
              strokeWidth="2"
            />
            <rect x="3" y="18" width="120" height="45" fill={`url(#${gradId})`} />
            <text
              x="63"
              y="-8"
              textAnchor="middle"
              fill={c ? c.text : undefined}
              className={c ? 'text-[11px] font-semibold' : 'fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold'}
            >
              Két nước mái: W ≥ {result.vBeMaiChon} m³
            </text>
            <text x="63" y="45" textAnchor="middle" fill="#ffffff" className="text-[10px] font-mono font-semibold">
              30% Qsh × 1.25
            </text>
            {/* Roof Slab */}
            <line
              x1="-10"
              y1="68"
              x2="136"
              y2="68"
              stroke={c ? c.roofSlab : undefined}
              className={c ? undefined : 'stroke-slate-400 dark:stroke-slate-600'}
              strokeWidth="3"
            />
          </g>

          {/* Elevation Dimension Line (H_hh + H_td) */}
          <g transform="translate(600, 0)">
            <line
              x1="0"
              y1="48"
              x2="0"
              y2="194"
              stroke={c ? c.roofSlab : undefined}
              className={c ? undefined : 'stroke-slate-400 dark:stroke-slate-500'}
              strokeWidth="1.2"
            />
            <line
              x1="-5"
              y1="48"
              x2="5"
              y2="48"
              stroke={c ? c.roofSlab : undefined}
              className={c ? undefined : 'stroke-slate-400 dark:stroke-slate-500'}
              strokeWidth="1.2"
            />
            <line
              x1="-5"
              y1="194"
              x2="5"
              y2="194"
              stroke={c ? c.roofSlab : undefined}
              className={c ? undefined : 'stroke-slate-400 dark:stroke-slate-500'}
              strokeWidth="1.2"
            />
            <text
              x="9"
              y="108"
              fill={c ? c.subText : undefined}
              className={c ? 'text-[10px] font-mono' : 'fill-slate-600 dark:fill-slate-300 text-[10px] font-mono'}
            >
              H_hh={input.hHh}m
            </text>
            <text
              x="9"
              y="123"
              fill={c ? c.muted : undefined}
              className={c ? 'text-[10px] font-mono' : 'fill-slate-500 dark:fill-slate-400 text-[10px] font-mono'}
            >
              H_td={input.hTd}m
            </text>
            <text
              x="9"
              y="138"
              fill={c ? c.accent : undefined}
              className={c ? 'text-[10px] font-mono font-semibold' : 'fill-sky-700 dark:fill-sky-300 text-[10px] font-mono font-semibold'}
            >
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
        <div
          className="h-2.5 w-full rounded-sm overflow-hidden flex bg-slate-100 dark:bg-slate-800"
          style={pdfMode ? { backgroundColor: '#f1f5f9' } : undefined}
        >
          <div
            style={{ width: `${shPct}%`, ...(pdfMode ? { backgroundColor: '#0284c7' } : {}) }}
            className="bg-sky-600 dark:bg-sky-500 transition-all duration-200"
          />
          <div
            style={{ width: `${treePct}%`, ...(pdfMode ? { backgroundColor: '#10b981' } : {}) }}
            className="bg-emerald-500 dark:bg-emerald-400 transition-all duration-200"
          />
          <div
            style={{ width: `${roadPct}%`, ...(pdfMode ? { backgroundColor: '#f59e0b' } : {}) }}
            className="bg-amber-500 dark:bg-amber-400 transition-all duration-200"
          />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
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
  pdfMode?: boolean;
}> = ({
  velocity,
  vMin,
  vMax,
  qActual,
  qCap,
  qLabel,
  loadRatio,
  hdLabel,
  hdActual,
  hdMax,
  hdUnit = '',
  pdfMode = false,
}) => {
  const scaleMax = Math.max(vMax * 1.18, velocity * 1.1, 1);
  const vMinPct = clamp((vMin / scaleMax) * 100, 0, 100);
  const vMaxPct = clamp((vMax / scaleMax) * 100, 0, 100);
  const vPinPct = clamp((velocity / scaleMax) * 100, 0, 99);
  const vOk = velocity >= vMin && velocity <= vMax;

  const loadBarPct = clamp(loadRatio, 0, 100);
  const qOk = qCap >= qActual;
  const hdOk = hdActual <= hdMax;

  return (
    <div className="flex flex-col justify-center space-y-3.5">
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
        <div
          className="relative h-3 w-full rounded-sm bg-slate-200 dark:bg-slate-800 overflow-hidden"
          style={pdfMode ? { backgroundColor: '#e2e8f0' } : undefined}
        >
          {/* Compliant zone */}
          <div
            className="absolute top-0 bottom-0 bg-emerald-500/25 dark:bg-emerald-400/25 border-x border-emerald-600/60 dark:border-emerald-400/60"
            style={{
              left: `${vMinPct}%`,
              width: `${Math.max(2, vMaxPct - vMinPct)}%`,
              ...(pdfMode ? { backgroundColor: '#a7f3d0', borderColor: '#059669' } : {}),
            }}
          />
          {/* Actual velocity marker */}
          <div
            className={`absolute top-0 bottom-0 w-1.5 -ml-0.5 transition-all duration-200 ${
              vOk ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-rose-600 dark:bg-rose-400'
            }`}
            style={{
              left: `${vPinPct}%`,
              ...(pdfMode ? { backgroundColor: vOk ? '#059669' : '#e11d48' } : {}),
            }}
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
        <div
          className="h-2.5 w-full rounded-sm bg-slate-200 dark:bg-slate-800 overflow-hidden"
          style={pdfMode ? { backgroundColor: '#e2e8f0' } : undefined}
        >
          <div
            className={`h-full transition-all duration-200 ${
              !qOk
                ? 'bg-rose-600 dark:bg-rose-500'
                : loadRatio > 85
                ? 'bg-amber-500 dark:bg-amber-400'
                : 'bg-sky-600 dark:bg-sky-500'
            }`}
            style={{
              width: `${loadBarPct}%`,
              ...(pdfMode
                ? { backgroundColor: !qOk ? '#e11d48' : loadRatio > 85 ? '#f59e0b' : '#0284c7' }
                : {}),
            }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1">
          <span>
            {qLabel}: {qActual.toFixed(1)} L/s
          </span>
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
export const StormSectionDiagram: React.FC<{
  input: Tab2Input;
  result: Tab2Result;
  idSuffix?: string;
  pdfMode?: boolean;
}> = ({ input, result, idSuffix = 'tab2', pdfMode = false }) => {
  const clipId = `storm-pipe-clip-${idSuffix}`;

  if (input.sectionType === 'circular') {
    const cx = 122;
    const cy = 98;
    const rIn = 62;
    const rOut = 74;
    const hD = clamp(input.p2, 0.01, 1.0);
    const hdMax = clamp(result.hdMaxAllow, 0.01, 1.0);
    const waterTopY = cy + rIn - hD * (2 * rIn);
    const maxLineY = cy + rIn - hdMax * (2 * rIn);

    const dy = waterTopY - cy;
    const dx = Math.sqrt(Math.max(0, rIn * rIn - dy * dy));

    const waterFillHex = result.statusAll ? '#bae6fd' : '#fecdd3';
    const waterStrokeHex = result.statusAll ? '#0284c7' : '#e11d48';

    return (
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
        <div className="sm:col-span-5 flex justify-center">
          <svg
            viewBox="0 0 282 204"
            className={`w-full ${pdfMode ? 'max-w-[235px]' : 'max-w-[255px]'} h-auto select-none`}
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
              fill={pdfMode ? '#e2e8f0' : undefined}
              stroke={pdfMode ? '#64748b' : undefined}
              className={pdfMode ? undefined : 'fill-slate-200 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-400'}
              strokeWidth="1.8"
            />
            {/* Inner Pipe Bore */}
            <circle
              cx={cx}
              cy={cy}
              r={rIn}
              fill={pdfMode ? '#ffffff' : undefined}
              stroke={pdfMode ? '#64748b' : undefined}
              className={pdfMode ? undefined : 'fill-white dark:fill-slate-950 stroke-slate-500 dark:stroke-slate-500'}
              strokeWidth="1.5"
            />

            {/* Water Fill clipped inside bore */}
            <g clipPath={`url(#${clipId})`}>
              <rect
                x={cx - rIn}
                y={waterTopY}
                width={rIn * 2}
                height={cy + rIn - waterTopY + 2}
                fill={pdfMode ? waterFillHex : undefined}
                className={
                  pdfMode
                    ? undefined
                    : result.statusAll
                    ? 'fill-sky-500/40 dark:fill-sky-400/35'
                    : 'fill-rose-500/35 dark:fill-rose-400/35'
                }
              />
              <line
                x1={cx - rIn}
                y1={waterTopY}
                x2={cx + rIn}
                y2={waterTopY}
                stroke={pdfMode ? waterStrokeHex : undefined}
                className={
                  pdfMode
                    ? undefined
                    : result.statusAll
                    ? 'stroke-sky-600 dark:stroke-sky-400'
                    : 'stroke-rose-600 dark:stroke-rose-400'
                }
                strokeWidth="2"
              />
            </g>

            {/* Wetted Central Angle Radii */}
            {hD < 0.99 && (
              <g
                stroke={pdfMode ? '#94a3b8' : undefined}
                className={pdfMode ? undefined : 'stroke-slate-400/70 dark:stroke-slate-500/70'}
                strokeDasharray="2 2"
                strokeWidth="1"
              >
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
              strokeWidth="1.3"
            />
            <text
              x={cx + rOut + 14}
              y={maxLineY + 3.5}
              fill={pdfMode ? '#dc2626' : undefined}
              className={pdfMode ? 'text-[9.5px] font-mono font-semibold' : 'fill-rose-600 dark:fill-rose-400 text-[9.5px] font-mono font-semibold'}
            >
              max {hdMax.toFixed(2)}
            </text>

            {/* Center dot */}
            <circle
              cx={cx}
              cy={cy}
              r="2.2"
              fill={pdfMode ? '#475569' : undefined}
              className={pdfMode ? undefined : 'fill-slate-500 dark:fill-slate-400'}
            />

            {/* Water depth dimension on left */}
            <line
              x1="28"
              y1={waterTopY}
              x2="28"
              y2={cy + rIn}
              stroke={pdfMode ? '#0284c7' : undefined}
              className={pdfMode ? undefined : 'stroke-sky-600 dark:stroke-sky-400'}
              strokeWidth="1.2"
            />
            <line
              x1="24"
              y1={waterTopY}
              x2="32"
              y2={waterTopY}
              stroke={pdfMode ? '#0284c7' : undefined}
              className={pdfMode ? undefined : 'stroke-sky-600 dark:stroke-sky-400'}
              strokeWidth="1.2"
            />
            <line
              x1="24"
              y1={cy + rIn}
              x2="32"
              y2={cy + rIn}
              stroke={pdfMode ? '#0284c7' : undefined}
              className={pdfMode ? undefined : 'stroke-sky-600 dark:stroke-sky-400'}
              strokeWidth="1.2"
            />
            <text
              x="21"
              y={(waterTopY + cy + rIn) / 2 + 3.5}
              textAnchor="end"
              fill={pdfMode ? '#0369a1' : undefined}
              className={pdfMode ? 'text-[10px] font-mono font-semibold' : 'fill-sky-700 dark:fill-sky-300 text-[10px] font-mono font-semibold'}
            >
              h
            </text>

            {/* Bottom caption */}
            <text
              x="141"
              y="194"
              textAnchor="middle"
              fill={pdfMode ? '#0f172a' : undefined}
              className={pdfMode ? 'text-[10.5px] font-mono font-semibold' : 'fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold'}
            >
              BTCT D{Math.round(input.p1)} · h/D = {hD.toFixed(2)} · θ = {result.thetaDeg.toFixed(0)}°
            </text>
          </svg>
        </div>

        <div className="sm:col-span-7">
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
            pdfMode={pdfMode}
          />
        </div>
      </div>
    );
  }

  // Rectangular Open Channel Cross-Section
  const bMm = Math.max(100, input.p1);
  const hMm = Math.max(50, input.p2);
  const wallH = hMm + 200;
  const maxDim = Math.max(bMm, wallH);
  const scale = 122 / maxDim;
  const drawW = clamp(bMm * scale, 58, 134);
  const drawWallH = clamp(wallH * scale, 62, 122);
  const drawWaterH = clamp((hMm / wallH) * drawWallH, 16, drawWallH - 14);

  const x0 = 136 - drawW / 2;
  const yBottom = 160;
  const yTop = yBottom - drawWallH;
  const yWater = yBottom - drawWaterH;

  const waterFillHex = result.statusAll ? '#bae6fd' : '#fecdd3';
  const waterStrokeHex = result.statusAll ? '#0284c7' : '#e11d48';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
      <div className="sm:col-span-5 flex justify-center">
        <svg
          viewBox="0 0 282 204"
          className={`w-full ${pdfMode ? 'max-w-[235px]' : 'max-w-[255px]'} h-auto select-none`}
          role="img"
          aria-label={`Mặt cắt mương chữ nhật B=${input.p1}mm, h=${input.p2}mm`}
        >
          {/* Water Fill */}
          <rect
            x={x0}
            y={yWater}
            width={drawW}
            height={drawWaterH}
            fill={pdfMode ? waterFillHex : undefined}
            className={
              pdfMode
                ? undefined
                : result.statusAll
                ? 'fill-sky-500/40 dark:fill-sky-400/35'
                : 'fill-rose-500/35 dark:fill-rose-400/35'
            }
          />
          <line
            x1={x0}
            y1={yWater}
            x2={x0 + drawW}
            y2={yWater}
            stroke={pdfMode ? waterStrokeHex : undefined}
            className={
              pdfMode
                ? undefined
                : result.statusAll
                ? 'stroke-sky-600 dark:stroke-sky-400'
                : 'stroke-rose-600 dark:stroke-rose-400'
            }
            strokeWidth="2"
          />

          {/* U-shaped Concrete Channel Walls */}
          <path
            d={`M ${x0 - 12} ${yTop} L ${x0} ${yTop} L ${x0} ${yBottom} L ${x0 + drawW} ${yBottom} L ${x0 + drawW} ${yTop} L ${x0 + drawW + 12} ${yTop} L ${x0 + drawW + 12} ${yBottom + 12} L ${x0 - 12} ${yBottom + 12} Z`}
            fill={pdfMode ? '#e2e8f0' : undefined}
            stroke={pdfMode ? '#64748b' : undefined}
            className={pdfMode ? undefined : 'fill-slate-200 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-400'}
            strokeWidth="1.6"
          />

          {/* Freeboard label */}
          <text
            x={x0 + drawW + 18}
            y={(yTop + yWater) / 2 + 3}
            fill={pdfMode ? '#64748b' : undefined}
            className={pdfMode ? 'text-[9.5px] font-mono' : 'fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono'}
          >
            ≥0.2m
          </text>

          {/* Depth h label */}
          <line
            x1={x0 - 20}
            y1={yWater}
            x2={x0 - 20}
            y2={yBottom}
            stroke={pdfMode ? '#0284c7' : undefined}
            className={pdfMode ? undefined : 'stroke-sky-600 dark:stroke-sky-400'}
            strokeWidth="1.2"
          />
          <text
            x={x0 - 24}
            y={(yWater + yBottom) / 2 + 3}
            textAnchor="end"
            fill={pdfMode ? '#0369a1' : undefined}
            className={pdfMode ? 'text-[9.5px] font-mono font-semibold' : 'fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono font-semibold'}
          >
            h={Math.round(hMm)}
          </text>

          {/* Width B label */}
          <text
            x="141"
            y="194"
            textAnchor="middle"
            fill={pdfMode ? '#0f172a' : undefined}
            className={pdfMode ? 'text-[10.5px] font-mono font-semibold' : 'fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold'}
          >
            Mương B={Math.round(bMm)} mm · h={Math.round(hMm)} mm
          </text>
        </svg>
      </div>

      <div className="sm:col-span-7">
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
          pdfMode={pdfMode}
        />
      </div>
    </div>
  );
};

/* ============================================================================
   3. TAB 3 — MẶT CẮT ỐNG NHỰA uPVC THOÁT NƯỚC THẢI (TCVN 4474:1987)
   ============================================================================ */
export const SewagePipeDiagram: React.FC<{
  input: Tab3Input;
  result: Tab3Result;
  idSuffix?: string;
  pdfMode?: boolean;
}> = ({ input, result, idSuffix = 'tab3', pdfMode = false }) => {
  const clipId = `sewage-pipe-clip-${idSuffix}`;
  const cx = 122;
  const cy = 98;
  const rIn = 62;
  const rOut = 72;
  const hD = clamp(input.hD, 0.01, 1.0);
  const hdMax = clamp(result.maxHdAllowed, 0.01, 1.0);
  const waterTopY = cy + rIn - hD * (2 * rIn);
  const maxLineY = cy + rIn - hdMax * (2 * rIn);
  const dy = waterTopY - cy;
  const dx = Math.sqrt(Math.max(0, rIn * rIn - dy * dy));

  const waterFillHex = result.statusAll ? '#99f6e4' : '#fecdd3';
  const waterStrokeHex = result.statusAll ? '#0d9488' : '#e11d48';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
      <div className="sm:col-span-5 flex justify-center">
        <svg
          viewBox="0 0 282 204"
          className={`w-full ${pdfMode ? 'max-w-[235px]' : 'max-w-[255px]'} h-auto select-none`}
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
            fill={pdfMode ? '#e0f2fe' : undefined}
            stroke={pdfMode ? '#0284c7' : undefined}
            className={pdfMode ? undefined : 'fill-sky-100 dark:fill-sky-950/60 stroke-sky-600 dark:stroke-sky-500'}
            strokeWidth="2"
          />
          <circle
            cx={cx}
            cy={cy}
            r={rIn}
            fill={pdfMode ? '#ffffff' : undefined}
            stroke={pdfMode ? '#64748b' : undefined}
            className={pdfMode ? undefined : 'fill-white dark:fill-slate-950 stroke-slate-400 dark:stroke-slate-600'}
            strokeWidth="1.2"
          />

          {/* Wastewater Fill */}
          <g clipPath={`url(#${clipId})`}>
            <rect
              x={cx - rIn}
              y={waterTopY}
              width={rIn * 2}
              height={cy + rIn - waterTopY + 2}
              fill={pdfMode ? waterFillHex : undefined}
              className={
                pdfMode
                  ? undefined
                  : result.statusAll
                  ? 'fill-teal-500/40 dark:fill-teal-400/35'
                  : 'fill-rose-500/35 dark:fill-rose-400/35'
              }
            />
            <line
              x1={cx - rIn}
              y1={waterTopY}
              x2={cx + rIn}
              y2={waterTopY}
              stroke={pdfMode ? waterStrokeHex : undefined}
              className={
                pdfMode
                  ? undefined
                  : result.statusAll
                  ? 'stroke-teal-600 dark:stroke-teal-400'
                  : 'stroke-rose-600 dark:stroke-rose-400'
              }
              strokeWidth="2"
            />
          </g>

          {/* Wetted Angle */}
          {hD < 0.99 && (
            <g
              stroke={pdfMode ? '#94a3b8' : undefined}
              className={pdfMode ? undefined : 'stroke-slate-400/70 dark:stroke-slate-500/70'}
              strokeDasharray="2 2"
              strokeWidth="1"
            >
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
            strokeWidth="1.3"
          />
          <text
            x={cx + rOut + 14}
            y={maxLineY + 3.5}
            fill={pdfMode ? '#dc2626' : undefined}
            className={pdfMode ? 'text-[9.5px] font-mono font-semibold' : 'fill-rose-600 dark:fill-rose-400 text-[9.5px] font-mono font-semibold'}
          >
            max {hdMax.toFixed(2)}
          </text>

          <circle
            cx={cx}
            cy={cy}
            r="2.2"
            fill={pdfMode ? '#475569' : undefined}
            className={pdfMode ? undefined : 'fill-slate-500 dark:fill-slate-400'}
          />

          <text
            x="141"
            y="194"
            textAnchor="middle"
            fill={pdfMode ? '#0f172a' : undefined}
            className={pdfMode ? 'text-[10.5px] font-mono font-semibold' : 'fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold'}
          >
            uPVC DN{Math.round(input.dOut)} (d={Math.round(input.dIn)}) · h/d = {hD.toFixed(2)}
          </text>
        </svg>
      </div>

      <div className="sm:col-span-7">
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
          pdfMode={pdfMode}
        />
      </div>
    </div>
  );
};

/* ============================================================================
   4. TAB 4 — MẶT CẮT DỌC BỂ TỰ HOẠI 3 NGĂN (50% / 25% / 25% + 20% LƯU KHÔNG)
   ============================================================================ */
export const SepticTankDiagram: React.FC<{ result: Tab4Result; pdfMode?: boolean }> = ({
  result,
  pdfMode = false,
}) => {
  // Tank sits cleanly from x=116 to x=564 (width=448), leaving ample margins for Inlet & Outlet annotations
  return (
    <div className={pdfMode ? 'w-full overflow-visible' : 'w-full overflow-x-auto'}>
      <svg
        viewBox="0 0 680 218"
        className={`w-full ${pdfMode ? 'max-h-[195px]' : 'max-h-[218px]'} h-auto select-none`}
        role="img"
        aria-label={`Mặt cắt dọc bể tự hoại 3 ngăn dung tích ${result.wChon} m³`}
      >
        {/* Inlet Pipe */}
        <path
          d="M 22 80 L 138 80 L 138 126"
          stroke={pdfMode ? '#334155' : undefined}
          className={pdfMode ? undefined : 'stroke-slate-600 dark:stroke-slate-300'}
          strokeWidth="6"
          fill="none"
          strokeLinejoin="round"
        />
        <text
          x="18"
          y="62"
          fill={pdfMode ? '#334155' : undefined}
          className={pdfMode ? 'text-[10px] font-mono font-semibold' : 'fill-slate-600 dark:fill-slate-300 text-[10px] font-mono font-semibold'}
        >
          Nước vào
        </text>
        <text
          x="18"
          y="74"
          fill={pdfMode ? '#0369a1' : undefined}
          className={pdfMode ? 'text-[9.5px] font-mono font-semibold' : 'fill-sky-700 dark:fill-sky-400 text-[9.5px] font-mono font-semibold'}
        >
          {result.qKhoi.toFixed(2)} m³/ngđ
        </text>

        {/* Outlet Pipe */}
        <path
          d="M 542 126 L 542 86 L 652 86"
          stroke={pdfMode ? '#334155' : undefined}
          className={pdfMode ? undefined : 'stroke-slate-600 dark:stroke-slate-300'}
          strokeWidth="6"
          fill="none"
          strokeLinejoin="round"
        />
        <text
          x="578"
          y="76"
          fill={pdfMode ? '#334155' : undefined}
          className={pdfMode ? 'text-[10px] font-mono font-semibold' : 'fill-slate-600 dark:fill-slate-300 text-[10px] font-mono font-semibold'}
        >
          Ra hố ga
        </text>

        {/* Vent Pipe */}
        <line
          x1="210"
          y1="20"
          x2="210"
          y2="48"
          stroke={pdfMode ? '#64748b' : undefined}
          className={pdfMode ? undefined : 'stroke-slate-500 dark:stroke-slate-400'}
          strokeWidth="4"
        />
        <text
          x="219"
          y="33"
          fill={pdfMode ? '#475569' : undefined}
          className={pdfMode ? 'text-[10px] font-mono' : 'fill-slate-500 dark:fill-slate-400 text-[10px] font-mono'}
        >
          Ống thông hơi
        </text>

        {/* Tank Outer Concrete Shell (x=116..564, w=448, y=48..180, h=132) */}
        <rect
          x="116"
          y="48"
          width="448"
          height="132"
          rx="3"
          fill={pdfMode ? '#f8fafc' : undefined}
          stroke={pdfMode ? '#475569' : undefined}
          className={pdfMode ? undefined : 'fill-slate-100 dark:fill-slate-900 stroke-slate-600 dark:stroke-slate-400'}
          strokeWidth="3"
        />

        {/* Freeboard 20% Zone */}
        <rect
          x="118"
          y="50"
          width="444"
          height="28"
          fill={pdfMode ? '#fef3c7' : undefined}
          className={pdfMode ? undefined : 'fill-amber-100/60 dark:fill-amber-900/25'}
        />

        {/* Liquid Zone 80% */}
        <rect
          x="118"
          y="78"
          width="444"
          height="78"
          fill={pdfMode ? '#bae6fd' : undefined}
          className={pdfMode ? undefined : 'fill-sky-500/30 dark:fill-sky-400/25'}
        />
        <line
          x1="118"
          y1="78"
          x2="562"
          y2="78"
          stroke={pdfMode ? '#0284c7' : undefined}
          className={pdfMode ? undefined : 'stroke-sky-600 dark:stroke-sky-400'}
          strokeWidth="1.8"
          strokeDasharray="5 3"
        />

        {/* Sludge Layer Bottom */}
        <path
          d="M 118 156 Q 228 144 336 160 L 336 178 L 118 178 Z"
          fill={pdfMode ? '#d6b38c' : undefined}
          className={pdfMode ? undefined : 'fill-amber-700/35 dark:fill-amber-600/35'}
        />
        <path
          d="M 344 166 Q 396 160 448 168 L 448 178 L 344 178 Z"
          fill={pdfMode ? '#e2c7a8' : undefined}
          className={pdfMode ? undefined : 'fill-amber-700/25 dark:fill-amber-600/25'}
        />
        <path
          d="M 456 170 Q 508 167 562 172 L 562 178 L 456 178 Z"
          fill={pdfMode ? '#ebd9c3' : undefined}
          className={pdfMode ? undefined : 'fill-amber-700/15 dark:fill-amber-600/15'}
        />

        {/* Baffle Wall 1 (50% mark at x = 116 + 224 = 340) */}
        <rect
          x="336"
          y="50"
          width="8"
          height="58"
          fill={pdfMode ? '#64748b' : undefined}
          className={pdfMode ? undefined : 'fill-slate-500 dark:fill-slate-400'}
        />
        <rect
          x="336"
          y="130"
          width="8"
          height="48"
          fill={pdfMode ? '#64748b' : undefined}
          className={pdfMode ? undefined : 'fill-slate-500 dark:fill-slate-400'}
        />

        {/* Baffle Wall 2 (75% mark at x = 116 + 336 = 452) */}
        <rect
          x="448"
          y="50"
          width="8"
          height="52"
          fill={pdfMode ? '#64748b' : undefined}
          className={pdfMode ? undefined : 'fill-slate-500 dark:fill-slate-400'}
        />
        <rect
          x="448"
          y="124"
          width="8"
          height="54"
          fill={pdfMode ? '#64748b' : undefined}
          className={pdfMode ? undefined : 'fill-slate-500 dark:fill-slate-400'}
        />

        {/* Freeboard Annotation */}
        <text
          x="556"
          y="67"
          textAnchor="end"
          fill={pdfMode ? '#92400e' : undefined}
          className={pdfMode ? 'text-[9.5px] font-mono font-semibold' : 'fill-amber-800 dark:fill-amber-300 text-[9.5px] font-mono font-semibold'}
        >
          Lưu không +20% (Bọt khí)
        </text>

        {/* Chamber Labels */}
        <g textAnchor="middle">
          <text
            x="228"
            y="112"
            fill={pdfMode ? '#0f172a' : undefined}
            className={pdfMode ? 'text-[11px] font-semibold' : 'fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold'}
          >
            NGĂN CHỨA (50%)
          </text>
          <text
            x="228"
            y="128"
            fill={pdfMode ? '#0369a1' : undefined}
            className={pdfMode ? 'text-[11px] font-mono font-bold' : 'fill-sky-800 dark:fill-sky-300 text-[11px] font-mono font-bold'}
          >
            ≈ {result.wChamber1.toFixed(1)} m³
          </text>

          <text
            x="396"
            y="112"
            fill={pdfMode ? '#0f172a' : undefined}
            className={pdfMode ? 'text-[11px] font-semibold' : 'fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold'}
          >
            NGĂN LẮNG (25%)
          </text>
          <text
            x="396"
            y="128"
            fill={pdfMode ? '#0369a1' : undefined}
            className={pdfMode ? 'text-[11px] font-mono font-bold' : 'fill-sky-800 dark:fill-sky-300 text-[11px] font-mono font-bold'}
          >
            ≈ {result.wChamber2.toFixed(1)} m³
          </text>

          <text
            x="508"
            y="112"
            fill={pdfMode ? '#0f172a' : undefined}
            className={pdfMode ? 'text-[11px] font-semibold' : 'fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold'}
          >
            NGĂN LỌC (25%)
          </text>
          <text
            x="508"
            y="128"
            fill={pdfMode ? '#0369a1' : undefined}
            className={pdfMode ? 'text-[11px] font-mono font-bold' : 'fill-sky-800 dark:fill-sky-300 text-[11px] font-mono font-bold'}
          >
            ≈ {result.wChamber3.toFixed(1)} m³
          </text>
        </g>

        {/* Overall Dimension Caption */}
        <text
          x="340"
          y="204"
          textAnchor="middle"
          fill={pdfMode ? '#0f172a' : undefined}
          className={pdfMode ? 'text-[11px] font-mono font-semibold' : 'fill-slate-700 dark:fill-slate-200 text-[11px] font-mono font-semibold'}
        >
          Tổng dung tích chọn: V_bể ≥ {result.wChon} m³ (W_ướt = {result.wUot.toFixed(2)} m³ · W_tổng = {result.wTong.toFixed(2)} m³)
        </text>
      </svg>
    </div>
  );
};
