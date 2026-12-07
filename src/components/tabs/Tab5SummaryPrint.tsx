import React, { useRef } from 'react';
import {
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Upload,
  XCircle,
} from 'lucide-react';
import { AllCalculationResults, ProjectMetadata, ProjectState } from '../../types/mep';
import {
  PumpSystemDiagram,
  SepticTankDiagram,
  SewagePipeDiagram,
  StormSectionDiagram,
} from '../diagrams/HydraulicDiagrams';

interface Tab5Props {
  project: ProjectState;
  results: AllCalculationResults;
  onMetadataChange: (next: ProjectMetadata) => void;
  onExportAllCsv: () => void;
  onExportSingleCsv: (tabIdx: 1 | 2 | 3 | 4) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onResetDefault: () => void;
}

export const Tab5SummaryPrint: React.FC<Tab5Props> = ({
  project,
  results,
  onMetadataChange,
  onExportAllCsv,
  onExportSingleCsv,
  onExportJson,
  onImportJson,
  onResetDefault,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateMeta = <K extends keyof ProjectMetadata>(key: K, value: ProjectMetadata[K]) => {
    onMetadataChange({ ...project.metadata, [key]: value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* CONTROLS & METADATA PANEL (HIDDEN ON PRINT) */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editable Project Metadata */}
        <section className="lg:col-span-7 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Thông tin hồ sơ dự án (Hiển thị trên CSV &amp; Bản in PDF)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Tên công trình / Dự án</label>
              <input
                type="text"
                value={project.metadata.projectName}
                onChange={(e) => updateMeta('projectName', e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Địa điểm xây dựng</label>
              <input
                type="text"
                value={project.metadata.location}
                onChange={(e) => updateMeta('location', e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Mã hồ sơ</label>
              <input
                type="text"
                value={project.metadata.projectCode}
                onChange={(e) => updateMeta('projectCode', e.target.value)}
                className="w-full px-3 py-1.5 text-sm font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Người lập tính toán</label>
              <input
                type="text"
                value={project.metadata.designer}
                onChange={(e) => updateMeta('designer', e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Ngày lập hồ sơ</label>
              <input
                type="date"
                value={project.metadata.date}
                onChange={(e) => updateMeta('date', e.target.value)}
                className="w-full px-3 py-1.5 text-sm font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
          </div>
        </section>

        {/* Export & Persistence Center */}
        <section className="lg:col-span-5 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Xuất bảng tính CSV, In PDF &amp; Lưu trữ JSON
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportAllCsv}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-md bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Xuất CSV Tổng hợp (4 mục)
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                In / Lưu Báo cáo PDF
              </button>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="block text-[11.5px] text-slate-500 dark:text-slate-400 mb-2">
                Hoặc xuất CSV riêng lẻ từng hạng mục (chuẩn UTF-8 BOM Excel):
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onExportSingleCsv(1)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV Cấp nước
                </button>
                <button
                  type="button"
                  onClick={() => onExportSingleCsv(2)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV Thoát mưa
                </button>
                <button
                  type="button"
                  onClick={() => onExportSingleCsv(3)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV Thoát thải
                </button>
                <button
                  type="button"
                  onClick={() => onExportSingleCsv(4)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV Bể tự hoại
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              Lưu file .JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Mở file .JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={onResetDefault}
              className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục mẫu
            </button>
          </div>
        </section>
      </div>

      {/* PRINT-READY A4 TECHNICAL REPORT SHEET */}
      <article className="print-surface border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
        {/* Formal Engineering Report Title Block */}
        <header className="pb-4 border-b-2 border-slate-900 dark:border-slate-300 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 tracking-wide">
              HỒ SƠ THUYẾT MINH TÍNH TOÁN HỆ THỐNG CẤP THOÁT NƯỚC (MEP)
            </div>
            <h1 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {project.metadata.projectName || 'Dự án Cấp Thoát Nước Công Trình'}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
              <span>Địa điểm: {project.metadata.location}</span>
              <span aria-hidden="true">·</span>
              <span>Tiêu chuẩn: TCVN 4513:1988 / TCVN 7957:2023 / TCVN 4474:1987</span>
            </div>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 sm:text-right space-y-0.5 shrink-0">
            <div>Mã hồ sơ: {project.metadata.projectCode}</div>
            <div>Người lập: {project.metadata.designer}</div>
            <div>Ngày lập: {project.metadata.date}</div>
          </div>
        </header>

        {/* Executive Overview Table */}
        <section className="print-break-inside-avoid">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2.5">
            Bảng tổng hợp kết quả thiết kế 4 hạng mục chính
          </h2>
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  <th className="py-2 px-3">Hạng mục</th>
                  <th className="py-2 px-3">Thông số thiết kế chính</th>
                  <th className="py-2 px-3">Quy cách chọn đề xuất</th>
                  <th className="py-2 px-3 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                <tr>
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-900 dark:text-slate-100">
                    1. Cấp nước (TCVN 4513)
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    Q_tổng = {results.tab1.totalUseDay.toFixed(2)} m³/ngđ (Q_sh = {results.tab1.qShNgd.toFixed(2)})
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    Bể ngầm ≥ {results.tab1.wBeNgamChon}m³ · Mái ≥ {results.tab1.vBeMaiChon}m³ · Bơm {results.tab1.qBomChon}m³/h - {results.tab1.hBomChon}m (DN{project.tab1.dOng})
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                    {results.tab1.velocityStatus === 'optimal' ? 'ĐẠT' : 'LƯU Ý V'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-900 dark:text-slate-100">
                    2. Thoát mưa (TCVN 7957)
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    Q_mưa = {results.tab2.qRain.toFixed(1)} L/s · Q_thoát = {results.tab2.qCap.toFixed(1)} L/s
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    {project.tab2.sectionType === 'circular'
                      ? `Cống tròn BTCT D${project.tab2.p1} (h/D=${project.tab2.p2})`
                      : `Mương B=${project.tab2.p1}mm, h=${project.tab2.p2}mm`}{' '}
                    · i={project.tab2.iPercent}% · V={results.tab2.vThuc.toFixed(2)} m/s
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-semibold ${
                      results.tab2.statusAll
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {results.tab2.statusAll ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {results.tab2.statusAll ? 'ĐẠT' : 'CHƯA ĐẠT'}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-900 dark:text-slate-100">
                    3. Thoát thải (TCVN 4474)
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    q_th = {results.tab3.qThTt.toFixed(2)} L/s · Q_ống = {results.tab3.qCap.toFixed(2)} L/s
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    Ống uPVC DN{project.tab3.dOut} (d={project.tab3.dIn}) · i={project.tab3.iPercent}% · V={results.tab3.vThuc.toFixed(2)} m/s
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-semibold ${
                      results.tab3.statusAll
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {results.tab3.statusAll ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {results.tab3.statusAll ? 'ĐẠT' : 'CHƯA ĐẠT'}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-900 dark:text-slate-100">
                    4. Đương lượng &amp; Bể tự hoại
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    N = {results.tab4.totalN.toFixed(2)} · q_c = {results.tab4.qLs.toFixed(2)} L/s · Q_thải = {results.tab4.qKhoi.toFixed(2)} m³/ngđ
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    Ống chính {results.tab4.pipeSuggested} · Bể tự hoại 3 ngăn ≥ {results.tab4.wChon} m³ ({results.tab4.wChamber1.toFixed(1)}/{results.tab4.wChamber2.toFixed(1)}/{results.tab4.wChamber3.toFixed(1)})
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                    HOÀN TẤT
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Visual Engineering Schematics Grid */}
        <section className="space-y-5">
          <div className="print-break-inside-avoid border border-slate-200 dark:border-slate-800 rounded-md p-4">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3">
              Hạng mục 1 — Sơ đồ Cấp nước, Bể chứa &amp; Trạm bơm ({results.tab1.preset.shortName})
            </h3>
            <PumpSystemDiagram input={project.tab1} result={results.tab1} compact />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="print-break-inside-avoid border border-slate-200 dark:border-slate-800 rounded-md p-4">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                Hạng mục 2 — Mặt cắt Thoát nước mưa ({project.tab2.city})
              </h3>
              <StormSectionDiagram input={project.tab2} result={results.tab2} idSuffix="print-tab2" />
            </div>

            <div className="print-break-inside-avoid border border-slate-200 dark:border-slate-800 rounded-md p-4">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                Hạng mục 3 — Mặt cắt Ống thoát nước thải uPVC DN{project.tab3.dOut}
              </h3>
              <SewagePipeDiagram input={project.tab3} result={results.tab3} idSuffix="print-tab3" />
            </div>
          </div>

          <div className="print-break-inside-avoid border border-slate-200 dark:border-slate-800 rounded-md p-4">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
              Hạng mục 4 — Mặt cắt dọc Bể tự hoại 3 ngăn (V ≥ {results.tab4.wChon} m³)
            </h3>
            <SepticTankDiagram result={results.tab4} />
          </div>
        </section>

        {/* Formal Engineering Signature Block */}
        <footer className="print-break-inside-avoid pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-6 text-center text-xs text-slate-700 dark:text-slate-300">
          <div>
            <div className="font-semibold">NGƯỜI LẬP TÍNH TOÁN</div>
            <div className="text-[11px] text-slate-400 mt-0.5">(Ký và ghi rõ họ tên)</div>
            <div className="mt-14 font-medium">{project.metadata.designer}</div>
          </div>
          <div>
            <div className="font-semibold">CHỦ TRÌ THIẾT KẾ MEP</div>
            <div className="text-[11px] text-slate-400 mt-0.5">(Ký và ghi rõ họ tên)</div>
            <div className="mt-14 font-medium">......................................</div>
          </div>
          <div>
            <div className="font-semibold">KIỂM TRA &amp; PHÊ DUYỆT</div>
            <div className="text-[11px] text-slate-400 mt-0.5">(Ký, đóng dấu xác nhận)</div>
            <div className="mt-14 font-medium">......................................</div>
          </div>
        </footer>
      </article>
    </div>
  );
};
