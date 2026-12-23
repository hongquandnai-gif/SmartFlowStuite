import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Copy,
  FileSpreadsheet,
  FileText,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  TCVN_MANNING_ROUGHNESS,
  TCVN_PIPE_LIMITS_TABLE,
  TCVN_RUNOFF_COEFFICIENTS,
} from '../../data/standards';
import { AuditCondition } from '../../types/mep';
import { loadUiMemory, saveUiMemory } from '../../utils/memory';

/* ============================================================================
   NUMERIC INPUT ROW — CLEAN, TABULAR-NUMS, INLINE UNIT ALIGNMENT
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
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState<string>(() => (Number.isNaN(value) ? '' : String(value)));

  useEffect(() => {
    if (!isFocused) {
      setDraft(Number.isNaN(value) ? '' : String(value));
    }
  }, [value, isFocused]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDraft(raw);
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      return;
    }
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed)) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = parseFloat(draft);
    if (draft.trim() === '' || !Number.isFinite(parsed)) {
      const fallback = min !== undefined && min > 0 ? min : 0;
      onChange(fallback);
      setDraft(String(fallback));
    } else {
      setDraft(String(parsed));
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <div className="min-w-0 flex-1">
        <label className="block text-[13px] text-slate-700 dark:text-slate-300 truncate" title={label}>
          {label}
        </label>
        {hint && <span className="block text-[11px] text-slate-400 dark:text-slate-500">{hint}</span>}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <input
          type="number"
          step={step}
          min={min}
          max={max}
          disabled={disabled}
          value={isFocused ? draft : Number.isNaN(value) ? '' : value}
          onFocus={() => {
            setIsFocused(true);
            setDraft(Number.isNaN(value) ? '' : String(value));
          }}
          onBlur={handleBlur}
          onChange={handleInputChange}
          className={`w-24 px-2.5 py-1.5 text-right font-mono text-[13px] tabular-nums rounded-md border transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${
            disabled
              ? 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
              : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:border-sky-500 dark:focus:border-sky-400'
          }`}
        />
        {unit !== undefined && (
          <span className="w-[74px] text-left text-[11.5px] font-mono text-slate-500 dark:text-slate-400 truncate">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   KPI STRIP — FLAT 4-COLUMN METRIC BAR (NO CARD SANDWICHES)
   ============================================================================ */
export interface KpiItem {
  label: string;
  value: string;
  unit: string;
  tone?: 'default' | 'primary' | 'pass' | 'warn' | 'fail';
}

export const KpiStrip: React.FC<{ items: KpiItem[] }> = ({ items }) => {
  const toneClass = (tone?: KpiItem['tone']) => {
    switch (tone) {
      case 'primary':
        return 'text-sky-700 dark:text-sky-400';
      case 'pass':
        return 'text-emerald-700 dark:text-emerald-400';
      case 'warn':
        return 'text-amber-700 dark:text-amber-400';
      case 'fail':
        return 'text-rose-600 dark:text-rose-400';
      default:
        return 'text-slate-900 dark:text-slate-100';
    }
  };

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 divide-y xl:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
      {items.map((item, idx) => (
        <div key={idx} className="px-4 py-3.5">
          <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {item.label}
          </div>
          <div className={`mt-1 text-xl font-bold font-mono tabular-nums tracking-tight ${toneClass(item.tone)}`}>
            {item.value}
          </div>
          <div className="mt-0.5 text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
            {item.unit}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ============================================================================
   AUDIT CHECKLIST — EXPLICIT PASS / WARN / FAIL STATUS ROWS
   ============================================================================ */
export const AuditChecklist: React.FC<{ conditions: AuditCondition[]; title?: string }> = ({
  conditions,
  title = 'Kiểm định điều kiện kỹ thuật TCVN',
}) => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {conditions.filter((c) => c.status === 'pass').length}/{conditions.length} đạt
        </span>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {conditions.map((cond) => (
          <div key={cond.id} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <div className="flex items-center gap-2.5 min-w-0">
              {cond.status === 'pass' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              {cond.status === 'warn' && (
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              {cond.status === 'fail' && (
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <span className="font-medium text-slate-800 dark:text-slate-200">{cond.label}</span>
              <span className="text-xs text-slate-400 dark:text-slate-500">· {cond.standardRef}</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="text-slate-700 dark:text-slate-300">{cond.actualText}</span>
              <span className="text-slate-400 dark:text-slate-500">({cond.limitText})</span>
              <span
                className={`font-semibold w-[74px] text-right ${
                  cond.status === 'pass'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : cond.status === 'warn'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {cond.status === 'pass' ? 'ĐẠT' : cond.status === 'warn' ? 'CẢNH BÁO' : 'KHÔNG ĐẠT'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   AUTO-SIZE HYDRAULIC ADVISOR BANNER (NO THICK LEFT BORDER)
   ============================================================================ */
export const AdvisorBanner: React.FC<{
  title: string;
  description: string;
  actionLabel: string;
  onApply: () => void;
}> = ({ title, description, actionLabel, onApply }) => {
  return (
    <div className="border border-amber-300 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2.5 min-w-0">
        <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-amber-950 dark:text-amber-200">{title}</div>
          <p className="text-xs text-amber-900/90 dark:text-amber-300/90 mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onApply}
        className="px-3.5 py-2 text-xs font-semibold rounded-md bg-amber-600 hover:bg-amber-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {actionLabel}
      </button>
    </div>
  );
};

/* ============================================================================
   STRUCTURED REPORT VIEWER (TABLE VIEW / RAW TEXT + COPY / TXT / CSV)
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
  const [mode, setMode] = useState<'table' | 'text'>(() => loadUiMemory().reportViewMode);

  const handleModeChange = (nextMode: 'table' | 'text') => {
    setMode(nextMode);
    saveUiMemory({ reportViewMode: nextMode });
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        {/* Segmented mode switcher */}
        <div className="inline-flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => handleModeChange('table')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'table'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Bảng thông số
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('text')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'text'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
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
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Sao chép
          </button>
          <button
            type="button"
            onClick={onDownloadTxt}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Xuất .TXT
          </button>
          <button
            type="button"
            onClick={onDownloadCsv}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-sky-600 hover:bg-sky-700 text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Xuất CSV mục này
          </button>
        </div>
      </div>

      {mode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                <th className="py-2 px-4">Thông số kỹ thuật</th>
                <th className="py-2 px-4 text-right">Giá trị</th>
                <th className="py-2 px-3">Đơn vị</th>
                <th className="py-2 px-4">Diễn giải / Tiêu chuẩn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-[13px]">
              {tableRows.map((row, idx) => (
                <tr
                  key={idx}
                  className={
                    row.highlight
                      ? 'bg-sky-50/50 dark:bg-sky-950/25 font-medium'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                  }
                >
                  <td className="py-2 px-4 text-slate-800 dark:text-slate-200">
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 mr-2">{row.group}</span>
                    <span>{row.label}</span>
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.value}
                  </td>
                  <td className="py-2 px-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {row.unit}
                  </td>
                  <td className="py-2 px-4 text-xs text-slate-500 dark:text-slate-400">{row.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <pre className="p-4 text-[12px] leading-relaxed font-mono text-slate-800 dark:text-slate-200 bg-slate-50/60 dark:bg-slate-950/70 overflow-x-auto whitespace-pre-wrap">
          {rawText}
        </pre>
      )}
    </div>
  );
};

/* ============================================================================
   TCVN QUICK REFERENCE DRAWER
   ============================================================================ */
export const TcvnReferenceDrawer: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px] no-print">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 h-full border-l border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Tra cứu nhanh Tiêu chuẩn TCVN
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Đóng bảng tra cứu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-[13px]">
          <section>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
              1. Hệ số dòng chảy ψ (TCVN 7957:2023 — Bảng 3)
            </h3>
            <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {TCVN_RUNOFF_COEFFICIENTS.map((item, i) => (
                    <tr key={i}>
                      <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{item.surface}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                        {item.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
              2. Hệ số nhám Manning n (TCVN 7957:2023 — Bảng 9)
            </h3>
            <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {TCVN_MANNING_ROUGHNESS.map((item, i) => (
                    <tr key={i}>
                      <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{item.material}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                        {item.n}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
              3. Độ đầy tối đa & Vận tốc tối thiểu cống mưa (Bảng 11 & 12)
            </h3>
            <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                    <th className="py-2 px-3">Đường kính D</th>
                    <th className="py-2 px-3 text-right">(h/D)_max</th>
                    <th className="py-2 px-3 text-right">V_min</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs tabular-nums">
                  {TCVN_PIPE_LIMITS_TABLE.map((row, i) => (
                    <tr key={i}>
                      <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{row.range}</td>
                      <td className="py-2 px-3 text-right font-semibold text-slate-900 dark:text-slate-100">{row.hdMax}</td>
                      <td className="py-2 px-3 text-right text-sky-700 dark:text-sky-400">{row.vMin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4">
            <p>
              <strong className="text-slate-700 dark:text-slate-200">TCVN 4513:1988:</strong> Vận tốc kinh tế ống đẩy bơm cấp nước nên nằm trong khoảng 0.80–2.00 m/s.
            </p>
            <p>
              <strong className="text-slate-700 dark:text-slate-200">TCVN 4474:1987:</strong> Ống thoát nước thải uPVC yêu cầu vận tốc tự làm sạch 0.70 ≤ V ≤ 4.00 m/s; độ đầy h/d ≤ 0.60 (d ≤ 200mm) hoặc ≤ 0.70 (d &gt; 200mm).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
