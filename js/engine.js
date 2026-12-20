/* محرك الحسابات الهندسية لـ 16 حاسبة + 3 سيناريوهات + احتياطي الهالك */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CCP_ENGINE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const FEDDAN_M2 = 4200.833;
  const QIRAT_M2 = FEDDAN_M2 / 24;   // 175.0347
  const SAHM_M2 = QIRAT_M2 / 24;     // 7.2931

  function num(val, fallback = 0) {
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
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
    let rem = Math.max(0, areaM2);
    const f = Math.floor(rem / FEDDAN_M2);
    rem -= f * FEDDAN_M2;
    const q = Math.floor(rem / QIRAT_M2);
    rem -= q * QIRAT_M2;
    const s = round(rem / SAHM_M2, 2);
    return { f, q, s };
  }

  function calculate(calcId, inputs, profile, wastePct, customPrices) {
    const t = profile.terms || {};
    const p = Object.assign({}, profile.defaults || {}, customPrices || {});
    const wPct = Math.min(30, Math.max(0, num(wastePct, 0)));
    const wf = 1 + wPct / 100;
    const cur = profile.currency || '';

    const money = (v) => `${fmt(round(v, 0))} ${cur}`;

    let kpis = [];
    let rows = []; // { item, qty, unit, unitPrice, total }
    let baseSubtotal = 0; // before waste (or materials net)
    let wasteExtra = 0;
    let midTotal = 0;
    let quantityNote = '';
    let scenarioMults = { eco: 0.85, mid: 1.0, lux: 1.32 };
    let scenarioDescs = {
      eco: 'خامات عملية ومواصفات قياسية موفرة.',
      mid: 'توازن مثالي بين الجودة والتكلفة.',
      lux: 'مواصفات عالية وخامات فاخرة.'
    };

    const addRow = (item, qty, unit, unitPrice, applyWaste = true) => {
      const q = applyWaste ? qty * wf : qty;
      const tot = q * unitPrice;
      const net = qty * unitPrice;
      baseSubtotal += net;
      wasteExtra += (tot - net);
      rows.push({
        item,
        qty: round(q, q < 10 ? 2 : 1),
        unit,
        unitPrice: round(unitPrice, 2),
        total: round(tot, 0)
      });
    };

    switch (calcId) {
      case 'land-area-converter': {
        let area = 0, perimeter = 0;
        if (inputs.mode === 'dims') {
          const L = num(inputs.length, 25), W = num(inputs.width, 14);
          area = L * W;
          perimeter = 2 * (L + W);
        } else if (inputs.mode === 'direct') {
          area = num(inputs.directArea, 350);
          perimeter = 4 * Math.sqrt(area);
        } else {
          area = num(inputs.feddanIn, 0) * FEDDAN_M2 + num(inputs.qiratIn, 0) * QIRAT_M2 + num(inputs.sahmIn, 0) * SAHM_M2;
          perimeter = 4 * Math.sqrt(area);
        }
        const buildRatio = Math.min(100, Math.max(10, num(inputs.buildRatio, 60)));
        const buildArea = area * (buildRatio / 100);
        const fqs = splitFeddan(area);
        const qiratTotal = area / QIRAT_M2;
        const sahmTotal = area / SAHM_M2;
        const feddanTotal = area / FEDDAN_M2;
        addRow('تقدير قيمة الأرض (بالمتر المربع)', area, 'م²', num(p.landSqm, 1000), false);
        kpis = [
          { label: 'المساحة بالمتر المربع', value: `${fmt(area, 2)} م²`, sub: `المحيط التقريبي: ${fmt(perimeter, 1)} م` },
          { label: 'بالفدان والقيراط والسهم', value: `${fqs.f} فدان • ${fqs.q} قيراط • ${fqs.s} سهم`, sub: `إجمالي ${fmt(qiratTotal, 3)} قيراط` },
          { label: 'إجمالي الأسهم والفدان', value: `${fmt(sahmTotal, 2)} سهم`, sub: `${fmt(feddanTotal, 4)} فدان` },
          { label: `صافي مسطح البناء (${buildRatio}%)`, value: `${fmt(buildArea, 2)} م²`, sub: `ردود ومناور: ${fmt(area - buildArea, 1)} م²` }
        ];
        quantityNote = `${fmt(area, 1)} م² (${fmt(qiratTotal, 2)} قيراط)`;
        scenarioMults = { eco: 0.82, mid: 1.0, lux: 1.35 };
        scenarioDescs = {
          eco: 'موقع جانبي / شارع فرعي.',
          mid: 'موقع متوسط وخدمات متكاملة.',
          lux: 'ناصية / شارع رئيسي وموقع مميز.'
        };
        break;
      }

      case 'apartment-area': {
        const load = Math.min(45, Math.max(5, num(inputs.loadRatio, 20))) / 100;
        let gross = 0, net = 0;
        if (inputs.calcMode === 'grossToNet') {
          gross = num(inputs.areaInput, 150);
          net = gross * (1 - load);
        } else if (inputs.calcMode === 'netToGross') {
          net = num(inputs.areaInput, 120);
          gross = net / (1 - load);
        } else {
          net = num(inputs.receptionArea, 0) + num(inputs.bedroomsArea, 0) + num(inputs.kitchenBathArea, 0) + num(inputs.corridorBalconyArea, 0);
          gross = net / (1 - load);
        }
        const loadingArea = Math.max(0, gross - net);
        addRow('تقدير تشطيب المساحة الصافية الفعلية', net, 'م²', num(p.aptFinishPerSqm, 3000), true);
        kpis = [
          { label: 'المساحة الإجمالية (بالعقد)', value: `${fmt(gross, 1)} م²`, sub: 'شاملة المنافع والمناور' },
          { label: 'المساحة الصافية الفعلية', value: `${fmt(net, 1)} م²`, sub: 'المساحة المستخدمة داخلياً' },
          { label: 'مساحة التحميل والمنافع', value: `${fmt(loadingArea, 1)} م²`, sub: `بنسبة ${fmt(load * 100, 0)}%` },
          { label: 'سعر المتر التشطيب (متوسط)', value: money(p.aptFinishPerSqm), sub: 'يشمل الخامات والمصنعية' }
        ];
        quantityNote = `صافي ${fmt(net, 1)} م² / إجمالي ${fmt(gross, 1)} م²`;
        scenarioMults = { eco: 0.78, mid: 1.0, lux: 1.42 };
        scenarioDescs = {
          eco: 'تشطيب عملي اقتصادي (سيراميك وبلاستيك قياسي).',
          mid: 'تشطيب سوبر لوكس متوازن (بورسلان وجبس).',
          lux: 'تشطيب ألترا لوكس / فندقي (رخام وتأسيس ذكي).'
        };
        break;
      }

      case 'room-hall-area': {
        const L = num(inputs.length, 5), W = num(inputs.width, 4), H = num(inputs.height, 3);
        const floor = L * W;
        const perim = 2 * (L + W);
        const wallsGross = perim * H;
        const openings = num(inputs.doorCount, 0) * num(inputs.doorArea, 2.1) + num(inputs.winCount, 0) * num(inputs.winArea, 2.25);
        const wallsNet = Math.max(0, wallsGross - openings);
        const paintTotalArea = wallsNet + floor; // walls + ceiling
        const skirting = Math.max(0, perim - num(inputs.doorCount, 0) * 0.9);
        addRow(`أرضية الغرفة (سيراميك / خامة أساسية)`, floor, 'م²', num(p.ceramicPerM2, 200), true);
        addRow(`دهان الحوائط والسقف (${t.paint})`, paintTotalArea, 'م²', num(p.paintLaborPerM2, 60), true);
        addRow(`${t.skirting} / نعلة الأرضية`, skirting, 'م.ط', num(p.ceramicPerM2, 200) * 0.3, true);
        kpis = [
          { label: 'مساحة الأرضية / السقف', value: `${fmt(floor, 2)} م²`, sub: `أبعاد: ${fmt(L, 1)} × ${fmt(W, 1)} م` },
          { label: 'محيط الغرفة الكلي', value: `${fmt(perim, 2)} م.ط`, sub: `${t.skirting} صافي: ${fmt(skirting, 1)} م.ط` },
          { label: 'صافي مساحة الحوائط', value: `${fmt(wallsNet, 2)} م²`, sub: `بعد خصم ${fmt(openings, 2)} م² فتحات` },
          { label: 'الحوائط + السقف للدهان', value: `${fmt(paintTotalArea, 2)} م²`, sub: `إجمالي الحوائط: ${fmt(wallsGross, 1)} م²` }
        ];
        quantityNote = `أرضية ${fmt(floor, 1)} م² | حوائط صافية ${fmt(wallsNet, 1)} م²`;
        break;
      }

      case 'excavation-backfill': {
        const L = num(inputs.length, 20), W = num(inputs.width, 12), D = num(inputs.depth, 2.2);
        const off = num(inputs.offset, 1);
        const excVol = (L + 2 * off) * (W + 2 * off) * D;
        const swell = Math.max(1.0, num(inputs.swellFactor, 1.25));
        const looseVol = excVol * swell;
        const cap = Math.max(2, num(inputs.truckCap, 14));
        const loads = ceil(looseVol / cap);
        const replVol = (L + 2 * off) * (W + 2 * off) * num(inputs.replacementThick, 0.5);
        const backfillVol = excVol * (Math.min(100, num(inputs.backfillPct, 35)) / 100);
        addRow('أعمال الحفر الهندسي', excVol, 'م³', num(p.excavationPerM3, 100), false);
        addRow(`نقل مخلفات الحفر (${t.dumpTruck})`, loads, 'نقلة', num(p.haulingPerLoad, 500), false);
        if (replVol > 0) addRow('توريد ودمك طبقة الإحلال', replVol, 'م³', num(p.replacementPerM3, 250), true);
        if (backfillVol > 0) addRow('ردم نظيف على طبقات مع الدمك', backfillVol, 'م³', num(p.backfillPerM3, 150), true);
        kpis = [
          { label: 'حجم الحفر الهندسي', value: `${fmt(excVol, 1)} م³`, sub: `شامل رفرفة ${fmt(off, 2)} م` },
          { label: 'حجم التربة بعد الانتفاش', value: `${fmt(looseVol, 1)} م³`, sub: `معامل انتفاش ${fmt(swell, 2)}` },
          { label: `عدد نقلات ${t.dumpTruck}`, value: `${fmt(loads, 0)} نقلة`, sub: `سعة النقلة ${fmt(cap, 0)} م³` },
          { label: 'الإحلال والردم', value: `${fmt(replVol + backfillVol, 1)} م³`, sub: `إحلال ${fmt(replVol, 1)} • ردم ${fmt(backfillVol, 1)}` }
        ];
        quantityNote = `حفر ${fmt(excVol, 1)} م³ (${loads} نقلة)`;
        scenarioMults = { eco: 0.88, mid: 1.0, lux: 1.28 };
        scenarioDescs = {
          eco: 'تربة رملية سهلة الحفر ومكب قريب.',
          mid: 'تربة متوسطة مع إحلال ودمك قياسي.',
          lux: 'تربة صخرية/متماسكة أو سند جوانب ونقل بعيد.'
        };
        break;
      }

      case 'concrete-steel-cement': {
        let vol = 0;
        const el = inputs.element || 'slab';
        if (el === 'direct') vol = num(inputs.directVolume, 35);
        else if (el === 'slab' || el === 'raft') vol = num(inputs.areaOrCount, 160) * num(inputs.thicknessOrHeight, 0.22);
        else vol = num(inputs.areaOrCount, 12) * num(inputs.dimExtra, 0.2) * num(inputs.thicknessOrHeight, 3);

        const bagsPerM3 = num(inputs.cementBagsPerM3, 7);
        const steelKgPerM3 = num(inputs.steelRatio, 95);
        const steelTons = (vol * steelKgPerM3) / 1000;
        const cementBags = vol * bagsPerM3;
        const sandM3 = vol * 0.4;
        const aggM3 = vol * 0.8;

        addRow('حديد التسليح (بالطن)', steelTons, 'طن', num(p.steelPerTon, 40000), true);
        addRow(`${t.cementBag} (50 كجم)`, cementBags, 'كيس', num(p.cementPerBag, 160), true);
        addRow(t.sand, sandM3, 'م³', num(p.sandPerM3, 220), true);
        addRow(t.aggregate, aggM3, 'م³', num(p.aggregatePerM3, 360), true);
        addRow('مصنعية نجارة وحدادة وصب', vol, 'م³', num(p.structuralLaborPerM3, 780), false);

        kpis = [
          { label: 'حجم الخرسانة (مع الهالك)', value: `${fmt(vol * wf, 2)} م³`, sub: `الصافي: ${fmt(vol, 2)} م³` },
          { label: 'حديد التسليح المطلوب', value: `${fmt(steelTons * wf, 2)} طن`, sub: `${fmt(steelTons * wf * 1000, 0)} كجم (${steelKgPerM3} كجم/م³)` },
          { label: `${t.cementBag} (50 كجم)`, value: `${fmt(ceil(cementBags * wf), 0)} كيس`, sub: `${fmt((cementBags * wf) / 20, 2)} طن أسمنت` },
          { label: `${t.sand} و${t.aggregate}`, value: `${fmt(sandM3 * wf, 1)} / ${fmt(aggM3 * wf, 1)} م³`, sub: 'رمل (0.4 م³) • زلط/بحص (0.8 م³)' }
        ];
        quantityNote = `${fmt(vol * wf, 1)} م³ خرسانة • ${fmt(steelTons * wf, 2)} طن حديد`;
        scenarioMults = { eco: 0.90, mid: 1.0, lux: 1.18 };
        scenarioDescs = {
          eco: 'خلط موقعي وحديد تجاري/قياسي مع مصنعية اقتصادية.',
          mid: 'خرسانة جاهزة بمواصفات قياسية وحديد معتمد.',
          lux: 'خرسانة جاهزة بمقاومة عالية + إضافات عازلة.'
        };
        break;
      }

      case 'blocks-bricks': {
        const area = num(inputs.wallArea, 120);
        const type = inputs.brickType || 'cement20';
        const thickMult = inputs.wallThick === 'full' ? 2 : 1;
        let unitsPerM2 = 12.5;
        let unitLabel = 'بلوك';
        let unitPrice = num(p.cementBlockPerUnit, 15);
        let cementPerM2 = 0.22;
        let sandPerM2 = 0.032;

        if (type === 'redSmall') {
          unitsPerM2 = 58 * thickMult;
          unitLabel = 'طوبة';
          unitPrice = num(p.redBrickPer1000, 2100) / 1000;
          cementPerM2 = 0.28 * thickMult;
          sandPerM2 = 0.04 * thickMult;
        } else if (type === 'redDouble') {
          unitsPerM2 = 30 * thickMult;
          unitLabel = 'طوبة دوبل';
          unitPrice = num(p.doubleBrickPer1000, 3200) / 1000;
          cementPerM2 = 0.24 * thickMult;
          sandPerM2 = 0.035 * thickMult;
        } else if (type === 'light') {
          unitsPerM2 = 12.5 * (thickMult === 2 ? 1.5 : 1);
          unitLabel = 'بلوك عازل';
          unitPrice = num(p.lightBlockPerUnit, 27);
          cementPerM2 = 0.16;
          sandPerM2 = 0.02;
        } else {
          unitsPerM2 = 12.5 * (thickMult === 2 ? 1.85 : 1);
          unitLabel = 'بلوك أسمنتي';
          unitPrice = num(p.cementBlockPerUnit, 15);
          cementPerM2 = 0.22 * (thickMult === 2 ? 1.5 : 1);
          sandPerM2 = 0.032 * (thickMult === 2 ? 1.5 : 1);
        }

        const totalUnits = area * unitsPerM2;
        const cementBags = area * cementPerM2;
        const sandM3 = area * sandPerM2;
        addRow(`عدد ${unitLabel}`, totalUnits, unitLabel, unitPrice, true);
        addRow(`${t.cementBag} للمونة`, cementBags, 'كيس', num(p.cementPerBag, 165), true);
        addRow(`${t.sand} للمونة`, sandM3, 'م³', num(p.sandPerM3, 220), true);
        addRow('مصنعية البناء والمباني', area, 'م²', num(p.masonryLaborPerM2, 80) * (thickMult === 2 ? 1.35 : 1), false);

        kpis = [
          { label: `الكمية المطلوبة (${unitLabel})`, value: `${fmt(ceil(totalUnits * wf), 0)}`, sub: `الصافي: ${fmt(ceil(totalUnits), 0)} + هالك ${wPct}%` },
          { label: `${t.cementBag} للمونة`, value: `${fmt(ceil(cementBags * wf), 0)} كيس`, sub: 'مونة بناء قياسية' },
          { label: `${t.sand} المطلوب`, value: `${fmt(sandM3 * wf, 2)} م³`, sub: 'خالٍ من الأملاح والشوائب' },
          { label: 'صافي مساحة الحوائط', value: `${fmt(area, 1)} م²`, sub: `تكلفة المتر: ${money((baseSubtotal + wasteExtra) / Math.max(1, area))}` }
        ];
        quantityNote = `${fmt(area, 1)} م² (${fmt(ceil(totalUnits * wf), 0)} ${unitLabel})`;
        break;
      }

      case 'structural-turnkey-estimate': {
        const floorArea = num(inputs.floorArea, 200);
        const floors = Math.max(1, num(inputs.floors, 3));
        const hasBase = inputs.hasBasement === 'yes';
        const hasFence = inputs.hasFenceTank === 'yes';
        const totalBuiltArea = floorArea * floors + (hasBase ? floorArea * 1.15 : 0);
        const extraArea = hasFence ? floorArea * 0.22 : 0;

        addRow('إجمالي مسطح البناء العظم', floorArea * floors, 'م²', num(p.structuralTurnkeyPerM2, 5300), true);
        if (hasBase) addRow('إنشاء البدروم/القبو وعزله', floorArea, 'م²', num(p.structuralTurnkeyPerM2, 5300) * 1.35, true);
        if (hasFence) addRow('سور خارجي وخزان أرضي', extraArea, 'م² معادل', num(p.structuralTurnkeyPerM2, 5300) * 0.65, false);

        const estConc = totalBuiltArea * 0.42;
        const estSteel = (totalBuiltArea * 46) / 1000;
        const estCementBags = estConc * 7;

        kpis = [
          { label: 'إجمالي المسطحات البنائية', value: `${fmt(totalBuiltArea, 0)} م²`, sub: `${floors} أدوار${hasBase ? ' + بدروم' : ''}` },
          { label: 'تقدير الخرسانة الإجمالية', value: `${fmt(estConc, 0)} م³`, sub: 'معدل استرشادي 0.42 م³/م²' },
          { label: 'تقدير حديد التسليح', value: `${fmt(estSteel, 1)} طن`, sub: 'معدل استرشادي 46 كجم/م²' },
          { label: `تقدير ${t.cementBag}`, value: `${fmt(ceil(estCementBags), 0)} كيس`, sub: `${fmt(estCementBags / 20, 1)} طن أسمنت` }
        ];
        quantityNote = `${fmt(totalBuiltArea, 0)} م² عظم (${floors} أدوار)`;
        scenarioMults = { eco: 0.86, mid: 1.0, lux: 1.28 };
        scenarioDescs = {
          eco: 'تصميم بسيط وخامات قياسية.',
          mid: 'تنفيذ هندسي قياسي ومواد معتمدة.',
          lux: 'بحور واسعة، عزل شامل ومواصفات فاخرة.'
        };
        break;
      }

      case 'plastering-mahara': {
        const area = inputs.inputMode === 'direct' ? num(inputs.directArea, 348) : num(inputs.flatArea, 120) * 2.9;
        const thick = num(inputs.thicknessCm, 2.5);
        const thickFactor = thick / 2.5;
        const cementBags = area * 0.25 * thickFactor;
        const sandM3 = area * 0.032 * thickFactor;
        const meshRolls = inputs.includeExtras === 'yes' ? ceil(area / 45) : 0;

        addRow(`${t.cementBag} (طرطشة + ${t.plaster})`, cementBags, 'كيس', num(p.cementPerBag, 165), true);
        addRow(`${t.sand} (للمونة)`, sandM3, 'م³', num(p.sandPerM3, 220), true);
        if (meshRolls > 0) addRow('رولات شبك فايبر وزوايا فسفورية', meshRolls, 'رول', num(p.meshRoll, 210), false);
        addRow(`مصنعية ${t.plasterWorker}`, area, 'م²', num(p.plasterLaborPerM2, 60), false);

        kpis = [
          { label: `مساحة ${t.plaster}`, value: `${fmt(area, 1)} م²`, sub: `متوسط السمك: ${fmt(thick, 2)} سم` },
          { label: `${t.cementBag} المطلوب`, value: `${fmt(ceil(cementBags * wf), 0)} كيس`, sub: 'شامل الطرطشة والمونة' },
          { label: `${t.sand} المطلوب`, value: `${fmt(sandM3 * wf, 2)} م³`, sub: `هالك واحتياطي ${wPct}%` },
          { label: 'الشبك والزوايا', value: `${meshRolls} رول`, sub: meshRolls > 0 ? 'مناطق التقاء الطوب والخرسانة' : 'غير مشمول' }
        ];
        quantityNote = `${fmt(area, 1)} م² ${t.plaster}`;
        break;
      }

      case 'ceramics-porcelain': {
        const floorA = num(inputs.floorArea, 100);
        const wallA = num(inputs.wallArea, 45);
        const totalA = floorA + wallA;
        const boxCov = { '60x60': 1.44, '80x80': 1.92, '60x120': 1.44, '30x60': 1.44 }[inputs.tileSize] || 1.44;
        const boxes = ceil((totalA * wf) / boxCov);
        const skirtM = num(inputs.skirtingM, 65);
        const skirtArea = skirtM * 0.1;

        addRow('خامة السيراميك / البورسلان (أرضيات وحوائط)', totalA + skirtArea, 'م²', num(p.ceramicPerM2, 240), true);
        if (inputs.installMethod === 'glue') {
          const glueBags = totalA / 4.2;
          addRow(t.glue, glueBags, 'كيس', num(p.tileGlueBag, 205), true);
        } else {
          addRow(`${t.cementBag} للمونة`, totalA * 0.24, 'كيس', num(p.cementPerBag, 165), true);
          addRow(`${t.sand} للفرش والمونة`, totalA * 0.055, 'م³', num(p.sandPerM3, 220), true);
        }
        addRow(`${t.grout} (حشو الفواصل)`, totalA * 0.28, 'كجم', num(p.groutPerKg, 34), true);
        addRow('مصنعية التركيب والوزرة', totalA + skirtM * 0.25, 'م²', num(p.ceramicLaborPerM2, 105), false);

        kpis = [
          { label: 'المساحة مع الهالك', value: `${fmt((totalA + skirtArea) * wf, 1)} م²`, sub: `صافي: ${fmt(totalA, 1)} م² • ${t.skirting}: ${fmt(skirtM, 0)} م.ط` },
          { label: 'عدد الكراتين التقريبي', value: `${fmt(boxes, 0)} كرتونة`, sub: `تغطية الكرتونة ${boxCov} م²` },
          { label: inputs.installMethod === 'glue' ? t.glue : 'الأسمنت والرمل', value: inputs.installMethod === 'glue' ? `${fmt(ceil((totalA / 4.2) * wf), 0)} كيس` : `${fmt(ceil(totalA * 0.24 * wf), 0)} كيس / ${fmt(totalA * 0.055 * wf, 1)} م³`, sub: inputs.installMethod === 'glue' ? 'للبورسلان والتركيب فوق بلاط' : 'مونة تقليدية' },
          { label: t.grout, value: `${fmt(ceil(totalA * 0.28 * wf), 0)} كجم`, sub: 'يفضّل استخدام صلايب تسوية' }
        ];
        quantityNote = `${fmt(totalA * wf, 1)} م² (${boxes} كرتونة)`;
        scenarioMults = { eco: 0.90, mid: 1.38, lux: 2.15 };
        scenarioDescs = {
          eco: 'سيراميك فرز عملي بتكلفة موفرة.',
          mid: 'بورسلان متوسط بجودة ومقاس أكبر.',
          lux: 'بورسلان فاخر / رخام طبيعي ومواد لصق ممتازة.'
        };
        break;
      }

      case 'painting-putty': {
        const area = inputs.inputMode === 'direct' ? num(inputs.directArea, 336) : num(inputs.flatArea, 120) * 2.8;
        const isNew = inputs.wallState === 'new';
        const puttyCoats = num(inputs.puttyCoats, 3);
        const paintCoats = num(inputs.paintCoats, 2);

        const sealerBuckets = isNew ? area / 90 : area / 130;
        const puttyBags = (area * puttyCoats) / 38;
        const paintBuckets = (area * paintCoats) / 88;
        const consumables = (sealerBuckets + paintBuckets) * num(p.sealerBucket, 600) * 0.12;

        addRow('سيلر / أساس مائي', sealerBuckets, 'بستلة/جالون', num(p.sealerBucket, 610), true);
        addRow(`معجون تأسيس (${puttyCoats} سكاكين)`, puttyBags, 'كيس/عبوة', num(p.puttyBag, 215), true);
        addRow(`${t.paintBucket} نهائي (${paintCoats} أوجه)`, paintBuckets, 'بستلة/جالون', num(p.paintBucketPrice, 1450), true);
        addRow('أدوات ومستهلكات (صنفرة/رولات/شريط)', 1, 'طقم تقديري', consumables, false);
        addRow(`مصنعية ${t.paint}`, area, 'م²', num(p.paintLaborPerM2, 65), false);

        kpis = [
          { label: 'صافي مساحة الدهان', value: `${fmt(area, 1)} م²`, sub: isNew ? 'تأسيس جديد على محارة' : 'إعادة دهان وتجديد' },
          { label: 'السيلر / الأساس المائي', value: `${fmt(Math.max(1, ceil(sealerBuckets * wf)), 0)} عبوة`, sub: 'يغلق مسام الحائط' },
          { label: 'المعجون المطلوب', value: `${fmt(Math.max(1, ceil(puttyBags * wf)), 0)} كيس/عبوة`, sub: `${puttyCoats} سكاكين معجون` },
          { label: 'الدهان النهائي', value: `${fmt(Math.max(1, ceil(paintBuckets * wf)), 0)} عبوة`, sub: `${paintCoats} أوجه نهائية` }
        ];
        quantityNote = `${fmt(area, 1)} م² دهان (${Math.max(1, ceil(paintBuckets * wf))} عبوة)`;
        break;
      }

      case 'gypsum-board': {
        const flatM2 = num(inputs.flatCeilingM2, 75);
        const coveM = num(inputs.coveMeters, 42);
        const typeFactor = inputs.boardType === 'green' ? 1.18 : (inputs.boardType === 'red' ? 1.28 : 1.0);
        const eqArea = flatM2 + coveM * 0.55;
        const sheets = eqArea / 2.88;
        const metalCost = eqArea * num(p.gypsumBoardSheet, 255) * 0.42;

        addRow('ألواح جبس بورد (1.2×2.4 م = 2.88 م²)', sheets, 'لوح', num(p.gypsumBoardSheet, 255) * typeFactor, true);
        addRow('أسقف مستوية (شاسيه معدني وتركيب)', flatM2, 'م²', num(p.gypsumTotalPerM2, 310) * typeFactor, false);
        if (coveM > 0) addRow('بيت نور وديكور ساقط (توريد وتركيب)', coveM, 'م.ط', num(p.gypsumLinearPerM, 210) * typeFactor, false);
        baseSubtotal = 0; wasteExtra = 0; // avoid double counting sheets vs turnkey
        rows = [
          { item: `ألواح جبس بورد (${inputs.boardType === 'green' ? 'أخضر مقاوم رطوبة' : inputs.boardType === 'red' ? 'أحمر مقاوم حريق' : 'أبيض عادي'})`, qty: ceil(sheets * wf), unit: 'لوح', unitPrice: round(num(p.gypsumBoardSheet, 255) * typeFactor, 2), total: round(ceil(sheets * wf) * num(p.gypsumBoardSheet, 255) * typeFactor, 0) },
          { item: 'مستلزمات الشاسيه المعدني (أوميجا/سي/تيش/زوايا/شريط)', qty: round(eqArea, 1), unit: 'م² مكافئ', unitPrice: round(metalCost / Math.max(1, eqArea), 2), total: round(metalCost, 0) },
          { item: 'أسقف مستوية (توريد وتركيب إجمالي مرجعي)', qty: round(flatM2, 1), unit: 'م²', unitPrice: round(num(p.gypsumTotalPerM2, 310) * typeFactor, 2), total: round(flatM2 * num(p.gypsumTotalPerM2, 310) * typeFactor, 0) }
        ];
        if (coveM > 0) {
          rows.push({ item: 'بيت نور وديكورات (متر طولي)', qty: round(coveM, 1), unit: 'م.ط', unitPrice: round(num(p.gypsumLinearPerM, 210) * typeFactor, 2), total: round(coveM * num(p.gypsumLinearPerM, 210) * typeFactor, 0) });
        }
        const turnNet = (flatM2 * num(p.gypsumTotalPerM2, 310) + coveM * num(p.gypsumLinearPerM, 210)) * typeFactor;
        baseSubtotal = turnNet;
        wasteExtra = turnNet * (wPct / 100) * 0.45; // waste applies mostly to materials portion

        kpis = [
          { label: 'عدد ألواح الجبس بورد', value: `${fmt(ceil(sheets * wf), 0)} لوح`, sub: `شامل هالك ${wPct}% (اللوح 2.88 م²)` },
          { label: 'المساحة المكافئة الكلية', value: `${fmt(eqArea, 1)} م²`, sub: `مستوي ${flatM2} م² + بيت نور ${coveM} م.ط` },
          { label: 'زوايا L وقطاعات الشاسيه', value: `${fmt(ceil(eqArea * 0.9), 0)} عود`, sub: 'تقدير أوميجا وسي شانيل وتيش' },
          { label: 'نوع الألواح المختار', value: inputs.boardType === 'green' ? 'أخضر (رطوبة)' : inputs.boardType === 'red' ? 'أحمر (حريق)' : 'أبيض قياسي', sub: 'معجون فواصل وشريط فايبر' }
        ];
        quantityNote = `${fmt(flatM2, 0)} م² + ${fmt(coveM, 0)} م.ط (${ceil(sheets * wf)} لوح)`;
        break;
      }

      case 'lighting-spots': {
        const L = num(inputs.length, 5), W = num(inputs.width, 4);
        const area = L * W;
        const luxMap = { living: 200, bedroom: 150, kitchen: 350, office: 400, bathroom: 250, corridor: 120 };
        const reqLux = luxMap[inputs.roomType] || 200;
        const spotW = num(inputs.spotWatt, 9);
        const lumenPerSpot = spotW * 90;
        const totalLumens = (area * reqLux) / 0.7; // utilization factor
        const spots = Math.max(2, ceil(totalLumens / lumenPerSpot));
        const cols = Math.max(1, Math.round(Math.sqrt(spots * (L / Math.max(0.5, W)))));
        const rowsN = Math.max(1, ceil(spots / cols));
        const finalSpots = spots;
        const ledM = num(inputs.ledMeters, 16);
        const drivers = ledM > 0 ? ceil((ledM * 10 * 1.25) / 120) : 0;

        addRow(`أطقم سبوت لايت (${spotW} واط)`, finalSpots, 'طقم', num(p.spotFixture, 135), true);
        if (ledM > 0) addRow('شريط ليد مخفي', ledM, 'م.ط', num(p.ledStripPerM, 55), true);
        if (drivers > 0) addRow('ترانس / درايفر LED', drivers, 'قطعة', num(p.driverPrice, 165), false);
        addRow('مصنعية التركيب والتوصيل', finalSpots + (ledM > 0 ? 2 : 0), 'نقطة', num(p.lightingLaborPerPoint, 70), false);

        kpis = [
          { label: 'عدد السبوتات الموصى به', value: `${finalSpots} سبوت`, sub: `توزيع مقترح: ${rowsN} × ${cols} صف/عمود` },
          { label: 'شدة الإضاءة المطلوبة', value: `${reqLux} لوكس`, sub: `إجمالي اللومن: ${fmt(totalLumens, 0)} lm` },
          { label: 'إجمالي قدرة الإضاءة', value: `${fmt(finalSpots * spotW + ledM * 10, 0)} واط`, sub: `مساحة الغرفة ${fmt(area, 1)} م²` },
          { label: 'الليد المخفي والمحوّلات', value: `${fmt(ledM, 0)} م.ط`, sub: `${drivers} ترانس مقترح (أمان 25%)` }
        ];
        quantityNote = `${finalSpots} سبوت + ${fmt(ledM, 0)} م ليد`;
        break;
      }

      case 'electrical-foundation-consumption': {
        const flatA = num(inputs.flatArea, 130);
        const rooms = num(inputs.rooms, 4);
        const acCount = num(inputs.acCount, 3);
        const points = num(inputs.pointsCount, 55);

        const wire15 = Math.max(2, ceil(flatA / 36));
        const wire25 = Math.max(2, ceil(flatA / 34));
        const wire4 = Math.max(1, ceil(acCount * 0.8 + 1));
        const conduits = flatA * 1.9;

        addRow('خراطيم ومواسير كهرباء مرنة', conduits, 'م.ط', num(p.conduitPerM, 18), true);
        addRow('لفات سلك نحاس 1.5 مم (إنارة)', wire15, 'لفة (100 م)', num(p.wireRoll15, 1050), true);
        addRow('لفات سلك نحاس 2.5 مم (برايز)', wire25, 'لفة (100 م)', num(p.wireRoll25, 1600), true);
        addRow('لفات سلك نحاس 4 مم (تكييف وسخان)', wire4, 'لفة (100 م)', num(p.wireRoll4, 2500), true);
        addRow('لوحة قواطع ومفاتيح فرعية كاملة', 1, 'لوحة', num(p.panelBoard, 4000), false);
        addRow('علب ولقم ووشوش ومفاتيح', points, 'نقطة', num(p.socketOutletSet, 145), true);
        addRow('مصنعية تأسيس وتشطيب الكهرباء', rooms + 1, 'حيز/غرفة', num(p.elecLaborPerRoom, 1900), false);

        // Monthly consumption estimate
        const acHours = num(inputs.acHours, 6);
        const heaters = num(inputs.heaterCount, 1);
        const otherDay = num(inputs.otherKwhDay, 8);
        const kwhMonth = (acCount * 1.5 * acHours + heaters * 1.8 * 1.5 + otherDay) * 30;
        const rate = num(inputs.kwhRateOverride, 0) > 0 ? num(inputs.kwhRateOverride, 0) : num(profile.kwhRate, 0.15);
        const billEst = kwhMonth * rate;
        const mainBreaker = acCount >= 5 ? '100 أمبير (3 فاز)' : acCount >= 3 ? '63 أمبير' : '40 أمبير';

        kpis = [
          { label: 'الاستهلاك الشهري المقدر', value: `${fmt(kwhMonth, 0)} kWh`, sub: `الفاتورة الشهرية ≈ ${money(billEst)}` },
          { label: 'القاطع الرئيسي المقترح', value: mainBreaker, sub: `حسب ${acCount} تكييف و${heaters} سخان` },
          { label: 'إجمالي لفات الأسلاك', value: `${ceil((wire15 + wire25 + wire4) * wf)} لفة`, sub: '1.5 مم • 2.5 مم • 4 مم' },
          { label: 'نقاط الكهرباء واللوحة', value: `${points} نقطة`, sub: `خراطيم ≈ ${fmt(conduits * wf, 0)} م.ط` }
        ];
        quantityNote = `تأسيس ${points} نقطة | استهلاك ${fmt(kwhMonth, 0)} kWh/شهر`;
        break;
      }

      case 'plumbing-drainage': {
        const baths = Math.max(1, num(inputs.baths, 2));
        const kitchens = num(inputs.kitchens, 1);
        const floors = Math.max(1, num(inputs.floors, 1));
        const eqUnits = baths + kitchens * 0.65;
        const isSeptic = inputs.drainageType === 'septic';
        const septicVol = isSeptic ? num(inputs.septicVolume, 24) : 0;
        const tankK = num(inputs.tankLiters, 4000) / 1000;

        addRow('مواسير تغذية PPR ومحابس وملحقات', eqUnits, 'وحدة', num(p.pprPipePerBath, 4500), true);
        addRow('مواسير صرف UPVC وبيب ومشتركات', eqUnits, 'وحدة', num(p.upvcPipePerBath, 3600), true);
        addRow('العزل المائي لأرضيات الحمامات والمطابخ', eqUnits, 'وحدة', num(p.waterproofPerBath, 1950), true);
        if (tankK > 0) addRow('خزانات مياه (أرضي/علوي)', tankK, '×1000 لتر', num(p.tankPer1000L, 3200), false);
        if (inputs.includePump === 'yes') addRow('مضخة رفع مياه / موتور + أوتوماتيك', Math.max(1, ceil(floors / 5)), 'مضخة', num(p.pumpPrice, 4900), false);
        if (isSeptic && septicVol > 0) addRow('إنشاء وعزل بيارة / خزان تحليل', septicVol, 'م³', num(p.septicPerM3, 1300), false);
        addRow('مصنعية تأسيس واختبار السباكة', eqUnits, 'وحدة', num(p.plumbLaborPerBath, 3400), false);

        kpis = [
          { label: 'الوحدات الرطبة المحسوبة', value: `${baths} حمام + ${kitchens} مطبخ`, sub: `المبنى: ${floors} أدوار` },
          { label: 'نظام الصرف الصحي', value: isSeptic ? 'بيارة / خزان تحليل' : 'صرف عمومي حكومي', sub: isSeptic ? `سعة مقترحة: ${septicVol} م³` : 'ربط بالشبكة العمومية' },
          { label: 'سعة خزانات المياه', value: `${fmt(tankK * 1000, 0)} لتر`, sub: inputs.includePump === 'yes' ? 'شامل مضخة الرفع' : 'بدون مضخة' },
          { label: 'العزل والاختبار', value: `${fmt(eqUnits, 1)} وحدة معزولة`, sub: 'يوصى باختبار الغمر 48 ساعة' }
        ];
        quantityNote = `${baths} حمام و${kitchens} مطبخ (${isSeptic ? 'بيارة' : 'صرف عمومي'})`;
        break;
      }

      case 'exterior-facades': {
        const W = num(inputs.facadeWidth, 14), H = num(inputs.facadeHeight, 12);
        const sides = num(inputs.sides, 1);
        const openPct = Math.min(70, Math.max(0, num(inputs.openingsPct, 22))) / 100;
        const grossA = W * H * sides;
        const netA = grossA * (1 - openPct);
        const fType = inputs.finishType || 'stone';

        let matName = 'حجر طبيعي للواجهات';
        let matPrice = num(p.facadeStonePerM2, 460);
        if (fType === 'cladding') { matName = 'كلادينج ألمنيوم مع الشاسيه'; matPrice = num(p.facadeCladdingPerM2, 1350); }
        else if (fType === 'paint') { matName = 'دهان خارجي / بروفايل وجرافيتو'; matPrice = num(p.facadePaintPerM2, 200); }
        else if (fType === 'mix') { matName = 'واجهة مختلطة (55% حجر + 45% دهان)'; matPrice = num(p.facadeStonePerM2, 460) * 0.55 + num(p.facadePaintPerM2, 200) * 0.45; }

        addRow(matName, netA, 'م²', matPrice, true);
        addRow('سقالات وحماية وسلامة موقع', grossA, 'م²', num(p.scaffoldingPerM2, 58), false);
        addRow('مصنعية التركيب والتثبيت', netA, 'م²', num(p.facadeLaborPerM2, 145) * (fType === 'paint' ? 0.55 : fType === 'cladding' ? 1.25 : 1), false);

        kpis = [
          { label: 'صافي مساحة الواجهة', value: `${fmt(netA, 1)} م²`, sub: `الإجمالي قبل الخصم: ${fmt(grossA, 1)} م²` },
          { label: 'عدد الواجهات المكشوفة', value: `${sides} واجهة`, sub: `خصم فتحات ${fmt(openPct * 100, 0)}%` },
          { label: 'المساحة مع الهالك', value: `${fmt(netA * wf, 1)} م²`, sub: `هالك ${wPct}%` },
          { label: 'نوع التشطيب', value: fType === 'stone' ? 'حجر طبيعي' : fType === 'cladding' ? 'كلادينج' : fType === 'paint' ? 'دهان خارجي' : 'مختلط حجر + دهان', sub: 'شامل السقالات والمصنعية' }
        ];
        quantityNote = `${fmt(netA * wf, 1)} م² واجهة (${sides} جوانب)`;
        break;
      }

      case 'elevators-cost-maintenance': {
        const stops = Math.max(2, num(inputs.stops, 5));
        const bType = inputs.buildingType || 'residential';
        const cap = num(inputs.capacity, 6);
        const mType = inputs.machineType || 'mrl';
        const autoDoor = inputs.doorType === 'auto';

        const count = (bType === 'commercial' && stops >= 6) ? 2 : (bType === 'office' && stops >= 8) ? 2 : 1;
        const capMult = { 4: 0.9, 6: 1.0, 8: 1.18, 10: 1.38 }[cap] || 1.0;
        const machMult = { gearbox: 0.9, mrl: 1.0, hydraulic: 1.12, panorama: 1.48 }[mType] || 1.0;
        const doorMult = autoDoor ? 1.0 : 0.88;

        const oneUnitCost = (num(p.elevatorBase, 410000) + Math.max(0, stops - 2) * num(p.elevatorPerStop, 48000)) * capMult * machMult * doorMult;
        const maintMonth = num(p.elevatorMaintMonthly, 1350) * count * (mType === 'panorama' ? 1.3 : 1.0);
        const elecMonth = num(p.elevatorElecMonthly, 380) * count * (stops / 5) * (mType === 'mrl' ? 0.72 : mType === 'hydraulic' ? 1.25 : 1.0);

        addRow(`توريد وتركيب مصعد (${mType.toUpperCase()} — ${stops} وقفات)`, count, 'مصعد', oneUnitCost, false);
        addRow('سنة أولى تشغيل وصيانة تقديرية (12 شهر)', 12, 'شهر', maintMonth + elecMonth, false);

        const shaftDims = cap <= 4 ? '140×140 سم' : cap === 6 ? '160×170 سم' : cap === 8 ? '185×200 سم' : '210×225 سم';

        kpis = [
          { label: 'عدد المصاعد الموصى به', value: `${count} مصعد`, sub: `حمولة ${cap} أشخاص / ${stops} وقفات` },
          { label: 'مقاس البئر الاسترشادي', value: shaftDims, sub: 'يُعتمد من مخطط المورّد قبل الصب' },
          { label: 'الصيانة الدورية التقديرية', value: `${money(maintMonth)}/شهر`, sub: `سنوياً ≈ ${money(maintMonth * 12)}` },
          { label: 'تشغيل وكهرباء تقديرية', value: `${money(elecMonth)}/شهر`, sub: mType === 'mrl' ? 'جيرلس موفّر للطاقة' : 'معدل استهلاك قياسي' }
        ];
        quantityNote = `${count} مصعد (${stops} وقفات — ${cap} أشخاص)`;
        scenarioMults = { eco: 0.84, mid: 1.0, lux: 1.42 };
        scenarioDescs = {
          eco: 'كابينة عملية ومكونات صينية/محلية معتمدة.',
          mid: 'ماكينة ومكونات أوروبية/تركية عالية الاعتمادية.',
          lux: 'كابينة بانورامية/ستانلس فاخر ونظام إنقاذ متكامل.'
        };
        break;
      }

      default:
        break;
    }

    midTotal = round(baseSubtotal + wasteExtra, 0);
    const scenarios = [
      { id: 'eco', name: 'اقتصادي', multiplier: scenarioMults.eco, total: round(midTotal * scenarioMults.eco, 0), desc: scenarioDescs.eco },
      { id: 'mid', name: 'متوسط (موصى به)', multiplier: scenarioMults.mid, total: midTotal, desc: scenarioDescs.mid },
      { id: 'lux', name: 'فاخر', multiplier: scenarioMults.lux, total: round(midTotal * scenarioMults.lux, 0), desc: scenarioDescs.lux }
    ];

    return {
      kpis,
      rows,
      baseSubtotal: round(baseSubtotal, 0),
      wastePct: wPct,
      wasteExtra: round(wasteExtra, 0),
      midTotal,
      scenarios,
      quantityNote,
      currency: cur,
      profileLabel: profile.label
    };
  }

  return { calculate, fmt, round, splitFeddan, FEDDAN_M2, QIRAT_M2, SAHM_M2 };
});
