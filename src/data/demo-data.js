(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};
  var REF = new Date(HQ.config.referenceDate);

  // كل البيانات في هذا الملف تجريبية موسومة: Demo Data — لا تمثل تشغيلاً حقيقياً.
  var SOURCE = 'Demo Data';
  var DAY = 86400000;

  function seeded(n) {
    var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function isoDate(date) {
    return date.toISOString().slice(0, 10);
  }

  var daily = [];
  for (var i = 89; i >= 0; i--) {
    var d = new Date(REF.getTime() - i * DAY);
    var t = 89 - i;
    var opportunities = Math.round(2 + (t / 89) * 2.6 + seeded(i + 1) * 2.4);
    var qualified = Math.round(opportunities * (0.30 + seeded(i + 11) * 0.18));
    var written = Math.round(1 + (t / 89) * 1.3 + seeded(i + 21) * 1.7);
    var awaiting = Math.round(seeded(i + 31) * 2);
    var submitted = Math.max(0, written - awaiting - (seeded(i + 41) > 0.72 ? 1 : 0));
    var accepted = submitted > 0 && seeded(i + 51) > 0.76 ? 1 : 0;
    var revenue = accepted * Math.round(1200 + seeded(i + 61) * 2600);
    var expenses = Math.round(280 + seeded(i + 71) * 950 + (t / 89) * 260);
    var aiCalls = Math.round(30 + (t / 89) * 70 + seeded(i + 81) * 60);
    var aiCost = Math.round(aiCalls * (0.28 + seeded(i + 91) * 0.22) * 100) / 100;
    var completed = Math.round(3 + seeded(i + 101) * 7 + (t / 89) * 2);
    var failed = seeded(i + 111) > 0.86 ? 1 : 0;

    daily.push({
      date: isoDate(d),
      opportunities: opportunities,
      qualified: qualified,
      proposalsWritten: written,
      proposalsAwaiting: awaiting,
      proposalsSubmitted: submitted,
      proposalsAccepted: accepted,
      revenue: revenue,
      expenses: expenses,
      aiCalls: aiCalls,
      aiCost: aiCost,
      tasksCompleted: completed,
      tasksFailed: failed
    });
  }

  var departments = [
    { id: 'dep-1', name: 'الإدارة العليا',       managerId: 'agent-01', icon: 'crown',    budget: 9000,  color: 'violet' },
    { id: 'dep-2', name: 'اكتشاف الفرص',        managerId: 'agent-04', icon: 'radar',    budget: 12000, color: 'blue' },
    { id: 'dep-3', name: 'العروض والتسويق',     managerId: 'agent-07', icon: 'file',     budget: 14000, color: 'teal' },
    { id: 'dep-4', name: 'علاقات العملاء',      managerId: 'agent-11', icon: 'contact',  budget: 8000,  color: 'blue' },
    { id: 'dep-5', name: 'إدارة المشاريع',      managerId: 'agent-13', icon: 'briefcase',budget: 11000, color: 'violet' },
    { id: 'dep-6', name: 'المالية والامتثال',   managerId: 'agent-14', icon: 'wallet',   budget: 7000,  color: 'teal' }
  ];

  var hqAreas = [
    { id: 'area-1',  name: 'الاستقبال',                icon: 'door',      departmentId: null },
    { id: 'area-2',  name: 'مكتب المدير العام',        icon: 'crown',     departmentId: 'dep-1' },
    { id: 'area-3',  name: 'مكتب مدير العمليات',       icon: 'briefcase', departmentId: 'dep-1' },
    { id: 'area-4',  name: 'قسم البحث عن الفرص',       icon: 'radar',     departmentId: 'dep-2' },
    { id: 'area-5',  name: 'قسم تحليل السوق',          icon: 'chart',     departmentId: 'dep-2' },
    { id: 'area-6',  name: 'قسم كتابة العروض',         icon: 'file',      departmentId: 'dep-3' },
    { id: 'area-7',  name: 'قسم التسويق والبورتفوليو', icon: 'sparkles',  departmentId: 'dep-3' },
    { id: 'area-8',  name: 'قسم علاقات العملاء',       icon: 'contact',   departmentId: 'dep-4' },
    { id: 'area-9',  name: 'قسم إدارة المشروعات',      icon: 'sitemap',   departmentId: 'dep-5' },
    { id: 'area-10', name: 'القسم المالي',             icon: 'wallet',    departmentId: 'dep-6' },
    { id: 'area-11', name: 'الأمن والامتثال',          icon: 'shield',    departmentId: 'dep-6' },
    { id: 'area-12', name: 'مراجعة الجودة',            icon: 'check',     departmentId: 'dep-3' }
  ];

  function emp(id, name, roleEn, dep, status, task, performance, budget, spent, initials, color, model, tools, lastActivity, completed, failed, avgTime) {
    return {
      id: id, name: name, role: name, roleEn: roleEn, departmentId: dep,
      status: status, task: task, performance: performance,
      budgetMonthly: budget, spent: spent, initials: initials, color: color,
      model: model, tools: tools, lastActivity: lastActivity,
      completed: completed, failed: failed, avgTime: avgTime,
      source: SOURCE
    };
  }

  var employees = [
    emp('agent-01', 'مدير العمليات', 'CEO / Operations Manager', 'dep-1', 'working', 'مراجعة خطة اليوم وتوزيع المهام', 94, 1400, 612, 'ع.م', 'violet', 'GPT-4o-compatible', ['Tasks', 'Reports', 'Command Center'], 'منذ 3 دقائق', 128, 2, '4 د'),
    emp('agent-02', 'المساعد التنفيذي للمالك', 'Executive Assistant', 'dep-1', 'idle', 'لا توجد مهمة حالية', 88, 700, 184, 'م.س', 'blue', 'GPT-4o-mini', ['Calendar', 'Summaries'], 'منذ 42 دقيقة', 76, 1, '2 د'),
    emp('agent-03', 'مدير الأمن والامتثال', 'Security & Compliance', 'dep-6', 'active', 'مراجعة صلاحيات الوكلاء', 91, 800, 241, 'أ.ش', 'teal', 'GPT-4o-compatible', ['Audit Log', 'Policy Engine'], 'منذ 12 دقيقة', 54, 0, '5 د'),
    emp('agent-04', 'باحث الفرص', 'Opportunity Research', 'dep-2', 'working', 'بحث في منصات العمل الحر المسموحة', 86, 1600, 1048, 'ب.ف', 'blue', 'GPT-4o-mini', ['Platform Connectors', 'Search'], 'منذ دقيقتين', 312, 7, '6 د'),
    emp('agent-05', 'مدقق الفرص', 'Opportunity Verification', 'dep-2', 'waiting', 'بانتظار نتائج البحث للتحقق', 89, 900, 318, 'م.ح', 'teal', 'GPT-4o-mini', ['URL Validator', 'Dedupe'], 'منذ 8 دقائق', 198, 3, '3 د'),
    emp('agent-06', 'محلل السوق والمنافسة', 'Market Intelligence', 'dep-2', 'active', 'تحليل أسعار مشاريع تحليل البيانات', 82, 1100, 522, 'س.ت', 'violet', 'GPT-4o-compatible', ['Market Data', 'Reports'], 'منذ 18 دقيقة', 61, 2, '9 د'),
    emp('agent-07', 'كاتب العروض', 'Proposal Writer', 'dep-3', 'working', 'صياغة عرض لمشروع RAG', 90, 1800, 1310, 'ك.ع', 'blue', 'GPT-4o-compatible', ['Profile', 'Portfolio'], 'منذ 5 دقائق', 147, 4, '11 د'),
    emp('agent-08', 'خبير التسعير', 'Pricing Consultant', 'dep-3', 'idle', 'لا توجد مهمة حالية', 84, 800, 208, 'ت.س', 'teal', 'GPT-4o-mini', ['Pricing Model'], 'منذ 33 دقيقة', 92, 1, '4 د'),
    emp('agent-09', 'مراجع العروض والجودة', 'Proposal QA', 'dep-3', 'waiting', 'بانتظار نسخة نهائية للمراجعة', 93, 900, 297, 'ر.ج', 'violet', 'GPT-4o-compatible', ['Review Rubric'], 'منذ 14 دقيقة', 118, 2, '7 د'),
    emp('agent-10', 'مدير التسويق والبورتفوليو', 'Portfolio & Marketing', 'dep-3', 'active', 'تنظيم مشاريع البورتفوليو المعتمدة', 79, 950, 401, 'ت.ب', 'blue', 'GPT-4o-mini', ['Portfolio', 'Service Catalog'], 'منذ 26 دقيقة', 44, 0, '8 د'),
    emp('agent-11', 'مدير علاقات العملاء', 'Client Relationship', 'dep-4', 'waiting', 'بانتظار اعتماد رد على عميل', 87, 1000, 366, 'ع.ل', 'teal', 'GPT-4o-compatible', ['Inbox', 'Draft Replies'], 'منذ 9 دقائق', 83, 1, '6 د'),
    emp('agent-12', 'مدير المتابعة والمبيعات', 'Sales Follow-up', 'dep-4', 'idle', 'لا توجد مهمة حالية', 76, 850, 192, 'م.ب', 'blue', 'GPT-4o-mini', ['Follow-up Queue'], 'منذ 51 دقيقة', 57, 2, '5 د'),
    emp('agent-13', 'مدير المشروعات', 'Project Manager', 'dep-5', 'working', 'تحديث خطة مشروع Egyptian Law RAG', 92, 1500, 885, 'م.م', 'violet', 'GPT-4o-compatible', ['Planner', 'Milestones'], 'منذ 4 دقائق', 69, 1, '12 د'),
    emp('agent-14', 'المحاسب المالي', 'Finance', 'dep-6', 'active', 'مطابقة الإيرادات الفعلية', 96, 700, 163, 'م.ش', 'teal', 'GPT-4o-mini', ['Ledger', 'Reports'], 'منذ 21 دقيقة', 105, 0, '3 د'),
    emp('agent-15', 'مسؤول المواعيد والتسليمات', 'Deadline & Delivery', 'dep-5', 'active', 'مراقبة مواعيد التسليم القادمة', 88, 650, 177, 'د.س', 'blue', 'GPT-4o-mini', ['Calendar', 'Alerts'], 'منذ 7 دقائق', 134, 1, '2 د'),
    emp('agent-16', 'مراجع التسليم النهائي', 'Final Delivery QA', 'dep-5', 'paused', 'متوقف يدوياً بطلب من المالك', 85, 700, 144, 'ن.ر', 'violet', 'GPT-4o-compatible', ['Checklist', 'Files'], 'منذ ساعتين', 48, 0, '10 د')
  ];

  var opportunities = [
    { id: 'opp-01', title: 'بناء نظام RAG للاستفتاءات القانونية', platform: 'نفذلي', client: 'مكتب محاماة', budget: 4200, postedAt: '2026-12-20', skills: ['RAG', 'LLM', 'Python'], competition: 'متوسط', fit: 94, verification: 'verified', status: 'Qualified', url: '#' },
    { id: 'opp-02', title: 'لوحة Power BI لتحليل المبيعات', platform: 'أريد', client: 'شركة تجارية', budget: 2800, postedAt: '2026-12-20', skills: ['Power BI', 'SQL', 'DAX'], competition: 'منخفض', fit: 88, verification: 'verified', status: 'Under Review', url: '#' },
    { id: 'opp-03', title: 'موقع شركة بـ Django وواجهة عربية', platform: 'خمسات', client: 'صاحب عمل', budget: 950, postedAt: '2026-12-19', skills: ['Django', 'HTML', 'RTL'], competition: 'مرتفع', fit: 72, verification: 'verified', status: 'New', url: '#' },
    { id: 'opp-04', title: 'مراجعة عقد توريد وإعداد مذكرة قانونية', platform: 'نفذلي', client: 'منشأة صناعية', budget: 1800, postedAt: '2026-12-19', skills: ['عقود', 'بحث قانوني'], competition: 'منخفض', fit: 91, verification: 'verified', status: 'Proposal in Progress', url: '#' },
    { id: 'opp-05', title: 'نظام إدارة مكتب محاماة', platform: 'أريد', client: 'مكتب محاماة', budget: 6500, postedAt: '2026-12-18', skills: ['Python', 'PostgreSQL', 'Law'], competition: 'متوسط', fit: 96, verification: 'verified', status: 'Qualified', url: '#' },
    { id: 'opp-06', title: 'تحليل بيانات عملاء وإعداد تقرير', platform: 'خمسات', client: 'شركة تسويق', budget: 600, postedAt: '2026-12-18', skills: ['Excel', 'Data Analysis'], competition: 'مرتفع', fit: 68, verification: 'verified', status: 'Submitted', url: '#' },
    { id: 'opp-07', title: 'تدريب نموذج تصنيف نصوص عربية', platform: 'نفذلي', client: 'شركة تقنية', budget: 3800, postedAt: '2026-12-17', skills: ['NLP', 'ML', 'Arabic'], competition: 'متوسط', fit: 90, verification: 'unverified', status: 'New', url: '#' },
    { id: 'opp-08', title: 'إعداد سيرة ذاتية احترافية', platform: 'خمسات', client: 'فرد', budget: 150, postedAt: '2026-12-17', skills: ['CV', 'Arabic'], competition: 'مرتفع', fit: 45, verification: 'verified', status: 'Rejected', url: '#' },
    { id: 'opp-09', title: 'مخطط بيانات المستودع وتحسين الاستعلامات', platform: 'أريد', client: 'شركة لوجستيات', budget: 3200, postedAt: '2026-12-16', skills: ['SQL', 'PostgreSQL'], competition: 'منخفض', fit: 86, verification: 'verified', status: 'Won', url: '#' },
    { id: 'opp-10', title: 'تطوير بوت خدمة عملاء بالذكاء الاصطناعي', platform: 'نفذلي', client: 'متجر إلكتروني', budget: 5100, postedAt: '2026-12-16', skills: ['LLM', 'API', 'Arabic'], competition: 'مرتفع', fit: 83, verification: 'verified', status: 'Submitted', url: '#' },
    { id: 'opp-11', title: 'إعداد دراسة جدوى مشروع تعليمي', platform: 'أريد', client: 'جهة تعليمية', budget: 2400, postedAt: '2026-12-15', skills: ['Research', 'Reports'], competition: 'متوسط', fit: 74, verification: 'verified', status: 'Lost', url: '#' },
    { id: 'opp-12', title: 'هجرة قاعدة بيانات إلى PostgreSQL', platform: 'خمسات', client: 'شركة برمجيات', budget: 1200, postedAt: '2026-12-15', skills: ['PostgreSQL', 'Migration'], competition: 'متوسط', fit: 81, verification: 'verified', status: 'Under Review', url: '#' },
    { id: 'opp-13', title: 'كتابة محتوى تقني عربي', platform: 'خمسات', client: 'مدونة تقنية', budget: 350, postedAt: '2026-12-14', skills: ['Content', 'Arabic'], competition: 'مرتفع', fit: 61, verification: 'unverified', status: 'New', url: '#' },
    { id: 'opp-14', title: 'نظام حجز مواعيد طبي', platform: 'أريد', client: 'عيادة', budget: 2900, postedAt: '2026-12-14', skills: ['Web', 'Database'], competition: 'مرتفع', fit: 70, verification: 'verified', status: 'Rejected', url: '#' },
    { id: 'opp-15', title: 'تحليل نصوص قانونية وتصنيفها', platform: 'نفذلي', client: 'مكتب محاماة', budget: 4600, postedAt: '2026-12-13', skills: ['NLP', 'Law', 'Python'], competition: 'منخفض', fit: 95, verification: 'verified', status: 'Won', url: '#' },
    { id: 'opp-16', title: 'تصميم هوية بصرية لشركة ناشئة', platform: 'خمسات', client: 'شركة ناشئة', budget: 700, postedAt: '2026-12-12', skills: ['Branding'], competition: 'مرتفع', fit: 40, verification: 'verified', status: 'Rejected', url: '#' }
  ];

  var proposals = [
    { id: 'prop-01', oppId: 'opp-01', client: 'مكتب محاماة', platform: 'نفذلي', price: 4400, duration: '14 يوم', quality: 9.1, fit: 94, status: 'Awaiting Owner Approval', updatedAt: '2026-12-20T10:12:00+03:00' },
    { id: 'prop-02', oppId: 'opp-05', client: 'مكتب محاماة', platform: 'أريد', price: 6200, duration: '21 يوم', quality: 8.8, fit: 96, status: 'Awaiting Owner Approval', updatedAt: '2026-12-20T09:40:00+03:00' },
    { id: 'prop-03', oppId: 'opp-04', client: 'منشأة صناعية', platform: 'نفذلي', price: 1900, duration: '5 أيام', quality: 8.6, fit: 91, status: 'Under Review', updatedAt: '2026-12-19T16:25:00+03:00' },
    { id: 'prop-04', oppId: 'opp-02', client: 'شركة تجارية', platform: 'أريد', price: 2900, duration: '10 أيام', quality: 8.2, fit: 88, status: 'Draft', updatedAt: '2026-12-19T14:10:00+03:00' },
    { id: 'prop-05', oppId: 'opp-10', client: 'متجر إلكتروني', platform: 'نفذلي', price: 5300, duration: '18 يوم', quality: 8.9, fit: 83, status: 'Submitted', updatedAt: '2026-12-18T11:30:00+03:00' },
    { id: 'prop-06', oppId: 'opp-06', client: 'شركة تسويق', platform: 'خمسات', price: 650, duration: '3 أيام', quality: 7.8, fit: 68, status: 'Submitted', updatedAt: '2026-12-18T10:05:00+03:00' },
    { id: 'prop-07', oppId: 'opp-09', client: 'شركة لوجستيات', platform: 'أريد', price: 3300, duration: '12 يوم', quality: 9.3, fit: 86, status: 'Accepted', updatedAt: '2026-12-16T15:45:00+03:00' },
    { id: 'prop-08', oppId: 'opp-15', client: 'مكتب محاماة', platform: 'نفذلي', price: 4800, duration: '16 يوم', quality: 9.4, fit: 95, status: 'Accepted', updatedAt: '2026-12-14T12:20:00+03:00' },
    { id: 'prop-09', oppId: 'opp-11', client: 'جهة تعليمية', platform: 'أريد', price: 2500, duration: '9 أيام', quality: 7.4, fit: 74, status: 'Rejected', updatedAt: '2026-12-13T13:15:00+03:00' },
    { id: 'prop-10', oppId: 'opp-12', client: 'شركة برمجيات', platform: 'خمسات', price: 1250, duration: '6 أيام', quality: 8.0, fit: 81, status: 'Approved', updatedAt: '2026-12-12T09:50:00+03:00' }
  ];

  var approvals = [
    { id: 'apr-01', agentId: 'agent-07', type: 'اعتماد عرض', subject: 'نظام RAG للاستفتاءات القانونية', detail: 'نسخة العرض النهائية بسعر 4,400 ر.س ومدة 14 يوماً.', reason: 'العرض جاهز بعد مراجعة الجودة.', impact: 'إرسال العرض على منصة نفذلي بعد الموافقة.', amount: 4400, createdAt: '2026-12-20T10:12:00+03:00', status: 'pending' },
    { id: 'apr-02', agentId: 'agent-08', type: 'اعتماد سعر', subject: 'نظام إدارة مكتب محاماة', detail: 'السعر المقترح 6,200 ر.س مع مدة 21 يوماً.', reason: 'نطاق العمل يتطلب وحدة صلاحيات وتدقيق.', impact: 'تحديد السعر النهائي في العرض.', amount: 6200, createdAt: '2026-12-20T09:40:00+03:00', status: 'pending' },
    { id: 'apr-03', agentId: 'agent-11', type: 'اعتماد رسالة عميل', subject: 'رد على استفسار عميل', detail: 'نص الرد جاهز بخصوص تعديل نطاق التسليم.', reason: 'العميل طلب توضيحاً قبل التوقيع.', impact: 'إرسال رسالة خارجية للعميل.', amount: 0, createdAt: '2026-12-20T08:55:00+03:00', status: 'pending' },
    { id: 'apr-04', agentId: 'agent-13', type: 'اعتماد تغيير نطاق', subject: 'مشروع Egyptian Law RAG', detail: 'إضافة مرحلة تقييم الجودة قبل التسليم.', reason: 'تحسين جودة المخرجات النهائية.', impact: 'زيادة المدة يومين وتكلفة تقديرية 180 ر.س.', amount: 180, createdAt: '2026-12-19T17:20:00+03:00', status: 'pending' },
    { id: 'apr-05', agentId: 'agent-14', type: 'اعتماد مصروف', subject: 'اشتراك أداة تحليل بيانات', detail: 'اشتراك شهري بقيمة 240 ر.س.', reason: 'أداة مطلوبة لتحليل المنافسة.', impact: 'خصم من ميزانية قسم العروض.', amount: 240, createdAt: '2026-12-19T12:10:00+03:00', status: 'changes' }
  ];

  var activities = [
    { id: 'act-01', agentId: 'agent-04', type: 'اكتشاف فرصة', detail: 'فرصة جديدة: نظام RAG للاستفتاءات القانونية', at: '2026-12-20T11:42:00+03:00', result: 'تم تسجيل الفرصة', status: 'success', taskRef: 'task-104' },
    { id: 'act-02', agentId: 'agent-07', type: 'كتابة عرض', detail: 'نسخة نهائية لعرض مشروع RAG', at: '2026-12-20T10:12:00+03:00', result: 'أُرسل لصندوق الموافقات', status: 'warning', taskRef: 'task-101' },
    { id: 'act-03', agentId: 'agent-09', type: 'مراجعة جودة', detail: 'تقييم عرض prop-01', at: '2026-12-20T10:02:00+03:00', result: 'النتيجة 9.1/10', status: 'success', taskRef: 'task-101' },
    { id: 'act-04', agentId: 'agent-11', type: 'رسالة عميل', detail: 'استفسار عن تعديل نطاق التسليم', at: '2026-12-20T08:55:00+03:00', result: 'طُلب اعتماد الرد', status: 'warning', taskRef: 'task-098' },
    { id: 'act-05', agentId: 'agent-01', type: 'توزيع مهام', detail: 'جدولة مهام اليوم على 12 موظفاً', at: '2026-12-20T08:30:00+03:00', result: 'اكتمل التوزيع', status: 'success', taskRef: 'task-090' },
    { id: 'act-06', agentId: 'agent-06', type: 'تحليل سوق', detail: 'مقارنة أسعار مشاريع تحليل البيانات', at: '2026-12-19T16:10:00+03:00', result: 'تقرير جاهز', status: 'success', taskRef: 'task-088' },
    { id: 'act-07', agentId: 'agent-12', type: 'متابعة عرض', detail: 'متابعة العرض prop-05', at: '2026-12-19T14:20:00+03:00', result: 'بانتظار رد العميل', status: 'warning', taskRef: 'task-085' },
    { id: 'act-08', agentId: 'agent-16', type: 'إيقاف موظف', detail: 'إيقاف مراجع التسليم النهائي', at: '2026-12-19T11:05:00+03:00', result: 'متوقف يدوياً', status: 'error', taskRef: 'task-081' },
    { id: 'act-09', agentId: 'agent-05', type: 'تحقق من فرصة', detail: 'التحقق من رابط opp-07', at: '2026-12-19T09:35:00+03:00', result: 'تعذر تأكيد الحالة', status: 'error', taskRef: 'task-079' },
    { id: 'act-10', agentId: 'agent-13', type: 'بدء مشروع', detail: 'مشروع Egyptian Law RAG', at: '2026-12-18T13:40:00+03:00', result: 'خطة التنفيذ جاهزة', status: 'success', taskRef: 'task-075' },
    { id: 'act-11', agentId: 'agent-15', type: 'تنبيه موعد', detail: 'تسليم مشروع تحليل البيانات خلال 48 ساعة', at: '2026-12-18T10:15:00+03:00', result: 'تنبيه مُرسل للمالك', status: 'warning', taskRef: 'task-072' },
    { id: 'act-12', agentId: 'agent-14', type: 'تسجيل إيراد', detail: 'دفعة مستلمة من مشروع RAG', at: '2026-12-17T15:30:00+03:00', result: '4,800 ر.س فعلية', status: 'success', taskRef: 'task-068' },
    { id: 'act-13', agentId: 'agent-03', type: 'مراجعة صلاحيات', detail: 'فحص صلاحيات الوكلاء الستة عشر', at: '2026-12-17T11:20:00+03:00', result: 'لا تجاوزات', status: 'success', taskRef: 'task-064' },
    { id: 'act-14', agentId: 'agent-10', type: 'تحديث بورتفوليو', detail: 'إضافة مشروع معتمد للبورتفوليو', at: '2026-12-16T14:05:00+03:00', result: 'تم بعد موافقة المالك', status: 'success', taskRef: 'task-060' }
  ];

  var notifications = [
    { id: 'ntf-01', type: 'approval', title: 'عرض جديد يحتاج موافقتك', detail: 'prop-01 — نظام RAG للاستفتاءات القانونية', at: '2026-12-20T10:12:00+03:00', read: false },
    { id: 'ntf-02', type: 'approval', title: 'طلب اعتماد سعر', detail: 'prop-02 — نظام إدارة مكتب محاماة', at: '2026-12-20T09:40:00+03:00', read: false },
    { id: 'ntf-03', type: 'opportunity', title: 'فرصة جديدة مكتشفة', detail: 'لوحة Power BI لتحليل المبيعات', at: '2026-12-20T11:42:00+03:00', read: false },
    { id: 'ntf-04', type: 'deadline', title: 'موعد تسليم قريب', detail: 'مشروع تحليل البيانات — خلال 48 ساعة', at: '2026-12-19T10:15:00+03:00', read: false },
    { id: 'ntf-05', type: 'error', title: 'فشل مهمة تحقق', detail: 'تعذر تأكيد حالة opp-07', at: '2026-12-19T09:35:00+03:00', read: true },
    { id: 'ntf-06', type: 'message', title: 'رسالة من عميل', detail: 'استفسار عن تعديل نطاق التسليم', at: '2026-12-20T08:55:00+03:00', read: false },
    { id: 'ntf-07', type: 'project', title: 'اكتمال مشروع', detail: 'تحليل بيانات المستودع — تم التسليم', at: '2026-12-16T15:45:00+03:00', read: true }
  ];

  var integrations = [
    { id: 'int-01', name: 'Muse AI', type: 'نموذج ذكاء اصطناعي', status: 'untested', lastTest: null, note: 'لم يتم اختبار الاتصال — لا يُعرض كمتصل.' },
    { id: 'int-02', name: 'n8n', type: 'أتمتة workflows', status: 'untested', lastTest: null, note: 'لا يوجد اتصال مُثبت.' },
    { id: 'int-03', name: 'PostgreSQL', type: 'قاعدة بيانات', status: 'untested', lastTest: null, note: 'لا يوجد اتصال مُثبت فيDemo.' },
    { id: 'int-04', name: 'AI Model Providers', type: 'مزودو نماذج', status: 'untested', lastTest: null, note: 'المفاتيح غير محفوظة في الواجهة.' },
    { id: 'int-05', name: 'Freelance Platforms', type: 'منصات العمل الحر', status: 'untested', lastTest: null, note: 'نفذلي / أريد / خمسات — بحث فقط حسب الأذونات.' },
    { id: 'int-06', name: 'Email Service', type: 'البريد', status: 'untested', lastTest: null, note: 'لا يوجد اتصال مُثبت.' },
    { id: 'int-07', name: 'Notification Service', type: 'التنبيهات', status: 'untested', lastTest: null, note: 'لا يوجد اتصال مُثبت.' }
  ];

  var deadlines = [
    { id: 'dl-01', project: 'Egyptian Law RAG', client: 'مكتب محاماة', due: '2026-12-22', progress: 72, status: 'on_track' },
    { id: 'dl-02', project: 'لوحة Power BI', client: 'شركة تجارية', due: '2026-12-24', progress: 45, status: 'on_track' },
    { id: 'dl-03', project: 'تحليل نصوص قانونية', client: 'مكتب محاماة', due: '2026-12-25', progress: 88, status: 'at_risk' },
    { id: 'dl-04', project: 'نظام إدارة مكتب محاماة', client: 'مكتب محاماة', due: '2026-12-28', progress: 12, status: 'on_track' }
  ];

  var clients = [
    { id: 'cli-01', name: 'مكتب محاماة', platform: 'نفذلي', activeProjects: 2, revenue: 4800, relationship: 'نشط' },
    { id: 'cli-02', name: 'شركة لوجستيات', platform: 'أريد', activeProjects: 1, revenue: 3300, relationship: 'نشط' },
    { id: 'cli-03', name: 'شركة تجارية', platform: 'أريد', activeProjects: 1, revenue: 0, relationship: 'تفاوض' },
    { id: 'cli-04', name: 'متجر إلكتروني', platform: 'نفذلي', activeProjects: 0, revenue: 0, relationship: 'عرض مرسل' },
    { id: 'cli-05', name: 'شركة برمجيات', platform: 'خمسات', activeProjects: 0, revenue: 1250, relationship: 'منتهي' },
    { id: 'cli-06', name: 'شركة تسويق', platform: 'خمسات', activeProjects: 1, revenue: 650, relationship: 'نشط' }
  ];

  var projects = [
    { id: 'prj-01', name: 'Egyptian Law RAG', clientId: 'cli-01', managerId: 'agent-13', value: 4800, progress: 72, status: 'active' },
    { id: 'prj-02', name: 'لوحة Power BI للمبيعات', clientId: 'cli-03', managerId: 'agent-13', value: 2900, progress: 45, status: 'active' },
    { id: 'prj-03', name: 'تحليل نصوص قانونية', clientId: 'cli-01', managerId: 'agent-06', value: 4800, progress: 88, status: 'active' },
    { id: 'prj-04', name: 'مخطط بيانات المستودع', clientId: 'cli-02', managerId: 'agent-13', value: 3300, progress: 100, status: 'delivered' },
    { id: 'prj-05', name: 'هجرة قاعدة بيانات', clientId: 'cli-05', managerId: 'agent-13', value: 1250, progress: 100, status: 'delivered' }
  ];

  function sliceDays(days) {
    return daily.slice(Math.max(0, daily.length - days));
  }

  function sum(rows, field) {
    return rows.reduce(function (acc, row) { return acc + (row[field] || 0); }, 0);
  }

  function percent(current, previous) {
    if (!previous) return null;
    return Math.round(((current - previous) / previous) * 100);
  }

  function kpi(id, label, value, display, icon, tone, current, previous, note) {
    return {
      id: id, label: label, value: value, display: display, icon: icon, tone: tone,
      delta: percent(current, previous), source: SOURCE, note: note
    };
  }

  var money = function (n) {
    return new Intl.NumberFormat(HQ.config.locale, { numberingSystem: 'latn' }).format(Math.round(n)) + ' ' + HQ.config.currency;
  };
  var num = function (n) {
    return new Intl.NumberFormat(HQ.config.locale, { numberingSystem: 'latn' }).format(n);
  };

  HQ.data = {
    source: SOURCE,
    generatedAt: HQ.config.referenceDate,
    daily: daily,
    employees: employees,
    departments: departments,
    hqAreas: hqAreas,
    opportunities: opportunities,
    proposals: proposals,
    approvals: approvals,
    activities: activities,
    notifications: notifications,
    integrations: integrations,
    deadlines: deadlines,
    clients: clients,
    projects: projects
  };

  HQ.selectors = {
    money: money,
    num: num,
    periodConfig: function (key) {
      return HQ.config.periods.filter(function (p) { return p.key === key; })[0] || HQ.config.periods[1];
    },
    employeeById: function (id) {
      return employees.filter(function (e) { return e.id === id; })[0] || null;
    },
    departmentById: function (id) {
      return departments.filter(function (d) { return d.id === id; })[0] || null;
    },
    statusCounts: function () {
      var counts = { active: 0, working: 0, idle: 0, waiting: 0, paused: 0, error: 0 };
      employees.forEach(function (e) { if (counts[e.status] !== undefined) counts[e.status]++; });
      return counts;
    },
    pendingApprovals: function () {
      return approvals.filter(function (a) { return a.status === 'pending'; });
    },
    unreadNotifications: function (list) {
      return (list || notifications).filter(function (n) { return !n.read; }).length;
    },
    activeEmployees: function () {
      return employees.filter(function (e) { return e.status === 'active' || e.status === 'working'; }).length;
    },
    runningTasks: function () {
      return employees.filter(function (e) { return e.status === 'working'; }).length;
    },
    chart: function (periodKey) {
      var cfg = HQ.selectors.periodConfig(periodKey);
      var rows = sliceDays(cfg.days);
      var labels = rows.map(function (r) { return r.date.slice(5).replace('-', '/'); });
      return {
        labels: labels,
        opportunities: rows.map(function (r) { return r.opportunities; }),
        revenue: rows.map(function (r) { return r.revenue; }),
        expenses: rows.map(function (r) { return r.expenses; }),
        acceptance: rows.map(function (r) {
          return r.proposalsSubmitted ? Math.round((r.proposalsAccepted / r.proposalsSubmitted) * 100) : 0;
        }),
        performance: employees.slice().sort(function (a, b) { return b.performance - a.performance; }).slice(0, 6).map(function (e) {
          return { label: e.name, value: e.performance };
        })
      };
    },
    totals: function (periodKey) {
      var cfg = HQ.selectors.periodConfig(periodKey);
      var current = sliceDays(cfg.days);
      var previous = daily.slice(Math.max(0, daily.length - cfg.days * 2), Math.max(0, daily.length - cfg.days));
      return {
        cfg: cfg,
        current: current,
        previous: previous,
        opportunities: sum(current, 'opportunities'),
        qualified: sum(current, 'qualified'),
        written: sum(current, 'proposalsWritten'),
        awaiting: sum(current, 'proposalsAwaiting'),
        submitted: sum(current, 'proposalsSubmitted'),
        revenue: sum(current, 'revenue'),
        expenses: sum(current, 'expenses'),
        aiCost: Math.round(sum(current, 'aiCost')),
        aiCalls: sum(current, 'aiCalls'),
        completed: sum(current, 'tasksCompleted'),
        failed: sum(current, 'tasksFailed')
      };
    },
    dashboard: function (periodKey, notificationList) {
      var t = HQ.selectors.totals(periodKey);
      var p = t.previous;
      var net = t.revenue - t.expenses;
      var prevNet = sum(p, 'revenue') - sum(p, 'expenses');
      var operating = t.expenses + t.aiCost;
      var prevOperating = sum(p, 'expenses') + Math.round(sum(p, 'aiCost'));
      var periodNote = t.cfg.label + ' · المصدر: ' + SOURCE;

      return {
        meta: {
          period: t.cfg,
          source: SOURCE,
          generatedAt: HQ.config.referenceDate,
          note: periodNote
        },
        kpis: [
          kpi('opportunities', 'فرص مكتشفة', t.opportunities, num(t.opportunities), 'radar', 'blue', t.opportunities, sum(p, 'opportunities'), periodNote),
          kpi('qualified', 'فرص مؤهلة', t.qualified, num(t.qualified), 'check', 'teal', t.qualified, sum(p, 'qualified'), periodNote),
          kpi('written', 'عروض مكتوبة', t.written, num(t.written), 'file', 'violet', t.written, sum(p, 'proposalsWritten'), periodNote),
          kpi('awaiting', 'عروض تنتظر موافقة', proposals.filter(function (x) { return x.status === 'Awaiting Owner Approval'; }).length, num(proposals.filter(function (x) { return x.status === 'Awaiting Owner Approval'; }).length), 'stamp', 'warning', t.awaiting, sum(p, 'proposalsAwaiting'), 'الحالة الحالية · ' + SOURCE),
          kpi('submitted', 'عروض تم إرسالها', t.submitted, num(t.submitted), 'send', 'blue', t.submitted, sum(p, 'proposalsSubmitted'), periodNote),
          kpi('clients', 'العملاء الحاليون', clients.length, num(clients.length), 'contact', 'teal', clients.length, null, 'الوضع الحالي · ' + SOURCE),
          kpi('projects', 'مشروعات نشطة', projects.filter(function (x) { return x.status === 'active'; }).length, num(projects.filter(function (x) { return x.status === 'active'; }).length), 'briefcase', 'violet', projects.filter(function (x) { return x.status === 'active'; }).length, null, 'الوضع الحالي · ' + SOURCE),
          kpi('revenue', 'إجمالي الإيرادات', t.revenue, money(t.revenue), 'wallet', 'success', t.revenue, sum(p, 'revenue'), 'إيرادات فعلية مسجلة · ' + SOURCE),
          kpi('expenses', 'المصروفات', t.expenses, money(t.expenses), 'receipt', 'warning', t.expenses, sum(p, 'expenses'), periodNote),
          kpi('profit', 'صافي الربح', net, money(net), 'chart', net >= 0 ? 'success' : 'danger', net, prevNet, periodNote),
          kpi('ai', 'استهلاك الذكاء الاصطناعي', t.aiCost, money(t.aiCost) + ' ≈', 'sparkles', 'violet', t.aiCost, Math.round(sum(p, 'aiCost')), 'تكلفة تقديرية · ' + SOURCE),
          kpi('operating', 'التكلفة التشغيلية', operating, money(operating), 'layers', 'blue', operating, prevOperating, 'مصروفات + تكلفة AI التقديرية · ' + SOURCE)
        ],
        statuses: HQ.selectors.statusCounts(),
        activities: activities,
        approvals: HQ.selectors.pendingApprovals(),
        notifications: notificationList || notifications,
        deadlines: deadlines,
        chart: HQ.selectors.chart(periodKey),
        totals: t
      };
    }
  };
})();
