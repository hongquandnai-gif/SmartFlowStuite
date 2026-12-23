import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CloudRain,
  Droplets,
  FileDown,
  FileJson,
  FileSpreadsheet,
  FileText,
  Gauge,
  Loader2,
  Menu,
  Moon,
  Sun,
  Upload,
  Waves,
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
import {
  buildProjectSummaryLine,
  clearHistorySnapshots,
  clearUndoSnapshot,
  deleteHistorySnapshot,
  getLastSavedTimestamp,
  loadHistorySnapshots,
  loadUiMemory,
  loadUndoSnapshot,
  loadVariantMemory,
  ProjectSnapshot,
  pushHistorySnapshot,
  RecentMetadataLists,
  rememberMetadataFields,
  saveUiMemory,
  saveUndoSnapshot,
  setLastSavedTimestamp,
} from './utils/memory';
import { exportComprehensivePdf } from './utils/pdfExport';

const THEME_STORAGE_KEY = 'mep_water_master_theme';

interface NavItem {
  id: ActiveTabId;
  shortTitle: string;
  fullTitle: string;
  standard: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'cap-nuoc',
    shortTitle: '1. Cấp nước',
    fullTitle: 'Cấp nước & Trạm bơm đẩy mái',
    standard: 'TCVN 4513:1988',
    icon: Droplets,
  },
  {
    id: 'thoat-mua',
    shortTitle: '2. Thoát nước mưa',
    fullTitle: 'Cường độ mưa & Kiểm toán cống/mương',
    standard: 'TCVN 7957:2023',
    icon: CloudRain,
  },
  {
    id: 'thoat-thai',
    shortTitle: '3. Thoát nước thải',
    fullTitle: 'Kiểm toán ống thoát nước thải uPVC',
    standard: 'TCVN 4474:1987',
    icon: Waves,
  },
  {
    id: 'be-tu-hoai',
    shortTitle: '4. Đương lượng & Bể TH',
    fullTitle: 'Đương lượng thiết bị & Bể tự hoại 3 ngăn',
    standard: 'TCVN 4513:1988',
    icon: Gauge,
  },
  {
    id: 'tong-hop',
    shortTitle: '5. Tổng hợp & Xuất PDF',
    fullTitle: 'Hồ sơ thuyết minh, PDF trực quan & CSV',
    standard: '4 Hạng mục',
    icon: FileText,
  },
];

interface ToastState {
  message: string;
  tone: 'info' | 'error';
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function App() {
  const [project, setProject] = useState<ProjectState>(() => loadProjectFromStorage());
  const [activeTab, setActiveTab] = useState<ActiveTabId>(() => loadUiMemory().activeTab);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [refDrawerOpen, setRefDrawerOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(() => getLastSavedTimestamp());
  const [undoSnapshot, setUndoSnapshot] = useState<ProjectSnapshot | null>(() => loadUndoSnapshot());
  const [historySnapshots, setHistorySnapshots] = useState<ProjectSnapshot[]>(() =>
    loadHistorySnapshots()
  );
  const [recentMeta, setRecentMeta] = useState<RecentMetadataLists>(
    () => loadVariantMemory().recentMeta
  );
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
  const latestProjectRef = useRef<ProjectState>(project);
  const hasEditedRef = useRef(false);

  latestProjectRef.current = project;

  // Sync dark mode class on <html>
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

  // Persist active tab across reloads
  useEffect(() => {
    saveUiMemory({ activeTab });
  }, [activeTab]);

  // Deterministic live calculation across all 4 modules
  const results = useMemo(() => calculateAllModules(project), [project]);

  const commitProjectUpdate = (
    updater: ProjectState | ((prev: ProjectState) => ProjectState)
  ) => {
    hasEditedRef.current = true;
    const now = Date.now();
    setProject((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveProjectToStorage(next);
      setLastSavedTimestamp(now);
      latestProjectRef.current = next;
      return next;
    });
    setLastSavedAt(now);
  };

  // Flush latest project state & record auto-snapshot when leaving/closing page
  useEffect(() => {
    const flushNow = () => {
      const current = latestProjectRef.current;
      saveProjectToStorage(current);
      const now = Date.now();
      setLastSavedTimestamp(now);
      if (hasEditedRef.current) {
        rememberMetadataFields(current.metadata);
        pushHistorySnapshot(current, 'auto', buildProjectSummaryLine(current));
        hasEditedRef.current = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushNow();
      }
    };

    window.addEventListener('beforeunload', flushNow);
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', flushNow);
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const showToast = (
    message: string,
    tone: 'info' | 'error' = 'info',
    action?: ToastState['action']
  ) => {
    setToast({ message, tone, action });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(
      () => {
        setToast(null);
      },
      action ? 6000 : 3400
    );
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

    // Allow React to mount the hidden off-screen light-mode staging sheet and settle SVG layout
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
    const updatedMeta = rememberMetadataFields(project.metadata);
    setRecentMeta(updatedMeta);
    showToast('Đã lưu toàn bộ thông số dự án ra file .JSON.');
  };

  const handleRestoreUndo = () => {
    const backup = loadUndoSnapshot();
    if (!backup) return;
    commitProjectUpdate(backup.project);
    clearUndoSnapshot();
    setUndoSnapshot(null);
    showToast(`Đã khôi phục dữ liệu vừa nhập trước đó ("${backup.label}").`);
  };

  const handleImportJson = (raw: string) => {
    try {
      const next = parseProjectJson(raw);
      const summary = buildProjectSummaryLine(project);
      const backup = saveUndoSnapshot(project, 'before_import', summary);
      setUndoSnapshot(backup);
      setHistorySnapshots(pushHistorySnapshot(project, 'before_import', summary));
      commitProjectUpdate(next);
      setRecentMeta(rememberMetadataFields(next.metadata));
      showToast(`Đã nạp thành công dự án "${next.metadata.projectName}".`, 'info', {
        label: 'Hoàn tác',
        onClick: handleRestoreUndo,
      });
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
    const summary = buildProjectSummaryLine(project);
    const backup = saveUndoSnapshot(project, 'before_reset', summary);
    setUndoSnapshot(backup);
    setHistorySnapshots(pushHistorySnapshot(project, 'before_reset', summary));
    commitProjectUpdate(createDefaultProjectState());
    showToast('Đã khôi phục bộ thông số mẫu ban đầu.', 'info', {
      label: 'Hoàn tác dữ liệu cũ',
      onClick: handleRestoreUndo,
    });
  };

  const handleSaveHistorySnapshot = () => {
    const summary = buildProjectSummaryLine(project);
    const nextList = pushHistorySnapshot(project, 'manual', summary);
    setHistorySnapshots(nextList);
    setRecentMeta(rememberMetadataFields(project.metadata));
    showToast('Đã lưu mốc dữ liệu hiện tại vào danh sách nhớ nhanh.');
  };

  const handleRestoreHistorySnapshot = (snapshot: ProjectSnapshot) => {
    const summary = buildProjectSummaryLine(project);
    const backup = saveUndoSnapshot(project, 'before_import', summary);
    setUndoSnapshot(backup);
    commitProjectUpdate(snapshot.project);
    showToast(`Đã khôi phục bộ số liệu "${snapshot.label}".`, 'info', {
      label: 'Hoàn tác',
      onClick: handleRestoreUndo,
    });
  };

  const handleDeleteHistorySnapshot = (id: string) => {
    setHistorySnapshots(deleteHistorySnapshot(id));
  };

  const handleClearHistory = () => {
    setHistorySnapshots(clearHistorySnapshots());
    showToast('Đã xóa danh sách lịch sử các phiên đã lưu.');
  };

  const handleManualSyncTab3 = () => {
    commitProjectUpdate((prev) => ({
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
    commitProjectUpdate((prev) => ({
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
    <div className="flex flex-col h-full">
      {/* Brand Wordmark */}
      <div className="h-14 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <span className="font-bold text-[15px] tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
          MEP Water Master
        </span>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Đóng thanh điều hướng"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Phân hệ tính toán">
        <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
          Phân hệ tính toán TCVN
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const auditState = getTabAuditState(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-left transition-colors cursor-pointer ${
                isActive
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                <span className="text-[13px] font-medium truncate">{item.shortTitle}</span>
              </span>
              {auditState && (
                <span
                  className={`text-[10.5px] font-mono font-semibold shrink-0 ${
                    isActive
                      ? 'text-white/90'
                      : auditState === 'ok'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {auditState === 'ok' ? 'ĐẠT' : 'LỖI'}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Bottom Utilities */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            setRefDrawerOpen(true);
            setMobileNavOpen(false);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <span>Bảng tra nhanh TCVN</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            Lưu JSON
          </button>
          <button
            type="button"
            onClick={() => sidebarFileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Mở JSON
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
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-500" />}
            <span>{darkMode ? 'Chế độ Sáng' : 'Chế độ Tối'}</span>
          </span>
          <span className="font-mono text-[10.5px] text-slate-400">{darkMode ? 'DARK' : 'LIGHT'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* DESKTOP SIDEBAR */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* MOBILE DRAWER SIDEBAR */}
      {mobileNavOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-white dark:bg-slate-900 h-full border-r border-slate-200 dark:border-slate-800">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* MAIN CONTENT VIEWPORT */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP HEADER BAR — CLEAN BREADCRUMB + PRIMARY ACTIONS */}
        <header className="no-print h-14 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 -ml-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
                {project.metadata.projectName}
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeNav.fullTitle}
              </h1>
              <span className="hidden md:inline text-xs font-mono text-slate-400 dark:text-slate-500 whitespace-nowrap">
                · {activeNav.standard}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportAllCsv}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Xuất CSV
            </button>
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileDown className="w-3.5 h-3.5" />
              )}
              {isExportingPdf ? 'Đang xuất PDF...' : 'Xuất PDF Tổng hợp'}
            </button>
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'cap-nuoc' && (
            <Tab1WaterSupply
              input={project.tab1}
              result={results.tab1}
              onChange={(tab1) => commitProjectUpdate((prev) => ({ ...prev, tab1 }))}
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
              onChange={(tab2) => commitProjectUpdate((prev) => ({ ...prev, tab2 }))}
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
              onChange={(tab3) => commitProjectUpdate((prev) => ({ ...prev, tab3 }))}
              onSyncChange={(sync) => commitProjectUpdate((prev) => ({ ...prev, sync }))}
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
              onChange={(tab4) => commitProjectUpdate((prev) => ({ ...prev, tab4 }))}
              onSyncChange={(sync) => commitProjectUpdate((prev) => ({ ...prev, sync }))}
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
              lastSavedAt={lastSavedAt}
              undoSnapshot={undoSnapshot}
              historySnapshots={historySnapshots}
              recentMeta={recentMeta}
              onMetadataChange={(metadata) => {
                commitProjectUpdate((prev) => ({ ...prev, metadata }));
                setRecentMeta(rememberMetadataFields(metadata));
              }}
              onExportPdf={handleExportPdf}
              onExportAllCsv={handleExportAllCsv}
              onExportSingleCsv={handleExportSingleCsv}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onResetDefault={handleResetDefault}
              onSaveHistorySnapshot={handleSaveHistorySnapshot}
              onRestoreHistorySnapshot={handleRestoreHistorySnapshot}
              onDeleteHistorySnapshot={handleDeleteHistorySnapshot}
              onClearHistory={handleClearHistory}
              onRestoreUndo={handleRestoreUndo}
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
          className={`no-print fixed bottom-5 right-5 z-50 max-w-md px-4 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-2.5 shadow-lg transition-all ${
            toast.tone === 'error'
              ? 'bg-rose-600 text-white border-rose-700'
              : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-800 dark:border-slate-200'
          }`}
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              onClick={toast.action.onClick}
              className="ml-1 px-2 py-0.5 rounded bg-sky-500 hover:bg-sky-600 text-white font-semibold whitespace-nowrap cursor-pointer"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

