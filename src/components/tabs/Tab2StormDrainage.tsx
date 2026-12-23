import React, { useMemo, useState } from 'react';
import { AlertCircle, Search } from 'lucide-react';
import { METEOROLOGICAL_STATIONS, STANDARD_BTCT_PIPES_MM } from '../../data/standards';
import { StormSectionType, Tab2Input, Tab2Result } from '../../types/mep';
import {
  getRememberedTab2SectionValues,
  loadUiMemory,
  RegionFilter,
  rememberTab2SectionValues,
  saveUiMemory,
} from '../../utils/memory';
import { StormSectionDiagram } from '../diagrams/HydraulicDiagrams';
import {
  AdvisorBanner,
  AuditChecklist,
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
  const [stationSearch, setStationSearch] = useState(() => loadUiMemory().stationSearch);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>(() => loadUiMemory().regionFilter);

  const handleStationSearchChange = (value: string) => {
    setStationSearch(value);
    saveUiMemory({ stationSearch: value });
  };

  const handleRegionFilterChange = (region: RegionFilter) => {
    setRegionFilter(region);
    saveUiMemory({ regionFilter: region });
  };

  const filteredStations = useMemo(() => {
    const q = normalizeVietnamese(stationSearch.trim());
    return METEOROLOGICAL_STATIONS.filter((st) => {
      if (regionFilter !== 'ALL' && st.region !== regionFilter) return false;
      if (!q) return true;
      return normalizeVietnamese(st.name).includes(q);
    });
  }, [stationSearch, regionFilter]);

  const update = <K extends keyof Tab2Input>(key: K, value: Tab2Input[K]) => {
    const next = { ...input, [key]: value };
    onChange(next);
    if (key === 'p1' || key === 'p2' || key === 'nRough') {
      rememberTab2SectionValues(next.sectionType, {
        p1: next.p1,
        p2: next.p2,
        nRough: next.nRough,
      });
    }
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

    // Remember current section dimensions before switching
    rememberTab2SectionValues(input.sectionType, {
      p1: input.p1,
      p2: input.p2,
      nRough: input.nRough,
    });

    const remembered = getRememberedTab2SectionValues(nextType);
    if (remembered) {
      onChange({
        ...input,
        sectionType: nextType,
        ...remembered,
      });
    } else if (nextType === 'circular') {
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
      {/* LEFT COLUMN — PARAMETERS */}
      <div className="lg:col-span-5 xl:col-span-4 space-y-5">
        <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            1. Cường độ mưa &amp; Lưu vực (TCVN 7957:2023)
          </h2>

          {/* Searchable 50-Station Picker */}
          <div className="mb-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Trạm khí tượng (50 trạm — Bảng A.1)
              </label>
              <span className="text-[11px] font-mono text-slate-400">{filteredStations.length} trạm</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={stationSearch}
                onChange={(e) => handleStationSearchChange(e.target.value)}
                placeholder="Tìm nhanh tỉnh / trạm khí tượng..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
              />
            </div>

            {/* Region Filter Tabs */}
            <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
              {(['ALL', 'Nam', 'Trung', 'Bắc', 'Tây Nguyên'] as const).map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => handleRegionFilterChange(region)}
                  className={`flex-1 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    regionFilter === region
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {region === 'ALL' ? 'Tất cả' : region}
                </button>
              ))}
            </div>

            <select
              value={input.city}
              onChange={(e) => handleStationSelect(e.target.value)}
              className="w-full px-3 py-2 text-[13px] rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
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
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 py-1">
              <span className="text-xs text-slate-600 dark:text-slate-400">Hằng số A</span>
              <input
                type="number"
                step="any"
                value={input.A}
                onChange={(e) => update('A', parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2 py-1">
              <span className="text-xs text-slate-600 dark:text-slate-400">Hằng số C</span>
              <input
                type="number"
                step="0.01"
                value={input.C}
                onChange={(e) => update('C', parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2 py-1">
              <span className="text-xs text-slate-600 dark:text-slate-400">Hằng số b</span>
              <input
                type="number"
                step="any"
                value={input.b}
                onChange={(e) => update('b', parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2 py-1">
              <span className="text-xs text-slate-600 dark:text-slate-400">Hằng số n</span>
              <input
                type="number"
                step="0.01"
                value={input.n}
                onChange={(e) => update('n', parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="pt-2">
            <NumberInputRow label="Chu kỳ lặp tràn cống (P)" value={input.P} unit="năm" min={0.1} step="0.5" onChange={(v) => update('P', v)} />
            <NumberInputRow label="Diện tích lưu vực (F)" value={input.F} unit="ha" min={0.01} step="0.05" onChange={(v) => update('F', v)} />
            <NumberInputRow label="Thời gian dòng chảy mưa (t)" value={input.t} unit="phút" min={1} step="1" onChange={(v) => update('t', v)} />
            <NumberInputRow label="Hệ số dòng chảy (ψ - Bảng 3)" value={input.psi} unit="(-)" min={0.05} max={1} step="0.05" onChange={(v) => update('psi', v)} />
            <NumberInputRow label="Hệ số biến đổi khí hậu (K ≥ 1)" value={input.kClimate} unit="(-)" min={1} step="0.05" onChange={(v) => update('kClimate', v)} />
          </div>
        </section>

        <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            2. Thông số Thủy lực Tuyến Cống / Mương
          </h2>

          {/* Segmented Section Switch */}
          <div className="flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-slate-800 mb-3">
            <button
              type="button"
              onClick={() => handleSectionTypeChange('circular')}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                input.sectionType === 'circular'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Cống tròn BTCT
            </button>
            <button
              type="button"
              onClick={() => handleSectionTypeChange('rectangular')}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                input.sectionType === 'rectangular'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Mương hở chữ nhật
            </button>
          </div>

          {input.sectionType === 'circular' ? (
            <>
              <NumberInputRow label="Đường kính trong cống (D)" value={input.p1} unit="mm" min={100} step="50" onChange={(v) => update('p1', v)} />
              <div className="mb-2 flex flex-wrap items-center gap-1">
                {STANDARD_BTCT_PIPES_MM.slice(0, 7).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => update('p1', d)}
                    className={`px-2 py-0.5 text-[11px] font-mono rounded border transition-colors cursor-pointer ${
                      Math.round(input.p1) === d
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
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

      {/* RIGHT COLUMN — KPI, DIAGRAM, ADVISOR, CHECKLIST, REPORT */}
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
              label: 'Lưu lượng mưa (Q_mưa)',
              value: result.valid ? result.qRain.toFixed(1) : '—',
              unit: `L/s (q = ${result.qIntensity.toFixed(1)} L/s.ha)`,
              tone: 'primary',
            },
            {
              label: 'Khả năng thoát (Q_thoát)',
              value: result.valid ? result.qCap.toFixed(1) : '—',
              unit: `L/s (Tải ${result.loadRatio.toFixed(1)}%)`,
              tone: result.isQOk ? 'pass' : 'fail',
            },
            {
              label: 'Vận tốc dòng chảy (V)',
              value: result.valid ? result.vThuc.toFixed(2) : '—',
              unit: `m/s ([${result.vMinAllow.toFixed(2)} – ${result.vMaxAllow.toFixed(2)}])`,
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
              const next = {
                ...input,
                p1: result.suggestion!.p1,
                p2: result.suggestion!.p2,
                iPercent: result.suggestion!.iPercent,
              };
              onChange(next);
              rememberTab2SectionValues(next.sectionType, {
                p1: next.p1,
                p2: next.p2,
                nRough: next.nRough,
              });
              onNotify('Đã áp dụng tiết diện và độ dốc đạt chuẩn TCVN 7957:2023');
            }}
          />
        )}

        {result.valid && (
          <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Mặt cắt thủy lực &amp; Thang kiểm tra vận tốc
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                β = {result.beta.toFixed(2)} · i = {input.iPercent}% · R = {result.R.toFixed(3)} m
              </span>
            </div>
            <StormSectionDiagram input={input} result={result} idSuffix="active-tab2" />
          </section>
        )}

        {result.valid && <AuditChecklist conditions={result.conditions} title="Kiểm toán 4 điều kiện kỹ thuật (TCVN 7957:2023)" />}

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
