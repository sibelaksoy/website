/* Monthly share line chart.
   Draws each .share-chart from the JSON in its .share-chart__data script,
   at the width of its container, with a hover and keyboard readout. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function label(parent, x, y, str, attrs) {
    var t = el('text', attrs || {}, parent);
    t.setAttribute('x', x);
    t.setAttribute('y', y);
    t.textContent = str;
    return t;
  }

  function draw(plot, data) {
    var W = plot.clientWidth;
    if (!W) return;
    var narrow = W < 560;
    var H = narrow ? 250 : 300;
    var m = { top: 30, right: narrow ? 14 : 132, bottom: 30, left: 42 };
    var pw = W - m.left - m.right;
    var ph = H - m.top - m.bottom;
    var n = data.months.length;
    var x = function (i) { return m.left + (i * pw) / (n - 1); };
    var y = function (v) { return m.top + ph - (v * ph) / 100; };

    plot.textContent = '';
    var svg = el('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', focusable: 'false' }, plot);

    // Gridlines and y-axis
    [0, 25, 50, 75, 100].forEach(function (v) {
      el('line', { x1: m.left, x2: m.left + pw, y1: y(v), y2: y(v), stroke: v === 0 ? '#c9c9c9' : '#ececec', 'stroke-width': 1, 'shape-rendering': 'crispEdges' }, svg);
      label(svg, m.left - 8, y(v) + 4, v + '%', { 'text-anchor': 'end', 'class': 'sc-axis' });
    });

    // X-axis: every sixth month
    data.months.forEach(function (month, i) {
      if (i % 6 !== 0) return;
      var text = narrow ? month.replace(/ 20(\d\d)$/, ' ’$1') : month;
      label(svg, x(i), H - 8, text, { 'text-anchor': i === 0 ? 'start' : 'middle', 'class': 'sc-axis' });
    });

    // Launch marker
    if (data.launch != null) {
      var lx = Math.round(x(data.launch)) + 0.5;
      el('line', { x1: lx, x2: lx, y1: m.top - 16, y2: m.top + ph, stroke: '#a8a8a8', 'stroke-width': 1 }, svg);
      label(svg, lx + 6, m.top - 6, data.launchLabel || 'Launch', { 'class': 'sc-note' });
    }

    // Lines, drawn so the first series sits on top
    var series = data.series.slice().reverse();
    series.forEach(function (s) {
      var d = '';
      var pen = false;
      s.values.forEach(function (v, i) {
        if (v == null) { pen = false; return; }
        d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1);
        pen = true;
      });
      el('path', { d: d, fill: 'none', stroke: s.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    });

    // End dots and direct labels on the latest month
    var last = n - 1;
    series.forEach(function (s) {
      var v = s.values[last];
      if (v == null) return;
      el('circle', { cx: x(last), cy: y(v), r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 2 }, svg);
      if (narrow) return;
      var t = label(svg, x(last) + 12, y(v) + 4, '', { 'class': 'sc-label' });
      var val = el('tspan', { 'font-weight': '700' }, t);
      val.textContent = v + '%';
      var name = el('tspan', {}, t);
      name.textContent = ' ' + s.name;
    });

    // Hover and keyboard readout
    var cross = el('line', { y1: m.top, y2: m.top + ph, stroke: '#191919', 'stroke-opacity': 0.35, 'stroke-width': 1, visibility: 'hidden' }, svg);
    var marks = data.series.map(function (s) {
      return el('circle', { r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 2, visibility: 'hidden' }, svg);
    });
    var hit = el('rect', { x: m.left - 12, y: m.top, width: pw + 24, height: ph, fill: 'transparent' }, svg);

    var tip = document.createElement('div');
    tip.className = 'share-chart__tip';
    tip.hidden = true;
    plot.appendChild(tip);

    var current = null;
    function show(i) {
      current = i;
      var cx = x(i);
      cross.setAttribute('x1', cx);
      cross.setAttribute('x2', cx);
      cross.setAttribute('visibility', 'visible');
      data.series.forEach(function (s, k) {
        var v = s.values[i];
        if (v == null) { marks[k].setAttribute('visibility', 'hidden'); return; }
        marks[k].setAttribute('cx', cx);
        marks[k].setAttribute('cy', y(v));
        marks[k].setAttribute('visibility', 'visible');
      });
      tip.textContent = '';
      var head = document.createElement('div');
      head.className = 'share-chart__tip-month';
      head.textContent = data.months[i];
      tip.appendChild(head);
      data.series.forEach(function (s) {
        var row = document.createElement('div');
        row.className = 'share-chart__tip-row';
        var key = document.createElement('i');
        key.style.background = s.color;
        var val = document.createElement('b');
        val.textContent = s.values[i] == null ? '–' : s.values[i] + '%';
        var name = document.createElement('span');
        name.textContent = s.name;
        row.appendChild(key);
        row.appendChild(val);
        row.appendChild(name);
        tip.appendChild(row);
      });
      tip.hidden = false;
      var tw = tip.offsetWidth;
      var left = cx + 14;
      if (left + tw > W) left = cx - 14 - tw;
      tip.style.left = Math.max(0, left) + 'px';
      tip.style.top = m.top + 'px';
    }
    function hide() {
      current = null;
      cross.setAttribute('visibility', 'hidden');
      marks.forEach(function (c) { c.setAttribute('visibility', 'hidden'); });
      tip.hidden = true;
    }
    function nearest(evt) {
      var r = svg.getBoundingClientRect();
      var px = evt.clientX - r.left;
      return Math.max(0, Math.min(n - 1, Math.round(((px - m.left) * (n - 1)) / pw)));
    }
    hit.addEventListener('pointermove', function (evt) { show(nearest(evt)); });
    hit.addEventListener('pointerdown', function (evt) { show(nearest(evt)); });
    hit.addEventListener('pointerleave', hide);
    plot.onfocus = function () { show(current == null ? last : current); };
    plot.onblur = hide;
    plot.onkeydown = function (evt) {
      if (evt.key !== 'ArrowLeft' && evt.key !== 'ArrowRight') return;
      evt.preventDefault();
      var i = current == null ? last : current;
      show(Math.max(0, Math.min(n - 1, i + (evt.key === 'ArrowRight' ? 1 : -1))));
    };
  }

  function init() {
    var charts = document.querySelectorAll('.share-chart');
    Array.prototype.forEach.call(charts, function (fig) {
      var plot = fig.querySelector('.share-chart__plot');
      var src = fig.querySelector('.share-chart__data');
      if (!plot || !src) return;
      var data;
      try { data = JSON.parse(src.textContent); } catch (e) { return; }
      var width = 0;
      function render() {
        if (plot.clientWidth === width) return;
        width = plot.clientWidth;
        draw(plot, data);
      }
      render();
      window.addEventListener('resize', render);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
