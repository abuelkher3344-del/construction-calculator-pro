/* الحاسبة 1: مساحة الأرض وتحويل الوحدات (متر / فدان / قيراط / سهم / أشكال مركبة) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'land-area-converter',
    order: 1,
    category: 'areas',
    icon: '🗺️',
    badge: 'مساحات وتحويلات',
    title: 'حاسبة مساحة الأرض وتحويل الوحدات (متر / فدان / قيراط / سهم)',
    shortTitle: 'مساحة الأرض وتحويل الوحدات',
    seoTitle: 'حاسبة مساحة الأرض — تحويل متر مربع إلى فدان وقيراط وسهم وأشكال مركبة',
    seoDesc: 'احسب مساحة الأرض بطول×عرض أو شكل مركب (حرف L) أو شبه منحرف وحوّل فوراً بين المتر المربع والفدان والقيراط والسهم وصافي البناء المسموح.',
    summary: 'طول×عرض، أشكال مركبة (حرف L)، شبه منحرف، وتحويل دقيق بين المتر المربع والفدان والقيراط والسهم وصافي البناء.',
    keywords: 'ارض أرض مساحة الارض تحويل وحدات متر مربع فدان قيراط سهم شكل مركب شبه منحرف صافي البناء ردود land',
    visualMode: 'land',
    dimensionMap: { length: 'length', width: 'width', area: 'directArea', modeKey: 'shapeMode', dimsVal: 'rect', directVal: 'direct' },
    defaultWaste: 0,
    fields: [
      { key: 'shapeMode', label: 'شكل الأرض / طريقة الحساب', type: 'select', default: 'rect', options: [
        { value: 'rect', label: 'مستطيلة / مربعة (طول × عرض)' },
        { value: 'compound', label: 'شكل مركب (قطعتان / حرف L)' },
        { value: 'trapezoid', label: 'شبه منحرف (ضلعان متوازيان × ارتفاع)' },
        { value: 'direct', label: 'إدخال المساحة مباشرة (م²)' },
        { value: 'feddan', label: 'إدخال بالفدان والقيراط والسهم' }
      ] },
      { key: 'length', label: 'طول الأرض / القطعة الأولى (م)', type: 'number', default: 25, min: 0, step: 0.1, showWhen: { shapeMode: ['rect', 'compound'] } },
      { key: 'width', label: 'عرض الأرض / القطعة الأولى (م)', type: 'number', default: 14, min: 0, step: 0.1, showWhen: { shapeMode: ['rect', 'compound'] } },
      { key: 'length2', label: 'طول القطعة الثانية (م)', type: 'number', default: 8, min: 0, step: 0.1, showWhen: { shapeMode: 'compound' }, hint: 'للأراضي على شكل حرف L أو جزأين' },
      { key: 'width2', label: 'عرض القطعة الثانية (م)', type: 'number', default: 5, min: 0, step: 0.1, showWhen: { shapeMode: 'compound' } },
      { key: 'sideTop', label: 'طول الضلع الأمامي الموازي (م)', type: 'number', default: 16, min: 0, step: 0.1, showWhen: { shapeMode: 'trapezoid' } },
      { key: 'sideBottom', label: 'طول الضلع الخلفي الموازي (م)', type: 'number', default: 20, min: 0, step: 0.1, showWhen: { shapeMode: 'trapezoid' } },
      { key: 'trapHeight', label: 'العمق العمودي بين الضلعين (م)', type: 'number', default: 18, min: 0, step: 0.1, showWhen: { shapeMode: 'trapezoid' } },
      { key: 'directArea', label: 'المساحة المباشرة (م²)', type: 'number', default: 350, min: 0, step: 1, showWhen: { shapeMode: 'direct' } },
      { key: 'feddanIn', label: 'عدد الأفدنة', type: 'number', default: 0, min: 0, step: 1, showWhen: { shapeMode: 'feddan' } },
      { key: 'qiratIn', label: 'عدد القراريط', type: 'number', default: 2, min: 0, step: 0.5, showWhen: { shapeMode: 'feddan' } },
      { key: 'sahmIn', label: 'عدد الأسهم', type: 'number', default: 0, min: 0, step: 0.5, showWhen: { shapeMode: 'feddan' } },
      { key: 'buildRatio', label: 'نسبة البناء المسموحة (%)', type: 'number', default: 60, min: 0, max: 100, step: 1, hint: 'غالباً 60% في المدن الجديدة' }
    ],
    samplePreset: {
      shapeMode: 'compound',
      length: 22,
      width: 15,
      length2: 10,
      width2: 6,
      sideTop: 16,
      sideBottom: 20,
      trapHeight: 18,
      directArea: 390,
      feddanIn: 0,
      qiratIn: 2,
      sahmIn: 5,
      buildRatio: 60,
      _wastePct: 0
    },
    priceFields: [
      { key: 'landSqm', label: 'سعر المتر المربع للأرض' }
    ],
    tips: [
      'المعايير الرسمية للتحويل: الفدان = 4200.833 م² = 24 قيراطاً، القيراط = 175.035 م² = 24 سهماً، السهم = 7.293 م².',
      'للأراضي غير المنتظمة على شكل حرف L استخدم خيار «شكل مركب» أو قسّم القطعة لمستطيلين ومثلثات.',
      'تحقق من الردود التنظيمية ونسبة البناء المعتمدة من الحي أو البلدية قبل إعداد المخطط المعماري.'
    ],
    faqs: [
      { q: 'القيراط كام متر مربع بالضبط؟', a: 'القيراط المصري الرسمي يساوي 175.035 م² تقريباً (1/24 من الفدان البالغ 4200.833 م²).' },
      { q: 'الفدان كام قيراط وكام سهم؟', a: 'الفدان = 24 قيراطاً = 576 سهماً، والقيراط الواحد = 24 سهماً.' },
      { q: 'كيف أحسب صافي مسطح البناء للدور الأرضي؟', a: 'اضرب إجمالي مساحة الأرض في نسبة البناء المسموحة (مثال: 350 م² × 60% = 210 م²).' }
    ],
    calculate(inputs, profile, h) {
      let area = 0;
      let perimeter = 0;
      const mode = inputs.shapeMode || 'rect';
      if (mode === 'rect') {
        const L = h.num(inputs.length);
        const W = h.num(inputs.width);
        area = L * W;
        perimeter = (L > 0 || W > 0) ? 2 * (L + W) : 0;
      } else if (mode === 'compound') {
        const L1 = h.num(inputs.length);
        const W1 = h.num(inputs.width);
        const L2 = h.num(inputs.length2);
        const W2 = h.num(inputs.width2);
        area = L1 * W1 + L2 * W2;
        perimeter = area > 0 ? 2 * (L1 + W1) + 2 * Math.min(L2, W2) : 0;
      } else if (mode === 'trapezoid') {
        const a = h.num(inputs.sideTop);
        const b = h.num(inputs.sideBottom);
        const ht = h.num(inputs.trapHeight);
        area = ((a + b) / 2) * ht;
        const slant = Math.sqrt(Math.pow(Math.abs(b - a) / 2, 2) + Math.pow(ht, 2));
        perimeter = area > 0 ? a + b + 2 * slant : 0;
      } else if (mode === 'direct') {
        area = h.num(inputs.directArea);
        perimeter = area > 0 ? 4 * Math.sqrt(area) : 0;
      } else {
        area = h.num(inputs.feddanIn) * h.FEDDAN_M2 + h.num(inputs.qiratIn) * h.QIRAT_M2 + h.num(inputs.sahmIn) * h.SAHM_M2;
        perimeter = area > 0 ? 4 * Math.sqrt(area) : 0;
      }

      const buildRatio = Math.min(100, Math.max(0, h.num(inputs.buildRatio)));
      const buildArea = area * (buildRatio / 100);
      const setbacks = Math.max(0, area - buildArea);
      const fqs = h.splitFeddan(area);
      const qiratTotal = area / h.QIRAT_M2;
      const sahmTotal = area / h.SAHM_M2;
      const feddanTotal = area / h.FEDDAN_M2;

      h.addRow('تقدير قيمة الأرض (بالمتر المربع)', area, 'م²', h.prices.landSqm, false, 'مواد');

      return {
        isEmpty: area <= 0,
        kpis: [
          { label: 'المساحة الإجمالية (م²)', value: `${h.fmt(area, 2)} م²`, sub: `المحيط التقريبي: ${h.fmt(perimeter, 1)} م` },
          { label: 'فدان / قيراط / سهم', value: `${fqs.f} فدان • ${fqs.q} قيراط • ${fqs.s} سهم`, sub: `إجمالي ${h.fmt(qiratTotal, 3)} قيراط` },
          { label: 'إجمالي الأسهم والفدان', value: `${h.fmt(sahmTotal, 2)} سهم`, sub: `${h.fmt(feddanTotal, 4)} فدان` },
          { label: `صافي البناء المسموح (${buildRatio}%)`, value: `${h.fmt(buildArea, 2)} م²`, sub: `الردود والمناور: ${h.fmt(setbacks, 1)} م²` }
        ],
        quantityNote: `${h.fmt(area, 1)} م² (${h.fmt(qiratTotal, 2)} قيراط)`,
        scenarioMults: { eco: 0.82, mid: 1.0, lux: 1.35 },
        scenarioDescs: {
          eco: 'شارع فرعي / موقع جانبي.',
          mid: 'موقع متوسط وخدمات متكاملة.',
          lux: 'ناصية / شارع رئيسي وموقع مميز.'
        }
      };
    }
  };
});
