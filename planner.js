// "Plan your room": room + mood → 5-material palette, sample timeline, deliverables. Sample content for a fictional studio.
(() => {
  // per room: the five slots of the palette (what each material is used for) + base weeks per phase
  const ROOMS = {
    living: { name: 'living room', slots: [['Walls', 'limewash'], ['Floor', 'oiled boards'], ['Sofa', 'woven upholstery'], ['Rug & curtains', 'wool and linen'], ['Accent', 'one lamp or side table']],
      weeks: [1, 3, 4, 2], extra: ['Furniture layout at 1:50', 'Lighting plan with three heights of light'] },
    kitchen: { name: 'kitchen', slots: [['Cabinets', 'matte lacquer'], ['Worktop', 'honed stone'], ['Splashback', 'handmade tile'], ['Floor', 'sealed timber'], ['Hardware', 'pulls and tap']],
      weeks: [1, 4, 7, 1], extra: ['Cabinet elevations for the joiner', 'Appliance and socket plan'] },
    bedroom: { name: 'bedroom', slots: [['Walls', 'clay paint'], ['Headboard', 'upholstered panel'], ['Bedding', 'washed linen'], ['Curtains', 'blackout-lined'], ['Accent', 'bedside lamps']],
      weeks: [1, 2, 3, 2], extra: ['Wardrobe interior layout', 'Blackout and bedside lighting plan'] },
    office: { name: 'small office', slots: [['Walls', 'eggshell paint'], ['Desk', 'solid timber top'], ['Storage', 'built-in shelving'], ['Chair', 'task chair fabric'], ['Accent', 'pin board and lamp']],
      weeks: [1, 2, 3, 1], extra: ['Desk position against the window light', 'Cable and shelf plan'] }
  };
  // per mood: five colours, one per slot, in the same order
  const MOODS = {
    calm: { line: 'soft, pale and low-contrast', colours: [['Oat', '#DCD4C6'], ['Pale ash', '#C8B89E'], ['Sage', '#9AA28E'], ['Undyed wool', '#E6E0D4'], ['Ink green', '#2F4A3A']], build: 0 },
    warm: { line: 'clay, honey and brass', colours: [['Clay', '#C99A7A'], ['Honey oak', '#B7884E'], ['Terracotta', '#B0603E'], ['Oatmeal', '#D9C7A8'], ['Brushed brass', '#A8874A']], build: 0 },
    bold: { line: 'deep colour with one sharp contrast', colours: [['Forest', '#2F4A3A'], ['Smoked oak', '#5A4330'], ['Ochre', '#C9952B'], ['Chalk', '#ECE8DF'], ['Black steel', '#26282A']], build: 1 }
  };
  const PHASES = [['Consult', 'Site visit, measurements, how you use the room'], ['Concept', 'Plan, sample board and two layout options'], ['Build', 'Trades, orders and weekly site checks'], ['Styling', 'Art, lamps, textiles, final walk-through']];

  const $ = id => document.getElementById(id);
  const state = { room: 'living', mood: 'calm' };

  const render = () => {
    const r = ROOMS[state.room], m = MOODS[state.mood];
    document.querySelectorAll('#pl-room .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.v === state.room));
    document.querySelectorAll('#pl-mood .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.v === state.mood));

    $('pl-sw').innerHTML = r.slots.map(([slot, mat], i) => {
      const [cname, hex] = m.colours[i];
      return `<li class="sw"><i style="background:${hex}"></i><span class="mono">${slot}</span><b>${cname}</b><small>${mat}</small></li>`;
    }).join('');
    $('pl-sw').querySelectorAll('.sw').forEach(s => { void s.offsetWidth; s.classList.add('pop'); });

    const w = r.weeks.map((n, i) => n + (i === 2 ? m.build : 0)), total = w.reduce((a, b) => a + b, 0);
    let at = 0;
    $('pl-tl').innerHTML = PHASES.map(([ph, desc], i) => {
      const from = at; at += w[i];
      const label = w[i] === 1 ? `Wk ${from + 1}` : `Wk ${from + 1}–${at}`;
      return `<li><span class="wk mono">${label}</span><span><b>${ph}</b> <em>· ${desc}</em></span>` +
        `<span class="bar" aria-hidden="true"><i style="left:${from / total * 100}%;right:${100 - at / total * 100}%"></i></span></li>`;
    }).join('');
    $('pl-weeks').textContent = total;

    $('pl-del').innerHTML = ['Measured floor plan', 'Sample board with all five materials', ...r.extra, 'Shopping list with sample prices', state.mood === 'bold' ? 'One custom piece, drawn and made to order' : 'Styling day with the studio']
      .map(d => `<li>${d}</li>`).join('');

    $('pl-summary').textContent = `A ${state.mood} ${r.name}: ${m.line}, about ${total} weeks from first visit to styling.`;
  };
  $('pl-room').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { state.room = c.dataset.v; render(); } });
  $('pl-mood').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { state.mood = c.dataset.v; render(); } });
  render();
})();
