/* الحاسبة 6: المحارة / اللياسة الداخلية والخارجية */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'plastering-mahara',
    order: 6,
    category: 'finishing',
    icon: '🪣',
    badge: 'محارة / لياسة',
    title: 'حاسبة المحارة / اللياسة الداخلية والخارجية',
    shortTitle: 'المحارة / اللياسة الداخلية والخارجية',
    seoTitle: 'حاسبة المحارة واللياسة الداخلية والخارجية — الأسمنت والرمل والشبك والمصنعية',
    seoDesc: 'احسب كميات الأسمنت والرمل للطرطشة والمحارة/اللياسة الداخلية والخارجية بشكل منفصل، مع الشبك والزوايا الفسفورية والمصنعية.',
    summary: 'فصل كامل بين المحارة/اللياسة الداخلية والخارجية مع سمك كل منهما، الطرطشة، الشبك والزوايا، والمصنعية.',
    keywords: 'محارة لياسة محاره لياسه داخلية خارجية طرطشة بؤج اوتار اسمنت رمل شبك زوايا plaster mahara',
    visualMode: 'apartment',
    dimensionMap: { area: 'interiorArea' },
    defaultWaste: 7,
    fields: [
      { key: 'interiorArea', label: 'مساحة المحارة / اللياسة الداخلية (م²)', type: 'number', default: 280, min: 0, step: 5, hint: 'تقريباً مسطح الشقة × 2.8 إلى 3.0' },
      { key: 'exteriorArea', label: 'مساحة المحارة / اللياسة الخارجية (م²)', type: 'number', default: 120, min: 0, step: 5, hint: 'مساحة الواجهات المكشوفة' },
      { key: 'intThickCm', label: 'متوسط السمك الداخلي (سم)', type: 'number', default: 2.2, min: 0, max: 6, step: 0.2 },
      { key: 'extThickCm', label: 'متوسط السمك الخارجي (سم)', type: 'number', default: 3.0, min: 0, max: 6, step: 0.2 },
      { key: 'includeSpatter', label: 'تضمين طبقة الطرطشة المسمارية؟', type: 'select', default: 'yes', options: [
        { value: 'yes', label: 'نعم، تشمل الطرطشة' },
        { value: 'no', label: 'لا، مونة التلبيس فقط' }
      ] },
      { key: 'includeMeshCorners', label: 'تضمين الشبك الفايبر والزوايا؟', type: 'select', default: 'yes', options: [
        { value: 'yes', label: 'نعم، شبك فواصل وزوايا' },
        { value: 'no', label: 'لا يشمل' }
      ] }
    ],
    samplePreset: {
      interiorArea: 360,
      exteriorArea: 185,
      intThickCm: 2.5,
      extThickCm: 3.0,
      includeSpatter: 'yes',
      includeMeshCorners: 'yes',
      _wastePct: 7
    },
    priceFields: [
      { key: 'cementPerBag', label: 'سعر كيس / شكارة الأسمنت' },
      { key: 'sandPerM3', label: 'سعر متر الرمل' },
      { key: 'meshRoll', label: 'سعر رول الشبك والزوايا' },
      { key: 'plasterLaborPerM2', label: 'مصنعية المحارة الداخلية / م²' }
    ],
    tips: [
      'اللياسة الخارجية تكون أعلى سمكاً وتحتاج معالجة بالماء لمدة 3 أيام لتقليل الشروخ.',
      'ثبّت شبك الفايبر عند التقاء الخرسانة مع البلوك/الطوب قبل الطرطشة مباشرة.',
      'استلم العمل بالبؤج والأوتار والقدة الألمنيوم لضمان استقامة الزوايا قبل النقاشة.'
    ],
    faqs: [
      { q: 'المتر المربع محارة يستهلك كم أسمنت؟', a: 'في المتوسط 0.23 إلى 0.28 كيس أسمنت/م² (شاملة الطرطشة) حسب سمك التلبيس.' },
      { q: 'لماذا تفصل الحاسبة الداخلية عن الخارجية؟', a: 'لأن الواجهات الخارجية عادةً تتطلب سمكاً أكبر ومصنعية أعلى بسبب السقالات والتعرض للشمس.' }
    ],
    calculate(inputs, profile, h) {
      const intA = h.num(inputs.interiorArea);
      const extA = h.num(inputs.exteriorArea);
      const totalA = intA + extA;
      const intT = h.num(inputs.intThickCm) || 2.2;
      const extT = h.num(inputs.extThickCm) || 3.0;
      const spatterAdd = inputs.includeSpatter === 'yes' ? 0.05 : 0;

      const cementBags = intA * (0.20 * (intT / 2.5) + spatterAdd) + extA * (0.22 * (extT / 2.5) + spatterAdd);
      const sandM3 = intA * (0.028 * (intT / 2.5)) + extA * (0.032 * (extT / 2.5));
      const meshRolls = inputs.includeMeshCorners === 'yes' && totalA > 0 ? h.ceil(totalA / 45) : 0;

      h.addRow(`${h.terms.cementBag} (داخلي + خارجي)`, cementBags, 'كيس', h.prices.cementPerBag, true, 'مواد');
      h.addRow(`${h.terms.sand} للمونة والطرطشة`, sandM3, 'م³', h.prices.sandPerM3, true, 'مواد');
      if (meshRolls > 0) h.addRow('رولات شبك فايبر وزوايا فسفورية', meshRolls, 'رول', h.prices.meshRoll, false, 'مواد');
      if (intA > 0) h.addRow(`مصنعية ${h.terms.plaster} داخلية`, intA, 'م²', h.prices.plasterLaborPerM2, false, 'مصنعية');
      if (extA > 0) h.addRow(`مصنعية ${h.terms.plaster} خارجية`, extA, 'م²', h.prices.plasterLaborPerM2 * 1.25, false, 'مصنعية');

      return {
        isEmpty: totalA <= 0,
        kpis: [
          { label: `إجمالي مساحة ${h.terms.plaster}`, value: `${h.fmt(totalA, 1)} م²`, sub: `داخلي ${h.fmt(intA, 0)} • خارجي ${h.fmt(extA, 0)} م²` },
          { label: `${h.terms.cementBag}`, value: `${h.fmt(h.ceil(cementBags * h.wasteFactor), 0)} كيس`, sub: `${inputs.includeSpatter === 'yes' ? 'شامل الطرطشة' : 'بدون طرطشة'}` },
          { label: `${h.terms.sand} المطلوب`, value: `${h.fmt(sandM3 * h.wasteFactor, 2)} م³`, sub: `شامل هالك ${h.wastePct}%` },
          { label: 'الشبك والزوايا', value: `${meshRolls} رول`, sub: meshRolls > 0 ? 'مناطق التقاء الطوب والخرسانة' : 'غير مشمول' }
        ],
        quantityNote: `${h.fmt(totalA, 0)} م² ${h.terms.plaster} (داخلي+خارجي)`
      };
    }
  };
});
