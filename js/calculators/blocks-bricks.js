/* الحاسبة 5: البلوك والطوب والمونة (مع خصم الأبواب والشبابيك ونسبة الهالك) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'blocks-bricks',
    order: 5,
    category: 'structural',
    icon: '🧱',
    badge: 'طوب وبلوك ومونة',
    title: 'حاسبة البلوك والطوب والمونة (مع خصم الأبواب والشبابيك)',
    shortTitle: 'البلوك والطوب والمونة',
    seoTitle: 'حاسبة البلوك والطوب الأحمر والمونة — مع خصم الأبواب والشبابيك والهالك',
    seoDesc: 'احسب عدد الطوب الأحمر أو الدوبل أو البلوك الأسمنتي أو العازل بعد خصم مساحة الأبواب والشبابيك مع شكاير الأسمنت والرمل ومصنعية المباني.',
    summary: 'حساب دقيق لعدد الطوب أو البلوك ومونة الأسمنت والرمل مع خصم الأبواب والشبابيك ونسبة الهالك.',
    keywords: 'طوب بلوك مونة مباني قواطع طوب احمر طفلي دوبل بلوك اسمنتي عازل خصم ابواب شبابيك هالك brick block masonry',
    visualMode: 'facade',
    dimensionMap: { length: 'wallsLength', width: 'wallsHeight', area: 'grossWallArea', modeKey: 'areaInputMode', dimsVal: 'dims', directVal: 'direct' },
    defaultWaste: 7,
    fields: [
      { key: 'areaInputMode', label: 'طريقة إدخال الحوائط', type: 'select', default: 'dims', options: [
        { value: 'dims', label: 'إجمالي طول الحوائط × الارتفاع' },
        { value: 'direct', label: 'إدخال المساحة الإجمالية مباشرة (م²)' }
      ] },
      { key: 'wallsLength', label: 'إجمالي طول الحوائط (م)', type: 'number', default: 46, min: 0, step: 0.5, showWhen: { areaInputMode: 'dims' } },
      { key: 'wallsHeight', label: 'ارتفاع الحوائط (م)', type: 'number', default: 3, min: 0, max: 8, step: 0.1, showWhen: { areaInputMode: 'dims' } },
      { key: 'grossWallArea', label: 'المساحة الإجمالية للحوائط (م²)', type: 'number', default: 138, min: 0, step: 1, showWhen: { areaInputMode: 'direct' } },
      { key: 'doorsCount', label: 'عدد الأبواب المخصومة', type: 'number', default: 4, min: 0, step: 1 },
      { key: 'doorUnitArea', label: 'مساحة الباب الواحد (م²)', type: 'number', default: 2.0, min: 0, step: 0.1 },
      { key: 'windowsCount', label: 'عدد الشبابيك المخصومة', type: 'number', default: 5, min: 0, step: 1 },
      { key: 'windowUnitArea', label: 'مساحة الشباك الواحد (م²)', type: 'number', default: 2.25, min: 0, step: 0.1 },
      { key: 'brickType', label: 'نوع الطوب / البلوك', type: 'select', default: 'cement20', options: [
        { value: 'redSmall', label: 'طوب أحمر طفلي (24×11×6 سم)' },
        { value: 'redDouble', label: 'طوب أحمر دوبل (24×11×12 سم)' },
        { value: 'cement20', label: 'بلوك أسمنتي (40×20×20 سم)' },
        { value: 'lightBlock', label: 'بلوك خفيف / عازل حراري (40×20×20)' }
      ] },
      { key: 'wallThick', label: 'سماكة الحائط', type: 'select', default: 'half', options: [
        { value: 'half', label: 'مفرد / نصف طوبة (10–12 سم)' },
        { value: 'full', label: 'مزدوج / طوبة كاملة (20–25 سم)' }
      ] }
    ],
    samplePreset: {
      areaInputMode: 'dims',
      wallsLength: 62,
      wallsHeight: 3.0,
      grossWallArea: 186,
      doorsCount: 5,
      doorUnitArea: 2.1,
      windowsCount: 6,
      windowUnitArea: 2.25,
      brickType: 'redDouble',
      wallThick: 'half',
      _wastePct: 7
    },
    priceFields: [
      { key: 'redBrickPer1000', label: 'سعر 1000 طوبة حمراء عادية' },
      { key: 'doubleBrickPer1000', label: 'سعر 1000 طوبة حمراء دوبل' },
      { key: 'cementBlockPerUnit', label: 'سعر البلوك الأسمنتي الواحد' },
      { key: 'lightBlockPerUnit', label: 'سعر البلوك العازل الواحد' },
      { key: 'cementPerBag', label: 'سعر كيس / شكارة الأسمنت' },
      { key: 'sandPerM3', label: 'سعر متر الرمل' },
      { key: 'masonryLaborPerM2', label: 'مصنعية المباني لكل م²' }
    ],
    tips: [
      'خصم الأبواب والشبابيك يجنبك شراء كميات فائضة من الطوب أو البلوك والمونة.',
      'اترك نسبة هالك 5–8% لتغطية الكسر والقص عند الزوايا وأكتاف الأبواب.',
      'رش الطوب بالماء قبل البناء يمنع امتصاص مياه المونة ويقوي تماسك الحائط.'
    ],
    faqs: [
      { q: 'المتر المربع مباني يحتاج كم بلوك 40×20؟', a: 'يحتاج نحو 12.5 بلوك صافي/م²، ومع هالك 7% يصبح قرابة 13–14 بلوك/م².' },
      { q: 'المتر المربع طوب أحمر طفلي يحتاج كم طوبة؟', a: 'في نصف طوبة نحو 58 طوبة/م² صافي، وفي طوبة كاملة نحو 116 طوبة/م² صافي قبل الهالك.' }
    ],
    calculate(inputs, profile, h) {
      const grossArea = inputs.areaInputMode === 'direct'
        ? h.num(inputs.grossWallArea)
        : h.num(inputs.wallsLength) * h.num(inputs.wallsHeight);
      const openings = h.num(inputs.doorsCount) * h.num(inputs.doorUnitArea) + h.num(inputs.windowsCount) * h.num(inputs.windowUnitArea);
      const netArea = Math.max(0, grossArea - openings);

      const type = inputs.brickType || 'cement20';
      const thickMult = inputs.wallThick === 'full' ? 2 : 1;
      let unitsPerM2 = 12.5;
      let unitLabel = 'بلوك أسمنتي';
      let unitPrice = h.prices.cementBlockPerUnit;
      let cementPerM2 = 0.22;
      let sandPerM2 = 0.032;

      if (type === 'redSmall') {
        unitsPerM2 = 58 * thickMult;
        unitLabel = 'طوبة حمراء';
        unitPrice = h.prices.redBrickPer1000 / 1000;
        cementPerM2 = 0.28 * thickMult;
        sandPerM2 = 0.04 * thickMult;
      } else if (type === 'redDouble') {
        unitsPerM2 = 30 * thickMult;
        unitLabel = 'طوبة دوبل';
        unitPrice = h.prices.doubleBrickPer1000 / 1000;
        cementPerM2 = 0.24 * thickMult;
        sandPerM2 = 0.035 * thickMult;
      } else if (type === 'lightBlock') {
        unitsPerM2 = 12.5 * (thickMult === 2 ? 1.5 : 1);
        unitLabel = 'بلوك عازل';
        unitPrice = h.prices.lightBlockPerUnit;
        cementPerM2 = 0.16;
        sandPerM2 = 0.02;
      } else {
        unitsPerM2 = 12.5 * (thickMult === 2 ? 1.85 : 1);
        unitLabel = 'بلوك أسمنتي';
        unitPrice = h.prices.cementBlockPerUnit;
        cementPerM2 = 0.22 * (thickMult === 2 ? 1.5 : 1);
        sandPerM2 = 0.032 * (thickMult === 2 ? 1.5 : 1);
      }

      const totalUnits = netArea * unitsPerM2;
      const cementBags = netArea * cementPerM2;
      const sandM3 = netArea * sandPerM2;

      h.addRow(`توريد ${unitLabel}`, totalUnits, unitLabel, unitPrice, true, 'مواد');
      h.addRow(`${h.terms.cementBag} للمونة`, cementBags, 'كيس', h.prices.cementPerBag, true, 'مواد');
      h.addRow(`${h.terms.sand} للمونة`, sandM3, 'م³', h.prices.sandPerM3, true, 'مواد');
      h.addRow('مصنعية المباني', netArea, 'م²', h.prices.masonryLaborPerM2 * (thickMult === 2 ? 1.35 : 1), false, 'مصنعية');

      return {
        isEmpty: netArea <= 0,
        kpis: [
          { label: `الكمية المطلوبة (${unitLabel})`, value: `${h.fmt(h.ceil(totalUnits * h.wasteFactor), 0)}`, sub: `الصافي: ${h.fmt(h.ceil(totalUnits), 0)} + هالك ${h.wastePct}%` },
          { label: 'صافي الحوائط (بعد الخصم)', value: `${h.fmt(netArea, 1)} م²`, sub: `إجمالي ${h.fmt(grossArea, 1)} م² − فتحات ${h.fmt(openings, 1)} م²` },
          { label: `${h.terms.cementBag} للمونة`, value: `${h.fmt(h.ceil(cementBags * h.wasteFactor), 0)} كيس`, sub: 'مونة بناء قياسية' },
          { label: `${h.terms.sand} للمونة`, value: `${h.fmt(sandM3 * h.wasteFactor, 2)} م³`, sub: 'نظيف وخالٍ من الأملاح' }
        ],
        quantityNote: `${h.fmt(netArea, 1)} م² (${h.ceil(totalUnits * h.wasteFactor)} ${unitLabel})`
      };
    }
  };
});
