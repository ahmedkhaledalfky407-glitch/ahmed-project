(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};

  function parse() {
    var raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
    var known = HQ.config.nav.some(function (n) { return n.id === raw; });
    return known ? raw : 'overview';
  }

  HQ.router = {
    current: parse,
    go: function (id) {
      if (HQ.router.current() === id) {
        HQ.store.dispatch('NAVIGATE', id);
        return;
      }
      window.location.hash = '#/' + id;
    },
    init: function () {
      window.addEventListener('hashchange', function () {
        HQ.store.dispatch('NAVIGATE', HQ.router.current());
      });
      HQ.store.dispatch('NAVIGATE', HQ.router.current());
    }
  };
})();
