/* منطق صفحات الحاسبات المستقلة: حساب فوري، أسعار مخصصة، 3 سيناريوهات، هالك، وسلة المقايسة */
(function () {
  function initCalculatorPage() {
    const root = document.getElementById('calcApp');
    if (!root || !window.CCP_DATA || !window.CCP_ENGINE || !window.CCP_CART) return;

    const calcId = root.getAttribute('data-calc-id');
    const calc = window.CCP_DATA.CALCULATORS.find(c => c.id === calcId);
    if (!calc) return;

    const STATE_KEY = 'ccp_inputs_' + calcId;
    const PRICE_KEY_PREFIX = 'ccp_prices_' + calcId + '_';

    let selectedScenario = 'mid';
    let lastResult = null;

    function loadInputs() {
      const defaults = {};
      calc.fields.forEach(f => { defaults[f.key] = f.default; });
      defaults._wastePct = calc.defaultWaste || 0;
      try {
        const saved = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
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

    const inputsContainer = document.getElementById('calcInputsForm');
    const wasteInput = document.getElementById('wasteSlider');
    const wasteValEl = document.getElementById('wasteVal');
    const pricesGrid = document.getElementById('customPricesGrid');
    const resetPricesBtn = document.getElementById('resetPricesBtn');
    const resetInputsBtn = document.getElementById('resetInputsBtn');

    // Sync initial form controls
    function syncFormFromState() {
      calc.fields.forEach(f => {
        const el = document.getElementById('inp_' + f.key);
        if (el) el.value = inputValues[f.key];
      });
      if (wasteInput) wasteInput.value = inputValues._wastePct;
      if (wasteValEl) wasteValEl.textContent = `${inputValues._wastePct}%`;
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
          const v = Number(inp.value);
          if (Number.isFinite(v) && v >= 0) map[inp.getAttribute('data-price-key')] = v;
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
      const res = window.CCP_ENGINE.calculate(calcId, inputValues, prof, inputValues._wastePct, custom);
      lastResult = res;

      const activeSc = res.scenarios.find(s => s.id === selectedScenario) || res.scenarios[1];
      const fmt = window.CCP_ENGINE.fmt;

      // Main active total
      document.getElementById('activeTotalValue').textContent = `${fmt(activeSc.total)} ${res.currency}`;
      document.getElementById('activeTotalLabel').textContent = `التكلفة التقديرية — سيناريو ${activeSc.name}`;
      document.getElementById('activeTotalSub').textContent = `${prof.label} • شامل احتياطي/هالك ${res.wastePct}% (${fmt(res.wasteExtra * activeSc.multiplier)} ${res.currency})`;

      // KPIs
      document.getElementById('kpisGrid').innerHTML = res.kpis.map(k => `
        <div class="kpi-card">
          <div class="kpi-label">${window.CCP_CART.escapeHtml(k.label)}</div>
          <div class="kpi-value">${window.CCP_CART.escapeHtml(k.value)}</div>
          <div class="kpi-sub">${window.CCP_CART.escapeHtml(k.sub || '')}</div>
        </div>
      `).join('');

      // 3 Scenarios
      const scWrap = document.getElementById('scenariosGrid');
      scWrap.innerHTML = res.scenarios.map(s => `
        <button type="button" class="scenario-card ${s.id === selectedScenario ? 'selected' : ''}" data-sc-id="${s.id}">
          <span class="scenario-tag"><span>${window.CCP_CART.escapeHtml(s.name)}</span><span>${s.id === selectedScenario ? '✓ محدد' : 'اختيار'}</span></span>
          <span class="scenario-price">${fmt(s.total)} ${res.currency}</span>
          <span class="scenario-desc">${window.CCP_CART.escapeHtml(s.desc)}</span>
        </button>
      `).join('');
      scWrap.querySelectorAll('[data-sc-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedScenario = btn.getAttribute('data-sc-id');
          computeAndRender();
        });
      });

      // Breakdown table
      const tbody = document.getElementById('boqRowsBody');
      tbody.innerHTML = res.rows.map(r => `
        <tr>
          <td>${window.CCP_CART.escapeHtml(r.item)}</td>
          <td>${fmt(r.qty, r.qty < 10 ? 2 : 1)}</td>
          <td>${window.CCP_CART.escapeHtml(r.unit)}</td>
          <td>${fmt(r.unitPrice, r.unitPrice < 10 ? 2 : 0)}</td>
          <td><strong>${fmt(r.total)} ${res.currency}</strong></td>
        </tr>
      `).join('') + `
        <tr><td colspan="4">المجموع الأساسي قبل الهالك (سيناريو متوسط)</td><td>${fmt(res.baseSubtotal)} ${res.currency}</td></tr>
        <tr><td colspan="4">احتياطي / هالك (${res.wastePct}%)</td><td>${fmt(res.wasteExtra)} ${res.currency}</td></tr>
        <tr class="total-row"><td colspan="4">إجمالي السيناريو المحدد (${activeSc.name})</td><td>${fmt(activeSc.total)} ${res.currency}</td></tr>
      `;
    }

    // Bind inputs
    calc.fields.forEach(f => {
      const el = document.getElementById('inp_' + f.key);
      if (!el) return;
      el.addEventListener('input', () => {
        inputValues[f.key] = f.type === 'number' ? Number(el.value) : el.value;
        saveInputs(inputValues);
        updateConditionalFields();
        computeAndRender();
      });
      el.addEventListener('change', () => {
        inputValues[f.key] = f.type === 'number' ? Number(el.value) : el.value;
        saveInputs(inputValues);
        updateConditionalFields();
        computeAndRender();
      });
    });

    if (wasteInput) {
      wasteInput.addEventListener('input', () => {
        inputValues._wastePct = Number(wasteInput.value);
        if (wasteValEl) wasteValEl.textContent = `${inputValues._wastePct}%`;
        saveInputs(inputValues);
        computeAndRender();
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

    if (resetInputsBtn) {
      resetInputsBtn.addEventListener('click', () => {
        calc.fields.forEach(f => { inputValues[f.key] = f.default; });
        inputValues._wastePct = calc.defaultWaste || 0;
        saveInputs(inputValues);
        syncFormFromState();
        computeAndRender();
        window.CCP_CART.showToast('تمت إعادة ضبط المدخلات الافتراضية');
      });
    }

    // Actions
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
      document.body.classList.remove('printing-cart');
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
      return [
        `📐 ${calc.title}`,
        `المنطقة / العملة: ${lastResult.profileLabel} (${lastResult.currency})`,
        `الكمية: ${lastResult.quantityNote}`,
        `السيناريو المحدد: ${sc.name} — الإجمالي التقديري: ${fmt(sc.total)} ${lastResult.currency}`,
        `مقارنة: اقتصادي ${fmt(lastResult.scenarios[0].total)} | متوسط ${fmt(lastResult.scenarios[1].total)} | فاخر ${fmt(lastResult.scenarios[2].total)} ${lastResult.currency}`,
        `احتياطي / هالك: ${lastResult.wastePct}%`,
        'تنويه: الأرقام تقديرية واسترشادية ولا تغني عن المخططات الهندسية والتراخيص.',
        window.location.href
      ].join('\n');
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
