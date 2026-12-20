/* الحاسبة 13: المصاعد / الأسانسيرات (العدد، التكلفة التقديرية، الصيانة والتشغيل) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'elevators-cost-maintenance',
    order: 13,
    category: 'systems',
    icon: '🛗',
    badge: 'مصاعد وتشغيل',
    title: 'حاسبة المصاعد / الأسانسيرات (العدد، التكلفة، الصيانة والتشغيل)',
    shortTitle: 'المصاعد والتكلفة والصيانة',
    seoTitle: 'حاسبة المصاعد والأسانسيرات — العدد، مقاس البئر، التكلفة والصيانة الشهرية',
    seoDesc: 'احسب عدد المصاعد المناسب للمبنى ومقاس البئر الاسترشادي وتكلفة التوريد والتركيب (جيرلس/جيربوكس/هيدروليك/بانوراما) وعقد الصيانة والكهرباء الشهرية.',
    summary: 'عدد المصاعد الموصى به، أبعاد البئر الاسترشادية، تكلفة التوريد والتركيب، وعقد الصيانة والكهرباء الشهرية.',
    keywords: 'مصعد مصاعد اسانسير أسانسير اسانسيرات جيرلس جيربوكس هيدروليك بانوراما بئر صيانة تشغيل elevator lift',
    visualMode: 'facade',
    dimensionMap: {},
    defaultWaste: 0,
    fields: [
      { key: 'stops', label: 'عدد الوقفات (الأدوار المخدومة)', type: 'number', default: 5, min: 0, max: 40, step: 1 },
      { key: 'buildingType', label: 'نوع المبنى', type: 'select', default: 'residential', options: [
        { value: 'villa', label: 'فيلا خاصة' },
        { value: 'residential', label: 'عمارة سكنية' },
        { value: 'office', label: 'مبنى إداري / مكاتب' },
        { value: 'commercial', label: 'مبنى تجاري / فندقي / برج' }
      ] },
      { key: 'capacity', label: 'حمولة الكابينة', type: 'select', default: '6', options: [
        { value: '4', label: '4 أشخاص (≈320 كجم)' },
        { value: '6', label: '6 أشخاص (≈450 كجم)' },
        { value: '8', label: '8 أشخاص (≈630 كجم)' },
        { value: '10', label: '10 أشخاص (≈800 كجم)' }
      ] },
      { key: 'machineType', label: 'نوع الماكينة والنظام', type: 'select', default: 'mrl', options: [
        { value: 'gearbox', label: 'جيربوكس (مع غرفة ماكينة)' },
        { value: 'mrl', label: 'جيرلس MRL (بدون غرفة ماكينة)' },
        { value: 'hydraulic', label: 'هيدروليك (مناسب للفلل)' },
        { value: 'panorama', label: 'بانوراما زجاجي' }
      ] },
      { key: 'doorType', label: 'نوع الأبواب', type: 'select', default: 'auto', options: [
        { value: 'auto', label: 'أوتوماتيك كامل' },
        { value: 'semi', label: 'نصف أوتوماتيك' }
      ] }
    ],
    samplePreset: {
      stops: 8,
      buildingType: 'office',
      capacity: '8',
      machineType: 'mrl',
      doorType: 'auto',
      _wastePct: 0
    },
    priceFields: [
      { key: 'elevatorBase', label: 'التكلفة الأساسية لتوريد وتركيب المصعد' },
      { key: 'elevatorPerStop', label: 'تكلفة الدور / الوقفة الإضافية' },
      { key: 'elevatorMaintMonthly', label: 'عقد الصيانة الشهري التقديري' },
      { key: 'elevatorElecMonthly', label: 'تكلفة الكهرباء والتشغيل الشهرية' }
    ],
    tips: [
      'نظام الجيرلس (MRL) يوفر حتى 35% من الكهرباء ولا يحتاج غرفة ماكينة أعلى السطح.',
      'اعتمد أبعاد البئر من شركة المصاعد قبل صب الخرسانة المسلحة للبئر.',
      'تأكد من وجود جهاز الإنقاذ التلقائي عند انقطاع الكهرباء (ARD) ضمن عقد التوريد.'
    ],
    faqs: [
      { q: 'متى يحتاج المبنى إلى مصعدين؟', a: 'غالباً في المباني التجارية من 6 أدوار فأكثر أو الإدارية من 8 أدوار فأكثر لتفادي زمن الانتظار الطويل.' },
      { q: 'هل تشمل الحاسبة صيانة وتشغيل السنة الأولى؟', a: 'نعم، تُدرج تكلفة الصيانة الدورية والكهرباء الشهرية والسنوية بوضوح في جدول المقايسة.' }
    ],
    calculate(inputs, profile, h) {
      const stops = h.num(inputs.stops);
      const bType = inputs.buildingType || 'residential';
      const cap = h.num(inputs.capacity) || 6;
      const mType = inputs.machineType || 'mrl';
      const autoDoor = inputs.doorType !== 'semi';

      if (stops <= 0) {
        return {
          isEmpty: true,
          kpis: [
            { label: 'عدد المصاعد الموصى به', value: '0 مصعد', sub: 'أدخل عدد الوقفات' },
            { label: 'مقاس البئر الاسترشادي', value: '—', sub: '—' },
            { label: 'الصيانة الشهرية', value: h.money(0), sub: '—' },
            { label: 'التشغيل والكهرباء', value: h.money(0), sub: '—' }
          ],
          quantityNote: '0 مصعد'
        };
      }

      const count = (bType === 'commercial' && stops >= 6) ? 2 : (bType === 'office' && stops >= 8) ? 2 : 1;
      const capMult = { 4: 0.9, 6: 1.0, 8: 1.18, 10: 1.38 }[cap] || 1.0;
      const machMult = { gearbox: 0.9, mrl: 1.0, hydraulic: 1.12, panorama: 1.48 }[mType] || 1.0;
      const doorMult = autoDoor ? 1.0 : 0.88;

      const oneUnitCost = (h.prices.elevatorBase + Math.max(0, stops - 2) * h.prices.elevatorPerStop) * capMult * machMult * doorMult;
      const maintMonth = h.prices.elevatorMaintMonthly * count * (mType === 'panorama' ? 1.3 : 1.0);
      const elecMonth = h.prices.elevatorElecMonthly * count * (Math.max(2, stops) / 5) * (mType === 'mrl' ? 0.72 : mType === 'hydraulic' ? 1.25 : 1.0);
      const shaftDims = cap <= 4 ? '140×140 سم' : cap === 6 ? '160×170 سم' : cap === 8 ? '185×200 سم' : '210×225 سم';

      h.addRow(`توريد وتركيب مصعد (${mType.toUpperCase()} — ${stops} وقفات)`, count, 'مصعد', oneUnitCost, false, 'مواد');
      h.addRow('سنة أولى صيانة وتشغيل تقديرية (12 شهر)', 12, 'شهر', maintMonth + elecMonth, false, 'مصنعية');

      return {
        isEmpty: false,
        kpis: [
          { label: 'عدد المصاعد الموصى به', value: `${count} مصعد`, sub: `حمولة ${cap} أشخاص / ${stops} وقفات` },
          { label: 'مقاس البئر الاسترشادي', value: shaftDims, sub: 'يُعتمد من مخطط المورّد قبل الصب' },
          { label: 'الصيانة الدورية التقديرية', value: `${h.money(maintMonth)}/شهر`, sub: `سنوياً ≈ ${h.money(maintMonth * 12)}` },
          { label: 'تشغيل وكهرباء تقديرية', value: `${h.money(elecMonth)}/شهر`, sub: mType === 'mrl' ? 'جيرلس موفّر للطاقة' : 'استهلاك قياسي' }
        ],
        quantityNote: `${count} مصعد (${stops} وقفات — ${cap} أشخاص)`,
        scenarioMults: { eco: 0.84, mid: 1.0, lux: 1.42 },
        scenarioDescs: {
          eco: 'كابينة عملية ومكونات معتمدة اقتصادية.',
          mid: 'ماكينة ومكونات أوروبية/تركية متوازنة.',
          lux: 'كابينة بانوراما/ستانلس فاخر ونظام إنقاذ متكامل.'
        }
      };
    }
  };
});
