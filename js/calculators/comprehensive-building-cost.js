/* الحاسبة 16: حاسبة تكلفة بناء شاملة (فيلا / عمارة / برج) بفصل واضح بين المواد والمصنعية */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'comprehensive-building-cost',
    order: 16,
    category: 'structural',
    icon: '🏛️',
    badge: 'مواد + مصنعية',
    title: 'حاسبة تكلفة بناء شاملة (فيلا / عمارة / برج) بفصل المواد والمصنعية',
    shortTitle: 'تكلفة بناء شاملة (مواد ومصنعية)',
    seoTitle: 'حاسبة تكلفة بناء فيلا وعمارة وبرج — فصل واضح بين المواد والمصنعية',
    seoDesc: 'احسب ميزانية بناء فيلا أو عمارة أو برج (عظم / نصف تشطيب / تسليم مفتاح) مع فصل صريح وواضح بين تكلفة المواد والخامات وتكلفة المصنعية والتنفيذ.',
    summary: 'حاسبة شاملة لفيلا / عمارة / برج بمراحل (عظم / نصف تشطيب / مفتاح) مع فصل كامل وواضح بين «المواد» و«المصنعية».',
    keywords: 'تكلفة بناء شاملة فيلا عمارة برج عظم تشطيب تسليم مفتاح مواد مصنعية مقايسة تقدير شامل villa building tower turnkey',
    visualMode: 'facade',
    dimensionMap: { area: 'floorArea' },
    defaultWaste: 5,
    fields: [
      { key: 'buildingKind', label: 'نوع المشروع / المبنى', type: 'select', default: 'villa', options: [
        { value: 'villa', label: 'فيلا خاصة (تشطيب ومعماري مميز)' },
        { value: 'building', label: 'عمارة سكنية (4–7 أدوار)' },
        { value: 'tower', label: 'برج سكني / تجاري (8+ أدوار)' }
      ] },
      { key: 'floorArea', label: 'مسطح الدور الواحد (م²)', type: 'number', default: 200, min: 0, step: 5 },
      { key: 'floors', label: 'عدد الأدوار (شامل الأرضي)', type: 'number', default: 3, min: 0, max: 40, step: 1 },
      { key: 'hasBasement', label: 'هل يوجد بدروم / قبو؟', type: 'select', default: 'no', options: [
        { value: 'no', label: 'لا يوجد بدروم' },
        { value: 'yes', label: 'نعم، يوجد بدروم وحوائط ساندة' }
      ] },
      { key: 'finishStage', label: 'مرحلة التنفيذ المطلوبة', type: 'select', default: 'turnkey', options: [
        { value: 'structural', label: 'عظم / هيكل إنشائي فقط' },
        { value: 'semiFinish', label: 'نصف تشطيب (محارة + تأسيس كهرباء وسباكة)' },
        { value: 'turnkey', label: 'تسليم مفتاح كامل (عظم + تشطيب)' }
      ] },
      { key: 'soilType', label: 'طبيعة التربة', type: 'select', default: 'normal', options: [
        { value: 'normal', label: 'تربة عادية / متوسطة' },
        { value: 'weak', label: 'تربة ضعيفة / إحلال أو خوازيق (+12%)' }
      ] }
    ],
    samplePreset: {
      buildingKind: 'building',
      floorArea: 280,
      floors: 6,
      hasBasement: 'yes',
      finishStage: 'turnkey',
      soilType: 'normal',
      _wastePct: 5
    },
    priceFields: [
      { key: 'buildStructMatPerM2', label: 'مواد العظم / م²' },
      { key: 'buildStructLaborPerM2', label: 'مصنعية العظم / م²' },
      { key: 'buildSemiMatPerM2', label: 'مواد نصف التشطيب / م²' },
      { key: 'buildSemiLaborPerM2', label: 'مصنعية نصف التشطيب / م²' },
      { key: 'buildTurnkeyMatPerM2', label: 'مواد التسليم مفتاح / م²' },
      { key: 'buildTurnkeyLaborPerM2', label: 'مصنعية التسليم مفتاح / م²' }
    ],
    tips: [
      'فصل تكلفة «المواد» عن «المصنعية» يسهّل عليك التفاوض مع المقاول ومقارنة عروض الأسعار بشفافية.',
      'الأبراج والمباني المرتفعة تتطلب أنظمة إطفاء ومصاعد وتأسيسات أثقل مما يرفع تكلفة المتر مقارنة بالعمارات العادية.',
      'قارن 3 عروض من مقاولين معتمدين باستخدام جدول الكميات (BOQ) الناتج وتأكد من كتابة عقد رسمي.'
    ],
    faqs: [
      { q: 'ما نسبة المواد مقابل المصنعية في تكلفة البناء؟', a: 'عادةً تمثل المواد والخامات قرابة 72% إلى 78% من التكلفة الإجمالية، بينما تمثل المصنعية والتنفيذ نحو 22% إلى 28%.' },
      { q: 'هل تشمل الحاسبة الفلل والعمارات والأبراج؟', a: 'نعم، مع معاملات هندسية مخصصة لكل نوع مبنى وللبدروم ونوع التربة ومرحلة التشطيب.' }
    ],
    calculate(inputs, profile, h) {
      const floorArea = h.num(inputs.floorArea);
      const floors = h.num(inputs.floors);
      const kind = inputs.buildingKind || 'villa';
      const stage = inputs.finishStage || 'turnkey';
      const hasBase = inputs.hasBasement === 'yes';
      const weakSoil = inputs.soilType === 'weak';

      const kindMult = kind === 'tower' ? 1.18 : (kind === 'villa' ? 1.08 : 1.0);
      const soilMult = weakSoil ? 1.12 : 1.0;
      const baseFloorArea = floorArea * floors;
      const basementEqArea = hasBase ? floorArea * 1.15 : 0;
      const totalBuiltArea = baseFloorArea + basementEqArea;

      let matRate = h.prices.buildTurnkeyMatPerM2;
      let labRate = h.prices.buildTurnkeyLaborPerM2;
      let stageLabel = 'تسليم مفتاح كامل';
      if (stage === 'structural') {
        matRate = h.prices.buildStructMatPerM2;
        labRate = h.prices.buildStructLaborPerM2;
        stageLabel = 'عظم (هيكل إنشائي)';
      } else if (stage === 'semiFinish') {
        matRate = h.prices.buildSemiMatPerM2;
        labRate = h.prices.buildSemiLaborPerM2;
        stageLabel = 'نصف تشطيب';
      }

      const kindLabel = kind === 'tower' ? 'برج' : kind === 'villa' ? 'فيلا' : 'عمارة';

      if (baseFloorArea > 0) {
        h.addRow(`مواد وخامات البناء (${kindLabel} — ${stageLabel})`, baseFloorArea, 'م²', matRate * kindMult * soilMult, true, 'مواد');
        h.addRow(`مصنعية وتنفيذ (${kindLabel} — ${stageLabel})`, baseFloorArea, 'م²', labRate * kindMult * soilMult, false, 'مصنعية');
      }
      if (hasBase && floorArea > 0) {
        h.addRow('مواد إنشاء وعزل البدروم / القبو', floorArea, 'م²', h.prices.buildStructMatPerM2 * 1.25 * soilMult, true, 'مواد');
        h.addRow('مصنعية حفر وعزل وهيكل البدروم', floorArea, 'م²', h.prices.buildStructLaborPerM2 * 1.35 * soilMult, false, 'مصنعية');
      }

      const acc = h.getAccumulated();
      const materialsTotal = acc.matAccum;
      const laborTotal = acc.labAccum;
      const grand = materialsTotal + laborTotal;
      const matPct = grand > 0 ? Math.round((materialsTotal / grand) * 100) : 0;
      const labPct = grand > 0 ? (100 - matPct) : 0;

      const estConc = totalBuiltArea * 0.42;
      const estSteel = (totalBuiltArea * (kind === 'tower' ? 56 : 46)) / 1000;
      const estCementBags = estConc * 7;

      return {
        isEmpty: totalBuiltArea <= 0,
        materialsTotal,
        laborTotal,
        breakdownMeta: { matPct, labPct, kindLabel, stageLabel, totalBuiltArea },
        kpis: [
          { label: `إجمالي المسطحات (${kindLabel})`, value: `${h.fmt(totalBuiltArea, 0)} م²`, sub: `${floors} أدوار${hasBase ? ' + بدروم' : ''} • ${stageLabel}` },
          { label: `إجمالي المواد والخامات (${matPct}%)`, value: h.money(materialsTotal), sub: 'حديد، خرسانة، أسمنت، تشطيبات' },
          { label: `إجمالي المصنعية والتنفيذ (${labPct}%)`, value: h.money(laborTotal), sub: 'نجارة، حدادة، مباني، حرفيون' },
          { label: 'خامات العظم الاسترشادية', value: `${h.fmt(estSteel, 1)} طن حديد`, sub: `خرسانة ${h.fmt(estConc, 0)} م³ • أسمنت ${h.ceil(estCementBags)} كيس` }
        ],
        quantityNote: `${kindLabel} ${h.fmt(totalBuiltArea, 0)} م² | مواد ${matPct}% • مصنعية ${labPct}%`,
        scenarioMults: { eco: 0.85, mid: 1.0, lux: 1.32 },
        scenarioDescs: {
          eco: 'مواصفات عملية اقتصادية للخامات والمصنعية.',
          mid: 'تنفيذ هندسي متوازن وجودة معتمدة.',
          lux: 'مواصفات فاخرة وتشطيبات عالية المستوى.'
        }
      };
    }
  };
});
