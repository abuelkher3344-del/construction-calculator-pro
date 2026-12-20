/* الحاسبة 14: الإضاءات والسبوتات والقدرة التكييفية (BTU / طن تبريد) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'lighting-hvac-btu',
    order: 14,
    category: 'systems',
    icon: '💡',
    badge: 'إضاءة وتكييف BTU',
    title: 'حاسبة الإضاءات والسبوتات والقدرة التكييفية (BTU / طن)',
    shortTitle: 'الإضاءات والسبوتات والتكييف (BTU)',
    seoTitle: 'حاسبة الإضاءات والسبوتات وحساب قدرة التكييف بالـ BTU والطن والحصان',
    seoDesc: 'احسب عدد السبوتات وشبكة التوزيع والليد المخفي واللوكس/اللومن، مع حساب القدرة التكييفية المطلوبة بالـ BTU وطن التبريد والحصان.',
    summary: 'شدة الإضاءة (Lux/Lumen)، عدد السبوتات وشبكة التوزيع، الليد المخفي، وقدرة التكييف المطلوبة (BTU / طن / حصان).',
    keywords: 'اضاءة إضاءة اضاءات سبوت سبوتات لوكس لومن ليد مخفي تكييف قدرة تكييفية BTU طن تبريد حصان cooling ac lighting spots',
    visualMode: 'electrical',
    dimensionMap: { length: 'roomLength', width: 'roomWidth' },
    defaultWaste: 5,
    fields: [
      { key: 'roomLength', label: 'طول الغرفة / الصالة (م)', type: 'number', default: 5.5, min: 0, step: 0.2 },
      { key: 'roomWidth', label: 'عرض الغرفة / الصالة (م)', type: 'number', default: 4.2, min: 0, step: 0.2 },
      { key: 'ceilingHeight', label: 'ارتفاع السقف (م)', type: 'number', default: 3.0, min: 0, max: 8, step: 0.1 },
      { key: 'roomType', label: 'نوع الاستخدام', type: 'select', default: 'living', options: [
        { value: 'living', label: 'صالة / معيشة (200 لوكس)' },
        { value: 'bedroom', label: 'غرفة نوم (150 لوكس)' },
        { value: 'kitchen', label: 'مطبخ (350 لوكس)' },
        { value: 'office', label: 'مكتب / دراسة (400 لوكس)' },
        { value: 'bathroom', label: 'حمام (250 لوكس)' },
        { value: 'corridor', label: 'ممر / طرقة (120 لوكس)' }
      ] },
      { key: 'spotWatt', label: 'قدرة السبوت الواحد (واط)', type: 'select', default: '9', options: [
        { value: '7', label: '7 واط (≈630 لومن)' },
        { value: '9', label: '9 واط (≈810 لومن)' },
        { value: '12', label: '12 واط (≈1080 لومن)' }
      ] },
      { key: 'ledMeters', label: 'طول شريط الليد المخفي (م.ط)', type: 'number', default: 18, min: 0, step: 1 },
      { key: 'sunExposure', label: 'تعرض الغرفة للشمس والحرارة', type: 'select', default: 'normal', options: [
        { value: 'shaded', label: 'ظل / دور أوسط (معامل 700 BTU/م²)' },
        { value: 'normal', label: 'متوسط (معامل 850 BTU/م²)' },
        { value: 'highSun', label: 'مشمسة / دور أخير (معامل 1050 BTU/م²)' }
      ] },
      { key: 'occupants', label: 'عدد الأشخاص المتواجدين غالباً', type: 'number', default: 3, min: 0, max: 40, step: 1 },
      { key: 'includeAcCost', label: 'تضمين تكلفة التكييف في المقايسة؟', type: 'select', default: 'yes', options: [
        { value: 'yes', label: 'نعم، مع التوريد والتركيب' },
        { value: 'no', label: 'لا، حساب الإضاءة فقط' }
      ] }
    ],
    samplePreset: {
      roomLength: 7.0,
      roomWidth: 5.0,
      ceilingHeight: 3.2,
      roomType: 'living',
      spotWatt: '9',
      ledMeters: 24,
      sunExposure: 'highSun',
      occupants: 6,
      includeAcCost: 'yes',
      _wastePct: 5
    },
    priceFields: [
      { key: 'spotFixture', label: 'سعر طقم السبوت لايت' },
      { key: 'ledStripPerM', label: 'سعر متر شريط الليد المخفي' },
      { key: 'driverPrice', label: 'سعر الترانس / الدرايفر LED' },
      { key: 'lightingLaborPerPoint', label: 'مصنعية تركيب النقطة' },
      { key: 'hvacPerTon', label: 'سعر توريد طن التبريد (التكييف)' },
      { key: 'hvacInstallPerUnit', label: 'مصنعية تركيب وتأسيس التكييف' }
    ],
    tips: [
      'درجة حرارة اللون 3000K مناسبة لغرف النوم والمعيشة، و4000K للمطابخ والمكاتب.',
      '1 طن تبريد = 12,000 BTU/ساعة ≈ 1.5 حصان تقريباً (للاستخدام السكني القياسي).',
      'في الدور الأخير أو الواجهة الغربية ارفع قدرة التكييف لتجنب عمل الضاغط بشكل متواصل.'
    ],
    faqs: [
      { q: 'كيف أحسب طن التبريد المطلوب للغرفة؟', a: 'المعادلة التقديرية: (المساحة × معامل الحرارة) × معامل الارتفاع + (600 BTU × عدد الأشخاص الإضافيين)، ثم اقسم على 12,000 لتحصل على الطن.' },
      { q: 'هل يحسب النظام عدد صفوف وأعمدة السبوتات؟', a: 'نعم، يقترح توزيعاً متوازناً حسب نسبة الطول إلى العرض للغرفة.' }
    ],
    calculate(inputs, profile, h) {
      const L = h.num(inputs.roomLength);
      const W = h.num(inputs.roomWidth);
      const H = h.num(inputs.ceilingHeight) || 3.0;
      const area = L * W;
      const ledM = h.num(inputs.ledMeters);
      const luxMap = { living: 200, bedroom: 150, kitchen: 350, office: 400, bathroom: 250, corridor: 120 };
      const reqLux = luxMap[inputs.roomType] || 200;
      const spotW = h.num(inputs.spotWatt) || 9;
      const lumenPerSpot = spotW * 90;
      const totalLumens = (area * reqLux) / 0.7;
      const spots = area > 0 ? Math.max(2, h.ceil(totalLumens / lumenPerSpot)) : 0;
      const cols = spots > 0 ? Math.max(1, Math.round(Math.sqrt(spots * (L / Math.max(0.5, W))))) : 0;
      const rowsN = cols > 0 ? Math.max(1, h.ceil(spots / cols)) : 0;
      const drivers = ledM > 0 ? h.ceil((ledM * 10 * 1.25) / 120) : 0;

      // HVAC BTU calculation
      const btuPerM2 = { shaded: 700, normal: 850, highSun: 1050 }[inputs.sunExposure] || 850;
      const heightFactor = H > 3 ? (H / 3) : 1.0;
      const peopleExtraBtu = Math.max(0, h.num(inputs.occupants) - 2) * 600;
      const totalBtu = area > 0 ? Math.round(area * btuPerM2 * heightFactor + peopleExtraBtu) : 0;
      const acTons = totalBtu / 12000;
      const acHp = totalBtu / 8000;
      const recommendedTon = acTons <= 0 ? 0 : acTons <= 1.1 ? 1.0 : acTons <= 1.6 ? 1.5 : acTons <= 2.1 ? 2.0 : acTons <= 2.6 ? 2.5 : h.round(Math.ceil(acTons * 2) / 2, 1);

      if (spots > 0) h.addRow(`أطقم سبوت لايت (${spotW} واط)`, spots, 'طقم', h.prices.spotFixture, true, 'مواد');
      if (ledM > 0) h.addRow('شريط ليد مخفي', ledM, 'م.ط', h.prices.ledStripPerM, true, 'مواد');
      if (drivers > 0) h.addRow('ترانس / درايفر LED', drivers, 'قطعة', h.prices.driverPrice, false, 'مواد');
      if (spots > 0 || ledM > 0) h.addRow('مصنعية تركيب وتوصيل الإضاءة', spots + (ledM > 0 ? 2 : 0), 'نقطة', h.prices.lightingLaborPerPoint, false, 'مصنعية');
      if (inputs.includeAcCost === 'yes' && recommendedTon > 0) {
        h.addRow(`تكييف موصى به (${recommendedTon} طن تبريد)`, recommendedTon, 'طن', h.prices.hvacPerTon, false, 'مواد');
        h.addRow('مصنعية تركيب وتأسيس التكييف', 1, 'وحدة', h.prices.hvacInstallPerUnit, false, 'مصنعية');
      }

      return {
        isEmpty: area <= 0 && ledM <= 0,
        kpis: [
          { label: 'عدد السبوتات وتوزيعها', value: `${spots} سبوت`, sub: spots > 0 ? `شبكة ${rowsN}×${cols} • ${reqLux} لوكس (${h.fmt(totalLumens, 0)} lm)` : '—' },
          { label: 'القدرة التكييفية المطلوبة', value: `${h.fmt(totalBtu, 0)} BTU`, sub: `${h.fmt(acTons, 2)} طن تبريد • ≈ ${h.fmt(acHp, 2)} حصان` },
          { label: 'التكييف الموصى به', value: recommendedTon > 0 ? `${recommendedTon} طن` : '—', sub: `≈ ${h.fmt(recommendedTon * 12000, 0)} BTU/ساعة` },
          { label: 'الليد المخفي والقدرة', value: `${h.fmt(ledM, 0)} م.ط`, sub: `${drivers} ترانس • ${h.fmt(spots * spotW + ledM * 10, 0)} واط` }
        ],
        quantityNote: `${spots} سبوت + تكييف ${h.fmt(totalBtu, 0)} BTU (${recommendedTon} طن)`
      };
    }
  };
});
