/* الحاسبة 12: الواجهات الخارجية (حجر هاشمي/فرعوني، كلادينج، دهانات خارجية، سقالات) */
(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else {
    root.CCP_CALC_MODULES = root.CCP_CALC_MODULES || {};
    root.CCP_CALC_MODULES[mod.id] = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'exterior-facades',
    order: 12,
    category: 'finishing',
    icon: '🏢',
    badge: 'واجهات وسقالات',
    title: 'حاسبة الواجهات الخارجية (حجر هاشمي/فرعوني، كلادينج، دهانات، سقالات)',
    shortTitle: 'الواجهات الخارجية والسقالات',
    seoTitle: 'حاسبة الواجهات الخارجية — حجر هاشمي وفرعوني وكلادينج ودهانات وسقالات',
    seoDesc: 'احسب صافي مساحة الواجهات بعد خصم الفتحات وتكلفة الحجر الهاشمي أو الفرعوني أو الكلادينج أو الدهانات الخارجية (بروفايل/جرافيتو) مع السقالات والتركيب الميكانيكي.',
    summary: 'حساب الحجر الهاشمي والفرعوني، الكلادينج، الدهان الخارجي/بروفايل، نظام التثبيت الميكانيكي، والسقالات.',
    keywords: 'واجهة واجهات خارجية حجر هاشمي فرعوني كلادينج دهان خارجي بروفايل جرافيتو سقالات تثبيت ميكانيكي facade cladding stone scaffolding',
    visualMode: 'facade',
    dimensionMap: { length: 'facadeWidth', width: 'facadeHeight' },
    defaultWaste: 8,
    fields: [
      { key: 'facadeWidth', label: 'متوسط عرض الواجهة (م)', type: 'number', default: 14, min: 0, step: 0.5 },
      { key: 'facadeHeight', label: 'ارتفاع المبنى الإجمالي (م)', type: 'number', default: 12, min: 0, max: 80, step: 0.5 },
      { key: 'sides', label: 'عدد الواجهات المكشوفة', type: 'select', default: '1', options: [
        { value: '1', label: 'واجهة واحدة' },
        { value: '2', label: 'واجهتان (ناصية)' },
        { value: '3', label: '3 واجهات' },
        { value: '4', label: '4 واجهات (فيلا مستقلة)' }
      ] },
      { key: 'openingsPct', label: 'نسبة الفتحات والشبابيك (%)', type: 'number', default: 22, min: 0, max: 70, step: 1 },
      { key: 'finishType', label: 'نوع تشطيب الواجهة', type: 'select', default: 'hashimi', options: [
        { value: 'hashimi', label: 'حجر هاشمي طبيعي' },
        { value: 'pharaonic', label: 'حجر فرعوني' },
        { value: 'cladding', label: 'كلادينج ألمنيوم (تجاري/عصري)' },
        { value: 'paint', label: 'دهانات خارجية (جرافيتو / بروفايل)' },
        { value: 'mix', label: 'مختلط (55% حجر هاشمي + 45% دهان)' }
      ] },
      { key: 'installSystem', label: 'نظام تثبيت الحجر / الكسوة', type: 'select', default: 'mortar', options: [
        { value: 'mortar', label: 'تركيب تقليدي بالمونة' },
        { value: 'mechanical', label: 'تركيب ميكانيكي بالزوايا والمسامير' }
      ] }
    ],
    samplePreset: {
      facadeWidth: 16,
      facadeHeight: 15,
      sides: '2',
      openingsPct: 24,
      finishType: 'mix',
      installSystem: 'mechanical',
      _wastePct: 8
    },
    priceFields: [
      { key: 'facadeStonePerM2', label: 'سعر متر الحجر الهاشمي' },
      { key: 'facadePharaonicPerM2', label: 'سعر متر الحجر الفرعوني' },
      { key: 'facadeMechFixPerM2', label: 'تكلفة إضافية للتثبيت الميكانيكي / م²' },
      { key: 'facadeCladdingPerM2', label: 'سعر متر الكلادينج' },
      { key: 'facadePaintPerM2', label: 'سعر متر الدهان الخارجي / بروفايل' },
      { key: 'scaffoldingPerM2', label: 'سعر متر السقالات' },
      { key: 'facadeLaborPerM2', label: 'مصنعية التركيب / م²' }
    ],
    tips: [
      'التركيب الميكانيكي للحجر أكثر أماناً ومقاومة للعوامل الجوية خاصة في المباني المرتفعة.',
      'للكلادينج في المباني التجارية اختر ألواحاً مقاومة للحريق (FR).',
      'احتسب تكلفة السقالات وحماية الشارع والمارة مسبقاً ضمن المقايسة.'
    ],
    faqs: [
      { q: 'ما الفرق بين الحجر الهاشمي والفرعوني؟', a: 'الحجر الهاشمي أكثر صلابة وتنوعاً في الألوان والدرجات، بينما الفرعوني اقتصادي ويميل للأبيض الناصع ويحتاج حماية من الرطوبة.' },
      { q: 'هل تُخصم الفتحات بالكامل عند حساب السقالات؟', a: 'السقالات تُحسب عادةً على المساحة الإجمالية للواجهة (بدون خصم الشبابيك).' }
    ],
    calculate(inputs, profile, h) {
      const W = h.num(inputs.facadeWidth);
      const H = h.num(inputs.facadeHeight);
      const sides = h.num(inputs.sides) || 1;
      const openPct = Math.min(70, Math.max(0, h.num(inputs.openingsPct))) / 100;
      const grossA = W * H * sides;
      const netA = grossA * (1 - openPct);
      const fType = inputs.finishType || 'hashimi';

      let matName = 'حجر هاشمي طبيعي للواجهة';
      let matPrice = h.prices.facadeStonePerM2;
      if (fType === 'pharaonic') { matName = 'حجر فرعوني للواجهة'; matPrice = h.prices.facadePharaonicPerM2; }
      else if (fType === 'cladding') { matName = 'كلادينج ألمنيوم مع الشاسيه'; matPrice = h.prices.facadeCladdingPerM2; }
      else if (fType === 'paint') { matName = 'دهان خارجي (جرافيتو / بروفايل)'; matPrice = h.prices.facadePaintPerM2; }
      else if (fType === 'mix') { matName = 'واجهة مختلطة (55% حجر هاشمي + 45% دهان)'; matPrice = h.prices.facadeStonePerM2 * 0.55 + h.prices.facadePaintPerM2 * 0.45; }

      if (netA > 0) {
        h.addRow(matName, netA, 'م²', matPrice, true, 'مواد');
        if (inputs.installSystem === 'mechanical' && (fType === 'hashimi' || fType === 'pharaonic' || fType === 'mix')) {
          h.addRow('مستلزمات تثبيت ميكانيكي (زوايا ومسامير)', netA, 'م²', h.prices.facadeMechFixPerM2, false, 'مواد');
        }
        h.addRow('سقالات وحماية وسلامة موقع', grossA, 'م²', h.prices.scaffoldingPerM2, false, 'مصنعية');
        const laborMult = fType === 'paint' ? 0.55 : fType === 'cladding' ? 1.25 : 1.0;
        h.addRow('مصنعية التركيب والتثبيت', netA, 'م²', h.prices.facadeLaborPerM2 * laborMult, false, 'مصنعية');
      }

      return {
        isEmpty: grossA <= 0,
        kpis: [
          { label: 'صافي مساحة الواجهة', value: `${h.fmt(netA, 1)} م²`, sub: `الإجمالي قبل الخصم: ${h.fmt(grossA, 1)} م²` },
          { label: 'عدد الواجهات المكشوفة', value: `${sides} واجهة`, sub: `خصم فتحات ${h.fmt(openPct * 100, 0)}%` },
          { label: 'الخامة مع الهالك', value: `${h.fmt(netA * h.wasteFactor, 1)} م²`, sub: `هالك ${h.wastePct}%` },
          { label: 'التركيب والسقالات', value: inputs.installSystem === 'mechanical' ? 'تثبيت ميكانيكي' : 'مونة تقليدية', sub: `سقالات: ${h.fmt(grossA, 0)} م²` }
        ],
        quantityNote: `${h.fmt(netA * h.wasteFactor, 1)} م² واجهة (${sides} جوانب)`
      };
    }
  };
});
