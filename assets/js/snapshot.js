/* Project snapshot: on desktop, shrink each column to its text so the space
   between columns is equal and the last column ends at the content edge. */
(function () {
  var wide = window.matchMedia('(min-width: 901px)');
  function textWidth(item) {
    var left = item.getBoundingClientRect().left, right = left;
    item.querySelectorAll('dt, dd').forEach(function (el) {
      var r = document.createRange(); r.selectNodeContents(el);
      Array.prototype.forEach.call(r.getClientRects(), function (b) { if (b.right > right) right = b.right; });
    });
    return Math.ceil(right - left) + 1;
  }
  function fit() {
    document.querySelectorAll('.snapshot > div').forEach(function (item) { item.style.width = ''; });
    if (!wide.matches) return;
    var items = document.querySelectorAll('.snapshot > div'), widths = [];
    items.forEach(function (item) { widths.push(textWidth(item)); });
    items.forEach(function (item, i) { item.style.width = widths[i] + 'px'; });
  }
  var timer;
  function later() { clearTimeout(timer); timer = setTimeout(fit, 100); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fit); else fit();
  window.addEventListener('load', fit);
  window.addEventListener('resize', later);
})();

/* Printing and "Save as PDF": once the page has loaded, also load the images
   further down (they load lazily while scrolling), so a printed copy is never
   missing screenshots. Added 2026-11-30 after a reviewer's PDF had gaps. */
(function () {
  function loadAll() {
    document.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });
  }
  window.addEventListener('load', function () { setTimeout(loadAll, 1500); });
  window.addEventListener('beforeprint', loadAll);
})();
