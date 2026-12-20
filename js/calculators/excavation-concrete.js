/* الحاسبة 3: الحفر والردم والخرسانة العادية والمسلحة */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'excavation-concrete',
    order: 3,
    category: 'structural',
    icon: '🚜',
    badge: 'حفر وخرسانة',
    title: 'حاسبة الحفر والردم والخرسانة العادية والمسلحة',
    shortTitle: 'الحفر والردم والخرسانة العادية والمسلحة',
    seoTitle: 'حاسبة الحفر والردم والإحلال والخرسانة العادية والمسلحة — بالمتر المكعب',
    seoDesc: 'احسب مكعبات الحفر بالرفرفة والانتفاش وعدد نقلات القلاب وطبقة الإحلال والردم، مع حجم وتكلفة الخرسانة العادية (النظافة) والخرسانة المسلحة.',
    summary: 'حفر وردم وإحلال وعدد القلابات مع حساب صافي الخرسانة العادية (النظافة) والخرسانة المسلحة للأساسات والأسقف.',
    keywords: 'حفر ردم احلال قلاب تربة انتفاش خرسانة عادية خرسانه مسلحه نظافة قواعد لبشة سقف excavation concrete',
    visualMode: 'land',
    dimensionMap: { length: 'buildLength', width: 'buildWidth' },
    defaultWaste: 5,
    fields: [
      { key: 'buildLength', label: 'طول مسطح المبنى (م)', type: 'number', default: 20, min: 0, step: 0.5 },
      { key: 'buildWidth', label: 'عرض مسطح المبنى (م)', type: 'number', default: 12, min: 0, step: 0.5 },
      { key: 'excDepth', label: 'عمق الحفر (م)', type: 'number', default: 2.2, min: 0, max: 14, step: 0.1 },
      { key: 'excOffset', label: 'رفرفة الحفر حول المبنى (م)', type: 'number', default: 1.0, min: 0, max: 4, step: 0.25 },
      { key: 'swellFactor', label: 'معامل انتفاش التربة', type: 'number', default: 1.25, min: 1.0, max: 1.6, step: 0.05 },
      { key: 'truckCap', label: 'سعة القلاب (م³)', type: 'number', default: 14, min: 1, max: 35, step: 1 },
      { key: 'replacementThick', label: 'سمك طبقة الإحلال (م)', type: 'number', default: 0.5, min: 0, max: 3, step: 0.1 },
      { key: 'backfillPct', label: 'نسبة الردم من الحفر (%)', type: 'number', default: 35, min: 0, max: 95, step: 5 },
      { key: 'plainConcThick', label: 'سمك الخرسانة العادية / النظافة (م)', type: 'number', default: 0.2, min: 0, max: 1.0, step: 0.05, hint: 'غالباً 0.10م إلى 0.30م تحت القواعد' },
      { key: 'rcElementType', label: 'نظام الخرسانة المسلحة', type: 'select', default: 'footings', options: [
        { value: 'footings', label: 'قواعد منفصلة + سملات (معامل تغطية 42%)' },
        { value: 'combined', label: 'قواعد مشتركة / شريطية (معامل تغطية 60%)' },
        { value: 'raft', label: 'لبشة مسلحة كاملة (معامل تغطية 100%)' },
        { value: 'slab', label: 'سقف / بلاطة مسلحة (معامل تغطية 100%)' }
      ] },
      { key: 'rcThickness', label: 'متوسط سمك الخرسانة المسلحة (م)', type: 'number', default: 0.55, min: 0, max: 2.5, step: 0.05 }
    ],
    samplePreset: {
      buildLength: 18,
      buildWidth: 14,
      excDepth: 2.5,
      excOffset: 1.0,
      swellFactor: 1.25,
      truckCap: 16,
      replacementThick: 0.4,
      backfillPct: 30,
      plainConcThick: 0.25,
      rcElementType: 'raft',
      rcThickness: 0.6,
      _wastePct: 5
    },
    priceFields: [
      { key: 'excavationPerM3', label: 'سعر حفر المتر المكعب' },
      { key: 'haulingPerLoad', label: 'تكلفة نقلة القلاب' },
      { key: 'replacementPerM3', label: 'سعر متر الإحلال والدمك' },
      { key: 'backfillPerM3', label: 'سعر متر الردم النظيف والدمك' },
      { key: 'plainConcretePerM3', label: 'سعر متر الخرسانة العادية' },
      { key: 'concretePerM3', label: 'سعر متر الخرسانة المسلحة' },
      { key: 'structuralLaborPerM3', label: 'مصنعية نجارة وحدادة وصب/م³' }
    ],
    tips: [
      'التربة الطينية والصخرية تنتفش بنسبة 1.30–1.40 مقارنة بالرملية 1.15–1.25.',
      'نفّذ الردم على طبقات لا تتجاوز 25–30 سم مع الرش والدمك الجيد.',
      'راجع تقرير جسّات التربة لتحديد عمق الحفر وسمك الإحلال والخرسانة العادية المعتمدة.'
    ],
    faqs: [
      { q: 'ما الفرق بين الخرسانة العادية والمسلحة؟', a: 'الخرسانة العادية (النظافة) بدون حديد تسليح وتُصب أسفل الأساسات لتسوية السطح وحماية المسلحة من التربة.' },
      { q: 'كيف يُحسب عدد قلابات نقل المخلفات؟', a: 'حجم الحفر الهندسي × معامل الانتفاش ÷ سعة القلاب الواحد مع التقريب لأعلى.' }
    ],
    calculate(inputs, profile, h) {
      const L = h.num(inputs.buildLength);
      const W = h.num(inputs.buildWidth);
      const D = h.num(inputs.excDepth);
      const off = h.num(inputs.excOffset);
      const baseFootprint = L * W;
      const excFootprint = (L > 0 && W > 0) ? (L + 2 * off) * (W + 2 * off) : 0;
      const excVol = excFootprint * D;
      const swell = Math.max(1.0, h.num(inputs.swellFactor) || 1);
      const looseVol = excVol * swell;
      const cap = h.num(inputs.truckCap);
      const loads = (looseVol > 0 && cap > 0) ? h.ceil(looseVol / cap) : 0;
      const replVol = excFootprint * h.num(inputs.replacementThick);
      const backfillVol = excVol * (Math.min(100, h.num(inputs.backfillPct)) / 100);

      const plainVol = baseFootprint * h.num(inputs.plainConcThick);
      const covMap = { footings: 0.42, combined: 0.60, raft: 1.0, slab: 1.0 };
      const cov = covMap[inputs.rcElementType] || 0.42;
      const rcVol = baseFootprint * cov * h.num(inputs.rcThickness);

      h.addRow('أعمال الحفر الهندسي', excVol, 'م³', h.prices.excavationPerM3, false, 'مصنعية');
      h.addRow(`نقل مخلفات الحفر (${h.terms.dumpTruck})`, loads, 'نقلة', h.prices.haulingPerLoad, false, 'مصنعية');
      if (replVol > 0) h.addRow('توريد ودمك طبقة الإحلال', replVol, 'م³', h.prices.replacementPerM3, true, 'مواد');
      if (backfillVol > 0) h.addRow('ردم نظيف على طبقات والدمك', backfillVol, 'م³', h.prices.backfillPerM3, true, 'مواد');
      if (plainVol > 0) h.addRow('خرسانة عادية (نظافة / فرشة)', plainVol, 'م³', h.prices.plainConcretePerM3, true, 'مواد');
      if (rcVol > 0) {
        h.addRow('خرسانة مسلحة (توريد / صب)', rcVol, 'م³', h.prices.concretePerM3, true, 'مواد');
        h.addRow('مصنعية نجارة وحدادة وصب للمسلحة', rcVol, 'م³', h.prices.structuralLaborPerM3, false, 'مصنعية');
      }

      return {
        isEmpty: baseFootprint <= 0 && excVol <= 0,
        kpis: [
          { label: 'حجم الحفر الهندسي', value: `${h.fmt(excVol, 1)} م³`, sub: `منتفش: ${h.fmt(looseVol, 1)} م³ (${loads} نقلة)` },
          { label: 'الإحلال والردم', value: `${h.fmt(replVol + backfillVol, 1)} م³`, sub: `إحلال ${h.fmt(replVol, 1)} • ردم ${h.fmt(backfillVol, 1)}` },
          { label: 'الخرسانة العادية (النظافة)', value: `${h.fmt(plainVol * h.wasteFactor, 2)} م³`, sub: `الصافي: ${h.fmt(plainVol, 2)} م³` },
          { label: 'الخرسانة المسلحة', value: `${h.fmt(rcVol * h.wasteFactor, 2)} م³`, sub: `تغطية ${h.fmt(cov * 100, 0)}% • الصافي ${h.fmt(rcVol, 2)} م³` }
        ],
        quantityNote: `حفر ${h.fmt(excVol, 0)} م³ | عادية ${h.fmt(plainVol, 1)} م³ | مسلحة ${h.fmt(rcVol, 1)} م³`,
        scenarioMults: { eco: 0.88, mid: 1.0, lux: 1.24 },
        scenarioDescs: {
          eco: 'تربة رملية وخلط موقعي قياسي.',
          mid: 'تنفيذ هندسي قياسي وخرسانة جاهزة.',
          lux: 'تربة صخرية/سند جوانب وإضافات عزل.'
        }
      };
    }
  };
});
