export type ActiveTabId = 'cap-nuoc' | 'thoat-mua' | 'thoat-thai' | 'be-tu-hoai' | 'tong-hop';

export interface ProjectMetadata {
  projectName: string;
  location: string;
  designer: string;
  projectCode: string;
  date: string;
}

export interface BuildingRolePreset {
  roleName: string;
  defaultCount: number;
  countUnit: string;
  defaultNorm: number;
  normUnit: string;
}

export interface BuildingPreset {
  id: string;
  label: string;
  shortName: string;
  roles: [BuildingRolePreset, BuildingRolePreset, BuildingRolePreset];
}

export interface MeteorologicalStation {
  name: string;
  region: 'Nam' | 'Trung' | 'Bắc' | 'Tây Nguyên';
  A: number;
  C: number;
  b: number;
  n: number;
}

export interface FixtureDefinition {
  id: string;
  name: string;
  shortName: string;
  equivalent: number;
  defaultQty: number;
}

export interface Tab1Input {
  buildingType: string;
  n1: number;
  q1: number;
  n2: number;
  q2: number;
  n3: number;
  q3: number;
  timeTuoi: number;
  areaTree: number;
  qTree: number;
  areaRoad: number;
  qRoad: number;
  wCc: number;
  hHh: number;
  hTd: number;
  tBom: number;
  vBom: number;
  lOng: number;
  cH: number;
  dOng: number;
}

export type StormSectionType = 'circular' | 'rectangular';

export interface Tab2Input {
  city: string;
  A: number;
  C: number;
  b: number;
  n: number;
  P: number;
  F: number;
  t: number;
  psi: number;
  kClimate: number;
  sectionType: StormSectionType;
  p1: number; // D (mm) for circular, B (mm) for rectangular
  p2: number; // h/D (-) for circular, h_nuoc (mm) for rectangular
  iPercent: number;
  nRough: number;
}

export type WastewaterMethod = 'tab1_qsh' | 'tab4_dl';

export interface Tab3Input {
  method: WastewaterMethod;
  qShCustom: number;
  kH: number;
  qDlCustom: number;
  qDc: number;
  dOut: number;
  dIn: number;
  iPercent: number;
  hD: number;
  nRough: number;
}

export type FixtureBuildingCategory = '6.7b' | '6.7a';

export interface Tab4Input {
  fixtures: Record<string, number>;
  buildingCategory: FixtureBuildingCategory;
  alpha: number;
  K: number;
  vDl: number;
  nPeopleCustom: number;
  qTcCustom: number;
  septicRatioPercent: number;
}

export interface SyncSettings {
  autoSyncTab1ToTab3: boolean;
  autoSyncTab1ToTab4: boolean;
  autoSyncTab4ToTab3: boolean;
}

export interface ProjectState {
  version: number;
  metadata: ProjectMetadata;
  sync: SyncSettings;
  tab1: Tab1Input;
  tab2: Tab2Input;
  tab3: Tab3Input;
  tab4: Tab4Input;
}

export interface AuditCondition {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  actualText: string;
  limitText: string;
  standardRef: string;
}

export interface Tab1PipeSuggestion {
  recommendedDn: number;
  velocityAtRecommended: number;
  headLossAtRecommended: number;
  reason: string;
}

export interface Tab1Result {
  valid: boolean;
  error?: string;
  preset: BuildingPreset;
  q1Ngd: number;
  q2Ngd: number;
  q3Ngd: number;
  qShNgd: number;
  qTuoiDay: number;
  qRuaDay: number;
  qTuoiRua: number;
  totalUseDay: number;
  wDh: number;
  wCc: number;
  wBeNgam: number;
  wBeNgamChon: number;
  wKetDh: number;
  vKet: number;
  vBeMaiChon: number;
  qBom: number;
  qBomChon: number;
  qBomM3s: number;
  dBomMm: number;
  hW: number;
  vThuc: number;
  hBom: number;
  hBomChon: number;
  nTotal: number;
  qTcAvg: number;
  velocityStatus: 'optimal' | 'low' | 'high';
  suggestion: Tab1PipeSuggestion | null;
  reportText: string;
}

export interface Tab2Suggestion {
  sectionType: StormSectionType;
  p1: number;
  p2: number;
  iPercent: number;
  expectedQCap: number;
  expectedVel: number;
  loadRatio: number;
  summary: string;
}

export interface Tab2Result {
  valid: boolean;
  error?: string;
  beta: number;
  qIntensity: number;
  qRain: number;
  omega: number;
  pWet: number;
  R: number;
  thetaRad: number;
  thetaDeg: number;
  cChezy: number;
  vThuc: number;
  qCap: number;
  loadRatio: number;
  hdMaxAllow: number;
  vMinAllow: number;
  vMaxAllow: number;
  isQOk: boolean;
  isHdOk: boolean;
  isVMinOk: boolean;
  isVMaxOk: boolean;
  statusAll: boolean;
  conditions: AuditCondition[];
  suggestion: Tab2Suggestion | null;
  reportText: string;
}

export interface Tab3Suggestion {
  dOut: number;
  dIn: number;
  iPercent: number;
  hD: number;
  expectedQCap: number;
  expectedVel: number;
  summary: string;
}

export interface Tab3Result {
  valid: boolean;
  error?: string;
  effectiveQSh: number;
  effectiveQDl: number;
  qc: number;
  qcExplain: string;
  qThTt: number;
  omega: number;
  pWet: number;
  R: number;
  thetaRad: number;
  thetaDeg: number;
  cChezy: number;
  vThuc: number;
  qCap: number;
  loadRatio: number;
  maxHdAllowed: number;
  isQOk: boolean;
  isVCleanOk: boolean;
  isHdOk: boolean;
  statusAll: boolean;
  conditions: AuditCondition[];
  suggestion: Tab3Suggestion | null;
  reportText: string;
}

export interface FixtureBreakdownItem {
  id: string;
  shortName: string;
  qty: number;
  equivalent: number;
  subTotal: number;
}

export interface Tab4Result {
  valid: boolean;
  error?: string;
  fixtureBreakdown: FixtureBreakdownItem[];
  totalN: number;
  qLs: number;
  qM3h: number;
  formulaStr: string;
  dMm: number;
  pipeSuggested: string;
  effectiveNPeople: number;
  effectiveQTc: number;
  qKhoi: number;
  caseStr: string;
  calcWStr: string;
  wUot: number;
  wTong: number;
  wChon: number;
  wChamber1: number;
  wChamber2: number;
  wChamber3: number;
  reportText: string;
}

export interface AllCalculationResults {
  tab1: Tab1Result;
  tab2: Tab2Result;
  tab3: Tab3Result;
  tab4: Tab4Result;
}
