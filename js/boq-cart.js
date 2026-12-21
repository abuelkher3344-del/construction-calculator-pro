/* إدارة الوضع الليلي/النهاري، القائمة المنسدلة الشاملة، LocalStorage، سلة المقايسة (BOQ Cart)، والطباعة وواتساب */
(function () {
  const KEY_CART = 'ccp_boq_cart_v1';
  const KEY_META = 'ccp_boq_meta_v1';
  const KEY_PROFILE = 'ccp_profile_v1';
  const KEY_THEME = 'ccp_theme_v1';

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function saveJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  /* ====== الوضع الليلي / النهاري ====== */
  function getTheme() {
    try {
      const saved = localStorage.getItem(KEY_THEME);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return 'light';
  }
  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(KEY_THEME, t); } catch {}
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.setAttribute('aria-pressed', String(t === 'dark'));
      btn.innerHTML = t === 'dark' ? '☀️ <span>نهاري</span>' : '🌙 <span>ليلي</span>';
      btn.title = t === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي';
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', t === 'dark' ? '#09111d' : '#0f1f33');
  }
  function toggleTheme() {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  /* ====== المنطقة والعملة ====== */
  function getProfileId() {
    try {
      const saved = localStorage.getItem(KEY_PROFILE);
      if (saved && window.CCP_PROFILES && window.CCP_PROFILES.PROFILES[saved]) return saved;
    } catch {}
    return (window.CCP_PROFILES && window.CCP_PROFILES.DEFAULT_PROFILE) || 'eg-gov';
  }
  function setProfileId(id) {
    if (window.CCP_PROFILES && window.CCP_PROFILES.PROFILES[id]) {
      try { localStorage.setItem(KEY_PROFILE, id); } catch {}
      document.dispatchEvent(new CustomEvent('ccp:profile-change', { detail: { id } }));
      renderProfileBars();
      renderCartUI();
    }
  }
  function getActiveProfile() {
    const id = getProfileId();
    return window.CCP_PROFILES.PROFILES[id];
  }

  /* ====== سلة المقايسة ====== */
  function getCart() { return loadJson(KEY_CART, []); }
  function saveCart(items) { saveJson(KEY_CART, items); renderCartUI(); }
  function getMeta() {
    return loadJson(KEY_META, { projectName: '', clientName: '', reservePct: 5 });
  }
  function saveMeta(meta) { saveJson(KEY_META, meta); }

  function addItem(item) {
    const items = getCart();
    items.push(Object.assign({ uid: Date.now() + '-' + Math.random().toString(36).slice(2, 6), addedAt: new Date().toISOString().slice(0, 10) }, item));
    saveCart(items);
    showToast('تمت إضافة البند إلى سلة المقايسة ✅');
  }
  function removeItem(uid) {
    saveCart(getCart().filter(i => i.uid !== uid));
  }
  function clearCart() {
    saveCart([]);
    showToast('تم تفريغ سلة المقايسة');
  }

  function fmtNum(v) {
    return Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function showToast(msg) {
    let el = document.getElementById('ccpToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ccpToast';
      el.className = 'toast no-print';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function buildWhatsappText() {
    const items = getCart();
    const meta = getMeta();
    const prof = getActiveProfile();
    const lines = [
      '📋 مقايسة مبدئية — حاسبات البناء والتشطيب (حاسبة المقاول)',
      meta.projectName ? `المشروع: ${meta.projectName}` : '',
      meta.clientName ? `العميل / المقاول: ${meta.clientName}` : '',
      `المنطقة / العملة: ${prof.label} (${prof.currency})`,
      '-----------------------------'
    ].filter(Boolean);

    let sub = 0;
    items.forEach((it, idx) => {
      sub += Number(it.total || 0);
      lines.push(`${idx + 1}) ${it.title} [${it.scenarioName}] — ${it.quantityNote || ''}: ${fmtNum(it.total)} ${it.currency || prof.currency}`);
    });
    const reserve = Math.round(sub * (Number(meta.reservePct || 0) / 100));
    lines.push('-----------------------------');
    lines.push(`المجموع الفرعي: ${fmtNum(sub)} ${prof.currency}`);
    if (reserve > 0) lines.push(`احتياطي عام (${meta.reservePct}%): ${fmtNum(reserve)} ${prof.currency}`);
    lines.push(`الإجمالي التقديري: ${fmtNum(sub + reserve)} ${prof.currency}`);
    lines.push('');
    lines.push('تنويه: جميع الأرقام تقديرية واسترشادية ولا تغني عن المخططات الهندسية والتراخيص.');
    lines.push('https://abuelkher3344-del.github.io/construction-calculator-pro/');
    return lines.join('\n');
  }

  function renderProfileBars() {
    const activeId = getProfileId();
    document.querySelectorAll('[data-profile-pill]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-profile-pill') === activeId);
    });
  }

  function ensureDrawerMarkup() {
    if (document.getElementById('boqDrawer')) return;
    const html = `
      <button type="button" class="cart-fab no-print" id="cartFab" aria-label="فتح سلة المقايسة">
        <span>📋 سلة المقايسة</span>
        <span class="cart-badge" id="cartFabCount">0</span>
      </button>
      <div class="drawer-backdrop no-print" id="drawerBackdrop"></div>
      <aside class="cart-drawer no-print" id="boqDrawer" aria-label="سلة المقايسة المبدئية">
        <div class="cart-drawer-head">
          <h3>📋 سلة المقايسة المبدئية (BOQ)</h3>
          <button type="button" class="drawer-close" id="closeBoqDrawer" aria-label="إغلاق السلة">✕</button>
        </div>
        <div class="cart-drawer-body">
          <div class="cart-meta-grid">
            <input type="text" id="boqProjectName" placeholder="اسم المشروع (اختياري)">
            <input type="text" id="boqClientName" placeholder="المالك / المقاول (اختياري)">
          </div>
          <div class="waste-row" style="margin:0 0 14px;">
            <div class="waste-head">
              <span>نسبة احتياطي طوارئ إضافية للمقايسة</span>
              <span class="waste-value" id="boqReserveVal">5%</span>
            </div>
            <input type="range" id="boqReserveInput" min="0" max="20" step="1" value="5">
          </div>
          <div id="boqItemsList"></div>
        </div>
        <div class="cart-drawer-foot">
          <div class="cart-summary-line"><span>عدد البنود</span><strong id="boqCountText">0</strong></div>
          <div class="cart-summary-line"><span>المجموع الفرعي</span><strong id="boqSubText">0</strong></div>
          <div class="cart-summary-line"><span>الاحتياطي العام</span><strong id="boqResText">0</strong></div>
          <div class="cart-summary-line grand"><span>الإجمالي التقديري</span><span id="boqGrandText">0</span></div>
          <div class="cart-foot-actions">
            <button type="button" class="btn btn-navy btn-sm full" id="printCartBtn">🖨️ طباعة / حفظ المقايسة PDF</button>
            <button type="button" class="btn btn-whatsapp btn-sm" id="waCartBtn">💬 مشاركة واتساب</button>
            <button type="button" class="btn btn-secondary btn-sm" id="copyCartBtn">📋 نسخ الملخص</button>
            <button type="button" class="btn btn-danger btn-sm full" id="clearCartBtn">🗑️ تفريغ السلة</button>
          </div>
        </div>
      </aside>
      <section class="print-only" id="boqPrintSheet" aria-hidden="true"></section>
    `;
    document.body.insertAdjacentHTML('beforeend', html);

    const openDrawer = () => {
      document.getElementById('boqDrawer').classList.add('open');
      document.getElementById('drawerBackdrop').classList.add('open');
    };
    const closeDrawer = () => {
      document.getElementById('boqDrawer').classList.remove('open');
      document.getElementById('drawerBackdrop').classList.remove('open');
    };

    document.getElementById('cartFab').addEventListener('click', openDrawer);
    document.getElementById('closeBoqDrawer').addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
    document.querySelectorAll('[data-open-cart]').forEach(btn => btn.addEventListener('click', openDrawer));

    const meta = getMeta();
    const pIn = document.getElementById('boqProjectName');
    const cIn = document.getElementById('boqClientName');
    const rIn = document.getElementById('boqReserveInput');
    pIn.value = meta.projectName || '';
    cIn.value = meta.clientName || '';
    rIn.value = meta.reservePct != null ? meta.reservePct : 5;
    document.getElementById('boqReserveVal').textContent = `${rIn.value}%`;

    const syncMeta = () => {
      saveMeta({ projectName: pIn.value.trim(), clientName: cIn.value.trim(), reservePct: Number(rIn.value || 0) });
      document.getElementById('boqReserveVal').textContent = `${rIn.value}%`;
      renderCartUI();
    };
    pIn.addEventListener('input', syncMeta);
    cIn.addEventListener('input', syncMeta);
    rIn.addEventListener('input', syncMeta);

    document.getElementById('clearCartBtn').addEventListener('click', () => {
      if (getCart().length && confirm('هل تريد تفريغ جميع بنود سلة المقايسة؟')) clearCart();
    });
    document.getElementById('waCartBtn').addEventListener('click', () => {
      if (!getCart().length) return showToast('أضف بنداً واحداً على الأقل أولاً');
      window.open('https://wa.me/?text=' + encodeURIComponent(buildWhatsappText()), '_blank', 'noopener');
    });
    document.getElementById('copyCartBtn').addEventListener('click', async () => {
      if (!getCart().length) return showToast('أضف بنداً واحداً على الأقل أولاً');
      try {
        await navigator.clipboard.writeText(buildWhatsappText());
        showToast('تم نسخ ملخص المقايسة إلى الحافظة');
      } catch {
        showToast('تعذّر النسخ التلقائي — يمكنك استخدام زر واتساب أو الطباعة');
      }
    });
    document.getElementById('printCartBtn').addEventListener('click', () => {
      if (!getCart().length) return showToast('السلة فارغة — أضف بنداً للطباعة');
      renderPrintSheet();
      document.body.classList.remove('printing-single', 'printing-visual');
      document.body.classList.add('printing-cart');
      setTimeout(() => {
        window.print();
        setTimeout(() => document.body.classList.remove('printing-cart'), 600);
      }, 120);
    });
  }

  function renderPrintSheet() {
    const items = getCart();
    const meta = getMeta();
    const prof = getActiveProfile();
    const sub = items.reduce((s, i) => s + Number(i.total || 0), 0);
    const res = Math.round(sub * (Number(meta.reservePct || 0) / 100));
    const grand = sub + res;
    const today = new Date().toLocaleDateString('ar-EG');

    const rowsHtml = items.map((it, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(it.title)}</strong></td>
        <td>${escapeHtml(it.scenarioName || '')}</td>
        <td>${escapeHtml(it.quantityNote || '')}</td>
        <td>${fmtNum(it.total)} ${escapeHtml(it.currency || prof.currency)}</td>
      </tr>
    `).join('');

    document.getElementById('boqPrintSheet').innerHTML = `
      <div class="print-sheet-header">
        <div>
          <h2>مقايسة مبدئية تقديرية — حاسبة المقاول</h2>
          <div>حاسبات البناء والتشطيب • Construction Calculator Pro</div>
        </div>
        <div style="text-align:left; font-size:9.5pt;">التاريخ: ${today}</div>
      </div>
      <div class="print-sheet-meta">
        <div><strong>اسم المشروع:</strong> ${escapeHtml(meta.projectName || 'غير محدد')}</div>
        <div><strong>المالك / المقاول:</strong> ${escapeHtml(meta.clientName || 'غير محدد')}</div>
        <div><strong>المنطقة والعملة:</strong> ${escapeHtml(prof.label)} (${escapeHtml(prof.currency)})</div>
        <div><strong>عدد البنود:</strong> ${items.length}</div>
      </div>
      <table class="boq-table">
        <thead>
          <tr><th>#</th><th>البند الهندسي</th><th>السيناريو</th><th>الكمية / الوصف</th><th>التكلفة التقديرية</th></tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr><td colspan="4"><strong>المجموع الفرعي</strong></td><td><strong>${fmtNum(sub)} ${escapeHtml(prof.currency)}</strong></td></tr>
          <tr><td colspan="4">احتياطي طوارئ عام (${meta.reservePct || 0}%)</td><td>${fmtNum(res)} ${escapeHtml(prof.currency)}</td></tr>
          <tr class="total-row"><td colspan="4">الإجمالي النهائي التقديري</td><td>${fmtNum(grand)} ${escapeHtml(prof.currency)}</td></tr>
        </tbody>
      </table>
      <div class="print-footer-note">
        تنويه مهم: جميع الأرقام والكميات والأسعار تقديرية واسترشادية فقط لأغراض التخطيط المبدئي، ولا تغني عن المخططات الهندسية المعتمدة أو فحوصات التربة أو التراخيص الرسمية.<br>
        محمود أبو الخير — مطوّر التطبيقات والأنظمة الرقمية | https://abuelkher3344-del.github.io/construction-calculator-pro/
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
  }

  function renderCartUI() {
    const items = getCart();
    const meta = getMeta();
    const prof = getActiveProfile();
    const count = items.length;

    document.querySelectorAll('#cartFabCount, #headerCartCount').forEach(el => {
      if (el) el.textContent = String(count);
    });

    const listEl = document.getElementById('boqItemsList');
    if (!listEl) return;

    if (!items.length) {
      listEl.innerHTML = `<div class="cart-empty"><strong>سلة المقايسة فارغة حالياً</strong><p>افتح أي حاسبة واضغط «إضافة للمقايسة» لتجميع بنود مشروعك وطباعتها PDF.</p></div>`;
    } else {
      listEl.innerHTML = items.map(it => `
        <div class="cart-item">
          <div class="cart-item-top">
            <div>
              <div class="cart-item-title">${escapeHtml(it.title)}</div>
              <div class="cart-item-meta">${escapeHtml(it.scenarioName)} • ${escapeHtml(it.quantityNote || '')} • ${escapeHtml(it.profileLabel || '')}</div>
            </div>
            <button type="button" class="cart-remove" data-remove-uid="${escapeHtml(it.uid)}">حذف</button>
          </div>
          <div class="cart-item-price">${fmtNum(it.total)} ${escapeHtml(it.currency || prof.currency)}</div>
        </div>
      `).join('');
      listEl.querySelectorAll('[data-remove-uid]').forEach(btn => {
        btn.addEventListener('click', () => removeItem(btn.getAttribute('data-remove-uid')));
      });
    }

    const sub = items.reduce((s, i) => s + Number(i.total || 0), 0);
    const res = Math.round(sub * (Number(meta.reservePct || 0) / 100));
    const grand = sub + res;

    document.getElementById('boqCountText').textContent = String(count);
    document.getElementById('boqSubText').textContent = `${fmtNum(sub)} ${prof.currency}`;
    document.getElementById('boqResText').textContent = `${fmtNum(res)} ${prof.currency}`;
    document.getElementById('boqGrandText').textContent = `${fmtNum(grand)} ${prof.currency}`;
  }

  function initDropdowns() {
    const ddWrap = document.getElementById('headerCalcDropdown');
    const ddBtn = document.getElementById('headerCalcDropdownBtn');
    if (ddWrap && ddBtn) {
      ddBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = ddWrap.classList.toggle('open');
        ddBtn.setAttribute('aria-expanded', String(isOpen));
      });
      document.addEventListener('click', (e) => {
        if (!ddWrap.contains(e.target)) {
          ddWrap.classList.remove('open');
          ddBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          ddWrap.classList.remove('open');
          ddBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function initCommon() {
    applyTheme(getTheme());

    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    // Menu toggle
    const menuBtn = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    initDropdowns();

    // FAQ accordion
    document.querySelectorAll('.faq-question').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const isOpen = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });

    // Profile pills
    document.querySelectorAll('[data-profile-pill]').forEach(btn => {
      btn.addEventListener('click', () => setProfileId(btn.getAttribute('data-profile-pill')));
    });

    ensureDrawerMarkup();
    renderProfileBars();
    renderCartUI();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        const swPath = window.location.pathname.includes('/calculators/') ? '../sw.js' : './sw.js';
        navigator.serviceWorker.register(swPath).catch(() => {});
      });
    }
  }

  window.CCP_CART = {
    getTheme,
    applyTheme,
    toggleTheme,
    getProfileId,
    setProfileId,
    getActiveProfile,
    getCart,
    addItem,
    removeItem,
    clearCart,
    showToast,
    escapeHtml
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCommon);
  else initCommon();
})();
