/* جسر محرك الحسابات المشترك — يستدعي كل وحدة حاسبة مستقلة بمعادلاتها الخاصة (v2.0.0) */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CCP_ENGINE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const FEDDAN_M2 = 4200.833;
  const QIRAT_M2 = FEDDAN_M2 / 24;   // 175.0347
  const SAHM_M2 = QIRAT_M2 / 24;     // 7.2931

  // قواعد صارمة: القيمة الفارغة أو غير الصالحة تُرجع 0 دائماً ولا تعيد أرقاماً افتراضية أبداً
  function num(val) {
    if (val === '' || val === null || val === undefined) return 0;
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  function round(val, dec = 2) {
    const p = Math.pow(10, dec);
    const v = Math.round((Number.isFinite(val) ? val : 0) * p) / p;
    return v < 0 ? 0 : v;
  }

  function ceil(val) {
    return Math.max(0, Math.ceil(Number.isFinite(val) ? val : 0));
  }

  function fmt(val, dec = 0) {
    const n = Number.isFinite(val) ? val : 0;
    return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: dec });
  }

  function splitFeddan(areaM2) {
    let rem = Math.max(0, Number.isFinite(areaM2) ? areaM2 : 0);
    const f = Math.floor(rem / FEDDAN_M2);
    rem -= f * FEDDAN_M2;
    const q = Math.floor(rem / QIRAT_M2);
    rem -= q * QIRAT_M2;
    const s = round(rem / SAHM_M2, 2);
    return { f, q, s };
  }

  function runModule(calcModule, inputs, profile, wastePct, customPrices) {
    if (!calcModule || typeof calcModule.calculate !== 'function') {
      throw new Error('وحدة الحاسبة غير محمّلة أو تفتقر إلى دالة calculate()');
    }

    const t = (profile && profile.terms) || {};
    const p = Object.assign({}, (profile && profile.defaults) || {}, customPrices || {});
    const wPct = Math.min(30, Math.max(0, num(wastePct)));
    const wf = 1 + wPct / 100;
    const cur = (profile && profile.currency) || '';
    const money = (v) => `${fmt(round(v, 0))} ${cur}`;

    let rows = [];
    let baseSubtotal = 0;
    let wasteExtra = 0;
    let matAccum = 0;
    let labAccum = 0;

    const addRow = (item, qty, unit, unitPrice, applyWaste = true, costGroup = '') => {
      const qRaw = num(qty);
      const uPrice = num(unitPrice);
      const q = applyWaste ? qRaw * wf : qRaw;
      const tot = q * uPrice;
      const net = qRaw * uPrice;
      baseSubtotal += net;
      wasteExtra += (tot - net);
      if (costGroup === 'مواد') matAccum += tot;
      if (costGroup === 'مصنعية') labAccum += tot;
      const rowObj = {
        item,
        qty: round(q, q < 10 ? 2 : 1),
        unit,
        unitPrice: round(uPrice, 2),
        total: round(tot, 0)
      };
      if (costGroup) rowObj.costGroup = costGroup;
      rows.push(rowObj);
    };

    const helpers = {
      num,
      round,
      ceil,
      fmt,
      splitFeddan,
      money,
      prices: p,
      terms: t,
      currency: cur,
      wastePct: wPct,
      wasteFactor: wf,
      addRow,
      getAccumulated: () => ({ baseSubtotal, wasteExtra, rows, matAccum, labAccum }),
      resetAccumulated: (newRows, newBase, newWaste, newMat = 0, newLab = 0) => {
        rows = newRows;
        baseSubtotal = newBase;
        wasteExtra = newWaste;
        matAccum = newMat;
        labAccum = newLab;
      },
      FEDDAN_M2,
      QIRAT_M2,
      SAHM_M2
    };

    const out = calcModule.calculate(inputs || {}, profile || {}, helpers) || {};
    const finalRows = Array.isArray(out.rows) ? out.rows : rows;
    const finalBase = Number.isFinite(out.baseSubtotal) ? out.baseSubtotal : baseSubtotal;
    const finalWasteExtra = Number.isFinite(out.wasteExtra) ? out.wasteExtra : wasteExtra;
    const midTotal = round(finalBase + finalWasteExtra, 0);

    const scenarioMults = out.scenarioMults || { eco: 0.85, mid: 1.0, lux: 1.32 };
    const scenarioDescs = out.scenarioDescs || {
      eco: 'خامات عملية ومواصفات قياسية موفرة.',
      mid: 'توازن مثالي بين الجودة والتكلفة.',
      lux: 'مواصفات عالية وخامات فاخرة.'
    };

    const hasSplit = Number.isFinite(out.materialsTotal) && Number.isFinite(out.laborTotal);
    const matBase = hasSplit ? out.materialsTotal : (matAccum > 0 ? matAccum : null);
    const labBase = hasSplit ? out.laborTotal : (labAccum > 0 ? labAccum : null);

    const scenarios = [
      { id: 'eco', name: 'اقتصادي', multiplier: scenarioMults.eco, total: round(midTotal * scenarioMults.eco, 0), desc: scenarioDescs.eco },
      { id: 'mid', name: 'متوسط (موصى به)', multiplier: scenarioMults.mid, total: midTotal, desc: scenarioDescs.mid },
      { id: 'lux', name: 'فاخر', multiplier: scenarioMults.lux, total: round(midTotal * scenarioMults.lux, 0), desc: scenarioDescs.lux }
    ].map(sc => {
      if (matBase !== null && labBase !== null) {
        const mVal = round(matBase * sc.multiplier, 0);
        const lVal = round(labBase * sc.multiplier, 0);
        return Object.assign(sc, { materialsTotal: mVal, laborTotal: lVal });
      }
      return sc;
    });

    return {
      calcId: calcModule.id,
      kpis: out.kpis || [],
      rows: finalRows,
      baseSubtotal: round(finalBase, 0),
      wastePct: wPct,
      wasteExtra: round(finalWasteExtra, 0),
      midTotal,
      scenarios,
      quantityNote: out.quantityNote || '0',
      currency: cur,
      profileLabel: (profile && profile.label) || '',
      materialsTotal: matBase !== null ? round(matBase, 0) : null,
      laborTotal: labBase !== null ? round(labBase, 0) : null,
      breakdownMeta: out.breakdownMeta || null,
      isEmpty: Boolean(out.isEmpty)
    };
  }

  return { runModule, num, round, ceil, fmt, splitFeddan, FEDDAN_M2, QIRAT_M2, SAHM_M2 };
});
