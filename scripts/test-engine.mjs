import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const { CALCULATORS_INDEX, CATEGORIES, SITE_CONFIG } = require(path.join(ROOT, 'js', 'calculators-data.js'));
const { PROFILES, PROFILE_ORDER } = require(path.join(ROOT, 'js', 'profiles-data.js'));
const ENGINE = require(path.join(ROOT, 'js', 'engine.js'));

function normalizeArabic(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenMatches(hay, token) {
  if (!token) return true;
  if (hay.includes(token)) return true;
  if (token.startsWith('ال') && token.length > 3 && hay.includes(token.slice(2))) return true;
  if (!token.startsWith('ال') && hay.includes('ال' + token)) return true;
  return false;
}

let checks = 0;

// 1. Verify exact 16 standalone JS modules & 16 HTML pages (zero leftovers)
assert.equal(CALCULATORS_INDEX.length, 16, 'Must have exactly 16 calculators in index');
assert.equal(CATEGORIES.length, 4, 'Must have exactly 4 categories');

const jsFiles = fs.readdirSync(path.join(ROOT, 'js', 'calculators')).filter(f => f.endsWith('.js'));
assert.equal(jsFiles.length, 16, `Expected 16 JS modules, found ${jsFiles.length}`);

const htmlFiles = fs.readdirSync(path.join(ROOT, 'calculators')).filter(f => f.endsWith('.html'));
assert.equal(htmlFiles.length, 16, `Expected 16 HTML pages, found ${htmlFiles.length}`);

const fieldSignatures = new Set();
const independenceReport = [];

for (const entry of CALCULATORS_INDEX) {
  const modPath = path.join(ROOT, 'js', 'calculators', `${entry.id}.js`);
  assert.ok(fs.existsSync(modPath), `Missing standalone module: ${entry.id}.js`);
  const mod = require(modPath);
  assert.equal(mod.id, entry.id, `Module ID mismatch: ${entry.id}`);
  assert.equal(typeof mod.calculate, 'function', `${entry.id} missing calculate()`);

  // Proof of distinct inputs per calculator
  const sig = mod.fields.map(f => f.key).sort().join(',');
  assert.ok(!fieldSignatures.has(sig), `Duplicate field signature detected for ${entry.id}`);
  fieldSignatures.add(sig);
  independenceReport.push(`${mod.order}. ${mod.id}: ${mod.fields.length} unique fields`);

  const defaults = {};
  for (const f of mod.fields) defaults[f.key] = f.default;

  // 2. Test every profile × waste values
  for (const pId of PROFILE_ORDER) {
    const prof = PROFILES[pId];
    for (const waste of [0, mod.defaultWaste || 5, 15]) {
      const res = ENGINE.runModule(mod, defaults, prof, waste, {});
      assert.ok(Array.isArray(res.kpis) && res.kpis.length >= 3, `${mod.id} (${pId}) missing KPIs`);
      assert.ok(Array.isArray(res.rows) && res.rows.length >= 1, `${mod.id} (${pId}) missing BOQ rows`);
      assert.ok(Number.isFinite(res.midTotal) && res.midTotal >= 0, `${mod.id} (${pId}) invalid midTotal`);
      assert.equal(res.scenarios.length, 3, `${mod.id} (${pId}) must have 3 scenarios`);
      assert.ok(res.scenarios[0].total <= res.scenarios[1].total && res.scenarios[1].total <= res.scenarios[2].total,
        `${mod.id} (${pId}) scenario order violated`);
      for (const r of res.rows) {
        assert.ok(Number.isFinite(r.qty) && r.qty >= 0, `${mod.id} row qty NaN: ${r.item}`);
        assert.ok(Number.isFinite(r.unitPrice) && r.unitPrice >= 0, `${mod.id} row unitPrice NaN: ${r.item}`);
        assert.ok(Number.isFinite(r.total) && r.total >= 0, `${mod.id} row total NaN: ${r.item}`);
      }
      for (const k of res.kpis) {
        assert.ok(!String(k.value).includes('NaN') && !String(k.sub || '').includes('NaN'), `${mod.id} KPI has NaN`);
      }
      checks++;
    }
  }

  // 3. Test alternate select options
  for (const f of mod.fields) {
    if (f.type === 'select') {
      for (const opt of f.options) {
        const modInputs = Object.assign({}, defaults, { [f.key]: opt.value });
        const res = ENGINE.runModule(mod, modInputs, PROFILES['eg-gov'], 5, {});
        assert.ok(Number.isFinite(res.midTotal) && res.midTotal >= 0, `${mod.id} alt ${f.key}=${opt.value} invalid`);
        checks++;
      }
    }
  }

  // 4. Test cleared-fields rule (empty strings MUST evaluate to 0, never revert to defaults)
  const cleared = {};
  for (const f of mod.fields) {
    cleared[f.key] = f.type === 'number' ? '' : f.default;
  }
  const clearedRes = ENGINE.runModule(mod, cleared, PROFILES['eg-gov'], 0, {});
  assert.ok(Number.isFinite(clearedRes.midTotal) && clearedRes.midTotal === 0, `${mod.id} cleared inputs MUST yield 0, got ${clearedRes.midTotal}`);
  assert.equal(clearedRes.isEmpty, true, `${mod.id} cleared inputs should set isEmpty=true`);
  checks++;

  // 5. Test samplePreset (ملء تلقائي)
  assert.ok(mod.samplePreset && typeof mod.samplePreset === 'object', `${mod.id} missing samplePreset`);
  const presetRes = ENGINE.runModule(mod, mod.samplePreset, PROFILES['eg-gov'], mod.samplePreset._wastePct || 5, {});
  assert.ok(Number.isFinite(presetRes.midTotal) && presetRes.midTotal > 0, `${mod.id} samplePreset must yield > 0`);
  checks++;

  // 6. Test custom price override
  if (mod.priceFields && mod.priceFields.length > 0) {
    const key = mod.priceFields[0].key;
    const baseRes = ENGINE.runModule(mod, defaults, PROFILES['sa'], 5, {});
    const modRes = ENGINE.runModule(mod, defaults, PROFILES['sa'], 5, { [key]: (PROFILES['sa'].defaults[key] || 100) * 2 });
    assert.ok(modRes.midTotal >= baseRes.midTotal, `${mod.id} custom price override failed`);
    checks++;
  }
}

// 7. Calculator #16 explicit Materials vs Labor check (villa / building / tower)
const compMod = require(path.join(ROOT, 'js', 'calculators', 'comprehensive-building-cost.js'));
for (const kind of ['villa', 'building', 'tower']) {
  const res = ENGINE.runModule(compMod, { buildingKind: kind, floorArea: 250, floors: 4, hasBasement: 'yes', finishStage: 'turnkey', soilType: 'normal' }, PROFILES['eg-cairo'], 5, {});
  assert.ok(res.materialsTotal > 0 && res.laborTotal > 0, `comprehensive-building-cost (${kind}) missing materials/labor split`);
  assert.ok(res.rows.some(r => r.costGroup === 'مواد') && res.rows.some(r => r.costGroup === 'مصنعية'), `comprehensive-building-cost (${kind}) missing costGroup labels`);
  checks++;
}

// 8. Verify index.html required Arabic search terms (all 21 keywords)
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const cardMatches = [...indexHtml.matchAll(/data-search="([^"]*)"/g)].map(m => normalizeArabic(m[1]));
assert.equal(cardMatches.length, 16, `index.html should have 16 searchable calculator cards, found ${cardMatches.length}`);

const requiredTerms = ['أرض', 'شقة', 'غرفة', 'صالة', 'خرسانة', 'حديد', 'أسمنت', 'طوب', 'بلوك', 'محارة', 'سيراميك', 'بورسلان', 'رخام', 'دهان', 'جبس', 'كهرباء', 'سباكة', 'مصعد', 'واجهة', 'إضاءة', 'عزل'];
for (const term of requiredTerms) {
  const normTerm = normalizeArabic(term);
  const found = cardMatches.some(hay => tokenMatches(hay, normTerm));
  assert.ok(found, `Arabic search keyword "${term}" did not match any calculator card in index.html`);
  checks++;
}

// 9. Verify HTML pages, dropdowns, 6-button bar, camera/upload, dark mode, footer, sitemap, .gitignore
assert.ok(indexHtml.includes('id="headerCalcDropdown"'), 'index.html missing header dropdown');
assert.ok(indexHtml.includes('id="themeToggleBtn"'), 'index.html missing dark/light toggle');
assert.ok(indexHtml.includes('data-open-visual="camera"'), 'index.html missing camera button');
assert.ok(indexHtml.includes('data-open-visual="upload"'), 'index.html missing upload button');
assert.ok(indexHtml.includes('data-open-visual="manual"'), 'index.html missing manual confirm button');
assert.ok(indexHtml.includes('https://abuelkher3344-del.github.io/'), 'index.html missing Abu Elkher Tech link');
assert.ok(indexHtml.includes('https://abuelkher3344-del.github.io/fast-safe-moving-sa/'), 'index.html missing FastSafe link');
assert.ok(indexHtml.includes('https://abuelkher3344-del.github.io/contracts-builder-pro/'), 'index.html missing Contracts Builder link');
assert.ok(indexHtml.includes(SITE_CONFIG.author), 'index.html missing footer signature');

const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const entry of CALCULATORS_INDEX) {
  const file = path.join(ROOT, 'calculators', `${entry.id}.html`);
  const html = fs.readFileSync(file, 'utf8');
  assert.ok(html.includes(`../js/calculators/${entry.id}.js`), `${entry.id}.html does not load its own independent JS module`);
  assert.ok(html.includes('id="headerCalcDropdown"'), `${entry.id}.html missing header dropdown`);
  assert.ok(html.includes('id="calcQuickJump"'), `${entry.id}.html missing quick jump dropdown`);
  assert.ok(html.includes('id="clearFieldsBtn"'), `${entry.id}.html missing clearFieldsBtn`);
  assert.ok(html.includes('id="autoFillBtn"'), `${entry.id}.html missing autoFillBtn`);
  assert.ok(html.includes('id="calculateNowBtn"'), `${entry.id}.html missing calculateNowBtn`);
  assert.ok(html.includes('id="addToCartBtn"'), `${entry.id}.html missing addToCartBtn`);
  assert.ok(html.includes('id="resetInputsBtn"'), `${entry.id}.html missing resetInputsBtn`);
  assert.ok(html.includes('id="openVisualInspectorBtn"'), `${entry.id}.html missing openVisualInspectorBtn`);
  assert.ok(html.includes('id="themeToggleBtn"'), `${entry.id}.html missing themeToggleBtn`);
  assert.ok(html.includes('FAQPage') && html.includes('WebApplication'), `${entry.id}.html missing schema`);
  assert.ok(html.includes(`rel="canonical" href="${SITE_CONFIG.baseUrl}calculators/${entry.id}.html"`), `${entry.id}.html bad canonical`);
  assert.ok(html.includes(SITE_CONFIG.author), `${entry.id}.html missing footer signature`);
  assert.ok(html.includes('تقديرية واسترشادية'), `${entry.id}.html missing disclaimer`);
  assert.ok(indexHtml.includes(`calculators/${entry.id}.html`), `index.html missing link to ${entry.id}.html`);
  assert.ok(sitemapXml.includes(`calculators/${entry.id}.html`), `sitemap.xml missing ${entry.id}.html`);
  assert.ok(!html.includes('undefined'), `${entry.id}.html contains literal 'undefined'`);
  checks++;
}

assert.ok(fs.existsSync(path.join(ROOT, 'visual-inspector', 'visual-inspector.js')), 'Missing visual-inspector.js');
assert.ok(fs.existsSync(path.join(ROOT, 'visual-inspector', 'visual-inspector.css')), 'Missing visual-inspector.css');
assert.ok(fs.existsSync(path.join(ROOT, 'visual-inspector', 'README.md')), 'Missing visual-inspector/README.md');
const viJs = fs.readFileSync(path.join(ROOT, 'visual-inspector', 'visual-inspector.js'), 'utf8');
assert.ok(viJs.includes('viManualConfirmBtn'), 'visual-inspector.js missing manual confirm button');
assert.ok(viJs.includes('getUserMedia'), 'visual-inspector.js missing camera support');
assert.ok(viJs.includes('استرشادي'), 'visual-inspector.js missing advisory disclaimer');

const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
assert.ok(gitignore.includes('*.keystore') && gitignore.includes('.env') && gitignore.includes('05_مهم_جداً_لا_غنى_عنه/'), '.gitignore missing secret exclusions');

console.log(`ALL V2.0.0 TESTS PASSED! (${checks} assertions verified across 16 independent modules × 6 profiles + cleared/preset/search/UI checks)`);
console.log('Independence Report:\n' + independenceReport.join('\n'));
