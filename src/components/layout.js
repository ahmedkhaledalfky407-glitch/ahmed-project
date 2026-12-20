(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};
  var u = HQ.ui;

  function sidebarHTML(state) {
    var pending = HQ.selectors.pendingApprovals().length;
    var groups = HQ.config.groups.map(function (group) {
      var items = HQ.config.nav.filter(function (n) { return n.group === group; });
      if (!items.length) return '';
      return '<div class="nav-group">' +
        '<div class="nav-group__label">' + u.escapeHtml(group) + '</div>' +
        items.map(function (item) {
          var badge = item.badgeKey === 'pendingApprovals' && pending
            ? '<span class="nav-item__badge">' + pending + '</span>' : '';
          var phase = !item.ready ? '<span class="nav-item__phase">مرحلة ' + item.phase + '</span>' : '';
          return '<button type="button" class="nav-item' + (state.route === item.id ? ' is-active' : '') + '" ' +
            'data-action="navigate" data-id="' + item.id + '" title="' + u.escapeHtml(item.label) + '" ' +
            'aria-current="' + (state.route === item.id ? 'page' : 'false') + '">' +
            u.icon(item.icon) +
            '<span class="nav-item__label">' + u.escapeHtml(item.label) + '</span>' +
            phase + badge +
            '</button>';
        }).join('') +
        '</div>';
    }).join('');

    return '<div class="sidebar__brand">' +
        '<span class="brand-mark">' + u.icon('building') + '</span>' +
        '<span class="brand-copy"><strong>' + u.escapeHtml(HQ.config.appName) + '</strong>' +
        '<small>' + u.escapeHtml(HQ.config.appNameEn) + '</small></span>' +
      '</div>' +
      '<div class="sidebar__scroll">' + groups + '</div>' +
      '<div class="sidebar__footer">' +
        '<button type="button" class="icon-btn" data-action="toggle-sidebar" aria-label="طي أو توسيع القائمة" title="طي / توسيع">' + u.icon('menu') + '</button>' +
        '<span class="sidebar__footer-copy">واجهة تجريبية<br>غير مرتبطة بخلفية</span>' +
      '</div>';
  }

  function topbarHTML(state) {
    var current = HQ.config.nav.filter(function (n) { return n.id === state.route; })[0] || HQ.config.nav[0];
    var unread = HQ.selectors.unreadNotifications(state.notifications);
    var pending = HQ.selectors.pendingApprovals().length;

    return '<button type="button" class="icon-btn mobile-menu" data-action="toggle-mobile-nav" aria-label="فتح القائمة">' + u.icon('menu') + '</button>' +
      '<div class="topbar__title">' +
        '<strong>' + u.escapeHtml(current.label) + '</strong>' +
        '<small>' + u.escapeHtml(HQ.config.owner) + ' — المدير العام</small>' +
      '</div>' +
      '<div class="topbar__spacer"></div>' +
      '<div class="topbar__stats">' +
        '<span class="top-stat">' + u.icon('users', 'icon--sm') + 'نشط <b>' + HQ.selectors.activeEmployees() + '/' + HQ.data.employees.length + '</b></span>' +
        '<span class="top-stat">' + u.icon('check', 'icon--sm') + 'مهام جارية <b>' + HQ.selectors.runningTasks() + '</b></span>' +
      '</div>' +
      '<span class="system-chip" title="لا يوجد اتصال مُثبت بأي خدمة خلفية">' +
        '<i class="dot"></i>وضع تجريبي <span class="long">— غير متصل بخلفية</span>' +
      '</span>' +
      '<div class="topbar__actions">' +
        '<button type="button" class="icon-btn" data-action="refresh" aria-label="تحديث العرض" title="تحديث العرض">' + u.icon('refresh') + '</button>' +
        '<button type="button" class="icon-btn count-btn" data-action="open-notifications" aria-label="التنبيهات" title="التنبيهات">' +
          u.icon('bell') + '<span class="count-btn__badge"' + (unread ? '' : ' hidden') + '>' + unread + '</span>' +
        '</button>' +
        '<button type="button" class="icon-btn count-btn" data-action="open-approvals" aria-label="الموافقات المعلقة" title="الموافقات المعلقة">' +
          u.icon('stamp') + '<span class="count-btn__badge"' + (pending ? '' : ' hidden') + '>' + pending + '</span>' +
        '</button>' +
        '<button type="button" class="icon-btn" data-action="navigate" data-id="settings" aria-label="الإعدادات السريعة" title="الإعدادات">' + u.icon('settings') + '</button>' +
      '</div>' +
      '<div class="owner-chip">' +
        '<span class="avatar avatar--violet avatar--sm">أ.ف</span>' +
        '<span class="owner-chip__copy"><strong>أحمد خالد الفقي</strong><small>Owner & GM</small></span>' +
      '</div>';
  }

  HQ.layout = {
    render: function (state) {
      var sidebar = u.$('#sidebar');
      var topbar = u.$('#topbar');
      var app = u.$('#app');
      var overlay = u.$('#sidebarOverlay');

      sidebar.innerHTML = sidebarHTML(state);
      sidebar.classList.toggle('is-collapsed', state.sidebarCollapsed && window.innerWidth > 900);
      sidebar.classList.toggle('is-open', state.mobileNavOpen && window.innerWidth <= 900);
      topbar.innerHTML = topbarHTML(state);
      app.classList.toggle('is-collapsed', state.sidebarCollapsed && window.innerWidth > 900);
      overlay.classList.toggle('is-open', state.mobileNavOpen && window.innerWidth <= 900);
    }
  };
})();
