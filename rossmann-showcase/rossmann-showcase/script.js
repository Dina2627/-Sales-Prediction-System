/* =========================================================================
   StoreCast — interactions, i18n and hand-built charts
   ========================================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const storedLang = localStorage.getItem("storecast-lang");
  const state = {
    lang: storedLang === "ar" ? "ar" : "en",
    metric: "r2",
    view: "daily",
    modelsSeen: false,
    heroInView: true
  };

  /* ---------------------------------------------------------------------
     i18n — English is captured from the markup, Arabic is authored here
     --------------------------------------------------------------------- */
  const en = {};
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    en[key] = el.hasAttribute("data-i18n-html") ? el.innerHTML.trim() : el.textContent.trim();
  });
  Object.assign(en, {
    "meta.title": "StoreCast — Rossmann Sales Forecasting",
    "meta.desc": "An end-to-end retail demand forecasting system for 1,115 Rossmann stores — engineered features, nine regression approaches and MLflow-tracked experiments reaching 92.97% R².",
    "models.noteLow": "Lower is better. Bars are scaled to the highest value.",
    "models.bestTag": "best",
    "forecast.dailyNote": "Sundays collapse because most stores are closed · Monday peaks open promo weeks.",
    "forecast.dailyNoteShort": "Sundays dip · Mondays peak.",
    "forecast.zeroNote": "5,984 closed-day rows sit at zero in the first bin",
    "forecast.zeroNoteShort": "5,984 closed days sit at zero.",
    "forecast.tooltipAvg": "avg",
    "forecast.tooltipRows": "rows"
  });

  const ar = {
    "meta.title": "StoreCast — التنبؤ بمبيعات متاجر Rossmann",
    "meta.desc": "نظام متكامل للتنبؤ بالطلب في التجزئة لـ 1,115 متجرًا — ميزات مهندسة، وتسع منهجيات انحدار، وتجارب موثّقة على MLflow بدقة R² تصل إلى 92.97%.",

    "nav.brief": "الفكرة",
    "nav.data": "البيانات",
    "nav.eda": "الاستكشاف",
    "nav.features": "الميزات",
    "nav.models": "الموديلات",
    "nav.results": "النتائج",
    "nav.forecast": "التوقعات",
    "nav.tracker": "MLflow",
    "nav.github": "GitHub",

    "hero.eyebrow": "مشروع تخرج تعلّم الآلة — DEPI · مسابقة Rossmann لمبيعات المتاجر",
    "hero.h1a": "ستة أسابيع من المبيعات.",
    "hero.h1b": "متوقَّعة فرعًا بفرع.",
    "hero.lead": "نظام متكامل للتنبؤ بالطلب في 1,115 صيدلية — ميزات مهندسة، وتسع منهجيات انحدار، وتجارب موثّقة على MLflow تصل إلى دقة 92.97% على بيانات اختبار زمنية صارمة.",
    "hero.ctaPrimary": "استكشف النتائج",
    "hero.ctaSecondary": "شاهد الكود",
    "hero.stat1": "سجل مبيعات",
    "hero.stat2": "متجرًا",
    "hero.stat3": "يومًا من التاريخ",
    "hero.stat4": "أفضل R² على الاختبار",
    "hero.panelTitle": "إشارة المبيعات المباشرة",
    "hero.legendLine": "المبيعات الأسبوعية",
    "hero.legendPeak": "ذروة العروض",
    "hero.chipA": "R² على الاختبار",
    "hero.chipB": "انخفاض MAE عن الأساس",
    "hero.chipC": "ذروة 9.4 ألف يورو",
    "hero.scroll": "مرّر للاستكشاف",

    "brief.eyebrow": "الفكرة",
    "brief.title": "قرارات المخزون تستحق أكثر من الحدس.",
    "brief.lead": "مديرو فروع Rossmann يتوقعون المبيعات اليومية حتى ستة أسابيع مقدمًا. أي خطأ يعني مبيعات ضائعة أو رأس مال راكد على الأرفف. المهمة: تحويل مليون صف من تاريخ التجزئة إلى خط تنبؤ قابل للتكرار والقياس.",
    "brief.c1title": "المشكلة",
    "brief.c1desc": "التنبؤ بالمبيعات اليومية لكل متجر على أفق ستة أسابيع، باستخدام المبيعات والعروض والأعياد والمنافسة وخصائص المتجر — ثم إثبات أن الموديل يصمد مع تقدّم الزمن.",
    "brief.c2title": "المقياس",
    "brief.c2desc": "تستخدم المسابقة مقياس RMSPE وتتجاهل الأيام ذات المبيعات الصفرية. اختيار الموديل هنا يعتمد على MAE وRMSE وR² على فترة اختبار زمنية صارمة — وليس تقسيمًا عشوائيًا.",
    "brief.c3title": "الهدف",
    "brief.c3desc": "تسليم بيانات منظّفة، وخط هندسة ميزات قابل لإعادة التشغيل، ومقارنة عادلة بين الموديلات، وتشخيصًا للبواقي، وتتبّعًا على MLflow، ورسومًا توضيحية للتوقعات.",
    "brief.quote": "التوقعات الموثوقة للمبيعات تساعد مديري المتاجر على بناء جداول عمل فعّالة ترفع الإنتاجية والتحفيز.",
    "brief.cite": "— Rossmann وKaggle · نص المسابقة، 2015",
    "brief.deliverables": "المخرجات المنجزة",
    "brief.d1": "بيانات منظّفة",
    "brief.d2": "خط هندسة الميزات",
    "brief.d3": "موديلات الانحدار",
    "brief.d4": "مقارنة الموديلات",
    "brief.d5": "تقرير التقييم",
    "brief.d6": "رسوم التوقعات",
    "brief.d7": "تتبّع MLflow",
    "brief.d8": "دليل README",

    "data.eyebrow": "البيانات",
    "data.title": "مليون صف. 1,115 متجرًا. ثلاث سنوات من إيقاع التجزئة.",
    "data.lead": "مبيعات يومية لكل متجر، مدموجة مع ملفات المتاجر: النوع، وتشكيلة المنتجات، ومسافة المنافس، ومشاركة Promo2. تغطي البيانات يناير 2013 حتى يوليو 2015 — 942 يومًا على مدى 31 شهرًا.",
    "data.s1": "صفوف التدريب",
    "data.s2": "متجرًا فريدًا",
    "data.s3": "يومًا مغطى",
    "data.s4": "صفوف المتاجر المفتوحة للنمذجة",
    "data.s5": "ميزة مهندسة",
    "data.p1t": "الاستيعاب",
    "data.p1d": "دمج بيانات المبيعات وبيانات المتاجر، وتحليل التواريخ، وتوحيد عمود StateHoliday مختلط الأنواع.",
    "data.p2t": "التنظيف",
    "data.p2d": "قيم مفقودة هيكلية لـ Promo2، و3 مسافات منافسين مفقودة عُوّضت بـ 100 كم، والتحقق من منطق المبيعات الصفرية.",
    "data.p3t": "الاستكشاف",
    "data.p3d": "أنماط زمنية، وعروض، وأعياد، وأنواع متاجر، ومنافسة، وتحليل ارتباط.",
    "data.p4t": "الهندسة",
    "data.p4d": "مكوّنات التاريخ، وتفاعلات العروض والأعياد، وعمر المنافس، وتجميعات تاريخية، وميزات تأخير ونوافذ متحركة.",
    "data.p5t": "النمذجة",
    "data.p5d": "من الانحدار الخطي إلى الأشجار المعزّزة، مع تحقق على مايو 2015 واختبار على يونيو–يوليو 2015.",
    "data.p6t": "التتبّع",
    "data.p6d": "كل تجربة مسجلة في MLflow بالمعاملات والمقاييس وملف الموديل.",
    "data.guardTitle": "حماية من تسريب البيانات",
    "data.guardText": "يُستبعد <b>Customers</b> لأنه غير متاح وقت التنبؤ ويرتبط بالمبيعات بمعامل 0.82. كل التجميعات التاريخية وميزات التأخير تُحسب على صفوف التدريب فقط، وفترة التحقق تأتي دائمًا بعد نافذة التدريب.",

    "eda.eyebrow": "إشارات داخل الضوضاء",
    "eda.title": "التقويم هو أقوى ميزة.",
    "eda.lead": "العروض تعمل أسبوعًا وتتوقف أسبوعًا. الأحد تغلق الفروع. ديسمبر يقفز ويناير يبرد. الأعياد تنقلب من كارثة إلى فرصة حسب حساب الفروع المغلقة. هذه الأنماط شكّلت كل ميزة في الخط.",
    "eda.tabPromo": "العروض",
    "eda.tabWeekly": "الإيقاع الأسبوعي",
    "eda.tabSeason": "الموسمية",
    "eda.tabHoliday": "الأعياد",
    "eda.tabStores": "المتاجر والمنافسة",
    "eda.promoCap1": "متوسط المبيعات الأسبوعية مقابل نسبة أيام العروض خلال 52 أسبوعًا.",
    "eda.promoCap2": "متوسط المبيعات اليومية مع وبدون عرض نشط.",
    "eda.promoTitle": "العروض تعمل بنظام أسبوع ورا أسبوع — والمبيعات تتبعها.",
    "eda.promoDesc": "تُفعّل Rossmann العروض من الاثنين إلى الجمعة في أسابيع متبادلة. النتيجة موجة منتظمة في متوسط المبيعات: أسابيع العرض ترتفع إلى نحو 6,300 يورو، وأسابيع الهدوء تنخفض نحو 5,000 يورو.",
    "eda.promoB1": "أيام العرض ترفع متوسط المبيعات إلى الضعف تقريبًا.",
    "eda.promoB2": "الأسبوع 51 — ذروة ما قبل الكريسماس — يصل إلى نحو 9,400 يورو رغم قلة العروض في ديسمبر.",
    "eda.promoB3": "جدول العروض الأسبوعي إشارة متوقعة قابلة للنمذجة، وليست ضوضاء عشوائية.",
    "eda.promoCallout": "للعرض ارتباط إيجابي واضح بالمبيعات، يخفت فقط بسبب كثرة أيام الإغلاق ذات المبيعات الصفرية.",
    "eda.weekCap1": "متوسط المبيعات حسب يوم الأسبوع عبر كل المتاجر.",
    "eda.weekCap2": "أعداد المتاجر المفتوحة والمغلقة حسب يوم الأسبوع.",
    "eda.weekTitle": "الأحد يبدو ضعيفًا لأن أغلب الفروع مغلقة.",
    "eda.weekDesc": "متوسط المبيعات يبلغ ذروته يوم الاثنين وينخفض يوم الأحد — والرسم الثاني يفسر السبب: الغالبية العظمى من فروع Rossmann تغلق يوم الأحد. إشارة اليوم هي إشارة ساعات عمل بقدر ما هي إشارة طلب.",
    "eda.weekB1": "الاثنين أقوى يوم تداول في المتوسط.",
    "eda.weekB2": "الأحد أدنى متوسط، وتسيطر عليه أيام الإغلاق.",
    "eda.weekB3": "DayOfWeek من أقوى الميزات بمقياس المعلومات المتبادلة.",
    "eda.weekCallout": "DayOfWeek تحمل معلومة حقيقية عن المبيعات — أعلى من IsWeekend وMonth.",
    "eda.seasonCap1": "متوسط المبيعات حسب الشهر خلال كامل الفترة.",
    "eda.seasonCap2": "المتوسطات الشهرية من 2013 إلى 2015.",
    "eda.seasonTitle": "ديسمبر يقفز، ويناير يبرد، والصيف مستقر.",
    "eda.seasonDesc": "متوسط ديسمبر يبلغ نحو 6,826 يورو بدعم من هدايا الكريسماس، بينما يهبط يناير إلى نحو 5,465 يورو بعد موجة الشراء. الشكل الموسمي يتكرر بثبات في 2013 و2014، ما يجعل الشهر وأسبوع السنة ميزتين موثوقتين.",
    "eda.seasonB1": "الأسبوع 51 هو أقوى أسبوع في السنة (نحو 9,400 يورو).",
    "eda.seasonB2": "الأسبوعان 52 و1 ينهاران بسبب الإغلاق والركود بعد الأعياد.",
    "eda.seasonB3": "المتوسطات الشهرية تبقى في نطاق ضيق — الموسمية حقيقية لكن معتدلة.",
    "eda.seasonCallout": "متوسط ديسمبر أعلى بنحو 25% من يناير — فجوة موسمية قابلة للتكرار.",
    "eda.holidayCap1": "كل المتاجر: متوسطات الأعياد تنهار لأن نحو 97% مغلقة.",
    "eda.holidayCap2": "المتاجر المفتوحة فقط: الأعياد تتفوق على الأيام العادية.",
    "eda.holidayTitle": "العطلة كارثة… إلا إذا كان فرعك مفتوحًا.",
    "eda.holidayDesc": "عبر كل المتاجر، تهبط متوسطات الأعياد الرسمية إلى 169–291 يورو لأن نحو 97% من الفروع تغلق. وبفلترة المتاجر المفتوحة ينقلب المشهد: متوسط 6,954 يورو، يبلغ 9,888 في عيد الفصح و9,744 في الكريسماس.",
    "eda.holidayB1": "المتاجر المغلقة تسحب المتوسط العام إلى ما يقارب الصفر.",
    "eda.holidayB2": "المتاجر المفتوحة تحتكر الطلب تقريبًا: المحطات والمطارات والمناطق السياحية.",
    "eda.holidayB3": "أعلام الأعياد يجب أن تتفاعل مع علم الفتح لتكون مفيدة.",
    "eda.holidayCallout": "من المتاجر تغلق في الأعياد الرسمية — لهذا يصبح تعريف المقياس بالغ الأهمية.",
    "eda.storeCap1": "متوسط المبيعات اليومية حسب نوع المتجر، للأيام المفتوحة فقط.",
    "eda.storeCap2": "مسافة المنافس مقابل متوسط مبيعات المتجر.",
    "eda.storeTitle": "الموقع يتغلب على قرب المنافس.",
    "eda.storeDesc": "نوع المتجر B — 17 متجرًا فقط — يحقق أكثر من 10,000 يورو في اليوم المفتوح مع نحو ثلاثة أضعاف العملاء اليوميين. في المقابل، مسافة المنافس لا تُظهر علاقة خطية تُذكر بالمبيعات: أنشط المتاجر تقع في مناطق كثيفة حيث المنافسون قريبون.",
    "eda.storeB1": "متاجر النوع B: نحو 2,022 عميلًا يوميًا مقابل 606–815 لغيرها.",
    "eda.storeB2": "ارتباط مسافة المنافس بالمبيعات −0.04 فقط.",
    "eda.storeB3": "بعد افتتاح منافس، ارتفعت مبيعات 92 من 188 متجرًا وانخفضت 96 — بلا اتجاه ثابت.",
    "eda.storeCallout": "متجرًا شهد افتتاح منافس خلال فترة التسجيل — تجربة طبيعية بنتائج متباينة.",
    "eda.miLabel": "أهمية الميزات",
    "eda.miTitle": "ما الذي يستمع إليه الهدف فعلاً",
    "eda.miNote": "معلومات متبادلة · عينة 50 ألفًا",

    "features.eyebrow": "هندسة الميزات",
    "features.title": "ابنِ الماضي في الحاضر.",
    "features.lead": "الأعمدة الخام نادرًا ما تفسر الطلب. يحوّل الخط التواريخ والعروض وملفات المتاجر إلى 29 ميزة — بينها تاريخ المتجر ومبيعات مؤجلة ونوافذ متحركة تُحسب بقاعدة صارمة تمنع التسريب.",
    "features.f1t": "إشارات التقويم",
    "features.f1d": "السنة والشهر وأسبوع السنة ويوم الشهر وأعلام عطلة نهاية الأسبوع، مستخرجة من التاريخ. الموسمية تصبح شيئًا يمكن للشجرة التقسيم عليه.",
    "features.f2t": "منطق العروض والأعياد",
    "features.f2d": "أعلام ثنائية وتفاعلات تفصل يوم عرض عن عطلة رسمية عن إجازة مدرسية.",
    "features.f3t": "الخط الزمني للمنافس",
    "features.f3d": "عدد الأشهر منذ افتتاح أقرب منافس، مع اعتبار التواريخ المفقودة «لا منافس بعد».",
    "features.f4t": "بصمة المتجر",
    "features.f4d": "نوع المتجر والتشكيلة ومشاركة Promo2، بترميز one-hot كي تستخدمها النماذج الخطية بعدل.",
    "features.f5t": "التجميعات التاريخية",
    "features.f5d": "متوسط مبيعات كل متجر عمومًا، ومتوسطه مع وبدون العروض، ونسبة ارتفاع العروض، والانحراف المعياري لمبيعاته — كلها من صفوف التدريب فقط.",
    "features.f6t": "ميزات التأخير والنوافذ",
    "features.f6d": "مبيعات الأمس وقبل سبعة أيام، مع متوسطات متحركة لـ 7 و28 يومًا، مُزاحة يومًا واحدًا كي لا يرى الموديل المستقبل. هذه الإضافة وحدها رفعت R² من 89.84% إلى 92.97%.",
    "features.codeBadge": "بلا تسريب",
    "features.codeFoot": "تدريب ← إيقاف مبكر (مايو 2015) ← اختبار (يونيو–يوليو 2015)",

    "models.eyebrow": "ساحة الموديلات",
    "models.title": "من 26% إلى 92.97%.",
    "models.lead": "النماذج الخطية ومتعددة الحدود تتوقف عند 26% تقريبًا، فتُثبت أن العلاقة غير خطية بعمق. الغابات العشوائية تحسّن الصورة، والتعزيز يفتحها، وميزات التأخير تُكمل المهمة.",
    "models.championBadge": "الموديل الأفضل",
    "models.championScore": "R² على الاختبار",
    "models.vsBaseline": "R² مقابل الأساس",
    "models.championNote": "تدرّب دون قياس · تحقق على مايو 2015 · اختبار على آخر شهرين.",
    "models.arenaTitle": "لوحة الصدارة",
    "models.arenaSub": "فترة الاختبار: يونيو–يوليو 2015 · 58,611 صفًا",
    "models.noteHigh": "الأعلى أفضل. الأشرطة مقيسة على أفضل نتيجة.",
    "models.noteLow": "الأقل أفضل. الأشرطة مقيسة على أعلى قيمة.",
    "models.bestTag": "الأفضل",
    "models.n1t": "الخطي لم يُفرط في التعلّم — بل وصل إلى سقفه",
    "models.n1d": "Linear (26.27%) وRidge (26.28%) يتساويان تقريبًا، أي أن التنظيم لم يغيّر شيئًا. السقف هو افتراض الخطية، وليس سعة الموديل.",
    "models.n2t": "الأشجار المعزّزة تلتقط تفاعلات المتجر × التقويم",
    "models.n2d": "XGBoost وحده يصل إلى 89.92%. إضافة تجميعات المتجر ترفعه إلى 90.25%، ثم المتوسطات التاريخية للمتجر × اليوم × العرض إلى 90.36%.",
    "models.n3t": "ميزات التأخير تضيف ذاكرة لا تسريبًا",
    "models.n3d": "lag_1 وlag_7 ومتوسطات 7/28 يومًا ترفع R² إلى 92.97% وتخفض MAE بنسبة 14% عن أفضل نتيجة سابقة — أكبر قفزة في المشروع.",

    "results.eyebrow": "التقييم",
    "results.title": "أخطاء تراها، وليست رقمًا فقط.",
    "results.lead": "الرقم الواحد قد يخفي كل شيء. يُفحص الموديل الأفضل عبر مخطط الفعلي مقابل المتوقع، وتوزيع البواقي، وأنماط الخطأ حسب اليوم، وأصعب المتاجر في التنبؤ.",
    "results.gaugeLabel": "R² على الاختبار",
    "results.mae": "متوسط الخطأ المطلق",
    "results.rmse": "جذر متوسط مربعات الخطأ",
    "results.within": "داخل ±500 يورو",
    "results.scoreNote": "فترة اختبار زمنية على يونيو–يوليو 2015. بلا خلط عشوائي وبلا تسريب من المستقبل.",
    "results.figCap": "المبيعات الفعلية مقابل المتوقعة وتوزيع البواقي لموديل XGBoost v2 (R² 90.36%).",
    "results.figSub": "الموديل المتوّج مع ميزات التأخير يرفع R² إلى 92.97%.",
    "results.dowTitle": "متوسط الخطأ المطلق حسب يوم الأسبوع",
    "results.dowNote": "فترة الاختبار",
    "results.dowText": "الأحد أصعب يوم للتنبؤ — الفروع القليلة المفتوحة تواجه طلبًا مرتفعًا ومتقلبًا. الجمعة أسهل يوم.",
    "results.worstTitle": "أصعب المتاجر في التنبؤ",
    "results.worstNote": "متوسط الخطأ المطلق",
    "results.worstText": "القيم الشاذة تتركز في عدد قليل من المتاجر عالية الحجم والتقلب — الأهداف الطبيعية التالية لنماذج خاصة بكل متجر.",

    "forecast.eyebrow": "ملف التسليم",
    "forecast.title": "41,088 توقعًا. ستة أسابيع. كل متجر.",
    "forecast.lead": "أنتج الموديل المدمج النهائي توقعًا كاملًا لنافذة اختبار Kaggle (1 أغسطس – 17 سبتمبر 2015). استكشف المخرجات الحقيقية: المتوسط اليومي عبر 856 متجرًا، أو التوزيع الكامل للمبيعات المتوقعة.",
    "forecast.chartTitle": "المبيعات المتوقعة",
    "forecast.tabDaily": "المتوسط اليومي",
    "forecast.tabDist": "التوزيع",
    "forecast.s1": "توقعًا",
    "forecast.s2": "المتوسط",
    "forecast.s3": "الوسيط",
    "forecast.s4": "الأقصى",
    "forecast.s5": "أيام إغلاق (صفر)",
    "forecast.note": "المصدر: predictions_v4.csv — المزيج النهائي XGBoost + LightGBM + CatBoost المتدرّب على كامل التاريخ. التوقعات الصفرية تقابل أيامًا مغلقة في مجموعة الاختبار.",
    "forecast.dailyNote": "الأحد ينهار لأن أغلب المتاجر مغلقة · القمم الاثنين مع بداية أسابيع العروض.",
    "forecast.dailyNoteShort": "الأحد منخفض · الاثنين ذروة.",
    "forecast.zeroNote": "5,984 صفًا مغلقًا عند الصفر داخل أول فئة",
    "forecast.zeroNoteShort": "5,984 يومًا مغلقًا عند الصفر.",
    "forecast.tooltipAvg": "متوسط التوقع",
    "forecast.tooltipRows": "عدد الصفوف",

    "tracker.eyebrow": "تتبّع التجارب",
    "tracker.title": "كل تجربة محسوبة.",
    "tracker.lead": "يسجل MLflow كل تجربة بمعاملاتها ومقاييس الاختبار وملف الموديل — كي يمكن إعادة إنتاج أي نتيجة في هذه الصفحة أو التراجع عنها.",
    "tracker.trainR2": "R² تدريب",
    "tracker.artifact": "ملف الموديل",
    "tracker.timelineTitle": "كيف صعدت النتيجة",
    "tracker.timelineNote": "R² على فترة اختبار زمنية صارمة. كل خطوة قيست ولم تُفترض.",

    "stack.eyebrow": "التقنيات والتسليم",
    "stack.title": "مبني ليعاد تشغيله، لا ليُعرض فقط.",
    "stack.lead": "حزمة Python قياسية، ودفتر قابل للتكرار، وتجربة MLflow تحفظ كل نتيجة بصدق.",
    "stack.coreTitle": "الأساس",
    "stack.modelsTitle": "الموديلات",
    "stack.opsTitle": "التتبّع والرسوم",
    "stack.deliverTitle": "المخرجات",
    "stack.dl1": "بيانات منظّفة وملاحظات التحقق",
    "stack.dl2": "خط هندسة الميزات",
    "stack.dl3": "موديلات الانحدار والمزيج",
    "stack.dl4": "مقارنة الموديلات وتقرير التقييم",
    "stack.dl5": "رسوم التوقعات والبواقي",
    "stack.dl6": "تتبّع تجارب MLflow",
    "stack.dl7": "دليل README وخطوات إعادة التشغيل",
    "stack.roadmapBadge": "خارطة الطريق",
    "stack.roadmapTitle": "نقطة نهاية دفعية على Azure ML",
    "stack.roadmapText": "الامتداد الاختياري: تحزيم خط الموديل الأفضل كنموذج على Azure ML، وتسجيله، وفتح نقطة نهاية دفعية تُقيّم صفوف الأيام الجديدة وفق جدول.",
    "stack.roadmapStatus": "مخطط له",

    "cta.eyebrow": "القصة كاملة",
    "cta.title": "الدفتر والكود والتوقعات — في مكان واحد.",
    "cta.text": "تتبّع التحليل، أو أعد تشغيل الخط، أو استعرض ملفات التسليم النهائية.",
    "cta.github": "مستودع GitHub",
    "cta.kaggle": "مسابقة Kaggle",

    "footer.case": "حالة Rossmann",
    "footer.note": "التنبؤ بالطلب في التجزئة · مشروع تخرج DEPI. البيانات: Kaggle Rossmann Store Sales (2015).",
    "footer.built": "مبني بـ Python وscikit-learn وXGBoost وLightGBM وCatBoost وMLflow."
  };

  const i18n = { en: en, ar: ar };
  const t = (key) => {
    const v = i18n[state.lang] && i18n[state.lang][key];
    return v != null ? v : en[key] != null ? en[key] : key;
  };

  /* ---------------------------------------------------------------------
     Language
     --------------------------------------------------------------------- */
  function applyLang(lang) {
    state.lang = lang === "ar" ? "ar" : "en";
    localStorage.setItem("storecast-lang", state.lang);
    const html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === "ar" ? "rtl" : "ltr";

    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (val == null) return;
      if (el.hasAttribute("data-i18n-html")) el.innerHTML = val;
      else el.textContent = val;
    });
    $$("[data-lang]").forEach((b) => {
      const active = b.getAttribute("data-lang") === state.lang;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const title = t("meta.title");
    if (title) document.title = title;
    const desc = $('meta[name="description"]');
    if (desc && t("meta.desc")) desc.setAttribute("content", t("meta.desc"));

    buildMarquee();
    renderModels();
    drawForecast();
    updateMetricNote();
  }

  $$("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.getAttribute("data-lang")));
  });

  /* ---------------------------------------------------------------------
     Marquee
     --------------------------------------------------------------------- */
  const marqueeCopy = {
    en: [
      "Time-based validation", "No leakage", "Lag features", "Rolling statistics",
      "MLflow tracked", "Bi-weekly promo cycle", "1,115 stores", "92.97% holdout R²",
      "Residual diagnostics", "Six-week horizon"
    ],
    ar: [
      "تقسيم زمني صارم", "بلا تسريب", "ميزات التأخير", "إحصاءات متحركة",
      "تتبّع MLflow", "دورة عروض نصف شهرية", "1,115 متجرًا", "R² = 92.97% على الاختبار",
      "تشخيص البواقي", "أفق ستة أسابيع"
    ]
  };
  function buildMarquee() {
    const track = $("#marqueeTrack");
    if (!track) return;
    const items = marqueeCopy[state.lang] || marqueeCopy.en;
    const html = items.map((txt) => '<span class="marquee-item"><i></i>' + txt + "</span>").join("");
    track.innerHTML = html + html;
  }

  /* ---------------------------------------------------------------------
     Header, progress, nav, mobile menu, cursor
     --------------------------------------------------------------------- */
  const header = $("#siteHeader");
  const progress = $("#scrollProgress");
  const toTop = $("#toTop");
  const menuBtn = $("#menuBtn");
  const mobileMenu = $("#mobileMenu");

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle("scrolled", y > 24);
    toTop.classList.toggle("show", y > 700);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" }));

  function closeMenu() {
    menuBtn.classList.remove("open");
    mobileMenu.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("locked");
  }
  menuBtn.addEventListener("click", () => {
    const open = menuBtn.classList.toggle("open");
    mobileMenu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("locked", open);
  });
  $$("#mobileMenu a").forEach((a) => a.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => { if (window.innerWidth > 1020) closeMenu(); });

  // Active section highlighting
  const sectionIds = ["brief", "data", "eda", "features", "models", "results", "forecast", "tracker"];
  const navLinks = $$(".nav-links a");
  const railLinks = $$(".side-rail a");
  function setActive(id) {
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("data-nav") === id));
    railLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("data-rail") === id));
  }
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  // Cursor
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer && dot && ring) {
    let rx = 0, ry = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.opacity = "1"; ring.style.opacity = "1";
      dot.style.transform = "translate(" + (tx - 3) + "px," + (ty - 3) + "px)";
      const hover = e.target.closest("a, button, .glow-card, .tab-btn, .model-row");
      ring.classList.toggle("hovering", !!hover);
    });
    const loop = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = "translate(" + (rx - 17) + "px," + (ry - 17) + "px)";
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseleave", () => { dot.style.opacity = "0"; ring.style.opacity = "0"; });
  }

  // Spotlight cards
  $$(".glow-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });

  /* ---------------------------------------------------------------------
     Preloader
     --------------------------------------------------------------------- */
  function runPreloader(done) {
    const pre = $("#preloader");
    const bar = $("#preBar");
    const count = $("#preCount");
    if (!pre) { done(); return; }
    if (prefersReduced) {
      pre.classList.add("done");
      setTimeout(() => pre.remove(), 300);
      done();
      return;
    }
    const start = performance.now();
    const duration = 850;
    function step(now) {
      const p = clamp((now - start) / duration, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      if (bar) bar.style.width = e * 100 + "%";
      if (count) count.textContent = Math.round(e * 100) + "%";
      if (p < 1) requestAnimationFrame(step);
      else {
        pre.classList.add("done");
        setTimeout(() => pre.remove(), 1100);
        done();
      }
    }
    requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------------------
     Reveal + counters + gauge
     --------------------------------------------------------------------- */
  function formatNumber(value, decimals) {
    return value.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function animateCounter(el) {
    if (el.dataset.done === "1") return;
    el.dataset.done = "1";
    const target = parseFloat(el.getAttribute("data-count"));
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (!isFinite(target)) return;
    if (prefersReduced) { el.textContent = formatNumber(target, decimals); return; }
    const start = performance.now();
    const dur = 1700;
    function frame(now) {
      const p = clamp((now - start) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = formatNumber(target * e, decimals);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initObservers() {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const parent = el.parentElement;
        let delay = 0;
        if (parent) {
          const siblings = Array.from(parent.children).filter((c) => c.classList.contains("reveal"));
          delay = Math.min(siblings.indexOf(el), 5) * 70;
        }
        el.style.transitionDelay = delay + "ms";
        el.classList.add("in");
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    $$(".count").forEach((el) => counterObserver.observe(el));

    const gaugeFill = $("#gaugeFill");
    const scoreCard = $(".score-card");
    if (gaugeFill && scoreCard) {
      const go = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          gaugeFill.style.strokeDashoffset = String(100 - 92.97);
          go.disconnect();
        }
      }, { threshold: 0.35 });
      go.observe(scoreCard);
    }

    const arena = $(".arena");
    if (arena) {
      const mo = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          state.modelsSeen = true;
          animateBars();
          mo.disconnect();
        }
      }, { threshold: 0.15 });
      mo.observe(arena);
    }
  }

  /* ---------------------------------------------------------------------
     EDA tabs
     --------------------------------------------------------------------- */
  const tabButtons = $$(".tab-btn");
  function activateTab(name) {
    tabButtons.forEach((b) => {
      const active = b.getAttribute("data-tab") === name;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
      b.tabIndex = active ? 0 : -1;
    });
    $$(".eda-panel").forEach((p) => {
      const active = p.id === "panel-" + name;
      p.classList.toggle("active", active);
      if (active) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
  }
  tabButtons.forEach((btn, i) => {
    btn.addEventListener("click", () => activateTab(btn.getAttribute("data-tab")));
    btn.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      let next = i;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabButtons.length;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabButtons.length) % tabButtons.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = tabButtons.length - 1;
      tabButtons[next].focus();
      activateTab(tabButtons[next].getAttribute("data-tab"));
    });
  });

  /* ---------------------------------------------------------------------
     Models
     --------------------------------------------------------------------- */
  const MODELS = [
    { name: "Linear Regression", r2: 26.27, mae: 1970.18, rmse: 2671.48, flat: true },
    { name: "Ridge Regression", r2: 26.28, mae: 1970.36, rmse: 2671.24, flat: true },
    { name: "Polynomial (deg 2)", r2: 21.52, mae: 1967.50, rmse: 2756.19, flat: true },
    { name: "Extra Trees", r2: 79.19, mae: 973.00, rmse: 1419.21 },
    { name: "Random Forest", r2: 83.64, mae: 873.19, rmse: 1258.40 },
    { name: "CatBoost", r2: 86.33, mae: 845.38, rmse: 1150.08 },
    { name: "LightGBM", r2: 87.47, mae: 817.50, rmse: 1101.08 },
    { name: "XGBoost", r2: 89.92, mae: 723.56, rmse: 987.98 },
    { name: "Ensemble (XGB+CB+LGBM)", r2: 89.46, mae: 742.61, rmse: 1010.10 },
    { name: "XGB + Store Aggregates", r2: 90.25, mae: 684.94, rmse: 971.67 },
    { name: "XGB + Lag Features", r2: 92.97, mae: 589.47, rmse: 825.06, champion: true }
  ];

  function metricValue(m, metric) { return metric === "r2" ? m.r2 : m[metric]; }
  function metricLabel(value, metric) {
    if (metric === "r2") return value.toFixed(2) + "%";
    return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function renderModels() {
    const wrap = $("#modelBars");
    if (!wrap) return;
    const metric = state.metric;
    const sorted = MODELS.slice().sort((a, b) => {
      return metric === "r2" ? b.r2 - a.r2 : a[metric] - b[metric];
    });
    const maxVal = metric === "r2" ? 100 : Math.max.apply(null, MODELS.map((m) => m[metric]));
    const bestTag = t("models.bestTag");

    wrap.innerHTML = sorted.map((m, i) => {
      const val = metricValue(m, metric);
      const width = clamp((val / maxVal) * 100, 1.5, 100);
      const classes = ["model-row"];
      if (m.champion) classes.push("champion-row");
      if (m.flat) classes.push("tiny");
      return (
        '<div class="' + classes.join(" ") + '">' +
          '<span class="model-rank">' + String(i + 1).padStart(2, "0") + "</span>" +
          '<div class="model-info"><span class="model-name">' + m.name + "</span>" +
            (m.champion ? '<span class="model-tag">' + bestTag + "</span>" : "") +
          "</div>" +
          '<div class="bar-track"><span class="bar-fill" data-w="' + width.toFixed(2) + '"></span></div>' +
          '<span class="model-value">' + metricLabel(val, metric) + "</span>" +
        "</div>"
      );
    }).join("");

    if (state.modelsSeen) {
      requestAnimationFrame(() => {
        requestAnimationFrame(animateBars);
      });
    }
  }

  function animateBars() {
    $$("#modelBars .bar-fill").forEach((bar, i) => {
      bar.style.transitionDelay = Math.min(i * 45, 360) + "ms";
      requestAnimationFrame(() => {
        bar.style.width = bar.getAttribute("data-w") + "%";
      });
    });
  }

  function updateMetricNote() {
    const note = $("#metricNote");
    if (!note) return;
    note.textContent = state.metric === "r2" ? t("models.noteHigh") : t("models.noteLow");
  }

  $$(".metric-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.metric = btn.getAttribute("data-metric");
      $$(".metric-btn").forEach((b) => b.classList.toggle("active", b === btn));
      state.modelsSeen = true;
      renderModels();
      updateMetricNote();
    });
  });

  /* ---------------------------------------------------------------------
     Forecast chart — real predictions_v4.csv aggregates
     --------------------------------------------------------------------- */
  const FC_MEANS = [
    6110.8, 275.5, 9473.0, 7716.8, 7131.4, 6971.3, 6989.5, 5676.8,
    258.3, 6148.7, 5575.8, 5604.3, 5837.4, 6132.0, 4582.9, 263.0,
    9553.7, 7861.3, 7239.8, 7029.8, 6942.7, 5449.7, 255.9, 5846.0,
    5276.8, 5357.2, 5529.3, 6198.3, 6128.2, 271.2, 10410.0, 8153.0,
    7591.6, 7212.1, 7096.6, 5560.4, 235.7, 6082.4, 5609.6, 5554.4,
    5556.2, 5790.4, 5623.8, 244.8, 9180.2, 7631.9, 6949.7, 6751.4
  ];
  const FC_COUNTS = [
    5984, 1, 8, 48, 178, 530, 1022, 1678, 2583, 3116, 3401, 3469, 3281, 2833,
    2433, 2167, 1705, 1397, 1117, 827, 673, 489, 396, 342, 259, 217, 164, 99,
    99, 84, 60, 75, 59, 48, 37, 27, 25, 37, 28, 15
  ];
  const FC_EDGES = Array.from({ length: 41 }, (_, i) => i * 500);
  const FC_DATES = Array.from({ length: 48 }, (_, i) => new Date(Date.UTC(2015, 7, 1) + i * 86400000));
  const MONTHS = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]
  };
  const WEEKDAYS = {
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]
  };

  function shortDate(d) {
    const months = MONTHS[state.lang] || MONTHS.en;
    return months[d.getUTCMonth()] + " " + String(d.getUTCDate()).padStart(2, "0");
  }
  function fullDate(d) {
    const months = MONTHS[state.lang] || MONTHS.en;
    const days = WEEKDAYS[state.lang] || WEEKDAYS.en;
    return days[d.getUTCDay()] + "، " + d.getUTCDate() + " " + months[d.getUTCMonth()];
  }
  function smoothPath(points) {
    if (!points.length) return "";
    let d = "M " + points[0][0] + " " + points[0][1];
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1], p1 = points[i];
      const cx = (p0[0] + p1[0]) / 2;
      d += " C " + cx + " " + p0[1] + ", " + cx + " " + p1[1] + ", " + p1[0] + " " + p1[1];
    }
    return d;
  }

  let forecastResizeTimer = null;

  function drawForecast() {
    const container = $("#forecastChart");
    if (!container) return;
    const width = Math.max(320, Math.round(container.clientWidth || 900));
    const height = width < 560 ? 300 : 360;
    lastForecastWidth = width;
    const m = width < 560
      ? { l: 34, r: 12, t: 26, b: 48 }
      : { l: 52, r: 18, t: 26, b: 44 };
    const plotW = width - m.l - m.r;
    const plotH = height - m.t - m.b;
    const isDaily = state.view === "daily";
    let inner = "";

    if (isDaily) {
      const yMax = 11000, yMin = 0;
      const x = (i) => m.l + (i / (FC_MEANS.length - 1)) * plotW;
      const y = (v) => m.t + (1 - (v - yMin) / (yMax - yMin)) * plotH;
      const ticks = [0, 2000, 4000, 6000, 8000, 10000];

      ticks.forEach((tick) => {
        const yy = y(tick);
        inner += '<line class="fc-grid" x1="' + m.l + '" y1="' + yy + '" x2="' + (width - m.r) + '" y2="' + yy + '"/>';
        inner += '<text class="fc-axis" x="' + (m.l - 8) + '" y="' + (yy + 3) + '" text-anchor="end">' + (tick === 0 ? "0" : tick / 1000 + "k") + "</text>";
      });

      // Sunday closure bands
      FC_DATES.forEach((d, i) => {
        if (d.getUTCDay() !== 0) return;
        const bw = plotW / (FC_MEANS.length - 1);
        inner += '<rect x="' + (x(i) - bw / 2) + '" y="' + m.t + '" width="' + bw + '" height="' + plotH + '" fill="rgba(255,128,128,0.055)"/>';
      });

      const pts = FC_MEANS.map((v, i) => [x(i), y(v)]);
      const line = smoothPath(pts);
      const area = line + " L " + x(FC_MEANS.length - 1) + " " + (m.t + plotH) + " L " + x(0) + " " + (m.t + plotH) + " Z";

      inner += '<defs>' +
        '<linearGradient id="fcLineGrad" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#38e8ff"/><stop offset="0.55" stop-color="#6b9cff"/><stop offset="1" stop-color="#b49bff"/>' +
        "</linearGradient>" +
        '<linearGradient id="fcAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="rgba(56,232,255,0.24)"/><stop offset="0.7" stop-color="rgba(76,141,255,0.05)"/><stop offset="1" stop-color="rgba(76,141,255,0)"/>' +
        "</linearGradient>" +
      "</defs>";
      inner += '<path class="fc-area" d="' + area + '"/>';
      inner += '<path class="fc-line" d="' + line + '"/>';

      // Promo Monday peaks
      FC_MEANS.forEach((v, i) => {
        if (v > 9000 && FC_DATES[i].getUTCDay() === 1) {
          inner += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="6" fill="rgba(255,180,84,0.16)"/>';
          inner += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="2.8" fill="#ffb454"/>';
        }
      });

      const tickIdx = width < 560 ? [0, 12, 24, 36, 47] : [0, 7, 14, 21, 28, 35, 42, 47];
      tickIdx.forEach((i) => {
        inner += '<text class="fc-axis" x="' + x(i) + '" y="' + (height - 22) + '" text-anchor="middle">' + shortDate(FC_DATES[i]) + "</text>";
      });
      inner += '<text class="fc-note" x="' + (width - m.r) + '" y="' + (m.t + 12) + '" text-anchor="end">' + t(width < 560 ? "forecast.dailyNoteShort" : "forecast.dailyNote") + "</text>";

      container.innerHTML =
        '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Daily average predicted sales, 48 days">' + inner + "</svg>" +
        '<div class="fc-tooltip" id="fcTooltip"></div>';

      attachDailyHover(container, x, y, width, height);
    } else {
      const yMax = 6500;
      const binW = plotW / FC_COUNTS.length;
      const x = (i) => m.l + i * binW;
      const y = (v) => m.t + (1 - v / yMax) * plotH;
      const yTicks = [0, 2000, 4000, 6000];
      yTicks.forEach((tick) => {
        const yy = y(tick);
        inner += '<line class="fc-grid" x1="' + m.l + '" y1="' + yy + '" x2="' + (width - m.r) + '" y2="' + yy + '"/>';
        inner += '<text class="fc-axis" x="' + (m.l - 8) + '" y="' + (yy + 3) + '" text-anchor="end">' + (tick === 0 ? "0" : tick / 1000 + "k") + "</text>";
      });
      inner += '<defs><linearGradient id="fcBarGrad" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#38e8ff"/><stop offset="1" stop-color="rgba(76,141,255,0.35)"/>' +
      "</linearGradient></defs>";

      FC_COUNTS.forEach((count, i) => {
        const h = Math.max(1, (count / yMax) * plotH);
        const fill = i === 0 ? "#ffb454" : "url(#fcBarGrad)";
        inner += '<rect class="fc-bar" data-i="' + i + '" x="' + (x(i) + 1) + '" y="' + (m.t + plotH - h) + '" width="' + Math.max(2, binW - 2) + '" height="' + h + '" rx="2" fill="' + fill + '"/>';
      });

      [0, 5000, 10000, 15000, 20000].forEach((v) => {
        const xx = m.l + (v / 20000) * plotW;
        inner += '<text class="fc-axis" x="' + xx + '" y="' + (height - 22) + '" text-anchor="middle">' + (v === 0 ? "€0" : "€" + v / 1000 + "k") + "</text>";
      });
      inner += '<text class="fc-note" x="' + (x(0) + binW + 8) + '" y="' + (m.t + 14) + '" text-anchor="start">' + t(width < 560 ? "forecast.zeroNoteShort" : "forecast.zeroNote") + "</text>";

      container.innerHTML =
        '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Distribution of 41,088 predicted sales values">' + inner + "</svg>" +
        '<div class="fc-tooltip" id="fcTooltip"></div>';

      attachDistHover(container, x, y, binW, m, width, height);
    }
  }

  function makeTooltip(container, width, height) {
    const tip = container.querySelector(".fc-tooltip");
    return {
      show(text, vx, vy) {
        if (!tip) return;
        tip.innerHTML = text;
        tip.classList.add("show");
        tip.style.left = (vx / width) * 100 + "%";
        tip.style.top = (vy / height) * 100 + "%";
      },
      hide() {
        if (tip) tip.classList.remove("show");
        const cross = container.querySelector(".fc-crosshair");
        if (cross) cross.remove();
      }
    };
  }

  function attachDailyHover(container, x, y, width, height) {
    const svg = container.querySelector("svg");
    const tip = makeTooltip(container, width, height);
    const overlay = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    overlay.setAttribute("x", 0);
    overlay.setAttribute("y", 0);
    overlay.setAttribute("width", width);
    overlay.setAttribute("height", height);
    overlay.setAttribute("fill", "transparent");
    overlay.style.cursor = "crosshair";
    svg.appendChild(overlay);

    function move(e) {
      const rect = svg.getBoundingClientRect();
      const scale = width / rect.width;
      const vx = (e.clientX - rect.left) * scale;
      let idx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < FC_MEANS.length; i++) {
        const dist = Math.abs(x(i) - vx);
        if (dist < bestDist) { bestDist = dist; idx = i; }
      }
      const px = x(idx), py = y(FC_MEANS[idx]);
      tip.show(
        fullDate(FC_DATES[idx]) + "<b>€" + FC_MEANS[idx].toLocaleString("en-US", { maximumFractionDigits: 0 }) + "</b>",
        px, py
      );
      let cross = container.querySelector(".fc-crosshair");
      if (!cross) {
        cross = document.createElementNS("http://www.w3.org/2000/svg", "g");
        cross.setAttribute("class", "fc-crosshair");
        cross.style.pointerEvents = "none";
        svg.appendChild(cross);
      }
      cross.innerHTML =
        '<line class="fc-cross" x1="' + px + '" y1="26" x2="' + px + '" y2="' + (height - 44) + '"/>' +
        '<circle class="fc-dot" cx="' + px + '" cy="' + py + '" r="4.5"/>';
    }
    overlay.addEventListener("pointermove", move);
    overlay.addEventListener("pointerleave", () => tip.hide());
  }

  function attachDistHover(container, x, y, binW, margins, width, height) {
    const svg = container.querySelector("svg");
    const tip = makeTooltip(container, width, height);
    $$(".fc-bar", svg).forEach((bar) => {
      bar.addEventListener("pointermove", (e) => {
        const i = parseInt(bar.getAttribute("data-i"), 10);
        const lo = FC_EDGES[i], hi = FC_EDGES[i + 1];
        const rect = svg.getBoundingClientRect();
        const scale = width / rect.width;
        const vx = (e.clientX - rect.left) * scale;
        const vy = (e.clientY - rect.top) * (height / rect.height);
        tip.show(
          "€" + lo.toLocaleString("en-US") + " – €" + hi.toLocaleString("en-US") +
          "<b>" + FC_COUNTS[i].toLocaleString("en-US") + "</b>",
          vx, vy
        );
      });
      bar.addEventListener("pointerleave", () => tip.hide());
    });
  }

  $$(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.view = btn.getAttribute("data-view");
      $$(".view-btn").forEach((b) => b.classList.toggle("active", b === btn));
      drawForecast();
    });
  });

  let forecastObserver = null;
  let lastForecastWidth = 0;
  function watchForecastSize() {
    const el = $("#forecastChart");
    if (!el || typeof ResizeObserver === "undefined") return;
    if (forecastObserver) forecastObserver.disconnect();
    forecastObserver = new ResizeObserver(() => {
      const w = Math.round(el.clientWidth);
      if (Math.abs(w - lastForecastWidth) < 3) return;
      clearTimeout(forecastResizeTimer);
      forecastResizeTimer = setTimeout(drawForecast, 140);
    });
    forecastObserver.observe(el);
  }

  /* ---------------------------------------------------------------------
     Hero canvas
     --------------------------------------------------------------------- */
  const heroCanvas = $("#heroChart");
  const heroPanel = $("#heroPanel");
  let heroCtx = null;
  let heroPoints = [];
  let heroPeaks = [];
  let heroParticles = [];
  let heroStart = 0;
  let heroRaf = null;
  let heroBounds = { w: 0, h: 0 };

  function pseudo(n) {
    const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function buildHeroSeries() {
    const n = 98;
    const raw = [];
    for (let d = 0; d < n; d++) {
      const week = Math.floor(d / 7);
      const dow = d % 7;
      const promo = week % 2 === 1;
      let v = 0.46 + 0.1 * Math.sin(d * 0.21) + 0.04 * Math.sin(d * 1.2 + 1.6);
      if (promo) v += 0.22 * Math.exp(-Math.pow((dow - 2.4) / 2.2, 2));
      if (dow === 6) v -= 0.14;
      v += 0.028 * (pseudo(d) - 0.5);
      v += d * 0.0007;
      raw.push(v);
    }
    const min = Math.min.apply(null, raw);
    const max = Math.max.apply(null, raw);
    const vals = raw.map((v) => 0.12 + ((v - min) / (max - min)) * 0.8);

    heroPeaks = [];
    for (let w = 0; w < n / 7; w++) {
      let bi = 0, bv = -1;
      for (let d = 0; d < 7; d++) {
        const v = vals[w * 7 + d];
        if (v > bv) { bv = v; bi = w * 7 + d; }
      }
      if (w % 2 === 1 && vals[bi] > 0.7) heroPeaks.push(bi);
    }

    heroParticles = Array.from({ length: 20 }, (_, i) => ({
      x: pseudo(i * 3.7 + 1),
      y: pseudo(i * 7.1 + 4),
      r: 0.6 + pseudo(i * 2.3) * 1.3,
      speed: 0.008 + pseudo(i * 5.1) * 0.02
    }));

    return vals;
  }

  const heroValues = buildHeroSeries();

  function resizeHero() {
    if (!heroCanvas) return;
    const rect = heroCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroBounds = { w: Math.max(300, rect.width), h: Math.max(180, rect.height) };
    heroCanvas.width = Math.round(heroBounds.w * dpr);
    heroCanvas.height = Math.round(heroBounds.h * dpr);
    heroCtx = heroCanvas.getContext("2d");
    heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pad = { l: 8, r: 8, t: 18, b: 12 };
    const w = heroBounds.w, h = heroBounds.h;
    heroPoints = heroValues.map((v, i) => [
      pad.l + (i / (heroValues.length - 1)) * (w - pad.l - pad.r),
      pad.t + (1 - v) * (h - pad.t - pad.b)
    ]);
  }

  function drawHero(now, progress) {
    if (!heroCtx) return;
    const ctx = heroCtx;
    const w = heroBounds.w, h = heroBounds.h;
    ctx.clearRect(0, 0, w, h);

    // grid
    ctx.strokeStyle = "rgba(148,183,255,0.075)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const yy = (h / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(w, yy);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(148,183,255,0.045)";
    for (let i = 1; i < 14; i++) {
      const xx = (w / 14) * i;
      ctx.beginPath();
      ctx.moveTo(xx, 8);
      ctx.lineTo(xx, h - 6);
      ctx.stroke();
    }

    // particles
    const tsec = (now - heroStart) / 1000;
    heroParticles.forEach((p) => {
      let yy = p.y * h - tsec * p.speed * 40;
      yy = ((yy % h) + h) % h;
      ctx.beginPath();
      ctx.arc(p.x * w, yy, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(120,200,255,0.18)";
      ctx.fill();
    });

    const count = Math.max(2, Math.floor(progress * (heroPoints.length - 1)) + 1);
    const pts = heroPoints.slice(0, count);

    // area
    const area = ctx.createLinearGradient(0, 0, 0, h);
    area.addColorStop(0, "rgba(56,232,255,0.22)");
    area.addColorStop(0.65, "rgba(76,141,255,0.06)");
    area.addColorStop(1, "rgba(76,141,255,0)");
    ctx.beginPath();
    ctx.moveTo(pts[0][0], h);
    pts.forEach((p, i) => {
      if (i === 0) ctx.lineTo(p[0], p[1]);
      else {
        const prev = pts[i - 1];
        const cx = (prev[0] + p[0]) / 2;
        ctx.bezierCurveTo(cx, prev[1], cx, p[1], p[0], p[1]);
      }
    });
    ctx.lineTo(pts[pts.length - 1][0], h);
    ctx.closePath();
    ctx.fillStyle = area;
    ctx.fill();

    // line
    const line = ctx.createLinearGradient(0, 0, w, 0);
    line.addColorStop(0, "#38e8ff");
    line.addColorStop(0.55, "#6b9cff");
    line.addColorStop(1, "#b49bff");
    ctx.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else {
        const prev = pts[i - 1];
        const cx = (prev[0] + p[0]) / 2;
        ctx.bezierCurveTo(cx, prev[1], cx, p[1], p[0], p[1]);
      }
    });
    ctx.strokeStyle = line;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(56,232,255,0.55)";
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // peaks
    heroPeaks.forEach((idx) => {
      if (idx > count - 1) return;
      const p = heroPoints[idx];
      const pulse = 1 + 0.35 * Math.sin(tsec * 2.6 + idx);
      ctx.beginPath();
      ctx.arc(p[0], p[1], 7 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,180,84,0.12)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p[0], p[1], 2.8, 0, Math.PI * 2);
      ctx.fillStyle = "#ffb454";
      ctx.shadowColor = "rgba(255,180,84,0.9)";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // scanning head
    if (progress >= 0.999) {
      const scan = (Math.sin(tsec * 0.35) * 0.5 + 0.5) * (heroPoints.length - 1);
      const i = Math.floor(scan);
      const p = heroPoints[i];
      ctx.beginPath();
      ctx.arc(p[0], p[1], 12, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(189,244,255,0.1)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p[0], p[1], 3, 0, Math.PI * 2);
      ctx.fillStyle = "#bdf4ff";
      ctx.fill();
    }
  }

  function startHero() {
    if (!heroCanvas) return;
    resizeHero();
    heroStart = performance.now();
    if (prefersReduced) {
      drawHero(heroStart, 1);
      return;
    }
    function frame(now) {
      if (state.heroInView) {
        const p = clamp((now - heroStart) / 1600, 0, 1);
        const e = 1 - Math.pow(1 - p, 4);
        drawHero(now, e);
      }
      heroRaf = requestAnimationFrame(frame);
    }
    if (heroRaf) cancelAnimationFrame(heroRaf);
    heroRaf = requestAnimationFrame(frame);
  }

  if (heroCanvas) {
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        resizeHero();
        drawHero(performance.now(), 1);
      });
      ro.observe(heroCanvas);
    } else {
      window.addEventListener("resize", resizeHero);
    }
    if (heroPanel) {
      const vis = new IntersectionObserver((entries) => {
        state.heroInView = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      vis.observe(heroPanel);
    }
    document.addEventListener("visibilitychange", () => {
      state.heroInView = !document.hidden;
    });
  }

  /* ---------------------------------------------------------------------
     Boot
     --------------------------------------------------------------------- */
  buildMarquee();
  renderModels();
  updateMetricNote();
  drawForecast();
  watchForecastSize();
  applyLang(state.lang);

  runPreloader(function () {
    initObservers();
    startHero();
  });

  window.addEventListener("resize", () => {
    clearTimeout(forecastResizeTimer);
    forecastResizeTimer = setTimeout(drawForecast, 180);
  });
})();
