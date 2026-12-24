import React, { useId } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import { BUILDING_PRESETS } from '../../data/standards';
import { Tab1Input, Tab1Result } from '../../types/mep';
import { PumpSystemDiagram } from '../diagrams/HydraulicDiagrams';
import {
  AdvisorBanner,
  ChapterHeader,
  DrawingPlate,
  KpiStrip,
  NumberInputRow,
  ReportTableRow,
  ReportViewer,
} from '../shared/CommonUI';

interface Tab1Props {
  input: Tab1Input;
  result: Tab1Result;
  onChange: (next: Tab1Input) => void;
  onCopy: (text: string) => void;
  onDownloadTxt: () => void;
  onDownloadCsv: () => void;
  onNotify: (msg: string) => void;
}

const QUICK_SUPPLY_DNS = [32, 40, 50, 65, 80, 100];

export const Tab1WaterSupply: React.FC<Tab1Props> = ({
  input,
  result,
  onChange,
  onCopy,
  onDownloadTxt,
  onDownloadCsv,
  onNotify,
}) => {
  const buildingSelectId = useId();
  const preset = result.preset;
  const [r1, r2, r3] = preset.roles;

  const update = <K extends keyof Tab1Input>(key: K, value: Tab1Input[K]) => {
    onChange({ ...input, [key]: value });
  };

  const handleBuildingChange = (buildingId: string) => {
    const found = BUILDING_PRESETS.find((b) => b.id === buildingId);
    if (!found) return;
    onChange({
      ...input,
      buildingType: found.id,
      n1: found.roles[0].defaultCount,
      q1: found.roles[0].defaultNorm,
      n2: found.roles[1].defaultCount,
      q2: found.roles[1].defaultNorm,
      n3: found.roles[2].defaultCount,
      q3: found.roles[2].defaultNorm,
    });
    onNotify(`Đã nạp định mức chuẩn TCVN 4513 cho ${found.shortName}`);
  };

  const tableRows: ReportTableRow[] = result.valid
    ? [
        {
          group: 'Sinh hoạt',
          label: `${r1.roleName} (${Math.round(input.n1)} ${r1.countUnit} × ${input.q1} ${r1.normUnit})`,
          value: result.q1Ngd.toFixed(3),
          unit: 'm³/ngđ',
          note: 'TCVN 4513:1988',
        },
        {
          group: 'Sinh hoạt',
          label: `${r2.roleName} (${Math.round(input.n2)} ${r2.countUnit} × ${input.q2} ${r2.normUnit})`,
          value: result.q2Ngd.toFixed(3),
          unit: 'm³/ngđ',
          note: 'TCVN 4513:1988',
        },
        {
          group: 'Sinh hoạt',
          label: `${r3.roleName} (${Math.round(input.n3)} ${r3.countUnit} × ${input.q3} ${r3.normUnit})`,
          value: result.q3Ngd.toFixed(3),
          unit: 'm³/ngđ',
          note: 'Nhóm phụ trợ',
        },
        {
          group: 'Sinh hoạt',
          label: 'Tổng lưu lượng sinh hoạt (Q_sh)',
          value: result.qShNgd.toFixed(3),
          unit: 'm³/ngđ',
          note: 'Đồng bộ sang Tab 3 & Tab 4',
          highlight: true,
        },
        {
          group: 'Tưới rửa',
          label: `Tưới cây (${input.areaTree} m², T=${input.timeTuoi}h/24h)`,
          value: result.qTuoiDay.toFixed(3),
          unit: 'm³/ngđ',
          note: `q = ${input.qTree} L/m²`,
        },
        {
          group: 'Tưới rửa',
          label: `Rửa đường (${input.areaRoad} m², T=${input.timeTuoi}h/24h)`,
          value: result.qRuaDay.toFixed(3),
          unit: 'm³/ngđ',
          note: `q = ${input.qRoad} L/m²`,
        },
        {
          group: 'Tổng hợp',
          label: 'Tổng nhu cầu nước toàn khu',
          value: result.totalUseDay.toFixed(3),
          unit: 'm³/ngđ',
          note: 'Q_sh + Q_tưới_rửa',
          highlight: true,
        },
        {
          group: 'Bể chứa',
          label: 'Bể nước ngầm (75% Q_sh + W_cc)',
          value: `≥ ${result.wBeNgamChon}`,
          unit: 'm³',
          note: `Tính toán ${result.wDh.toFixed(2)} + ${result.wCc.toFixed(2)} = ${result.wBeNgam.toFixed(2)} m³`,
        },
        {
          group: 'Bể chứa',
          label: 'Két nước mái (1.25 × 30% Q_sh)',
          value: `≥ ${result.vBeMaiChon}`,
          unit: 'm³',
          note: `Tính toán ${result.vKet.toFixed(2)} m³`,
        },
        {
          group: 'Trạm bơm',
          label: 'Lưu lượng bơm đẩy mái (Q_bơm)',
          value: `${result.qBom.toFixed(2)} (Chọn ≥ ${result.qBomChon})`,
          unit: 'm³/h',
          note: `T_bơm = ${input.tBom} giờ`,
        },
        {
          group: 'Trạm bơm',
          label: `Ống đẩy DN${Math.round(input.dOng)} (D_sơ_bộ = ${result.dBomMm.toFixed(1)} mm)`,
          value: result.vThuc.toFixed(2),
          unit: 'm/s',
          note: `Tổn thất H_w = ${result.hW.toFixed(3)} m (Hazen-Williams, C=${input.cH})`,
        },
        {
          group: 'Trạm bơm',
          label: 'Tổng cột áp bơm (H_hh + H_td + H_w)',
          value: `${result.hBom.toFixed(2)} (Chọn ≥ ${result.hBomChon})`,
          unit: 'm',
          note: '1 Bơm công tác + 1 Bơm dự phòng',
          highlight: true,
        },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT PARAMETER INSPECTOR — SINGLE COHESIVE LEDGER */}
      <div className="lg:col-span-5 xl:col-span-4 border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
        <section className="p-4 sm:p-5">
          <ChapterHeader index="01." title="Nhu cầu dùng nước (TCVN 4513:1988)" />

          <div className="mb-3.5">
            <label
              htmlFor={buildingSelectId}
              className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5"
            >
              Loại hình công trình (Bảng 1 &amp; 2)
            </label>
            <div className="relative">
              <select
                id={buildingSelectId}
                value={input.buildingType}
                onChange={(e) => handleBuildingChange(e.target.value)}
                className="w-full appearance-none pl-3 pr-9 py-2 text-[13px] rounded-md border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[var(--ink-primary)] focus:bg-[var(--bg-surface)] focus:border-[var(--accent)] transition-colors duration-150 cursor-pointer"
              >
                {BUILDING_PRESETS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-[var(--ink-muted)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            <div className="py-1.5">
              <NumberInputRow
                label={`SL ${r1.roleName}`}
                value={input.n1}
                unit={r1.countUnit}
                min={0}
                onChange={(v) => update('n1', v)}
              />
              <NumberInputRow
                label={`TC ${r1.roleName}`}
                value={input.q1}
                unit={r1.normUnit}
                min={0}
                onChange={(v) => update('q1', v)}
              />
            </div>

            <div className="py-1.5">
              <NumberInputRow
                label={`SL ${r2.roleName}`}
                value={input.n2}
                unit={r2.countUnit}
                min={0}
                onChange={(v) => update('n2', v)}
              />
              <NumberInputRow
                label={`TC ${r2.roleName}`}
                value={input.q2}
                unit={r2.normUnit}
                min={0}
                onChange={(v) => update('q2', v)}
              />
            </div>

            <div className="py-1.5">
              <NumberInputRow
                label={`SL ${r3.roleName}`}
                value={input.n3}
                unit={r3.countUnit}
                min={0}
                onChange={(v) => update('n3', v)}
              />
              <NumberInputRow
                label={`TC ${r3.roleName}`}
                value={input.q3}
                unit={r3.normUnit}
                min={0}
                onChange={(v) => update('q3', v)}
              />
            </div>

            <div className="pt-2">
              <NumberInputRow
                label="Thời gian tưới/rửa (T)"
                value={input.timeTuoi}
                unit="giờ/ngày"
                min={0}
                max={24}
                step="0.5"
                onChange={(v) => update('timeTuoi', v)}
              />
              <NumberInputRow
                label="Diện tích tưới cây"
                value={input.areaTree}
                unit="m²"
                min={0}
                onChange={(v) => update('areaTree', v)}
              />
              <NumberInputRow
                label="TC tưới cây"
                value={input.qTree}
                unit="L/m²"
                min={0}
                step="0.5"
                onChange={(v) => update('qTree', v)}
              />
              <NumberInputRow
                label="Diện tích rửa đường"
                value={input.areaRoad}
                unit="m²"
                min={0}
                onChange={(v) => update('areaRoad', v)}
              />
              <NumberInputRow
                label="TC rửa đường"
                value={input.qRoad}
                unit="L/m²"
                min={0}
                step="0.1"
                onChange={(v) => update('qRoad', v)}
              />
            </div>
          </div>
        </section>

        <section className="p-4 sm:p-5">
          <ChapterHeader index="02." title="Bể chứa & Trạm bơm đẩy mái" />
          <div className="divide-y divide-[var(--border-hairline)]">
            <div className="pb-2">
              <NumberInputRow
                label="Dung tích dự trữ PCCC (W_cc)"
                value={input.wCc}
                unit="m³"
                min={0}
                onChange={(v) => update('wCc', v)}
              />
              <NumberInputRow
                label="Chiều cao hình học (H_hh)"
                value={input.hHh}
                unit="m"
                min={0}
                onChange={(v) => update('hHh', v)}
              />
              <NumberInputRow
                label="Áp lực tự do đỉnh (H_td)"
                value={input.hTd}
                unit="m"
                min={0}
                onChange={(v) => update('hTd', v)}
              />
              <NumberInputRow
                label="Thời gian bơm lên két (T_bơm)"
                value={input.tBom}
                unit="giờ"
                min={0.1}
                step="0.5"
                onChange={(v) => update('tBom', v)}
              />
              <NumberInputRow
                label="Vận tốc kinh tế sơ bộ (v)"
                value={input.vBom}
                unit="m/s"
                min={0.1}
                step="0.1"
                onChange={(v) => update('vBom', v)}
              />
            </div>

            <div className="pt-2">
              <NumberInputRow
                label="Chiều dài ống đẩy (L)"
                value={input.lOng}
                unit="m"
                min={0}
                onChange={(v) => update('lOng', v)}
              />
              <NumberInputRow
                label="Hệ số nhám Hazen-Williams (C)"
                value={input.cH}
                unit="(-)"
                min={50}
                onChange={(v) => update('cH', v)}
              />
              <NumberInputRow
                label="Đường kính ống đẩy chọn"
                value={input.dOng}
                unit="mm"
                min={10}
                onChange={(v) => update('dOng', v)}
              />

              {/* Quick DN Selector */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[var(--ink-muted)] mr-1">Cỡ chuẩn:</span>
                {QUICK_SUPPLY_DNS.map((dn) => (
                  <button
                    key={dn}
                    type="button"
                    onClick={() => update('dOng', dn)}
                    className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded border transition-colors duration-150 cursor-pointer ${
                      Math.round(input.dOng) === dn
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--bg-stage)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    DN{dn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* RIGHT COLUMN — TELEMETRY, ADVISOR, CAD PLATE, LEDGER */}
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
              label: 'Tổng Q dùng nước',
              value: result.valid ? result.totalUseDay.toFixed(2) : '—',
              valueUnit: result.valid ? 'm³/ngđ' : undefined,
              unit: `Q_sh ${result.qShNgd.toFixed(2)} m³/ngđ`,
              tone: 'primary',
            },
            {
              label: 'Bể nước ngầm chọn',
              value: result.valid ? `≥ ${result.wBeNgamChon}` : '—',
              valueUnit: result.valid ? 'm³' : undefined,
              unit: `W_đh ${result.wDh.toFixed(1)} + PCCC ${result.wCc}`,
              tone: 'pass',
            },
            {
              label: 'Két nước mái chọn',
              value: result.valid ? `≥ ${result.vBeMaiChon}` : '—',
              valueUnit: result.valid ? 'm³' : undefined,
              unit: `Tính toán ${result.vKet.toFixed(2)} m³`,
            },
            {
              label: 'Bơm cấp (1CT + 1DP)',
              value: result.valid ? `${result.qBomChon}` : '—',
              valueUnit: result.valid ? 'm³/h' : undefined,
              unit: result.valid ? `Cột áp H ≥ ${result.hBomChon} m` : '—',
              tone: 'warn',
            },
          ]}
        />

        {result.valid && result.suggestion && (
          <AdvisorBanner
            title={`Đề xuất tối ưu ống đẩy bơm: DN${result.suggestion.recommendedDn}`}
            description={`${result.suggestion.reason} Chọn DN${result.suggestion.recommendedDn} cho vận tốc v = ${result.suggestion.velocityAtRecommended.toFixed(2)} m/s và tổn thất H_w = ${result.suggestion.headLossAtRecommended.toFixed(2)} m.`}
            actionLabel={`Áp dụng DN${result.suggestion.recommendedDn}`}
            onApply={() => {
              update('dOng', result.suggestion!.recommendedDn);
              onNotify(`Đã áp dụng ống đẩy DN${result.suggestion!.recommendedDn}`);
            }}
          />
        )}

        {result.valid && (
          <DrawingPlate
            plateCode="BV-01"
            title="Sơ đồ nguyên lý Bể chứa & Trạm bơm đẩy mái"
            meta={`Đồng bộ tự động: ${Math.round(result.nTotal)} người · ${result.qShNgd.toFixed(2)} m³/ngđ`}
          >
            <PumpSystemDiagram input={input} result={result} />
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
