import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const { CATEGORIES, CALCULATORS, SITE_CONFIG } = require(path.join(ROOT, 'js', 'calculators-data.js'));
const { PROFILES, PROFILE_ORDER } = require(path.join(ROOT, 'js', 'profiles-data.js'));

const TODAY = '2026-12-20';
const BASE = SITE_CONFIG.baseUrl;

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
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

function renderHeader(prefix, activePage) {
  return `
<a class="skip-link" href="#mainContent">الانتقال إلى المحتوى الرئيسي</a>
<header class="site-header no-print">
  <div class="container header-inner">
    <a class="brand" href="${prefix}index.html" aria-label="${esc(SITE_CONFIG.name)}">
      <img class="brand-icon" src="${prefix}assets/icon.svg" alt="شعار حاسبة المقاول" width="42" height="42">
      <div class="brand-text">
        <span class="brand-title">${esc(SITE_CONFIG.name)}</span>
        <span class="brand-sub">16 حاسبة هندسية • مصر / السعودية / عام • طباعة PDF</span>
      </div>
    </a>

    <nav aria-label="التنقل الرئيسي">
      <ul class="nav-links" id="navLinks">
        <li><a href="${prefix}index.html#catalog" class="${activePage === 'home' ? 'active' : ''}">الحاسبات (16)</a></li>
        <li><a href="${prefix}index.html#sites">مواقعنا</a></li>
        <li><a href="${prefix}index.html#apps">تطبيقاتنا</a></li>
        <li><a href="${prefix}index.html#faq">الأسئلة الشائعة</a></li>
        <li><a href="${prefix}privacy.html" class="${activePage === 'privacy' ? 'active' : ''}">الخصوصية</a></li>
      </ul>
    </nav>

    <div class="header-actions">
      <button type="button" class="cart-toggle-btn" data-open-cart aria-label="فتح سلة المقايسة">
        <span>سلة المقايسة</span>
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
            <span>16 حاسبة هندسية • يعمل 100% داخل متصفحك</span>
          </div>
        </div>
        <p class="footer-about">
          منصة عربية شاملة لحساب المساحات والكميات وتقدير تكاليف البناء والتشطيب والمقايسات المبدئية، مع تبديل سريع للعملة واللهجة (مصر: ريف/محافظات/بندر/قاهرة، السعودية، عام)، ومقارنة 3 سيناريوهات، وحفظ محلي وسلة مقايسة قابلة للطباعة PDF ومشاركة واتساب.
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
      <div>© 2026 جميع الحقوق محفوظة — جميع الأرقام تقديرية واسترشادية فقط ولا تغني عن المخططات الهندسية والتراخيص.</div>
    </div>
  </div>
</footer>`;
}

function renderAdSlot(pos, label) {
  return `
<aside class="ad-slot no-print" aria-label="مساحة إعلانية" data-ad-position="${pos}">
  <span class="ad-slot-label">إعلان | ADVERTISEMENT</span>
  <div class="ad-slot-box">
    <!-- جاهز لإضافة كود وحدة Google AdSense عند التفعيل (${SITE_CONFIG.adsensePub}) -->
    <span>${esc(label)} — خارج منطقة الطباعة PDF</span>
  </div>
</aside>`;
}

function renderDisclaimer() {
  return `
<div class="disclaimer-banner" role="note">
  <strong>⚠️ إخلاء مسؤولية هندسي ومالي:</strong> جميع النتائج والكميات والأسعار المعروضة في هذا الموقع هي <strong>أرقام تقديرية واسترشادية فقط</strong> لأغراض التخطيط المبدئي وإعداد المقايسات الأولية، وتختلف فعلياً حسب طبيعة التربة والمنطقة وجودة الخامات وتقلبات السوق. <strong>ولا تغني بأي حال عن المخططات الهندسية المعتمدة، أو تقارير التربة، أو الإشراف الهندسي، أو التراخيص الرسمية.</strong>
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
  <link rel="stylesheet" href="${prefix}css/print.css">
  <script type="application/ld+json">${JSON.stringify(schemaJson)}</script>
</head>`;
}

/* ===================== توليد index.html ===================== */
function buildHome() {
  const homeFaqs = [
    { q: 'هل استخدام حاسبات البناء والتشطيب (حاسبة المقاول) مجاني تماماً؟', a: 'نعم، جميع الحاسبات الـ 16 مجانية بالكامل وتعمل بدون تسجيل دخول أو اشتراك. يمكنك تعديل الأسعار ومقارنة 3 سيناريوهات وإضافة البنود لسلة المقايسة وطباعتها PDF مجاناً.' },
    { q: 'هل تُرسل بياناتي أو مقايساتي إلى أي سيرفر؟', a: 'لا مطلقاً. يعمل الموقع 100% داخل متصفحك (Client-Side) ويُحفظ اختيار المنطقة والأسعار المعدّلة وسلة المقايسة محلياً في جهازك عبر LocalStorage فقط.' },
    { q: 'كيف أبدّل العملة والمصطلحات بين مصر والسعودية والعام؟', a: 'في أعلى كل صفحة يوجد شريط ثابت يضم 6 خيارات: مصر (ريف / محافظات / بندر / القاهرة الكبرى)، السعودية (ر.س)، وعام/دولي ($). تتغير العملة والمصطلحات والأسعار الافتراضية فوراً.' },
    { q: 'هل يمكنني تعديل أسعار الخامات والمصنعية يدوياً حسب السوق عندي؟', a: 'نعم! داخل كل حاسبة يوجد قسم «تعديل أسعار الخامات والوحدات يدوياً» يُحفظ تلقائياً في متصفحك لكل منطقة على حدة مع زر لاستعادة الأسعار الافتراضية.' },
    { q: 'كيف أُنشئ مقايسة شاملة لعدة بنود وأطبعها PDF أو أرسلها واتساب؟', a: 'افتح أي حاسبة واضغط «أضف إلى سلة المقايسة». بعدها افتح السلة من الأعلى أو الزر العائم، أضف اسم المشروع والعميل واضغط «طباعة / حفظ PDF» أو «مشاركة واتساب».' },
    { q: 'هل الأرقام الناتجة معتمدة هندسياً للبدء في البناء مباشرة؟', a: 'جميع الأرقام تقديرية واسترشادية للتخطيط المبدئي وتقدير الميزانية فقط، ولا تغني أبداً عن المخططات الهندسية المعتمدة وفحوصات التربة والتراخيص الرسمية.' }
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: SITE_CONFIG.name,
        url: BASE,
        inLanguage: 'ar',
        description: 'منصة عربية مجانية تضم 16 حاسبة هندسية للبناء والتشطيب والمقايسات مع تبديل العملة واللهجة ومقارنة 3 سيناريوهات وطباعة PDF.'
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
        name: 'قائمة حاسبات البناء والتشطيب',
        numberOfItems: CALCULATORS.length,
        itemListElement: CALCULATORS.map((c, idx) => ({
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

  const tabsHtml = `<button type="button" class="cat-tab active" data-cat-tab="all">جميع الحاسبات (${CALCULATORS.length})</button>` +
    CATEGORIES.map(c => {
      const cnt = CALCULATORS.filter(x => x.category === c.id).length;
      return `<button type="button" class="cat-tab" data-cat-tab="${c.id}">${esc(c.icon)} ${esc(c.name)} (${cnt})</button>`;
    }).join('');

  const catalogHtml = CATEGORIES.map(cat => {
    const items = CALCULATORS.filter(x => x.category === cat.id);
    const cards = items.map(c => `
      <a class="calc-card" href="calculators/${c.id}.html" data-search="${esc(c.title + ' ' + c.shortTitle + ' ' + c.summary + ' ' + c.keywords + ' ' + cat.name)}">
        <div class="calc-card-top">
          <div class="calc-icon" aria-hidden="true">${c.icon}</div>
          <span class="calc-badge">${esc(c.badge)}</span>
        </div>
        <h4>${esc(c.shortTitle)}</h4>
        <p>${esc(c.summary)}</p>
        <div class="calc-card-foot">
          <span>افتح الحاسبة الآن</span>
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
    title: 'حاسبات البناء والتشطيب (حاسبة المقاول) — 16 حاسبة هندسية مجانية',
    desc: 'احسب المساحات والخرسانة والحديد والأسمنت والطوب والمحارة والسيراميك والدهانات والجبس بورد والسبوتات والكهرباء والسباكة والواجهات والمصاعد بأسعار مصر والسعودية وعام.',
    canonical: BASE,
    prefix: '',
    schemaJson: schema
  })}
<body>
${renderHeader('', 'home')}
<main id="mainContent">
  <section class="hero">
    <div class="container hero-inner">
      <div class="hero-badge">يعمل 100% داخل متصفحك • حفظ محلي • بدون سيرفر أو تسجيل</div>
      <h1>حاسبات البناء والتشطيب <span>(حاسبة المقاول)</span></h1>
      <p class="hero-subtitle">
        منصة هندسية عربية تضم <strong>16 حاسبة شاملة عبر 4 أقسام</strong> لحساب الكميات والتكاليف بدقة مرنة حسب <strong>مصر (ريف/محافظات/بندر/قاهرة) والسعودية وعام</strong> مع تعديل الأسعار يدوياً ومقارنة 3 سيناريوهات وسلة مقايسة PDF وواتساب.
      </p>

      <div class="hero-search-wrap">
        <div class="search-box">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input type="search" id="calcSearch" placeholder="ابحث فوراً عن أي حاسبة (مثال: خرسانة، سيراميك، قيراط، محارة، مصاعد، كهرباء)..." aria-label="البحث عن حاسبة">
          <button type="button" class="search-clear" id="searchClear" aria-label="مسح البحث">✕</button>
        </div>
      </div>

      <div class="quick-tags" aria-label="بحث سريع">
        <button type="button" class="quick-tag" data-query="قيراط">مساحة الأرض / قيراط</button>
        <button type="button" class="quick-tag" data-query="خرسانة">خرسانة وحديد</button>
        <button type="button" class="quick-tag" data-query="بلوك">طوب وبلوك</button>
        <button type="button" class="quick-tag" data-query="محارة">محارة ولياسة</button>
        <button type="button" class="quick-tag" data-query="سيراميك">سيراميك وبورسلان</button>
        <button type="button" class="quick-tag" data-query="جبس">جبس بورد</button>
        <button type="button" class="quick-tag" data-query="كهرباء">كهرباء واستهلاك</button>
        <button type="button" class="quick-tag" data-query="مصاعد">المصاعد</button>
      </div>

      <div class="hero-stats">
        <div class="stat-card"><div class="stat-value">16 حاسبة</div><div class="stat-label">صفحة مستقلة لكل حاسبة</div></div>
        <div class="stat-card"><div class="stat-value">6 مناطق</div><div class="stat-label">مصر (4) • السعودية • عام</div></div>
        <div class="stat-card"><div class="stat-value">3 سيناريوهات</div><div class="stat-label">اقتصادي / متوسط / فاخر</div></div>
        <div class="stat-card"><div class="stat-value">BOQ &amp; PDF</div><div class="stat-label">سلة مقايسة وطباعة وواتساب</div></div>
      </div>
    </div>
  </section>

  <div class="container">
    ${renderDisclaimer()}
    ${renderAdSlot('home-top', 'مساحة إعلانية علوية نظيفة (Google AdSense)')}
  </div>

  <section class="section" id="catalog">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">دليل الحاسبات الهندسية</span>
          <h2 class="section-title">جميع حاسبات البناء والتشطيب (16 حاسبة)</h2>
          <p class="section-desc">اختر القسم أو ابحث مباشرة، ثم عدّل الأسعار ونسبة الهالك وأضف النتيجة إلى سلة المقايسة.</p>
        </div>
      </div>
      <div class="cat-tabs" role="tablist" aria-label="تصفية الأقسام">${tabsHtml}</div>
      ${catalogHtml}
      <div class="empty-search" id="emptySearch">لم يتم العثور على حاسبة مطابقة لبحثك. جرّب كلمة أخرى مثل «خرسانة» أو «دهان» أو «أرض».</div>
    </div>
  </section>

  <section class="section" style="background:var(--surface); border-top:1px solid var(--border); border-bottom:1px solid var(--border);">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">مزايا عملية للمالك والمقاول</span>
          <h2 class="section-title">لماذا حاسبة المقاول؟</h2>
        </div>
      </div>
      <div class="features-strip">
        <div class="feature-box">
          <div class="feature-box-icon">🌍</div>
          <h3>عملة ولهجة حسب بلدك</h3>
          <p>تبديل فوري بين مصر (ريف/محافظات/بندر/قاهرة) والسعودية وعام بمصطلحات السوق الفعلية (محارة/لياسة، زلط/بحص، نقاشة/بوية).</p>
        </div>
        <div class="feature-box">
          <div class="feature-box-icon">✏️</div>
          <h3>تعديل الأسعار يدوياً</h3>
          <p>عدّل سعر كل خامة ومصنعية حسب تسعيرة منطقتك مع حفظ تلقائي في جهازك وإمكانية استعادة السعر الافتراضي بضغطة.</p>
        </div>
        <div class="feature-box">
          <div class="feature-box-icon">📊</div>
          <h3>3 سيناريوهات + هالك</h3>
          <p>قارن بين الاقتصادي والمتوسط والفاخر جنباً إلى جنب، مع شريط احتياطي وهالك من 0% إلى 30% لتجنب العجز في الموقع.</p>
        </div>
        <div class="feature-box">
          <div class="feature-box-icon">🖨️</div>
          <h3>سلة مقايسة PDF وواتساب</h3>
          <p>اجمع عدة بنود (عظم + تشطيب + أنظمة) في مقايسة واحدة واطبعها A4 نظيف بدون إعلانات أو شاركها عبر واتساب.</p>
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
          <p class="section-desc">روابط مباشرة لبوابة أبو الخير للتقنية وخدمات نقل العفش وصانع العقود والنماذج الرسمية (بما فيها عقد المقاولة والتشطيب).</p>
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
<script src="js/app.js" defer></script>
</body>
</html>`;

  fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
}

/* ===================== توليد صفحات الحاسبات الـ 16 ===================== */
function renderFieldControl(f) {
  const full = f.type === 'select' && f.options.length > 4 ? '' : '';
  if (f.type === 'select') {
    const opts = f.options.map(o => `<option value="${esc(o.value)}" ${String(o.value) === String(f.default) ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
    return `
      <div class="field ${full}" id="wrap_${f.key}">
        <label for="inp_${f.key}">${esc(f.label)}</label>
        <select id="inp_${f.key}">${opts}</select>
        ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}
      </div>`;
  }
  return `
    <div class="field" id="wrap_${f.key}">
      <label for="inp_${f.key}">${esc(f.label)}</label>
      <input type="number" id="inp_${f.key}" value="${f.default}" min="${f.min != null ? f.min : 0}" ${f.max != null ? `max="${f.max}"` : ''} step="${f.step != null ? f.step : 'any'}">
      ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}
    </div>`;
}

function buildCalculatorPage(calc) {
  const cat = CATEGORIES.find(c => c.id === calc.category);
  const canonical = `${BASE}calculators/${calc.id}.html`;
  const related = CALCULATORS.filter(c => c.id !== calc.id).sort((a, b) => (a.category === calc.category ? -1 : 1) - (b.category === calc.category ? -1 : 1)).slice(0, 4);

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
        <span class="calc-badge">${esc(r.badge)}</span>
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
${renderHeader('../', 'calc')}

<section class="calc-hero">
  <div class="container">
    <nav class="breadcrumbs no-print" aria-label="مسار التنقل">
      <a href="../index.html">الرئيسية</a><span>/</span>
      <a href="../index.html#cat-${cat.id}">${esc(cat.name)}</a><span>/</span>
      <span>${esc(calc.shortTitle)}</span>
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
    ${renderDisclaimer()}
    ${renderAdSlot('calc-top', 'مساحة إعلانية أعلى الحاسبة (Google AdSense)')}

    <div class="calc-workspace">
      <!-- عمود المدخلات -->
      <div>
        <section class="panel">
          <h2 class="panel-title">
            <span>⚙️ المدخلات الهندسية</span>
            <button type="button" class="btn btn-ghost btn-sm no-print" id="resetInputsBtn">إعادة ضبط</button>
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
            <div class="hint" style="font-size:0.75rem; color:var(--text-light); margin-top:4px;">يوصى بـ 5% للخرسانة والحديد، و7–10% للطوب والمحارة والسيراميك، وحتى 15% للقص المائل.</div>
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
        <section class="panel">
          <div class="active-total-box">
            <div>
              <div class="active-total-label" id="activeTotalLabel">التكلفة التقديرية</div>
              <div class="active-total-value" id="activeTotalValue">—</div>
              <div class="active-total-sub" id="activeTotalSub">—</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm no-print" id="addToCartBtn">➕ أضف إلى سلة المقايسة</button>
          </div>

          <h2 class="panel-title"><span>📊 مقارنة 3 سيناريوهات (اختر ما يناسب ميزانيتك)</span></h2>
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
            جميع الأرقام تقديرية واسترشادية ولا تغني عن المخططات الهندسية والتراخيص. — محمود أبو الخير — مطوّر التطبيقات والأنظمة الرقمية | ${BASE}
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
          <h2 class="section-title">حاسبات ذات صلة</h2>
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
<script src="../js/boq-cart.js" defer></script>
<script src="../js/calculator-page.js" defer></script>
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
    desc: 'سياسة الخصوصية وإخلاء المسؤولية لموقع حاسبات البناء والتشطيب (حاسبة المقاول): يعمل 100% داخل متصفحك مع حفظ محلي فقط.',
    canonical,
    prefix: '',
    schemaJson: schema
  })}
<body>
${renderHeader('', 'privacy')}
<main id="mainContent" class="container">
  <article class="prose-card">
    <h1 style="margin-top:0; color:var(--navy);">سياسة الخصوصية وإخلاء المسؤولية</h1>
    <p>تاريخ آخر تحديث: ${TODAY}</p>

    <h2>1. خصوصية البيانات والحفظ المحلي</h2>
    <p>يعمل موقع <strong>${esc(SITE_CONFIG.name)}</strong> بالكامل داخل متصفحك (Client-Side 100%) بدون خادم خلفي أو قواعد بيانات. لا نجمع أو نرسل أي مدخلات أو مقاسات أو أسماء مشاريع أو أسعار أو بنود سلة مقايسة إلى أي جهة خارجية.</p>
    <p>تُحفظ تفضيلاتك (مثل المنطقة المختارة، الأسعار اليدوية المعدّلة، وسلة المقايسة) داخل ذاكرة متصفحك المحلية (<code>LocalStorage</code>) فقط لتحسين تجربتك، ويمكنك حذفها في أي وقت من داخل الموقع أو من إعدادات المتصفح.</p>

    <h2>2. إعلانات Google AdSense والروابط الخارجية</h2>
    <p>قد يعرض الموقع مساحات إعلانية نظيفة عبر <strong>Google AdSense</strong> (المعرّف: <code>${SITE_CONFIG.adsensePub}</code>) خارج مناطق الطباعة PDF. تستخدم جوجل وشركاؤها ملفات تعريف الارتباط لعرض إعلانات ملاءمة وفقاً لسياسة خصوصية Google.</p>
    <p>يحتوي الموقع على روابط لمواقع شقيقة وتطبيقات تابعة لنفس المطوّر (مثل موقع أبو الخير للتقنية وموقع نقل العفش وصانع العقود والنماذج الرسمية)، ولكل منها سياسة خصوصية مستقلة.</p>

    <h2>3. إخلاء المسؤولية الهندسي والمالي</h2>
    <p>جميع الحاسبات والكميات والأسعار والنتائج في هذا الموقع هي <strong>أرقام تقديرية واسترشادية فقط</strong> لأغراض التخطيط المبدئي، ولا تُعد عرض سعر ملزماً ولا تغني عن المخططات الهندسية المعتمدة أو فحوصات التربة أو الإشراف الهندسي أو التراخيص الصادرة عن الجهات المختصة.</p>

    <h2>4. التواصل</h2>
    <p>للاستفسارات أو الملاحظات أو الاقتراحات: <a href="mailto:${SITE_CONFIG.email}">${SITE_CONFIG.email}</a></p>
  </article>
</main>
${renderFooter('')}
<script src="js/profiles-data.js" defer></script>
<script src="js/calculators-data.js" defer></script>
<script src="js/boq-cart.js" defer></script>
</body>
</html>`;

  fs.writeFileSync(path.join(ROOT, 'privacy.html'), html, 'utf8');
}

/* ===================== توليد sitemap.xml و robots.txt و ads.txt و manifest و README و .gitignore ===================== */
function buildMetaFiles() {
  const urls = [
    { loc: BASE, priority: '1.0', changefreq: 'weekly' },
    ...CALCULATORS.map(c => ({ loc: `${BASE}calculators/${c.id}.html`, priority: '0.9', changefreq: 'monthly' })),
    { loc: `${BASE}privacy.html`, priority: '0.4', changefreq: 'yearly' }
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${TODAY}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');

  fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'ads.txt'), `google.com, ${SITE_CONFIG.adsensePub}, DIRECT, f08c47fec0942fa0\n`, 'utf8');
  fs.writeFileSync(path.join(ROOT, '.nojekyll'), '', 'utf8');

  const manifest = {
    name: SITE_CONFIG.name,
    short_name: SITE_CONFIG.shortName,
    lang: 'ar',
    dir: 'rtl',
    start_url: './index.html',
    display: 'standalone',
    background_color: '#0f1f33',
    theme_color: '#0f1f33',
    icons: [
      { src: 'assets/icon-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: 'assets/icon.svg', sizes: 'any', type: 'image/svg+xml' }
    ]
  };
  fs.writeFileSync(path.join(ROOT, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const gitignore = `# OS & Editor\n.DS_Store\nThumbs.db\ndesktop.ini\n.vscode/\n.idea/\n*.log\n*.tmp\n\n# Node\nnode_modules/\n\n# Secrets & Signing (never commit)\n*.keystore\n*.jks\n*.pem\n*.env\n.env.*\nsigning-info.txt\n05_مهم_جداً_لا_غنى_عنه/\n`;
  fs.writeFileSync(path.join(ROOT, '.gitignore'), gitignore, 'utf8');

  const mdGroups = CATEGORIES.map(cat => {
    const items = CALCULATORS.filter(x => x.category === cat.id);
    return `### ${cat.icon} ${cat.name} (${items.length})\n` + items.map(c => `- [${c.shortTitle}](calculators/${c.id}.html)`).join('\n');
  }).join('\n\n');

  const readme = `# ${SITE_CONFIG.name}

موقع عربي سريع وخفيف يعمل بالكامل على جانب العميل (**Client-Side 100%**) بدون سيرفر أو تسجيل دخول، ويضم **${CALCULATORS.length} حاسبة هندسية** عبر **${CATEGORIES.length} أقسام** لتقدير الكميات والتكاليف والمقايسات المبدئية.

- **الرابط المباشر (GitHub Pages):** ${BASE}
- **مستودع GitHub:** ${SITE_CONFIG.repoUrl}

## المزايا الرئيسية
- مبدّل سريع للعملة واللهجة (مصر: ريف / محافظات / بندر / القاهرة الكبرى، السعودية ر.س، عام $).
- تعديل يدوي لأسعار الخامات والمصنعية مع حفظ تلقائي محلي عبر \`LocalStorage\`.
- مقارنة 3 سيناريوهات (**اقتصادي / متوسط / فاخر**) مع نسبة احتياطي/هالك (0%–30%).
- سلة مقايسة مبدئية (**BOQ Cart**) قابلة للطباعة **PDF** نظيف (\`@media print\`) ومشاركة **واتساب** ونسخ النص.
- صفحات مستقلة لكل حاسبة لدعم **SEO** و **FAQPage Schema** و **WebApplication Schema** ومساحات نظيفة لـ **Google AdSense** خارج الطباعة.
- إخلاء مسؤولية واضح أن جميع الأرقام تقديرية واسترشادية ولا تغني عن المخططات الهندسية والتراخيص.

## الحاسبات المنفّذة (${CALCULATORS.length} حاسبة)

${mdGroups}

## إعادة توليد الصفحات بعد تعديل البيانات
\`\`\`bash
node scripts/build-pages.mjs
node scripts/test-engine.mjs
\`\`\`

## روابطنا الرسمية
- **موقع أبو الخير للتقنية:** https://abuelkher3344-del.github.io/
- **موقع نقل العفش (فاست سيف):** https://abuelkher3344-del.github.io/fast-safe-moving-sa/
- **صانع العقود والنماذج الرسمية:** https://abuelkher3344-del.github.io/contracts-builder-pro/

---
**${SITE_CONFIG.author}** — ${SITE_CONFIG.email}
`;
  fs.writeFileSync(path.join(ROOT, 'README.md'), readme, 'utf8');
}

fs.mkdirSync(path.join(ROOT, 'calculators'), { recursive: true });
buildHome();
CALCULATORS.forEach(buildCalculatorPage);
buildPrivacy();
buildMetaFiles();

console.log(`Built index.html, privacy.html, ${CALCULATORS.length} calculator pages, sitemap.xml (${CALCULATORS.length + 2} URLs), robots.txt, ads.txt, manifest.webmanifest, .nojekyll, .gitignore, README.md`);
