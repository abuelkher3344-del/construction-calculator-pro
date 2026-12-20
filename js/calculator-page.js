/* منطق تشغيل صفحات الحاسبات المستقلة الـ 16 — v2.0.0
 * شريط أزرار موحد (إفراغ الحقول / ملء تلقائي / احسب الآن / إضافة للمقايسة / إعادة ضبط / كاميرا/صورة)
 * + فصل واضح للمواد والمصنعية + تكامل وحدة المعاينة البصرية + القائمة المنسدلة للتنقل المباشر
 */
(function () {
  function initCalculatorPage() {
    const root = document.getElementById('calcApp');
    if (!root || !window.CCP_CALC_MODULES || !window.CCP_ENGINE || !window.CCP_CART) return;

    const calcId = root.getAttribute('data-calc-id');
    const calc = window.CCP_CALC_MODULES[calcId];
    if (!calc) return;

    const STATE_KEY = 'ccp_inputs_v2_' + calcId;
    const PRICE_KEY_PREFIX = 'ccp_prices_v2_' + calcId + '_';

    let selectedScenario = 'mid';
    let lastResult = null;

    function buildDefaultState() {
      const defaults = {};
      calc.fields.forEach(f => { defaults[f.key] = f.default; });
      defaults._wastePct = calc.defaultWaste || 0;
      defaults._cleared = false;
      return defaults;
    }

    function loadInputs() {
      const defaults = buildDefaultState();
      try {
        const raw = localStorage.getItem(STATE_KEY);
        if (!raw) return defaults;
        const saved = JSON.parse(raw);
        if (saved && saved._cleared) {
          return Object.assign(defaults, saved);
        }
        return Object.assign(defaults, saved);
      } catch { return defaults; }
    }
    function saveInputs(obj) {
      try { localStorage.setItem(STATE_KEY, JSON.stringify(obj)); } catch {}
    }

    function loadCustomPrices(profileId) {
      try { return JSON.parse(localStorage.getItem(PRICE_KEY_PREFIX + profileId) || '{}'); }
      catch { return {}; }
    }
    function saveCustomPrices(profileId, prices) {
      try { localStorage.setItem(PRICE_KEY_PREFIX + profileId, JSON.stringify(prices)); } catch {}
    }
    function resetCustomPrices(profileId) {
      try { localStorage.removeItem(PRICE_KEY_PREFIX + profileId); } catch {}
    }

    let inputValues = loadInputs();

    const wasteInput = document.getElementById('wasteSlider');
    const wasteValEl = document.getElementById('wasteVal');
    const pricesGrid = document.getElementById('customPricesGrid');
    const resetPricesBtn = document.getElementById('resetPricesBtn');
    const clearFieldsBtn = document.getElementById('clearFieldsBtn');
    const autoFillBtn = document.getElementById('autoFillBtn');
    const calculateNowBtn = document.getElementById('calculateNowBtn');
    const resetInputsBtn = document.getElementById('resetInputsBtn');
    const quickJump = document.getElementById('calcQuickJump');
    const splitBox = document.getElementById('materialsLaborSplit');
    const resultsPanel = document.getElementById('resultsPanel');

    if (quickJump) {
      quickJump.value = calcId + '.html';
      quickJump.addEventListener('change', () => {
        if (quickJump.value) window.location.href = quickJump.value;
      });
    }

    function syncFormFromState() {
      calc.fields.forEach(f => {
        const el = document.getElementById('inp_' + f.key);
        if (!el) return;
        const val = inputValues[f.key];
        el.value = (val === '' || val === null || val === undefined) ? '' : val;
      });
      if (wasteInput) wasteInput.value = inputValues._wastePct === '' ? 0 : inputValues._wastePct;
      if (wasteValEl) wasteValEl.textContent = `${Number(inputValues._wastePct || 0)}%`;
      updateConditionalFields();
    }

    function updateConditionalFields() {
      calc.fields.forEach(f => {
        if (!f.showWhen) return;
        const wrap = document.getElementById('wrap_' + f.key);
        if (!wrap) return;
        let show = true;
        for (const [depKey, expected] of Object.entries(f.showWhen)) {
          const curVal = String(inputValues[depKey]);
          if (Array.isArray(expected)) {
            if (!expected.map(String).includes(curVal)) show = false;
          } else if (curVal !== String(expected)) {
            show = false;
          }
        }
        wrap.style.display = show ? '' : 'none';
      });
    }

    function renderPriceInputs() {
      if (!pricesGrid) return;
      const prof = window.CCP_CART.getActiveProfile();
      const custom = loadCustomPrices(prof.id);
      pricesGrid.innerHTML = (calc.priceFields || []).map(pf => {
        const val = custom[pf.key] != null ? custom[pf.key] : prof.defaults[pf.key];
        return `
          <div class="price-item">
            <label for="prc_${pf.key}">${window.CCP_CART.escapeHtml(pf.label)} (${prof.currency})</label>
            <input type="number" id="prc_${pf.key}" data-price-key="${pf.key}" min="0" step="any" value="${val}">
          </div>
        `;
      }).join('');

      pricesGrid.querySelectorAll('[data-price-key]').forEach(inp => {
        inp.addEventListener('input', () => {
          const pId = window.CCP_CART.getProfileId();
          const map = loadCustomPrices(pId);
          if (inp.value === '') {
            map[inp.getAttribute('data-price-key')] = 0;
          } else {
            const v = Number(inp.value);
            if (Number.isFinite(v) && v >= 0) map[inp.getAttribute('data-price-key')] = v;
          }
          saveCustomPrices(pId, map);
          computeAndRender();
        });
      });

      const activeProfTag = document.getElementById('activeProfileTag');
      if (activeProfTag) activeProfTag.textContent = `${prof.label} • ${prof.currency}`;
    }

    function computeAndRender() {
      const prof = window.CCP_CART.getActiveProfile();
      const custom = loadCustomPrices(prof.id);
      const res = window.CCP_ENGINE.runModule(calc, inputValues, prof, inputValues._wastePct, custom);
      lastResult = res;

      const activeSc = res.scenarios.find(s => s.id === selectedScenario) || res.scenarios[1];
      const fmt = window.CCP_ENGINE.fmt;

      document.getElementById('activeTotalValue').textContent = `${fmt(activeSc.total)} ${res.currency}`;
      document.getElementById('activeTotalLabel').textContent = res.isEmpty
        ? `الحقول فارغة / صفرية — سيناريو ${activeSc.name}`
        : `التكلفة التقديرية — سيناريو ${activeSc.name}`;
      document.getElementById('activeTotalSub').textContent = `${prof.label} • شامل احتياطي/هالك ${res.wastePct}% (${fmt(res.wasteExtra * activeSc.multiplier)} ${res.currency})`;

      // فصل واضح بين المواد والمصنعية (خصوصاً للحاسبة 16 وكل حاسبة توفر الفصل)
      if (splitBox) {
        if (res.materialsTotal !== null && res.laborTotal !== null && (res.materialsTotal > 0 || res.laborTotal > 0)) {
          const mVal = activeSc.materialsTotal != null ? activeSc.materialsTotal : Math.round(res.materialsTotal * activeSc.multiplier);
          const lVal = activeSc.laborTotal != null ? activeSc.laborTotal : Math.round(res.laborTotal * activeSc.multiplier);
          const sum = Math.max(1, mVal + lVal);
          const mPct = Math.round((mVal / sum) * 100);
          const lPct = 100 - mPct;
          splitBox.style.display = 'grid';
          splitBox.innerHTML = `
            <div class="ml-box ml-materials">
              <div class="ml-head"><span>🧱 تكلفة المواد والخامات</span><span class="ml-pct">${mPct}%</span></div>
              <div class="ml-value">${fmt(mVal)} ${res.currency}</div>
              <div class="ml-bar"><span style="width:${mPct}%"></span></div>
            </div>
            <div class="ml-box ml-labor">
              <div class="ml-head"><span>👷 تكلفة المصنعية والتنفيذ</span><span class="ml-pct">${lPct}%</span></div>
              <div class="ml-value">${fmt(lVal)} ${res.currency}</div>
              <div class="ml-bar"><span style="width:${lPct}%"></span></div>
            </div>`;
        } else {
          splitBox.style.display = 'none';
          splitBox.innerHTML = '';
        }
      }

      document.getElementById('kpisGrid').innerHTML = res.kpis.map(k => `
        <div class="kpi-card">
          <div class="kpi-label">${window.CCP_CART.escapeHtml(k.label)}</div>
          <div class="kpi-value">${window.CCP_CART.escapeHtml(k.value)}</div>
          <div class="kpi-sub">${window.CCP_CART.escapeHtml(k.sub || '')}</div>
        </div>
      `).join('');

      const scWrap = document.getElementById('scenariosGrid');
      scWrap.innerHTML = res.scenarios.map(s => {
        const subSplit = (s.materialsTotal != null && s.laborTotal != null)
          ? `<span class="sc-split">مواد: ${fmt(s.materialsTotal)} | مصنعية: ${fmt(s.laborTotal)}</span>`
          : '';
        return `
        <button type="button" class="scenario-card ${s.id === selectedScenario ? 'selected' : ''}" data-sc-id="${s.id}">
          <span class="scenario-tag"><span>${window.CCP_CART.escapeHtml(s.name)}</span><span>${s.id === selectedScenario ? '✓ محدد' : 'اختيار'}</span></span>
          <span class="scenario-price">${fmt(s.total)} ${res.currency}</span>
          ${subSplit}
          <span class="scenario-desc">${window.CCP_CART.escapeHtml(s.desc)}</span>
        </button>`;
      }).join('');
      scWrap.querySelectorAll('[data-sc-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedScenario = btn.getAttribute('data-sc-id');
          computeAndRender();
        });
      });

      const tbody = document.getElementById('boqRowsBody');
      tbody.innerHTML = res.rows.map(r => {
        const badge = r.costGroup
          ? `<span class="group-pill ${r.costGroup === 'مواد' ? 'grp-mat' : 'grp-lab'}">${window.CCP_CART.escapeHtml(r.costGroup)}</span> `
          : '';
        return `
        <tr>
          <td>${badge}${window.CCP_CART.escapeHtml(r.item)}</td>
          <td>${fmt(r.qty, r.qty < 10 ? 2 : 1)}</td>
          <td>${window.CCP_CART.escapeHtml(r.unit)}</td>
          <td>${fmt(r.unitPrice, r.unitPrice < 10 ? 2 : 0)}</td>
          <td><strong>${fmt(r.total)} ${res.currency}</strong></td>
        </tr>`;
      }).join('') + `
        <tr><td colspan="4">المجموع الأساسي قبل الهالك (سيناريو متوسط)</td><td>${fmt(res.baseSubtotal)} ${res.currency}</td></tr>
        <tr><td colspan="4">احتياطي / هالك (${res.wastePct}%)</td><td>${fmt(res.wasteExtra)} ${res.currency}</td></tr>
        <tr class="total-row"><td colspan="4">إجمالي السيناريو المحدد (${activeSc.name})</td><td>${fmt(activeSc.total)} ${res.currency}</td></tr>
      `;
    }

    // ربط المدخلات — قاعدة صارمة: إفراغ الحقل يبقى '' ويُحسب كـ 0 ولا يُعاد ملؤه تلقائياً
    calc.fields.forEach(f => {
      const el = document.getElementById('inp_' + f.key);
      if (!el) return;
      const onChange = () => {
        if (f.type === 'number') {
          inputValues[f.key] = el.value === '' ? '' : Number(el.value);
        } else {
          inputValues[f.key] = el.value;
        }
        saveInputs(inputValues);
        updateConditionalFields();
        computeAndRender();
      };
      el.addEventListener('input', onChange);
      el.addEventListener('change', onChange);
    });

    if (wasteInput) {
      wasteInput.addEventListener('input', () => {
        inputValues._wastePct = Number(wasteInput.value || 0);
        if (wasteValEl) wasteValEl.textContent = `${inputValues._wastePct}%`;
        saveInputs(inputValues);
        computeAndRender();
      });
    }

    // شريط الأزرار الموحد الـ 6
    if (clearFieldsBtn) {
      clearFieldsBtn.addEventListener('click', () => {
        calc.fields.forEach(f => {
          if (f.type === 'number') inputValues[f.key] = '';
        });
        inputValues._wastePct = 0;
        inputValues._cleared = true;
        saveInputs(inputValues);
        syncFormFromState();
        computeAndRender();
        window.CCP_CART.showToast('تم إفراغ الحقول وتصفير النتائج');
      });
    }

    if (autoFillBtn) {
      autoFillBtn.addEventListener('click', () => {
        const preset = calc.samplePreset || {};
        calc.fields.forEach(f => {
          inputValues[f.key] = preset[f.key] !== undefined ? preset[f.key] : f.default;
        });
        inputValues._wastePct = preset._wastePct !== undefined ? preset._wastePct : (calc.defaultWaste || 0);
        inputValues._cleared = false;
        saveInputs(inputValues);
        syncFormFromState();
        computeAndRender();
        window.CCP_CART.showToast('تم ملء مثال عملي توضيحي بنجاح ✨');
      });
    }

    if (calculateNowBtn) {
      calculateNowBtn.addEventListener('click', () => {
        computeAndRender();
        if (resultsPanel) {
          resultsPanel.classList.remove('pulse-result');
          void resultsPanel.offsetWidth;
          resultsPanel.classList.add('pulse-result');
          if (window.innerWidth <= 1024) {
            resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
        window.CCP_CART.showToast('تم تحديث الحسابات والمقايسة ✅');
      });
    }

    if (resetInputsBtn) {
      resetInputsBtn.addEventListener('click', () => {
        inputValues = buildDefaultState();
        saveInputs(inputValues);
        syncFormFromState();
        computeAndRender();
        window.CCP_CART.showToast('تمت إعادة ضبط القيم الافتراضية');
      });
    }

    if (resetPricesBtn) {
      resetPricesBtn.addEventListener('click', () => {
        resetCustomPrices(window.CCP_CART.getProfileId());
        renderPriceInputs();
        computeAndRender();
        window.CCP_CART.showToast('تمت استعادة الأسعار الافتراضية للمنطقة');
      });
    }

    // استقبال الأبعاد من وحدة المعاينة البصرية (مباشرة أو عبر الرابط)
    function applyExternalDims({ length, width, area }) {
      const dm = calc.dimensionMap || {};
      const L = Number(length);
      const W = Number(width);
      const A = Number(area);
      let updated = false;
      if (dm.modeKey && dm.dimsVal && Number.isFinite(L) && L > 0 && Number.isFinite(W) && W > 0) {
        inputValues[dm.modeKey] = dm.dimsVal;
      }
      if (dm.length && Number.isFinite(L) && L > 0) { inputValues[dm.length] = L; updated = true; }
      if (dm.width && Number.isFinite(W) && W > 0) { inputValues[dm.width] = W; updated = true; }
      if (!updated && dm.area && Number.isFinite(A) && A > 0) {
        if (dm.modeKey && dm.directVal) inputValues[dm.modeKey] = dm.directVal;
        inputValues[dm.area] = A;
        updated = true;
      }
      if (updated) {
        inputValues._cleared = false;
        saveInputs(inputValues);
        syncFormFromState();
        computeAndRender();
      }
    }

    document.addEventListener('ccp:visual-apply-dims', (e) => applyExternalDims(e.detail || {}));

    const params = new URLSearchParams(window.location.search);
    if (params.has('viL') || params.has('viW') || params.has('viArea')) {
      applyExternalDims({
        length: params.get('viL'),
        width: params.get('viW'),
        area: params.get('viArea')
      });
      window.CCP_CART.showToast('تم استيراد الأبعاد من وحدة المعاينة البصرية ✅');
    }

    // إضافة للمقايسة / طباعة / واتساب / نسخ
    document.getElementById('addToCartBtn').addEventListener('click', () => {
      if (!lastResult) return;
      const prof = window.CCP_CART.getActiveProfile();
      const sc = lastResult.scenarios.find(s => s.id === selectedScenario) || lastResult.scenarios[1];
      window.CCP_CART.addItem({
        calcId: calc.id,
        title: calc.shortTitle,
        scenarioName: sc.name,
        quantityNote: lastResult.quantityNote,
        total: sc.total,
        currency: lastResult.currency,
        profileLabel: prof.label
      });
    });

    document.getElementById('printSingleBtn').addEventListener('click', () => {
      document.body.classList.remove('printing-cart', 'printing-visual');
      document.body.classList.add('printing-single');
      setTimeout(() => {
        window.print();
        setTimeout(() => document.body.classList.remove('printing-single'), 600);
      }, 100);
    });

    function buildSingleText() {
      if (!lastResult) return '';
      const sc = lastResult.scenarios.find(s => s.id === selectedScenario) || lastResult.scenarios[1];
      const fmt = window.CCP_ENGINE.fmt;
      const splitLine = (sc.materialsTotal != null && sc.laborTotal != null)
        ? `المواد: ${fmt(sc.materialsTotal)} | المصنعية: ${fmt(sc.laborTotal)} ${lastResult.currency}`
        : '';
      return [
        `📐 ${calc.title}`,
        `المنطقة / العملة: ${lastResult.profileLabel} (${lastResult.currency})`,
        `الكمية: ${lastResult.quantityNote}`,
        `السيناريو المحدد: ${sc.name} — الإجمالي التقديري: ${fmt(sc.total)} ${lastResult.currency}`,
        splitLine,
        `مقارنة: اقتصادي ${fmt(lastResult.scenarios[0].total)} | متوسط ${fmt(lastResult.scenarios[1].total)} | فاخر ${fmt(lastResult.scenarios[2].total)} ${lastResult.currency}`,
        `احتياطي / هالك: ${lastResult.wastePct}%`,
        'تنويه: الأرقام تقديرية واسترشادية ولا تغني عن المخططات الهندسية والتراخيص.',
        window.location.href
      ].filter(Boolean).join('\n');
    }

    document.getElementById('waSingleBtn').addEventListener('click', () => {
      window.open('https://wa.me/?text=' + encodeURIComponent(buildSingleText()), '_blank', 'noopener');
    });

    document.getElementById('copySingleBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildSingleText());
        window.CCP_CART.showToast('تم نسخ نتيجة الحاسبة');
      } catch {
        window.CCP_CART.showToast('تعذّر النسخ — استخدم زر واتساب أو الطباعة');
      }
    });

    document.addEventListener('ccp:profile-change', () => {
      renderPriceInputs();
      computeAndRender();
    });

    syncFormFromState();
    renderPriceInputs();
    computeAndRender();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCalculatorPage);
  else initCalculatorPage();
})();
