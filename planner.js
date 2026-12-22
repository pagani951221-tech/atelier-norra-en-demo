// Try a palette: room + colours -> a coloured drawing, five materials, sample timeline and deliverables.
(() => {
  const ROOMS = {
    living: { name: 'living room', weeks: [1, 3, 4, 2], slots: ['Walls', 'Floor', 'Sofa', 'Rug and curtains', 'Lamp and side table'],
      get: ['Furniture layout drawn at 1:50', 'Lighting plan with every lamp and socket'],
      pale: [['Limewash, oat', '#DAD5CA'], ['Pale ash boards', '#C9B89C'], ['Sage linen', '#98A18C'], ['Undyed wool', '#ECE8DE'], ['Dark green lacquer', '#2F4A3A']],
      warm: [['Clay paint, straw', '#DCC69D'], ['Honey oak', '#B5854B'], ['Tobacco corduroy', '#7C5A3A'], ['Oatmeal wool', '#E9DDC6'], ['Brushed brass', '#A8874A']],
      dark: [['Eggshell, forest green', '#30483C'], ['Smoked oak', '#5F4837'], ['Ochre wool', '#BF9034'], ['Chalk linen', '#E4E0D5'], ['Black steel', '#1B1E20']] },
    kitchen: { name: 'kitchen', weeks: [1, 4, 7, 1], slots: ['Cabinets', 'Worktop', 'Splashback', 'Floor', 'Handles and tap'],
      get: ['Cabinet drawings for the joiner', 'Appliance, socket and plumbing plan'],
      pale: [['Matt lacquer, oat', '#DDD7CA'], ['Honed limestone', '#BDB7A9'], ['Sage glazed tile', '#A3AE9A'], ['Pale ash, sealed', '#CDBB9E'], ['Brushed nickel', '#7E8383']],
      warm: [['Honey oak veneer', '#BE9058'], ['Cream terrazzo', '#E9E1CF'], ['Butter yellow tile', '#E3CB87'], ['Cork', '#A97B4F'], ['Aged brass', '#6F5526']],
      dark: [['Matt lacquer, forest green', '#35503F'], ['Black granite, honed', '#25272A'], ['Chalk tile', '#DEDBD0'], ['Smoked oak', '#5E4735'], ['Aged brass', '#B99750']] },
    bedroom: { name: 'bedroom', weeks: [1, 2, 3, 2], slots: ['Walls', 'Headboard', 'Bedding', 'Curtains and throw', 'Bedside lamps'],
      get: ['Wardrobe drawings, inside and out', 'Blackout and bedside lighting plan'],
      pale: [['Clay paint, chalk', '#DFDCD2'], ['Sage linen', '#9BA58F'], ['Washed white linen', '#F5F3EC'], ['Grey wool, lined', '#B4B4AC'], ['Dark green enamel', '#2F4A3A']],
      warm: [['Clay paint, wheat', '#DCC8A4'], ['Walnut panel', '#77533A'], ['Oatmeal linen', '#F1E8D6'], ['Ochre cotton, lined', '#C49A4E'], ['Brushed brass', '#8F6F31']],
      dark: [['Clay paint, ink blue', '#32414D'], ['Smoked oak', '#6A4F3B'], ['Chalk linen', '#E6E2D8'], ['Slate wool, lined', '#5F6D78'], ['Ochre enamel', '#C4953A']] },
    office: { name: 'small office', weeks: [1, 2, 3, 1], slots: ['Walls', 'Desk', 'Shelving', 'Chair', 'Pinboard and lamp'],
      get: ['Desk position worked out against the window', 'Cable and shelf plan'],
      pale: [['Eggshell, pale grey', '#DCDDD9'], ['Ash top, oiled', '#CDB58E'], ['White-oiled ash', '#E3D6BE'], ['Sage wool felt', '#8E9A84'], ['Dark green linoleum', '#2F4A3A']],
      warm: [['Eggshell, straw', '#E3D3AF'], ['Oak top, oiled', '#A8763F'], ['Oak shelving', '#C39A62'], ['Tan leather', '#7F5533'], ['Cork and brass', '#B4934F']],
      dark: [['Eggshell, deep green', '#31493D'], ['Walnut top', '#74513A'], ['Black-stained oak', '#262B29'], ['Ochre wool', '#C0923A'], ['Chalk enamel', '#E6E2D8']] }
  };
  const PHASES = [['First visit', 'Measuring, and how you use the room'], ['Plan and samples', 'Two layouts and a board of real materials'], ['Building work', 'Trades, orders and a site visit each week'], ['Finishing', 'Curtains, lamps, pictures and a last walk round']];
  const $ = id => document.getElementById(id), form = $('palette');
  const pick = n => form.querySelector(`input[name=${n}]:checked`).value;

  // which surface each material has; the pictures are grey and take their colour from the palette
  const SURFACE = [[/terrazzo/i, 'terrazzo'], [/tile/i, 'tile'], [/cork/i, 'cork'], [/leather/i, 'leather'], [/corduroy/i, 'cord'], [/brass|steel|nickel/i, 'metal'], [/boards|sealed/i, 'boards'], [/\b(ash|oak|walnut)\b/i, 'wood'], [/linen|cotton/i, 'linen'], [/wool/i, 'wool'], [/^(?!matt).*lacquer|enamel/i, 'gloss'], [/limestone|granite|linoleum/i, 'stone']];
  const surface = name => (SURFACE.find(([re]) => re.test(name)) || [0, 'paint'])[1];
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  const render = () => {
    const room = pick('room'), mood = pick('mood'), r = ROOMS[room], draw = $('pl-draw');
    draw.querySelectorAll('svg').forEach(s => s.toggleAttribute('hidden', s.dataset.v !== room));
    r[mood].forEach((m, i) => draw.style.setProperty(`--c${i + 1}`, m[1]));
    $('pl-sw').innerHTML = r.slots.map((s, i) => `<li><i style="background-color:${r[mood][i][1]};--t:url(img/m-${surface(r[mood][i][0])}.jpg)"></i><b>${s}</b><span>${r[mood][i][0]}</span></li>`).join('');
    lay(r, mood);
    // dark paint and stained timber need an extra week of drying and a second coat
    const w = r.weeks.map((n, i) => n + (i === 2 && mood === 'dark' ? 1 : 0)), total = w.reduce((a, b) => a + b);
    let at = 0;
    $('pl-tl').innerHTML = PHASES.map(([p, d], i) => {
      const from = at + 1; at += w[i];
      return `<tr><th scope="row">${from === at ? `Week ${at}` : `Weeks ${from} to ${at}`}</th><td><b>${p}</b><br>${d}</td></tr>`;
    }).join('');
    $('pl-run').innerHTML = w.map((n, i) => `<i style="flex:${n};background-color:${r[mood][[1, 2, 3, 4][i]][1]}"></i>`).join('');
    $('pl-weeks').textContent = `About ${total} weeks for this ${r.name}`;
    $('pl-del').innerHTML = ['Measured floor plan', 'A board with all five materials', ...r.get, 'Shopping list with prices and lead times'].map(t => `<li>${t}</li>`).join('');
  };

  // Phone: the board. Five real samples in window light, or by the lamps.
  const board = $('pl-board'), teeth = (a, b) => { // fabric cut with pinking shears
    const p = [], z = 1.6;
    for (let i = 0; i <= a; i++) p.push([i * 100 / a, i % 2 ? z : 0]);
    for (let i = 1; i <= b; i++) p.push([100 - (i % 2 ? z : 0), i * 100 / b]);
    for (let i = 1; i <= a; i++) p.push([100 - i * 100 / a, 100 - (i % 2 ? z : 0)]);
    for (let i = 1; i < b; i++) p.push([i % 2 ? z : 0, 100 - i * 100 / b]);
    return `polygon(${p.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`;
  };
  const PINKED = teeth(34, 30);
  board.innerHTML = [0, 1, 2, 3, 4].map(i => `<button type="button" class="piece p${i}" data-i="${i}"><i></i></button>`).join('') + '<div class="day"></div><div class="lamp"></div>';
  let shown = '';
  const lift = i => {
    board.querySelectorAll('.piece').forEach((p, k) => p.classList.toggle('up', k === i));
    $('pl-sw').querySelectorAll('li').forEach((l, k) => l.classList.toggle('up', k === i));
    const p = board.children[i];
    if (p?.dataset.name) $('pl-name').textContent = p.dataset.name;
  };
  const lay = (r, mood) => {
    r[mood].forEach(([name, hex], i) => {
      const p = board.children[i], f = p.firstElementChild, s = surface(name), key = name + hex;
      if (p.dataset.key === key) return;
      p.dataset.key = key; p.dataset.name = `${r.slots[i]}: ${name[0].toLowerCase()}${name.slice(1)}`; p.setAttribute('aria-label', p.dataset.name);
      p.className = `piece p${i} ${/linen|wool|cord/.test(s) ? 'cloth' : /metal|gloss|paint/.test(s) ? 'thin' : 'slab'}`;
      f.style.cssText = `background-color:${hex};--t:url(img/m-${s}.jpg);${/linen|wool|cord/.test(s) ? `clip-path:${PINKED}` : ''}`;
      if (shown && !calm.matches) p.animate([{ transform: 'translate(6px,-22px) scale(1.06)', opacity: 0 }, { opacity: 1, offset: .45 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 55, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'backwards' });
    });
    if (shown) $('pl-name').textContent = 'Tap a sample to pick it up';
    shown = mood;
    form.querySelectorAll('#pl-mood label').forEach(l => {
      let e = l.querySelector('em'); if (!e) { e = document.createElement('em'); e.className = 'phone'; l.querySelector('span').append(e); }
      e.innerHTML = r[l.querySelector('input').value].map(m => `<i style="background:${m[1]}"></i>`).join('');
    });
  };
  board.addEventListener('click', e => { const p = e.target.closest('.piece'); lift(p && !p.classList.contains('up') ? +p.dataset.i : -1); });
  $('pl-lamp').addEventListener('click', e => { const on = board.classList.toggle('night'); e.currentTarget.setAttribute('aria-pressed', on); });

  // Phone: choose the room once, read one set of fees. It follows the room chosen for the palette.
  const feeRows = [...document.querySelectorAll('.fees tbody tr')], which = document.createElement('div');
  which.className = 'which phone'; which.setAttribute('role', 'group'); which.setAttribute('aria-label', 'Choose a room');
  which.innerHTML = feeRows.slice(0, 6).map((t, i) => `<button type="button" data-fee="${i}">${t.cells[0].textContent.split(',')[0]}</button>`).join('');
  document.querySelector('.fees table').before(which); document.querySelector('.fees table').classList.add('one');
  const fee = (i, soft) => {
    if (feeRows[i].classList.contains('on')) return;
    feeRows.forEach((t, k) => t.classList.toggle('on', k === i));
    [...which.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const b = which.children[i]; which.scrollTo({ left: b.offsetLeft - (which.clientWidth - b.offsetWidth) / 2, behavior: soft && !calm.matches ? 'smooth' : 'instant' });
    if (soft && !calm.matches) [...feeRows[i].cells].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: k * 35, easing: 'ease-out', fill: 'backwards' }));
  };
  which.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fee(+b.dataset.fee, true); });

  form.addEventListener('change', e => { render(); if (e.target.name === 'room') fee(Object.keys(ROOMS).indexOf(e.target.value)); lift(-1); });
  document.querySelectorAll('.go').forEach(a => a.addEventListener('click', () => {
    form.querySelector(`input[value=${a.dataset.room}]`).checked = form.querySelector(`input[value=${a.dataset.mood}]`).checked = true;
    render(); fee(Object.keys(ROOMS).indexOf(a.dataset.room));
  }));
  render(); fee(0);

  // Phone: the first room stands alone, the other four hang in a row you pull sideways, the text follows them.
  const projects = $('projects'), how = document.querySelector('.p-how'), strip = document.createElement('div'), phone = matchMedia('(max-width:640px)');
  const rooms = [...projects.querySelectorAll('article')], home = [...rooms.slice(1), how].map(el => [el, el.parentNode, el.nextSibling]);
  strip.className = 'strip';
  const seat = () => {
    if (phone.matches) { projects.append(strip); strip.append(...rooms.slice(1)); projects.after(how); }
    else if (strip.parentNode) { home.forEach(([el, p, next]) => p.insertBefore(el, next)); strip.remove(); }
  };
  seat(); phone.addEventListener('change', seat);

  // The links come back when you scroll up, and stay away while the studio section is on screen.
  const bar = document.querySelector('.top'), tint = document.querySelector('[name=theme-color]'), wall = tint.content;
  let was = 0;
  addEventListener('scroll', () => {
    if (!phone.matches) return;
    const y = scrollY, up = y < was, past = y > innerHeight, at = $('studio').getBoundingClientRect().top < innerHeight * .7;
    tint.content = y > innerHeight * .8 ? '#E4E5E1' : wall;
    if (Math.abs(y - was) < 6 && past) return;
    was = y;
    if (y < 60) return bar.classList.remove('fix', 'show');
    if (past && !bar.classList.contains('fix')) { bar.classList.add('fix'); bar.offsetWidth; }
    bar.classList.toggle('show', past && up && !at);
  }, { passive: true });

  // Phone viewer: swipe sideways, pinch or double tap to look closer, pull down or go back to close.
  const view = $('room'), track = view.querySelector('.track'), cap = view.querySelector('.cap');
  let at = 0, s = 1, x = 0, y = 0, g = null, last = 0;
  const pic = () => track.children[at].firstElementChild;
  const move = soft => { const p = pic(); p.style.transition = soft && !calm.matches ? 'transform .28s cubic-bezier(.2,.8,.2,1)' : 'none'; p.style.transform = s === 1 && !y ? '' : `translate(${x}px,${y}px) scale(${s})`; track.classList.toggle('near', s > 1); };
  const hold = () => { const p = pic(), mx = Math.max(0, (p.offsetWidth * s - innerWidth) / 2), my = Math.max(0, (p.offsetHeight * s - track.clientHeight) / 2); x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); };
  const zoom = (to, cx, cy, soft) => { // keeps the point under the finger where it is
    const r = track.getBoundingClientRect(), px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2, k = to / s;
    x = px - (px - x) * k; y = py - (py - y) * k; s = to; hold(); move(soft);
  };
  const rest = soft => { s = 1; x = y = 0; move(soft); };
  const say = () => { const d = rooms[at].querySelectorAll('dd'); cap.innerHTML = `<h3>${rooms[at].querySelector('h3').textContent}</h3><p>${d[0].innerHTML}. ${d[1].innerHTML}.</p>`; };
  const look = i => {
    if (!track.children.length) track.innerHTML = rooms.map(a => { const m = a.querySelector('img'); return `<div><img src="${m.getAttribute('src')}" alt="${m.alt}" width="${m.getAttribute('width')}" height="${m.getAttribute('height')}" loading="lazy" draggable="false"></div>`; }).join('');
    at = i; view.showModal(); track.scrollTo({ left: i * track.clientWidth, behavior: 'instant' }); say(); track.focus({ preventScroll: true });
    history.pushState({ room: 1 }, '');
  };
  const shut = () => { if (view.open) history.back(); };
  rooms.forEach((a, i) => a.querySelector('img').addEventListener('click', () => { if (phone.matches) look(i); }));
  addEventListener('popstate', () => { if (view.open) { rest(); view.close(); } });
  view.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  view.querySelector('button').addEventListener('click', shut);
  track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== at) { rest(); at = i; say(); } }, { passive: true });
  const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  track.addEventListener('touchstart', e => {
    const t = e.touches;
    if (t.length === 2) g = { d: gap(t), s };
    else g = { x: t[0].clientX, y: t[0].clientY, x0: x, y0: y, dy: 0, way: s > 1 ? 'pan' : '' };
  }, { passive: true });
  track.addEventListener('touchmove', e => {
    const t = e.touches; if (!g) return;
    if (t.length === 2 && g.d) { e.preventDefault(); return zoom(Math.max(1, Math.min(4, g.s * gap(t) / g.d)), (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2); }
    if (t.length !== 1 || g.d) return;
    const dx = t[0].clientX - g.x, dy = t[0].clientY - g.y;
    if (!g.way && Math.hypot(dx, dy) > 8) g.way = Math.abs(dx) > Math.abs(dy) ? 'side' : 'down';
    if (g.way === 'pan') { e.preventDefault(); x = g.x0 + dx; y = g.y0 + dy; hold(); move(); }
    if (g.way === 'down') { if (e.cancelable) e.preventDefault(); g.dy = Math.max(0, dy); y = g.dy; move(); }
  }, { passive: false });
  track.addEventListener('touchend', e => {
    if (!g || e.touches.length) return;
    if (g.d) { if (s < 1.06) rest(true); }
    else if (g.way === 'down') { if (g.dy > 90) shut(); else rest(true); }
    else if (!g.way || (g.way === 'pan' && Math.hypot(x - g.x0, y - g.y0) < 4)) {
      if (e.timeStamp - last < 300) { last = 0; if (s > 1) rest(true); else zoom(2.5, g.x, g.y, true); } else last = e.timeStamp;
    }
    g = null;
  });

  console.assert(surface('Cork and brass') === 'cork' && surface('Dark green lacquer') === 'gloss' && surface('Matt lacquer, oat') === 'paint' && surface('Washed white linen') === 'linen', 'surfaces');
  Object.values(ROOMS).forEach(r => ['pale', 'warm', 'dark'].forEach(m => console.assert(r[m].length === r.slots.length, r.name, m)));
})();
