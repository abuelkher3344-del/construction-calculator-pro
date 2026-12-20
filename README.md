# حاسبات البناء والتشطيب (حاسبة المقاول) (v2.0.0)

موقع عربي متكامل يعمل بالكامل على جانب العميل (**Client-Side 100%**) ويضم **16 حاسبة هندسية مستقلة تماماً** (لكل حاسبة ملفها ومدخلاتها ومعادلاتها الخاصة)، بالإضافة إلى وحدة معاينة بصرية مستقلة (`visual-inspector/`) جاهزة للنقل إلى تطبيق أندرويد لاحقاً.

- **الرابط المباشر (GitHub Pages):** https://abuelkher3344-del.github.io/construction-calculator-pro/
- **مستودع GitHub:** https://github.com/abuelkher3344-del/construction-calculator-pro

## أبرز مزايا الإصدار v2.0.0
- **استقلالية تامة:** 16 ملف JS مستقل داخل `js/calculators/` + 16 صفحة HTML مستقلة داخل `calculators/`.
- **بحث عربي ذكي فوري** مع تطبيع الحروف (أ/إ/آ/ة/ى) وقائمة منسدلة شاملة في الهيدر وبداية كل حاسبة.
- **شريط أزرار موحد (6 أزرار):** `إفراغ الحقول | ملء تلقائي | احسب الآن | إضافة للمقايسة | إعادة ضبط | كاميرا/صورة`.
- **وحدة المعاينة البصرية والتقييم الذكي (`visual-inspector/`):** كاميرا مباشرة، رفع صور/فيديو، معايرة بنقطتين، زر **تأكيد الأبعاد يدوياً**، 4 تبويبات تقييم، تصدير PDF/واتساب/سلة المقايسة.
- **الوضع الليلي/النهاري** محفوظ في `LocalStorage` مع بقاء ورقة طباعة A4 PDF بيضاء ونظيفة دائماً.
- **تخصيص عميق للمناطق:** مصر (ريف/محافظات/بندر/القاهرة الكبرى)، السعودية، وعام — مع مقارنة 3 سيناريوهات وفصل صريح بين **المواد** و**المصنعية** في حاسبة تكلفة البناء الشاملة.

## الحاسبات المستقلة الـ 16

### 📐 المساحات والتحويلات والأبعاد (2)
- [1. مساحة الأرض وتحويل الوحدات](calculators/land-area-converter.html) — وحدة مستقلة: `js/calculators/land-area-converter.js`
- [2. مساحة الشقة والغرفة والصالة](calculators/apartment-room-hall.html) — وحدة مستقلة: `js/calculators/apartment-room-hall.js`

### 🏗️ الحفر والخرسانة والهيكل العظم (4)
- [3. الحفر والردم والخرسانة العادية والمسلحة](calculators/excavation-concrete.html) — وحدة مستقلة: `js/calculators/excavation-concrete.js`
- [4. حديد التسليح والأسمنت والرمل والسن](calculators/steel-cement-aggregates.html) — وحدة مستقلة: `js/calculators/steel-cement-aggregates.js`
- [5. البلوك والطوب والمونة](calculators/blocks-bricks.html) — وحدة مستقلة: `js/calculators/blocks-bricks.js`
- [16. تكلفة بناء شاملة (مواد ومصنعية)](calculators/comprehensive-building-cost.html) — وحدة مستقلة: `js/calculators/comprehensive-building-cost.js`

### 🎨 التشطيبات الداخلية والخارجية (5)
- [6. المحارة / اللياسة الداخلية والخارجية](calculators/plastering-mahara.html) — وحدة مستقلة: `js/calculators/plastering-mahara.js`
- [7. السيراميك والبورسلان](calculators/ceramics-porcelain.html) — وحدة مستقلة: `js/calculators/ceramics-porcelain.js`
- [8. الرخام والجرانيت والدرج والمطابخ](calculators/marble-granite-stairs.html) — وحدة مستقلة: `js/calculators/marble-granite-stairs.js`
- [9. الدهانات والمعجون والجبس بورد](calculators/painting-gypsum.html) — وحدة مستقلة: `js/calculators/painting-gypsum.js`
- [12. الواجهات الخارجية والسقالات](calculators/exterior-facades.html) — وحدة مستقلة: `js/calculators/exterior-facades.js`

### ⚡ الكهرباء والسباكة والتكييف والعزل والمصاعد (5)
- [10. تأسيس الكهرباء والاستهلاك الشهري](calculators/electrical-foundation-consumption.html) — وحدة مستقلة: `js/calculators/electrical-foundation-consumption.js`
- [11. السباكة والصرف والخزانات](calculators/plumbing-drainage.html) — وحدة مستقلة: `js/calculators/plumbing-drainage.js`
- [13. المصاعد والتكلفة والصيانة](calculators/elevators-cost-maintenance.html) — وحدة مستقلة: `js/calculators/elevators-cost-maintenance.js`
- [14. الإضاءات والسبوتات والتكييف (BTU)](calculators/lighting-hvac-btu.html) — وحدة مستقلة: `js/calculators/lighting-hvac-btu.js`
- [15. العزل المائي والحراري والخزانات](calculators/waterproofing-thermal-insulation.html) — وحدة مستقلة: `js/calculators/waterproofing-thermal-insulation.js`

## إعادة توليد الصفحات والاختبار الآلي
```bash
node scripts/build-pages.mjs
node scripts/test-engine.mjs
```

## روابطنا الرسمية
- **موقع أبو الخير للتقنية:** https://abuelkher3344-del.github.io/
- **موقع نقل العفش (فاست سيف):** https://abuelkher3344-del.github.io/fast-safe-moving-sa/
- **صانع العقود والنماذج الرسمية:** https://abuelkher3344-del.github.io/contracts-builder-pro/

---
**محمود أبو الخير — مطوّر التطبيقات والأنظمة الرقمية** — جميع الأرقام والتقييمات البصرية تقديرية واسترشادية فقط.
