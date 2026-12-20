(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};
  var u = HQ.ui;

  var DETAILS = {
    hq: ['مقر تفاعلي بالأقسام والمكاتب الـ12', 'موظفون داخل أقسامهم بحالاتهم الفعلية', 'أوضاع: Office / Department / Employee / Operations', 'جاهز لامتداد 3D لاحقاً دون إعادة بناء'],
    employees: ['ملفات الـ16 وكيلاً', 'بحث وتصفية حسب القسم والحالة', 'تشغيل/إيقاف مرتبط بـ Agent Runtime', 'تقارير أداء وميزانية لكل وكيل'],
    departments: ['هيكل تنظيمي تفاعلي', 'مديرو الأقسام والموظفون التابعون', 'تشغيل/إيقاف قسم أو مهمة', 'ميزانية وأداء لكل قسم'],
    opportunities: ['جدول فرص مع بحث وفرز وتصفية', 'تمييز الفرصة المكتشفة عن المؤكدة', 'تحليل الفرصة ومقارنتها', 'إحالة الفرصة لكاتب العروض بعد اختيار المالك'],
    proposals: ['محرر عروض كامل', 'مراحل المسودة حتى الأرشفة', 'تقييم الجودة ونسبة الملاءمة', 'لا إرسال دون موافقة صريحة على النسخة النهائية'],
    clients: ['بيانات العملاء والمنصات', 'سجل التواصل والمحادثات', 'المشروعات السابقة والحالية', 'إجمالي الإيرادات المحصلة فعلياً'],
    projects: ['مراحل المشروع والمهام', 'الجدول الزمني والمواعيد', 'نسبة الإنجاز والتكاليف', 'التسليم بعد موافقة المالك'],
    tasks: ['لوحة Kanban بـ7 أعمدة', 'سحب وإفلات محكوم بحالات الـ Backend', 'إسناد المهمة وإيقافها وإعادة تشغيلها', 'سجل تنفيذ لكل مهمة'],
    approvals: ['كل القرارات الحساسة في صندوق واحد', 'اعتماد / رفض / طلب تعديل / تأجيل', 'ربط القرار بنص الإجراء والمبلغ', 'تنفيذ بعد الموافقة فقط ومنع التكرار'],
    finance: ['إيرادات فعلية ومصروفات منفصلة عن التقديرات', 'ميزانية كل وكيل وتنبيهات 70/85/100', 'تكلفة نماذج الذكاء الاصطناعي', 'رسوم أرباح وتكاليف'],
    analytics: ['تقارير الأداء حسب الوكيل والقسم', 'معدلات التحويل والقبول', 'أداء المنصات وتكلفة التشغيل', 'اختيار الفترة والتصدير'],
    activity: ['سجل زمني لكل إجراء', 'الموظف والمهمة والنتيجة وسبب الفشل', 'بحث وتصفية', 'سجل غير قابل للتعديل للإجراءات الحساسة'],
    integrations: ['حالة اتصال حقيقية بعد اختبار', 'آخر اختبار وآخر استخدام وأخطاء', 'Connect / Disconnect / Test / Configure', 'عدم عرض مفاتيح API في الواجهة'],
    settings: ['بيانات الشركة والمالك المهني', 'الصلاحيات والميزانيات والجداول', 'تشغيل/إيقاف الشركة أو قسم أو وكيل أو مهمة', 'النسخ الاحتياطي والأمان']
  };

  function render(state) {
    var item = HQ.config.nav.filter(function (n) { return n.id === state.route; })[0] || HQ.config.nav[0];
    var points = DETAILS[item.id] || ['تجهيز الواجهة والربط بالـ Backend'];
    return '<div class="roadmap">' +
      '<div class="roadmap__icon">' + u.icon(item.icon) + '</div>' +
      '<span class="eyebrow">مخطط للمرحلة ' + item.phase + '</span>' +
      '<h2>' + u.escapeHtml(item.label) + ' — غير مُنفّذة بعد</h2>' +
      '<p>هذه الصفحة لن تُعرض بأزرار شكلية أو بيانات وهمية. الواجهة الأساسية والـ Dashboard جاهزان في هذه المرحلة، وباقي الوحدات ستُبنى على نفس طبقة البيانات والـ API.</p>' +
      '<section class="card roadmap__card" data-tone="blue">' +
        '<div style="display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap">' +
          '<h3 style="font-size:14px;font-weight:800">ما سيتم تسليمه في هذه الوحدة</h3>' +
          u.pill('المرحلة ' + item.phase, 'info') +
        '</div>' +
        '<div class="roadmap__list">' + points.map(function (p) {
          return '<div class="roadmap__item">' + u.icon('check') + '<span>' + u.escapeHtml(p) + '</span></div>';
        }).join('') + '</div>' +
        '<div class="note-box">' + u.icon('info', 'icon--sm') + ' التشغيل الحقيقي (تشغيل وكيل، إيقاف مهمة، اعتماد عرض، حفظ بيانات) يتطلب الـ Backend ووكلاء الذكاء الاصطناعي. لا يمكن محاكاته بأزرار في الواجهة.</div>' +
      '</section>' +
      '<div class="roadmap__actions">' +
        '<button type="button" class="btn btn--primary" data-action="navigate" data-id="overview">' + u.icon('arrow', 'icon--sm') + 'العودة للوحة التحكم</button>' +
        '<button type="button" class="btn" data-action="open-system-status">' + u.icon('info', 'icon--sm') + 'حالة الأنظمة</button>' +
      '</div>' +
      '</div>';
  }

  HQ.views = HQ.views || {};
  HQ.views.roadmap = { render: render };
})();
