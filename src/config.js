(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};

  HQ.config = {
    appName: 'شركة الفريلانس',
    appNameEn: 'Freelance Company',
    owner: 'أحمد خالد الفقي',
    mode: 'demo',
    useBackend: false,
    apiBaseUrl: '',
    currency: 'ر.س',
    locale: 'ar-EG',
    referenceDate: '2026-12-20T12:00:00+03:00',
    periods: [
      { key: '7d', label: 'آخر 7 أيام', days: 7 },
      { key: '30d', label: 'آخر 30 يوم', days: 30 },
      { key: '90d', label: 'آخر 90 يوم', days: 90 }
    ],
    nav: [
      { id: 'overview',      label: 'الرئيسية',           icon: 'grid',    group: 'الإدارة', phase: 1, ready: true },
      { id: 'hq',            label: 'المقر الافتراضي',     icon: 'building',group: 'الإدارة', phase: 7, ready: true },
      { id: 'employees',     label: 'الموظفون',           icon: 'users',   group: 'التشغيل', phase: 1, ready: false },
      { id: 'departments',   label: 'الأقسام',            icon: 'sitemap', group: 'التشغيل', phase: 1, ready: false },
      { id: 'opportunities', label: 'الفرص',              icon: 'radar',   group: 'العمل الحر', phase: 3, ready: false },
      { id: 'proposals',     label: 'العروض',             icon: 'file',    group: 'العمل الحر', phase: 4, ready: false },
      { id: 'clients',       label: 'العملاء',            icon: 'contact', group: 'العمل الحر', phase: 5, ready: false },
      { id: 'projects',      label: 'المشروعات',          icon: 'briefcase',group: 'العمل الحر', phase: 5, ready: false },
      { id: 'tasks',         label: 'المهام',             icon: 'check',   group: 'التشغيل', phase: 2, ready: false },
      { id: 'approvals',     label: 'الموافقات',          icon: 'stamp',   group: 'الإدارة', phase: 4, ready: false, badgeKey: 'pendingApprovals' },
      { id: 'finance',       label: 'المالية',            icon: 'wallet',  group: 'الإدارة', phase: 6, ready: false },
      { id: 'analytics',     label: 'التقارير',           icon: 'chart',   group: 'الإدارة', phase: 6, ready: false },
      { id: 'activity',      label: 'سجل النشاط',         icon: 'history', group: 'الإدارة', phase: 6, ready: false },
      { id: 'integrations',  label: 'التكاملات',          icon: 'plug',    group: 'النظام', phase: 6, ready: false },
      { id: 'settings',      label: 'الإعدادات',          icon: 'settings',group: 'النظام', phase: 1, ready: false }
    ],
    groups: ['الإدارة', 'التشغيل', 'العمل الحر', 'النظام'],
    statusMap: {
      active:           { label: 'نشط',              tone: 'success' },
      working:          { label: 'ينفّذ مهمة',       tone: 'info' },
      idle:             { label: 'خامل',             tone: 'neutral' },
      waiting:          { label: 'بانتظار موافقة',   tone: 'warning' },
      paused:           { label: 'متوقف يدوياً',     tone: 'danger' },
      error:            { label: 'متوقف بخطأ',       tone: 'danger' }
    },
    approvalStatusMap: {
      pending:  { label: 'معلقة',     tone: 'warning' },
      approved: { label: 'معتمدة',    tone: 'success' },
      rejected: { label: 'مرفوضة',    tone: 'danger' },
      changes:  { label: 'تعديل مطلوب', tone: 'info' }
    }
  };
})();
