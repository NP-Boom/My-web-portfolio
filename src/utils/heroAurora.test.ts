import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AURORA_WAVES,
  getEdgeFade,
  sampleAuroraColor,
  sampleAuroraWave,
} from './heroAurora';

test('getEdgeFade smoothly tapers to zero at horizontal borders and equals 1 in the center', () => {
  assert.equal(getEdgeFade(0), 0);
  assert.equal(getEdgeFade(1), 0);
  assert.equal(getEdgeFade(-0.2), 0);
  assert.equal(getEdgeFade(1.3), 0);
  assert.equal(getEdgeFade(0.5), 1);
  assert.ok(getEdgeFade(0.07) > 0 && getEdgeFade(0.07) < 1);
  assert.ok(getEdgeFade(0.93) > 0 && getEdgeFade(0.93) < 1);
});

test('sampleAuroraColor interpolates cleanly across 3-stop RGB gradient', () => {
  const colors = {
    start: [0, 100, 200] as [number, number, number],
    mid: [50, 200, 250] as [number, number, number],
    end: [100, 150, 100] as [number, number, number],
  };

  assert.deepEqual(sampleAuroraColor(colors, 0), [0, 100, 200]);
  assert.deepEqual(sampleAuroraColor(colors, 0.5), [50, 200, 250]);
  assert.deepEqual(sampleAuroraColor(colors, 1), [100, 150, 100]);
  assert.deepEqual(sampleAuroraColor(colors, 0.25), [25, 150, 225]);
  assert.deepEqual(sampleAuroraColor(colors, -1), [0, 100, 200]);
  assert.deepEqual(sampleAuroraColor(colors, 2), [100, 150, 100]);
});

test('sampleAuroraWave guards invalid dimensions and returns bounded subtle points', () => {
  const wave = DEFAULT_AURORA_WAVES[0];
  assert.deepEqual(sampleAuroraWave(wave, 0, 600, 1), []);
  assert.deepEqual(sampleAuroraWave(wave, 1200, 0, 1), []);
  assert.deepEqual(sampleAuroraWave(wave, 1200, 600, 1, 1), []);

  const pts = sampleAuroraWave(wave, 1440, 680, 0, 32);
  assert.equal(pts.length, 33);
  assert.equal(pts[0].x, 0);
  assert.equal(pts[32].x, 1440);
  assert.equal(pts[0].alpha, 0);
  assert.equal(pts[32].alpha, 0);

  for (const pt of pts) {
    assert.ok(pt.topY < pt.y, 'top edge should sit above spine');
    assert.ok(pt.bottomY > pt.y, 'bottom edge should sit below spine');
    assert.ok(pt.alpha >= 0 && pt.alpha <= 0.55, 'opacity must stay subtle');
  }
});

test('sampleAuroraWave animates smoothly over time without snapping', () => {
  const wave = DEFAULT_AURORA_WAVES[1];
  const t0 = sampleAuroraWave(wave, 1440, 680, 0, 24);
  const t1 = sampleAuroraWave(wave, 1440, 680, 3.2, 24);

  const deltaY = Math.max(...t0.map((p, i) => Math.abs(p.y - t1[i].y)));
  assert.ok(deltaY > 2, 'wave should noticeably drift over 3.2 seconds');
  assert.ok(deltaY < 160, 'wave movement should remain calm and bounded');
});
