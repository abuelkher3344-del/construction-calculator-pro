/* الحاسبة 15: العزل المائي والحراري والخزانات */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'waterproofing-thermal-insulation',
    order: 15,
    category: 'systems',
    icon: '🛡️',
    badge: 'عزل وخزانات',
    title: 'حاسبة العزل المائي والحراري والخزانات',
    shortTitle: 'العزل المائي والحراري والخزانات',
    seoTitle: 'حاسبة العزل المائي والحراري للأسطح والحمامات وعزل الخزانات — كميات وتكلفة',
    seoDesc: 'احسب رولات البيتومين أو العزل الأسمنتي أو البولي يوريثان، ألواح الفوم الحراري XPS، عزل الحمامات والمطابخ، ومساحة وتكلفة عزل خزان المياه.',
    summary: 'عزل مائي (بيتومين/أسمنتي/أكريليك)، عزل حراري (فوم XPS/بولي يوريثان)، عزل الحمامات، وعزل خزانات المياه بالإيبوكسي.',
    keywords: 'عزل عازل مائي حراري خزان خزانات بيتومين ممبرين فوم XPS بولي يوريثان ايبوكسي سطح رطوبة تسرب waterproofing insulation',
    visualMode: 'land',
    dimensionMap: { area: 'roofArea' },
    defaultWaste: 10,
    fields: [
      { key: 'roofArea', label: 'مساحة السطح المعرض للعزل (م²)', type: 'number', default: 180, min: 0, step: 5 },
      { key: 'waterproofType', label: 'نظام العزل المائي للسطح', type: 'select', default: 'bitumenRoll', options: [
        { value: 'bitumenRoll', label: 'لفائف / رولات بيتومين (ممبرين 4 مم)' },
        { value: 'cementitious', label: 'عزل أسمنتي مطاطي (دهان وجهين)' },
        { value: 'acrylicPoly', label: 'بولي يوريثان فوم / عزل سائل مزدوج' }
      ] },
      { key: 'thermalType', label: 'العزل الحراري للسطح', type: 'select', default: 'xpsFoam', options: [
        { value: 'none', label: 'بدون عزل حراري منفصل' },
        { value: 'xpsFoam', label: 'ألواح فوم مبثوق XPS (5 سم)' },
        { value: 'polyurethane', label: 'رش بولي يوريثان حراري ومائي معاً' }
      ] },
      { key: 'wetAreasM2', label: 'مساحة الحمامات والمطابخ (م²)', type: 'number', default: 28, min: 0, step: 1 },
      { key: 'tankCapacityM3', label: 'سعة خزان المياه الأرضي/العلوي (م³)', type: 'number', default: 20, min: 0, step: 1, hint: '1 م³ = 1000 لتر' },
      { key: 'tankInsulType', label: 'نوع عزل الخزان الداخلي', type: 'select', default: 'epoxy', options: [
        { value: 'epoxy', label: 'إيبوكسي غذائي آمن لمياه الشرب' },
        { value: 'cement', label: 'عزل أسمنتي مقاوم للتسرب' }
      ] }
    ],
    samplePreset: {
      roofArea: 260,
      waterproofType: 'bitumenRoll',
      thermalType: 'xpsFoam',
      wetAreasM2: 42,
      tankCapacityM3: 30,
      tankInsulType: 'epoxy',
      _wastePct: 10
    },
    priceFields: [
      { key: 'bitumenRollPerM2', label: 'سعر متر لفائف البيتومين والبرايمر' },
      { key: 'cementWaterproofPerM2', label: 'سعر متر العزل الأسمنتي' },
      { key: 'polyurethanePerM2', label: 'سعر متر البولي يوريثان المرشوش' },
      { key: 'xpsFoamPerM2', label: 'سعر متر ألواح الفوم الحراري XPS' },
      { key: 'tankEpoxyPerM2', label: 'سعر متر إيبوكسي عزل الخزانات' },
      { key: 'insulLaborPerM2', label: 'مصنعية فرد وتنفيذ العزل / م²' }
    ],
    tips: [
      'أضف 10% على الأقل في لفائف البيتومين لتغطية التراكب (10 سم بين اللفائف) والوزرة حول الدروة.',
      'بعد الانتهاء من العزل المائي أجرِ اختبار الغمر بالماء لمدة 48 ساعة قبل صب طبقة الحماية.',
      'استخدم إيبوكسي غذائي معتمد في خزانات مياه الشرب لضمان سلامة المياه وعدم تغيّر طعمها.'
    ],
    faqs: [
      { q: 'الرول الواحد من البيتومين يغطي كم متر مربع؟', a: 'الرول القياسي (1 × 10 م = 10 م²) يغطي فعلياً قرابة 8.8 م² بعد احتساب التراكب.' },
      { q: 'كيف تُقدّر المساحة الداخلية لخزان المياه؟', a: 'تقريبياً على شكل مكعب مكافئ: 6 × (السعة بالمتر المكعب)^(2/3) لحساب الأرضية والجدران والسقف الداخلي.' }
    ],
    calculate(inputs, profile, h) {
      const roofA = h.num(inputs.roofArea);
      const wetA = h.num(inputs.wetAreasM2);
      const tankV = h.num(inputs.tankCapacityM3);
      const tankSurfaceM2 = tankV > 0 ? 6 * Math.pow(tankV, 2 / 3) : 0;

      const wpPrice = inputs.waterproofType === 'cementitious'
        ? h.prices.cementWaterproofPerM2
        : inputs.waterproofType === 'acrylicPoly'
          ? h.prices.polyurethanePerM2
          : h.prices.bitumenRollPerM2;
      const wpLabel = inputs.waterproofType === 'cementitious'
        ? 'عزل مائي أسمنتي للسطح'
        : inputs.waterproofType === 'acrylicPoly'
          ? 'عزل مائي بولي يوريثان سائل'
          : 'لفائف بيتومين ممبرين للسطح + برايمر';
      const bitumenRolls = (inputs.waterproofType === 'bitumenRoll' && roofA > 0) ? h.ceil((roofA * h.wasteFactor) / 8.8) : 0;

      if (roofA > 0) {
        h.addRow(wpLabel, roofA, 'م²', wpPrice, true, 'مواد');
        if (inputs.thermalType === 'xpsFoam') {
          h.addRow('عزل حراري ألواح فوم XPS (5 سم)', roofA, 'م²', h.prices.xpsFoamPerM2, true, 'مواد');
        } else if (inputs.thermalType === 'polyurethane') {
          h.addRow('طبقة رش بولي يوريثان حراري', roofA, 'م²', h.prices.polyurethanePerM2 * 0.85, true, 'مواد');
        }
      }
      if (wetA > 0) {
        h.addRow('عزل مائي للحمامات والمطابخ', wetA, 'م²', h.prices.cementWaterproofPerM2, true, 'مواد');
      }
      if (tankSurfaceM2 > 0) {
        const tankPrice = inputs.tankInsulType === 'epoxy' ? h.prices.tankEpoxyPerM2 : h.prices.cementWaterproofPerM2 * 1.15;
        h.addRow(inputs.tankInsulType === 'epoxy' ? 'عزل خزان المياه (إيبوكسي غذائي)' : 'عزل خزان المياه (أسمنتي)', tankSurfaceM2, 'م²', tankPrice, true, 'مواد');
      }
      const totalInsulArea = roofA + wetA + tankSurfaceM2;
      if (totalInsulArea > 0) {
        h.addRow('مصنعية التنفيذ واختبار الغمر', totalInsulArea, 'م²', h.prices.insulLaborPerM2, false, 'مصنعية');
      }

      return {
        isEmpty: totalInsulArea <= 0,
        kpis: [
          { label: 'إجمالي المساحات المعزولة', value: `${h.fmt(totalInsulArea, 1)} م²`, sub: `سطح ${h.fmt(roofA, 0)} + رطب ${h.fmt(wetA, 0)} + خزان ${h.fmt(tankSurfaceM2, 0)}` },
          { label: inputs.waterproofType === 'bitumenRoll' ? 'لفائف البيتومين (مع التراكب)' : 'نظام العزل المائي', value: inputs.waterproofType === 'bitumenRoll' ? `${bitumenRolls} رول` : `${h.fmt(roofA * h.wasteFactor, 0)} م²`, sub: `هالك وتراكب ${h.wastePct}%` },
          { label: 'العزل الحراري', value: inputs.thermalType === 'none' ? 'غير مشمول' : `${h.fmt(roofA * h.wasteFactor, 0)} م²`, sub: inputs.thermalType === 'xpsFoam' ? 'ألواح فوم XPS' : inputs.thermalType === 'polyurethane' ? 'بولي يوريثان' : '—' },
          { label: 'المساحة الداخلية للخزان', value: `${h.fmt(tankSurfaceM2, 1)} م²`, sub: `سعة ${tankV} م³ (${inputs.tankInsulType === 'epoxy' ? 'إيبوكسي غذائي' : 'أسمنتي'})` }
        ],
        quantityNote: `${h.fmt(totalInsulArea, 0)} م² عزل (${inputs.waterproofType === 'bitumenRoll' ? bitumenRolls + ' رول' : 'سائل/أسمنتي'})`
      };
    }
  };
});
