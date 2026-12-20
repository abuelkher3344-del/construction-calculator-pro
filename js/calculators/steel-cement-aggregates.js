/* الحاسبة 4: حديد التسليح والأسمنت والرمل والسن/البطحا */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'steel-cement-aggregates',
    order: 4,
    category: 'structural',
    icon: '🔩',
    badge: 'حديد وأسمنت وسن',
    title: 'حاسبة حديد التسليح والأسمنت والرمل والسن / البطحا',
    shortTitle: 'حديد التسليح والأسمنت والرمل والسن',
    seoTitle: 'حاسبة حديد التسليح والأسمنت والرمل والسن والبطحا وعدد الأسياخ 12م',
    seoDesc: 'احسب وزن حديد التسليح بالطن والكيلوجرام، عدد الأسياخ (طول 12م)، سلك الرباط، شكاير الأسمنت، الرمل، والسن/البطحا/الزلط بدقة.',
    summary: 'حساب كميات الحديد (طن/سيخ 12م/سلك رباط)، شكاير الأسمنت، الرمل، والسن أو البطحا أو الزلط لأي حجم خرسانة.',
    keywords: 'حديد تسليح اسمنت أسمنت رمل سن بطحا بحص زلط سلك رباط سيخ اسياخ 12 متر خرسانة عظم steel cement sand aggregate',
    visualMode: 'land',
    dimensionMap: {},
    defaultWaste: 5,
    fields: [
      { key: 'structElement', label: 'العنصر الإنشائي', type: 'select', default: 'slab', options: [
        { value: 'footings', label: 'قواعد وأساسات (متوسط 85 كجم/م³)' },
        { value: 'columns', label: 'أعمدة خرسانية (متوسط 140 كجم/م³)' },
        { value: 'beams', label: 'كمرات / جسور (متوسط 120 كجم/م³)' },
        { value: 'slab', label: 'أسقف / بلاطات (متوسط 95 كجم/م³)' },
        { value: 'raft', label: 'لبشة مسلحة (متوسط 110 كجم/م³)' }
      ] },
      { key: 'concreteVolume', label: 'حجم الخرسانة المطلوب (م³)', type: 'number', default: 40, min: 0, step: 0.5 },
      { key: 'mixGrade', label: 'محتوى الأسمنت (كيس 50 كجم / م³)', type: 'select', default: '7', options: [
        { value: '5', label: '5 أكياس/م³ (عادية 250 كجم)' },
        { value: '6', label: '6 أكياس/م³ (مسلحة 300 كجم)' },
        { value: '7', label: '7 أكياس/م³ (قياسي 350 كجم)' },
        { value: '8', label: '8 أكياس/م³ (إجهاد عالٍ 400 كجم)' }
      ] },
      { key: 'steelRatioKg', label: 'نسبة التسليح (كجم حديد / م³)', type: 'number', default: 95, min: 0, max: 300, step: 5, hint: 'عدّلها حسب جدول التسليح الإنشائي' },
      { key: 'mainBarDia', label: 'قطر السيخ الغالب (مم)', type: 'select', default: '12', options: [
        { value: '10', label: '10 مم (وزن السيخ 12م ≈ 7.4 كجم)' },
        { value: '12', label: '12 مم (وزن السيخ 12م ≈ 10.66 كجم)' },
        { value: '16', label: '16 مم (وزن السيخ 12م ≈ 18.96 كجم)' },
        { value: '18', label: '18 مم (وزن السيخ 12م ≈ 24.0 كجم)' }
      ] },
      { key: 'aggType', label: 'نوع الركام الخشن', type: 'select', default: 'crushed', options: [
        { value: 'crushed', label: 'سن / بحص مكسر (قياسي)' },
        { value: 'gravel', label: 'زلط طبيعي متدرج' }
      ] }
    ],
    samplePreset: {
      structElement: 'columns',
      concreteVolume: 28,
      mixGrade: '8',
      steelRatioKg: 140,
      mainBarDia: '16',
      aggType: 'crushed',
      _wastePct: 5
    },
    priceFields: [
      { key: 'steelPerTon', label: 'سعر طن حديد التسليح' },
      { key: 'bindingWirePerKg', label: 'سعر كيلو سلك الرباط' },
      { key: 'cementPerBag', label: 'سعر كيس / شكارة الأسمنت' },
      { key: 'sandPerM3', label: 'سعر متر الرمل / البطحا' },
      { key: 'aggregatePerM3', label: 'سعر متر السن / الزلط' },
      { key: 'structuralLaborPerM3', label: 'مصنعية نجارة وحدادة وصب/م³' }
    ],
    tips: [
      'معادلة وزن السيخ القياسي (بطول 12م): (القطر² ÷ 162) × 12 بالكيلوجرام.',
      'سلك الرباط يُقدّر عادةً بنحو 12 إلى 15 كجم لكل طن حديد تسليح.',
      'التزم دائماً بلوحات وجداول التسليح المعتمدة من المهندس الإنشائي.'
    ],
    faqs: [
      { q: 'المتر المكعب خرسانة مسلحة يحتاج كم رمل وسن؟', a: 'الخلطة القياسية تحتاج قرابة 0.4 م³ رمل (أو بطحا) و0.8 م³ سن/زلط/بحص لكل متر مكعب.' },
      { q: 'الطن من حديد 12 مم به كم سيخ تقريباً؟', a: 'وزن السيخ الواحد (12م) ≈ 10.66 كجم، أي أن الطن يساوي نحو 94 سيخاً تقريباً.' }
    ],
    calculate(inputs, profile, h) {
      const vol = h.num(inputs.concreteVolume);
      const bagsPerM3 = h.num(inputs.mixGrade);
      const steelKgPerM3 = h.num(inputs.steelRatioKg);
      const dia = h.num(inputs.mainBarDia) || 12;
      const barWeight12m = ((dia * dia) / 162) * 12;

      const steelKg = vol * steelKgPerM3;
      const steelTons = steelKg / 1000;
      const barsCount = barWeight12m > 0 ? h.ceil((steelKg * h.wasteFactor) / barWeight12m) : 0;
      const bindingWireKg = steelTons * 14;
      const cementBags = vol * bagsPerM3;
      const sandM3 = vol * 0.4;
      const aggFactor = inputs.aggType === 'gravel' ? 0.82 : 0.8;
      const aggM3 = vol * aggFactor;
      const aggLabel = inputs.aggType === 'gravel' ? 'زلط طبيعي متدرج' : h.terms.aggregate;

      h.addRow('حديد التسليح (بالطن)', steelTons, 'طن', h.prices.steelPerTon, true, 'مواد');
      h.addRow('سلك رباط مجدول', bindingWireKg, 'كجم', h.prices.bindingWirePerKg, true, 'مواد');
      h.addRow(`${h.terms.cementBag} (50 كجم)`, cementBags, 'كيس', h.prices.cementPerBag, true, 'مواد');
      h.addRow(`${h.terms.sand}`, sandM3, 'م³', h.prices.sandPerM3, true, 'مواد');
      h.addRow(aggLabel, aggM3, 'م³', h.prices.aggregatePerM3, true, 'مواد');
      h.addRow('مصنعية حدادة ونجارة وصب', vol, 'م³', h.prices.structuralLaborPerM3, false, 'مصنعية');

      return {
        isEmpty: vol <= 0,
        kpis: [
          { label: 'حديد التسليح المطلوب', value: `${h.fmt(steelTons * h.wasteFactor, 2)} طن`, sub: `${h.fmt(steelKg * h.wasteFactor, 0)} كجم • ≈ ${h.fmt(barsCount, 0)} سيخ Ø${dia}` },
          { label: `${h.terms.cementBag}`, value: `${h.fmt(h.ceil(cementBags * h.wasteFactor), 0)} كيس`, sub: `${h.fmt((cementBags * h.wasteFactor) / 20, 2)} طن أسمنت` },
          { label: `${h.terms.sand} و${aggLabel}`, value: `${h.fmt(sandM3 * h.wasteFactor, 1)} / ${h.fmt(aggM3 * h.wasteFactor, 1)} م³`, sub: 'رمل 0.4 • سن/زلط 0.8 لكل م³' },
          { label: 'سلك الرباط التقديري', value: `${h.fmt(h.ceil(bindingWireKg * h.wasteFactor), 0)} كجم`, sub: 'معدل 14 كجم / طن حديد' }
        ],
        quantityNote: `${h.fmt(vol, 1)} م³ | ${h.fmt(steelTons * h.wasteFactor, 2)} طن حديد | ${h.ceil(cementBags * h.wasteFactor)} كيس أسمنت`,
        scenarioMults: { eco: 0.91, mid: 1.0, lux: 1.18 },
        scenarioDescs: {
          eco: 'حديد قياسي وخلط موقعي اقتصادي.',
          mid: 'حديد معتمد وخرسانة قياسية متوازنة.',
          lux: 'حديد تسليح عالي المقاومة وإضافات عازلة.'
        }
      };
    }
  };
});
