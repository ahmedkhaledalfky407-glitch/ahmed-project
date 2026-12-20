(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};

  // طبقة واحدة للوصول للبيانات. في وضع Demo تُقرأ من الملفات المحلية.
  // عند توفر Backend: اضبط HQ.config.useBackend = true واملأ apiBaseUrl،
  // وستنتقل كل الشاشات إلى الـ APIs الحقيقية بدون تغيير في Views.

  var endpoints = {
    dashboard: '/api/dashboard',
    employees: '/api/agents',
    departments: '/api/departments',
    opportunities: '/api/opportunities',
    proposals: '/api/proposals',
    approvals: '/api/approvals',
    tasks: '/api/tasks',
    activities: '/api/activity-log',
    notifications: '/api/notifications',
    integrations: '/api/integrations',
    finance: '/api/finance',
    settings: '/api/settings'
  };

  function request(path, options) {
    if (!HQ.config.apiBaseUrl) {
      return Promise.reject(new Error('apiBaseUrl غير مضبوط — لا يمكن تنفيذ طلب حقيقي.'));
    }
    return fetch(HQ.config.apiBaseUrl.replace(/\/$/, '') + path, Object.assign({
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }
    }, options || {})).then(function (response) {
      if (!response.ok) throw new Error('فشل الطلب: ' + response.status);
      return response.json();
    });
  }

  HQ.api = {
    mode: function () { return HQ.config.useBackend ? 'live' : 'demo'; },
    endpoints: endpoints,
    getDashboard: function (periodKey, notifications) {
      if (HQ.config.useBackend) {
        return request(endpoints.dashboard + '?period=' + encodeURIComponent(periodKey));
      }
      return Promise.resolve(HQ.selectors.dashboard(periodKey, notifications));
    },
    getEmployees: function () {
      if (HQ.config.useBackend) return request(endpoints.employees);
      return Promise.resolve(HQ.data.employees);
    },
    markNotificationRead: function (id) {
      if (HQ.config.useBackend) {
        return request(endpoints.notifications + '/' + encodeURIComponent(id) + '/read', { method: 'POST' });
      }
      return Promise.resolve({ ok: true, demo: true });
    },
    decideApproval: function (id, decision) {
      // لا توجد موافقة حقيقية في وضع Demo — لا نرسل أي إجراء خارجي.
      if (HQ.config.useBackend) {
        return request(endpoints.approvals + '/' + encodeURIComponent(id) + '/decision', {
          method: 'POST', body: JSON.stringify({ decision: decision })
        });
      }
      return Promise.reject(new Error('القرارات تحتاج Backend — غير متاحة في وضع Demo.'));
    }
  };
})();
