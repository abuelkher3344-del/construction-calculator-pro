/* الحاسبة 7: السيراميك والبورسلان (مع حساب الكراتين والوزرة والهالك) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'ceramics-porcelain',
    order: 7,
    category: 'finishing',
    icon: '💠',
    badge: 'سيراميك وبورسلان',
    title: 'حاسبة السيراميك والبورسلان (الكراتين والوزرة والهالك)',
    shortTitle: 'السيراميك والبورسلان',
    seoTitle: 'حاسبة السيراميك والبورسلان — حساب الكراتين والوزرة والغراء والروبة والهالك',
    seoDesc: 'احسب أمتار السيراميك والبورسلان للأرضيات والحوائط، عدد الكراتين الدقيق، طول الوزرة/النعلة، الغراء أو المونة والترويبة والهالك.',
    summary: 'حساب دقيق للسيراميك والبورسلان مع عدد الكراتين، الوزرة/النعلة، نمط التركيب، الغراء/المونة، والهالك.',
    keywords: 'سيراميك بورسلان بورسلين كراتين كرتونة وزرة نعلة غراء لصق سقية ترويبة ارضيات حوائط هالك ceramic porcelain tile',
    visualMode: 'apartment',
    dimensionMap: { area: 'floorArea' },
    defaultWaste: 10,
    fields: [
      { key: 'floorArea', label: 'مساحة الأرضيات (م²)', type: 'number', default: 105, min: 0, step: 1 },
      { key: 'wallArea', label: 'مساحة حوائط الحمامات والمطبخ (م²)', type: 'number', default: 48, min: 0, step: 1 },
      { key: 'materialClass', label: 'نوع الخامة', type: 'select', default: 'ceramic', options: [
        { value: 'ceramic', label: 'سيراميك' },
        { value: 'porcelain', label: 'بورسلان' }
      ] },
      { key: 'tileSize', label: 'مقاس البلاطة الغالب', type: 'select', default: '60x60', options: [
        { value: '40x40', label: '40×40 سم (كرتونة ≈ 1.44 م²)' },
        { value: '60x60', label: '60×60 سم (كرتونة ≈ 1.44 م²)' },
        { value: '80x80', label: '80×80 سم (كرتونة ≈ 1.92 م²)' },
        { value: '60x120', label: '60×120 سم (كرتونة ≈ 1.44 م²)' },
        { value: '30x60', label: '30×60 سم (كرتونة ≈ 1.44 م²)' }
      ] },
      { key: 'layoutPattern', label: 'نمط التركيب', type: 'select', default: 'straight', options: [
        { value: 'straight', label: 'تركيب مستقيم عادي' },
        { value: 'diagonal', label: 'تركيب مائل 45° (+5% هالك إضافي)' }
      ] },
      { key: 'installMethod', label: 'طريقة التثبيت', type: 'select', default: 'mortar', options: [
        { value: 'mortar', label: 'مونة رمل وأسمنت' },
        { value: 'glue', label: 'غراء / مادة لصق (موصى به للبورسلان)' }
      ] },
      { key: 'skirtingM', label: 'طول الوزرة / النعلة (م.ط)', type: 'number', default: 68, min: 0, step: 1 }
    ],
    samplePreset: {
      floorArea: 140,
      wallArea: 62,
      materialClass: 'porcelain',
      tileSize: '60x120',
      layoutPattern: 'straight',
      installMethod: 'glue',
      skirtingM: 88,
      _wastePct: 12
    },
    priceFields: [
      { key: 'ceramicPerM2', label: 'سعر متر السيراميك' },
      { key: 'porcelainPerM2', label: 'سعر متر البورسلان' },
      { key: 'ceramicLaborPerM2', label: 'مصنعية التركيب / م²' },
      { key: 'tileGlueBag', label: 'سعر كيس الغراء / اللصق' },
      { key: 'groutPerKg', label: 'سعر كيلو السقية / الترويبة' },
      { key: 'cementPerBag', label: 'سعر كيس الأسمنت' },
      { key: 'sandPerM3', label: 'سعر متر الرمل' }
    ],
    tips: [
      'اشترِ جميع الكراتين من نفس رقم التشغيل (Tone / Batch) لتوحيد الدرجة اللونية والمقاس.',
      'للبورسلان قليل الامتصاص للماء استخدم مادة لصق (غراء) مخصصة ومشطاً مشرشراً.',
      'عند التركيب المائل 45° أو المقاسات الكبيرة (60×120) احتفظ باحتياطي هالك أعلى.'
    ],
    faqs: [
      { q: 'كم تغطي الكرتونة في مقاس 60×60؟', a: 'الكرتونة القياسية تحتوي غالباً 4 بلاطات وتغطي 1.44 م².' },
      { q: 'كيف تُحسب الوزرة / النعلة؟', a: 'يُقاس محيط الغرف مطروحاً منه عرض الأبواب بالمتر الطولي، ويعادل ارتفاع 10 سم تقريباً (0.1 م² لكل م.ط).' }
    ],
    calculate(inputs, profile, h) {
      const floorA = h.num(inputs.floorArea);
      const wallA = h.num(inputs.wallArea);
      const skirtM = h.num(inputs.skirtingM);
      const skirtArea = skirtM * 0.1;
      const totalA = floorA + wallA;
      const layoutExtra = inputs.layoutPattern === 'diagonal' ? 1.05 : 1.0;
      const effectiveWf = h.wasteFactor * layoutExtra;

      const boxCov = { '40x40': 1.44, '60x60': 1.44, '80x80': 1.92, '60x120': 1.44, '30x60': 1.44 }[inputs.tileSize] || 1.44;
      const totalWithSkirt = totalA + skirtArea;
      const boxes = totalWithSkirt > 0 ? h.ceil((totalWithSkirt * effectiveWf) / boxCov) : 0;
      const matPrice = inputs.materialClass === 'porcelain' ? h.prices.porcelainPerM2 : h.prices.ceramicPerM2;
      const matLabel = inputs.materialClass === 'porcelain' ? 'خامة بورسلان' : 'خامة سيراميك';

      h.addRow(`${matLabel} (أرضيات + حوائط + ${h.terms.skirting})`, totalWithSkirt * layoutExtra, 'م²', matPrice, true, 'مواد');
      if (inputs.installMethod === 'glue') {
        h.addRow(h.terms.glue, totalA / 4.2, 'كيس', h.prices.tileGlueBag, true, 'مواد');
      } else {
        h.addRow(`${h.terms.cementBag} للمونة`, totalA * 0.24, 'كيس', h.prices.cementPerBag, true, 'مواد');
        h.addRow(`${h.terms.sand} للفرش والمونة`, totalA * 0.055, 'م³', h.prices.sandPerM3, true, 'مواد');
      }
      h.addRow(`${h.terms.grout} (حشو الفواصل)`, totalA * 0.28, 'كجم', h.prices.groutPerKg, true, 'مواد');
      h.addRow('مصنعية التركيب والوزرة', totalA + skirtM * 0.25, 'م²', h.prices.ceramicLaborPerM2, false, 'مصنعية');

      return {
        isEmpty: totalA <= 0 && skirtM <= 0,
        kpis: [
          { label: 'المساحة المطلوبة مع الهالك', value: `${h.fmt(totalWithSkirt * effectiveWf, 1)} م²`, sub: `صافي: ${h.fmt(totalA, 1)} م² • ${h.terms.skirting}: ${h.fmt(skirtM, 0)} م.ط` },
          { label: 'عدد الكراتين الدقيق', value: `${h.fmt(boxes, 0)} كرتونة`, sub: `تغطية الكرتونة ${boxCov} م²` },
          { label: inputs.installMethod === 'glue' ? h.terms.glue : 'الأسمنت والرمل', value: inputs.installMethod === 'glue' ? `${h.fmt(h.ceil((totalA / 4.2) * h.wasteFactor), 0)} كيس` : `${h.fmt(h.ceil(totalA * 0.24 * h.wasteFactor), 0)} كيس / ${h.fmt(totalA * 0.055 * h.wasteFactor, 1)} م³`, sub: inputs.layoutPattern === 'diagonal' ? 'شامل +5% تركيب مائل' : 'تركيب مستقيم' },
          { label: h.terms.grout, value: `${h.fmt(h.ceil(totalA * 0.28 * h.wasteFactor), 0)} كجم`, sub: 'يوصى بصلايب تسوية' }
        ],
        quantityNote: `${h.fmt(totalWithSkirt * effectiveWf, 1)} م² (${boxes} كرتونة)`,
        scenarioMults: { eco: 0.85, mid: 1.0, lux: 1.48 },
        scenarioDescs: {
          eco: 'فرز عملي اقتصادي بتكلفة مضبوطة.',
          mid: 'فرز أول متوازن بجودة ممتازة.',
          lux: 'خامات إسباني/هندي فاخرة ومواد لصق ممتازة.'
        }
      };
    }
  };
});
