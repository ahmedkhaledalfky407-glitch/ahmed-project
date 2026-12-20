(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};
  var esc = HQ.ui.escapeHtml;

  function maxOf(arrays) {
    var max = 0;
    arrays.forEach(function (arr) {
      arr.forEach(function (v) { if (v > max) max = v; });
    });
    return max || 1;
  }

  function niceMax(max) {
    var pow = Math.pow(10, Math.floor(Math.log10(max)));
    return Math.ceil(max / pow) * pow;
  }

  function xLabels(labels, count) {
    var step = Math.max(1, Math.ceil(labels.length / count));
    return labels.map(function (label, i) { return { label: label, i: i }; }).filter(function (x) { return x.i % step === 0 || x.i === labels.length - 1; });
  }

  function lineChart(series, labels, color, key) {
    var W = 620, H = 200, L = 42, R = 12, T = 12, B = 26;
    var max = niceMax(maxOf([series]));
    var innerW = W - L - R, innerH = H - T - B;
    var points = series.map(function (v, i) {
      return {
        x: L + (series.length === 1 ? innerW / 2 : (i / (series.length - 1)) * innerW),
        y: T + innerH - (v / max) * innerH,
        v: v,
        label: labels[i]
      };
    });
    var path = points.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    var area = path + ' L ' + points[points.length - 1].x.toFixed(1) + ' ' + (T + innerH) + ' L ' + points[0].x.toFixed(1) + ' ' + (T + innerH) + ' Z';
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gy = T + (innerH / 4) * g;
      var val = Math.round(max - (max / 4) * g);
      grid += '<line class="grid-line" x1="' + L + '" y1="' + gy + '" x2="' + (W - R) + '" y2="' + gy + '"/>' +
        '<text class="axis-label" x="' + (L - 8) + '" y="' + (gy + 3) + '" text-anchor="end">' + val + '</text>';
    }
    var xl = xLabels(labels, 6).map(function (x) {
      var px = L + (series.length === 1 ? innerW / 2 : (x.i / (series.length - 1)) * innerW);
      return '<text class="axis-label" x="' + px.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(x.label) + '</text>';
    }).join('');
    var dots = points.filter(function (_, i) { return i % Math.max(1, Math.ceil(points.length / 10)) === 0 || i === points.length - 1; }).map(function (p) {
      return '<circle class="point" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.6" fill="' + color + '"><title>' + esc(p.label) + ': ' + p.v + '</title></circle>';
    }).join('');

    return '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="رسم بياني">' +
      '<defs><linearGradient id="grad-' + key + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.28"/>' +
      '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/>' +
      '</linearGradient></defs>' + grid +
      '<path d="' + area + '" fill="url(#grad-' + key + ')"/>' +
      '<path class="line-path" d="' + path + '" stroke="' + color + '"/>' + xl + dots + '</svg>';
  }

  function groupedBars(a, b, labels, colorA, colorB, key) {
    var W = 620, H = 200, L = 42, R = 12, T = 12, B = 26;
    var max = niceMax(maxOf([a, b]));
    var innerW = W - L - R, innerH = H - T - B;
    var groupW = innerW / a.length;
    var barW = Math.max(2, Math.min(11, groupW * 0.32));
    var out = '';
    for (var g = 0; g <= 4; g++) {
      var gy = T + (innerH / 4) * g;
      var val = Math.round(max - (max / 4) * g);
      out += '<line class="grid-line" x1="' + L + '" y1="' + gy + '" x2="' + (W - R) + '" y2="' + gy + '"/>' +
        '<text class="axis-label" x="' + (L - 8) + '" y="' + (gy + 3) + '" text-anchor="end">' + val + '</text>';
    }
    a.forEach(function (va, i) {
      var cx = L + groupW * i + groupW / 2;
      var ha = (va / max) * innerH, hb = (b[i] / max) * innerH;
      out += '<rect class="bar" x="' + (cx - barW - 1).toFixed(1) + '" y="' + (T + innerH - ha).toFixed(1) + '" width="' + barW + '" height="' + Math.max(1, ha).toFixed(1) + '" fill="' + colorA + '" rx="3"><title>' + esc(labels[i]) + ' — ' + va + '</title></rect>';
      out += '<rect class="bar" x="' + (cx + 1).toFixed(1) + '" y="' + (T + innerH - hb).toFixed(1) + '" width="' + barW + '" height="' + Math.max(1, hb).toFixed(1) + '" fill="' + colorB + '" rx="3"><title>' + esc(labels[i]) + ' — ' + b[i] + '</title></rect>';
    });
    out += xLabels(labels, 6).map(function (x) {
      var px = L + groupW * x.i + groupW / 2;
      return '<text class="axis-label" x="' + px.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(x.label) + '</text>';
    }).join('');
    return '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="رسم بياني مقارن">' + out + '</svg>';
  }

  function donut(ratio, color) {
    var r = 52, c = 2 * Math.PI * r;
    var pct = Math.max(0, Math.min(100, Number(ratio) || 0));
    var dash = (pct / 100) * c;
    return '<div class="donut-wrap">' +
      '<div style="position:relative;flex:none">' +
        '<svg class="donut" viewBox="0 0 132 132" role="img" aria-label="نسبة القبول ' + pct + '%">' +
          '<circle class="donut__track" cx="66" cy="66" r="' + r + '"/>' +
          '<circle class="donut__value" cx="66" cy="66" r="' + r + '" stroke="' + (color || 'var(--teal)') + '" stroke-dasharray="' + dash.toFixed(1) + ' ' + c.toFixed(1) + '"/>' +
        '</svg>' +
        '<div class="donut-center" style="position:absolute;inset:0;margin:0"><div><strong>' + pct + '%</strong><small>معدل القبول</small></div></div>' +
      '</div>' +
      '<div><p style="font-size:12px;color:var(--text-soft);font-weight:700">العروض المقبولة مقابل المرسلة</p>' +
      '<p style="font-size:11px;color:var(--muted);margin-top:4px">تُحسب من بيانات الفترة المختارة. القيم تجريبية موسومة.</p></div>' +
      '</div>';
  }

  function barRows(items) {
    return '<div class="bars-list">' + items.map(function (item) {
      return '<div class="bar-row">' +
        '<div class="bar-row__top"><span>' + esc(item.label) + '</span><b>' + item.value + '%</b></div>' +
        HQ.ui.progress(item.value, 'blue') +
        '</div>';
    }).join('') + '</div>';
  }

  HQ.charts = { lineChart: lineChart, groupedBars: groupedBars, donut: donut, barRows: barRows };
})();
