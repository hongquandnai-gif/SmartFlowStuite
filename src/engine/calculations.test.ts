import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProjectState } from '../data/standards';
import {
  calculateAllModules,
  calculateTab1,
  calculateTab2,
  calculateTab3,
  calculateTab4,
  getBetaFactor,
  getStormPipeLimits,
} from './calculations';

test('default project calculates valid results across all 4 modules with sync enabled', () => {
  const project = createDefaultProjectState();
  const res = calculateAllModules(project);

  assert.equal(res.tab1.valid, true);
  assert.equal(res.tab2.valid, true);
  assert.equal(res.tab3.valid, true);
  assert.equal(res.tab4.valid, true);

  // Sync checks: Tab 4 receives Tab 1 people & qTc; Tab 3 receives Tab 1 Q_sh & Tab 4 q_dl
  assert.equal(res.tab4.effectiveNPeople, res.tab1.nTotal);
  assert.ok(Math.abs(res.tab3.effectiveQSh - res.tab1.qShNgd) < 1e-6);
  assert.ok(Math.abs(res.tab3.effectiveQDl - res.tab4.qLs) < 1e-6);
});

test('Tab 1 water supply validates invalid pump duration and recommends pipe size when velocity out of range', () => {
  const project = createDefaultProjectState();

  const invalid = calculateTab1({ ...project.tab1, tBom: 0 });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.error);

  // Oversized pipe DN150 lowers velocity below 0.80 m/s -> suggestion should be returned
  const oversized = calculateTab1({ ...project.tab1, dOng: 150 });
  assert.equal(oversized.valid, true);
  assert.equal(oversized.velocityStatus, 'low');
  assert.ok(oversized.suggestion !== null);
  assert.ok(oversized.suggestion!.recommendedDn < 150);
});

test('Tab 2 storm drainage evaluates circular & rectangular sections and auto-suggests passing section on overload', () => {
  const project = createDefaultProjectState();

  // Overload with tiny D300 pipe and large catchment F = 4 ha
  const overloaded = calculateTab2({
    ...project.tab2,
    sectionType: 'circular',
    F: 4.0,
    p1: 300,
    p2: 0.6,
    iPercent: 0.2,
  });
  assert.equal(overloaded.valid, true);
  assert.equal(overloaded.statusAll, false);
  assert.ok(overloaded.suggestion !== null);

  // Applying the suggestion must pass all 4 TCVN 7957:2023 conditions
  const applied = calculateTab2({
    ...project.tab2,
    sectionType: 'circular',
    F: 4.0,
    p1: overloaded.suggestion!.p1,
    p2: overloaded.suggestion!.p2,
    iPercent: overloaded.suggestion!.iPercent,
  });
  assert.equal(applied.statusAll, true);

  // Rectangular open channel calculation
  const rect = calculateTab2({
    ...project.tab2,
    sectionType: 'rectangular',
    p1: 600,
    p2: 450,
    iPercent: 0.5,
    nRough: 0.015,
  });
  assert.equal(rect.valid, true);
  assert.ok(rect.omega > 0);
  assert.ok(rect.qCap > 0);
});

test('Tab 3 wastewater enforces TCVN 4474:1987 limits and suggests valid uPVC configuration', () => {
  const project = createDefaultProjectState();
  const failCase = calculateTab3(
    { ...project.tab3, dOut: 90, dIn: 84, iPercent: 0.2, hD: 0.75 },
    50,
    3.2
  );
  assert.equal(failCase.valid, true);
  assert.equal(failCase.statusAll, false);
  assert.ok(failCase.suggestion !== null);

  const fixed = calculateTab3(
    {
      ...project.tab3,
      dOut: failCase.suggestion!.dOut,
      dIn: failCase.suggestion!.dIn,
      iPercent: failCase.suggestion!.iPercent,
      hD: failCase.suggestion!.hD,
    },
    50,
    3.2
  );
  assert.equal(fixed.statusAll, true);
});

test('Tab 4 fixtures and 3-chamber septic tank calculates chambers summing to selected volume', () => {
  const project = createDefaultProjectState();
  const res = calculateTab4(project.tab4, 800, 20);
  assert.equal(res.valid, true);
  assert.ok(res.totalN > 0);
  assert.ok(res.wChon >= res.wTong);
  assert.ok(Math.abs(res.wChamber1 + res.wChamber2 + res.wChamber3 - res.wChon) < 1e-6);
});

test('TCVN helper functions return expected thresholds', () => {
  assert.equal(getBetaFactor(100), 1.0);
  assert.equal(getBetaFactor(1500), 0.9);
  assert.deepEqual(getStormPipeLimits(300), { hdMax: 0.6, vMin: 0.8 });
  assert.deepEqual(getStormPipeLimits(600), { hdMax: 0.75, vMin: 1.0 });
});
