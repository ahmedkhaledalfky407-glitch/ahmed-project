(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};
  var u = HQ.ui;

  // خريطة المقاعد: كل وكيل يجلس في غرفته حسب بيانات Demo.
  // عند الربط بالـ Backend تُقرأ هذه العلاقة من Agent.workspaceId.
  var SEATS = {
    'agent-01': 'area-3',
    'agent-02': 'area-1',
    'agent-03': 'area-11',
    'agent-04': 'area-4',
    'agent-05': 'area-4',
    'agent-06': 'area-5',
    'agent-07': 'area-6',
    'agent-08': 'area-6',
    'agent-09': 'area-12',
    'agent-10': 'area-7',
    'agent-11': 'area-8',
    'agent-12': 'area-8',
    'agent-13': 'area-9',
    'agent-14': 'area-10',
    'agent-15': 'area-9',
    'agent-16': 'area-12'
  };

  var FILTERS = [
    { key: 'all', label: 'كل الموظفين' },
    { key: 'working', label: 'شغّالين الآن' },
    { key: 'active', label: 'نشط' },
    { key: 'stopped', label: 'متوقفين' }
  ];

  function countStatus(list, keys) {
    return list.filter(function (e) { return keys.indexOf(e.status) > -1; }).length;
  }

  function boardHTML() {
    var list = HQ.data.employees;
    var counts = HQ.selectors.statusCounts();
    var activeRooms = HQ.data.hqAreas.filter(function (a) {
      return list.some(function (e) { return SEATS[e.id] === a.id && (e.status === 'working' || e.status === 'active'); });
    }).length;
    var tiles = [
      { label: 'إجمالي الموظفين', value: list.length, hint: 'وكلاء في 6 أقسام', tone: 'blue', icon: 'users' },
      { label: 'شغّالين الآن', value: counts.working, hint: 'ينفّذون مهمة حالياً', tone: 'info', icon: 'sparkles' },
      { label: 'نشط', value: counts.active, hint: 'جاهزون للمهام', tone: 'success', icon: 'check' },
      { label: 'بانتظار موافقة', value: counts.waiting, hint: 'لا يتحركون دون قرارك', tone: 'warning', icon: 'stamp' },
      { label: 'متوقفين', value: counts.paused + counts.error, hint: 'يدوياً أو بسبب خطأ', tone: 'danger', icon: 'lock' },
      { label: 'غرف نشطة', value: activeRooms, hint: 'من أصل ' + HQ.data.hqAreas.length + ' منطقة', tone: 'violet', icon: 'building' }
    ];
    return '<div class="hq-board">' + tiles.map(function (t) {
      return '<div class="hq-board__tile" data-tone="' + t.tone + '">' +
        '<div class="hq-board__label">' + u.escapeHtml(t.label) + '</div>' +
        '<div class="hq-board__value">' + t.value + '</div>' +
        '<div class="hq-board__hint">' + u.escapeHtml(t.hint) + '</div>' +
        '</div>';
    }).join('') + '</div>';
  }

  function workerHTML(e) {
    var s = HQ.config.statusMap[e.status] || { label: e.status, tone: 'neutral' };
    return '<button type="button" class="worker worker--' + e.status + '" data-action="open-employee" data-id="' + e.id + '" ' +
      'title="' + u.escapeHtml(e.name + ' — ' + s.label + ' — ' + e.task) + '" aria-label="' + u.escapeHtml(e.name + '، ' + s.label) + '">' +
      '<span class="worker__scene" data-tone="' + s.tone + '">' +
        '<span class="worker__glow"></span>' +
        '<span class="worker__chair"></span>' +
        '<span class="worker__body">' +
          '<span class="worker__head avatar--' + u.escapeHtml(e.color || 'blue') + '">' + u.escapeHtml(e.initials || '') + '</span>' +
          '<span class="worker__torso"></span>' +
        '</span>' +
        '<span class="worker__badge"></span>' +
        '<span class="worker__desk">' +
          '<span class="worker__monitor"></span>' +
          '<span class="worker__keyboard"></span>' +
          '<span class="worker__mug"></span>' +
        '</span>' +
      '</span>' +
      '<span class="worker__name">' + u.escapeHtml(e.name) + '</span>' +
      '<span class="worker__task">' + u.escapeHtml(e.task) + '</span>' +
      '<span class="worker__state status status--' + s.tone + '"><i class="dot"></i>' + u.escapeHtml(s.label) + '</span>' +
      '</button>';
  }

  function ownerSeatHTML() {
    return '<button type="button" class="worker worker--owner worker--active" data-action="open-system-status" ' +
      'title="مكتب المالك — أحمد خالد الفقي" aria-label="مكتب المالك أحمد خالد الفقي">' +
      '<span class="worker__scene" data-tone="violet">' +
        '<span class="worker__chair"></span>' +
        '<span class="worker__body">' +
          '<span class="worker__head">أ.ف</span>' +
          '<span class="worker__torso"></span>' +
        '</span>' +
        '<span class="worker__desk">' +
          '<span class="worker__monitor"></span>' +
          '<span class="worker__keyboard"></span>' +
          '<span class="worker__mug"></span>' +
        '</span>' +
      '</span>' +
      '<span class="worker__name">أحمد خالد الفقي</span>' +
      '<span class="worker__task">المدير العام — صاحب القرار</span>' +
      '<span class="worker__state status status--success"><i class="dot"></i>المالك</span>' +
      '</button>';
  }

  function roomHTML(area) {
    var people = HQ.data.employees.filter(function (e) { return SEATS[e.id] === area.id; });
    var dep = area.departmentId ? HQ.selectors.departmentById(area.departmentId) : null;
    var manager = dep ? HQ.selectors.employeeById(dep.managerId) : null;
    var working = countStatus(people, ['working', 'active']);
    var tone = dep ? (dep.color || 'blue') : 'violet';

    return '<section class="room" data-tone="' + tone + '">' +
      '<div class="room__head">' +
        '<span class="room__icon">' + u.icon(area.icon) + '</span>' +
        '<span class="room__title"><strong>' + u.escapeHtml(area.name) + '</strong>' +
        '<small>' + u.escapeHtml(dep ? dep.name : 'منطقة مشتركة') + (manager ? ' · ' + u.escapeHtml(manager.name) : '') + '</small></span>' +
        '<span class="room__count">' + people.length + '</span>' +
      '</div>' +
      '<div class="room__floor">' +
        (area.id === 'area-2'
          ? ownerSeatHTML()
          : (people.length
              ? people.map(workerHTML).join('')
              : '<span class="room__empty">لا يوجد مكتب مُخصّص بعد</span>')) +
      '</div>' +
      '<div class="room__foot">' +
        '<span>شغّال / نشط: <b>' + working + ' من ' + people.length + '</b>' +
        (dep ? ' · ميزانية <b>' + HQ.selectors.money(dep.budget) + '</b>' : '') + '</span>' +
        '<button type="button" class="room__open" data-action="open-area" data-id="' + area.id + '">تفاصيل الغرفة ' + u.icon('arrow') + '</button>' +
      '</div>' +
      '</section>';
  }

  function meetingHTML() {
    var approvals = HQ.selectors.pendingApprovals();
    var late = HQ.data.activities.filter(function (a) { return a.status === 'warning' || a.status === 'error'; }).length;
    return '<section class="card">' +
      '<div class="card__head"><div><h3>غرفة الاجتماعات</h3><p>اجتماع الإدارة اليومي — ملخص للمالك</p></div>' +
      u.pill('demo', 'warning') + '</div>' +
      '<div class="card__body">' +
        '<div class="meeting-table"><div><strong>طاولة الإدارة</strong><small>مدير العمليات · 08:30 يومياً</small></div></div>' +
        '<div class="hq-lines">' +
          '<div class="hq-line" data-tone="info"><span class="hq-line__icon">' + u.icon('users') + '</span>' +
            '<div class="hq-line__body"><div class="hq-line__title">توزيع مهام اليوم</div><div class="hq-line__detail">تم جدولة 12 مهمة على الوكلاء</div></div>' + u.statusPill('working') + '</div>' +
          '<div class="hq-line" data-tone="warning"><span class="hq-line__icon">' + u.icon('clock') + '</span>' +
            '<div class="hq-line__body"><div class="hq-line__title">المهام المتأخرة والمعلقة</div><div class="hq-line__detail">' + late + ' حدث يحتاج متابعة</div></div>' + u.pill(late + ' أحداث', 'warning') + '</div>' +
          '<div class="hq-line" data-tone="warning"><span class="hq-line__icon">' + u.icon('stamp') + '</span>' +
            '<div class="hq-line__body"><div class="hq-line__title">القرارات المطلوبة منك</div><div class="hq-line__detail">' + approvals.length + ' موافقات معلقة</div></div>' +
            '<button type="button" class="btn btn--ghost" data-action="open-approvals">عرض</button></div>' +
          '<div class="hq-line" data-tone="teal"><span class="hq-line__icon">' + u.icon('sparkles') + '</span>' +
            '<div class="hq-line__body"><div class="hq-line__title">توصية مدير العمليات</div><div class="hq-line__detail">مراجعة جودة إلزامية لكل عرض قبل الإرسال</div></div></div>' +
        '</div>' +
      '</div></section>';
  }

  function operationsHTML() {
    var untested = HQ.data.integrations.filter(function (i) { return i.status === 'untested'; }).length;
    return '<section class="card">' +
      '<div class="card__head"><div><h3>لوحة التشغيل والطوارئ</h3><p>الحالة الحقيقية للأنظمة في هذا النموذج</p></div>' +
      u.pill('غير متصل', 'neutral') + '</div>' +
      '<div class="card__body">' +
        '<div class="demo-banner" style="margin-bottom:12px">' + u.icon('alert') +
          '<span><strong>المقر المعروض محاكاة بصرية لبيانات Demo.</strong> المجسمات تعكس الحالات الموسومة في البيانات، وليست وكلاء يعملون فعلياً.</span></div>' +
        '<div class="hq-lines">' +
          '<div class="hq-line" data-tone="danger"><span class="hq-line__icon">' + u.icon('lock') + '</span>' +
            '<div class="hq-line__body"><div class="hq-line__title">إيقاف طارئ (Kill Switch)</div><div class="hq-line__detail">لا توجد إجراءات خارجية لتوقيفها في وضع Demo</div></div>' +
            '<button type="button" class="btn" disabled>إيقاف فوري</button></div>' +
          '<div class="hq-line" data-tone="neutral"><span class="hq-line__icon">' + u.icon('plug') + '</span>' +
            '<div class="hq-line__body"><div class="hq-line__title">حالة التكاملات</div><div class="hq-line__detail">' + untested + ' تكامل لم يُختبر — لا يُعرض أي منها Online</div></div>' +
            '<button type="button" class="btn btn--ghost" data-action="open-system-status">فحص</button></div>' +
          '<div class="hq-line" data-tone="violet"><span class="hq-line__icon">' + u.icon('building') + '</span>' +
            '<div class="hq-line__body"><div class="hq-line__title">المناطق والمكاتب</div><div class="hq-line__detail">' + HQ.data.hqAreas.length + ' منطقة · ' + HQ.data.departments.length + ' أقسام · ' + HQ.data.employees.length + ' مكتب</div></div></div>' +
        '</div>' +
        '<div class="hq-legend">' +
          '<span style="color:var(--info)"><i></i>ينفّذ مهمة</span>' +
          '<span style="color:var(--success)"><i></i>نشط</span>' +
          '<span style="color:var(--warning)"><i></i>بانتظار موافقة</span>' +
          '<span style="color:var(--danger)"><i></i>متوقف</span>' +
        '</div>' +
      '</div></section>';
  }

  function render(state) {
    var filter = state.hqFilter || 'all';
    var mode = state.hqMode || '3d';
    var modes = [
      { key: '3d', label: 'مشهد 3D', icon: 'building' },
      { key: '2d', label: 'خريطة 2D', icon: 'grid' }
    ];
    var modeChips = modes.map(function (m) {
      return '<button type="button" class="chip' + (mode === m.key ? ' is-active' : '') + '" data-action="hq-mode" data-mode="' + m.key + '">' +
        u.icon(m.icon, 'icon--sm') + ' ' + m.label + '</button>';
    }).join('');

    var scene = mode === '3d'
      ? '<div class="hq3d" id="hq3dScene">' +
          '<div class="hq3d__toolbar">' +
            '<button type="button" class="btn" data-action="hq3d-reset">' + u.icon('refresh', 'icon--sm') + 'إعادة ضبط الكاميرا</button>' +
            '<button type="button" class="btn" data-action="hq3d-zoom-in" aria-label="تكبير">+</button>' +
            '<button type="button" class="btn" data-action="hq3d-zoom-out" aria-label="تصغير">−</button>' +
          '</div>' +
          '<div class="hq3d__hint">' + u.icon('info') + 'اسحب بالماوس للتدوير · عجلة الفأرة للتقريب · اضغط على أي موظف لفتح ملفه</div>' +
        '</div>'
      : '<div class="hq-map hq-map--' + filter + '">' + HQ.data.hqAreas.map(roomHTML).join('') + '</div>';

    return '<div class="section-head">' +
        '<div><span class="eyebrow">المرحلة السابعة — المقر الافتراضي</span>' +
        '<h2>المقر الافتراضي للشركة</h2>' +
        '<p>مجسمات 3D لموظفين جالسين على مكاتبهم داخل 12 غرفة. الحالة البصرية لكل مجسم مطابقة لحالته في البيانات التجريبية — لا حركة عشوائية.</p></div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
          '<div class="chips">' + modeChips + '</div>' +
          '<div class="chips">' + FILTERS.map(function (f) {
            return '<button type="button" class="chip' + (filter === f.key ? ' is-active' : '') + '" data-action="hq-filter" data-filter="' + f.key + '">' + f.label + '</button>';
          }).join('') + '</div>' +
          '<button type="button" class="btn" data-action="refresh">' + u.icon('refresh', 'icon--sm') + 'تحديث</button>' +
        '</div>' +
      '</div>' +

      (state.bannerDismissed ? '' :
        '<div class="demo-banner">' + u.icon('alert') +
        '<span><strong>بيانات تجريبية موسومة (Demo Data):</strong> المجسمات والمكاتب تمثيل بصري للحالات، وليست وكلاء حقيقيين يعملون على محرك تشغيل.</span>' +
        '<button type="button" class="btn btn--ghost" data-action="dismiss-banner">إخفاء</button></div>') +

      boardHTML() + scene +

      '<div class="hq-bottom">' + meetingHTML() + operationsHTML() + '</div>';
  }

  function mount() {
    if ((HQ.store.state.hqMode || '3d') !== '3d') return;
    var el = document.getElementById('hq3dScene');
    if (!el) return;
    var ok = HQ.hq3d && HQ.hq3d.mount(el);
    if (!ok) {
      el.innerHTML = '<div class="hq3d__fallback">' + u.empty('WebGL غير متاح في هذا المتصفح',
        'استخدم زر «خريطة 2D» لعرض نفس المقر والموظفين على مكاتبهم.') + '</div>';
    } else {
      HQ.hq3d.applyFilter(HQ.store.state.hqFilter || 'all');
    }
  }

  function updateFilterChips(filter) {
    u.$$('[data-action="hq-filter"]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-filter') === filter);
    });
  }

  HQ.views = HQ.views || {};
  HQ.views.hq = { render: render, mount: mount, seats: SEATS, updateFilterChips: updateFilterChips };
})();
