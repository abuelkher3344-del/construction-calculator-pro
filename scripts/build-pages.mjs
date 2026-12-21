import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const { CATEGORIES, CALCULATORS_INDEX, SITE_CONFIG } = require(path.join(ROOT, 'js', 'calculators-data.js'));
const { PROFILES, PROFILE_ORDER } = require(path.join(ROOT, 'js', 'profiles-data.js'));

const TODAY = '2026-12-21';
const BASE = SITE_CONFIG.baseUrl;

// Load all 16 independent calculator modules from js/calculators/<id>.js
const MODULES = CALCULATORS_INDEX.map(entry => {
  const modPath = path.join(ROOT, 'js', 'calculators', `${entry.id}.js`);
  if (!fs.existsSync(modPath)) {
    throw new Error(`Missing standalone calculator module: ${modPath}`);
  }
  const mod = require(modPath);
  if (mod.id !== entry.id) {
    throw new Error(`Module ID mismatch in ${modPath}: expected ${entry.id}, got ${mod.id}`);
  }
  return mod;
});

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function renderAntiFoucThemeScript() {
  return `<script>(function(){try{var t=localStorage.getItem('ccp_theme_v1');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();</script>`;
}

function renderProfileBar() {
  const pills = PROFILE_ORDER.map(id => {
    const pr = PROFILES[id];
    return `<button type="button" class="profile-pill" data-profile-pill="${pr.id}">${esc(pr.shortLabel)}</button>`;
  }).join('');
  return `
  <div class="profile-bar no-print" role="region" aria-label="تبديل العملة واللهجة">
    <div class="container profile-bar-inner">
      <div class="profile-bar-label">🌍 المنطقة والعملة واللهجة:</div>
      <div class="profile-pills">${pills}</div>
    </div>
  </div>`;
}

function renderHeaderDropdown(prefix, activeCalcId) {
  const groupsHtml = CATEGORIES.map(cat => {
    const items = MODULES.filter(m => m.category === cat.id);
    const links = items.map(m =>
      `<li><a href="${prefix}calculators/${m.id}.html" class="${m.id === activeCalcId ? 'active' : ''}"><span>${m.icon}</span><span>${m.order}. ${esc(m.shortTitle)}</span></a></li>`
    ).join('');
    return `<div class="nav-dd-group"><h5>${cat.icon} ${esc(cat.name)}</h5><ul>${links}</ul></div>`;
  }).join('');

  return `
  <div class="nav-dropdown" id="headerCalcDropdown">
    <button type="button" class="nav-dropdown-btn" id="headerCalcDropdownBtn" aria-expanded="false" aria-haspopup="true">
      ☰ جميع الحاسبات (16) ▾
    </button>
    <div class="nav-dropdown-panel" role="menu" aria-label="القائمة الشاملة للحاسبات المستقلة">
      <div class="nav-dd-grid">${groupsHtml}</div>
    </div>
  </div>`;
}

function renderHeader(prefix, activePage, activeCalcId = '') {
  const visualModeAttr = activeCalcId
    ? `data-visual-mode="${esc((MODULES.find(m => m.id === activeCalcId) || {}).visualMode || 'land')}"`
    : '';
  return `
<a class="skip-link" href="#mainContent">الانتقال إلى المحتوى الرئيسي</a>
<header class="site-header no-print">
  <div class="container header-inner">
    <a class="brand" href="${prefix}index.html" aria-label="${esc(SITE_CONFIG.name)}">
      <img class="brand-icon" src="${prefix}assets/icon.svg" alt="شعار حاسبة المقاول" width="42" height="42">
      <div class="brand-text">
        <span class="brand-title">${esc(SITE_CONFIG.name)}</span>
        <span class="brand-sub">16 حاسبة مستقلة • كاميرا وتقييم • مصر/السعودية/عام</span>
      </div>
    </a>

    <nav aria-label="التنقل الرئيسي">
      <ul class="nav-links" id="navLinks">
        <li>${renderHeaderDropdown(prefix, activeCalcId)}</li>
        <li><a href="${prefix}index.html#catalog" class="${activePage === 'home' ? 'active' : ''}">الدليل</a></li>
        <li><a href="${prefix}index.html#sites">مواقعنا</a></li>
        <li><a href="${prefix}privacy.html" class="${activePage === 'privacy' ? 'active' : ''}">الخصوصية</a></li>
      </ul>
    </nav>

    <div class="header-actions">
      <button type="button" class="header-visual-btn" data-open-visual="camera" ${visualModeAttr} aria-label="فتح الكاميرا للتصوير المباشر" title="فتح الكاميرا للتصوير المباشر">
        📷 <span>الكاميرا</span>
      </button>
      <button type="button" class="header-visual-btn" data-open-visual="upload" ${visualModeAttr} aria-label="رفع صورة أو فيديو" title="رفع صورة أو فيديو">
        🖼️ <span>صورة</span>
      </button>
      <a class="header-install-btn" href="https://abuelkher3344-del.github.io/construction-calculator-app/?install=1" aria-label="تثبيت تطبيق حاسبات البناء المستقل" title="تثبيت التطبيق المستقل (16 حاسبة + 3D + كاميرا + أدوات مقاول)">
        📲 <span>تثبيت التطبيق</span>
      </a>
      <button type="button" class="theme-toggle-btn" id="themeToggleBtn" aria-label="تبديل الوضع الليلي والنهاري" aria-pressed="false" title="تبديل الوضع الليلي والنهاري">
        🌙 <span>ليلي</span>
      </button>
      <button type="button" class="cart-toggle-btn" data-open-cart aria-label="فتح سلة المقايسة">
        <span>السلة</span>
        <span class="cart-badge" id="headerCartCount">0</span>
      </button>
      <button class="menu-toggle" id="menuToggle" type="button" aria-label="فتح القائمة" aria-expanded="false">☰</button>
    </div>
  </div>
</header>
${renderProfileBar()}`;
}

function renderFooter(prefix) {
  const catLinks = CATEGORIES.map(c => `<li><a href="${prefix}index.html#cat-${c.id}">${esc(c.icon)} ${esc(c.name)}</a></li>`).join('');
  const sisterLinks = SITE_CONFIG.sisterSites.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('');
  return `
<footer class="site-footer no-print">
  <div class="container">
    <div class="footer-grid">
      <div>
        <div class="footer-brand-row">
          <img src="${prefix}assets/icon.svg" alt="شعار حاسبة المقاول" width="42" height="42">
          <div>
            <strong>${esc(SITE_CONFIG.name)}</strong>
            <span>16 حاسبة هندسية مستقلة • الإصدار ${SITE_CONFIG.version}</span>
          </div>
        </div>
        <p class="footer-about">
          منصة عربية شاملة تضم 16 حاسبة مستقلة تماماً لحساب المساحات والكميات وتقدير تكاليف البناء والتشطيب والمقايسات، مع وحدة معاينة بصرية (كاميرا / صور / فيديو)، وضع ليلي ونهاري، تبديل المناطق والعملات، وسلة مقايسة PDF وواتساب.
        </p>
      </div>

      <div class="footer-col">
        <h4>أقسام الحاسبات</h4>
        <ul class="footer-links">${catLinks}</ul>
      </div>

      <div class="footer-col">
        <h4>مواقعنا وروابط مهمة</h4>
        <ul class="footer-links">
          ${sisterLinks}
          <li><a href="${prefix}index.html#apps">تطبيقاتنا الجاهزة للتحميل</a></li>
          <li><a href="${prefix}privacy.html">سياسة الخصوصية</a></li>
          <li><a href="https://abuelkher3344-del.github.io/privacy-policy.html" target="_blank" rel="noopener noreferrer">سياسة المنظومة وAdSense</a></li>
          <li><a href="https://abuelkher3344-del.github.io/terms.html" target="_blank" rel="noopener noreferrer">الشروط والأحكام</a></li>
          <li><a href="https://abuelkher3344-del.github.io/about.html" target="_blank" rel="noopener noreferrer">من نحن</a></li>
          <li><a href="https://abuelkher3344-del.github.io/contact.html" target="_blank" rel="noopener noreferrer">اتصل بنا</a></li>
          <li><a href="${prefix}sitemap.xml">خريطة الموقع (Sitemap)</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>التواصل والمطوّر</h4>
        <ul class="footer-links">
          <li><a href="mailto:${SITE_CONFIG.email}">${SITE_CONFIG.email}</a></li>
          <li><a href="https://github.com/abuelkher3344-del" target="_blank" rel="noopener noreferrer">حساب GitHub الرسمي</a></li>
          <li><a href="${SITE_CONFIG.repoUrl}" target="_blank" rel="noopener noreferrer">مستودع المشروع على GitHub</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="footer-signature">${esc(SITE_CONFIG.author)}</div>
      <div>© 2026 جميع الحقوق محفوظة — جميع الأرقام والتقييمات البصرية تقديرية واسترشادية فقط ولا تغني عن المخططات الهندسية والتراخيص.</div>
    </div>
  </div>
</footer>`;
}

function renderAdSlot(pos, label) {
  const slotMap = {
    'home-top': 'header',
    'calc-top': 'header',
    'home-mid': 'inContent',
    'calc-mid': 'inContent',
    'home-bottom': 'beforeFooter',
    'calc-bottom': 'beforeFooter'
  };
  const slotKey = slotMap[pos] || 'header';
  return `
<aside class="akt-ad-slot no-print" aria-label="مساحة إعلانية" data-ad-site="construction" data-ad-slot="${slotKey}" data-ad-position="${pos}" data-ads-active="false">
  <span class="akt-ad-slot-label">إعلان | ADVERTISEMENT</span>
  <div class="akt-ad-slot-inner" aria-label="${esc(label)}"></div>
</aside>`;
}

function renderDisclaimer() {
  return `
<div class="disclaimer-banner" role="note">
  <strong>⚠️ إخلاء مسؤولية هندسي ومالي:</strong> جميع النتائج والكميات والأسعار والتقييمات البصرية المعروضة في هذا الموقع هي <strong>أرقام تقديرية واسترشادية فقط</strong> لأغراض التخطيط المبدئي وإعداد المقايسات الأولية، وتختلف فعلياً حسب طبيعة التربة والمنطقة وجودة الخامات وتقلبات السوق. <strong>ولا تغني بأي حال عن المخططات الهندسية المعتمدة، أو تقارير التربة، أو الإشراف الهندسي، أو التراخيص الرسمية.</strong>
</div>`;
}

function renderFaqHtml(faqs) {
  return `<div class="faq-list">${faqs.map((f, i) => `
    <div class="faq-item ${i === 0 ? 'open' : ''}">
      <button type="button" class="faq-question" aria-expanded="${i === 0 ? 'true' : 'false'}">
        <span>${esc(f.q)}</span>
        <span class="faq-chevron" aria-hidden="true">▾</span>
      </button>
      <div class="faq-answer">${esc(f.a)}</div>
    </div>`).join('')}</div>`;
}

function renderHead({ title, desc, canonical, prefix, schemaJson }) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="author" content="${esc(SITE_CONFIG.author)}">
  <meta name="theme-color" content="#0f1f33">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${canonical}">
  ${renderAntiFoucThemeScript()}

  <link rel="icon" type="image/svg+xml" href="${prefix}assets/icon.svg">
  <link rel="icon" type="image/png" sizes="512x512" href="${prefix}assets/icon-512x512.png">
  <link rel="apple-touch-icon" href="${prefix}assets/icon-512x512.png">
  <link rel="manifest" href="${prefix}manifest.webmanifest">

  <meta property="og:type" content="website">
  <meta property="og:locale" content="ar_AR">
  <meta property="og:site_name" content="${esc(SITE_CONFIG.name)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${BASE}assets/og-feature-1200x630.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${BASE}assets/og-feature-1200x630.png">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="${prefix}css/styles.css">
  <link rel="stylesheet" href="${prefix}visual-inspector/visual-inspector.css">
  <link rel="stylesheet" href="${prefix}css/print.css">
  <script type="application/ld+json">${JSON.stringify(schemaJson)}</script>
</head>`;
}

/* ===================== توليد index.html ===================== */
function buildHome() {
  const homeFaqs = [
    { q: 'هل كل حاسبة من الـ 16 مستقلة فعلياً؟', a: 'نعم 100%. لكل حاسبة ملف JavaScript مستقل تماماً داخل js/calculators/ وصفحة HTML مستقلة، بمدخلاتها ومعادلاتها ومخرجاتها الخاصة.' },
    { q: 'كيف تعمل وحدة المعاينة البصرية (الكاميرا / الصور / الفيديو)؟', a: 'تعمل محلياً داخل متصفحك فقط دون رفع أي ملف لأي خادم. تتيح لك التصوير المباشر أو رفع صورة/فيديو ومعايرة القياس بنقطتين، مع زر «تأكيد الأبعاد يدوياً» لإدخال الطول والعرض فوراً.' },
    { q: 'ما فائدة زر «إفراغ الحقول» مقابل «ملء تلقائي»؟', a: '«إفراغ الحقول» يصفّر جميع المدخلات والنتائج ولا يعيد أرقاماً افتراضية تلقائياً أثناء الكتابة، بينما «ملء تلقائي» يضع مثالاً عملياً جاهزاً للشرح بضغطة واحدة.' },
    { q: 'هل تُرسل بياناتي أو مقايساتي إلى أي سيرفر؟', a: 'لا مطلقاً. يعمل الموقع 100% داخل متصفحك (Client-Side) ويُحفظ اختيار المنطقة والوضع الليلي/النهاري والأسعار وسلة المقايسة في LocalStorage فقط.' },
    { q: 'كيف أبدّل العملة والمصطلحات بين مصر والسعودية والعام؟', a: 'في أعلى كل صفحة شريط يضم 6 خيارات: مصر (ريف / محافظات / بندر / القاهرة الكبرى)، السعودية (ر.س)، وعام ($). تتغير العملة والمصطلحات والأسعار فوراً.' },
    { q: 'هل تبقى ورقة الطباعة PDF بيضاء ونظيفة حتى في الوضع الليلي؟', a: 'نعم! تنسيق @media print يجبر ورقة A4 على الخلفية البيضاء والنص الداكن النظيف بدون إعلانات أو قوائم حتى أثناء تفعيل الوضع الليلي.' }
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: SITE_CONFIG.name,
        url: BASE,
        inLanguage: 'ar',
        description: 'منصة عربية مجانية تضم 16 حاسبة هندسية مستقلة تماماً للبناء والتشطيب مع معاينة بصرية بالكاميرا ووضع ليلي/نهاري وطباعة PDF.'
      },
      {
        '@type': 'Organization',
        name: 'أبو الخير للتقنية',
        url: 'https://abuelkher3344-del.github.io/',
        email: `mailto:${SITE_CONFIG.email}`,
        logo: `${BASE}assets/icon-512x512.png`,
        founder: { '@type': 'Person', name: 'محمود أبو الخير', jobTitle: 'مطوّر التطبيقات والأنظمة الرقمية' }
      },
      {
        '@type': 'ItemList',
        name: 'قائمة حاسبات البناء والتشطيب المستقلة (16)',
        numberOfItems: MODULES.length,
        itemListElement: MODULES.map((c, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: c.title,
          url: `${BASE}calculators/${c.id}.html`
        }))
      },
      {
        '@type': 'FAQPage',
        mainEntity: homeFaqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  };

  const tabsHtml = `<button type="button" class="cat-tab active" data-cat-tab="all">جميع الحاسبات (${MODULES.length})</button>` +
    CATEGORIES.map(c => {
      const cnt = MODULES.filter(x => x.category === c.id).length;
      return `<button type="button" class="cat-tab" data-cat-tab="${c.id}">${esc(c.icon)} ${esc(c.name)} (${cnt})</button>`;
    }).join('');

  const catalogHtml = CATEGORIES.map(cat => {
    const items = MODULES.filter(x => x.category === cat.id);
    const cards = items.map(c => `
      <a class="calc-card" href="calculators/${c.id}.html" data-search="${esc(c.title + ' ' + c.shortTitle + ' ' + c.summary + ' ' + c.keywords + ' ' + cat.name + ' ' + c.badge)}">
        <div class="calc-card-top">
          <div class="calc-icon" aria-hidden="true">${c.icon}</div>
          <span class="calc-badge">#${c.order} • ${esc(c.badge)}</span>
        </div>
        <h4>${esc(c.shortTitle)}</h4>
        <p>${esc(c.summary)}</p>
        <div class="calc-card-foot">
          <span>افتح الحاسبة المستقلة</span>
          <span aria-hidden="true">←</span>
        </div>
      </a>`).join('');
    return `
      <div class="category-block" id="cat-${cat.id}" data-cat="${cat.id}">
        <div class="category-head">
          <h3><span>${cat.icon}</span><span>${esc(cat.name)}</span></h3>
          <span class="category-count">${items.length} حاسبات</span>
        </div>
        <div class="calc-grid">${cards}</div>
      </div>`;
  }).join('');

  const sisterHtml = SITE_CONFIG.sisterSites.map(s => `
    <article class="sister-card ${s.style}">
      <span class="sister-kicker">${esc(s.kicker)}</span>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.desc)}</p>
      <div class="sister-url">${s.url}</div>
      <a class="btn btn-sm" href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.cta)} ←</a>
    </article>`).join('');

  const appsHtml = SITE_CONFIG.apps.map(a => `
    <article class="app-promo-card">
      <div class="app-promo-head">
        <h3>${esc(a.name)}</h3>
        <span class="status-badge">متاح ومنشور الآن</span>
      </div>
      <p>${esc(a.desc)}</p>
      <div class="app-promo-actions">
        <a class="btn btn-primary btn-sm" href="${a.url}" target="_blank" rel="noopener noreferrer">فتح التطبيق</a>
        <a class="btn btn-secondary btn-sm" href="${a.info}" target="_blank" rel="noopener noreferrer">صفحة التفاصيل والتحميل</a>
      </div>
    </article>`).join('');

  const html = `${renderHead({
    title: 'حاسبات البناء والتشطيب (حاسبة المقاول) — 16 حاسبة هندسية مستقلة',
    desc: 'منصة عربية مجانية تضم 16 حاسبة مستقلة للبناء والتشطيب (أرض، شقة، حفر، خرسانة، حديد، طوب، محارة، سيراميك، رخام، دهان، جبس، كهرباء، سباكة، واجهة، مصعد، إضاءة وتكييف، عزل، بناء شامل) مع معاينة بصرية ووضع ليلي.',
    canonical: BASE,
    prefix: '',
    schemaJson: schema
  })}
<body>
${renderHeader('', 'home')}
<main id="mainContent">
  <section class="hero">
    <div class="container hero-inner">
      <div class="hero-badge">الإصدار ${SITE_CONFIG.version} • 16 حاسبة مستقلة 100% • معاينة بصرية • وضع ليلي/نهاري</div>
      <h1>حاسبات البناء والتشطيب <span>(حاسبة المقاول)</span></h1>
      <p class="hero-subtitle">
        لكل بند <strong>ملفه المستقل ومدخلاته ومعادلاته ونتائجه الخاصة</strong> — مع وحدة معاينة بصرية بالكاميرا والصور والفيديو، تخصيص عميق لأسعار <strong>مصر والسعودية وعام</strong>، فصل المواد والمصنعية، وطباعة A4 PDF نظيفة.
      </p>

      <div class="hero-search-wrap">
        <div class="search-box">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input type="search" id="calcSearch" placeholder="ابحث فوراً (أرض، شقة، خرسانة، حديد، طوب، محارة، سيراميك، رخام، دهان، جبس، كهرباء، سباكة، مصعد، عزل)..." aria-label="البحث عن حاسبة">
          <button type="button" class="search-clear" id="searchClear" aria-label="مسح البحث">✕</button>
        </div>
      </div>

      <div class="quick-tags" aria-label="بحث سريع">
        <button type="button" class="quick-tag" data-query="أرض">أرض / قيراط</button>
        <button type="button" class="quick-tag" data-query="شقة">شقة وغرفة وصالة</button>
        <button type="button" class="quick-tag" data-query="خرسانة">خرسانة وحفر</button>
        <button type="button" class="quick-tag" data-query="حديد">حديد وأسمنت</button>
        <button type="button" class="quick-tag" data-query="طوب">طوب وبلوك</button>
        <button type="button" class="quick-tag" data-query="محارة">محارة ولياسة</button>
        <button type="button" class="quick-tag" data-query="سيراميك">سيراميك وبورسلان</button>
        <button type="button" class="quick-tag" data-query="رخام">رخام وجرانيت</button>
        <button type="button" class="quick-tag" data-query="دهان">دهان وجبس</button>
        <button type="button" class="quick-tag" data-query="كهرباء">كهرباء</button>
        <button type="button" class="quick-tag" data-query="سباكة">سباكة وخزانات</button>
        <button type="button" class="quick-tag" data-query="واجهة">واجهات</button>
        <button type="button" class="quick-tag" data-query="مصعد">مصاعد</button>
        <button type="button" class="quick-tag" data-query="إضاءة">إضاءة وتكييف</button>
        <button type="button" class="quick-tag" data-query="عزل">عزل مائي وحراري</button>
      </div>

      <div class="hero-stats">
        <div class="stat-card"><div class="stat-value">16 حاسبة</div><div class="stat-label">ملف مستقل ومعادلات خاصة</div></div>
        <div class="stat-card"><div class="stat-value">كاميرا / صور</div><div class="stat-label">معاينة بصرية وتأكيد يدوي</div></div>
        <div class="stat-card"><div class="stat-value">6 مناطق</div><div class="stat-label">مصر (4) • السعودية • عام</div></div>
        <div class="stat-card"><div class="stat-value">BOQ &amp; PDF</div><div class="stat-label">مواد/مصنعية • ليلي/نهاري</div></div>
      </div>

      <div style="margin-top:16px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
        <a class="btn btn-primary" href="https://abuelkher3344-del.github.io/construction-calculator-app/?install=1">📲 تثبيت التطبيق المستقل (16 حاسبة + 1–4 أدوار + استوديو 3D)</a>
        <a class="btn btn-teal" href="https://abuelkher3344-del.github.io/construction-calculator-app/">🚀 فتح التطبيق مباشرة</a>
      </div>
    </div>
  </section>

  <div class="container">
    ${renderDisclaimer()}

    <section class="visual-banner no-print" aria-label="وحدة المعاينة البصرية والتقييم الذكي">
      <div>
        <h3>📷 وحدة المعاينة البصرية والتقييم الذكي (أرض • واجهة • شقة • كهرباء)</h3>
        <p>صوّر مباشرة بالكاميرا أو ارفع صورة أو فيديو للمعايرة وحساب الأبعاد الأولية، أو أدخل الطول والعرض يدوياً، مع تصدير فوري لسلة المقايسة وPDF وواتساب. <strong>(تقييم استرشادي أولي — محلي 100% على جهازك)</strong></p>
      </div>
      <div class="visual-banner-actions">
        <button type="button" class="btn btn-primary btn-sm" data-open-visual="camera">📷 فتح الكاميرا للتصوير المباشر</button>
        <button type="button" class="btn btn-teal btn-sm" data-open-visual="upload">🖼️ رفع صورة / فيديو</button>
        <button type="button" class="btn btn-secondary btn-sm" data-open-visual="manual">✍️ تأكيد الأبعاد يدوياً</button>
      </div>
    </section>

    ${renderAdSlot('home-top', 'مساحة إعلانية علوية نظيفة (Google AdSense)')}
  </div>

  <section class="section" id="catalog">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">دليل الحاسبات المستقلة</span>
          <h2 class="section-title">جميع حاسبات البناء والتشطيب (16 حاسبة مستقلة)</h2>
          <p class="section-desc">كل بطاقة تفتح صفحة مستقلة بملفها ومعادلاتها وشريط الأزرار الموحد (إفراغ / ملء تلقائي / احسب / إضافة للمقايسة / إعادة ضبط / كاميرا).</p>
        </div>
      </div>
      <div class="search-status-row">
        <div class="cat-tabs" role="tablist" aria-label="تصفية الأقسام">${tabsHtml}</div>
        <span class="search-count-pill" id="searchResultCount">جميع الحاسبات المتاحة: 16</span>
      </div>
      ${catalogHtml}
      <div class="empty-search" id="emptySearch">لم يتم العثور على حاسبة مطابقة لبحثك. جرّب كلمات مثل «أرض»، «خرسانة»، «رخام»، «عزل»، أو «كهرباء».</div>
    </div>
  </section>

  <section class="section" style="background:var(--surface); border-top:1px solid var(--border); border-bottom:1px solid var(--border);">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">تطوير شامل v2.0.0</span>
          <h2 class="section-title">لماذا حاسبة المقاول؟</h2>
        </div>
      </div>
      <div class="features-strip">
        <div class="feature-box">
          <div class="feature-box-icon">🧩</div>
          <h3>استقلالية تامة (16 ملفاً)</h3>
          <p>كل بند له ملف JS مستقل ومدخلاته ومعادلاته ونتائجه الخاصة — لا يوجد قالب مكرر أو إعادة توجيه لحاسبة واحدة.</p>
        </div>
        <div class="feature-box">
          <div class="feature-box-icon">📷</div>
          <h3>معاينة بصرية ومعايرة</h3>
          <p>كاميرا مباشرة ورفع صور/فيديو ومعايرة بنقطتين وزر «تأكيد الأبعاد يدوياً» ضمن مجلد مستقل جاهز للنقل لأندرويد.</p>
        </div>
        <div class="feature-box">
          <div class="feature-box-icon">🌓</div>
          <h3>وضع ليلي/نهاري + مناطق</h3>
          <p>تبديل محفوظ تلقائياً مع 6 ملفات تسعير (مصر ريف/محافظات/بندر/القاهرة، السعودية، عام) وتعديل يدوي للأسعار.</p>
        </div>
        <div class="feature-box">
          <div class="feature-box-icon">🖨️</div>
          <h3>مواد/مصنعية + A4 PDF</h3>
          <p>فصل واضح بين المواد والمصنعية في التكلفة الشاملة، وسلة مقايسة تطبع ورقة A4 بيضاء نظيفة حتى في الوضع الليلي.</p>
        </div>
      </div>
    </div>
  </section>

  <div class="container">
    ${renderAdSlot('home-mid', 'مساحة إعلانية وسطية نظيفة (Google AdSense)')}
  </div>

  <section class="section" id="sites">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">شبكة مواقعنا الرسمية</span>
          <h2 class="section-title">مواقع شقيقة تكمل احتياجك</h2>
          <p class="section-desc">روابط مباشرة لبوابة أبو الخير للتقنية وخدمات نقل العفش وصانع العقود والنماذج الرسمية.</p>
        </div>
      </div>
      <div class="sister-grid">${sisterHtml}</div>
    </div>
  </section>

  <section class="section" id="apps" style="background:var(--surface); border-top:1px solid var(--border); border-bottom:1px solid var(--border);">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">منظومة أبو الخير للتقنية</span>
          <h2 class="section-title">تطبيقاتنا الجاهزة للتحميل والفتح المباشر</h2>
          <p class="section-desc">تطبيقات عربية عملية للأعمال والفواتير والمسح الضوئي والقرآن الكريم والتعليم.</p>
        </div>
        <a class="btn btn-secondary btn-sm" href="https://abuelkher3344-del.github.io/#apps" target="_blank" rel="noopener noreferrer">عرض جميع التطبيقات ←</a>
      </div>
      <div class="apps-notice">
        التزاماً بالشفافية والمصداقية: نعرض هنا فقط التطبيقات المنشورة والجاهزة للفتح والتنزيل حالياً، ولا نُدرج أي تطبيق ما زال قيد التجهيز.
      </div>
      <div class="apps-grid">${appsHtml}</div>
    </div>
  </section>

  <section class="section faq-section" id="faq">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">إجابات واضحة</span>
          <h2 class="section-title">الأسئلة الشائعة</h2>
        </div>
      </div>
      ${renderFaqHtml(homeFaqs)}
    </div>
  </section>

  <div class="container">
    ${renderAdSlot('home-bottom', 'مساحة إعلانية سفلية نظيفة (Google AdSense)')}
  </div>
</main>
${renderFooter('')}
<script src="js/profiles-data.js" defer></script>
<script src="js/calculators-data.js" defer></script>
<script src="js/boq-cart.js" defer></script>
<script src="visual-inspector/visual-inspector.js" defer></script>
<script src="js/app.js" defer></script>
<script src="js/ads-config.js" defer></script>
</body>
</html>`;

  fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
}

/* ===================== توليد صفحات الحاسبات المستقلة الـ 16 ===================== */
function renderFieldControl(f) {
  if (f.type === 'select') {
    const opts = f.options.map(o => `<option value="${esc(o.value)}" ${String(o.value) === String(f.default) ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
    return `
      <div class="field" id="wrap_${f.key}">
        <label for="inp_${f.key}">${esc(f.label)}</label>
        <select id="inp_${f.key}">${opts}</select>
        ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}
      </div>`;
  }
  return `
    <div class="field" id="wrap_${f.key}">
      <label for="inp_${f.key}">${esc(f.label)}</label>
      <input type="number" id="inp_${f.key}" value="${f.default}" placeholder="0" min="${f.min != null ? f.min : 0}" ${f.max != null ? `max="${f.max}"` : ''} step="${f.step != null ? f.step : 'any'}">
      ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}
    </div>`;
}

function renderQuickJumpBar(calc, index) {
  const prev = MODULES[(index - 1 + MODULES.length) % MODULES.length];
  const next = MODULES[(index + 1) % MODULES.length];
  const optGroups = CATEGORIES.map(cat => {
    const items = MODULES.filter(m => m.category === cat.id);
    const opts = items.map(m =>
      `<option value="${m.id}.html" ${m.id === calc.id ? 'selected' : ''}>${m.order}. ${esc(m.shortTitle)}</option>`
    ).join('');
    return `<optgroup label="${esc(cat.icon + ' ' + cat.name)}">${opts}</optgroup>`;
  }).join('');

  return `
  <div class="calc-jump-bar no-print" role="navigation" aria-label="التنقل السريع بين الحاسبات المستقلة">
    <div class="calc-jump-left">
      <label for="calcQuickJump">📂 الانتقال المباشر بين الحاسبات (16):</label>
      <select id="calcQuickJump" class="calc-jump-select">${optGroups}</select>
    </div>
    <div class="calc-jump-nav">
      <a class="btn btn-secondary btn-sm" href="${prev.id}.html" title="${esc(prev.shortTitle)}">→ السابقة</a>
      <a class="btn btn-secondary btn-sm" href="${next.id}.html" title="${esc(next.shortTitle)}">التالية ←</a>
    </div>
  </div>`;
}

function buildCalculatorPage(calc, index) {
  const cat = CATEGORIES.find(c => c.id === calc.category);
  const canonical = `${BASE}calculators/${calc.id}.html`;
  const related = MODULES.filter(c => c.id !== calc.id).sort((a, b) => (a.category === calc.category ? -1 : 1) - (b.category === calc.category ? -1 : 1)).slice(0, 4);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: calc.title,
        url: canonical,
        applicationCategory: 'UtilityApplication',
        operatingSystem: 'All',
        inLanguage: 'ar',
        description: calc.seoDesc,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@type': 'Person', name: 'محمود أبو الخير' }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: BASE },
          { '@type': 'ListItem', position: 2, name: cat.name, item: `${BASE}#cat-${cat.id}` },
          { '@type': 'ListItem', position: 3, name: calc.shortTitle, item: canonical }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: calc.faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  };

  const fieldsHtml = calc.fields.map(renderFieldControl).join('');
  const tipsHtml = calc.tips.map(t => `<li>${esc(t)}</li>`).join('');
  const relatedHtml = related.map(r => `
    <a class="calc-card" href="${r.id}.html">
      <div class="calc-card-top">
        <div class="calc-icon" aria-hidden="true">${r.icon}</div>
        <span class="calc-badge">#${r.order} • ${esc(r.badge)}</span>
      </div>
      <h4>${esc(r.shortTitle)}</h4>
      <div class="calc-card-foot"><span>افتح الحاسبة</span><span aria-hidden="true">←</span></div>
    </a>`).join('');

  const html = `${renderHead({
    title: `${calc.seoTitle} | حاسبة المقاول`,
    desc: calc.seoDesc,
    canonical,
    prefix: '../',
    schemaJson: schema
  })}
<body>
${renderHeader('../', 'calc', calc.id)}

<section class="calc-hero">
  <div class="container">
    <nav class="breadcrumbs no-print" aria-label="مسار التنقل">
      <a href="../index.html">الرئيسية</a><span>/</span>
      <a href="../index.html#cat-${cat.id}">${esc(cat.name)}</a><span>/</span>
      <span>حاسبة #${calc.order}: ${esc(calc.shortTitle)}</span>
    </nav>
    <div class="calc-hero-row">
      <div class="calc-hero-icon" aria-hidden="true">${calc.icon}</div>
      <div>
        <h1>${esc(calc.title)}</h1>
        <p>${esc(calc.summary)}</p>
      </div>
    </div>
  </div>
</section>

<main id="mainContent" class="container">
  <div id="calcApp" data-calc-id="${calc.id}">
    ${renderQuickJumpBar(calc, index)}

    <!-- شريط الأزرار الموحد داخل كل حاسبة (6 أزرار مرتبة) -->
    <div class="calc-action-bar no-print" role="toolbar" aria-label="شريط أدوات الحاسبة الموحد">
      <button type="button" class="btn btn-danger btn-sm" id="clearFieldsBtn">🧹 إفراغ الحقول</button>
      <button type="button" class="btn btn-secondary btn-sm" id="autoFillBtn">✨ ملء تلقائي</button>
      <button type="button" class="btn btn-teal btn-sm" id="calculateNowBtn">🧮 احسب الآن</button>
      <button type="button" class="btn btn-primary btn-sm" id="addToCartBtn">➕ إضافة للمقايسة</button>
      <button type="button" class="btn btn-ghost btn-sm" id="resetInputsBtn">↺ إعادة ضبط</button>
      <button type="button" class="btn btn-navy btn-sm" id="openVisualInspectorBtn" data-open-visual="open" data-visual-mode="${esc(calc.visualMode || 'land')}">📷 كاميرا/صورة</button>
    </div>

    <div class="calc-visual-bar no-print">
      <span>📷 معاينة بصرية سريعة لهذه الحاسبة (استرشادي أولي):</span>
      <button type="button" class="btn btn-primary btn-sm" data-open-visual="camera" data-visual-mode="${esc(calc.visualMode || 'land')}">فتح الكاميرا للتصوير المباشر</button>
      <button type="button" class="btn btn-teal btn-sm" data-open-visual="upload" data-visual-mode="${esc(calc.visualMode || 'land')}">رفع صورة / فيديو</button>
      <button type="button" class="btn btn-secondary btn-sm" data-open-visual="manual" data-visual-mode="${esc(calc.visualMode || 'land')}">تأكيد الأبعاد يدوياً</button>
    </div>

    ${renderDisclaimer()}
    ${renderAdSlot('calc-top', 'مساحة إعلانية أعلى الحاسبة (Google AdSense)')}

    <div class="calc-workspace">
      <!-- عمود المدخلات الخاصة بهذه الحاسبة -->
      <div>
        <section class="panel">
          <h2 class="panel-title">
            <span>⚙️ المدخلات الهندسية الخاصة (${esc(calc.shortTitle)})</span>
            <span class="calc-badge">وحدة مستقلة #${calc.order}</span>
          </h2>
          <form id="calcInputsForm" class="form-grid" onsubmit="return false;">
            ${fieldsHtml}
          </form>

          <div class="waste-row">
            <div class="waste-head">
              <span>نسبة الاحتياطي / الهالك الإضافي</span>
              <span class="waste-value" id="wasteVal">${calc.defaultWaste || 0}%</span>
            </div>
            <input type="range" id="wasteSlider" min="0" max="30" step="1" value="${calc.defaultWaste || 0}" aria-label="نسبة الاحتياطي والهالك">
            <div class="hint" style="font-size:0.75rem; color:var(--text-light); margin-top:4px;">يوصى بـ 5% للخرسانة والحديد، و7–10% للطوب والمحارة والسيراميك والعزل، وحتى 15% للقص المائل.</div>
          </div>

          <details class="prices-details no-print">
            <summary>
              <span>💲 تعديل أسعار الخامات والوحدات يدوياً</span>
              <span id="activeProfileTag" style="font-size:0.78rem; color:var(--teal-dark);"></span>
            </summary>
            <div class="prices-body">
              <div class="price-grid" id="customPricesGrid"></div>
              <button type="button" class="btn btn-secondary btn-sm" id="resetPricesBtn">↺ استعادة أسعار المنطقة الافتراضية</button>
            </div>
          </details>
        </section>

        <section class="panel no-print">
          <h2 class="panel-title"><span>💡 ملاحظات وإرشادات هندسية</span></h2>
          <ul class="tips-list">${tipsHtml}</ul>
        </section>
      </div>

      <!-- عمود النتائج والمقايسة -->
      <div>
        <section class="panel" id="resultsPanel">
          <div class="active-total-box">
            <div>
              <div class="active-total-label" id="activeTotalLabel">التكلفة التقديرية</div>
              <div class="active-total-value" id="activeTotalValue">—</div>
              <div class="active-total-sub" id="activeTotalSub">—</div>
            </div>
          </div>

          <!-- فصل واضح بين المواد والمصنعية -->
          <div class="ml-split-grid" id="materialsLaborSplit" aria-label="فصل تكلفة المواد والمصنعية"></div>

          <h2 class="panel-title"><span>📊 مقارنة 3 سيناريوهات (اقتصادي / متوسط / فاخر)</span></h2>
          <div class="scenarios-grid" id="scenariosGrid"></div>

          <h2 class="panel-title"><span>📐 الكميات والمؤشرات الرئيسية</span></h2>
          <div class="kpi-grid" id="kpisGrid"></div>

          <h2 class="panel-title"><span>🧾 تفاصيل المقايسة التقديرية (BOQ)</span></h2>
          <div class="table-wrap">
            <table class="boq-table">
              <thead>
                <tr><th>البند</th><th>الكمية</th><th>الوحدة</th><th>سعر الوحدة</th><th>الإجمالي</th></tr>
              </thead>
              <tbody id="boqRowsBody"></tbody>
            </table>
          </div>

          <div class="result-actions no-print">
            <button type="button" class="btn btn-navy btn-sm" id="printSingleBtn">🖨️ طباعة / حفظ PDF</button>
            <button type="button" class="btn btn-whatsapp btn-sm" id="waSingleBtn">💬 مشاركة واتساب</button>
            <button type="button" class="btn btn-secondary btn-sm" id="copySingleBtn">📋 نسخ النتيجة</button>
          </div>
          <p class="print-only" style="margin-top:12px; font-size:9pt; color:#475569; border-top:1px solid #cbd5e1; padding-top:8px;">
            جميع الأرقام تقديرية واسترشادية ولا تغني عن المخططات الهندسية والتراخيص. — ${esc(SITE_CONFIG.author)} | ${BASE}
          </p>
        </section>
      </div>
    </div>

    ${renderAdSlot('calc-mid', 'مساحة إعلانية وسطية (Google AdSense)')}

    <section class="section faq-section">
      <div class="section-header">
        <div>
          <span class="section-kicker">أسئلة يتكرر طرحها</span>
          <h2 class="section-title">الأسئلة الشائعة حول ${esc(calc.shortTitle)}</h2>
        </div>
      </div>
      ${renderFaqHtml(calc.faqs)}
    </section>

    <section class="section related-section no-print">
      <div class="section-header">
        <div>
          <span class="section-kicker">أدوات مكملة</span>
          <h2 class="section-title">حاسبات مستقلة ذات صلة</h2>
        </div>
        <a class="btn btn-secondary btn-sm" href="../index.html#catalog">جميع الحاسبات (16) ←</a>
      </div>
      <div class="related-grid">${relatedHtml}</div>
    </section>
  </div>
</main>

${renderFooter('../')}
<script src="../js/profiles-data.js" defer></script>
<script src="../js/calculators-data.js" defer></script>
<script src="../js/engine.js" defer></script>
<script src="../js/calculators/${calc.id}.js" defer></script>
<script src="../js/boq-cart.js" defer></script>
<script src="../visual-inspector/visual-inspector.js" defer></script>
<script src="../js/calculator-page.js" defer></script>
<script src="../js/ads-config.js" defer></script>
</body>
</html>`;

  fs.writeFileSync(path.join(ROOT, 'calculators', `${calc.id}.html`), html, 'utf8');
}

/* ===================== توليد privacy.html ===================== */
function buildPrivacy() {
  const canonical = `${BASE}privacy.html`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `سياسة الخصوصية — ${SITE_CONFIG.name}`,
    url: canonical,
    inLanguage: 'ar'
  };
  const html = `${renderHead({
    title: `سياسة الخصوصية — ${SITE_CONFIG.name}`,
    desc: 'سياسة الخصوصية وإخلاء المسؤولية لموقع حاسبات البناء والتشطيب (حاسبة المقاول): معالجة محلية 100% للبيانات والكاميرا والصور بدون رفع لأي خادم.',
    canonical,
    prefix: '',
    schemaJson: schema
  })}
<body>
${renderHeader('', 'privacy')}
<main id="mainContent" class="container">
  <article class="prose-card">
    <h1 style="margin-top:0; color:var(--navy);">سياسة الخصوصية وإخلاء المسؤولية</h1>
    <p>تاريخ آخر تحديث: ${TODAY} — الإصدار ${SITE_CONFIG.version}</p>

    <h2>1. خصوصية البيانات والحفظ المحلي</h2>
    <p>يعمل موقع <strong>${esc(SITE_CONFIG.name)}</strong> بالكامل داخل متصفحك (Client-Side 100%) بدون خادم خلفي أو قواعد بيانات. لا نجمع أو نرسل أي مدخلات أو مقاسات أو أسماء مشاريع أو أسعار أو بنود سلة مقايسة إلى أي جهة خارجية.</p>
    <p>تُحفظ تفضيلاتك (مثل المنطقة المختارة، الوضع الليلي/النهاري، الأسعار المعدّلة، وسلة المقايسة) داخل ذاكرة متصفحك المحلية (<code>LocalStorage</code>) فقط، ويمكنك حذفها في أي وقت.</p>

    <h2>2. صلاحيات الكاميرا والصور والفيديو (وحدة المعاينة البصرية)</h2>
    <p>تُستخدم صلاحية الكاميرا أو اختيار الصور والفيديو حصرياً داخل جهازك لالتقاط أو استعراض اللقطات ومعايرة القياس البصري محلياً عبر HTML5 Canvas. <strong>لا يتم رفع أو تخزين أي صورة أو فيديو على أي خادم خارجي مطلقاً.</strong></p>

    <h2>3. ملفات تعريف الارتباط وإعلانات Google AdSense وطرق التحكم بها</h2>
    <p>نستخدم التخزين المحلي (<code>LocalStorage</code>) لحفظ تفضيلاتك (العملة، الوضع الليلي/النهاري، وسلة المقايسة). وقد تعرض نسخ الويب العامة مساحات إعلانية منظمة عبر <strong>Google AdSense</strong> عند تفعيلها (خارج مناطق الطباعة PDF وخارج وضع التطبيق المستقل). قد تستخدم Google وموردوها ملفات تعريف الارتباط (Cookies) لعرض إعلانات ملائمة لزيارتك، ويمكنك إدارتها أو إيقاف الإعلانات المخصصة عبر <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">إعدادات إعلانات Google</a> أو إعدادات متصفحك.</p>
    <p>تصفّح أيضاً: <a href="https://abuelkher3344-del.github.io/privacy-policy.html" target="_blank" rel="noopener noreferrer">سياسة الخصوصية الموحدة</a> • <a href="https://abuelkher3344-del.github.io/terms.html" target="_blank" rel="noopener noreferrer">الشروط والأحكام</a> • <a href="https://abuelkher3344-del.github.io/about.html" target="_blank" rel="noopener noreferrer">من نحن</a> • <a href="https://abuelkher3344-del.github.io/contact.html" target="_blank" rel="noopener noreferrer">اتصل بنا</a>.</p>

    <h2>4. إخلاء المسؤولية الهندسي والمالي</h2>
    <p>جميع الحاسبات والكميات والأسعار والتقييمات البصرية هي <strong>أرقام تقديرية واسترشادية أولية فقط</strong> لأغراض التخطيط المبدئي، ولا تُعد عرض سعر ملزماً ولا تغني عن المخططات الهندسية المعتمدة أو فحوصات التربة أو التراخيص الرسمية.</p>

    <h2>5. التواصل</h2>
    <p>للاستفسارات أو الملاحظات: <a href="mailto:${SITE_CONFIG.email}">${SITE_CONFIG.email}</a></p>
  </article>
</main>
${renderFooter('')}
<script src="js/profiles-data.js" defer></script>
<script src="js/calculators-data.js" defer></script>
<script src="js/boq-cart.js" defer></script>
<script src="visual-inspector/visual-inspector.js" defer></script>
<script src="js/ads-config.js" defer></script>
</body>
</html>`;

  fs.writeFileSync(path.join(ROOT, 'privacy.html'), html, 'utf8');
}

/* ===================== توليد sitemap.xml و robots.txt و ads.txt و manifest و README و .gitignore ===================== */
function buildMetaFiles() {
  const urls = [
    { loc: BASE, priority: '1.0', changefreq: 'weekly' },
    ...MODULES.map(c => ({ loc: `${BASE}calculators/${c.id}.html`, priority: '0.9', changefreq: 'monthly' })),
    { loc: `${BASE}privacy.html`, priority: '0.4', changefreq: 'yearly' }
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${TODAY}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');

  fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'ads.txt'), `# ملف التحقق من البائعين المعتمدين لإعلانات الويب (ads.txt) — منظومة أبو الخير للتقنية\n# بعد اعتماد حساب Google AdSense، أزل علامة (#) من السطر التالي واستبدل pub-XXXXXXXXXXXXXXXX بمعرّف الناشر الفعلي:\n# google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\n`, 'utf8');
  fs.writeFileSync(path.join(ROOT, '.nojekyll'), '', 'utf8');

  const manifest = {
    id: '/construction-calculator-app/',
    name: 'حاسبات البناء والتشطيب — Construction Calculator Pro',
    short_name: 'حاسبات البناء Pro',
    description: 'التطبيق المستقل لحاسبات البناء والتشطيب: 16 حاسبة هندسية مستقلة، تفصيل تكاليف 1–4 أدوار، استوديو 3D، كاميرا وأبعاد، وأدوات المقاول أوفلاين.',
    lang: 'ar',
    dir: 'rtl',
    start_url: '/construction-calculator-app/',
    scope: '/construction-calculator-app/',
    display: 'standalone',
    background_color: '#0f1f33',
    theme_color: '#0f1f33',
    icons: [
      { src: 'https://abuelkher3344-del.github.io/construction-calculator-app/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'https://abuelkher3344-del.github.io/construction-calculator-app/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'https://abuelkher3344-del.github.io/construction-calculator-app/assets/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: 'assets/icon.svg', sizes: 'any', type: 'image/svg+xml' }
    ]
  };
  fs.writeFileSync(path.join(ROOT, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const gitignore = `# OS & Editor\n.DS_Store\nThumbs.db\ndesktop.ini\n.vscode/\n.idea/\n*.log\n*.tmp\n\n# Node\nnode_modules/\n\n# Secrets, Keys & Private Docs (NEVER commit)\n*.keystore\n*.jks\n*.pem\n*.p12\n*.key\n*.env\n.env.*\nsecrets/\nsigning-info.txt\n05_مهم_جداً_لا_غنى_عنه/\n`;
  fs.writeFileSync(path.join(ROOT, '.gitignore'), gitignore, 'utf8');

  const mdGroups = CATEGORIES.map(cat => {
    const items = MODULES.filter(x => x.category === cat.id);
    return `### ${cat.icon} ${cat.name} (${items.length})\n` + items.map(c => `- [${c.order}. ${c.shortTitle}](calculators/${c.id}.html) — وحدة مستقلة: \`js/calculators/${c.id}.js\``).join('\n');
  }).join('\n\n');

  const readme = `# ${SITE_CONFIG.name} (v${SITE_CONFIG.version})

موقع عربي متكامل يعمل بالكامل على جانب العميل (**Client-Side 100%**) ويضم **${MODULES.length} حاسبة هندسية مستقلة تماماً** (لكل حاسبة ملفها ومدخلاتها ومعادلاتها الخاصة)، بالإضافة إلى وحدة معاينة بصرية مستقلة (` + '`visual-inspector/`' + `) جاهزة للنقل إلى تطبيق أندرويد لاحقاً.

- **الرابط المباشر (GitHub Pages):** ${BASE}
- **مستودع GitHub:** ${SITE_CONFIG.repoUrl}

## أبرز مزايا الإصدار v${SITE_CONFIG.version}
- **استقلالية تامة:** 16 ملف JS مستقل داخل \`js/calculators/\` + 16 صفحة HTML مستقلة داخل \`calculators/\`.
- **بحث عربي ذكي فوري** مع تطبيع الحروف (أ/إ/آ/ة/ى) وقائمة منسدلة شاملة في الهيدر وبداية كل حاسبة.
- **شريط أزرار موحد (6 أزرار):** \`إفراغ الحقول | ملء تلقائي | احسب الآن | إضافة للمقايسة | إعادة ضبط | كاميرا/صورة\`.
- **وحدة المعاينة البصرية والتقييم الذكي (\`visual-inspector/\`):** كاميرا مباشرة، رفع صور/فيديو، معايرة بنقطتين، زر **تأكيد الأبعاد يدوياً**، 4 تبويبات تقييم، تصدير PDF/واتساب/سلة المقايسة.
- **الوضع الليلي/النهاري** محفوظ في \`LocalStorage\` مع بقاء ورقة طباعة A4 PDF بيضاء ونظيفة دائماً.
- **تخصيص عميق للمناطق:** مصر (ريف/محافظات/بندر/القاهرة الكبرى)، السعودية، وعام — مع مقارنة 3 سيناريوهات وفصل صريح بين **المواد** و**المصنعية** في حاسبة تكلفة البناء الشاملة.

## الحاسبات المستقلة الـ 16

${mdGroups}

## إعادة توليد الصفحات والاختبار الآلي
\`\`\`bash
node scripts/build-pages.mjs
node scripts/test-engine.mjs
\`\`\`

## روابطنا الرسمية
- **موقع أبو الخير للتقنية:** https://abuelkher3344-del.github.io/
- **موقع نقل العفش (فاست سيف):** https://abuelkher3344-del.github.io/fast-safe-moving-sa/
- **صانع العقود والنماذج الرسمية:** https://abuelkher3344-del.github.io/contracts-builder-pro/

---
**${SITE_CONFIG.author}** — جميع الأرقام والتقييمات البصرية تقديرية واسترشادية فقط.
`;
  fs.writeFileSync(path.join(ROOT, 'README.md'), readme, 'utf8');
}

// تنظيف أي ملفات حاسبات قديمة لم تعد مستخدمة
const calcDir = path.join(ROOT, 'calculators');
fs.mkdirSync(calcDir, { recursive: true });
const validFiles = new Set(MODULES.map(m => `${m.id}.html`));
for (const fname of fs.readdirSync(calcDir)) {
  if (fname.endsWith('.html') && !validFiles.has(fname)) {
    fs.unlinkSync(path.join(calcDir, fname));
    console.log(`Removed obsolete calculator page: calculators/${fname}`);
  }
}

buildHome();
MODULES.forEach((m, idx) => buildCalculatorPage(m, idx));
buildPrivacy();
buildMetaFiles();

console.log(`Built v${SITE_CONFIG.version}: index.html + ${MODULES.length} independent calculators + privacy.html + sitemap.xml + meta files.`);
