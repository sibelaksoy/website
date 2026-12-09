// Click a screen to see it larger, in an overlay on the same page.
// Works on pages whose <main> has the class cs--lightbox. It handles
// a.zoom links (live site) and img[data-full] (review copy, where the
// links are taken out). Cmd/Ctrl/Shift-click still opens the image in a new tab.
(function () {
  var roots = document.querySelectorAll('.cs--lightbox');
  if (!roots.length || typeof HTMLDialogElement !== 'function') return;

  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Enlarged screen');
  dlg.innerHTML =
    '<button type="button" class="lightbox__close" aria-label="Close">×</button>' +
    '<figure class="lightbox__figure"><img class="lightbox__img" alt="">' +
    '<figcaption class="lightbox__caption"></figcaption></figure>';
  document.body.appendChild(dlg);

  var img = dlg.querySelector('.lightbox__img');
  var cap = dlg.querySelector('.lightbox__caption');

  // Any click in the overlay closes it; Esc closes it too (native dialog).
  dlg.addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('close', function () {
    img.removeAttribute('src');
    document.documentElement.classList.remove('lightbox-open');
  });

  function caption(el) {
    var fig = el.closest('figure');
    var lab = fig && fig.querySelector('figcaption');
    if (!lab) return '';
    var group = fig.parentElement && fig.parentElement.classList.contains('initial-designs')
      ? previousGroup(fig) : '';
    var text = lab.textContent.replace(/\s+/g, ' ').trim();
    return group ? group + ': ' + text.charAt(0).toLowerCase() + text.slice(1) : text;
  }
  // In the initial designs row, the Desktop / Mobile heading sits before its screens.
  function previousGroup(fig) {
    var el = fig.previousElementSibling;
    while (el && !el.classList.contains('initial-designs__group')) el = el.previousElementSibling;
    return el ? el.textContent.trim() : '';
  }

  Array.prototype.forEach.call(roots, function (root) {
    root.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var t = e.target.closest('a.zoom, img[data-full]');
      if (!t || !root.contains(t)) return;
      var isImg = t.tagName === 'IMG';
      var pic = isImg ? t : t.querySelector('img');
      var src = isImg ? t.getAttribute('data-full') : t.getAttribute('href');
      if (!src) return;
      e.preventDefault();
      img.src = src;
      img.alt = pic ? pic.alt : '';
      var c = caption(t);
      cap.textContent = c;
      cap.hidden = !c;
      document.documentElement.classList.add('lightbox-open');
      dlg.showModal();
    });
  });
})();
