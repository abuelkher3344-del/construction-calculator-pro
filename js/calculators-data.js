/* فهرس الحاسبات المستقلة الـ 16 والأقسام الـ 4 وإعدادات الموقع (v2.0.0)
 * ملاحظة معمارية: كل حاسبة تملك ملفها المنفصل تماماً داخل js/calculators/<slug>.js
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CCP_DATA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const CATEGORIES = [
    {
      id: 'areas',
      name: 'المساحات والتحويلات والأبعاد',
      icon: '📐',
      description: 'مساحة الأرض وتحويل المتر والفدان والقيراط والسهم والأشكال المركبة، ومساحة الشقة والغرفة والصالة ونسبة التحميل وخصم الفتحات.'
    },
    {
      id: 'structural',
      name: 'الحفر والخرسانة والهيكل العظم',
      icon: '🏗️',
      description: 'الحفر والردم والخرسانة العادية والمسلحة، حديد التسليح والأسمنت والرمل والسن/البطحا، البلوك والطوب والمونة، والتكلفة الشاملة بفصل المواد والمصنعية.'
    },
    {
      id: 'finishing',
      name: 'التشطيبات الداخلية والخارجية',
      icon: '🎨',
      description: 'المحارة/اللياسة، السيراميك والبورسلان، الرخام والجرانيت والدرج والمطابخ، الدهانات والجبس بورد، والواجهات الخارجية والسقالات.'
    },
    {
      id: 'systems',
      name: 'الكهرباء والسباكة والتكييف والعزل والمصاعد',
      icon: '⚡',
      description: 'تأسيس الكهرباء والاستهلاك الشهري، السباكة والصرف والخزانات، المصاعد، الإضاءات والسبوتات والقدرة التكييفية (BTU)، والعزل المائي والحراري.'
    }
  ];

  const CALCULATORS_INDEX = [
    {
      id: 'land-area-converter', order: 1, category: 'areas', icon: '🗺️', badge: 'مساحات وتحويلات',
      shortTitle: 'مساحة الأرض وتحويل الوحدات',
      summary: 'طول×عرض، أشكال مركبة (حرف L)، شبه منحرف، وتحويل المتر والفدان والقيراط والسهم وصافي البناء.',
      keywords: 'ارض أرض مساحة الارض تحويل وحدات متر مربع فدان قيراط سهم شكل مركب شبه منحرف صافي البناء land'
    },
    {
      id: 'apartment-room-hall', order: 2, category: 'areas', icon: '📏', badge: 'شقة وغرفة وصالة',
      shortTitle: 'مساحة الشقة والغرفة والصالة',
      summary: 'تحويل صافي/إجمالي الشقة ونسبة التحميل، وحساب محيط الحوائط وخصم الأبواب والشبابيك.',
      keywords: 'شقة شقه غرفة غرفه صالة صاله ريسبشن مساحة صافي اجمالي نسبة تحميل محيط حوائط خصم فتحات ابواب شبابيك وزرة'
    },
    {
      id: 'excavation-concrete', order: 3, category: 'structural', icon: '🚜', badge: 'حفر وخرسانة',
      shortTitle: 'الحفر والردم والخرسانة العادية والمسلحة',
      summary: 'حساب الحفر والردم والإحلال وعدد القلابات مع الخرسانة العادية (النظافة) والخرسانة المسلحة.',
      keywords: 'حفر ردم احلال قلاب تربة انتفاش خرسانة عادية خرسانه مسلحه نظافة قواعد لبشة سقف'
    },
    {
      id: 'steel-cement-aggregates', order: 4, category: 'structural', icon: '🔩', badge: 'حديد وأسمنت وسن',
      shortTitle: 'حديد التسليح والأسمنت والرمل والسن',
      summary: 'وزن الحديد بالطن وعدد الأسياخ (12م)، سلك الرباط، شكاير الأسمنت، الرمل، والسن/البطحا/الزلط.',
      keywords: 'حديد تسليح اسمنت أسمنت رمل سن بطحا بحص زلط سلك رباط سيخ اسياخ خرسانة عظم'
    },
    {
      id: 'blocks-bricks', order: 5, category: 'structural', icon: '🧱', badge: 'طوب وبلوك ومونة',
      shortTitle: 'البلوك والطوب والمونة',
      summary: 'عدد الطوب الأحمر أو الدوبل أو البلوك الأسمنتي/العازل والمونة مع خصم الأبواب والشبابيك والهالك.',
      keywords: 'طوب بلوك مونة مباني قواطع طوب احمر طفلي دوبل بلوك اسمنتي عازل خصم ابواب شبابيك هالك'
    },
    {
      id: 'plastering-mahara', order: 6, category: 'finishing', icon: '🪣', badge: 'محارة / لياسة',
      shortTitle: 'المحارة / اللياسة الداخلية والخارجية',
      summary: 'فصل المحارة/اللياسة الداخلية عن الخارجية مع الطرطشة والأسمنت والرمل والشبك والمصنعية.',
      keywords: 'محارة لياسة محاره لياسه داخلية خارجية طرطشة بؤج اوتار اسمنت رمل شبك زوايا'
    },
    {
      id: 'ceramics-porcelain', order: 7, category: 'finishing', icon: '💠', badge: 'سيراميك وبورسلان',
      shortTitle: 'السيراميك والبورسلان',
      summary: 'حساب الأرضيات والحوائط، عدد الكراتين الدقيق، الوزرة/النعلة، الغراء أو المونة والترويبة والهالك.',
      keywords: 'سيراميك بورسلان بورسلين كراتين كرتونة وزرة نعلة غراء لصق سقية ترويبة ارضيات حوائط هالك'
    },
    {
      id: 'marble-granite-stairs', order: 8, category: 'finishing', icon: '🪨', badge: 'رخام وجرانيت',
      shortTitle: 'الرخام والجرانيت والدرج والمطابخ',
      summary: 'حساب الرخام المحلي والمستورد والجرانيت، درج السلم والبسطات، ورخام المطابخ والجلي.',
      keywords: 'رخام جرانيت درج سلم سلالم مطبخ مطابخ قرصة بسطات جلي تلميع'
    },
    {
      id: 'painting-gypsum', order: 9, category: 'finishing', icon: '🎨', badge: 'دهانات وجبس بورد',
      shortTitle: 'الدهانات والمعجون والجبس بورد',
      summary: 'السيلر والمعجون وبستلات الدهان النهائي مع ألواح الجبس بورد والشاسيه المعدني وبيت النور.',
      keywords: 'دهان دهانات معجون سيلر نقاشة بوية بستلة جالون جبس جبس بورد اسقف معلقة بيت نور الواح'
    },
    {
      id: 'electrical-foundation-consumption', order: 10, category: 'systems', icon: '⚡', badge: 'كهرباء واستهلاك',
      shortTitle: 'تأسيس الكهرباء والاستهلاك الشهري',
      summary: 'نقاط الكهرباء، لفات الأسلاك والكابلات، لوحة القواطع، وحساب الاستهلاك والفاتورة الشهرية (kWh).',
      keywords: 'كهرباء تأسيس نقاط كابلات اسلاك لوحة قواطع خراطيم استهلاك شهري فاتورة كيلوواط kwh'
    },
    {
      id: 'plumbing-drainage', order: 11, category: 'systems', icon: '🚿', badge: 'سباكة وصرف',
      shortTitle: 'السباكة والصرف والخزانات',
      summary: 'تغذية PPR، صرف UPVC، عزل الحمامات، خزانات المياه، المضخة، والصرف العمومي أو البيارة.',
      keywords: 'سباكة سباكه صرف تغذية مواسير حمام مطبخ خزان خزانات مياه بيارة مضخة موتور'
    },
    {
      id: 'exterior-facades', order: 12, category: 'finishing', icon: '🏢', badge: 'واجهات وسقالات',
      shortTitle: 'الواجهات الخارجية والسقالات',
      summary: 'حجر هاشمي/فرعوني، كلادينج، دهانات خارجية/بروفايل، تثبيت ميكانيكي، وحساب السقالات.',
      keywords: 'واجهة واجهات خارجية حجر هاشمي فرعوني كلادينج دهان خارجي بروفايل جرافيتو سقالات'
    },
    {
      id: 'elevators-cost-maintenance', order: 13, category: 'systems', icon: '🛗', badge: 'مصاعد وتشغيل',
      shortTitle: 'المصاعد والتكلفة والصيانة',
      summary: 'عدد المصاعد المطلوب، مقاس البئر الاسترشادي، التوريد والتركيب، وعقد الصيانة والتشغيل الشهري.',
      keywords: 'مصعد مصاعد اسانسير أسانسير اسانسيرات جيرلس جيربوكس هيدروليك بانوراما بئر صيانة تشغيل'
    },
    {
      id: 'lighting-hvac-btu', order: 14, category: 'systems', icon: '💡', badge: 'إضاءة وتكييف BTU',
      shortTitle: 'الإضاءات والسبوتات والتكييف (BTU)',
      summary: 'عدد السبوتات وشبكة التوزيع والليد المخفي واللوكس، مع القدرة التكييفية المطلوبة (BTU / طن / حصان).',
      keywords: 'اضاءة إضاءة اضاءات سبوت سبوتات لوكس لومن ليد مخفي تكييف قدرة تكييفية BTU طن تبريد حصان'
    },
    {
      id: 'waterproofing-thermal-insulation', order: 15, category: 'systems', icon: '🛡️', badge: 'عزل وخزانات',
      shortTitle: 'العزل المائي والحراري والخزانات',
      summary: 'لفائف البيتومين، العزل الأسمنتي/البولي يوريثان، فوم حراري XPS، عزل الحمامات، وإيبوكسي الخزانات.',
      keywords: 'عزل عازل مائي حراري خزان خزانات بيتومين ممبرين فوم XPS بولي يوريثان ايبوكسي سطح رطوبة'
    },
    {
      id: 'comprehensive-building-cost', order: 16, category: 'structural', icon: '🏛️', badge: 'مواد + مصنعية',
      shortTitle: 'تكلفة بناء شاملة (مواد ومصنعية)',
      summary: 'تقدير شامل لفيلا أو عمارة أو برج (عظم / نصف تشطيب / مفتاح) بفصل واضح بين المواد والمصنعية.',
      keywords: 'تكلفة بناء شاملة فيلا عمارة برج عظم تشطيب تسليم مفتاح مواد مصنعية مقايسة'
    }
  ];

  const SITE_CONFIG = {
    name: 'حاسبات البناء والتشطيب (حاسبة المقاول)',
    shortName: 'حاسبة المقاول',
    version: '2.0.0',
    baseUrl: 'https://abuelkher3344-del.github.io/construction-calculator-pro/',
    repoUrl: 'https://github.com/abuelkher3344-del/construction-calculator-pro',
    author: 'محمود أبو الخير — مطوّر التطبيقات والأنظمة الرقمية',
    email: 'abuelkher3344@gmail.com',
    adsensePub: 'pub-3333548941743323',
    sisterSites: [
      {
        kicker: 'البوابة التقنية الرسمية',
        title: 'موقع أبو الخير للتقنية',
        desc: 'البوابة الرسمية للمطوّر محمود أبو الخير لاستكشاف التطبيقات العربية الجاهزة للأعمال والفواتير والمسح الضوئي والقرآن والتعليم.',
        url: 'https://abuelkher3344-del.github.io/',
        cta: 'زيارة موقع أبو الخير للتقنية',
        style: ''
      },
      {
        kicker: 'خدمات نقل الأثاث',
        title: 'موقع نقل العفش (فاست سيف)',
        desc: 'خدمات نقل العفش والأثاث باحترافية وأمان، فك وتركيب وتغليف ونقل داخل المدن وبين المناطق بأعلى معايير الدقة.',
        url: 'https://abuelkher3344-del.github.io/fast-safe-moving-sa/',
        cta: 'زيارة موقع نقل العفش',
        style: 'alt'
      },
      {
        kicker: 'العقود والمقاولات الرسمية',
        title: 'صانع العقود والنماذج الرسمية',
        desc: 'أنشئ واطبع 31 عقداً ونموذجاً رسمياً جاهزاً بينها عقد المقاولة والتشطيب وعرض السعر وإيصالات القبض بصياغة عامة ومصر والسعودية.',
        url: 'https://abuelkher3344-del.github.io/contracts-builder-pro/',
        cta: 'فتح صانع العقود والنماذج',
        style: 'warm'
      }
    ],
    apps: [
      { name: 'فاتورة برو', desc: 'نظام فواتير إلكترونية ضريبية متوافق مع QR (ZATCA)، عروض أسعار، كاشير POS، وطباعة حرارية وA4 أوفلاين.', url: 'https://abuelkher3344-del.github.io/fatora-pro/', info: 'https://abuelkher3344-del.github.io/apps/fatora-pro.html' },
      { name: 'ماسح الملفات برو (ScanPro)', desc: 'مسح العقود والهويات والفواتير والمخططات إلى PDF بوضوح عالٍ، قص ذكي، توقيع إلكتروني، وOCR عربي وإنجليزي.', url: 'https://abuelkher3344-del.github.io/scan-pro/', info: 'https://abuelkher3344-del.github.io/apps/scan-pro.html' },
      { name: 'مسار برو لصيانة السيارات', desc: 'متابعة صيانة المركبة، تنبيهات تغيير الزيت والفحص الدوري، وسجل رقمي كامل للمصاريف والقطع.', url: 'https://abuelkher3344-del.github.io/masar-pro/', info: 'https://abuelkher3344-del.github.io/apps/masar-pro.html' },
      { name: 'مِشكاة القرآن برو', desc: 'المصحف التفاعلي بأكثر من 20 قارئاً، التحفيظ بالتسميع الصوتي، التفسير الميسّر، ومواقيت الصلاة والقبلة.', url: 'https://abuelkher3344-del.github.io/mishkat-pro/', info: 'https://abuelkher3344-del.github.io/apps/mishkat-pro.html' },
      { name: 'نور التلاوة', desc: 'القرآن الكريم بالرسم العثماني مع التجويد الملون بصوت 18 شيخاً والأذان والأذكار بدون إعلانات.', url: 'https://abuelkher3344-del.github.io/-noor-tilawah/', info: 'https://abuelkher3344-del.github.io/apps/noor-al-tilawah.html' },
      { name: 'رفيق الطالب الذكي', desc: 'تلخيص الدروس، خرائط ذهنية، بطاقات استذكار، اختبارات تجريبية، ومؤقت تركيز بومودورو للطلاب.', url: 'https://abuelkher3344-del.github.io/smart-study-companion/', info: 'https://abuelkher3344-del.github.io/apps/smart-study-companion.html' }
    ]
  };

  return { CATEGORIES, CALCULATORS: CALCULATORS_INDEX, CALCULATORS_INDEX, SITE_CONFIG };
});
