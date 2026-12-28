import test from 'node:test';
import assert from 'node:assert/strict';
import { createDiagnostics, frameStats, textureBytes } from '../www/diagnostics.js';

test('percentiles and 1% low use the slowest intervals after warmup', () => {
  assert.equal(frameStats(Array(99).fill(10)).fps1Low, null);
  const frames = [60, 40, ...Array(10).fill(20), ...Array(188).fill(10)];
  assert.deepEqual(frameStats(frames), { frameSamples: 200, frameP95Ms: 20, frameP99Ms: 20, fps1Low: 20 });
});

test('measurements roll over without a GPU timer', () => {
  const meter = createDiagnostics({ getExtension: () => null });
  for (let i = 0; i <= 350; i++) {
    meter.begin(i * 16);
    meter.end();
  }
  const sample = meter.sample();
  assert.equal(sample.frameSamples, 300);
  assert.equal(sample.gpuMs, null);
  assert.equal(sample.fps1Low, 62.5);
  assert.equal(textureBytes({ image: { width: 4, height: 2 }, generateMipmaps: true }), 44);
});

test('GPU timer skips pending and invalid results and releases queries', () => {
  let ready = false, disjoint = false, ended = 0, deleted = 0;
  const meter = createDiagnostics({
    getExtension: () => ({}), isContextLost: () => false,
    createQuery: () => ({}), beginQuery() {}, endQuery() { ended++; },
    deleteQuery() { deleted++; }, getParameter: () => disjoint,
    QUERY_RESULT_AVAILABLE: 1,
    getQueryParameter(query, key) {
      if (key === 1) return ready;
      assert.ok(ready && !disjoint);
      return 2500000;
    }
  });
  function draw(now) {
    meter.begin(now);
    meter.end();
    return meter.sample().gpuMs;
  }
  assert.equal(draw(0), null);
  assert.equal(draw(16), null);
  assert.equal(ended, 1);
  ready = true;
  assert.equal(draw(32), 2.5);
  disjoint = true;
  assert.equal(draw(48), null);
  disjoint = false;
  draw(64);
  meter.dispose();
  assert.equal(deleted, 3);
});
