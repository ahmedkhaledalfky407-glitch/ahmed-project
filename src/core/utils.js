(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};

  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function icon(name, extra) {
    return '<svg class="icon' + (extra ? ' ' + extra : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }

  function relativeTime(iso) {
    var ref = new Date(HQ.config.referenceDate).getTime();
    var t = new Date(iso).getTime();
    var diff = Math.max(0, Math.round((ref - t) / 60000));
    if (diff < 1) return 'الآن';
    if (diff < 60) return 'منذ ' + diff + ' دقيقة';
    var hours = Math.round(diff / 60);
    if (hours < 24) return 'منذ ' + hours + ' ساعة';
    return 'منذ ' + Math.round(hours / 24) + ' يوم';
  }

  function formatDate(iso) {
    var d = new Date(iso);
    return new Intl.DateTimeFormat(HQ.config.locale, {
      numberingSystem: 'latn', day: '2-digit', month: 'short', year: 'numeric'
    }).format(d);
  }

  function pill(label, tone) {
    return '<span class="pill pill--' + escapeHtml(tone || 'neutral') + '">' + escapeHtml(label) + '</span>';
  }

  function statusPill(key, map) {
    var item = (map || HQ.config.statusMap)[key] || { label: key, tone: 'neutral' };
    return '<span class="status status--' + item.tone + '"><i class="dot"></i>' + escapeHtml(item.label) + '</span>';
  }

  function avatar(employee, small) {
    return '<span class="avatar avatar--' + escapeHtml(employee.color || 'blue') + (small ? ' avatar--sm' : '') + '">' +
      escapeHtml(employee.initials || '') + '</span>';
  }

  function progress(value, tone) {
    var v = Math.max(0, Math.min(100, Number(value) || 0));
    return '<div class="progress"><span class="progress__fill progress__fill--' + escapeHtml(tone || 'blue') + '" style="width:' + v + '%"></span></div>';
  }

  function delta(value) {
    if (value === null || value === undefined) return '<span class="delta delta--none">— لا يقارن</span>';
    var sign = value > 0 ? '+' : '';
    var cls = value > 0 ? 'up' : (value < 0 ? 'down' : 'none');
    return '<span class="delta delta--' + cls + '">' + sign + value + '% <small>vs الفترة السابقة</small></span>';
  }

  function toast(message, type) {
    var box = $('#toasts');
    if (!box) return;
    var el = document.createElement('div');
    el.className = 'toast toast--' + (type || 'info');
    el.setAttribute('role', 'status');
    el.innerHTML = icon(type === 'error' ? 'alert' : (type === 'success' ? 'check' : 'info')) + '<span>' + escapeHtml(message) + '</span>';
    box.appendChild(el);
    window.setTimeout(function () {
      el.classList.add('is-out');
      window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 240);
    }, 3200);
  }

  function skeleton(count) {
    var out = '';
    for (var i = 0; i < (count || 4); i++) out += '<div class="skeleton"></div>';
    return out;
  }

  function empty(title, text) {
    return '<div class="empty-state">' + icon('inbox', 'empty-state__icon') +
      '<strong>' + escapeHtml(title) + '</strong><p>' + escapeHtml(text) + '</p></div>';
  }

  HQ.ui = {
    $: $, $$: $$, escapeHtml: escapeHtml, icon: icon, relativeTime: relativeTime,
    formatDate: formatDate, pill: pill, statusPill: statusPill, avatar: avatar,
    progress: progress, delta: delta, toast: toast, skeleton: skeleton, empty: empty
  };
})();
