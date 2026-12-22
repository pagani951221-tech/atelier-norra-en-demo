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

  const render = () => {
    const room = pick('room'), mood = pick('mood'), r = ROOMS[room], draw = $('pl-draw');
    draw.querySelectorAll('svg').forEach(s => s.toggleAttribute('hidden', s.dataset.v !== room));
    r[mood].forEach((m, i) => draw.style.setProperty(`--c${i + 1}`, m[1]));
    $('pl-sw').innerHTML = r.slots.map((s, i) => `<li><i style="background:${r[mood][i][1]}"></i><b>${s}</b><span>${r[mood][i][0]}</span></li>`).join('');
    // dark paint and stained timber need an extra week of drying and a second coat
    const w = r.weeks.map((n, i) => n + (i === 2 && mood === 'dark' ? 1 : 0)), total = w.reduce((a, b) => a + b);
    let at = 0;
    $('pl-tl').innerHTML = PHASES.map(([p, d], i) => {
      const from = at + 1; at += w[i];
      return `<tr><th scope="row">${from === at ? `Week ${at}` : `Weeks ${from} to ${at}`}</th><td><b>${p}</b><br>${d}</td></tr>`;
    }).join('');
    $('pl-weeks').textContent = `About ${total} weeks for this ${r.name}`;
    $('pl-del').innerHTML = ['Measured floor plan', 'A board with all five materials', ...r.get, 'Shopping list with prices and lead times'].map(t => `<li>${t}</li>`).join('');
  };
  form.addEventListener('change', render);
  document.querySelectorAll('.go').forEach(a => a.addEventListener('click', () => {
    form.querySelector(`input[value=${a.dataset.room}]`).checked = form.querySelector(`input[value=${a.dataset.mood}]`).checked = true;
    render();
  }));
  render();
  Object.values(ROOMS).forEach(r => ['pale', 'warm', 'dark'].forEach(m => console.assert(r[m].length === r.slots.length, r.name, m)));
})();
