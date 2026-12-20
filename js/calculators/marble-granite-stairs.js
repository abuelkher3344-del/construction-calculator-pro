/* الحاسبة 8: الرخام والجرانيت والدرج والمطابخ */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'marble-granite-stairs',
    order: 8,
    category: 'finishing',
    icon: '🪨',
    badge: 'رخام وجرانيت',
    title: 'حاسبة الرخام والجرانيت والدرج والمطابخ',
    shortTitle: 'الرخام والجرانيت والدرج والمطابخ',
    seoTitle: 'حاسبة الرخام والجرانيت والسلالم والدرج ورخام المطابخ — كميات وتكلفة',
    seoDesc: 'احسب كميات وتكلفة أرضيات وحوائط الرخام والجرانيت، درجات السلم (نائمة + قائمة + بسطات)، وقرصة المطبخ والوزرة والجلي والتلميع.',
    summary: 'حساب الرخام المحلي والمستورد والجرانيت للأرضيات، درج السلم (نائمة+قائمة)، البسطات، ورخام المطابخ مع الجلي.',
    keywords: 'رخام جرانيت درج سلم سلالم مطبخ مطابخ قرصة بسطات جلي تلميع marble granite stairs kitchen',
    visualMode: 'apartment',
    dimensionMap: { area: 'floorWallArea' },
    defaultWaste: 10,
    fields: [
      { key: 'stoneType', label: 'نوع الحجر الأساسي', type: 'select', default: 'localMarble', options: [
        { value: 'localMarble', label: 'رخام محلي (جلالة / تريستا / صني)' },
        { value: 'importedMarble', label: 'رخام مستورد (إمبرادور / كرارا / بريشيا)' },
        { value: 'granite', label: 'جرانيت طبيعي (جندولا / حلايب / أسود أسواني)' }
      ] },
      { key: 'floorWallArea', label: 'مساحة الأرضيات والحوائط (م²)', type: 'number', default: 45, min: 0, step: 1 },
      { key: 'stairSteps', label: 'عدد درجات السلم (نائمة + قائمة)', type: 'number', default: 20, min: 0, step: 1 },
      { key: 'stepWidthM', label: 'متوسط عرض الدرجة الواحدة (م)', type: 'number', default: 1.2, min: 0, max: 5, step: 0.1 },
      { key: 'landingsArea', label: 'مساحة البسطات / الصدفات (م²)', type: 'number', default: 8, min: 0, step: 0.5 },
      { key: 'kitchenCounterM', label: 'طول رخام المطبخ / الكاونتر (م.ط)', type: 'number', default: 4.5, min: 0, step: 0.2 },
      { key: 'includePolishing', label: 'تضمين أعمال الجلي والتلميع بالكريستال؟', type: 'select', default: 'yes', options: [
        { value: 'yes', label: 'نعم، يشمل الجلي والتلميع' },
        { value: 'no', label: 'لا يشمل' }
      ] }
    ],
    samplePreset: {
      stoneType: 'granite',
      floorWallArea: 60,
      stairSteps: 36,
      stepWidthM: 1.35,
      landingsArea: 12,
      kitchenCounterM: 6.0,
      includePolishing: 'yes',
      _wastePct: 10
    },
    priceFields: [
      { key: 'marbleLocalPerM2', label: 'سعر متر الرخام المحلي' },
      { key: 'marbleImportedPerM2', label: 'سعر متر الرخام المستورد' },
      { key: 'granitePerM2', label: 'سعر متر الجرانيت' },
      { key: 'marbleStepPerM', label: 'سعر المتر الطولي للدرجة (نائمة+قائمة)' },
      { key: 'graniteKitchenPerM', label: 'سعر المتر الطولي لرخام المطبخ' },
      { key: 'marblePolishPerM2', label: 'سعر جلي وتلميع المتر المربع' },
      { key: 'marbleLaborPerM2', label: 'مصنعية تركيب الرخام / م²' }
    ],
    tips: [
      'الجرانيت هو الأفضل لأسطح المطابخ والسلالم الخارجية لتحمّله الحرارة والخدش والأحماض.',
      'احسب طول الدرجة كاملاً مع الوزرة الجانبية والتشطيف (الشكل الدائري أو المشطوف) قبل التعاقد.',
      'نفّذ العزل الوقائي (Sealer) للرخام الفاتح بعد الجلي لحمايته من البقع.'
    ],
    faqs: [
      { q: 'كيف يُحسب متر السلم في الرخام؟', a: 'الدرجة الواحدة (نائمة 30سم + قائمة 17سم) تُحسب عادةً بالمتر الطولي من عرض الدرجة.' },
      { q: 'أيهما أفضل للمطبخ: الرخام أم الجرانيت؟', a: 'الجرانيت (خاصة الداكن أو الجندولا والأسواني) أكثر تحملاً للسكاكين والليمون والحرارة من الرخام.' }
    ],
    calculate(inputs, profile, h) {
      const floorA = h.num(inputs.floorWallArea);
      const steps = h.num(inputs.stairSteps);
      const stepW = h.num(inputs.stepWidthM);
      const stairLM = steps * stepW;
      const landings = h.num(inputs.landingsArea);
      const kitchenM = h.num(inputs.kitchenCounterM);

      const totalFloorLand = floorA + landings;
      const stonePrice = inputs.stoneType === 'importedMarble'
        ? h.prices.marbleImportedPerM2
        : inputs.stoneType === 'granite'
          ? h.prices.granitePerM2
          : h.prices.marbleLocalPerM2;
      const stoneLabel = inputs.stoneType === 'importedMarble' ? 'رخام مستورد' : inputs.stoneType === 'granite' ? 'جرانيت طبيعي' : 'رخام محلي';

      if (totalFloorLand > 0) h.addRow(`${stoneLabel} (أرضيات وحوائط وبسطات)`, totalFloorLand, 'م²', stonePrice, true, 'مواد');
      if (stairLM > 0) h.addRow('درج سلم كامل (نائمة + قائمة)', stairLM, 'م.ط', h.prices.marbleStepPerM, true, 'مواد');
      if (kitchenM > 0) h.addRow('قرصة مطبخ جرانيت + وزرة/حواف', kitchenM, 'م.ط', h.prices.graniteKitchenPerM, true, 'مواد');

      const laborAreaEq = totalFloorLand + stairLM * 0.5 + kitchenM * 0.65;
      if (laborAreaEq > 0) h.addRow('مصنعية تركيب وتثبيت وشطف', laborAreaEq, 'م² مكافئ', h.prices.marbleLaborPerM2, false, 'مصنعية');
      if (inputs.includePolishing === 'yes' && (totalFloorLand + stairLM * 0.45) > 0) {
        h.addRow('جلي وتلميع بالكريستال ومعالجة الفواصل', totalFloorLand + stairLM * 0.45, 'م²', h.prices.marblePolishPerM2, false, 'مصنعية');
      }

      return {
        isEmpty: totalFloorLand <= 0 && stairLM <= 0 && kitchenM <= 0,
        kpis: [
          { label: 'أرضيات وحوائط وبسطات', value: `${h.fmt(totalFloorLand * h.wasteFactor, 1)} م²`, sub: `أرضيات ${h.fmt(floorA, 1)} + بسطات ${h.fmt(landings, 1)} م²` },
          { label: 'إجمالي طول الدرج (السلم)', value: `${h.fmt(stairLM, 1)} م.ط`, sub: `${steps} درجة × ${h.fmt(stepW, 2)} م` },
          { label: 'رخام المطبخ (الكاونتر)', value: `${h.fmt(kitchenM, 1)} م.ط`, sub: 'شامل التقطيع وفتحة الحوض' },
          { label: 'نوع الحجر والخدمة', value: stoneLabel, sub: inputs.includePolishing === 'yes' ? 'شامل جلي وتلميع' : 'بدون جلي' }
        ],
        quantityNote: `${h.fmt(totalFloorLand, 1)} م² + ${h.fmt(stairLM, 1)} م.ط درج + ${h.fmt(kitchenM, 1)} م مطبخ`,
        scenarioMults: { eco: 0.84, mid: 1.0, lux: 1.45 },
        scenarioDescs: {
          eco: 'تقطيع قياسي وخامات محلية عملية.',
          mid: 'توريد وتركيب وجلي بدرجة ممتازة.',
          lux: 'ألواح مستوردة نادرة وتقطيع ووترجيت.'
        }
      };
    }
  };
});
