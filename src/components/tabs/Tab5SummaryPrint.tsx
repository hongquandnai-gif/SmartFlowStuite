import React, { useRef } from 'react';
import {
  Download,
  FileDown,
  FileJson,
  FileSpreadsheet,
  Loader2,
  Printer,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { AllCalculationResults, ProjectMetadata, ProjectState } from '../../types/mep';
import { ComprehensiveReportSheet } from '../report/ComprehensiveReportSheet';

interface Tab5Props {
  project: ProjectState;
  results: AllCalculationResults;
  isExportingPdf: boolean;
  onMetadataChange: (next: ProjectMetadata) => void;
  onExportPdf: () => void;
  onExportAllCsv: () => void;
  onExportSingleCsv: (tabIdx: 1 | 2 | 3 | 4) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onResetDefault: () => void;
}

export const Tab5SummaryPrint: React.FC<Tab5Props> = ({
  project,
  results,
  isExportingPdf,
  onMetadataChange,
  onExportPdf,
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

  return (
    <div className="space-y-6">
      {/* CONTROLS & METADATA PANEL (HIDDEN ON PRINT) */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editable Project Metadata */}
        <section className="lg:col-span-7 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Thông tin hồ sơ dự án (Đồng bộ lên CSV &amp; Báo cáo PDF)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Tên công trình / Dự án
              </label>
              <input
                type="text"
                value={project.metadata.projectName}
                onChange={(e) => updateMeta('projectName', e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Địa điểm xây dựng
              </label>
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
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Người lập tính toán
              </label>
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
              Xuất Báo cáo PDF trực quan, CSV &amp; Lưu trữ JSON
            </h2>
            <div className="space-y-2">
              <button
                type="button"
                disabled={isExportingPdf}
                onClick={onExportPdf}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white transition-colors cursor-pointer"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang kết xuất PDF kèm sơ đồ &amp; số liệu...
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4" />
                    Tải PDF Tổng hợp (.pdf) — Đầy đủ sơ đồ &amp; bảng tính
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onExportAllCsv}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Xuất CSV Tổng hợp
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  In trực tiếp (A4)
                </button>
              </div>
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

      {/* LIVE VISUAL TECHNICAL REPORT PREVIEW (ALSO PRINT-READY A4) */}
      <ComprehensiveReportSheet project={project} results={results} idPrefix="preview" />
    </div>
  );
};
