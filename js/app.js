/* منطق الصفحة الرئيسية: بحث فوري وتصفية الأقسام */
(function () {
  function initHome() {
    const searchInput = document.getElementById('calcSearch');
    const clearBtn = document.getElementById('searchClear');
    const emptyBox = document.getElementById('emptySearch');
    const tabs = document.querySelectorAll('.cat-tab');
    const blocks = document.querySelectorAll('.category-block');
    let activeCat = 'all';

    function applyFilter() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      if (clearBtn) clearBtn.classList.toggle('visible', q.length > 0);
      let totalVisible = 0;

      blocks.forEach(block => {
        const catId = block.getAttribute('data-cat');
        const catMatch = activeCat === 'all' || catId === activeCat;
        const cards = block.querySelectorAll('.calc-card');
        let blockVisible = 0;

        cards.forEach(card => {
          const hay = (card.getAttribute('data-search') || '').toLowerCase();
          const show = catMatch && (!q || hay.includes(q));
          card.style.display = show ? '' : 'none';
          if (show) { blockVisible++; totalVisible++; }
        });

        block.style.display = blockVisible > 0 ? '' : 'none';
      });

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
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHome);
  else initHome();
})();
