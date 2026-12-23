import { createDefaultProjectState } from '../data/standards';
import {
  ActiveTabId,
  FixtureBuildingCategory,
  ProjectMetadata,
  ProjectState,
  StormSectionType,
} from '../types/mep';

const UI_MEMORY_KEY = 'mep_water_master_ui_v1';
const VARIANT_MEMORY_KEY = 'mep_water_master_variants_v1';
const HISTORY_MEMORY_KEY = 'mep_water_master_history_v1';
const UNDO_BACKUP_KEY = 'mep_water_master_undo_backup_v1';
const LAST_SAVED_KEY = 'mep_water_master_last_saved_at';

const MAX_HISTORY_ITEMS = 10;
const MAX_META_SUGGESTIONS = 6;

export type RegionFilter = 'ALL' | 'Nam' | 'Trung' | 'Bắc' | 'Tây Nguyên';

export interface UiMemoryState {
  activeTab: ActiveTabId;
  stationSearch: string;
  regionFilter: RegionFilter;
  reportViewMode: 'table' | 'text';
}

export interface Tab1BuildingValues {
  n1: number;
  q1: number;
  n2: number;
  q2: number;
  n3: number;
  q3: number;
}

export interface Tab2SectionValues {
  p1: number;
  p2: number;
  nRough: number;
}

export interface Tab4CategoryValues {
  alpha: number;
  K: number;
}

export interface RecentMetadataLists {
  projectNames: string[];
  locations: string[];
  designers: string[];
  projectCodes: string[];
}

export interface VariantMemoryState {
  tab1ByBuilding: Record<string, Tab1BuildingValues>;
  tab2BySection: Partial<Record<StormSectionType, Tab2SectionValues>>;
  tab4ByCategory: Partial<Record<FixtureBuildingCategory, Tab4CategoryValues>>;
  recentMeta: RecentMetadataLists;
}

export interface ProjectSnapshot {
  id: string;
  savedAt: number;
  reason: 'auto' | 'manual' | 'before_reset' | 'before_import';
  label: string;
  summary: string;
  project: ProjectState;
}

const VALID_TABS: ActiveTabId[] = [
  'cap-nuoc',
  'thoat-mua',
  'thoat-thai',
  'be-tu-hoai',
  'tong-hop',
];

const VALID_REGIONS: RegionFilter[] = ['ALL', 'Nam', 'Trung', 'Bắc', 'Tây Nguyên'];

const DEFAULT_UI_MEMORY: UiMemoryState = {
  activeTab: 'cap-nuoc',
  stationSearch: '',
  regionFilter: 'ALL',
  reportViewMode: 'table',
};

const DEFAULT_VARIANT_MEMORY: VariantMemoryState = {
  tab1ByBuilding: {},
  tab2BySection: {},
  tab4ByCategory: {},
  recentMeta: {
    projectNames: [],
    locations: [],
    designers: [],
    projectCodes: [],
  },
};

function sanitizeProject(raw: unknown): ProjectState {
  const defaults = createDefaultProjectState();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Partial<ProjectState>;
  return {
    version: 1,
    metadata: { ...defaults.metadata, ...(obj.metadata ?? {}) },
    sync: { ...defaults.sync, ...(obj.sync ?? {}) },
    tab1: { ...defaults.tab1, ...(obj.tab1 ?? {}) },
    tab2: { ...defaults.tab2, ...(obj.tab2 ?? {}) },
    tab3: { ...defaults.tab3, ...(obj.tab3 ?? {}) },
    tab4: {
      ...defaults.tab4,
      ...(obj.tab4 ?? {}),
      fixtures: { ...defaults.tab4.fixtures, ...(obj.tab4?.fixtures ?? {}) },
    },
  };
}

export function loadUiMemory(): UiMemoryState {
  try {
    const raw = window.localStorage.getItem(UI_MEMORY_KEY);
    if (!raw) return DEFAULT_UI_MEMORY;
    const parsed = JSON.parse(raw) as Partial<UiMemoryState>;
    return {
      activeTab: VALID_TABS.includes(parsed.activeTab as ActiveTabId)
        ? (parsed.activeTab as ActiveTabId)
        : 'cap-nuoc',
      stationSearch: typeof parsed.stationSearch === 'string' ? parsed.stationSearch : '',
      regionFilter: VALID_REGIONS.includes(parsed.regionFilter as RegionFilter)
        ? (parsed.regionFilter as RegionFilter)
        : 'ALL',
      reportViewMode: parsed.reportViewMode === 'text' ? 'text' : 'table',
    };
  } catch {
    return DEFAULT_UI_MEMORY;
  }
}

export function saveUiMemory(patch: Partial<UiMemoryState>): UiMemoryState {
  const next = { ...loadUiMemory(), ...patch };
  try {
    window.localStorage.setItem(UI_MEMORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function loadVariantMemory(): VariantMemoryState {
  try {
    const raw = window.localStorage.getItem(VARIANT_MEMORY_KEY);
    if (!raw) return DEFAULT_VARIANT_MEMORY;
    const parsed = JSON.parse(raw) as Partial<VariantMemoryState>;
    return {
      tab1ByBuilding:
        parsed.tab1ByBuilding && typeof parsed.tab1ByBuilding === 'object'
          ? parsed.tab1ByBuilding
          : {},
      tab2BySection:
        parsed.tab2BySection && typeof parsed.tab2BySection === 'object'
          ? parsed.tab2BySection
          : {},
      tab4ByCategory:
        parsed.tab4ByCategory && typeof parsed.tab4ByCategory === 'object'
          ? parsed.tab4ByCategory
          : {},
      recentMeta: {
        projectNames: Array.isArray(parsed.recentMeta?.projectNames)
          ? parsed.recentMeta.projectNames.filter((s) => typeof s === 'string')
          : [],
        locations: Array.isArray(parsed.recentMeta?.locations)
          ? parsed.recentMeta.locations.filter((s) => typeof s === 'string')
          : [],
        designers: Array.isArray(parsed.recentMeta?.designers)
          ? parsed.recentMeta.designers.filter((s) => typeof s === 'string')
          : [],
        projectCodes: Array.isArray(parsed.recentMeta?.projectCodes)
          ? parsed.recentMeta.projectCodes.filter((s) => typeof s === 'string')
          : [],
      },
    };
  } catch {
    return DEFAULT_VARIANT_MEMORY;
  }
}

function saveVariantMemory(next: VariantMemoryState) {
  try {
    window.localStorage.setItem(VARIANT_MEMORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function rememberTab1BuildingValues(
  buildingType: string,
  values: Tab1BuildingValues
) {
  const mem = loadVariantMemory();
  mem.tab1ByBuilding[buildingType] = { ...values };
  saveVariantMemory(mem);
}

export function getRememberedTab1BuildingValues(
  buildingType: string
): Tab1BuildingValues | null {
  const mem = loadVariantMemory();
  return mem.tab1ByBuilding[buildingType] ?? null;
}

export function clearRememberedTab1BuildingValues(buildingType: string) {
  const mem = loadVariantMemory();
  delete mem.tab1ByBuilding[buildingType];
  saveVariantMemory(mem);
}

export function rememberTab2SectionValues(
  sectionType: StormSectionType,
  values: Tab2SectionValues
) {
  const mem = loadVariantMemory();
  mem.tab2BySection[sectionType] = { ...values };
  saveVariantMemory(mem);
}

export function getRememberedTab2SectionValues(
  sectionType: StormSectionType
): Tab2SectionValues | null {
  const mem = loadVariantMemory();
  return mem.tab2BySection[sectionType] ?? null;
}

export function rememberTab4CategoryValues(
  category: FixtureBuildingCategory,
  values: Tab4CategoryValues
) {
  const mem = loadVariantMemory();
  mem.tab4ByCategory[category] = { ...values };
  saveVariantMemory(mem);
}

export function getRememberedTab4CategoryValues(
  category: FixtureBuildingCategory
): Tab4CategoryValues | null {
  const mem = loadVariantMemory();
  return mem.tab4ByCategory[category] ?? null;
}

function pushUniqueTerm(list: string[], value: string): string[] {
  const trimmed = value.trim();
  if (!trimmed) return list;
  const filtered = list.filter((item) => item !== trimmed);
  return [trimmed, ...filtered].slice(0, MAX_META_SUGGESTIONS);
}

export function rememberMetadataFields(meta: ProjectMetadata): RecentMetadataLists {
  const mem = loadVariantMemory();
  mem.recentMeta = {
    projectNames: pushUniqueTerm(mem.recentMeta.projectNames, meta.projectName),
    locations: pushUniqueTerm(mem.recentMeta.locations, meta.location),
    designers: pushUniqueTerm(mem.recentMeta.designers, meta.designer),
    projectCodes: pushUniqueTerm(mem.recentMeta.projectCodes, meta.projectCode),
  };
  saveVariantMemory(mem);
  return mem.recentMeta;
}

export function getLastSavedTimestamp(): number | null {
  try {
    const raw = window.localStorage.getItem(LAST_SAVED_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export function setLastSavedTimestamp(ts: number) {
  try {
    window.localStorage.setItem(LAST_SAVED_KEY, String(ts));
  } catch {
    // Ignore storage errors
  }
}

export function buildProjectSummaryLine(project: ProjectState): string {
  return `${project.tab1.buildingType.replace(/^\d+\.\s*/, '')} · ${project.tab2.city} · D${Math.round(
    project.tab2.p1
  )} / uPVC DN${Math.round(project.tab3.dOut)}`;
}

export function saveUndoSnapshot(
  project: ProjectState,
  reason: 'before_reset' | 'before_import',
  summary?: string
): ProjectSnapshot {
  const snapshot: ProjectSnapshot = {
    id: `undo_${Date.now()}`,
    savedAt: Date.now(),
    reason,
    label: project.metadata.projectName || 'Dự án chưa đặt tên',
    summary: summary ?? buildProjectSummaryLine(project),
    project: sanitizeProject(project),
  };
  try {
    window.localStorage.setItem(UNDO_BACKUP_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage errors
  }
  return snapshot;
}

export function loadUndoSnapshot(): ProjectSnapshot | null {
  try {
    const raw = window.localStorage.getItem(UNDO_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ProjectSnapshot>;
    if (!parsed || !parsed.project) return null;
    return {
      id: typeof parsed.id === 'string' ? parsed.id : 'undo_latest',
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      reason:
        parsed.reason === 'before_import' ? 'before_import' : 'before_reset',
      label: typeof parsed.label === 'string' ? parsed.label : 'Dữ liệu trước đó',
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
      project: sanitizeProject(parsed.project),
    };
  } catch {
    return null;
  }
}

export function clearUndoSnapshot() {
  try {
    window.localStorage.removeItem(UNDO_BACKUP_KEY);
  } catch {
    // Ignore
  }
}

export function loadHistorySnapshots(): ProjectSnapshot[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_MEMORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === 'object' && item.project)
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : `snap_${Math.random()}`,
        savedAt: typeof item.savedAt === 'number' ? item.savedAt : Date.now(),
        reason:
          item.reason === 'manual' ||
          item.reason === 'before_reset' ||
          item.reason === 'before_import'
            ? item.reason
            : 'auto',
        label: typeof item.label === 'string' ? item.label : 'Phiên tính toán',
        summary: typeof item.summary === 'string' ? item.summary : '',
        project: sanitizeProject(item.project),
      }));
  } catch {
    return [];
  }
}

export function pushHistorySnapshot(
  project: ProjectState,
  reason: ProjectSnapshot['reason'],
  summary?: string,
  customLabel?: string
): ProjectSnapshot[] {
  const cleanProject = sanitizeProject(project);
  const serialized = JSON.stringify(cleanProject);
  const current = loadHistorySnapshots();

  // Avoid duplicate consecutive identical payloads unless manually saved with a custom label
  const existingWithoutDup = current.filter((item, idx) => {
    if (idx === 0 && JSON.stringify(item.project) === serialized) {
      return false;
    }
    return true;
  });

  const nextEntry: ProjectSnapshot = {
    id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    savedAt: Date.now(),
    reason,
    label:
      customLabel?.trim() ||
      cleanProject.metadata.projectName?.trim() ||
      'Dự án MEP chưa đặt tên',
    summary: summary ?? buildProjectSummaryLine(cleanProject),
    project: cleanProject,
  };

  const nextList = [nextEntry, ...existingWithoutDup].slice(0, MAX_HISTORY_ITEMS);
  try {
    window.localStorage.setItem(HISTORY_MEMORY_KEY, JSON.stringify(nextList));
  } catch {
    // Ignore storage quota errors
  }
  return nextList;
}

export function deleteHistorySnapshot(id: string): ProjectSnapshot[] {
  const next = loadHistorySnapshots().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(HISTORY_MEMORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearHistorySnapshots(): ProjectSnapshot[] {
  try {
    window.localStorage.removeItem(HISTORY_MEMORY_KEY);
  } catch {
    // Ignore
  }
  return [];
}
