import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const { CALCULATORS, CATEGORIES, SITE_CONFIG } = require(path.join(ROOT, 'js', 'calculators-data.js'));
const { PROFILES, PROFILE_ORDER } = require(path.join(ROOT, 'js', 'profiles-data.js'));
const ENGINE = require(path.join(ROOT, 'js', 'engine.js'));

let checks = 0;

// 1. Test every calculator across all 6 profiles & multiple waste percentages
for (const calc of CALCULATORS) {
  const defaults = {};
  for (const f of calc.fields) defaults[f.key] = f.default;

  for (const pId of PROFILE_ORDER) {
    const prof = PROFILES[pId];
    for (const waste of [0, calc.defaultWaste || 5, 15]) {
      const res = ENGINE.calculate(calc.id, defaults, prof, waste, {});
      assert.ok(Array.isArray(res.kpis) && res.kpis.length >= 3, `${calc.id} (${pId}) missing KPIs`);
      assert.ok(Array.isArray(res.rows) && res.rows.length >= 1, `${calc.id} (${pId}) missing BOQ rows`);
      assert.ok(Number.isFinite(res.midTotal) && res.midTotal >= 0, `${calc.id} (${pId}) invalid midTotal: ${res.midTotal}`);
      assert.ok(res.scenarios.length === 3, `${calc.id} (${pId}) must have 3 scenarios`);
      for (const s of res.scenarios) {
        assert.ok(Number.isFinite(s.total) && s.total >= 0, `${calc.id} (${pId}) scenario ${s.id} invalid: ${s.total}`);
      }
      assert.ok(res.scenarios[0].total <= res.scenarios[1].total && res.scenarios[1].total <= res.scenarios[2].total,
        `${calc.id} (${pId}) scenario ordering violated`);
      for (const r of res.rows) {
        assert.ok(Number.isFinite(r.qty) && r.qty >= 0, `${calc.id} row qty NaN: ${r.item}`);
        assert.ok(Number.isFinite(r.unitPrice) && r.unitPrice >= 0, `${calc.id} row unitPrice NaN: ${r.item}`);
        assert.ok(Number.isFinite(r.total) && r.total >= 0, `${calc.id} row total NaN: ${r.item}`);
      }
      for (const k of res.kpis) {
        assert.ok(!String(k.value).includes('NaN') && !String(k.sub || '').includes('NaN'), `${calc.id} KPI contains NaN`);
      }
      checks++;
    }
  }

  // Test select alternate modes
  for (const f of calc.fields) {
    if (f.type === 'select') {
      for (const opt of f.options) {
        const modInputs = Object.assign({}, defaults, { [f.key]: opt.value });
        const res = ENGINE.calculate(calc.id, modInputs, PROFILES['eg-gov'], 5, {});
        assert.ok(Number.isFinite(res.midTotal) && res.midTotal >= 0, `${calc.id} alt ${f.key}=${opt.value} invalid`);
        checks++;
      }
    }
  }

  // Test custom price override
  if (calc.priceFields && calc.priceFields.length > 0) {
    const key = calc.priceFields[0].key;
    const baseRes = ENGINE.calculate(calc.id, defaults, PROFILES['sa'], 5, {});
    const modRes = ENGINE.calculate(calc.id, defaults, PROFILES['sa'], 5, { [key]: (PROFILES['sa'].defaults[key] || 100) * 2 });
    assert.ok(modRes.midTotal >= baseRes.midTotal, `${calc.id} custom price override did not increase/preserve total`);
    checks++;
  }
}

// 2. Verify all HTML files & required SEO/compliance elements
assert.equal(CALCULATORS.length, 16, 'Must have exactly 16 calculators');
assert.equal(CATEGORIES.length, 4, 'Must have exactly 4 categories');

const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
assert.ok(indexHtml.includes('FAQPage'), 'index.html missing FAQPage schema');
assert.ok(indexHtml.includes('https://abuelkher3344-del.github.io/'), 'index.html missing Abu Elkher Tech link');
assert.ok(indexHtml.includes('https://abuelkher3344-del.github.io/fast-safe-moving-sa/'), 'index.html missing FastSafe link');
assert.ok(indexHtml.includes('https://abuelkher3344-del.github.io/contracts-builder-pro/'), 'index.html missing Contracts Builder link');
assert.ok(indexHtml.includes(SITE_CONFIG.author), 'index.html missing footer signature');

const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const calc of CALCULATORS) {
  const file = path.join(ROOT, 'calculators', `${calc.id}.html`);
  assert.ok(fs.existsSync(file), `Missing calculator HTML: ${calc.id}.html`);
  const html = fs.readFileSync(file, 'utf8');
  assert.ok(html.includes('FAQPage'), `${calc.id}.html missing FAQPage`);
  assert.ok(html.includes('WebApplication'), `${calc.id}.html missing WebApplication`);
  assert.ok(html.includes(`rel="canonical" href="${SITE_CONFIG.baseUrl}calculators/${calc.id}.html"`), `${calc.id}.html bad canonical`);
  assert.ok(html.includes('href="../index.html"'), `${calc.id}.html missing back link`);
  assert.ok(html.includes(SITE_CONFIG.author), `${calc.id}.html missing footer signature`);
  assert.ok(html.includes('تقديرية واسترشادية'), `${calc.id}.html missing disclaimer`);
  assert.ok(indexHtml.includes(`calculators/${calc.id}.html`), `index.html missing link to ${calc.id}.html`);
  assert.ok(sitemapXml.includes(`calculators/${calc.id}.html`), `sitemap.xml missing ${calc.id}.html`);
  checks++;
}

assert.ok(fs.existsSync(path.join(ROOT, 'privacy.html')), 'Missing privacy.html');
assert.ok(fs.existsSync(path.join(ROOT, 'robots.txt')), 'Missing robots.txt');
assert.ok(fs.existsSync(path.join(ROOT, 'ads.txt')), 'Missing ads.txt');
assert.ok(fs.existsSync(path.join(ROOT, '.nojekyll')), 'Missing .nojekyll');
assert.ok(fs.existsSync(path.join(ROOT, '.gitignore')), 'Missing .gitignore');
assert.ok(fs.existsSync(path.join(ROOT, 'README.md')), 'Missing README.md');

// Verify no NaN in generated HTML
for (const f of ['index.html', 'privacy.html', ...CALCULATORS.map(c => `calculators/${c.id}.html`)]) {
  const content = fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.ok(!content.includes('undefined'), `${f} contains literal 'undefined'`);
}

console.log(`ALL TESTS PASSED! (${checks} engine & page assertions verified across 16 calculators × 6 profiles)`);
