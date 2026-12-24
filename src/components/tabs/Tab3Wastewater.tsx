import React from 'react';
import { AlertCircle, Link2, RefreshCw } from 'lucide-react';
import { STANDARD_UPVC_PIPES } from '../../data/standards';
import { SyncSettings, Tab3Input, Tab3Result, WastewaterMethod } from '../../types/mep';
import { SewagePipeDiagram } from '../diagrams/HydraulicDiagrams';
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

interface Tab3Props {
  input: Tab3Input;
  result: Tab3Result;
  sync: SyncSettings;
  tab1QSh: number;
  tab4QDl: number;
  onChange: (next: Tab3Input) => void;
  onSyncChange: (nextSync: SyncSettings) => void;
  onManualSync: () => void;
  onCopy: (text: string) => void;
  onDownloadTxt: () => void;
  onDownloadCsv: () => void;
  onNotify: (msg: string) => void;
}

export const Tab3Wastewater: React.FC<Tab3Props> = ({
  input,
  result,
  sync,
  tab1QSh,
  tab4QDl,
  onChange,
  onSyncChange,
  onManualSync,
  onCopy,
  onDownloadTxt,
  onDownloadCsv,
  onNotify,
}) => {
  const update = <K extends keyof Tab3Input>(key: K, value: Tab3Input[K]) => {
    onChange({ ...input, [key]: value });
  };

  const handleSelectUpvc = (dn: number, dIn: number) => {
    onChange({ ...input, dOut: dn, dIn });
  };

  const handleMethodChange = (method: WastewaterMethod) => {
    update('method', method);
  };

  const tableRows: ReportTableRow[] = result.valid
    ? [
        {
          group: 'Đầu vào',
          label: 'Phương pháp xác định lưu lượng q_c',
          value: input.method === 'tab1_qsh' ? 'Theo Q_sh ngày' : 'Theo Đương lượng',
          unit: '(-)',
          note: result.qcExplain,
        },
        {
          group: 'Lưu lượng',
          label: 'Lưu lượng tính toán q_c + Dụng cụ xả lớn nhất q_dc',
          value: `${result.qc.toFixed(3)} + ${input.qDc.toFixed(2)}`,
          unit: 'L/s',
          note: 'q_dc tiêu chuẩn xí bệt = 1.60 L/s',
        },
        {
          group: 'Lưu lượng',
          label: 'Lưu lượng nước thải tính toán (q_th)',
          value: result.qThTt.toFixed(3),
          unit: 'L/s',
          note: 'q_th = q_c + q_dc (TCVN 4474:1987)',
          highlight: true,
        },
        {
          group: 'Thủy lực ống',
          label: `Ống nhựa uPVC DN${Math.round(input.dOut)} (d_trong = ${Math.round(input.dIn)} mm)`,
          value: `i = ${input.iPercent}%`,
          unit: `h/d = ${input.hD.toFixed(2)}`,
          note: `Độ nhám n = ${input.nRough} · Góc ướt θ = ${result.thetaDeg.toFixed(1)}°`,
        },
        {
          group: 'Thủy lực ống',
          label: 'Diện tích mặt cắt ướt (ω) / Bán kính thủy lực (R)',
          value: result.omega.toFixed(4),
          unit: 'm²',
          note: `R = ${result.R.toFixed(4)} m · P_ướt = ${result.pWet.toFixed(4)} m`,
        },
        {
          group: 'Thủy lực ống',
          label: 'Vận tốc tự làm sạch (V)',
          value: result.vThuc.toFixed(2),
          unit: 'm/s',
          note: 'Yêu cầu 0.70 ≤ V ≤ 4.00 m/s',
        },
        {
          group: 'Kiểm toán',
          label: 'Khả năng thoát của ống (Q_ống)',
          value: result.qCap.toFixed(2),
          unit: 'L/s',
          note: `Mức mang tải: ${result.loadRatio.toFixed(1)}% (${result.statusAll ? 'ĐẠT TCVN 4474' : 'CHƯA ĐẠT'})`,
          highlight: true,
        },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT PARAMETER INSPECTOR — SINGLE COHESIVE LEDGER */}
      <div className="lg:col-span-5 xl:col-span-4 border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
        {/* Sync Strip */}
        <section className="p-4 bg-[var(--accent-soft)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
              <Link2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Đồng bộ dữ liệu liên phân hệ</span>
            </div>
            <button
              type="button"
              onClick={onManualSync}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border border-[var(--accent-border)] bg-[var(--bg-surface)] text-[var(--accent)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Đồng bộ ngay</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5 text-xs text-[var(--ink-secondary)]">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Nhận Q_sh từ Tab 1 ({tab1QSh.toFixed(2)} m³/ngđ)</span>
              <input
                type="checkbox"
                checked={sync.autoSyncTab1ToTab3}
                onChange={(e) => onSyncChange({ ...sync, autoSyncTab1ToTab3: e.target.checked })}
                className="accent-[var(--accent)] rounded"
              />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Nhận q_đl từ Tab 4 ({tab4QDl.toFixed(2)} L/s)</span>
              <input
                type="checkbox"
                checked={sync.autoSyncTab4ToTab3}
                onChange={(e) => onSyncChange({ ...sync, autoSyncTab4ToTab3: e.target.checked })}
                className="accent-[var(--accent)] rounded"
              />
            </label>
          </div>
        </section>

        <section className="p-4 sm:p-5">
          <ChapterHeader index="01." title="Lưu lượng nước thải (TCVN 4474)" />

          <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-[var(--bg-recessed)] border border-[var(--border-hairline)] mb-3">
            <button
              type="button"
              onClick={() => handleMethodChange('tab1_qsh')}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                input.method === 'tab1_qsh'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Theo Q_sh ngày (Tab 1)
            </button>
            <button
              type="button"
              onClick={() => handleMethodChange('tab4_dl')}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                input.method === 'tab4_dl'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Theo Đương lượng (Tab 4)
            </button>
          </div>

          <NumberInputRow
            label="Lưu lượng SH ngày (Q_sh)"
            value={Number(result.effectiveQSh.toFixed(3))}
            unit="m³/ngày"
            disabled={sync.autoSyncTab1ToTab3}
            hint={sync.autoSyncTab1ToTab3 ? 'Đang đồng bộ tự động từ Tab 1' : 'Nhập tay tùy chỉnh'}
            onChange={(v) => update('qShCustom', v)}
          />
          <NumberInputRow
            label="Hệ số không điều hòa (K_h)"
            value={input.kH}
            unit="(-)"
            min={1}
            step="0.1"
            onChange={(v) => update('kH', v)}
          />
          <NumberInputRow
            label="Lưu lượng đỉnh ĐL (q_c_đl)"
            value={Number(result.effectiveQDl.toFixed(3))}
            unit="L/s"
            disabled={sync.autoSyncTab4ToTab3}
            hint={sync.autoSyncTab4ToTab3 ? 'Đang đồng bộ tự động từ Tab 4' : 'Nhập tay tùy chỉnh'}
            onChange={(v) => update('qDlCustom', v)}
          />
          <NumberInputRow
            label="Dụng cụ xả lớn nhất (q_dc)"
            value={input.qDc}
            unit="L/s"
            min={0}
            step="0.1"
            onChange={(v) => update('qDc', v)}
          />
        </section>

        <section className="p-4 sm:p-5">
          <ChapterHeader index="02." title="Quy cách & Thủy lực ống uPVC" />

          <div className="mb-3">
            <span className="block text-[11px] text-[var(--ink-muted)] mb-1.5">
              Chọn nhanh cỡ ống uPVC tiêu chuẩn (tự điền d_trong):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STANDARD_UPVC_PIPES.map((pipe) => (
                <button
                  key={pipe.dn}
                  type="button"
                  onClick={() => handleSelectUpvc(pipe.dn, pipe.dIn)}
                  className={`px-2 py-1 text-[11px] font-mono font-medium rounded border transition-colors duration-150 cursor-pointer ${
                    Math.round(input.dOut) === pipe.dn
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--bg-stage)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  DN{pipe.dn}
                </button>
              ))}
            </div>
          </div>

          <NumberInputRow label="Đường kính danh nghĩa (DN)" value={input.dOut} unit="mm" min={40} onChange={(v) => update('dOut', v)} />
          <NumberInputRow label="Đường kính trong thực tế (d)" value={input.dIn} unit="mm" min={30} onChange={(v) => update('dIn', v)} />
          <NumberInputRow label="Độ dốc đặt ống (i)" value={input.iPercent} unit="%" min={0.1} step="0.1" onChange={(v) => update('iPercent', v)} />
          <NumberInputRow label="Độ đầy kiểm tra (h/d)" value={input.hD} unit="(-)" min={0.05} max={1} step="0.05" onChange={(v) => update('hD', v)} />
          <NumberInputRow label="Độ nhám ống nhựa (n)" value={input.nRough} unit="(-)" min={0.005} step="0.001" onChange={(v) => update('nRough', v)} />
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
              label: 'Q thải tính toán (q_th)',
              value: result.valid ? result.qThTt.toFixed(2) : '—',
              valueUnit: result.valid ? 'L/s' : undefined,
              unit: `q_c ${result.qc.toFixed(2)} + q_dc ${input.qDc}`,
              tone: 'primary',
            },
            {
              label: 'Khả năng thoát (Q_ống)',
              value: result.valid ? result.qCap.toFixed(2) : '—',
              valueUnit: result.valid ? 'L/s' : undefined,
              unit: `Mức tải ${result.loadRatio.toFixed(1)}%`,
              tone: result.isQOk ? 'pass' : 'fail',
            },
            {
              label: 'Vận tốc dòng (V)',
              value: result.valid ? result.vThuc.toFixed(2) : '—',
              valueUnit: result.valid ? 'm/s' : undefined,
              unit: 'Chuẩn 0.70 – 4.00 m/s',
              tone: result.isVCleanOk ? 'default' : 'warn',
            },
            {
              label: 'Kiểm định kỹ thuật',
              value: result.valid ? (result.statusAll ? 'ĐẠT CHUẨN' : 'CHƯA ĐẠT') : 'LỖI',
              unit: 'TCVN 4474:1987',
              tone: result.statusAll ? 'pass' : 'fail',
            },
          ]}
        />

        {result.valid && !result.statusAll && result.suggestion && (
          <AdvisorBanner
            title="Gợi ý tự động chọn ống uPVC & độ dốc đạt chuẩn TCVN 4474:1987"
            description={result.suggestion.summary}
            actionLabel={`Áp dụng DN${result.suggestion.dOut} (i=${result.suggestion.iPercent}%)`}
            onApply={() => {
              onChange({
                ...input,
                dOut: result.suggestion!.dOut,
                dIn: result.suggestion!.dIn,
                iPercent: result.suggestion!.iPercent,
                hD: result.suggestion!.hD,
              });
              onNotify(`Đã áp dụng ống uPVC DN${result.suggestion!.dOut}, độ dốc i = ${result.suggestion!.iPercent}%`);
            }}
          />
        )}

        {result.valid && (
          <DrawingPlate
            plateCode="BV-03"
            title="Mặt cắt thủy lực ống nhựa uPVC & Tự làm sạch"
            meta={`i = ${input.iPercent}% · θ = ${result.thetaDeg.toFixed(1)}° · R = ${result.R.toFixed(4)} m`}
          >
            <SewagePipeDiagram input={input} result={result} idSuffix="active-tab3" />
          </DrawingPlate>
        )}

        {result.valid && (
          <AuditChecklist
            conditions={result.conditions}
            title="Kiểm toán 3 điều kiện kỹ thuật (TCVN 4474:1987)"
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
