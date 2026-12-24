import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  FileDown,
  FileJson,
  FileSpreadsheet,
  Loader2,
  Menu,
  Moon,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { ComprehensiveReportSheet } from './components/report/ComprehensiveReportSheet';
import { TcvnReferenceDrawer } from './components/shared/CommonUI';
import { Tab1WaterSupply } from './components/tabs/Tab1WaterSupply';
import { Tab2StormDrainage } from './components/tabs/Tab2StormDrainage';
import { Tab3Wastewater } from './components/tabs/Tab3Wastewater';
import { Tab4FixturesSeptic } from './components/tabs/Tab4FixturesSeptic';
import { Tab5SummaryPrint } from './components/tabs/Tab5SummaryPrint';
import { createDefaultProjectState } from './data/standards';
import { calculateAllModules } from './engine/calculations';
import { ActiveTabId, ProjectState } from './types/mep';
import {
  downloadTextReport,
  exportAllTabsCsv,
  exportProjectJson,
  exportSingleTabCsv,
  loadProjectFromStorage,
  parseProjectJson,
  saveProjectToStorage,
} from './utils/export';
import { exportComprehensivePdf } from './utils/pdfExport';

const THEME_STORAGE_KEY = 'mep_water_master_theme';

interface NavItem {
  id: ActiveTabId;
  index: string;
  shortTitle: string;
  fullTitle: string;
  standard: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'cap-nuoc',
    index: '01',
    shortTitle: 'Cấp nước & Bơm mái',
    fullTitle: 'Cấp nước & Trạm bơm đẩy mái',
    standard: 'TCVN 4513:1988',
  },
  {
    id: 'thoat-mua',
    index: '02',
    shortTitle: 'Thoát nước mưa',
    fullTitle: 'Cường độ mưa & Kiểm toán cống/mương',
    standard: 'TCVN 7957:2023',
  },
  {
    id: 'thoat-thai',
    index: '03',
    shortTitle: 'Thoát nước thải',
    fullTitle: 'Kiểm toán ống thoát nước thải uPVC',
    standard: 'TCVN 4474:1987',
  },
  {
    id: 'be-tu-hoai',
    index: '04',
    shortTitle: 'Đương lượng & Bể TH',
    fullTitle: 'Đương lượng thiết bị & Bể tự hoại 3 ngăn',
    standard: 'TCVN 4513:1988',
  },
  {
    id: 'tong-hop',
    index: '05',
    shortTitle: 'Tổng hợp & Xuất hồ sơ',
    fullTitle: 'Hồ sơ thuyết minh, PDF trực quan & CSV',
    standard: '4 Hạng mục',
  },
];

/** Precision hydraulic pipe cross-section monogram (brand mark) */
const BrandMark: React.FC = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className="shrink-0 text-[var(--accent)]"
  >
    <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.6" />
    <path
      d="M 3.4 11.4 H 16.6 A 6.8 6.8 0 0 1 3.4 11.4 Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <line x1="3.4" y1="11.4" x2="16.6" y2="11.4" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="10" cy="10" r="1.25" fill="currentColor" />
  </svg>
);

export default function App() {
  const [project, setProject] = useState<ProjectState>(() => loadProjectFromStorage());
  const [activeTab, setActiveTab] = useState<ActiveTabId>('cap-nuoc');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [refDrawerOpen, setRefDrawerOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'info' | 'error' } | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  const toastTimerRef = useRef<number | null>(null);
  const sidebarFileInputRef = useRef<HTMLInputElement>(null);
  const pdfStagingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    saveProjectToStorage(project);
  }, [project]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRefDrawerOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const results = useMemo(() => calculateAllModules(project), [project]);

  const showToast = (message: string, tone: 'info' | 'error' = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Đã sao chép toàn bộ thuyết minh kỹ thuật vào Clipboard.');
    } catch {
      showToast('Không thể truy cập Clipboard trên trình duyệt này.', 'error');
    }
  };

  const handleExportSingleCsv = (tabIdx: 1 | 2 | 3 | 4) => {
    exportSingleTabCsv(tabIdx, project, results);
    showToast(`Đã xuất file CSV chuẩn Excel cho Hạng mục ${tabIdx}.`);
  };

  const handleExportAllCsv = () => {
    exportAllTabsCsv(project, results);
    showToast('Đã xuất bảng tính CSV tổng hợp toàn dự án (4 hạng mục).');
  };

  const handleExportPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);

    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(resolve, 120)))
    );

    try {
      const stagingNode = pdfStagingRef.current;
      if (!stagingNode) {
        throw new Error('Không khởi tạo được vùng kết xuất PDF.');
      }
      const filename = await exportComprehensivePdf(stagingNode, project);
      showToast(`Đã tải xuống báo cáo PDF tổng hợp (${filename}).`);
    } catch (err) {
      showToast(
        err instanceof Error ? `Lỗi xuất PDF: ${err.message}` : 'Không thể tạo file PDF lúc này.',
        'error'
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportJson = () => {
    exportProjectJson(project);
    showToast('Đã lưu toàn bộ thông số dự án ra file .JSON.');
  };

  const handleImportJson = (raw: string) => {
    try {
      const next = parseProjectJson(raw);
      setProject(next);
      showToast(`Đã nạp thành công dự án "${next.metadata.projectName}".`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'File JSON không hợp lệ.', 'error');
    }
  };

  const handleSidebarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDefault = () => {
    setProject(createDefaultProjectState());
    showToast('Đã khôi phục bộ thông số mẫu tiêu chuẩn ban đầu.');
  };

  const handleManualSyncTab3 = () => {
    setProject((prev) => ({
      ...prev,
      sync: { ...prev.sync, autoSyncTab1ToTab3: true, autoSyncTab4ToTab3: true },
      tab3: {
        ...prev.tab3,
        qShCustom: Number(results.tab1.qShNgd.toFixed(3)),
        qDlCustom: Number(results.tab4.qLs.toFixed(3)),
      },
    }));
    showToast(
      `Đã đồng bộ Q_sh = ${results.tab1.qShNgd.toFixed(2)} m³/ngđ và q_đl = ${results.tab4.qLs.toFixed(2)} L/s.`
    );
  };

  const handleManualSyncTab4 = () => {
    setProject((prev) => ({
      ...prev,
      sync: { ...prev.sync, autoSyncTab1ToTab4: true },
      tab4: {
        ...prev.tab4,
        nPeopleCustom: Math.round(results.tab1.nTotal),
        qTcCustom: Number(results.tab1.qTcAvg.toFixed(1)),
      },
    }));
    showToast(
      `Đã đồng bộ N = ${Math.round(results.tab1.nTotal)} người và q_tc = ${results.tab1.qTcAvg.toFixed(1)} L/ng.ngđ.`
    );
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const getTabAuditState = (id: ActiveTabId): 'ok' | 'fail' | null => {
    if (id === 'thoat-mua') return results.tab2.statusAll ? 'ok' : 'fail';
    if (id === 'thoat-thai') return results.tab3.statusAll ? 'ok' : 'fail';
    return null;
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[var(--bg-surface)]">
      {/* Brand Wordmark */}
      <div className="h-14 px-5 border-b border-[var(--border-hairline)] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark />
          <span className="font-[var(--font-display)] font-bold text-[15px] tracking-tight text-[var(--ink-primary)] whitespace-nowrap">
            MEP Water Master
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-2 -mr-1 rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          aria-label="Đóng thanh điều hướng"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Architectural Dossier Index */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto" aria-label="Phân hệ tính toán">
        <div className="px-2.5 pb-2.5 text-[11px] font-medium text-[var(--ink-muted)]">
          Danh mục tính toán TCVN
        </div>
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const auditState = getTabAuditState(item.id);

          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`group relative w-full flex items-start justify-between gap-2 px-3 py-2.5 rounded-md text-left transition-colors duration-150 ease-instrument cursor-pointer ${
                isActive
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span className="flex items-baseline gap-2.5 min-w-0">
                <span
                  className={`font-mono text-[11px] tabular-nums shrink-0 ${
                    isActive ? 'font-semibold text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {item.index}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-[13px] leading-snug truncate ${
                      isActive ? 'font-semibold text-[var(--ink-primary)]' : 'font-medium'
                    }`}
                  >
                    {item.shortTitle}
                  </span>
                  <span className="block text-[11px] font-mono text-[var(--ink-muted)] mt-0.5 truncate">
                    {item.standard}
                  </span>
                </span>
              </span>

              {auditState && (
                <span
                  className={`mt-0.5 text-[10.5px] font-mono font-semibold shrink-0 ${
                    auditState === 'ok' ? 'text-[var(--tone-pass)]' : 'text-[var(--tone-fail)]'
                  }`}
                >
                  {auditState === 'ok' ? 'ĐẠT' : 'LỖI'}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Engineering Utilities */}
      <div className="p-3.5 border-t border-[var(--border-hairline)] space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            setRefDrawerOpen(true);
            setMobileNavOpen(false);
          }}
          className="w-full flex items-center justify-between px-3 py-2 text-[12.5px] font-medium rounded-md text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors duration-150 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span>Bảng tra nhanh TCVN</span>
          </span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5 shrink-0" />
            <span>Lưu JSON</span>
          </button>
          <button
            type="button"
            onClick={() => sidebarFileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span>Mở JSON</span>
          </button>
          <input
            ref={sidebarFileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleSidebarFileChange}
            className="hidden"
          />
        </div>

        <button
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors duration-150 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {darkMode ? (
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
            )}
            <span>{darkMode ? 'Giao diện Sáng' : 'Giao diện Tối'}</span>
          </span>
          <span className="font-mono text-[10.5px] text-[var(--ink-muted)]">
            {darkMode ? 'Tối' : 'Sáng'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* DESKTOP SIDEBAR RAIL */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-[var(--border-hairline)] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* MOBILE DRAWER SIDEBAR */}
      {mobileNavOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/55 transition-opacity"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-68 max-w-[84vw] h-full border-r border-[var(--border-hairline)]">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* MAIN WORKSPACE COLUMN */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP HEADER BAR — CONTEXTUAL BREADCRUMB + PRIMARY ACTIONS */}
        <header className="no-print h-14 px-4 sm:px-6 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-1.5 rounded-md text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-[13.5px] min-w-0">
              <span className="hidden sm:inline text-[var(--ink-muted)] truncate max-w-[230px]">
                {project.metadata.projectName}
              </span>
              <span className="hidden sm:inline text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-[var(--ink-primary)] truncate">
                {activeNav.fullTitle}
              </h1>
              <span className="hidden md:inline text-xs font-mono text-[var(--ink-muted)] whitespace-nowrap shrink-0">
                · {activeNav.standard}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportAllCsv}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
              <span>Xuất CSV</span>
            </button>
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <FileDown className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{isExportingPdf ? 'Đang xuất PDF...' : 'Xuất PDF Tổng hợp'}</span>
            </button>
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'cap-nuoc' && (
            <Tab1WaterSupply
              input={project.tab1}
              result={results.tab1}
              onChange={(tab1) => setProject((prev) => ({ ...prev, tab1 }))}
              onCopy={handleCopyText}
              onDownloadTxt={() => downloadTextReport('Tab1_CapNuoc', project, results.tab1.reportText)}
              onDownloadCsv={() => handleExportSingleCsv(1)}
              onNotify={(msg) => showToast(msg)}
            />
          )}

          {activeTab === 'thoat-mua' && (
            <Tab2StormDrainage
              input={project.tab2}
              result={results.tab2}
              onChange={(tab2) => setProject((prev) => ({ ...prev, tab2 }))}
              onCopy={handleCopyText}
              onDownloadTxt={() => downloadTextReport('Tab2_ThoatMua', project, results.tab2.reportText)}
              onDownloadCsv={() => handleExportSingleCsv(2)}
              onNotify={(msg) => showToast(msg)}
            />
          )}

          {activeTab === 'thoat-thai' && (
            <Tab3Wastewater
              input={project.tab3}
              result={results.tab3}
              sync={project.sync}
              tab1QSh={results.tab1.qShNgd}
              tab4QDl={results.tab4.qLs}
              onChange={(tab3) => setProject((prev) => ({ ...prev, tab3 }))}
              onSyncChange={(sync) => setProject((prev) => ({ ...prev, sync }))}
              onManualSync={handleManualSyncTab3}
              onCopy={handleCopyText}
              onDownloadTxt={() => downloadTextReport('Tab3_ThoatThai', project, results.tab3.reportText)}
              onDownloadCsv={() => handleExportSingleCsv(3)}
              onNotify={(msg) => showToast(msg)}
            />
          )}

          {activeTab === 'be-tu-hoai' && (
            <Tab4FixturesSeptic
              input={project.tab4}
              result={results.tab4}
              sync={project.sync}
              tab1NTotal={results.tab1.nTotal}
              tab1QTcAvg={results.tab1.qTcAvg}
              onChange={(tab4) => setProject((prev) => ({ ...prev, tab4 }))}
              onSyncChange={(sync) => setProject((prev) => ({ ...prev, sync }))}
              onManualSync={handleManualSyncTab4}
              onCopy={handleCopyText}
              onDownloadTxt={() => downloadTextReport('Tab4_DuongLuong_BeTuHoai', project, results.tab4.reportText)}
              onDownloadCsv={() => handleExportSingleCsv(4)}
            />
          )}

          {activeTab === 'tong-hop' && (
            <Tab5SummaryPrint
              project={project}
              results={results}
              isExportingPdf={isExportingPdf}
              onMetadataChange={(metadata) => setProject((prev) => ({ ...prev, metadata }))}
              onExportPdf={handleExportPdf}
              onExportAllCsv={handleExportAllCsv}
              onExportSingleCsv={handleExportSingleCsv}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onResetDefault={handleResetDefault}
            />
          )}
        </main>
      </div>

      {/* OFF-SCREEN LIGHT-MODE A4 STAGING SHEET FOR DIRECT PDF EXPORT */}
      {isExportingPdf && (
        <div
          aria-hidden="true"
          className="no-print fixed top-0 left-[-10000px] w-[900px] bg-white text-slate-900 p-4 pointer-events-none"
        >
          <div ref={pdfStagingRef}>
            <ComprehensiveReportSheet
              project={project}
              results={results}
              idPrefix="pdf-export"
              forceLight
            />
          </div>
        </div>
      )}

      {/* TCVN QUICK REFERENCE DRAWER */}
      <TcvnReferenceDrawer open={refDrawerOpen} onClose={() => setRefDrawerOpen(false)} />

      {/* TOAST FEEDBACK */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-5 right-5 z-50 max-w-sm px-4 py-2.5 rounded-md border text-xs font-medium flex items-center gap-2 shadow-sm transition-opacity duration-150 ${
            toast.tone === 'error'
              ? 'bg-[var(--tone-fail)] text-white border-transparent'
              : 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--border-strong)]'
          }`}
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
