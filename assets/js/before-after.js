/* Before/after viewer (Open banking case study, usability testing).
   Each step shows the screen before and after testing side by side.
   Without JavaScript every step is shown, one under the other.
   With it, the step buttons show one step at a time;
   data-start-step on the box sets the step it opens on. */
(function () {
  var boxes = document.querySelectorAll('[data-ba-viewer]');
  Array.prototype.forEach.call(boxes, function (box) {
    var steps = box.querySelectorAll('.ba-viewer__step');
    var stepBtns = box.querySelectorAll('[data-show-step]');
    var current = box.getAttribute('data-start-step') || '1';

    function render() {
      Array.prototype.forEach.call(steps, function (s) {
        s.hidden = s.getAttribute('data-step') !== current;
      });
      Array.prototype.forEach.call(stepBtns, function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-show-step') === current));
      });
    }

    Array.prototype.forEach.call(stepBtns, function (b) {
      b.addEventListener('click', function () { current = b.getAttribute('data-show-step'); render(); });
    });

    box.classList.add('ba-viewer--js');
    render();
  });
})();
