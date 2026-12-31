'use strict';

// The browser handles parallax. JS only updates navigation at chapter boundaries.
(() => {
  const pages = all('.ascent, .chapter');
  const labels = [
    'Back to top', 'The language', 'Try an example', 'The editor',
    'Command reference', 'About Nurture', 'Code examples'
  ];
  const next = $('#advance');
  const motion = $('#motion');
  const controls = $('.controls');
  const intro = $('.intro');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const timelines = CSS.supports('animation-range: entry 0% entry 100%') &&
                    CSS.supports('animation-timeline: view()');
  let points, height, lead, active = -1, light, reading;

  function update() {
    const y = Math.max(0, window.scrollY);
    const upcoming = Math.max(0, points.findIndex(top => top > y + height * .36));
    if (upcoming !== active) {
      active = upcoming;
      next.href = '#' + pages[active].id;
      next.title = labels[active];
      next.setAttribute('aria-label', labels[active]);
      controls.classList.toggle('end', active === 0);
    }
    const at = y + lead;
    const day = at >= points[1] && at < points[3];
    const end = y + height * .08 >= points[6];
    if (light !== day) {
      light = day;
      document.body.classList.toggle('day', light);
    }
    if (reading !== end) {
      reading = end;
      document.body.classList.toggle('reading', reading);
    }
  }
  function measure() {
    height = intro.offsetHeight;
    const moving = timelines && !reduce.matches && !root.hasAttribute('data-paused');
    lead = height * (moving ? .55 : .08);
    points = pages.map(el => el.getBoundingClientRect().top + window.scrollY);
    update();
  }
  function sync() {
    const label = root.hasAttribute('data-paused') ? 'Enable motion' : 'Pause motion';
    motion.title = label;
    motion.setAttribute('aria-label', label);
    measure();
  }
  motion.addEventListener('click', () => {
    const old = points[1];
    const y = window.scrollY;
    const paused = root.toggleAttribute('data-paused');
    try { localStorage.setItem('nurture-motion', paused ? 'off' : 'on'); } catch {}
    sync();
    // Preserve the reader's place when the introductory scroll distance changes.
    const top = y >= old ? y + points[1] - old : y * points[1] / old;
    window.scrollTo({top, behavior:'instant'});
    update();
  });
  sync();
  document.body.classList.add('cinematic');
  addEventListener('scroll', update, {passive:true});
  addEventListener('pageshow', measure);
  addEventListener('resize', measure);
  reduce.addEventListener('change', sync);
  const observer = new ResizeObserver(measure);
  pages.forEach(page => observer.observe(page));
})();
