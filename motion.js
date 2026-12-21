// Atelier Norra motion: plan-drawing intro (once per session), reveals, pinned horizontal room gallery,
// materials wipe, lightbox, desktop cursor + magnetic buttons. Scroll work writes only transform/opacity in one rAF.
(() => {
  const R = document.documentElement;
  R.classList.add('js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------- lightbox (works with or without motion) ---------- */
  const lb = $('#lightbox'), lbImg = $('#lb-img');
  $$('.zoomable').forEach(b => b.addEventListener('click', () => {
    lbImg.src = b.dataset.full; lbImg.alt = b.getAttribute('aria-label').replace('Enlarge photo: ', '');
    lb.showModal();
  }));
  $('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

  const heroIn = () => $$('.hero .lines, .hero .reveal').forEach(e => e.classList.add('in'));
  const reveals = $$('.lines, .reveal');
  if (RM || !('IntersectionObserver' in window)) { reveals.forEach(e => e.classList.add('in')); R.classList.remove('pre'); return; }

  /* ---------- intro: only the first visit in this tab session ---------- */
  if (!R.classList.contains('seen')) {
    try { sessionStorage.setItem('norra-intro', '1'); } catch (e) {}
    setTimeout(() => {
      R.classList.add('go');
      setTimeout(heroIn, 380);
      setTimeout(() => R.classList.remove('pre', 'go'), 1200);
    }, 1700);
  } else { R.classList.remove('pre'); heroIn(); }

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || e.target.closest('.hero')) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  reveals.forEach(e => io.observe(e));

  /* ---------- scroll scenes ---------- */
  const bar = $('.progress i'), nav = $('.nav'), heroImg = $('.hero-img img');
  const rooms = $('.rooms'), track = $('.track'), cards = $$('.room'), cardImgs = $$('.room-img img'), rule = $('.rooms-rule i'), rc = $('#rc');
  const mats = $('.mats'), after = $('.mats-after'), afterIn = $('.mats-after-in'), edge = $('.mats-edge'), before = $('.mats-before');
  const BOARD = before.dataset.full, ROOM = 'img/room-garden.jpg';
  let M = {}, lastCount = 1, lastSide = 0, queued = false;

  const measure = () => {
    const vw = innerWidth, vh = innerHeight;
    // writes first: horizontal distance becomes the pinned section's scroll length
    const dist = Math.max(0, track.scrollWidth - vw);
    rooms.style.height = `${dist + vh}px`;
    const y = scrollY;
    const box = el => { const r = el.getBoundingClientRect(); return { top: r.top + y, h: el.offsetHeight }; };
    M = { vw, vh, dist, max: R.scrollHeight - vh, rooms: box(rooms), mats: box(mats), stageW: $('.mats-stage').offsetWidth,
      centers: cards.map(c => c.offsetLeft + c.offsetWidth / 2) };
    frame();
  };

  const frame = () => {
    queued = false;
    const y = scrollY, vh = M.vh;
    bar.style.transform = `scaleX(${clamp(y / M.max)})`;
    nav.classList.toggle('scrolled', y > 8);
    if (y < vh * 1.3) heroImg.style.transform = `translate3d(0,${y * .06}px,0) scale(${1.1 - clamp(y / vh) * .1})`;

    // rooms: vertical scroll drives the track sideways
    const rt = y - M.rooms.top;
    if (rt > -vh && rt < M.dist + vh) {
      const p = clamp(rt / (M.dist || 1)), x = p * M.dist;
      track.style.transform = `translate3d(${-x}px,0,0)`;
      rule.style.transform = `scaleX(${p})`;
      const mid = x + M.vw / 2;
      cardImgs.forEach((img, i) => {
        const d = (M.centers[i] - mid) / M.vw; // -1..1 across the screen
        img.style.transform = `translate3d(${d * -6}%,0,0) scale(${1 + Math.min(Math.abs(d), 1) * .06})`;
      });
      const n = Math.min(cards.length, Math.round(p * (cards.length - 1)) + 1);
      if (n !== lastCount) { rc.textContent = String(n).padStart(2, '0'); lastCount = n; }
    }

    // materials: the room wipes in over the sample board (counter-translated layers = transform-only mask)
    const mt = y - M.mats.top, mh = M.mats.h - vh;
    if (mt > -vh && mt < mh + vh) {
      const e = ease(clamp((mt - mh * .1) / (mh * .75)));
      after.style.transform = `translate3d(${(e - 1) * 100}%,0,0)`;
      afterIn.style.transform = `translate3d(${(1 - e) * 100}%,0,0)`;
      edge.style.transform = `translate3d(${e * M.stageW - 1}px,0,0)`;
      const side = e > .5 ? 1 : 0;
      if (side !== lastSide) {
        lastSide = side;
        before.dataset.full = side ? ROOM : BOARD;
        before.setAttribute('aria-label', side ? 'Enlarge photo: finished sage living room' : 'Enlarge photo: linen curtain with window light');
      }
    }
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(measure));
  addEventListener('load', measure);
  document.fonts && document.fonts.ready.then(() => requestAnimationFrame(measure));
  measure();

  /* ---------- desktop only: cursor + magnetic buttons ---------- */
  if (!FINE) return;
  const cur = $('.cursor'), dot = $('.c-dot'), ring = $('.c-ring');
  let mx = -100, my = -100, rx = -100, ry = -100, running = false;
  const loop = () => {
    rx += (mx - rx) * .2; ry += (my - ry) * .2;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    if (Math.abs(mx - rx) + Math.abs(my - ry) > .3) requestAnimationFrame(loop); else running = false;
  };
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    cur.classList.remove('hide');
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.add('hide'));
  $$('.zoomable').forEach(el => {
    el.addEventListener('pointerenter', () => cur.classList.add('big'));
    el.addEventListener('pointerleave', () => cur.classList.remove('big'));
  });
  $$('.btn, .chip').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transition = 'background-color .3s, transform .2s';
      b.style.transform = `translate3d(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px,0)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition = 'background-color .3s, transform .7s cubic-bezier(.16,1,.3,1)'; b.style.transform = ''; });
  });
})();
