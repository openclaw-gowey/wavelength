import test from 'node:test';
import assert from 'node:assert/strict';
import { score, SCORE_LABELS } from './scoring.js';

test('bullseye: diff <= 17.5 → 4', () => {
  assert.equal(score(90, 90), 4);
  assert.equal(score(0, 0), 4);
  assert.equal(score(180, 180), 4);
  assert.equal(score(90, 100), 4); // diff=10
});

test('close: 17.5 < diff <= 35 → 3', () => {
  assert.equal(score(90, 125), 3); // diff=35
  assert.equal(score(90, 55), 3);  // diff=35
  assert.equal(score(90, 120), 3); // diff=30
});

test('near: 35 < diff <= 52.5 → 2', () => {
  assert.equal(score(90, 142), 2); // diff=52
  assert.equal(score(90, 38), 2);  // diff=52
});

test('far: 52.5 < diff <= 90 → 1', () => {
  assert.equal(score(90, 0), 1);   // diff=90
  assert.equal(score(0, 90), 1);   // diff=90
});

test('opposite: diff > 90 → 0 (only happens crossing the 180° join)', () => {
  // On a 0-180 dial, two angles are "maximally apart" only if one is at 0 and
  // the other is at 180 (short-arc = 180). shortArc clamps, so this is the
  // only way to get 0 points.
  assert.equal(score(0, 180), 0);
});

test('labels are 0..4', () => {
  assert.equal(SCORE_LABELS.length, 5);
});
