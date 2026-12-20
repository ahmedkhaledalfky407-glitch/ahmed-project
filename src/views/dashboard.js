(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};
  var u = HQ.ui;
  var ch = HQ.charts;

  var ACTIVITY_ICON = {
    'اكتشاف فرصة': 'radar', 'كتابة عرض': 'file', 'مراجعة جودة': 'check',
    'رسالة عميل': 'contact', 'توزيع مهام': 'users', 'تحليل سوق': 'chart',
    'متابعة عرض': 'send', 'إيقاف موظف': 'lock', 'تحقق من فرصة': 'shield',
    'بدء مشروع': 'briefcase', 'تنبيه موعد': 'clock', 'تسجيل إيراد': 'wallet',
    'مراجعة صلاحيات': 'shield', 'تحديث بورتفوليو': 'sparkles'
  };

  function kpiHTML(k) {
    return '<article class="kpi" data-tone="' + k.tone + '">' +
      '<div class="kpi__top">' +
        '<span class="kpi__icon">' + u.icon(k.icon) + '</span>' +
        u.delta(k.delta) +
      '</div>' +
      '<div class="kpi__label">' + u.escapeHtml(k.label) + '</div>' +
      '<div class="kpi__value">' + u.escapeHtml(k.display) + '</div>' +
      '<div class="kpi__foot"><span class="kpi__source">' + u.escapeHtml(k.note) + '</span></div>' +
      '</article>';
  }

  function statusTiles(counts) {
    return Object.keys(HQ.config.statusMap).map(function (key) {
      var s = HQ.config.statusMap[key];
      return '<button type="button" class="status-tile" data-tone="' + s.tone + '" data-action="open-status" data-status="' + key + '">' +
        '<span class="status status--' + s.tone + '"><i class="dot"></i>' + u.escapeHtml(s.label) + '</span>' +
        '<div class="status-tile__num">' + counts[key] + '</div>' +
        '<div class="status-tile__label">موظف</div>' +
        '<div class="status-tile__hint">اضغط لعرض القائمة</div>' +
        '</button>';
    }).join('');
  }

  function filteredActivities(activities, filter, query) {
    var q = (query || '').trim();
    return activities.filter(function (a) {
      var tone = a.status === 'success' ? 'success' : (a.status === 'warning' ? 'warning' : 'danger');
      var byFilter = filter === 'all' || tone === filter;
      if (!byFilter || !q) return byFilter;
      var agent = HQ.selectors.employeeById(a.agentId);
      return (a.detail + ' ' + a.type + ' ' + a.result + ' ' + (agent ? agent.name : '')).indexOf(q) > -1;
    });
  }

  function activityListHTML(activities) {
    if (!activities.length) return u.empty('لا توجد أحداث مطابقة', 'جرّب تغيير الفلتر أو كلمة البحث.');
    return activities.map(function (a) {
      var agent = HQ.selectors.employeeById(a.agentId);
      var tone = a.status === 'success' ? 'success' : (a.status === 'warning' ? 'warning' : 'danger');
      return '<div class="activity-item" data-tone="' + tone + '">' +
        '<span class="activity-item__rail"><span class="activity-item__dot">' + u.icon(ACTIVITY_ICON[a.type] || 'activity') + '</span></span>' +
        '<div class="activity-item__body">' +
          '<div class="activity-item__line">' +
            '<span class="activity-item__title">' + u.escapeHtml(a.type) + ' — ' + u.escapeHtml(agent ? agent.name : 'النظام') + '</span>' +
            '<span class="activity-item__time">' + u.escapeHtml(u.relativeTime(a.at)) + '</span>' +
          '</div>' +
          '<div class="activity-item__detail">' + u.escapeHtml(a.detail) + '</div>' +
          '<div class="activity-item__result">' + u.statusPill(a.status === 'success' ? 'active' : (a.status === 'warning' ? 'waiting' : 'error')) + ' ' + u.escapeHtml(a.result) + ' · ' + u.escapeHtml(a.taskRef) + '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function approvalsHTML(approvals) {
    if (!approvals.length) return u.empty('لا توجد موافقات معلقة', 'كل القرارات تمت مراجعتها.');
    return '<div class="mini-list">' + approvals.slice(0, 4).map(function (a) {
      var agent = HQ.selectors.employeeById(a.agentId);
      return '<div class="mini-item mini-item--click" data-tone="warning" data-action="open-approval" data-id="' + a.id + '" role="button" tabindex="0">' +
        '<span class="mini-item__icon">' + u.icon('stamp') + '</span>' +
        '<div style="min-width:0">' +
          '<div class="mini-item__title">' + u.escapeHtml(a.type) + '</div>' +
          '<div class="mini-item__detail">' + u.escapeHtml(a.subject) + ' — ' + u.escapeHtml(agent ? agent.name : '') + '</div>' +
          '<div class="mini-item__meta">' + u.escapeHtml(u.relativeTime(a.createdAt)) + ' · ' + (a.amount ? u.escapeHtml(HQ.selectors.money(a.amount)) : 'بدون مبلغ') + '</div>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function deadlinesHTML(deadlines) {
    return '<div class="mini-list">' + deadlines.slice(0, 4).map(function (d) {
      var tone = d.status === 'at_risk' ? 'warning' : 'teal';
      return '<div class="mini-item" data-tone="' + tone + '">' +
        '<span class="mini-item__icon">' + u.icon('clock') + '</span>' +
        '<div style="flex:1;min-width:0">' +
          '<div class="mini-item__title">' + u.escapeHtml(d.project) + '</div>' +
          '<div class="mini-item__detail">' + u.escapeHtml(d.client) + ' · تسليم ' + u.escapeHtml(u.formatDate(d.due)) + '</div>' +
          '<div style="margin-top:6px">' + u.progress(d.progress, d.status === 'at_risk' ? 'warning' : 'teal') + '</div>' +
        '</div>' +
        '<strong style="font-size:11px">' + d.progress + '%</strong>' +
      '</div>';
    }).join('') + '</div>';
  }

  function budgetHTML(employees) {
    var rows = employees.slice().sort(function (a, b) { return (b.spent / b.budgetMonthly) - (a.spent / a.budgetMonthly); }).slice(0, 5).map(function (e) {
      var pct = Math.round((e.spent / e.budgetMonthly) * 100);
      return { label: e.name, value: pct };
    });
    return ch.barRows(rows);
  }

  function render(state) {
    var d = HQ.selectors.dashboard(state.period, state.notifications);
    var cfg = d.meta.period;
    var acceptance = d.chart.acceptance.length
      ? Math.round(d.chart.acceptance.reduce(function (a, b) { return a + b; }, 0) / d.chart.acceptance.length)
      : 0;
    var activities = filteredActivities(d.activities, state.activityFilter, state.activityQuery);
    var filterChips = [
      { key: 'all', label: 'الكل' },
      { key: 'success', label: 'ناجح' },
      { key: 'warning', label: 'قيد الانتظار' },
      { key: 'danger', label: 'أخطاء' }
    ].map(function (f) {
      return '<button type="button" class="chip' + (state.activityFilter === f.key ? ' is-active' : '') + '" data-action="activity-filter" data-filter="' + f.key + '">' + f.label + '</button>';
    }).join('');

    return '<div class="section-head">' +
        '<div><span class="eyebrow">لوحة التحكم التنفيذية</span>' +
        '<h2>نظرة على الشركة اليوم</h2>' +
        '<p>' + u.escapeHtml(cfg.label) + ' · المصدر: <strong>' + u.escapeHtml(d.meta.source) + '</strong> · المرجع الزمني ' + u.escapeHtml(u.formatDate(d.meta.generatedAt)) + '</p></div>' +
        '<div style="display:flex;gap:9px;align-items:center;flex-wrap:wrap">' +
          '<div class="chips">' + HQ.config.periods.map(function (p) {
            return '<button type="button" class="chip' + (state.period === p.key ? ' is-active' : '') + '" data-action="set-period" data-period="' + p.key + '">' + p.label + '</button>';
          }).join('') + '</div>' +
          '<button type="button" class="btn" data-action="refresh">' + u.icon('refresh', 'icon--sm') + 'تحديث</button>' +
        '</div>' +
      '</div>' +

      (state.bannerDismissed ? '' :
        '<div class="demo-banner">' + u.icon('alert') +
        '<span><strong>بيانات تجريبية موسومة (Demo Data):</strong> الأرقام والحالات أدناه للعرض فقط، ولا تمثل تشغيلاً حقيقياً أو اتصالاً بأي وكيل أو قاعدة بيانات.</span>' +
        '<button type="button" class="btn btn--ghost" data-action="dismiss-banner">إخفاء</button>' +
        '</div>') +

      '<div class="kpi-grid">' + d.kpis.map(kpiHTML).join('') + '</div>' +

      '<div class="chart-grid">' +
        '<section class="card chart-card">' +
          '<div class="card__head"><div><h3>تطور الفرص المكتشفة</h3><p>عدد الفرص يومياً خلال ' + u.escapeHtml(cfg.label) + '</p></div>' +
          '<span class="chart-legend" style="color:var(--primary)"><i></i>فرص</span></div>' +
          '<div class="card__body">' + ch.lineChart(d.chart.opportunities, d.chart.labels, '#3b82f6', 'opp') + '</div>' +
        '</section>' +
        '<section class="card chart-card">' +
          '<div class="card__head"><div><h3>الإيرادات والمصروفات</h3><p>قيم فعلية مسجلة في البيانات التجريبية</p></div>' +
          '<span class="chart-legend"><span style="color:var(--success)"><i></i>إيرادات</span><span style="color:var(--warning)"><i></i>مصروفات</span></span></div>' +
          '<div class="card__body">' + ch.groupedBars(d.chart.revenue, d.chart.expenses, d.chart.labels, '#22c55e', '#f59e0b', 'rev') + '</div>' +
        '</section>' +
      '</div>' +

      '<div class="chart-grid chart-grid--second">' +
        '<section class="card chart-card"><div class="card__head"><div><h3>معدل قبول العروض</h3><p>متوسط ' + u.escapeHtml(cfg.label) + '</p></div></div>' +
          '<div class="card__body">' + ch.donut(acceptance, '#14b8a6') + '</div></section>' +
        '<section class="card chart-card"><div class="card__head"><div><h3>أداء الموظفين</h3><p>أعلى 6 موظفين حسب التقييم</p></div></div>' +
          '<div class="card__body">' + ch.barRows(d.chart.performance) + '</div></section>' +
        '<section class="card chart-card"><div class="card__head"><div><h3>استهلاك الميزانية</h3><p>نسبة المصروف من ميزانية الوكيل</p></div></div>' +
          '<div class="card__body">' + budgetHTML(HQ.data.employees) + '</div></section>' +
      '</div>' +

      '<div class="section-head"><div><h2>حالة الموظفين</h2><p>16 وكيلاً — اضغط على أي حالة لعرض الموظفين</p></div></div>' +
      '<div class="status-grid">' + statusTiles(d.statuses) + '</div>' +

      '<div class="bottom-grid">' +
        '<section class="card">' +
          '<div class="card__head"><div><h3>آخر الأنشطة</h3><p>أحداث الشركة مرتبة بالأحدث</p></div></div>' +
          '<div class="card__body">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">' +
              '<div class="chips">' + filterChips + '</div>' +
              '<label class="field" style="margin:0;flex:1;min-width:160px">' +
                '<input id="activitySearch" type="search" placeholder="ابحث في الأنشطة..." aria-label="ابحث في الأنشطة" autocomplete="off">' +
              '</label>' +
            '</div>' +
            '<div class="activity-list" id="activityList">' + activityListHTML(activities) + '</div>' +
          '</div>' +
        '</section>' +
        '<div style="display:flex;flex-direction:column;gap:16px">' +
          '<section class="card"><div class="card__head"><div><h3>موافقات معلقة</h3><p>' + d.approvals.length + ' قرار بانتظار المالك</p></div>' +
            '<button type="button" class="btn btn--ghost" data-action="navigate" data-id="approvals">الكل</button></div>' +
            '<div class="card__body">' + approvalsHTML(d.approvals) + '</div></section>' +
          '<section class="card"><div class="card__head"><div><h3>أقرب التسليمات</h3><p>جدول التسليمات القادمة — من بيانات Demo</p></div></div>' +
            '<div class="card__body">' + deadlinesHTML(d.deadlines) + '</div></section>' +
        '</div>' +
      '</div>';
  }

  function mount() {
    var input = u.$('#activitySearch');
    if (!input) return;
    input.addEventListener('input', function () {
      var list = u.$('#activityList');
      if (list) list.innerHTML = activityListHTML(filteredActivities(HQ.data.activities, HQ.store.state.activityFilter, input.value));
    });
  }

  HQ.views = HQ.views || {};
  HQ.views.dashboard = { render: render, mount: mount, activityListHTML: activityListHTML };
})();
