(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};
  var u = HQ.ui;

  function head(title, subtitle) {
    return '<div class="drawer__head"><div><h3>' + u.escapeHtml(title) + '</h3><p>' + u.escapeHtml(subtitle) + '</p></div>' +
      '<button type="button" class="icon-btn" data-action="close-drawer" aria-label="إغلاق">' + u.icon('close') + '</button></div>';
  }

  function note(text, info) {
    return '<div class="note-box' + (info ? ' note-box--info' : '') + '">' + u.icon('info', 'icon--sm') + ' ' + u.escapeHtml(text) + '</div>';
  }

  function notificationsHTML(state) {
    var list = state.notifications.slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    var unread = HQ.selectors.unreadNotifications(list);
    return head('التنبيهات', unread + ' غير مقروء · ' + list.length + ' إشعار') +
      '<div class="drawer__scroll">' +
        '<div style="display:flex;gap:8px;margin-bottom:14px">' +
          '<button type="button" class="btn" data-action="mark-all-read"' + (unread ? '' : ' disabled') + '>تحديد الكل كمقروء</button>' +
        '</div>' +
        (list.length ? '<div class="mini-list">' + list.map(function (n) {
          var tone = n.type === 'approval' ? 'warning' : (n.type === 'error' ? 'danger' : 'teal');
          return '<div class="mini-item" data-tone="' + tone + '" style="' + (n.read ? 'opacity:.55' : '') + '">' +
            '<span class="mini-item__icon">' + u.icon(n.type === 'approval' ? 'stamp' : (n.type === 'error' ? 'alert' : (n.type === 'opportunity' ? 'radar' : 'bell'))) + '</span>' +
            '<div style="flex:1;min-width:0">' +
              '<div class="mini-item__title">' + u.escapeHtml(n.title) + (n.read ? '' : ' <span class="pill pill--warning">جديد</span>') + '</div>' +
              '<div class="mini-item__detail">' + u.escapeHtml(n.detail) + '</div>' +
              '<div class="mini-item__meta">' + u.escapeHtml(u.relativeTime(n.at)) + '</div>' +
            '</div>' +
            (n.read ? '' : '<button type="button" class="btn btn--ghost" data-action="mark-read" data-id="' + n.id + '">قراءة</button>') +
            '</div>';
        }).join('') + '</div>' : u.empty('لا توجد تنبيهات', 'كل شيء مقروء.')) +
        note('وضع Demo: تحديد الإشعار كمقروء يحدث في الواجهة فقط ولا يُحفظ في قاعدة بيانات.') +
      '</div>';
  }

  function approvalsHTML() {
    var list = HQ.selectors.pendingApprovals();
    return head('مركز الموافقات', list.length + ' طلب بانتظار قرار المالك') +
      '<div class="drawer__scroll">' +
        (list.length ? '<div class="mini-list">' + list.map(function (a) {
          var agent = HQ.selectors.employeeById(a.agentId);
          return '<div class="mini-item mini-item--click" data-tone="warning" data-action="open-approval" data-id="' + a.id + '" role="button" tabindex="0">' +
            '<span class="mini-item__icon">' + u.icon('stamp') + '</span>' +
            '<div style="flex:1;min-width:0">' +
              '<div class="mini-item__title">' + u.escapeHtml(a.type) + '</div>' +
              '<div class="mini-item__detail">' + u.escapeHtml(a.subject) + ' — ' + u.escapeHtml(agent ? agent.name : '') + '</div>' +
              '<div class="mini-item__meta">' + u.escapeHtml(u.relativeTime(a.createdAt)) + ' · ' + (a.amount ? HQ.selectors.money(a.amount) : 'بدون مبلغ') + '</div>' +
            '</div>' + u.icon('arrow') +
            '</div>';
        }).join('') + '</div>' : u.empty('لا توجد موافقات معلقة', 'لا توجد قرارات بانتظارك الآن.')) +
        note('لا يمكن اعتماد أو رفض أي إجراء في وضع Demo؛ القرار الحقيقي يجب أن يُنفَّذ على Backend مع ربط بنص الإجراء والمبلغ.') +
      '</div>';
  }

  function approvalDetailHTML(id) {
    var a = HQ.data.approvals.filter(function (x) { return x.id === id; })[0];
    if (!a) return head('طلب موافقة', 'غير موجود') + '<div class="drawer__scroll">' + u.empty('طلب غير موجود', 'قد يكون معرف الطلب خاطئاً.') + '</div>';
    var agent = HQ.selectors.employeeById(a.agentId);
    return head(a.type, a.subject) +
      '<div class="drawer__scroll">' +
        '<div class="detail-grid">' +
          '<div class="detail-box"><small>الموظف مقدم الطلب</small><strong>' + u.escapeHtml(agent ? agent.name : a.agentId) + '</strong></div>' +
          '<div class="detail-box"><small>تاريخ الطلب</small><strong>' + u.escapeHtml(u.formatDate(a.createdAt)) + '</strong></div>' +
          '<div class="detail-box"><small>السبب</small><strong style="font-size:12px">' + u.escapeHtml(a.reason) + '</strong></div>' +
          '<div class="detail-box"><small>الأثر المتوقع</small><strong style="font-size:12px">' + u.escapeHtml(a.impact) + '</strong></div>' +
          '<div class="detail-box detail-box--wide"><small>تفاصيل الإجراء</small><strong style="font-size:12px">' + u.escapeHtml(a.detail) + '</strong></div>' +
          (a.amount ? '<div class="detail-box detail-box--wide"><small>المبلغ المرتبط بالإجراء</small><strong>' + u.escapeHtml(HQ.selectors.money(a.amount)) + '</strong></div>' : '') +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' +
          '<button type="button" class="btn btn--primary" disabled>اعتماد</button>' +
          '<button type="button" class="btn" disabled>رفض</button>' +
          '<button type="button" class="btn" disabled>طلب تعديل</button>' +
          '<button type="button" class="btn" disabled>تأجيل القرار</button>' +
        '</div>' +
        note('الأزرار معطّلة عمداً: تنفيذ القرار يحتاج Backend ويجب أن يكون مرتبطاً بهذا النص بالذات لمنع إعادة استخدام موافقة قديمة.') +
      '</div>';
  }

  function statusHTML(statusKey) {
    var s = HQ.config.statusMap[statusKey] || { label: statusKey, tone: 'neutral' };
    var list = HQ.data.employees.filter(function (e) { return e.status === statusKey; });
    return head('الموظفون — ' + s.label, list.length + ' موظف بهذه الحالة') +
      '<div class="drawer__scroll">' +
        (list.length ? '<div class="mini-list">' + list.map(function (e) {
          var dep = HQ.selectors.departmentById(e.departmentId);
          return '<div class="mini-item mini-item--click" data-action="open-employee" data-id="' + e.id + '" role="button" tabindex="0">' +
            u.avatar(e, true) +
            '<div style="flex:1;min-width:0">' +
              '<div class="mini-item__title">' + u.escapeHtml(e.name) + '</div>' +
              '<div class="mini-item__detail">' + u.escapeHtml(dep ? dep.name : '') + ' · ' + u.escapeHtml(e.task) + '</div>' +
              '<div class="mini-item__meta">آخر نشاط: ' + u.escapeHtml(e.lastActivity) + '</div>' +
            '</div>' + u.icon('arrow') +
            '</div>';
        }).join('') + '</div>' : u.empty('لا يوجد موظفون بهذه الحالة', 'اختر حالة أخرى من لوحة التحكم.')) +
        note('الحالات معروضة من بيانات تجريبية، وليست قراءة من محرك تشغيل فعلي.') +
      '</div>';
  }

  function employeeHTML(id) {
    var e = HQ.selectors.employeeById(id);
    if (!e) return head('ملف الموظف', 'غير موجود') + '<div class="drawer__scroll">' + u.empty('موظف غير موجود', 'تحقق من المعرف.') + '</div>';
    var dep = HQ.selectors.departmentById(e.departmentId);
    var usage = Math.round((e.spent / e.budgetMonthly) * 100);
    var tone = usage >= 85 ? 'danger' : (usage >= 70 ? 'warning' : 'teal');
    return head(e.name, e.roleEn) +
      '<div class="drawer__scroll">' +
        '<div style="display:flex;gap:11px;align-items:center;margin-bottom:14px">' +
          u.avatar(e) +
          '<div>' + u.statusPill(e.status) + '<div style="font-size:11px;color:var(--muted);margin-top:3px">' + u.escapeHtml(dep ? dep.name : '') + '</div></div>' +
        '</div>' +
        '<div class="detail-grid">' +
          '<div class="detail-box"><small>المهمة الحالية</small><strong style="font-size:12px">' + u.escapeHtml(e.task) + '</strong></div>' +
          '<div class="detail-box"><small>آخر نشاط</small><strong style="font-size:12px">' + u.escapeHtml(e.lastActivity) + '</strong></div>' +
          '<div class="detail-box"><small>الأداء</small><strong>' + e.performance + '%</strong></div>' +
          '<div class="detail-box"><small>متوسط زمن التنفيذ</small><strong>' + u.escapeHtml(e.avgTime) + '</strong></div>' +
          '<div class="detail-box"><small>مهام منجزة / فاشلة</small><strong>' + e.completed + ' / ' + e.failed + '</strong></div>' +
          '<div class="detail-box"><small>النموذج المستخدم</small><strong style="font-size:11.5px">' + u.escapeHtml(e.model) + '</strong></div>' +
          '<div class="detail-box"><small>الميزانية الشهرية</small><strong>' + u.escapeHtml(HQ.selectors.money(e.budgetMonthly)) + '</strong></div>' +
          '<div class="detail-box"><small>الاستهلاك الحالي</small><strong>' + u.escapeHtml(HQ.selectors.money(e.spent)) + '</strong></div>' +
          '<div class="detail-box detail-box--wide"><small>الأدوات المتصلة (كما في البيانات التجريبية)</small><strong style="font-size:11.5px">' + e.tools.map(u.escapeHtml).join(' · ') + '</strong></div>' +
        '</div>' +
        '<div style="margin-top:12px"><div class="bar-row__top"><span>نسبة استخدام الميزانية</span><b>' + usage + '%</b></div>' + u.progress(usage, tone) + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' +
          '<button type="button" class="btn btn--primary" disabled>تشغيل</button>' +
          '<button type="button" class="btn" disabled>إيقاف</button>' +
          '<button type="button" class="btn" disabled>إيقاف مؤقت</button>' +
          '<button type="button" class="btn" disabled>إعادة تشغيل</button>' +
          '<button type="button" class="btn" disabled>إرسال تعليمات</button>' +
          '<button type="button" class="btn" disabled>تعديل الصلاحيات</button>' +
        '</div>' +
        note('أزرار التحكم معطّلة عمداً في وضع Demo. التشغيل والإيقاف الحقيقيان يجب أن يغيّرا حالة الوكيل في Agent Runtime ويسجلا الإجراء في سجل النشاط.') +
      '</div>';
  }

  function areaHTML(id) {
    var area = HQ.data.hqAreas.filter(function (a) { return a.id === id; })[0];
    if (!area) return head('الغرفة', 'غير موجودة') + '<div class="drawer__scroll">' + u.empty('غرفة غير موجودة', 'تحقق من المعرف.') + '</div>';
    var seats = (HQ.views.hq && HQ.views.hq.seats) || {};
    var people = HQ.data.employees.filter(function (e) { return seats[e.id] === area.id; });
    var dep = area.departmentId ? HQ.selectors.departmentById(area.departmentId) : null;
    var manager = dep ? HQ.selectors.employeeById(dep.managerId) : null;

    return head(area.name, dep ? dep.name : 'منطقة مشتركة') +
      '<div class="drawer__scroll">' +
        '<div class="detail-grid">' +
          '<div class="detail-box"><small>نوع المنطقة</small><strong style="font-size:12px">' + u.escapeHtml(dep ? 'قسم تابع لـ ' + dep.name : 'استقبال / مكتب إداري') + '</strong></div>' +
          '<div class="detail-box"><small>مدير القسم</small><strong style="font-size:12px">' + u.escapeHtml(manager ? manager.name : '—') + '</strong></div>' +
          '<div class="detail-box"><small>عدد المكاتب</small><strong>' + people.length + '</strong></div>' +
          '<div class="detail-box"><small>ميزانية القسم</small><strong>' + (dep ? u.escapeHtml(HQ.selectors.money(dep.budget)) : '—') + '</strong></div>' +
        '</div>' +
        (area.id === 'area-2'
          ? '<div class="note-box note-box--info">مكتب المالك أحمد خالد الفقي. كل القرارات تعود إليه، ولا يجوز لوكيل تجاوز موافقته.</div>'
          : (people.length
              ? '<div class="mini-list" style="margin-top:14px">' + people.map(function (e) {
                  return '<div class="mini-item mini-item--click" data-action="open-employee" data-id="' + e.id + '" role="button" tabindex="0">' +
                    u.avatar(e, true) +
                    '<div style="flex:1;min-width:0">' +
                      '<div class="mini-item__title">' + u.escapeHtml(e.name) + '</div>' +
                      '<div class="mini-item__detail">' + u.escapeHtml(e.task) + '</div>' +
                      '<div class="mini-item__meta">آخر نشاط: ' + u.escapeHtml(e.lastActivity) + '</div>' +
                    '</div>' + u.icon('arrow') +
                    '</div>';
                }).join('') + '</div>'
              : u.empty('لا يوجد موظفون في هذه الغرفة', 'لم يُخصّص مكتب بعد في بيانات Demo.'))) +
        note('المقاعد والمكاتب تمثيل بصري موسوم كـ Demo Data، وليس اتصالاً بمحرك تشغيل.') +
      '</div>';
  }

  function systemHTML() {
    return head('حالة الأنظمة', 'فحص الخدمات المتصلة') +
      '<div class="drawer__scroll">' +
        '<div class="demo-banner" style="margin-bottom:14px">' + u.icon('alert') +
          '<span><strong>لا توجد خدمات متصلة حالياً.</strong> لا يجوز عرض حالة Online إلا بعد نجاح فحوصات الاتصال الفعلية.</span></div>' +
        '<div class="mini-list">' + HQ.data.integrations.map(function (i) {
          return '<div class="mini-item" data-tone="neutral">' +
            '<span class="mini-item__icon">' + u.icon('plug') + '</span>' +
            '<div style="flex:1;min-width:0">' +
              '<div class="mini-item__title">' + u.escapeHtml(i.name) + '</div>' +
              '<div class="mini-item__detail">' + u.escapeHtml(i.type) + ' · ' + u.escapeHtml(i.note) + '</div>' +
              '<div class="mini-item__meta">آخر اختبار: ' + (i.lastTest ? u.escapeHtml(i.lastTest) : 'لم يُجرَ') + '</div>' +
            '</div>' + u.pill('لم يُختبر', 'neutral') +
            '</div>';
        }).join('') + '</div>' +
        note('طبقة AI Agent Runtime وAdapter Architecture مخططة؛ Muse ليس شرطاً للتشغيل وسيُضاف بعد تكامل موثق.') +
      '</div>';
  }

  HQ.drawers = {
    render: function (state) {
      var d = state.drawer;
      if (!d) return '';
      switch (d.type) {
        case 'notifications': return notificationsHTML(state);
        case 'approvals': return approvalsHTML();
        case 'approval': return approvalDetailHTML(d.id);
        case 'status': return statusHTML(d.status);
        case 'employee': return employeeHTML(d.id);
        case 'area': return areaHTML(d.id);
        case 'system': return systemHTML();
        default: return head('تفاصيل', '') + '<div class="drawer__scroll">' + u.empty('لا توجد تفاصيل', 'أغلق النافذة وحاول مرة أخرى.') + '</div>';
      }
    }
  };
})();
