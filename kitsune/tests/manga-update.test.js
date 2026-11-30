import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const source = readFileSync(new URL('../public/js/readers/manga.js', import.meta.url), 'utf8').replace(/^import .*;\n/gm, '').replace(/export /g, '');
function reader() {
  const context = vm.createContext({ document: { addEventListener() {} }, settings: { manga: { offset: false } } });
  vm.runInContext(source, context);
  return (code) => vm.runInContext(code, context);
}
test('spreads preserve saved series direction and layout across cache hits', () => {
  const run = reader();
  run('R.item = { pages: 8 }; R.wide = new Set(); R.sp = { dir: "rtl", mode: "double" }; spreads(); spreads();');
  assert.equal(run('dir()'), 'rtl');
  assert.equal(run('mode()'), 'double');
  assert.equal(run('JSON.stringify(spreads())'), '[[0],[1,2],[3,4],[5,6],[7]]');
});
test('wide pages stand alone and preserve complete page coverage', () => {
  const run = reader();
  run('R.item = { pages: 8 }; R.wide = new Set([2, 5]);');
  assert.equal(run('JSON.stringify(spreads())'), '[[0],[1],[2],[3,4],[5],[6,7]]');
  run('settings.manga.offset = true');
  assert.equal(run('JSON.stringify(spreads().flat())'), '[0,1,2,3,4,5,6,7]');
});
test('all new originals ship eight accessible SVG pages', () => {
  for (const slug of ['kitsu-delivers-2', 'moon-repair', 'lost-frequency']) {
    for (let i = 0; i < 8; i++) {
      const path = new URL(`../public/originals/${slug}/${String(i).padStart(3, '0')}.svg`, import.meta.url);
      assert.ok(existsSync(path));
      const svg = readFileSync(path, 'utf8');
      assert.match(svg, /<title>.+<\/title>/);
      assert.match(svg, /<desc>.+<\/desc>/);
    }
  }
});
