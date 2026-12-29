(function () {
  'use strict';

  console.log('[intro] running');

  if (!document.documentElement.classList.contains('js')) {
    console.log('[intro] js class absent — nothing to do');
    return;
  }

  try {
    /* ---------- 1 · collect targets and their start delays ---------- */
    var queue = [];
 var steps = [
  ['.nav__brand',        60],
  ['.nav__cta',         120],
  ['.hero__carousel',   200],
  ['.hero__title-block', 430],
  ['.hero__lead',       660]
];

    steps.forEach(function (pair) {
      var el = document.querySelector(pair[0]);
      if (el) queue.push({ el: el, delay: pair[1] });
      else console.warn('[intro] missing:', pair[0]);
    });

    console.log('[intro] queued', queue.length, 'elements');

    if (!queue.length) {
      document.documentElement.classList.remove('js');
      return;
    }

    /* ---------- 2 · reveal ---------- */
    var revealed = false;
    function reveal() {
      if (revealed) return;
      revealed = true;

      queue.forEach(function (item) {
        item.el.style.setProperty('--reveal-delay', item.delay + 'ms');
      });

      // force a layout pass so the hidden base state is committed
      void document.body.offsetHeight;

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          queue.forEach(function (item) {
            item.el.classList.add('is-in');
          });
          console.log('[intro] revealed');
        });
      });
    }

    /* ---------- 3 · wait for fonts + first image, but never block ---------- */
    var remaining = 2;
    function tick() { if (--remaining === 0) reveal(); }

    // fonts — capped at 300 ms
    (function () {
      var done = false;
      var fin = function () { if (!done) { done = true; tick(); } };
      try {
        if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
          document.fonts.ready.then(fin, fin);
        } else {
          fin();
        }
      } catch (e) { fin(); }
      setTimeout(fin, 300);
    })();

    // first image — capped at 500 ms
    (function () {
      var img = document.querySelector('.carousel-item.active .hero__item') ||
                document.querySelector('.hero__item');
      if (!img || (img.complete && img.naturalWidth > 0)) return tick();

      var done = false;
      var fin = function () { if (!done) { done = true; tick(); } };
      img.addEventListener('load',  fin, { once: true });
      img.addEventListener('error', fin, { once: true });
      setTimeout(fin, 500);
    })();

  } catch (err) {
    console.error('[intro] crashed:', err);
    document.documentElement.classList.remove('js');
  }
})();
/* ---------- Boutique carousel ---------- */
(function () {
  var section = document.getElementById('acheter');
  if (!section) return;

  var stage  = section.querySelector('.buy__stage');
  var images = section.querySelectorAll('.buy__image');
  var cards  = section.querySelectorAll('.buy__card');
  var total  = images.length;
  var current = 0;

  function show(next) {
    current = ((next % total) + total) % total;

    images.forEach(function (img) {
      img.classList.toggle('is-active', +img.dataset.index === current);
    });
    cards.forEach(function (card) {
      card.classList.toggle('is-active', +card.dataset.index === current);
    });
  }

  section.querySelectorAll('.buy__arrow').forEach(function (btn) {
    btn.addEventListener('click', function () {
      show(current + (btn.dataset.dir === 'next' ? 1 : -1));
    });
  });
})();