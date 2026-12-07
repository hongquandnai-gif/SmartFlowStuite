import React from 'react';
import { AlertCircle, Link2, RefreshCw } from 'lucide-react';
import { STANDARD_UPVC_PIPES } from '../../data/standards';
import { SyncSettings, Tab3Input, Tab3Result, WastewaterMethod } from '../../types/mep';
import { SewagePipeDiagram } from '../diagrams/HydraulicDiagrams';
import {
  AdvisorBanner,
  AuditChecklist,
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
      {/* LEFT COLUMN — PARAMETERS & SYNC */}
      <div className="lg:col-span-5 xl:col-span-4 space-y-5">
        {/* Sync Control Panel */}
        <section className="border border-sky-200 dark:border-sky-900/70 rounded-lg bg-sky-50/50 dark:bg-sky-950/20 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-900 dark:text-sky-200">
              <Link2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Đồng bộ dữ liệu liên phân hệ</span>
            </div>
            <button
              type="button"
              onClick={onManualSync}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Đồng bộ ngay
            </button>
          </div>

          <div className="flex flex-col gap-1.5 text-xs text-slate-700 dark:text-slate-300">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Tự động nhận Q_sh từ Tab 1 ({tab1QSh.toFixed(2)} m³/ngđ)</span>
              <input
                type="checkbox"
                checked={sync.autoSyncTab1ToTab3}
                onChange={(e) => onSyncChange({ ...sync, autoSyncTab1ToTab3: e.target.checked })}
                className="accent-sky-600 rounded"
              />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Tự động nhận q_đl từ Tab 4 ({tab4QDl.toFixed(2)} L/s)</span>
              <input
                type="checkbox"
                checked={sync.autoSyncTab4ToTab3}
                onChange={(e) => onSyncChange({ ...sync, autoSyncTab4ToTab3: e.target.checked })}
                className="accent-sky-600 rounded"
              />
            </label>
          </div>
        </section>

        <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            1. Lưu lượng nước thải tính toán (TCVN 4474)
          </h2>

          <div className="flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-slate-800 mb-3">
            <button
              type="button"
              onClick={() => handleMethodChange('tab1_qsh')}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                input.method === 'tab1_qsh'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Theo Q_sh ngày (Tab 1)
            </button>
            <button
              type="button"
              onClick={() => handleMethodChange('tab4_dl')}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                input.method === 'tab4_dl'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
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

        <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            2. Quy cách &amp; Thủy lực ống thoát uPVC
          </h2>

          {/* Quick uPVC DN Selector */}
          <div className="mb-3">
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
              Chọn nhanh cỡ ống uPVC tiêu chuẩn (tự điền d_trong):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STANDARD_UPVC_PIPES.map((pipe) => (
                <button
                  key={pipe.dn}
                  type="button"
                  onClick={() => handleSelectUpvc(pipe.dn, pipe.dIn)}
                  className={`px-2 py-1 text-[11px] font-mono rounded border transition-colors cursor-pointer ${
                    Math.round(input.dOut) === pipe.dn
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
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

      {/* RIGHT COLUMN — KPI, DIAGRAM, ADVISOR, AUDIT, REPORT */}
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
              label: 'Q thải tính toán (q_th)',
              value: result.valid ? result.qThTt.toFixed(2) : '—',
              unit: `L/s (q_c = ${result.qc.toFixed(2)} + q_dc ${input.qDc})`,
              tone: 'primary',
            },
            {
              label: 'Khả năng thoát (Q_ống)',
              value: result.valid ? result.qCap.toFixed(2) : '—',
              unit: `L/s (Tải ${result.loadRatio.toFixed(1)}%)`,
              tone: result.isQOk ? 'pass' : 'fail',
            },
            {
              label: 'Vận tốc dòng (V)',
              value: result.valid ? result.vThuc.toFixed(2) : '—',
              unit: 'm/s (Chuẩn 0.70–4.00)',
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
          <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Mặt cắt thủy lực ống nhựa uPVC &amp; Tự làm sạch
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                i = {input.iPercent}% · θ = {result.thetaDeg.toFixed(1)}° · R = {result.R.toFixed(4)} m
              </span>
            </div>
            <SewagePipeDiagram input={input} result={result} idSuffix="active-tab3" />
          </section>
        )}

        {result.valid && <AuditChecklist conditions={result.conditions} title="Kiểm toán 3 điều kiện kỹ thuật (TCVN 4474:1987)" />}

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
