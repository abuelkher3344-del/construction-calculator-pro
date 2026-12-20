/* الحاسبة 11: تأسيس السباكة والصرف (تغذية، صرف، عمومي/خزانات/بيارات) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'plumbing-drainage',
    order: 11,
    category: 'systems',
    icon: '🚿',
    badge: 'سباكة وصرف',
    title: 'حاسبة تأسيس السباكة والصرف (تغذية، صرف، عمومي / خزانات / بيارات)',
    shortTitle: 'السباكة والصرف والخزانات',
    seoTitle: 'حاسبة تأسيس السباكة والصرف الصحي والخزانات والبيارات — كميات وتكلفة',
    seoDesc: 'قدّر تكلفة مواسير التغذية PPR والصرف UPVC والعزل المائي للوحدات الرطبة وخزانات المياه ومضخة الرفع والربط بالصرف العمومي أو إنشاء بيارة.',
    summary: 'حساب تغذية PPR، صرف UPVC، عزل الحمامات والمطابخ، خزانات المياه، المضخة، والصرف العمومي أو البيارة.',
    keywords: 'سباكة سباكه صرف تغذية مواسير PPR UPVC حمام مطبخ خزان خزانات مياه بيارة مضخة موتور plumbing drainage tank septic',
    visualMode: 'apartment',
    dimensionMap: {},
    defaultWaste: 6,
    fields: [
      { key: 'baths', label: 'عدد الحمامات', type: 'number', default: 2, min: 0, max: 30, step: 1 },
      { key: 'kitchens', label: 'عدد المطابخ', type: 'number', default: 1, min: 0, max: 15, step: 1 },
      { key: 'floors', label: 'عدد الأدوار المخدومة', type: 'number', default: 2, min: 0, max: 25, step: 1 },
      { key: 'drainageType', label: 'نظام الصرف الصحي', type: 'select', default: 'public', options: [
        { value: 'public', label: 'صرف عمومي (ربط بالشبكة)' },
        { value: 'septic', label: 'بيارة / خزان تحليل مستقل' }
      ] },
      { key: 'septicVolume', label: 'حجم البيارة المقترح (م³)', type: 'number', default: 24, min: 0, max: 160, step: 2, showWhen: { drainageType: 'septic' } },
      { key: 'tankLiters', label: 'إجمالي سعة خزانات المياه (لتر)', type: 'number', default: 4000, min: 0, max: 80000, step: 500 },
      { key: 'includePump', label: 'تضمين مضخة / موتور رفع؟', type: 'select', default: 'yes', options: [
        { value: 'yes', label: 'نعم، مع الأوتوماتيك' },
        { value: 'no', label: 'لا يشمل' }
      ] },
      { key: 'pipeGrade', label: 'فئة مواسير التغذية والصرف', type: 'select', default: 'standard', options: [
        { value: 'standard', label: 'قياسية معتمدة' },
        { value: 'heavy', label: 'ثقيلة عازلة للصوت (+18%)' }
      ] }
    ],
    samplePreset: {
      baths: 4,
      kitchens: 2,
      floors: 3,
      drainageType: 'septic',
      septicVolume: 32,
      tankLiters: 8000,
      includePump: 'yes',
      pipeGrade: 'heavy',
      _wastePct: 6
    },
    priceFields: [
      { key: 'pprPipePerBath', label: 'خامات تغذية PPR للحمام' },
      { key: 'upvcPipePerBath', label: 'خامات صرف UPVC للحمام' },
      { key: 'waterproofPerBath', label: 'العزل المائي للحمام الواحد' },
      { key: 'tankPer1000L', label: 'سعر 1000 لتر خزان مياه' },
      { key: 'pumpPrice', label: 'سعر المضخة / الموتور' },
      { key: 'septicPerM3', label: 'تكلفة إنشاء متر مكعب بيارة' },
      { key: 'plumbLaborPerBath', label: 'مصنعية السباكة للحمام' }
    ],
    tips: [
      'اختبر مواسير التغذية بضغط الماء (كبس) لمدة 24–48 ساعة قبل المحارة والسيراميك.',
      'نفّذ العزل المائي لأرضيات الحمامات والمطابخ مع اختبار الغمر بالماء 48 ساعة.',
      'أبعد البيارة أو خزان التحليل عن خزان المياه الأرضي وأساسات المبنى طبقاً للاشتراطات.'
    ],
    faqs: [
      { q: 'كيف أختار سعة خزان المياه المناسبة؟', a: 'الاستهلاك اليومي ≈ 200–250 لتر للفرد × عدد الأفراد × 2 إلى 3 أيام احتياطي.' },
      { q: 'ما الفرق بين الصرف العمومي والبيارة؟', a: 'البيارة تتطلب حفر وإنشاء خرساني وعزل حسب حجمها بالمتر المكعب.' }
    ],
    calculate(inputs, profile, h) {
      const baths = h.num(inputs.baths);
      const kitchens = h.num(inputs.kitchens);
      const floors = h.num(inputs.floors);
      const eqUnits = baths + kitchens * 0.65;
      const gradeMult = inputs.pipeGrade === 'heavy' ? 1.18 : 1.0;
      const isSeptic = inputs.drainageType === 'septic';
      const septicVol = isSeptic ? h.num(inputs.septicVolume) : 0;
      const tankK = h.num(inputs.tankLiters) / 1000;

      if (eqUnits > 0) {
        h.addRow('مواسير تغذية PPR ومحابس وملحقات', eqUnits, 'وحدة', h.prices.pprPipePerBath * gradeMult, true, 'مواد');
        h.addRow('مواسير صرف UPVC وبيب ومشتركات', eqUnits, 'وحدة', h.prices.upvcPipePerBath * gradeMult, true, 'مواد');
        h.addRow('عزل مائي لأرضيات الحمامات والمطابخ', eqUnits, 'وحدة', h.prices.waterproofPerBath, true, 'مواد');
      }
      if (tankK > 0) h.addRow('خزانات مياه (أرضي/علوي)', tankK, '×1000 لتر', h.prices.tankPer1000L, false, 'مواد');
      if (inputs.includePump === 'yes' && (floors > 0 || tankK > 0)) {
        const pumps = Math.max(1, h.ceil(Math.max(1, floors) / 5));
        h.addRow('مضخة رفع مياه + أوتوماتيك', pumps, 'مضخة', h.prices.pumpPrice, false, 'مواد');
      }
      if (isSeptic && septicVol > 0) h.addRow('إنشاء وعزل بيارة / خزان تحليل', septicVol, 'م³', h.prices.septicPerM3, false, 'مصنعية');
      if (eqUnits > 0) h.addRow('مصنعية تأسيس واختبار السباكة', eqUnits, 'وحدة', h.prices.plumbLaborPerBath, false, 'مصنعية');

      return {
        isEmpty: eqUnits <= 0 && tankK <= 0 && septicVol <= 0,
        kpis: [
          { label: 'الوحدات الرطبة المحسوبة', value: `${baths} حمام + ${kitchens} مطبخ`, sub: `المبنى: ${floors} أدوار` },
          { label: 'نظام الصرف الصحي', value: isSeptic ? 'بيارة / خزان تحليل' : 'صرف عمومي حكومي', sub: isSeptic ? `سعة: ${septicVol} م³` : 'ربط بالشبكة العمومية' },
          { label: 'سعة خزانات المياه', value: `${h.fmt(tankK * 1000, 0)} لتر`, sub: inputs.includePump === 'yes' ? 'شامل مضخة الرفع' : 'بدون مضخة' },
          { label: 'درجة المواسير والعزل', value: inputs.pipeGrade === 'heavy' ? 'ثقيلة عازلة صوت' : 'قياسية معتمدة', sub: `${h.fmt(eqUnits, 1)} وحدة معزولة` }
        ],
        quantityNote: `${baths} حمام و${kitchens} مطبخ (${isSeptic ? 'بيارة' : 'صرف عمومي'})`
      };
    }
  };
});
