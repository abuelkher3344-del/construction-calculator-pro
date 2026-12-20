/* الحاسبة 9: الدهانات والمعجون والأسقف المعلقة / الجبس بورد */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'painting-gypsum',
    order: 9,
    category: 'finishing',
    icon: '🎨',
    badge: 'دهانات وجبس بورد',
    title: 'حاسبة الدهانات والمعجون والأسقف المعلقة / الجبس بورد',
    shortTitle: 'الدهانات والمعجون والجبس بورد',
    seoTitle: 'حاسبة الدهانات والمعجون والجبس بورد والأسقف المعلقة — الكميات والتكلفة',
    seoDesc: 'احسب السيلر المائي والمعجون وبستلات الدهان النهائي مع ألواح الجبس بورد (أبيض/أخضر/أحمر) والشاسيه المعدني وبيت النور في صفحة واحدة مستقلة.',
    summary: 'حساب متكامل لبنود النقاشة/البوية (سيلر، معجون، بلاستيك نهائي) والأسقف المعلقة والجبس بورد وبيت النور.',
    keywords: 'دهان دهانات معجون سيلر نقاشة بوية بستلة جالون جبس بورد اسقف معلقة بيت نور الواح شاسيه اوميجا paint putty gypsum',
    visualMode: 'apartment',
    dimensionMap: { area: 'gypsumFlatM2' },
    defaultWaste: 8,
    fields: [
      { key: 'paintArea', label: 'صافي مساحة الحوائط والأسقف للدهان (م²)', type: 'number', default: 320, min: 0, step: 5 },
      { key: 'wallState', label: 'حالة سطح الدهان', type: 'select', default: 'new', options: [
        { value: 'new', label: 'تأسيس جديد على محارة / لياسة' },
        { value: 'repaint', label: 'إعادة دهان وتجديد فوق دهان سابق' }
      ] },
      { key: 'puttyCoats', label: 'عدد سكاكين المعجون', type: 'select', default: '3', options: [
        { value: '1', label: 'سكينة واحدة (تلقيط)' },
        { value: '2', label: 'سكينتان' },
        { value: '3', label: '3 سكاكين (تشطيب قياسي ممتاز)' }
      ] },
      { key: 'paintCoats', label: 'عدد أوجه الدهان النهائي', type: 'select', default: '2', options: [
        { value: '2', label: 'وجهان نهائيان' },
        { value: '3', label: '3 أوجه (تغطية فائقة)' }
      ] },
      { key: 'gypsumFlatM2', label: 'مساحة الأسقف المعلقة / الجبس بورد المستوي (م²)', type: 'number', default: 75, min: 0, step: 1 },
      { key: 'gypsumCoveM', label: 'طول بيت النور / الكورنيش (م.ط)', type: 'number', default: 40, min: 0, step: 1 },
      { key: 'gypsumType', label: 'نوع ألواح الجبس بورد', type: 'select', default: 'white', options: [
        { value: 'white', label: 'أبيض قياسي (غرف وصالات)' },
        { value: 'green', label: 'أخضر مقاوم للرطوبة (مطابخ وحمامات)' },
        { value: 'red', label: 'أحمر مقاوم للحريق' }
      ] }
    ],
    samplePreset: {
      paintArea: 410,
      wallState: 'new',
      puttyCoats: '3',
      paintCoats: '2',
      gypsumFlatM2: 95,
      gypsumCoveM: 54,
      gypsumType: 'white',
      _wastePct: 8
    },
    priceFields: [
      { key: 'sealerBucket', label: 'سعر بستلة/جالون السيلر' },
      { key: 'puttyBag', label: 'سعر كيس/بستلة المعجون' },
      { key: 'paintBucketPrice', label: 'سعر بستلة الدهان النهائي' },
      { key: 'paintLaborPerM2', label: 'مصنعية الدهان / م²' },
      { key: 'gypsumBoardSheet', label: 'سعر لوح الجبس بورد (2.88 م²)' },
      { key: 'gypsumTotalPerM2', label: 'سعر المتر جبس بورد توريد وتركيب' },
      { key: 'gypsumLinearPerM', label: 'سعر المتر الطولي بيت نور' }
    ],
    tips: [
      'تأكد من جفاف المحارة تماماً قبل تطبيق السيلر لمنع تقشير الدهان أو ظهور الأملاح.',
      'استخدم الجبس الأخضر المقاوم للرطوبة في المطابخ والحمامات مع شريط الفايبر والمعجون الخاص بالفواصل.',
      'احتفظ بكود اللون وعبوة صغيرة إضافية لمعالجة أي خدوش بعد تركيب الأثاث.'
    ],
    faqs: [
      { q: 'البستلة الواحدة (18 لتر) تفرد كم متر دهان؟', a: 'تفرد في المتوسط 75–95 م² وجه واحد (أو 40–48 م² لوجهين) حسب طبيعة السطح.' },
      { q: 'كم مساحة لوح الجبس بورد القياسي؟', a: 'مقاس اللوح القياسي 1.20 × 2.40 م = 2.88 متر مربع.' }
    ],
    calculate(inputs, profile, h) {
      const pArea = h.num(inputs.paintArea);
      const isNew = inputs.wallState !== 'repaint';
      const puttyCoats = h.num(inputs.puttyCoats);
      const paintCoats = h.num(inputs.paintCoats);

      const sealerBuckets = pArea > 0 ? (isNew ? pArea / 90 : pArea / 130) : 0;
      const puttyBags = pArea > 0 ? (pArea * puttyCoats) / 38 : 0;
      const paintBuckets = pArea > 0 ? (pArea * paintCoats) / 88 : 0;
      const consumables = (sealerBuckets + paintBuckets) * h.prices.sealerBucket * 0.12;

      if (pArea > 0) {
        h.addRow('سيلر / أساس مائي', sealerBuckets, 'بستلة/جالون', h.prices.sealerBucket, true, 'مواد');
        h.addRow(`معجون تأسيس (${puttyCoats} سكاكين)`, puttyBags, 'كيس/عبوة', h.prices.puttyBag, true, 'مواد');
        h.addRow(`${h.terms.paintBucket} نهائي (${paintCoats} أوجه)`, paintBuckets, 'عبوة', h.prices.paintBucketPrice, true, 'مواد');
        h.addRow('مستهلكات (صنفرة/رولات/شريط)', 1, 'طقم', consumables, false, 'مواد');
        h.addRow(`مصنعية ${h.terms.paint}`, pArea, 'م²', h.prices.paintLaborPerM2, false, 'مصنعية');
      }

      const gFlat = h.num(inputs.gypsumFlatM2);
      const gCove = h.num(inputs.gypsumCoveM);
      const gFactor = inputs.gypsumType === 'green' ? 1.18 : (inputs.gypsumType === 'red' ? 1.28 : 1.0);
      const gEqArea = gFlat + gCove * 0.55;
      const gSheets = gEqArea > 0 ? h.ceil((gEqArea / 2.88) * h.wasteFactor) : 0;

      if (gFlat > 0) {
        h.addRow(`جبس بورد مستوي (${inputs.gypsumType === 'green' ? 'أخضر رطوبة' : inputs.gypsumType === 'red' ? 'أحمر حريق' : 'أبيض'})`, gFlat, 'م²', h.prices.gypsumTotalPerM2 * gFactor, true, 'مواد');
      }
      if (gCove > 0) {
        h.addRow('بيت نور وديكورات جبس بورد', gCove, 'م.ط', h.prices.gypsumLinearPerM * gFactor, false, 'مصنعية');
      }

      return {
        isEmpty: pArea <= 0 && gFlat <= 0 && gCove <= 0,
        kpis: [
          { label: 'السيلر والمعجون', value: `${h.ceil(sealerBuckets * h.wasteFactor)} / ${h.ceil(puttyBags * h.wasteFactor)}`, sub: `عبوة سيلر / كيس معجون (${puttyCoats} سكاكين)` },
          { label: 'الدهان النهائي', value: `${h.ceil(paintBuckets * h.wasteFactor)} عبوة`, sub: `${h.fmt(pArea, 0)} م² × ${paintCoats} أوجه` },
          { label: 'ألواح الجبس بورد المطلوبة', value: `${gSheets} لوح`, sub: `مكافئ ${h.fmt(gEqArea, 1)} م² (اللوح 2.88 م²)` },
          { label: 'شاسيه معدني وبيت نور', value: `${h.ceil(gEqArea * 0.9)} عود`, sub: `بيت نور: ${h.fmt(gCove, 0)} م.ط` }
        ],
        quantityNote: `دهان ${h.fmt(pArea, 0)} م² | جبس ${h.fmt(gFlat, 0)} م² (${gSheets} لوح)`
      };
    }
  };
});
