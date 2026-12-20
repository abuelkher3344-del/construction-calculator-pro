/* منطق الصفحة الرئيسية: بحث عربي ذكي فوري (تطبيع الحروف) وتصفية الأقسام */
(function () {
  function normalizeArabic(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // إزالة التشكيل والتطويل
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

  function initHome() {
    const searchInput = document.getElementById('calcSearch');
    const clearBtn = document.getElementById('searchClear');
    const emptyBox = document.getElementById('emptySearch');
    const countEl = document.getElementById('searchResultCount');
    const tabs = document.querySelectorAll('.cat-tab');
    const blocks = document.querySelectorAll('.category-block');
    let activeCat = 'all';

    function applyFilter() {
      const rawQ = searchInput ? searchInput.value : '';
      const qNorm = normalizeArabic(rawQ);
      const tokens = qNorm ? qNorm.split(' ').filter(Boolean) : [];
      if (clearBtn) clearBtn.classList.toggle('visible', rawQ.trim().length > 0);
      let totalVisible = 0;

      blocks.forEach(block => {
        const catId = block.getAttribute('data-cat');
        const catMatch = activeCat === 'all' || catId === activeCat;
        const cards = block.querySelectorAll('.calc-card');
        let blockVisible = 0;

        cards.forEach(card => {
          const rawHay = [
            card.getAttribute('data-search') || '',
            card.textContent || ''
          ].join(' ');
          const hay = normalizeArabic(rawHay);
          const qMatch = tokens.length === 0 || tokens.every(tk => tokenMatches(hay, tk));
          const show = catMatch && qMatch;
          card.style.display = show ? '' : 'none';
          if (show) { blockVisible++; totalVisible++; }
        });

        block.style.display = blockVisible > 0 ? '' : 'none';
      });

      if (countEl) {
        if (tokens.length > 0 || activeCat !== 'all') {
          countEl.textContent = `عرض ${totalVisible} حاسبة مطابقة`;
          countEl.style.display = 'inline-flex';
        } else {
          countEl.textContent = `جميع الحاسبات المتاحة: ${totalVisible}`;
          countEl.style.display = 'inline-flex';
        }
      }

      if (emptyBox) emptyBox.classList.toggle('visible', totalVisible === 0);
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }
    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchInput.focus();
        applyFilter();
      });
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeCat = tab.getAttribute('data-cat-tab');
        applyFilter();
      });
    });

    document.querySelectorAll('.quick-tag').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!searchInput) return;
        searchInput.value = btn.getAttribute('data-query') || '';
        activeCat = 'all';
        tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-cat-tab') === 'all'));
        applyFilter();
        const catalog = document.getElementById('catalog');
        if (catalog) catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    applyFilter();
  }

  window.CCP_SEARCH = { normalizeArabic, tokenMatches };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHome);
  else initHome();
})();
