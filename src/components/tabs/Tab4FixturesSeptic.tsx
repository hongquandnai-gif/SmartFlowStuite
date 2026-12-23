import React from 'react';
import { AlertCircle, Link2, Minus, Plus, RefreshCw } from 'lucide-react';
import { SANITARY_FIXTURES } from '../../data/standards';
import { FixtureBuildingCategory, SyncSettings, Tab4Input, Tab4Result } from '../../types/mep';
import { getRememberedTab4CategoryValues, rememberTab4CategoryValues } from '../../utils/memory';
import { SepticTankDiagram } from '../diagrams/HydraulicDiagrams';
import { KpiStrip, NumberInputRow, ReportTableRow, ReportViewer } from '../shared/CommonUI';

interface Tab4Props {
  input: Tab4Input;
  result: Tab4Result;
  sync: SyncSettings;
  tab1NTotal: number;
  tab1QTcAvg: number;
  onChange: (next: Tab4Input) => void;
  onSyncChange: (nextSync: SyncSettings) => void;
  onManualSync: () => void;
  onCopy: (text: string) => void;
  onDownloadTxt: () => void;
  onDownloadCsv: () => void;
}

export const Tab4FixturesSeptic: React.FC<Tab4Props> = ({
  input,
  result,
  sync,
  tab1NTotal,
  tab1QTcAvg,
  onChange,
  onSyncChange,
  onManualSync,
  onCopy,
  onDownloadTxt,
  onDownloadCsv,
}) => {
  const update = <K extends keyof Tab4Input>(key: K, value: Tab4Input[K]) => {
    const next = { ...input, [key]: value };
    onChange(next);
    if (key === 'alpha' || key === 'K') {
      rememberTab4CategoryValues(next.buildingCategory, {
        alpha: next.alpha,
        K: next.K,
      });
    }
  };

  const updateFixture = (id: string, qty: number) => {
    const safe = Math.max(0, Math.round(qty));
    onChange({
      ...input,
      fixtures: { ...input.fixtures, [id]: safe },
    });
  };

  const handleCategoryChange = (cat: FixtureBuildingCategory) => {
    if (cat === input.buildingCategory) return;
    rememberTab4CategoryValues(input.buildingCategory, {
      alpha: input.alpha,
      K: input.K,
    });
    const remembered = getRememberedTab4CategoryValues(cat);
    if (remembered) {
      onChange({ ...input, buildingCategory: cat, ...remembered });
    } else if (cat === '6.7b') {
      onChange({ ...input, buildingCategory: '6.7b', alpha: 2.2, K: 0.002 });
    } else {
      onChange({ ...input, buildingCategory: '6.7a', alpha: 1.5, K: 0.0015 });
    }
  };

  const tableRows: ReportTableRow[] = result.valid
    ? [
        ...result.fixtureBreakdown
          .filter((item) => item.qty > 0)
          .map((item) => ({
            group: 'Thiết bị',
            label: `${item.shortName} (${item.qty} cái × N_i = ${item.equivalent.toFixed(2)})`,
            value: item.subTotal.toFixed(2),
            unit: 'ĐL',
            note: 'TCVN 4513:1988',
          })),
        {
          group: 'Đương lượng',
          label: 'Tổng đương lượng tích lũy (N)',
          value: result.totalN.toFixed(2),
          unit: 'N',
          note: result.formulaStr,
        },
        {
          group: 'Đương lượng',
          label: 'Lưu lượng đỉnh tính toán (q_c)',
          value: result.qLs.toFixed(3),
          unit: 'L/s',
          note: `${result.qM3h.toFixed(2)} m³/h (Đồng bộ sang Tab 3)`,
          highlight: true,
        },
        {
          group: 'Ống cấp chính',
          label: `Đường kính ống cấp chính gợi ý (v = ${input.vDl} m/s)`,
          value: result.pipeSuggested,
          unit: `d_tt = ${result.dMm.toFixed(1)} mm`,
          note: 'Chọn cỡ ống tiêu chuẩn gần nhất',
        },
        {
          group: 'Bể tự hoại',
          label: `Lưu lượng thải vào bể (${Math.round(result.effectiveNPeople)} ng × ${result.effectiveQTc.toFixed(1)} L × ${input.septicRatioPercent}%)`,
          value: result.qKhoi.toFixed(3),
          unit: 'm³/ngày',
          note: result.caseStr,
        },
        {
          group: 'Bể tự hoại',
          label: 'Thể tích hữu ích vùng ướt (W_ướt)',
          value: result.wUot.toFixed(2),
          unit: 'm³',
          note: result.calcWStr,
        },
        {
          group: 'Bể tự hoại',
          label: 'Tổng dung tích kể cả 20% lưu không (W_tổng)',
          value: result.wTong.toFixed(2),
          unit: 'm³',
          note: 'W_tổng = 1.20 × W_ướt',
        },
        {
          group: 'Bể tự hoại',
          label: 'Quy cách chọn bể tự hoại 3 ngăn (V_bể)',
          value: `≥ ${result.wChon}`,
          unit: 'm³',
          note: `Ngăn chứa ${result.wChamber1.toFixed(1)}m³ · Lắng ${result.wChamber2.toFixed(1)}m³ · Lọc ${result.wChamber3.toFixed(1)}m³`,
          highlight: true,
        },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT COLUMN — FIXTURES & SEPTIC INPUTS */}
      <div className="lg:col-span-5 xl:col-span-4 space-y-5">
        <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              1. Thiết bị &amp; Đương lượng (TCVN 4513)
            </h2>
            <span className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
              N = {result.totalN.toFixed(2)}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/70 mb-3">
            {SANITARY_FIXTURES.map((f) => {
              const qty = input.fixtures[f.id] ?? 0;
              return (
                <div key={f.id} className="py-1.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[12.5px] text-slate-800 dark:text-slate-200 truncate">{f.shortName}</div>
                    <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                      N_i = {f.equivalent.toFixed(2)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateFixture(f.id, qty - 1)}
                      className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      aria-label={`Giảm ${f.shortName}`}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      value={qty}
                      onChange={(e) => updateFixture(f.id, parseInt(e.target.value, 10) || 0)}
                      className="w-14 px-1.5 py-1 text-center font-mono text-xs tabular-nums rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => updateFixture(f.id, qty + 1)}
                      className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      aria-label={`Tăng ${f.shortName}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Phân loại công trình (Điều 6.7 — TCVN 4513)
            </label>
            <div className="flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => handleCategoryChange('6.7b')}
                className={`flex-1 py-1.5 text-[11.5px] font-medium rounded transition-colors cursor-pointer ${
                  input.buildingCategory === '6.7b'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Trường học / BV (6.7b)
              </button>
              <button
                type="button"
                onClick={() => handleCategoryChange('6.7a')}
                className={`flex-1 py-1.5 text-[11.5px] font-medium rounded transition-colors cursor-pointer ${
                  input.buildingCategory === '6.7a'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Nhà ở / VP (6.7a)
              </button>
            </div>

            <NumberInputRow label="Hệ số phụ thuộc (α)" value={input.alpha} unit="(-)" min={0.1} step="0.1" onChange={(v) => update('alpha', v)} />
            <NumberInputRow label="Hệ số đồng thời (K)" value={input.K} unit="(-)" min={0} step="0.0005" onChange={(v) => update('K', v)} />
            <NumberInputRow label="Vận tốc kinh tế ống cấp (v)" value={input.vDl} unit="m/s" min={0.1} step="0.1" onChange={(v) => update('vDl', v)} />
          </div>
        </section>

        <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              2. Bể tự hoại 3 ngăn (TCVN)
            </h2>
            <button
              type="button"
              onClick={onManualSync}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Nhận Tab 1
            </button>
          </div>

          <label className="flex items-center justify-between gap-2 py-1.5 px-2.5 rounded bg-sky-50/60 dark:bg-sky-950/25 border border-sky-200/70 dark:border-sky-900/60 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <span className="flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              Đồng bộ Tab 1 ({Math.round(tab1NTotal)} ng · {tab1QTcAvg.toFixed(1)} L)
            </span>
            <input
              type="checkbox"
              checked={sync.autoSyncTab1ToTab4}
              onChange={(e) => onSyncChange({ ...sync, autoSyncTab1ToTab4: e.target.checked })}
              className="accent-sky-600 rounded"
            />
          </label>

          <NumberInputRow
            label="Tổng số người sử dụng (N)"
            value={Math.round(result.effectiveNPeople)}
            unit="người"
            disabled={sync.autoSyncTab1ToTab4}
            onChange={(v) => update('nPeopleCustom', v)}
          />
          <NumberInputRow
            label="Tiêu chuẩn nước thải vào bể (q)"
            value={Number(result.effectiveQTc.toFixed(1))}
            unit="L/ng.ngđ"
            disabled={sync.autoSyncTab1ToTab4}
            onChange={(v) => update('qTcCustom', v)}
          />
          <NumberInputRow
            label="Tỷ lệ nước thải vào bể tự hoại"
            value={input.septicRatioPercent}
            unit="%"
            min={10}
            max={100}
            step="5"
            onChange={(v) => update('septicRatioPercent', v)}
          />
        </section>
      </div>

      {/* RIGHT COLUMN — KPI, SEPTIC DIAGRAM, REPORT */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-5">
        {!result.valid && (
          <div className="border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 rounded-lg px-4 py-3 flex items-center gap-2.5 text-sm text-rose-800 dark:text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{result.error}</span>
          </div>
        )}

        <KpiStrip
          items={[
            {
              label: 'Tổng đương lượng (N)',
              value: result.valid ? result.totalN.toFixed(2) : '—',
              unit: 'Đơn vị đương lượng',
              tone: 'primary',
            },
            {
              label: 'Lưu lượng đỉnh (q_c)',
              value: result.valid ? result.qLs.toFixed(2) : '—',
              unit: `L/s (${result.qM3h.toFixed(2)} m³/h)`,
              tone: 'pass',
            },
            {
              label: 'Ống cấp chính gợi ý',
              value: result.valid ? result.pipeSuggested : '—',
              unit: `d_tt = ${result.dMm.toFixed(1)} mm`,
            },
            {
              label: 'Bể tự hoại 3 ngăn',
              value: result.valid ? `≥ ${result.wChon} m³` : '—',
              unit: `V_ướt ${result.wUot.toFixed(2)} m³ (+20% khí)`,
              tone: 'warn',
            },
          ]}
        />

        {result.valid && (
          <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Mặt cắt dọc cấu tạo Bể tự hoại 3 ngăn
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Tỷ lệ ngăn 50% / 25% / 25% · Lưu không 20%
              </span>
            </div>
            <SepticTankDiagram result={result} />
          </section>
        )}

        <ReportViewer
          tableRows={tableRows}
          rawText={result.reportText}
          onCopy={() => onCopy(result.reportText)}
          onDownloadTxt={onDownloadTxt}
          onDownloadCsv={onDownloadCsv}
        />
      </div>
    </div>
  );
};
