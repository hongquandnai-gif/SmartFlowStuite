import React from 'react';
import { AlertCircle, Link2, Minus, Plus, RefreshCw } from 'lucide-react';
import { SANITARY_FIXTURES } from '../../data/standards';
import { FixtureBuildingCategory, SyncSettings, Tab4Input, Tab4Result } from '../../types/mep';
import { SepticTankDiagram } from '../diagrams/HydraulicDiagrams';
import {
  ChapterHeader,
  DrawingPlate,
  KpiStrip,
  NumberInputRow,
  ReportTableRow,
  ReportViewer,
} from '../shared/CommonUI';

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
    onChange({ ...input, [key]: value });
  };

  const updateFixture = (id: string, qty: number) => {
    const safe = Math.max(0, Math.round(qty));
    onChange({
      ...input,
      fixtures: { ...input.fixtures, [id]: safe },
    });
  };

  const handleCategoryChange = (cat: FixtureBuildingCategory) => {
    if (cat === '6.7b') {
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
      {/* LEFT PARAMETER INSPECTOR — SINGLE COHESIVE LEDGER */}
      <div className="lg:col-span-5 xl:col-span-4 border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
        <section className="p-4 sm:p-5">
          <ChapterHeader
            index="01."
            title="Thiết bị & Đương lượng (TCVN 4513)"
            rightSlot={
              <span className="text-xs font-mono tabular-nums text-[var(--accent)] font-semibold">
                N = {result.totalN.toFixed(2)}
              </span>
            }
          />

          <div className="divide-y divide-[var(--border-hairline)] mb-3.5">
            {SANITARY_FIXTURES.map((f) => {
              const qty = input.fixtures[f.id] ?? 0;
              return (
                <div key={f.id} className="py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-medium text-[var(--ink-primary)] truncate">
                      {f.shortName}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--ink-muted)]">
                      N_i = {f.equivalent.toFixed(2)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateFixture(f.id, qty - 1)}
                      className="w-8 h-8 flex items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                      aria-label={`Giảm ${f.shortName}`}
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      value={qty}
                      aria-label={`Số lượng ${f.shortName}`}
                      onChange={(e) => updateFixture(f.id, parseInt(e.target.value, 10) || 0)}
                      className="w-14 h-8 px-1.5 text-center font-mono text-xs tabular-nums rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => updateFixture(f.id, qty + 1)}
                      className="w-8 h-8 flex items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                      aria-label={`Tăng ${f.shortName}`}
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
            <span className="block text-xs font-medium text-[var(--ink-muted)]">
              Phân loại công trình (Điều 6.7 — TCVN 4513)
            </span>
            <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-[var(--bg-recessed)] border border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => handleCategoryChange('6.7b')}
                className={`flex-1 py-1.5 text-[11.5px] font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  input.buildingCategory === '6.7b'
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Trường học / BV (6.7b)
              </button>
              <button
                type="button"
                onClick={() => handleCategoryChange('6.7a')}
                className={`flex-1 py-1.5 text-[11.5px] font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  input.buildingCategory === '6.7a'
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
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

        <section className="p-4 sm:p-5 space-y-2.5">
          <ChapterHeader
            index="02."
            title="Bể tự hoại 3 ngăn (TCVN)"
            rightSlot={
              <button
                type="button"
                onClick={onManualSync}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>Nhận Tab 1</span>
              </button>
            }
          />

          <label className="flex items-center justify-between gap-2 py-2 px-3 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs text-[var(--ink-secondary)] cursor-pointer">
            <span className="flex items-center gap-1.5 min-w-0 truncate">
              <Link2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <span className="truncate">
                Đồng bộ Tab 1 ({Math.round(tab1NTotal)} ng · {tab1QTcAvg.toFixed(1)} L)
              </span>
            </span>
            <input
              type="checkbox"
              checked={sync.autoSyncTab1ToTab4}
              onChange={(e) => onSyncChange({ ...sync, autoSyncTab1ToTab4: e.target.checked })}
              className="accent-[var(--accent)] rounded shrink-0"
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

      {/* RIGHT COLUMN — TELEMETRY, CAD PLATE, LEDGER */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-5">
        {!result.valid && (
          <div
            role="alert"
            className="border border-[var(--tone-fail-border)] bg-[var(--tone-fail-bg)] rounded-md px-4 py-3 flex items-center gap-2.5 text-sm text-[var(--tone-fail)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{result.error}</span>
          </div>
        )}

        <KpiStrip
          items={[
            {
              label: 'Tổng đương lượng (N)',
              value: result.valid ? result.totalN.toFixed(2) : '—',
              valueUnit: result.valid ? 'ĐL' : undefined,
              unit: 'Đơn vị đương lượng',
              tone: 'primary',
            },
            {
              label: 'Lưu lượng đỉnh (q_c)',
              value: result.valid ? result.qLs.toFixed(2) : '—',
              valueUnit: result.valid ? 'L/s' : undefined,
              unit: `${result.qM3h.toFixed(2)} m³/h`,
              tone: 'pass',
            },
            {
              label: 'Ống cấp chính gợi ý',
              value: result.valid ? result.pipeSuggested : '—',
              unit: `d_tt = ${result.dMm.toFixed(1)} mm`,
            },
            {
              label: 'Bể tự hoại 3 ngăn',
              value: result.valid ? `≥ ${result.wChon}` : '—',
              valueUnit: result.valid ? 'm³' : undefined,
              unit: `V_ướt ${result.wUot.toFixed(2)} m³ (+20% khí)`,
              tone: 'warn',
            },
          ]}
        />

        {result.valid && (
          <DrawingPlate
            plateCode="BV-04"
            title="Mặt cắt dọc cấu tạo Bể tự hoại 3 ngăn"
            meta="Tỷ lệ ngăn 50% / 25% / 25% · Lưu không 20%"
          >
            <SepticTankDiagram result={result} />
          </DrawingPlate>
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
