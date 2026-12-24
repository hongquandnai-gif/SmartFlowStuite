import React, { useId, useRef } from 'react';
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
import { ChapterHeader } from '../shared/CommonUI';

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
  const nameId = useId();
  const locId = useId();
  const codeId = useId();
  const designerId = useId();
  const dateId = useId();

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

  const fieldClass =
    'w-full px-3 py-2 text-[13.5px] rounded-md border border-[var(--border-strong)] bg-[var(--bg-stage)] text-[var(--ink-primary)] focus:bg-[var(--bg-surface)] focus:border-[var(--accent)] transition-colors duration-150';

  return (
    <div className="space-y-6">
      {/* CONTROLS & METADATA PANEL (HIDDEN ON PRINT) */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-12 border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-hairline)]">
        {/* Editable Project Metadata */}
        <section className="lg:col-span-7 p-5">
          <ChapterHeader index="01." title="Thông tin hồ sơ dự án (Đồng bộ lên CSV & PDF)" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor={nameId} className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Tên công trình / Dự án
              </label>
              <input
                id={nameId}
                type="text"
                value={project.metadata.projectName}
                onChange={(e) => updateMeta('projectName', e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={locId} className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Địa điểm xây dựng
              </label>
              <input
                id={locId}
                type="text"
                value={project.metadata.location}
                onChange={(e) => updateMeta('location', e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={codeId} className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Mã hồ sơ
              </label>
              <input
                id={codeId}
                type="text"
                value={project.metadata.projectCode}
                onChange={(e) => updateMeta('projectCode', e.target.value)}
                className={`${fieldClass} font-mono`}
              />
            </div>
            <div>
              <label htmlFor={designerId} className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Người lập tính toán
              </label>
              <input
                id={designerId}
                type="text"
                value={project.metadata.designer}
                onChange={(e) => updateMeta('designer', e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={dateId} className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Ngày lập hồ sơ
              </label>
              <input
                id={dateId}
                type="date"
                value={project.metadata.date}
                onChange={(e) => updateMeta('date', e.target.value)}
                className={`${fieldClass} font-mono`}
              />
            </div>
          </div>
        </section>

        {/* Export & Persistence Center */}
        <section className="lg:col-span-5 p-5 flex flex-col justify-between gap-4">
          <div>
            <ChapterHeader index="02." title="Xuất Báo cáo PDF, CSV & Lưu trữ JSON" />
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={isExportingPdf}
                onClick={onExportPdf}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-white transition-colors duration-150 cursor-pointer"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Đang kết xuất PDF kèm sơ đồ &amp; số liệu...</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4 shrink-0" />
                    <span>Tải PDF Tổng hợp (.pdf) — Đầy đủ sơ đồ &amp; bảng tính</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onExportAllCsv}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-[var(--ink-primary)] hover:opacity-90 text-[var(--bg-surface)] transition-opacity duration-150 whitespace-nowrap cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                  <span>Xuất CSV Tổng hợp</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" />
                  <span>In trực tiếp (A4)</span>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-[var(--border-hairline)]">
              <span className="block text-[11.5px] text-[var(--ink-muted)] mb-2">
                Xuất CSV riêng lẻ từng hạng mục (chuẩn UTF-8 BOM Excel):
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onExportSingleCsv(1)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" /> CSV Cấp nước
                </button>
                <button
                  type="button"
                  onClick={() => onExportSingleCsv(2)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" /> CSV Thoát mưa
                </button>
                <button
                  type="button"
                  onClick={() => onExportSingleCsv(3)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" /> CSV Thoát thải
                </button>
                <button
                  type="button"
                  onClick={() => onExportSingleCsv(4)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" /> CSV Bể tự hoại
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 shrink-0" />
              <span>Lưu .JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>Mở .JSON</span>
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
              className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded text-[var(--tone-fail)] hover:bg-[var(--tone-fail-bg)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Khôi phục mẫu</span>
            </button>
          </div>
        </section>
      </div>

      {/* LIVE VISUAL TECHNICAL REPORT PREVIEW (ALSO PRINT-READY A4) */}
      <ComprehensiveReportSheet project={project} results={results} idPrefix="preview" />
    </div>
  );
};
