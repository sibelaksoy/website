/* Before/after viewer (Open banking case study, decision 01).
   Without JavaScript every step shows both versions, one under the other.
   With it, one large screen at a time: the Before/After buttons pick the
   version and the step buttons pick the step. data-start-step and
   data-start-version on the box set the step and version it opens on. */
(function () {
  var boxes = document.querySelectorAll('[data-ba-viewer]');
  Array.prototype.forEach.call(boxes, function (box) {
    var steps = box.querySelectorAll('.ba-viewer__step');
    var stepBtns = box.querySelectorAll('[data-show-step]');
    var verBtns = box.querySelectorAll('[data-show-version]');
    var state = { step: box.getAttribute('data-start-step') || '1', version: box.getAttribute('data-start-version') || 'before' };

    function render() {
      box.setAttribute('data-version', state.version);
      Array.prototype.forEach.call(steps, function (s) {
        s.hidden = s.getAttribute('data-step') !== state.step;
      });
      Array.prototype.forEach.call(stepBtns, function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-show-step') === state.step));
      });
      Array.prototype.forEach.call(verBtns, function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-show-version') === state.version));
      });
    }

    Array.prototype.forEach.call(stepBtns, function (b) {
      b.addEventListener('click', function () { state.step = b.getAttribute('data-show-step'); render(); });
    });
    Array.prototype.forEach.call(verBtns, function (b) {
      b.addEventListener('click', function () { state.version = b.getAttribute('data-show-version'); render(); });
    });

    box.classList.add('ba-viewer--js');
    render();
  });
})();
