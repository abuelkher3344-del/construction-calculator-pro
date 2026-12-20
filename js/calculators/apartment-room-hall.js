/* الحاسبة 2: مساحة الشقة والغرفة والصالة (صافي / إجمالي / نسبة تحميل / محيط / خصم فتحات) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'apartment-room-hall',
    order: 2,
    category: 'areas',
    icon: '📏',
    badge: 'شقة وغرفة وصالة',
    title: 'حاسبة مساحة الشقة والغرفة والصالة (صافي / إجمالي / محيط / فتحات)',
    shortTitle: 'مساحة الشقة والغرفة والصالة',
    seoTitle: 'حاسبة مساحة الشقة والغرفة والصالة — نسبة التحميل ومحيط الحوائط وخصم الفتحات',
    seoDesc: 'احسب المساحة الصافية والإجمالية للشقة ونسبة التحميل، أو أبعاد الغرفة والصالة ومحيط الحوائط وصافي الدهان بعد خصم الأبواب والشبابيك.',
    summary: 'تحويل صافي/إجمالي الشقة ونسبة التحميل، أو حساب أرضية وسقف ومحيط حوائط الغرفة والصالة بعد خصم الفتحات.',
    keywords: 'شقة شقه غرفة غرفه صالة صاله ريسبشن مساحة الشقة صافي اجمالي نسبة تحميل محيط حوائط خصم فتحات ابواب شبابيك وزرة نعلة apartment room hall',
    visualMode: 'apartment',
    dimensionMap: { length: 'roomLength', width: 'roomWidth', area: 'aptAreaInput' },
    defaultWaste: 5,
    fields: [
      { key: 'calcScope', label: 'نطاق الحساب', type: 'select', default: 'room', options: [
        { value: 'room', label: 'غرفة أو صالة (محيط الحوائط + خصم فتحات)' },
        { value: 'apartment', label: 'شقة كاملة (صافي / إجمالي / نسبة تحميل)' },
        { value: 'roomsSum', label: 'تجميع مساحات غرف ومرافق الشقة' }
      ] },
      { key: 'areaMode', label: 'اتجاه التحويل للشقة', type: 'select', default: 'grossToNet', showWhen: { calcScope: 'apartment' }, options: [
        { value: 'grossToNet', label: 'من الإجمالي (بالعقد) إلى الصافي الفعلي' },
        { value: 'netToGross', label: 'من الصافي الفعلي إلى الإجمالي' }
      ] },
      { key: 'aptAreaInput', label: 'مساحة الشقة المدخلة (م²)', type: 'number', default: 150, min: 0, step: 1, showWhen: { calcScope: 'apartment' } },
      { key: 'loadRatio', label: 'نسبة التحميل والمنافع (%)', type: 'number', default: 20, min: 0, max: 45, step: 1, showWhen: { calcScope: ['apartment', 'roomsSum'] }, hint: 'الشائع 15%–25% في العمارات السكنية' },
      { key: 'roomLength', label: 'طول الغرفة / الصالة (م)', type: 'number', default: 5, min: 0, step: 0.1, showWhen: { calcScope: 'room' } },
      { key: 'roomWidth', label: 'عرض الغرفة / الصالة (م)', type: 'number', default: 4, min: 0, step: 0.1, showWhen: { calcScope: 'room' } },
      { key: 'roomHeight', label: 'ارتفاع السقف (م)', type: 'number', default: 3, min: 0, max: 8, step: 0.1, showWhen: { calcScope: 'room' } },
      { key: 'doorCount', label: 'عدد الأبواب', type: 'number', default: 1, min: 0, step: 1, showWhen: { calcScope: 'room' } },
      { key: 'doorArea', label: 'مساحة الباب الواحد (م²)', type: 'number', default: 2.1, min: 0, step: 0.1, showWhen: { calcScope: 'room' } },
      { key: 'winCount', label: 'عدد الشبابيك / الفتحات', type: 'number', default: 1, min: 0, step: 1, showWhen: { calcScope: 'room' } },
      { key: 'winArea', label: 'مساحة الشباك الواحد (م²)', type: 'number', default: 2.25, min: 0, step: 0.1, showWhen: { calcScope: 'room' } },
      { key: 'receptionArea', label: 'الريسبشن والصالة (م²)', type: 'number', default: 44, min: 0, step: 1, showWhen: { calcScope: 'roomsSum' } },
      { key: 'bedroomsArea', label: 'إجمالي غرف النوم (م²)', type: 'number', default: 48, min: 0, step: 1, showWhen: { calcScope: 'roomsSum' } },
      { key: 'kitchenBathArea', label: 'المطبخ والحمامات (م²)', type: 'number', default: 20, min: 0, step: 1, showWhen: { calcScope: 'roomsSum' } },
      { key: 'balconyArea', label: 'الطرقات والبلكونات (م²)', type: 'number', default: 12, min: 0, step: 1, showWhen: { calcScope: 'roomsSum' } }
    ],
    samplePreset: {
      calcScope: 'room',
      areaMode: 'grossToNet',
      aptAreaInput: 165,
      loadRatio: 22,
      roomLength: 6.5,
      roomWidth: 4.2,
      roomHeight: 3.1,
      doorCount: 2,
      doorArea: 2.0,
      winCount: 2,
      winArea: 2.4,
      receptionArea: 48,
      bedroomsArea: 52,
      kitchenBathArea: 22,
      balconyArea: 14,
      _wastePct: 5
    },
    priceFields: [
      { key: 'aptFinishPerSqm', label: 'تكلفة تشطيب المتر الصافي للشقة' },
      { key: 'ceramicPerM2', label: 'سعر متر السيراميك للأرضية' },
      { key: 'paintLaborPerM2', label: 'سعر متر الدهان والمصنعية' }
    ],
    tips: [
      'اعتمد دائماً على المساحة الصافية الفعلية عند شراء السيراميك أو الدهانات وليس مساحة العقد.',
      'المحيط مطروحاً منه عرض الأبواب يعطيك الطول الدقيق للوزرة الأرضية (النعلة) وكرانيش الجبس.',
      'يمكنك إضافة عدة غرف إلى سلة المقايسة لتجميع مساحة الشقة كاملة.'
    ],
    faqs: [
      { q: 'كيف أحسب صافي شقة 150 م² بنسبة تحميل 20%؟', a: 'الصافي = 150 × (1 − 0.20) = 120 م²، ومساحة التحميل والمنافع المشتركة = 30 م².' },
      { q: 'كيف أحسب صافي مساحة حوائط الغرفة بعد خصم الفتحات؟', a: 'المحيط = 2 × (الطول + العرض)، ثم تضرب المحيط × الارتفاع، وتطرح مساحة الأبواب والشبابيك.' }
    ],
    calculate(inputs, profile, h) {
      const scope = inputs.calcScope || 'room';
      if (scope === 'room') {
        const L = h.num(inputs.roomLength);
        const W = h.num(inputs.roomWidth);
        const H = h.num(inputs.roomHeight);
        const floor = L * W;
        const perim = (L > 0 || W > 0) ? 2 * (L + W) : 0;
        const wallsGross = perim * H;
        const doors = h.num(inputs.doorCount);
        const openings = doors * h.num(inputs.doorArea) + h.num(inputs.winCount) * h.num(inputs.winArea);
        const wallsNet = Math.max(0, wallsGross - openings);
        const paintTotal = wallsNet + floor;
        const skirting = Math.max(0, perim - doors * 0.9);

        h.addRow('أرضية الغرفة / الصالة (سيراميك)', floor, 'م²', h.prices.ceramicPerM2, true, 'مواد');
        h.addRow(`دهان الحوائط والسقف (${h.terms.paint})`, paintTotal, 'م²', h.prices.paintLaborPerM2, true, 'مصنعية');
        h.addRow(`${h.terms.skirting} / نعلة الأرضية`, skirting, 'م.ط', h.prices.ceramicPerM2 * 0.28, true, 'مواد');

        return {
          isEmpty: floor <= 0 && wallsNet <= 0,
          kpis: [
            { label: 'مساحة الأرضية / السقف', value: `${h.fmt(floor, 2)} م²`, sub: `الأبعاد: ${h.fmt(L, 1)} × ${h.fmt(W, 1)} م` },
            { label: 'محيط الحوائط الكلي', value: `${h.fmt(perim, 2)} م.ط`, sub: `${h.terms.skirting} صافي: ${h.fmt(skirting, 1)} م.ط` },
            { label: 'صافي الحوائط (بعد الخصم)', value: `${h.fmt(wallsNet, 2)} م²`, sub: `خصم فتحات: ${h.fmt(openings, 2)} م²` },
            { label: 'إجمالي الحوائط + السقف للدهان', value: `${h.fmt(paintTotal, 2)} م²`, sub: `الحوائط الإجمالية: ${h.fmt(wallsGross, 1)} م²` }
          ],
          quantityNote: `أرضية ${h.fmt(floor, 1)} م² | حوائط صافية ${h.fmt(wallsNet, 1)} م²`
        };
      }

      const load = Math.min(45, Math.max(0, h.num(inputs.loadRatio))) / 100;
      let gross = 0;
      let net = 0;
      if (scope === 'apartment') {
        const val = h.num(inputs.aptAreaInput);
        if (inputs.areaMode === 'netToGross') {
          net = val;
          gross = load < 1 ? net / (1 - load) : net;
        } else {
          gross = val;
          net = gross * (1 - load);
        }
      } else {
        net = h.num(inputs.receptionArea) + h.num(inputs.bedroomsArea) + h.num(inputs.kitchenBathArea) + h.num(inputs.balconyArea);
        gross = load < 1 ? net / (1 - load) : net;
      }
      const loadingArea = Math.max(0, gross - net);
      h.addRow('تقدير تشطيب المساحة الصافية الفعلية', net, 'م²', h.prices.aptFinishPerSqm, true, 'مواد');

      return {
        isEmpty: net <= 0 && gross <= 0,
        kpis: [
          { label: 'المساحة الإجمالية (بالعقد)', value: `${h.fmt(gross, 1)} م²`, sub: 'شاملة المنافع والسلم والمصعد' },
          { label: 'المساحة الصافية الفعلية', value: `${h.fmt(net, 1)} م²`, sub: 'المساحة المستخدمة فعلياً' },
          { label: 'مساحة التحميل والمنافع', value: `${h.fmt(loadingArea, 1)} م²`, sub: `بنسبة ${h.fmt(load * 100, 0)}%` },
          { label: 'سعر متر التشطيب (متوسط)', value: h.money(h.prices.aptFinishPerSqm), sub: 'يشمل الخامات والمصنعية' }
        ],
        quantityNote: `شقة صافي ${h.fmt(net, 1)} م² / إجمالي ${h.fmt(gross, 1)} م²`,
        scenarioMults: { eco: 0.78, mid: 1.0, lux: 1.42 },
        scenarioDescs: {
          eco: 'تشطيب اقتصادي عملي.',
          mid: 'تشطيب سوبر لوكس متوازن.',
          lux: 'تشطيب ألترا لوكس / فندقي.'
        }
      };
    }
  };
});
