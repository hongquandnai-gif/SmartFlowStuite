import React, { useId, useMemo, useState } from 'react';
import { AlertCircle, ChevronDown, Search } from 'lucide-react';
import { METEOROLOGICAL_STATIONS, STANDARD_BTCT_PIPES_MM } from '../../data/standards';
import { StormSectionType, Tab2Input, Tab2Result } from '../../types/mep';
import { StormSectionDiagram } from '../diagrams/HydraulicDiagrams';
import {
  AdvisorBanner,
  AuditChecklist,
  ChapterHeader,
  DrawingPlate,
  KpiStrip,
  NumberInputRow,
  ReportTableRow,
  ReportViewer,
} from '../shared/CommonUI';

interface Tab2Props {
  input: Tab2Input;
  result: Tab2Result;
  onChange: (next: Tab2Input) => void;
  onCopy: (text: string) => void;
  onDownloadTxt: () => void;
  onDownloadCsv: () => void;
  onNotify: (msg: string) => void;
}

function normalizeVietnamese(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const Tab2StormDrainage: React.FC<Tab2Props> = ({
  input,
  result,
  onChange,
  onCopy,
  onDownloadTxt,
  onDownloadCsv,
  onNotify,
}) => {
  const [stationSearch, setStationSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'ALL' | 'Nam' | 'Trung' | 'Bắc' | 'Tây Nguyên'>('ALL');
  const stationSelectId = useId();
  const constAId = useId();
  const constCId = useId();
  const constBId = useId();
  const constNId = useId();

  const filteredStations = useMemo(() => {
    const q = normalizeVietnamese(stationSearch.trim());
    return METEOROLOGICAL_STATIONS.filter((st) => {
      if (regionFilter !== 'ALL' && st.region !== regionFilter) return false;
      if (!q) return true;
      return normalizeVietnamese(st.name).includes(q);
    });
  }, [stationSearch, regionFilter]);

  const update = <K extends keyof Tab2Input>(key: K, value: Tab2Input[K]) => {
    onChange({ ...input, [key]: value });
  };

  const handleStationSelect = (stationName: string) => {
    const found = METEOROLOGICAL_STATIONS.find((s) => s.name === stationName);
    if (!found) return;
    onChange({
      ...input,
      city: found.name,
      A: found.A,
      C: found.C,
      b: found.b,
      n: found.n,
    });
    onNotify(`Đã nạp bộ hằng số khí hậu trạm ${found.name}`);
  };

  const handleSectionTypeChange = (nextType: StormSectionType) => {
    if (nextType === input.sectionType) return;
    if (nextType === 'circular') {
      onChange({
        ...input,
        sectionType: 'circular',
        p1: 600,
        p2: 0.75,
        nRough: 0.013,
      });
    } else {
      onChange({
        ...input,
        sectionType: 'rectangular',
        p1: 600,
        p2: 450,
        nRough: 0.015,
      });
    }
  };

  const tableRows: ReportTableRow[] = result.valid
    ? [
        {
          group: 'Khí tượng',
          label: `Trạm khí tượng: ${input.city}`,
          value: `A=${input.A}, C=${input.C}`,
          unit: '(-)',
          note: `b = ${input.b}, n = ${input.n} (Bảng A.1)`,
        },
        {
          group: 'Mưa tính toán',
          label: `Cường độ mưa q (P=${input.P} năm, t=${input.t} phút, K=${input.kClimate})`,
          value: result.qIntensity.toFixed(2),
          unit: 'L/(s.ha)',
          note: `Hệ số phân bố mưa β = ${result.beta.toFixed(2)} (Bảng 4)`,
        },
        {
          group: 'Mưa tính toán',
          label: 'Lưu lượng nước mưa tính toán (Q_mưa)',
          value: result.qRain.toFixed(2),
          unit: 'L/s',
          note: `F = ${input.F} ha, ψ = ${input.psi}`,
          highlight: true,
        },
        {
          group: 'Thủy lực',
          label:
            input.sectionType === 'circular'
              ? `Cống tròn BTCT D${Math.round(input.p1)} (h/D = ${input.p2})`
              : `Mương hở chữ nhật B=${Math.round(input.p1)}mm, h=${Math.round(input.p2)}mm`,
          value: `${input.iPercent}%`,
          unit: 'Độ dốc i',
          note: `Hệ số nhám Manning n = ${input.nRough} (Bảng 9)`,
        },
        {
          group: 'Thủy lực',
          label: 'Diện tích mặt cắt ướt (A) / Chu vi ướt (P_ướt)',
          value: result.omega.toFixed(4),
          unit: 'm²',
          note: `P_ướt = ${result.pWet.toFixed(4)} m · Bán kính R = ${result.R.toFixed(4)} m`,
        },
        {
          group: 'Thủy lực',
          label: 'Vận tốc dòng chảy (V)',
          value: result.vThuc.toFixed(2),
          unit: 'm/s',
          note: `Hệ số Chézy C = ${result.cChezy.toFixed(2)} | Giới hạn [${result.vMinAllow.toFixed(2)} – ${result.vMaxAllow.toFixed(2)}] m/s`,
        },
        {
          group: 'Kiểm toán',
          label: 'Khả năng thoát nước của tiết diện (Q_thoát)',
          value: result.qCap.toFixed(2),
          unit: 'L/s',
          note: `Mức mang tải: ${result.loadRatio.toFixed(1)}% (${result.statusAll ? 'ĐẠT TCVN 7957:2023' : 'CHƯA ĐẠT'})`,
          highlight: true,
        },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT PARAMETER INSPECTOR — SINGLE COHESIVE LEDGER */}
      <div className="lg:col-span-5 xl:col-span-4 border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
        <section className="p-4 sm:p-5">
          <ChapterHeader index="01." title="Cường độ mưa & Lưu vực (TCVN 7957)" />

          {/* Searchable 50-Station Picker */}
          <div className="mb-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor={stationSelectId}
                className="text-xs font-medium text-[var(--ink-muted)]"
              >
                Trạm khí tượng (50 trạm — Bảng A.1)
              </label>
              <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                {filteredStations.length} trạm
              </span>
            </div>

            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={stationSearch}
                onChange={(e) => setStationSearch(e.target.value)}
                placeholder="Tìm nhanh tỉnh / trạm khí tượng..."
                aria-label="Tìm nhanh tỉnh hoặc trạm khí tượng"
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:bg-[var(--bg-surface)] focus:border-[var(--accent)] transition-colors"
              />
            </div>

            {/* Region Filter Tabs */}
            <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-[var(--bg-recessed)] border border-[var(--border-hairline)]">
              {(['ALL', 'Nam', 'Trung', 'Bắc', 'Tây Nguyên'] as const).map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setRegionFilter(region)}
                  className={`flex-1 py-1 text-[11px] font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    regionFilter === region
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {region === 'ALL' ? 'Tất cả' : region}
                </button>
              ))}
            </div>

            <div className="relative">
              <select
                id={stationSelectId}
                value={input.city}
                onChange={(e) => handleStationSelect(e.target.value)}
                className="w-full appearance-none pl-3 pr-9 py-2 text-[13px] rounded-md border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[var(--ink-primary)] focus:bg-[var(--bg-surface)] focus:border-[var(--accent)] transition-colors cursor-pointer"
              >
                {!filteredStations.some((s) => s.name === input.city) && (
                  <option value={input.city}>{input.city}</option>
                )}
                {filteredStations.map((st) => (
                  <option key={st.name} value={st.name}>
                    {st.name} (A={st.A}, C={st.C})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-[var(--ink-muted)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pb-3 border-b border-[var(--border-hairline)]">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={constAId} className="text-xs text-[var(--ink-secondary)]">
                Hằng số A
              </label>
              <input
                id={constAId}
                type="number"
                step="any"
                value={input.A}
                onChange={(e) => update('A', parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums rounded border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[var(--ink-primary)] focus:bg-[var(--bg-surface)] focus:border-[var(--accent)]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={constCId} className="text-xs text-[var(--ink-secondary)]">
                Hằng số C
              </label>
              <input
                id={constCId}
                type="number"
                step="0.01"
                value={input.C}
                onChange={(e) => update('C', parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums rounded border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[var(--ink-primary)] focus:bg-[var(--bg-surface)] focus:border-[var(--accent)]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={constBId} className="text-xs text-[var(--ink-secondary)]">
                Hằng số b
              </label>
              <input
                id={constBId}
                type="number"
                step="any"
                value={input.b}
                onChange={(e) => update('b', parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums rounded border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[var(--ink-primary)] focus:bg-[var(--bg-surface)] focus:border-[var(--accent)]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={constNId} className="text-xs text-[var(--ink-secondary)]">
                Hằng số n
              </label>
              <input
                id={constNId}
                type="number"
                step="0.01"
                value={input.n}
                onChange={(e) => update('n', parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums rounded border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[var(--ink-primary)] focus:bg-[var(--bg-surface)] focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="pt-2.5">
            <NumberInputRow label="Chu kỳ lặp tràn cống (P)" value={input.P} unit="năm" min={0.1} step="0.5" onChange={(v) => update('P', v)} />
            <NumberInputRow label="Diện tích lưu vực (F)" value={input.F} unit="ha" min={0.01} step="0.05" onChange={(v) => update('F', v)} />
            <NumberInputRow label="Thời gian dòng chảy mưa (t)" value={input.t} unit="phút" min={1} step="1" onChange={(v) => update('t', v)} />
            <NumberInputRow label="Hệ số dòng chảy (ψ - Bảng 3)" value={input.psi} unit="(-)" min={0.05} max={1} step="0.05" onChange={(v) => update('psi', v)} />
            <NumberInputRow label="Hệ số biến đổi khí hậu (K ≥ 1)" value={input.kClimate} unit="(-)" min={1} step="0.05" onChange={(v) => update('kClimate', v)} />
          </div>
        </section>

        <section className="p-4 sm:p-5">
          <ChapterHeader index="02." title="Thông số Thủy lực Cống / Mương" />

          {/* Segmented Section Switch */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-[var(--bg-recessed)] border border-[var(--border-hairline)] mb-3">
            <button
              type="button"
              onClick={() => handleSectionTypeChange('circular')}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                input.sectionType === 'circular'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Cống tròn BTCT
            </button>
            <button
              type="button"
              onClick={() => handleSectionTypeChange('rectangular')}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                input.sectionType === 'rectangular'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Mương hở chữ nhật
            </button>
          </div>

          {input.sectionType === 'circular' ? (
            <>
              <NumberInputRow label="Đường kính trong cống (D)" value={input.p1} unit="mm" min={100} step="50" onChange={(v) => update('p1', v)} />
              <div className="my-2 grid grid-cols-6 gap-1">
                {STANDARD_BTCT_PIPES_MM.slice(0, 6).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => update('p1', d)}
                    className={`py-1 text-[11px] font-mono font-medium rounded border transition-colors duration-150 cursor-pointer ${
                      Math.round(input.p1) === d
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--bg-stage)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    D{d}
                  </button>
                ))}
              </div>
              <NumberInputRow label="Độ đầy thiết kế (h/D)" value={input.p2} unit="(-)" min={0.05} max={1} step="0.05" onChange={(v) => update('p2', v)} />
            </>
          ) : (
            <>
              <NumberInputRow label="Bề rộng lòng mương (B)" value={input.p1} unit="mm" min={100} step="50" onChange={(v) => update('p1', v)} />
              <NumberInputRow label="Chiều cao mực nước (h_nước)" value={input.p2} unit="mm" min={50} step="50" onChange={(v) => update('p2', v)} />
            </>
          )}

          <NumberInputRow label="Độ dốc thủy lực (i)" value={input.iPercent} unit="%" min={0.01} step="0.05" onChange={(v) => update('iPercent', v)} />
          <NumberInputRow label="Hệ số nhám Manning (n - Bảng 9)" value={input.nRough} unit="(-)" min={0.005} step="0.001" onChange={(v) => update('nRough', v)} />
        </section>
      </div>

      {/* RIGHT COLUMN — TELEMETRY, ADVISOR, CAD PLATE, AUDIT, LEDGER */}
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
              label: 'Lưu lượng mưa (Q_mưa)',
              value: result.valid ? result.qRain.toFixed(1) : '—',
              valueUnit: result.valid ? 'L/s' : undefined,
              unit: `q = ${result.qIntensity.toFixed(1)} L/(s.ha)`,
              tone: 'primary',
            },
            {
              label: 'Khả năng thoát (Q_thoát)',
              value: result.valid ? result.qCap.toFixed(1) : '—',
              valueUnit: result.valid ? 'L/s' : undefined,
              unit: `Mức tải ${result.loadRatio.toFixed(1)}%`,
              tone: result.isQOk ? 'pass' : 'fail',
            },
            {
              label: 'Vận tốc dòng chảy (V)',
              value: result.valid ? result.vThuc.toFixed(2) : '—',
              valueUnit: result.valid ? 'm/s' : undefined,
              unit: `Chuẩn [${result.vMinAllow.toFixed(2)} – ${result.vMaxAllow.toFixed(2)}]`,
              tone: result.isVMinOk && result.isVMaxOk ? 'default' : 'warn',
            },
            {
              label: 'Kết luận kiểm toán',
              value: result.valid ? (result.statusAll ? 'ĐẠT CHUẨN' : 'CHƯA ĐẠT') : 'LỖI',
              unit: 'TCVN 7957:2023',
              tone: result.statusAll ? 'pass' : 'fail',
            },
          ]}
        />

        {result.valid && !result.statusAll && result.suggestion && (
          <AdvisorBanner
            title="Gợi ý tự động điều chỉnh tiết diện & độ dốc đạt chuẩn TCVN 7957:2023"
            description={result.suggestion.summary}
            actionLabel="Áp dụng đề xuất"
            onApply={() => {
              onChange({
                ...input,
                p1: result.suggestion!.p1,
                p2: result.suggestion!.p2,
                iPercent: result.suggestion!.iPercent,
              });
              onNotify('Đã áp dụng tiết diện và độ dốc đạt chuẩn TCVN 7957:2023');
            }}
          />
        )}

        {result.valid && (
          <DrawingPlate
            plateCode="BV-02"
            title="Mặt cắt thủy lực & Thang kiểm tra vận tốc"
            meta={`β = ${result.beta.toFixed(2)} · i = ${input.iPercent}% · R = ${result.R.toFixed(3)} m`}
          >
            <StormSectionDiagram input={input} result={result} idSuffix="active-tab2" />
          </DrawingPlate>
        )}

        {result.valid && (
          <AuditChecklist
            conditions={result.conditions}
            title="Kiểm toán 4 điều kiện kỹ thuật (TCVN 7957:2023)"
          />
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
