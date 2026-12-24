import React from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { AllCalculationResults, AuditCondition, ProjectState } from '../../types/mep';
import {
  PumpSystemDiagram,
  SepticTankDiagram,
  SewagePipeDiagram,
  StormSectionDiagram,
} from '../diagrams/HydraulicDiagrams';

interface ComprehensiveReportSheetProps {
  project: ProjectState;
  results: AllCalculationResults;
  idPrefix?: string;
  forceLight?: boolean;
}

const StatusBadgeInline: React.FC<{ status: 'pass' | 'warn' | 'fail'; pdfMode?: boolean }> = ({
  status,
  pdfMode = false,
}) => {
  if (status === 'pass') {
    return (
      <span
        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap"
        style={pdfMode ? { color: '#047857' } : undefined}
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" stroke={pdfMode ? '#059669' : undefined} />
        ĐẠT
      </span>
    );
  }
  if (status === 'warn') {
    return (
      <span
        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap"
        style={pdfMode ? { color: '#b45309' } : undefined}
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" stroke={pdfMode ? '#d97706' : undefined} />
        CẢNH BÁO
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap"
      style={pdfMode ? { color: '#e11d48' } : undefined}
    >
      <XCircle className="w-3.5 h-3.5 shrink-0" stroke={pdfMode ? '#e11d48' : undefined} />
      KHÔNG ĐẠT
    </span>
  );
};

const SectionTitleBar: React.FC<{
  index: string;
  title: string;
  subtitle: string;
  rightBadge?: React.ReactNode;
}> = ({ index, title, subtitle, rightBadge }) => (
  <div className="pb-2 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] font-bold text-[#1152b8] dark:text-[#4c96ff] shrink-0">
          {index}
        </span>
        <span className="text-[13.5px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {title}
        </span>
      </div>
      <div className="mt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-snug">
        {subtitle}
      </div>
    </div>
    {rightBadge && <div className="shrink-0 pt-0.5">{rightBadge}</div>}
  </div>
);

const CompactAuditTable: React.FC<{
  conditions: AuditCondition[];
  title: string;
  pdfMode?: boolean;
}> = ({ conditions, title, pdfMode = false }) => (
  <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
    <div
      className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between"
      style={pdfMode ? { backgroundColor: '#f8fafc' } : undefined}
    >
      <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">{title}</span>
      <span className="text-[11px] font-mono tabular-nums text-slate-500">
        {conditions.filter((c) => c.status === 'pass').length}/{conditions.length} đạt
      </span>
    </div>
    <table className="w-full text-left border-collapse text-[11px]">
      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
        {conditions.map((c) => (
          <tr key={c.id}>
            <td className="py-1 px-3 font-medium text-slate-800 dark:text-slate-200">
              {c.label} <span className="text-[10px] text-slate-400">({c.standardRef})</span>
            </td>
            <td className="py-1 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
              {c.actualText}
            </td>
            <td className="py-1 px-3 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {c.limitText}
            </td>
            <td className="py-1 px-3 text-right whitespace-nowrap">
              <StatusBadgeInline status={c.status} pdfMode={pdfMode} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const ComprehensiveReportSheet: React.FC<ComprehensiveReportSheetProps> = ({
  project,
  results,
  idPrefix = 'report',
  forceLight = false,
}) => {
  const { tab1, tab2, tab3, tab4 } = results;
  const [r1, r2, r3] = tab1.preset.roles;
  const activeFixtures = tab4.fixtureBreakdown.filter((f) => f.qty > 0);
  const maxFixtureSub = Math.max(0.01, ...activeFixtures.map((f) => f.subTotal));

  const wrapperClass = forceLight
    ? 'force-light bg-white text-slate-900 space-y-5'
    : 'print-surface border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6';

  return (
    <article className={wrapperClass}>
      {/* ====================================================================
          PAGE 1: HEADER + EXECUTIVE SUMMARY + HẠNG MỤC 1 (CẤP NƯỚC & BƠM)
          ==================================================================== */}
      <div
        data-pdf-page="1"
        className="print-break-inside-avoid space-y-4 bg-white dark:bg-[#111722]"
        style={forceLight ? { backgroundColor: '#ffffff' } : undefined}
      >
        {/* Top Engineering Dossier Header */}
        <header className="pb-3 border-b-2 border-slate-900 dark:border-slate-300 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-[#1152b8] dark:text-[#4c96ff] tracking-wide">
              HỒ SƠ THUYẾT MINH TÍNH TOÁN HỆ THỐNG CẤP THOÁT NƯỚC (MEP)
            </div>
            <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
              {project.metadata.projectName || 'Dự án Cấp Thoát Nước Công Trình'}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11.5px] text-slate-600 dark:text-slate-400">
              <span>Địa điểm: {project.metadata.location}</span>
              <span aria-hidden="true">·</span>
              <span>Tiêu chuẩn: TCVN 4513:1988 · TCVN 7957:2023 · TCVN 4474:1987</span>
            </div>
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400 sm:text-right space-y-0.5 shrink-0">
            <div>
              Mã hồ sơ: <strong className="text-slate-900 dark:text-slate-100">{project.metadata.projectCode}</strong>
            </div>
            <div>Người lập: {project.metadata.designer}</div>
            <div>Ngày lập: {project.metadata.date}</div>
          </div>
        </header>

        {/* 4-Column Executive KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-md divide-y sm:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
          <div className="px-3 py-2.5 bg-slate-50/70 dark:bg-slate-950/60" style={forceLight ? { backgroundColor: '#f8fafc' } : undefined}>
            <div className="text-[10.5px] text-slate-500">Tổng nhu cầu cấp nước</div>
            <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-[#1152b8] dark:text-[#4c96ff]">
              {tab1.totalUseDay.toFixed(2)} m³/ngđ
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              Ngầm ≥{tab1.wBeNgamChon}m³ · Mái ≥{tab1.vBeMaiChon}m³
            </div>
          </div>
          <div className="px-3 py-2.5 bg-slate-50/70 dark:bg-slate-950/60" style={forceLight ? { backgroundColor: '#f8fafc' } : undefined}>
            <div className="text-[10.5px] text-slate-500">Thoát nước mưa</div>
            <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {tab2.qRain.toFixed(1)} L/s
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              Q_cap {tab2.qCap.toFixed(1)} L/s · {tab2.statusAll ? 'ĐẠT' : 'CHƯA ĐẠT'}
            </div>
          </div>
          <div className="px-3 py-2.5 bg-slate-50/70 dark:bg-slate-950/60" style={forceLight ? { backgroundColor: '#f8fafc' } : undefined}>
            <div className="text-[10.5px] text-slate-500">Thoát nước thải</div>
            <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {tab3.qThTt.toFixed(2)} L/s
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              uPVC DN{project.tab3.dOut} · {tab3.statusAll ? 'ĐẠT' : 'CHƯA ĐẠT'}
            </div>
          </div>
          <div className="px-3 py-2.5 bg-slate-50/70 dark:bg-slate-950/60" style={forceLight ? { backgroundColor: '#f8fafc' } : undefined}>
            <div className="text-[10.5px] text-slate-500">Bể tự hoại 3 ngăn</div>
            <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              ≥ {tab4.wChon} m³
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              N = {tab4.totalN.toFixed(1)} · Ống {tab4.pipeSuggested}
            </div>
          </div>
        </div>

        {/* Executive Overview Table */}
        <div
          className={`${
            forceLight ? 'overflow-visible' : 'overflow-x-auto'
          } border border-slate-200 dark:border-slate-800 rounded-md`}
        >
          <table className="w-full text-left border-collapse text-[10.5px] table-auto">
            <thead>
              <tr
                className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                style={forceLight ? { backgroundColor: '#f8fafc' } : undefined}
              >
                <th className="py-1.5 px-2.5 whitespace-nowrap">Hạng mục</th>
                <th className="py-1.5 px-2.5">Thông số tính toán chính</th>
                <th className="py-1.5 px-2.5">Quy cách thiết kế chọn</th>
                <th className="py-1.5 px-2.5 text-right whitespace-nowrap">Kết luận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
              <tr>
                <td className="py-1.5 px-2.5 font-sans font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  1. Cấp nước
                </td>
                <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                  Q_tổng={tab1.totalUseDay.toFixed(2)} m³/ngđ (Q_sh={tab1.qShNgd.toFixed(2)})
                </td>
                <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                  Ngầm ≥{tab1.wBeNgamChon}m³ · Mái ≥{tab1.vBeMaiChon}m³ · Bơm {tab1.qBomChon}m³/h–{tab1.hBomChon}m (DN{project.tab1.dOng})
                </td>
                <td className="py-1.5 px-2.5 text-right whitespace-nowrap">
                  <StatusBadgeInline status={tab1.velocityStatus === 'optimal' ? 'pass' : 'warn'} pdfMode={forceLight} />
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-sans font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  2. Thoát mưa
                </td>
                <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                  Q_mưa={tab2.qRain.toFixed(1)} L/s · Q_cap={tab2.qCap.toFixed(1)} L/s ({tab2.loadRatio.toFixed(0)}%)
                </td>
                <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                  {project.tab2.sectionType === 'circular'
                    ? `BTCT D${project.tab2.p1} (h/D=${project.tab2.p2})`
                    : `Mương B${project.tab2.p1}×h${project.tab2.p2}`}{' '}
                  · i={project.tab2.iPercent}% · V={tab2.vThuc.toFixed(2)}m/s
                </td>
                <td className="py-1.5 px-2.5 text-right whitespace-nowrap">
                  <StatusBadgeInline status={tab2.statusAll ? 'pass' : 'fail'} pdfMode={forceLight} />
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-sans font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  3. Thoát thải
                </td>
                <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                  q_th={tab3.qThTt.toFixed(2)} L/s · Q_ống={tab3.qCap.toFixed(2)} L/s ({tab3.loadRatio.toFixed(0)}%)
                </td>
                <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                  uPVC DN{project.tab3.dOut} (d={project.tab3.dIn}) · i={project.tab3.iPercent}% · V={tab3.vThuc.toFixed(2)}m/s
                </td>
                <td className="py-1.5 px-2.5 text-right whitespace-nowrap">
                  <StatusBadgeInline status={tab3.statusAll ? 'pass' : 'fail'} pdfMode={forceLight} />
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-sans font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  4. Bể tự hoại
                </td>
                <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                  N={tab4.totalN.toFixed(2)} · q_c={tab4.qLs.toFixed(2)} L/s · Q_bể={tab4.qKhoi.toFixed(2)} m³/ngđ
                </td>
                <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                  Ống {tab4.pipeSuggested} · Bể 3 ngăn ≥{tab4.wChon}m³ ({tab4.wChamber1.toFixed(1)}/{tab4.wChamber2.toFixed(1)}/{tab4.wChamber3.toFixed(1)})
                </td>
                <td className="py-1.5 px-2.5 text-right whitespace-nowrap">
                  <StatusBadgeInline status="pass" pdfMode={forceLight} />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* HẠNG MỤC 1 — INTEGRATED ON PAGE 1 FOR TIGHT ENGINEERING DENSITY */}
        <section className="border border-slate-200 dark:border-slate-800 rounded-md p-3.5 space-y-3 bg-white dark:bg-slate-900">
          <SectionTitleBar
            index="01."
            title="HẠNG MỤC CẤP NƯỚC & TRẠM BƠM ĐẨY MÁI (TCVN 4513:1988)"
            subtitle={`${tab1.preset.shortName} · Tổng quy mô: ${Math.round(tab1.nTotal)} người · Định mức trung bình q_tb = ${tab1.qTcAvg.toFixed(1)} L/ng.ngđ`}
            rightBadge={
              <StatusBadgeInline status={tab1.velocityStatus === 'optimal' ? 'pass' : 'warn'} pdfMode={forceLight} />
            }
          />

          <div
            className="p-2.5 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30"
            style={forceLight ? { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' } : undefined}
          >
            <PumpSystemDiagram
              input={project.tab1}
              result={tab1}
              compact
              pdfMode={forceLight}
              idSuffix={`${idPrefix}-tab1`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
            <div className="border border-slate-200 dark:border-slate-800 rounded overflow-hidden">
              <div
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-semibold text-slate-800 dark:text-slate-200"
                style={forceLight ? { backgroundColor: '#f8fafc' } : undefined}
              >
                Cân bằng nhu cầu dùng nước ngày
              </div>
              <table className="w-full border-collapse">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      {r1.roleName} ({Math.round(project.tab1.n1)} × {project.tab1.q1})
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab1.q1Ngd.toFixed(3)} m³
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      {r2.roleName} ({Math.round(project.tab1.n2)} × {project.tab1.q2})
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab1.q2Ngd.toFixed(3)} m³
                    </td>
                  </tr>
                  {project.tab1.n3 > 0 && (
                    <tr>
                      <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                        {r3.roleName} ({Math.round(project.tab1.n3)} × {project.tab1.q3})
                      </td>
                      <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                        {tab1.q3Ngd.toFixed(3)} m³
                      </td>
                    </tr>
                  )}
                  <tr
                    className="bg-sky-50/60 dark:bg-sky-950/20"
                    style={forceLight ? { backgroundColor: '#f0f9ff' } : undefined}
                  >
                    <td className="py-1 px-3 font-semibold text-slate-900 dark:text-slate-100">
                      Tổng nước sinh hoạt (Q_sh)
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      {tab1.qShNgd.toFixed(3)} m³/ngđ
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      Tưới cây ({project.tab1.areaTree} m², T={project.tab1.timeTuoi}h/24h)
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab1.qTuoiDay.toFixed(3)} m³
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      Rửa đường ({project.tab1.areaRoad} m², T={project.tab1.timeTuoi}h/24h)
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab1.qRuaDay.toFixed(3)} m³
                    </td>
                  </tr>
                  <tr
                    className="bg-slate-100/80 dark:bg-slate-800/60"
                    style={forceLight ? { backgroundColor: '#f1f5f9' } : undefined}
                  >
                    <td className="py-1.5 px-3 font-bold text-slate-900 dark:text-slate-100">
                      TỔNG NHU CẦU TOÀN KHU
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {tab1.totalUseDay.toFixed(3)} m³/ngđ
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded overflow-hidden">
              <div
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-semibold text-slate-800 dark:text-slate-200"
                style={forceLight ? { backgroundColor: '#f8fafc' } : undefined}
              >
                Dung tích bể chứa &amp; Thông số bơm đẩy mái
              </div>
              <table className="w-full border-collapse">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      Bể ngầm (75% Q_sh + W_cc={tab1.wCc}m³)
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab1.wBeNgam.toFixed(2)} → ≥ {tab1.wBeNgamChon} m³
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      Két mái (1.25 × 30% Q_sh)
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab1.vKet.toFixed(2)} → ≥ {tab1.vBeMaiChon} m³
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      Lưu lượng bơm (T_bơm = {project.tab1.tBom}h)
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab1.qBom.toFixed(2)} → ≥ {tab1.qBomChon} m³/h
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      Ống đứng chọn (D_sơ_bộ = {tab1.dBomMm.toFixed(1)}mm)
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      DN{Math.round(project.tab1.dOng)} (v={tab1.vThuc.toFixed(2)} m/s)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 px-3 text-slate-700 dark:text-slate-300">
                      Tổn thất Hazen-Williams (L={project.tab1.lOng}m, C={project.tab1.cH})
                    </td>
                    <td className="py-1 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      H_w = {tab1.hW.toFixed(3)} m
                    </td>
                  </tr>
                  <tr
                    className="bg-sky-50/60 dark:bg-sky-950/20"
                    style={forceLight ? { backgroundColor: '#f0f9ff' } : undefined}
                  >
                    <td className="py-1.5 px-3 font-bold text-slate-900 dark:text-slate-100">
                      Bơm chọn (1CT + 1DP)
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono tabular-nums font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      Q ≥ {tab1.qBomChon} m³/h · H ≥ {tab1.hBomChon} m
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* ====================================================================
          PAGE 2: HẠNG MỤC 2 (THOÁT NƯỚC MƯA) + HẠNG MỤC 3 (THOÁT NƯỚC THẢI)
          ==================================================================== */}
      <div
        data-pdf-page="2"
        className="print-page-break space-y-4 bg-white dark:bg-slate-900"
        style={forceLight ? { backgroundColor: '#ffffff' } : undefined}
      >
        {/* HẠNG MỤC 2 */}
        <section className="print-break-inside-avoid border border-slate-200 dark:border-slate-800 rounded-md p-3.5 space-y-3 bg-white dark:bg-slate-900">
          <SectionTitleBar
            index="02."
            title="HẠNG MỤC THOÁT NƯỚC MƯA (TCVN 7957:2023)"
            subtitle={`Trạm khí tượng: ${project.tab2.city} · P = ${project.tab2.P} năm · F = ${project.tab2.F} ha · t = ${project.tab2.t} phút · ψ = ${project.tab2.psi} · K = ${project.tab2.kClimate}`}
            rightBadge={<StatusBadgeInline status={tab2.statusAll ? 'pass' : 'fail'} pdfMode={forceLight} />}
          />

          <div
            className="p-2.5 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30"
            style={forceLight ? { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' } : undefined}
          >
            <StormSectionDiagram
              input={project.tab2}
              result={tab2}
              idSuffix={`${idPrefix}-tab2`}
              pdfMode={forceLight}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono tabular-nums">
            <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans text-slate-500">Hằng số khí hậu (Bảng A.1)</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                A={project.tab2.A} · C={project.tab2.C} · b={project.tab2.b} · n={project.tab2.n}
              </div>
            </div>
            <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans text-slate-500">Cường độ &amp; Q_mưa (β={tab2.beta})</div>
              <div className="font-semibold text-sky-700 dark:text-sky-400 mt-0.5">
                q={tab2.qIntensity.toFixed(1)} · Q={tab2.qRain.toFixed(1)} L/s
              </div>
            </div>
            <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans text-slate-500">Đặc trưng ướt (i={project.tab2.iPercent}%)</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                A={tab2.omega.toFixed(4)}m² · R={tab2.R.toFixed(4)}m
              </div>
            </div>
            <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans text-slate-500">Khả năng thoát &amp; Tải</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                Q_cap={tab2.qCap.toFixed(1)} L/s ({tab2.loadRatio.toFixed(1)}%)
              </div>
            </div>
          </div>

          <CompactAuditTable
            conditions={tab2.conditions}
            title="Kiểm toán 4 điều kiện thủy lực (TCVN 7957:2023 — Điều 5.3)"
            pdfMode={forceLight}
          />

          {!tab2.statusAll && tab2.suggestion && (
            <div
              className="px-3 py-1.5 rounded border border-amber-300 bg-amber-50/70 text-[11px] text-amber-950"
              style={forceLight ? { backgroundColor: '#fffbeb', borderColor: '#fcd34d', color: '#78350f' } : undefined}
            >
              <strong>Khuyến nghị điều chỉnh tự động:</strong> {tab2.suggestion.summary}
            </div>
          )}
        </section>

        {/* HẠNG MỤC 3 */}
        <section className="print-break-inside-avoid border border-slate-200 dark:border-slate-800 rounded-md p-3.5 space-y-3 bg-white dark:bg-slate-900">
          <SectionTitleBar
            index="03."
            title="HẠNG MỤC THOÁT NƯỚC THẢI uPVC (TCVN 4474:1987)"
            subtitle={`Ống nhựa uPVC DN${project.tab3.dOut} (d_trong = ${project.tab3.dIn} mm) · Độ dốc i = ${project.tab3.iPercent}% · Độ đầy h/d = ${project.tab3.hD.toFixed(2)} · n = ${project.tab3.nRough}`}
            rightBadge={<StatusBadgeInline status={tab3.statusAll ? 'pass' : 'fail'} pdfMode={forceLight} />}
          />

          <div
            className="p-2.5 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30"
            style={forceLight ? { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' } : undefined}
          >
            <SewagePipeDiagram
              input={project.tab3}
              result={tab3}
              idSuffix={`${idPrefix}-tab3`}
              pdfMode={forceLight}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono tabular-nums">
            <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans text-slate-500">Phương pháp xác định q_c</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {project.tab3.method === 'tab1_qsh' ? 'Theo Q_sh (Tab 1)' : 'Theo ĐL (Tab 4)'}
              </div>
            </div>
            <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans text-slate-500">Lưu lượng thải (q_c + q_dc)</div>
              <div className="font-semibold text-sky-700 dark:text-sky-400 mt-0.5">
                {tab3.qc.toFixed(2)} + {project.tab3.qDc.toFixed(1)} = {tab3.qThTt.toFixed(2)} L/s
              </div>
            </div>
            <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans text-slate-500">Đặc trưng ướt (θ={tab3.thetaDeg.toFixed(0)}°)</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                ω={tab3.omega.toFixed(4)}m² · R={tab3.R.toFixed(4)}m
              </div>
            </div>
            <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans text-slate-500">Công suất ống &amp; Vận tốc</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                Q={tab3.qCap.toFixed(2)} L/s · V={tab3.vThuc.toFixed(2)} m/s
              </div>
            </div>
          </div>

          <CompactAuditTable
            conditions={tab3.conditions}
            title="Kiểm toán 3 điều kiện kỹ thuật ống thoát nước thải (TCVN 4474:1987)"
            pdfMode={forceLight}
          />

          {!tab3.statusAll && tab3.suggestion && (
            <div
              className="px-3 py-1.5 rounded border border-amber-300 bg-amber-50/70 text-[11px] text-amber-950"
              style={forceLight ? { backgroundColor: '#fffbeb', borderColor: '#fcd34d', color: '#78350f' } : undefined}
            >
              <strong>Khuyến nghị điều chỉnh tự động:</strong> {tab3.suggestion.summary}
            </div>
          )}
        </section>
      </div>

      {/* ====================================================================
          PAGE 3: HẠNG MỤC 4 (ĐƯƠNG LƯỢNG & BỂ TỰ HOẠI) + KẾT LUẬN & CHỮ KÝ
          ==================================================================== */}
      <div
        data-pdf-page="3"
        className="print-page-break space-y-5 bg-white dark:bg-slate-900"
        style={forceLight ? { backgroundColor: '#ffffff' } : undefined}
      >
        <section className="print-break-inside-avoid border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-4 bg-white dark:bg-slate-900">
          <SectionTitleBar
            index="04."
            title="HẠNG MỤC ĐƯƠNG LƯỢNG THIẾT BỊ & BỂ TỰ HOẠI 3 NGĂN (TCVN 4513:1988)"
            subtitle={`Tổng đương lượng N = ${tab4.totalN.toFixed(2)} · Lưu lượng đỉnh q_c = ${tab4.qLs.toFixed(3)} L/s (${tab4.qM3h.toFixed(2)} m³/h) · Bể 3 ngăn chọn V_bể ≥ ${tab4.wChon} m³`}
            rightBadge={<StatusBadgeInline status="pass" pdfMode={forceLight} />}
          />

          <div
            className="p-3 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30"
            style={forceLight ? { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' } : undefined}
          >
            <SepticTankDiagram result={tab4} pdfMode={forceLight} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11.5px]">
            {/* Visual Fixture Equivalent Bar Chart */}
            <div className="border border-slate-200 dark:border-slate-800 rounded p-3 space-y-2">
              <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200 pb-1 border-b border-slate-100 dark:border-slate-800">
                <span>Phân bố đương lượng thiết bị vệ sinh</span>
                <span className="font-mono text-sky-700 dark:text-sky-400">ΣN = {tab4.totalN.toFixed(2)}</span>
              </div>
              {activeFixtures.length === 0 ? (
                <div className="text-slate-400 py-2">Chưa nhập số lượng thiết bị.</div>
              ) : (
                <div className="space-y-1.5">
                  {activeFixtures.map((f) => {
                    const pct = Math.max(4, (f.subTotal / maxFixtureSub) * 100);
                    return (
                      <div key={f.id}>
                        <div className="flex justify-between text-[11px] mb-0.5">
                          <span className="text-slate-700 dark:text-slate-300">
                            {f.shortName} ({f.qty} × {f.equivalent.toFixed(2)})
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                            {f.subTotal.toFixed(2)}
                          </span>
                        </div>
                        <div
                          className="h-2 w-full rounded-xs bg-slate-100 dark:bg-slate-800 overflow-hidden"
                          style={forceLight ? { backgroundColor: '#f1f5f9' } : undefined}
                        >
                          <div
                            className="h-full bg-sky-600 dark:bg-sky-500"
                            style={{
                              width: `${pct}%`,
                              ...(forceLight ? { backgroundColor: '#0284c7' } : {}),
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 font-mono text-[11px] flex justify-between">
                <span className="text-slate-500">Ống cấp chính gợi ý (Mục {project.tab4.buildingCategory}):</span>
                <span className="font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                  {tab4.qLs.toFixed(3)} L/s → {tab4.pipeSuggested}
                </span>
              </div>
            </div>

            {/* Septic Volume Derivation Table */}
            <div className="border border-slate-200 dark:border-slate-800 rounded overflow-hidden">
              <div
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-semibold text-slate-800 dark:text-slate-200"
                style={forceLight ? { backgroundColor: '#f8fafc' } : undefined}
              >
                Tính toán thể tích Bể tự hoại 3 ngăn
              </div>
              <table className="w-full border-collapse">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300">
                      Quy mô ({Math.round(tab4.effectiveNPeople)} ng × {tab4.effectiveQTc.toFixed(1)}L × {project.tab4.septicRatioPercent}%)
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab4.qKhoi.toFixed(3)} m³/ngđ
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300">
                      Chế độ áp dụng (TCVN)
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono tabular-nums text-[10.5px] text-slate-600">
                      {tab4.qKhoi <= 5.5 ? 'Q ≤ 5.5 (1.5×Q)' : 'Q > 5.5 (0.75×Q+4.25)'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300">Thể tích vùng ướt (W_ướt)</td>
                    <td className="py-1.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab4.wUot.toFixed(2)} m³
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300">
                      Tổng thể tích (+20% lưu không)
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab4.wTong.toFixed(2)} m³
                    </td>
                  </tr>
                  <tr
                    className="bg-sky-50/60 dark:bg-sky-950/20"
                    style={forceLight ? { backgroundColor: '#f0f9ff' } : undefined}
                  >
                    <td className="py-1.5 px-3 font-bold text-slate-900 dark:text-slate-100">
                      Dung tích chọn thực tế (V_bể)
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono tabular-nums font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      ≥ {tab4.wChon} m³
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300">Phân chia 3 ngăn (50 / 25 / 25%)</td>
                    <td className="py-1.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {tab4.wChamber1.toFixed(1)} / {tab4.wChamber2.toFixed(1)} / {tab4.wChamber3.toFixed(1)} m³
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Formal Engineering Conclusion & 3-Column Approval Signature Block */}
        <footer className="print-break-inside-avoid border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-5 bg-white dark:bg-slate-900">
          <div
            className="p-3.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
            style={forceLight ? { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' } : undefined}
          >
            <strong className="text-slate-900 dark:text-slate-100">KẾT LUẬN TỔNG HỢP HỒ SƠ KỸ THUẬT: </strong>
            Hệ thống cấp nước công trình yêu cầu tổng lưu lượng{' '}
            <strong className="font-mono text-slate-900 dark:text-slate-100">{tab1.totalUseDay.toFixed(2)} m³/ngđ</strong>{' '}
            (bể nước ngầm chọn <strong className="font-mono">≥ {tab1.wBeNgamChon} m³</strong>, két nước mái chọn{' '}
            <strong className="font-mono">≥ {tab1.vBeMaiChon} m³</strong>, trạm bơm đẩy mái 1CT+1DP thông số{' '}
            <strong className="font-mono">Q ≥ {tab1.qBomChon} m³/h – H ≥ {tab1.hBomChon} m</strong>, ống đẩy{' '}
            <strong className="font-mono">DN{Math.round(project.tab1.dOng)}</strong>). Tuyến thoát nước mưa{' '}
            <strong>{tab2.statusAll ? 'ĐẠT đầy đủ 4/4 điều kiện TCVN 7957:2023' : 'CHƯA ĐẠT — cần điều chỉnh theo khuyến nghị'}</strong>;
            tuyến ống thoát nước thải uPVC DN{project.tab3.dOut}{' '}
            <strong>{tab3.statusAll ? 'ĐẠT đầy đủ 3/3 điều kiện TCVN 4474:1987' : 'CHƯA ĐẠT — cần điều chỉnh theo khuyến nghị'}</strong>;
            bể tự hoại 3 ngăn chọn dung tích thực tế <strong className="font-mono">V_bể ≥ {tab4.wChon} m³</strong>.
          </div>

          <div className="grid grid-cols-3 gap-6 text-center text-xs text-slate-700 dark:text-slate-300 pt-2 pb-2">
            <div>
              <div className="font-bold text-slate-900 dark:text-slate-100">NGƯỜI LẬP TÍNH TOÁN</div>
              <div className="text-[11px] text-slate-400 mt-0.5">(Ký và ghi rõ họ tên)</div>
              <div className="mt-16 font-semibold text-slate-800 dark:text-slate-200">{project.metadata.designer}</div>
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-slate-100">CHỦ TRÌ THIẾT KẾ MEP</div>
              <div className="text-[11px] text-slate-400 mt-0.5">(Ký và ghi rõ họ tên)</div>
              <div className="mt-16 font-medium text-slate-400">......................................</div>
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-slate-100">KIỂM TRA &amp; PHÊ DUYỆT</div>
              <div className="text-[11px] text-slate-400 mt-0.5">(Ký, đóng dấu xác nhận)</div>
              <div className="mt-16 font-medium text-slate-400">......................................</div>
            </div>
          </div>
        </footer>
      </div>
    </article>
  );
};
