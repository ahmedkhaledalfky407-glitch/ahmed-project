(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};

  var state = {
    route: 'overview',
    sidebarCollapsed: false,
    mobileNavOpen: false,
    period: '30d',
    hqFilter: 'all',
    hqMode: '3d',
    notifications: HQ.data.notifications.map(function (n) { return Object.assign({}, n); }),
    drawer: null,
    activityFilter: 'all',
    activityQuery: '',
    bannerDismissed: false
  };

  var subscribers = [];

  function notify(action, payload) {
    subscribers.forEach(function (fn) { fn(state, action, payload); });
  }

  HQ.store = {
    state: state,
    subscribe: function (fn) { subscribers.push(fn); return function () { subscribers = subscribers.filter(function (x) { return x !== fn; }); }; },
    dispatch: function (action, payload) {
      switch (action) {
        case 'NAVIGATE':
          state.route = payload;
          state.mobileNavOpen = false;
          notify(action, payload);
          break;
        case 'TOGGLE_SIDEBAR':
          state.sidebarCollapsed = !state.sidebarCollapsed;
          notify(action);
          break;
        case 'TOGGLE_MOBILE_NAV':
          state.mobileNavOpen = !state.mobileNavOpen;
          notify(action);
          break;
        case 'SET_PERIOD':
          state.period = payload;
          notify(action, payload);
          break;
        case 'HQ_FILTER':
          state.hqFilter = payload;
          notify(action, payload);
          break;
        case 'HQ_MODE':
          state.hqMode = payload;
          notify(action, payload);
          break;
        case 'MARK_READ':
          state.notifications = state.notifications.map(function (n) {
            return n.id === payload ? Object.assign({}, n, { read: true }) : n;
          });
          notify(action, payload);
          break;
        case 'MARK_ALL_READ':
          state.notifications = state.notifications.map(function (n) { return Object.assign({}, n, { read: true }); });
          notify(action);
          break;
        case 'OPEN_DRAWER':
          state.drawer = payload;
          notify(action, payload);
          break;
        case 'CLOSE_DRAWER':
          state.drawer = null;
          notify(action);
          break;
        case 'SET_ACTIVITY_FILTER':
          state.activityFilter = payload;
          notify(action, payload);
          break;
        case 'SET_ACTIVITY_QUERY':
          state.activityQuery = payload;
          notify(action, payload);
          break;
        case 'DISMISS_BANNER':
          state.bannerDismissed = true;
          notify(action);
          break;
        default:
          break;
      }
    }
  };
})();
