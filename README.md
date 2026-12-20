# حاسبات البناء والتشطيب (حاسبة المقاول)

موقع عربي سريع وخفيف يعمل بالكامل على جانب العميل (**Client-Side 100%**) بدون سيرفر أو تسجيل دخول، ويضم **16 حاسبة هندسية** عبر **4 أقسام** لتقدير الكميات والتكاليف والمقايسات المبدئية.

- **الرابط المباشر (GitHub Pages):** https://abuelkher3344-del.github.io/construction-calculator-pro/
- **مستودع GitHub:** https://github.com/abuelkher3344-del/construction-calculator-pro

## المزايا الرئيسية
- مبدّل سريع للعملة واللهجة (مصر: ريف / محافظات / بندر / القاهرة الكبرى، السعودية ر.س، عام $).
- تعديل يدوي لأسعار الخامات والمصنعية مع حفظ تلقائي محلي عبر `LocalStorage`.
- مقارنة 3 سيناريوهات (**اقتصادي / متوسط / فاخر**) مع نسبة احتياطي/هالك (0%–30%).
- سلة مقايسة مبدئية (**BOQ Cart**) قابلة للطباعة **PDF** نظيف (`@media print`) ومشاركة **واتساب** ونسخ النص.
- صفحات مستقلة لكل حاسبة لدعم **SEO** و **FAQPage Schema** و **WebApplication Schema** ومساحات نظيفة لـ **Google AdSense** خارج الطباعة.
- إخلاء مسؤولية واضح أن جميع الأرقام تقديرية واسترشادية ولا تغني عن المخططات الهندسية والتراخيص.

## الحاسبات المنفّذة (16 حاسبة)

### 📐 المساحات والضرب والتحويلات (3)
- [مساحة الأرض وتحويل الوحدات](calculators/land-area-converter.html)
- [مساحة الشقة ونسبة التحميل](calculators/apartment-area.html)
- [مساحة الغرفة والصالة](calculators/room-hall-area.html)

### 🏗️ العظم والمراحل الإنشائية (4)
- [الحفر والإحلال والردم](calculators/excavation-backfill.html)
- [الخرسانة والحديد والأسمنت](calculators/concrete-steel-cement.html)
- [البلوك والطوب والمونة](calculators/blocks-bricks.html)
- [تكلفة البناء العظم الشاملة](calculators/structural-turnkey-estimate.html)

### 🎨 التشطيب الداخلي (5)
- [المحارة واللياسة](calculators/plastering-mahara.html)
- [السيراميك والبورسلان والرخام](calculators/ceramics-porcelain.html)
- [الدهانات والمعجون والأساس](calculators/painting-putty.html)
- [الجبس بورد والأسقف المعلقة](calculators/gypsum-board.html)
- [الإضاءات والسبوتات](calculators/lighting-spots.html)

### ⚡ الأنظمة والواجهات والمصاعد (4)
- [تأسيس الكهرباء والاستهلاك](calculators/electrical-foundation-consumption.html)
- [السباكة والصرف والخزانات](calculators/plumbing-drainage.html)
- [الواجهات الخارجية](calculators/exterior-facades.html)
- [المصاعد والتكلفة والصيانة](calculators/elevators-cost-maintenance.html)

## إعادة توليد الصفحات بعد تعديل البيانات
```bash
node scripts/build-pages.mjs
node scripts/test-engine.mjs
```

## روابطنا الرسمية
- **موقع أبو الخير للتقنية:** https://abuelkher3344-del.github.io/
- **موقع نقل العفش (فاست سيف):** https://abuelkher3344-del.github.io/fast-safe-moving-sa/
- **صانع العقود والنماذج الرسمية:** https://abuelkher3344-del.github.io/contracts-builder-pro/

---
**محمود أبو الخير — مطوّر التطبيقات والأنظمة الرقمية** — abuelkher3344@gmail.com
