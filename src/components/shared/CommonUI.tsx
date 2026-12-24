import React, { useId, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Copy,
  FileSpreadsheet,
  FileText,
  SlidersHorizontal,
  X,
  XCircle,
} from 'lucide-react';
import {
  TCVN_MANNING_ROUGHNESS,
  TCVN_PIPE_LIMITS_TABLE,
  TCVN_RUNOFF_COEFFICIENTS,
} from '../../data/standards';
import { AuditCondition } from '../../types/mep';

/* ============================================================================
   NUMERIC INPUT ROW — INTEGRATED CAD PARAMETER FIELD WITH ACCESSIBLE LABEL
   ============================================================================ */
export const NumberInputRow: React.FC<{
  label: string;
  value: number;
  unit?: string;
  step?: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  hint?: string;
  onChange: (value: number) => void;
}> = ({ label, value, unit, step = 'any', min, max, disabled = false, hint, onChange }) => {
  const inputId = useId();

  return (
    <div className="flex items-center justify-between gap-2.5 py-1.5">
      <div className="min-w-0 flex-1 pr-1">
        <label
          htmlFor={inputId}
          className="block text-[12.5px] leading-snug text-[var(--ink-secondary)]"
        >
          {label}
        </label>
        {hint && (
          <span className="block text-[11px] text-[var(--ink-muted)] mt-0.5 leading-snug">{hint}</span>
        )}
      </div>

      <div
        className={`flex items-center shrink-0 rounded-md border transition-colors duration-150 ${
          disabled
            ? 'bg-[var(--bg-recessed)] border-[var(--border-hairline)] opacity-80'
            : 'bg-[var(--bg-stage)] border-[var(--border-strong)] focus-within:bg-[var(--bg-surface)] focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent-soft)]'
        }`}
      >
        <input
          id={inputId}
          type="number"
          step={step}
          min={min}
          max={max}
          disabled={disabled}
          value={Number.isNaN(value) ? '' : value}
          onChange={(e) => {
            const parsed = e.target.value === '' ? 0 : parseFloat(e.target.value);
            onChange(Number.isNaN(parsed) ? 0 : parsed);
          }}
          className={`w-[76px] px-2 py-1.5 text-right font-mono text-[13px] tabular-nums bg-transparent focus:outline-none ${
            disabled
              ? 'text-[var(--ink-muted)] cursor-not-allowed'
              : 'text-[var(--ink-primary)]'
          }`}
        />
        {unit !== undefined && (
          <span className="min-w-[66px] px-2 py-1.5 border-l border-[var(--border-hairline)] text-left text-[10.5px] font-mono text-[var(--ink-muted)] whitespace-nowrap select-none">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   INSPECTOR CHAPTER HEADER — NUMBERED EDITORIAL INDEX (NO CODE COMMENTS)
   ============================================================================ */
export const ChapterHeader: React.FC<{
  index: string;
  title: string;
  rightSlot?: React.ReactNode;
}> = ({ index, title, rightSlot }) => (
  <div className="flex items-center justify-between gap-2 mb-3.5">
    <h2 className="flex items-baseline gap-2 text-[13.5px] font-bold text-[var(--ink-primary)] min-w-0">
      <span className="font-mono text-[11.5px] font-semibold text-[var(--accent)] tabular-nums shrink-0">
        {index}
      </span>
      <span className="truncate">{title}</span>
    </h2>
    {rightSlot && <div className="shrink-0">{rightSlot}</div>}
  </div>
);

/* ============================================================================
   DRAWING PLATE — ARCHITECTURAL CAD STAGE WRAPPER FOR HYDRAULIC SVG DIAGRAMS
   ============================================================================ */
export const DrawingPlate: React.FC<{
  plateCode: string;
  title: string;
  meta: string;
  children: React.ReactNode;
}> = ({ plateCode, title, meta, children }) => (
  <section className="border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] overflow-hidden">
    <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-baseline gap-2 min-w-0">
        <span className="font-mono text-[11px] font-semibold text-[var(--accent)] shrink-0">
          {plateCode}
        </span>
        <h3 className="text-[13.5px] font-semibold text-[var(--ink-primary)] truncate">
          {title}
        </h3>
      </div>
      <span className="text-[11.5px] font-mono tabular-nums text-[var(--ink-muted)]">
        {meta}
      </span>
    </div>
    <div className="bg-drafting-plate p-4 sm:p-5">{children}</div>
  </section>
);

/* ============================================================================
   KPI STRIP — CALIBRATED 4-COLUMN INSTRUMENT TELEMETRY BAR
   ============================================================================ */
export interface KpiItem {
  label: string;
  value: string;
  valueUnit?: string;
  unit: string;
  tone?: 'default' | 'primary' | 'pass' | 'warn' | 'fail';
}

export const KpiStrip: React.FC<{ items: KpiItem[] }> = ({ items }) => {
  const toneClass = (tone?: KpiItem['tone']) => {
    switch (tone) {
      case 'primary':
        return 'text-[var(--accent)]';
      case 'pass':
        return 'text-[var(--tone-pass)]';
      case 'warn':
        return 'text-[var(--tone-warn)]';
      case 'fail':
        return 'text-[var(--tone-fail)]';
      default:
        return 'text-[var(--ink-primary)]';
    }
  };

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] divide-y xl:divide-y-0 divide-x divide-[var(--border-hairline)] overflow-hidden">
      {items.map((item, idx) => (
        <div key={idx} className="px-4 py-3.5 min-w-0">
          <div className="text-[12px] font-medium text-[var(--ink-muted)] truncate">
            {item.label}
          </div>
          <div className="mt-1.5 flex items-baseline gap-1 min-w-0">
            <span
              className={`text-[21px] leading-none font-bold font-mono tabular-nums tracking-tight truncate ${toneClass(
                item.tone
              )}`}
            >
              {item.value}
            </span>
            {item.valueUnit && (
              <span className="text-[11.5px] font-mono font-medium text-[var(--ink-muted)] whitespace-nowrap shrink-0">
                {item.valueUnit}
              </span>
            )}
          </div>
          <div className="mt-1.5 text-[11.5px] font-mono tabular-nums text-[var(--ink-muted)] truncate">
            {item.unit}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ============================================================================
   AUDIT CHECKLIST — EXPLICIT PASS / WARN / FAIL VERIFICATION MATRIX
   ============================================================================ */
export const AuditChecklist: React.FC<{ conditions: AuditCondition[]; title?: string }> = ({
  conditions,
  title = 'Kiểm định điều kiện kỹ thuật TCVN',
}) => {
  const passedCount = conditions.filter((c) => c.status === 'pass').length;

  return (
    <section className="border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
        <h3 className="text-[13.5px] font-semibold text-[var(--ink-primary)]">{title}</h3>
        <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
          {passedCount}/{conditions.length} đạt chuẩn
        </span>
      </div>
      <div className="divide-y divide-[var(--border-hairline)]">
        {conditions.map((cond) => (
          <div
            key={cond.id}
            className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px] hover:bg-[var(--bg-hover)] transition-colors duration-150"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {cond.status === 'pass' && (
                <CheckCircle2 className="w-4 h-4 text-[var(--tone-pass)] shrink-0" aria-hidden="true" />
              )}
              {cond.status === 'warn' && (
                <AlertTriangle className="w-4 h-4 text-[var(--tone-warn)] shrink-0" aria-hidden="true" />
              )}
              {cond.status === 'fail' && (
                <XCircle className="w-4 h-4 text-[var(--tone-fail)] shrink-0" aria-hidden="true" />
              )}
              <span className="font-medium text-[var(--ink-primary)]">{cond.label}</span>
              <span className="text-xs font-mono text-[var(--ink-muted)]">· {cond.standardRef}</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="text-[var(--ink-primary)] font-medium">{cond.actualText}</span>
              <span className="text-[var(--ink-muted)]">({cond.limitText})</span>
              <span
                className={`font-semibold w-[78px] text-right ${
                  cond.status === 'pass'
                    ? 'text-[var(--tone-pass)]'
                    : cond.status === 'warn'
                    ? 'text-[var(--tone-warn)]'
                    : 'text-[var(--tone-fail)]'
                }`}
              >
                {cond.status === 'pass' ? 'ĐẠT' : cond.status === 'warn' ? 'CẢNH BÁO' : 'KHÔNG ĐẠT'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ============================================================================
   HYDRAULIC OPTIMIZATION ADVISOR (HAIRLINE FRAME — NO SPARKLES, NO BORDER-L-4)
   ============================================================================ */
export const AdvisorBanner: React.FC<{
  title: string;
  description: string;
  actionLabel: string;
  onApply: () => void;
}> = ({ title, description, actionLabel, onApply }) => {
  return (
    <div className="border border-[var(--tone-warn-border)] bg-[var(--tone-warn-bg)] rounded-md px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2.5 min-w-0">
        <SlidersHorizontal
          className="w-4 h-4 text-[var(--tone-warn)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-[var(--ink-primary)]">{title}</div>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onApply}
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-[var(--tone-warn)] hover:opacity-90 text-white transition-opacity duration-150 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span>{actionLabel}</span>
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
};

/* ============================================================================
   STRUCTURED TECHNICAL LEDGER (TABLE VIEW / RAW TEXT + COPY / TXT / CSV)
   ============================================================================ */
export interface ReportTableRow {
  group: string;
  label: string;
  value: string;
  unit: string;
  note?: string;
  highlight?: boolean;
}

export const ReportViewer: React.FC<{
  tableRows: ReportTableRow[];
  rawText: string;
  onCopy: () => void;
  onDownloadTxt: () => void;
  onDownloadCsv: () => void;
}> = ({ tableRows, rawText, onCopy, onDownloadTxt, onDownloadCsv }) => {
  const [mode, setMode] = useState<'table' | 'text'>('table');

  return (
    <section className="border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
        {/* Segmented mode switcher */}
        <div
          className="inline-flex items-center p-0.5 rounded-md bg-[var(--bg-recessed)] border border-[var(--border-hairline)]"
          role="tablist"
          aria-label="Chế độ xem bảng tính"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'table'}
            onClick={() => setMode('table')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              mode === 'table'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            Bảng thông số
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'text'}
            onClick={() => setMode('text')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              mode === 'text'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            Thuyết minh thuần
          </button>
        </div>

        {/* Export actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Sao chép</span>
          </button>
          <button
            type="button"
            onClick={onDownloadTxt}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Xuất .TXT</span>
          </button>
          <button
            type="button"
            onClick={onDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Xuất CSV mục này</span>
          </button>
        </div>
      </div>

      {mode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-stage)] text-[11.5px] font-medium text-[var(--ink-muted)]">
                <th className="py-2.5 px-4">Thông số kỹ thuật</th>
                <th className="py-2.5 px-4 text-right">Giá trị</th>
                <th className="py-2.5 px-3">Đơn vị</th>
                <th className="py-2.5 px-4">Diễn giải / Tiêu chuẩn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-[13px]">
              {tableRows.map((row, idx) => (
                <tr
                  key={idx}
                  className={
                    row.highlight
                      ? 'bg-[var(--accent-soft)]'
                      : 'hover:bg-[var(--bg-hover)] transition-colors duration-100'
                  }
                >
                  <td className="py-2.5 px-4 text-[var(--ink-primary)]">
                    <span className="font-mono text-[11px] text-[var(--ink-muted)] mr-2.5">
                      {row.group}
                    </span>
                    <span className={row.highlight ? 'font-semibold' : ''}>{row.label}</span>
                  </td>
                  <td
                    className={`py-2.5 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                      row.highlight ? 'text-[var(--accent)]' : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {row.value}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs text-[var(--ink-muted)] whitespace-nowrap">
                    {row.unit}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-[var(--ink-secondary)]">
                    {row.note ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <pre className="p-4 text-[12px] leading-relaxed font-mono text-[var(--ink-primary)] bg-[var(--bg-stage)] overflow-x-auto whitespace-pre-wrap">
          {rawText}
        </pre>
      )}
    </section>
  );
};

/* ============================================================================
   TCVN QUICK REFERENCE DRAWER
   ============================================================================ */
export const TcvnReferenceDrawer: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu nhanh Tiêu chuẩn TCVN"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-[var(--bg-surface)] h-full border-l border-[var(--border-hairline)] flex flex-col">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-[15px] font-bold text-[var(--ink-primary)]">
              Tra cứu nhanh Tiêu chuẩn TCVN
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            aria-label="Đóng bảng tra cứu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-[13px]">
          <section>
            <h3 className="font-semibold text-[var(--ink-primary)] mb-2.5">
              01. Hệ số dòng chảy ψ (TCVN 7957:2023 — Bảng 3)
            </h3>
            <div className="border border-[var(--border-hairline)] rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {TCVN_RUNOFF_COEFFICIENTS.map((item, i) => (
                    <tr key={i} className="hover:bg-[var(--bg-hover)]">
                      <td className="py-2 px-3.5 text-[var(--ink-secondary)]">{item.surface}</td>
                      <td className="py-2 px-3.5 text-right font-mono tabular-nums font-semibold text-[var(--accent)] whitespace-nowrap">
                        {item.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="font-semibold text-[var(--ink-primary)] mb-2.5">
              02. Hệ số nhám Manning n (TCVN 7957:2023 — Bảng 9)
            </h3>
            <div className="border border-[var(--border-hairline)] rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {TCVN_MANNING_ROUGHNESS.map((item, i) => (
                    <tr key={i} className="hover:bg-[var(--bg-hover)]">
                      <td className="py-2 px-3.5 text-[var(--ink-secondary)]">{item.material}</td>
                      <td className="py-2 px-3.5 text-right font-mono tabular-nums font-semibold text-[var(--accent)] whitespace-nowrap">
                        {item.n}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="font-semibold text-[var(--ink-primary)] mb-2.5">
              03. Độ đầy tối đa &amp; Vận tốc tối thiểu cống mưa (Bảng 11 &amp; 12)
            </h3>
            <div className="border border-[var(--border-hairline)] rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg-stage)] border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
                    <th className="py-2 px-3.5">Đường kính D</th>
                    <th className="py-2 px-3.5 text-right">(h/D)_max</th>
                    <th className="py-2 px-3.5 text-right">V_min</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] font-mono text-xs tabular-nums">
                  {TCVN_PIPE_LIMITS_TABLE.map((row, i) => (
                    <tr key={i} className="hover:bg-[var(--bg-hover)]">
                      <td className="py-2 px-3.5 text-[var(--ink-secondary)]">{row.range}</td>
                      <td className="py-2 px-3.5 text-right font-semibold text-[var(--ink-primary)]">
                        {row.hdMax}
                      </td>
                      <td className="py-2 px-3.5 text-right font-semibold text-[var(--accent)]">
                        {row.vMin}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="text-xs text-[var(--ink-secondary)] leading-relaxed space-y-2 border-t border-[var(--border-hairline)] pt-4">
            <p>
              <strong className="text-[var(--ink-primary)]">TCVN 4513:1988:</strong> Vận tốc kinh tế ống đẩy bơm cấp nước nên nằm trong khoảng 0.80–2.00 m/s.
            </p>
            <p>
              <strong className="text-[var(--ink-primary)]">TCVN 4474:1987:</strong> Ống thoát nước thải uPVC yêu cầu vận tốc tự làm sạch 0.70 ≤ V ≤ 4.00 m/s; độ đầy h/d ≤ 0.60 (d ≤ 200mm) hoặc ≤ 0.70 (d &gt; 200mm).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
