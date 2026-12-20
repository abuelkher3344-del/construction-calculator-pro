/* الحاسبة 10: تأسيس الكهرباء (نقاط، كابلات، لوحة، تقدير استهلاك شهري) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'electrical-foundation-consumption',
    order: 10,
    category: 'systems',
    icon: '⚡',
    badge: 'كهرباء واستهلاك',
    title: 'حاسبة تأسيس الكهرباء والاستهلاك الشهري (نقاط، كابلات، لوحة)',
    shortTitle: 'تأسيس الكهرباء والاستهلاك الشهري',
    seoTitle: 'حاسبة تأسيس الكهرباء والكابلات واللوحة وحساب الاستهلاك الشهري kWh',
    seoDesc: 'احسب خامات ومصنعية تأسيس الكهرباء (خراطيم، كابلات 1.5/2.5/4/6 مم، لوحة قواطع، نقاط ومفاتيح) بالإضافة للاستهلاك الشهري والفاتورة التقديرية.',
    summary: 'نقاط الكهرباء، لفات الأسلاك والكابلات، لوحة القواطع، القاطع الرئيسي، وحساب الاستهلاك والفاتورة الشهرية.',
    keywords: 'كهرباء تأسيس الكهرباء نقاط كابلات اسلاك لوحة قواطع خراطيم استهلاك شهري فاتورة كيلوواط kwh electrical cables panel',
    visualMode: 'electrical',
    dimensionMap: { area: 'flatArea' },
    defaultWaste: 7,
    fields: [
      { key: 'flatArea', label: 'مسطح الوحدة / الشقة (م²)', type: 'number', default: 130, min: 0, step: 5 },
      { key: 'rooms', label: 'عدد الغرف والصالات', type: 'number', default: 4, min: 0, max: 20, step: 1 },
      { key: 'pointsCount', label: 'عدد نقاط الإضاءة والبرايز والأزرار', type: 'number', default: 58, min: 0, max: 300, step: 2 },
      { key: 'acCount', label: 'عدد خطوط / أجهزة التكييف', type: 'number', default: 3, min: 0, max: 20, step: 1 },
      { key: 'panelWays', label: 'سعة لوحة القواطع الفرعية', type: 'select', default: '18', options: [
        { value: '12', label: '12 خط / قاطع (شقة صغيرة)' },
        { value: '18', label: '18 خط / قاطع (شقة متوسطة)' },
        { value: '24', label: '24 خط / قاطع (شقة كبيرة / دوبلكس)' },
        { value: '36', label: '36 خط / قاطع (فيلا / طابق كامل)' }
      ] },
      { key: 'acHours', label: 'متوسط تشغيل التكييف يومياً (ساعة)', type: 'number', default: 6, min: 0, max: 24, step: 0.5 },
      { key: 'heaterCount', label: 'عدد السخانات الكهربائية', type: 'number', default: 1, min: 0, max: 8, step: 1 },
      { key: 'otherKwhDay', label: 'استهلاك باقي الأجهزة يومياً (kWh)', type: 'number', default: 8, min: 0, max: 100, step: 1 },
      { key: 'kwhRateOverride', label: 'سعر الكيلوواط (0 = تعريفة المنطقة)', type: 'number', default: 0, min: 0, step: 0.05 }
    ],
    samplePreset: {
      flatArea: 185,
      rooms: 5,
      pointsCount: 78,
      acCount: 4,
      panelWays: '24',
      acHours: 7,
      heaterCount: 2,
      otherKwhDay: 11,
      kwhRateOverride: 0,
      _wastePct: 7
    },
    priceFields: [
      { key: 'conduitPerM', label: 'سعر متر الخراطيم / المواسير' },
      { key: 'wireRoll15', label: 'سعر لفة سلك 1.5 مم' },
      { key: 'wireRoll25', label: 'سعر لفة سلك 2.5 مم' },
      { key: 'wireRoll4', label: 'سعر لفة سلك 4 مم' },
      { key: 'wireRoll6', label: 'سعر لفة كابل رئيسي 6 مم' },
      { key: 'panelBoard', label: 'سعر لوحة القواطع (18 خط قياسي)' },
      { key: 'socketOutletSet', label: 'سعر طقم علبة/لقمة/وش' },
      { key: 'elecLaborPerRoom', label: 'مصنعية الكهربائي للغرفة' }
    ],
    tips: [
      'خصّص خطاً مستقلاً لكل تكييف وسخان وميكروويف بأسلاك 4 مم أو 6 مم حسب القدرة.',
      'وجود قاطع تسرب أرضي (RCCB/ELCB) وتأريض جيد ضروري لحماية الأسرة والأجهزة.',
      'ارتفاعات التأسيس القياسية: المفاتيح 115–120 سم، البرايز العادية 35–40 سم، المطبخ 115 سم، التكييف 210–220 سم.'
    ],
    faqs: [
      { q: 'ما هو مقطع السلك المناسب لكل حمل؟', a: '1.5 مم للإنارة، 2.5 مم للبرايز العادية، 4 مم للتكييف والسخان، و6 مم للأحمال العالية والخط المغذي للوحة.' },
      { q: 'كيف يُحسب الاستهلاك الشهري؟', a: 'القدرة بالكيلوواط × ساعات التشغيل اليومية × 30 يوماً = الاستهلاك الشهري (kWh).' }
    ],
    calculate(inputs, profile, h) {
      const flatA = h.num(inputs.flatArea);
      const rooms = h.num(inputs.rooms);
      const acCount = h.num(inputs.acCount);
      const points = h.num(inputs.pointsCount);
      const ways = h.num(inputs.panelWays) || 18;
      const panelMult = { 12: 0.8, 18: 1.0, 24: 1.3, 36: 1.7 }[ways] || 1.0;

      const conduits = flatA * 1.9;
      const wire15 = flatA > 0 ? Math.max(1, h.ceil(flatA / 36)) : 0;
      const wire25 = flatA > 0 ? Math.max(1, h.ceil(flatA / 34)) : 0;
      const wire4 = acCount > 0 ? Math.max(1, h.ceil(acCount * 0.85)) : 0;
      const wire6 = flatA > 0 ? Math.max(1, h.ceil(flatA / 130)) : 0;

      if (flatA > 0 || points > 0) {
        h.addRow('خراطيم ومواسير كهرباء مرنة', conduits, 'م.ط', h.prices.conduitPerM, true, 'مواد');
        if (wire15 > 0) h.addRow('لفات سلك نحاس 1.5 مم (إنارة)', wire15, 'لفة (100 م)', h.prices.wireRoll15, true, 'مواد');
        if (wire25 > 0) h.addRow('لفات سلك نحاس 2.5 مم (برايز)', wire25, 'لفة (100 م)', h.prices.wireRoll25, true, 'مواد');
        if (wire4 > 0) h.addRow('لفات سلك نحاس 4 مم (تكييف/سخان)', wire4, 'لفة (100 م)', h.prices.wireRoll4, true, 'مواد');
        if (wire6 > 0) h.addRow('لفات كابل رئيسي 6 مم', wire6, 'لفة (100 م)', h.prices.wireRoll6, true, 'مواد');
        if (flatA > 0 || rooms > 0) h.addRow(`لوحة قواطع ومفاتيح (${ways} خط)`, 1, 'لوحة', h.prices.panelBoard * panelMult, false, 'مواد');
        if (points > 0) h.addRow('علب ولقم ووشوش ومفاتيح', points, 'نقطة', h.prices.socketOutletSet, true, 'مواد');
        if (rooms > 0) h.addRow('مصنعية تأسيس وتشطيب الكهرباء', rooms + 1, 'حيز/غرفة', h.prices.elecLaborPerRoom, false, 'مصنعية');
      }

      const acHours = h.num(inputs.acHours);
      const heaters = h.num(inputs.heaterCount);
      const otherDay = h.num(inputs.otherKwhDay);
      const kwhMonth = (acCount * 1.5 * acHours + heaters * 1.8 * 1.5 + otherDay) * 30;
      const rate = h.num(inputs.kwhRateOverride) > 0 ? h.num(inputs.kwhRateOverride) : h.num(profile.kwhRate);
      const billEst = kwhMonth * rate;
      const mainBreaker = acCount >= 5 ? '100 أمبير (3 فاز)' : acCount >= 3 ? '63 أمبير' : acCount > 0 ? '40 أمبير' : '32 أمبير';
      const totalRolls = h.ceil((wire15 + wire25 + wire4 + wire6) * h.wasteFactor);

      return {
        isEmpty: flatA <= 0 && points <= 0 && kwhMonth <= 0,
        kpis: [
          { label: 'الاستهلاك الشهري المقدر', value: `${h.fmt(kwhMonth, 0)} kWh`, sub: `الفاتورة التقريبية: ${h.money(billEst)}` },
          { label: 'القاطع الرئيسي واللوحة', value: mainBreaker, sub: `لوحة فرعية ${ways} خط` },
          { label: 'إجمالي لفات الأسلاك والكابلات', value: `${totalRolls} لفة`, sub: '1.5 • 2.5 • 4 • 6 مم' },
          { label: 'النقاط والخراطيم', value: `${points} نقطة`, sub: `خراطيم ≈ ${h.fmt(conduits * h.wasteFactor, 0)} م.ط` }
        ],
        quantityNote: `تأسيس ${points} نقطة | استهلاك ${h.fmt(kwhMonth, 0)} kWh/شهر`
      };
    }
  };
});
