(function () {
  'use strict';

  var HQ = window.HQ;
  var u = HQ.ui;
  var view = u.$('#view');
  var drawer = u.$('#drawer');
  var drawerOverlay = u.$('#drawerOverlay');
  var loading = true;
  var lastRoute = null;

  function renderView() {
    var state = HQ.store.state;
    if (HQ.hq3d && HQ.hq3d.isMounted()) HQ.hq3d.unmount();
    if (lastRoute !== state.route) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      lastRoute = state.route;
    }
    if (state.route === 'overview') {
      view.innerHTML = HQ.views.dashboard.render(state);
      HQ.views.dashboard.mount();
    } else if (state.route === 'hq') {
      view.innerHTML = HQ.views.hq.render(state);
      HQ.views.hq.mount();
    } else {
      view.innerHTML = HQ.views.roadmap.render(state);
    }
  }

  function renderDrawer() {
    var state = HQ.store.state;
    drawer.innerHTML = HQ.drawers.render(state);
    var open = !!state.drawer;
    drawer.classList.toggle('is-open', open);
    drawerOverlay.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  var VIEW_INDEPENDENT_ACTIONS = [
    'OPEN_DRAWER', 'CLOSE_DRAWER', 'MARK_READ', 'MARK_ALL_READ',
    'TOGGLE_SIDEBAR', 'TOGGLE_MOBILE_NAV'
  ];

  function renderAll(state, action) {
    state = state || HQ.store.state;
    HQ.layout.render(state);

    if (loading) {
      view.innerHTML = '<div class="section-head"><div><span class="eyebrow">لوحة التحكم التنفيذية</span><h2>جارٍ تحميل العرض...</h2></div></div>' +
        '<div class="kpi-grid">' + u.skeleton(12) + '</div>' +
        '<div class="chart-grid">' + u.skeleton(2) + '</div>';
    } else {
      var handledIn3D = action === 'HQ_FILTER' && state.route === 'hq' &&
        (state.hqMode || '3d') === '3d' && HQ.hq3d && HQ.hq3d.isMounted();
      if (handledIn3D) {
        HQ.hq3d.applyFilter(state.hqFilter);
        HQ.views.hq.updateFilterChips(state.hqFilter);
      } else if (!action || VIEW_INDEPENDENT_ACTIONS.indexOf(action) === -1) {
        renderView();
      }
    }
    renderDrawer();
  }

  function handleAction(el) {
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id');
    switch (action) {
      case 'navigate':
        HQ.router.go(id);
        break;
      case 'toggle-sidebar':
        HQ.store.dispatch('TOGGLE_SIDEBAR');
        break;
      case 'toggle-mobile-nav':
        HQ.store.dispatch('TOGGLE_MOBILE_NAV');
        break;
      case 'set-period':
        HQ.store.dispatch('SET_PERIOD', el.getAttribute('data-period'));
        break;
      case 'hq-filter':
        HQ.store.dispatch('HQ_FILTER', el.getAttribute('data-filter'));
        break;
      case 'hq-mode':
        HQ.store.dispatch('HQ_MODE', el.getAttribute('data-mode'));
        break;
      case 'hq3d-reset':
        if (HQ.hq3d && HQ.hq3d.isMounted()) HQ.hq3d.resetCamera();
        break;
      case 'hq3d-zoom-in':
        if (HQ.hq3d && HQ.hq3d.isMounted()) HQ.hq3d.zoomBy(-4);
        break;
      case 'hq3d-zoom-out':
        if (HQ.hq3d && HQ.hq3d.isMounted()) HQ.hq3d.zoomBy(4);
        break;
      case 'refresh':
        u.toast('تم تحديث العرض من بيانات Demo — لا يوجد اتصال بخلفية.', 'success');
        renderAll();
        break;
      case 'dismiss-banner':
        HQ.store.dispatch('DISMISS_BANNER');
        break;
      case 'activity-filter':
        HQ.store.dispatch('SET_ACTIVITY_FILTER', el.getAttribute('data-filter'));
        break;
      case 'open-status':
        HQ.store.dispatch('OPEN_DRAWER', { type: 'status', status: el.getAttribute('data-status') });
        break;
      case 'open-notifications':
        HQ.store.dispatch('OPEN_DRAWER', { type: 'notifications' });
        break;
      case 'open-approvals':
        HQ.store.dispatch('OPEN_DRAWER', { type: 'approvals' });
        break;
      case 'open-approval':
        HQ.store.dispatch('OPEN_DRAWER', { type: 'approval', id: id });
        break;
      case 'open-employee':
        HQ.store.dispatch('OPEN_DRAWER', { type: 'employee', id: id });
        break;
      case 'open-area':
        HQ.store.dispatch('OPEN_DRAWER', { type: 'area', id: id });
        break;
      case 'open-system-status':
        HQ.store.dispatch('OPEN_DRAWER', { type: 'system' });
        break;
      case 'close-drawer':
        HQ.store.dispatch('CLOSE_DRAWER');
        break;
      case 'mark-read':
        HQ.store.dispatch('MARK_READ', id);
        HQ.api.markNotificationRead(id).catch(function () {});
        break;
      case 'mark-all-read':
        HQ.store.dispatch('MARK_ALL_READ');
        u.toast('تم تحديد الإشعارات كمقروءة في الواجهة (Demo).', 'success');
        break;
      default:
        break;
    }
  }

  document.addEventListener('click', function (event) {
    var el = event.target.closest ? event.target.closest('[data-action]') : null;
    if (el && !el.disabled) {
      event.preventDefault();
      handleAction(el);
      return;
    }
    if (event.target === drawerOverlay) {
      HQ.store.dispatch('CLOSE_DRAWER');
      HQ.store.dispatch('TOGGLE_MOBILE_NAV');
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (HQ.store.state.drawer) HQ.store.dispatch('CLOSE_DRAWER');
      else if (HQ.store.state.mobileNavOpen) HQ.store.dispatch('TOGGLE_MOBILE_NAV');
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches && event.target.matches('[role="button"][data-action]')) {
      event.preventDefault();
      handleAction(event.target);
    }
  });

  window.addEventListener('resize', function () { HQ.layout.render(HQ.store.state); });

  HQ.store.subscribe(renderAll);
  HQ.router.init();
  renderAll();

  window.setTimeout(function () {
    loading = false;
    renderAll();
  }, 320);
})();
