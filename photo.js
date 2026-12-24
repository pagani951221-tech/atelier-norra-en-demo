// The palette tool and the fees. Works without 3D; room.js listens to the "palette" event and shows the room in these materials.
(()=>{
const $=s=>document.querySelector(s),SL=['Walls','Floor','Sofa','Rug and curtains','Lamps and side table'],
SETS={pale:[['Limewash, oat','#DAD5CA'],['Pale ash boards','#C9B89C'],['Sage linen','#98A18C'],['Undyed wool','#ECE8DE'],['Dark green lacquer','#2F4A3A']],
warm:[['Clay paint, straw','#DCC69D'],['Honey oak','#B5854B'],['Tobacco corduroy','#7C5A3A'],['Oatmeal wool','#E9DDC6'],['Brushed brass','#A8874A']],
dark:[['Eggshell, forest green','#30483C'],['Smoked oak','#5F4837'],['Ochre wool','#BF9034'],['Chalk linen','#E4E0D5'],['Black steel','#1B1E20']]},KEYS=Object.keys(SETS);
let pick=['pale','pale','pale','pale','pale'];
const form=$('#pal'),chips=form.querySelector('.chips'),ans=form.querySelector('.ans');
SL.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.onclick=()=>{pick[i]=KEYS[(KEYS.indexOf(pick[i])+1)%3];show(i)};b.style.setProperty('--t',i==1?'url(m/oak.webp)':'url(m/linen.webp)');chips.append(b)});
form.addEventListener('change',e=>{pick=pick.map(()=>e.target.value);show()});form.addEventListener('submit',e=>e.preventDefault());
function show(one){
  const c=pick.map((k,i)=>SETS[k][i]),all=pick.every(k=>k==pick[0]);form.querySelectorAll('[name=set]').forEach(r=>r.checked=all&&r.value==pick[0]);
  [...chips.children].forEach((b,i)=>{b.style.setProperty('--c',c[i][1]);b.setAttribute('aria-label',`${SL[i]}: ${c[i][0]}. Change`);b.title=`${SL[i]}: ${c[i][0]}`});
  const w=10+(pick[0]=='dark');   // dark paint: an extra coat and its drying time
  ans.innerHTML=`${one==null?c[0][0]+', '+c[1][0].toLowerCase()+', '+c[2][0].toLowerCase():SL[one]+': '+c[one][0]}. A living room like this takes about <b>${w} weeks</b>, with a measured plan, a board of all five materials, a lighting plan and a shopping list.`;
  if(all)for(const[v,q]of[['--im',''],['--ip','-p']])$('.c6').style.setProperty(v,`url(img/s6${q}${pick[0]=='pale'?'':'-'+pick[0]}.webp)`);   // only seen without 3D
  document.documentElement.mix=pick.map(k=>KEYS.indexOf(k));dispatchEvent(new CustomEvent('palette'))}
show();
const F=[['Living room',1400,2300,4200,'10 weeks'],['Kitchen',1900,3600,6800,'13 weeks'],['Bedroom',1100,1800,3300,'8 weeks'],['Small office',900,1500,2600,'7 weeks'],['Hall and stairs',800,1400,2400,'6 weeks'],['Whole flat, up to 80 m²',3900,7200,13500,'5 to 6 months'],['One visit, no drawings']],$$=n=>'$'+n.toLocaleString('en-US'),bill=$('.bill'),fs=$('.rooms');
F.forEach(([n],i)=>{const l=document.createElement('label');l.innerHTML=`<input type="radio" name="room" value="${i}"${i?'':' checked'}><span>${n}</span>`;fs.append(l)});
const pay=i=>{const f=F[i];bill.innerHTML=f[1]?`<div><b>${$$(f[1])}</b><span>Plan and sample board</span></div><div><b>${$$(f[2])}</b><span>With working drawings</span></div><div><b>${$$(f[3])}</b><span>Start to finish</span></div><p>Usually ${f[4]}. You can stop after the board and do the rest yourself.</p>`:`<div><b>$180</b><span>An hour and a half at your home</span></div><p>Usually the same week. Taken off the fee if you go ahead.</p>`};
fs.addEventListener('change',e=>pay(+e.target.value));pay(0);
const head=$('header'),show_=$('.show'),solid=()=>head.classList.toggle('solid',show_.getBoundingClientRect().bottom<innerHeight-2);addEventListener('scroll',solid,{passive:true});addEventListener('resize',solid);solid();
})();

// The change: a door opens in the picture itself, and one walks through it into the next room.
const PV = {
  d: 1850, w: .56,
  swap({ box, a, b, W, H, mv, el, copy }) {
    const w = Math.min(W * .5, H * .4), h = w * 2.02, x = (W - w) / 2, y = (H - 60) * .97 - h, oy = y + h * .5, f = Math.max(7, w * .035), S = 1.12 * Math.max(W / w, 2 * oy / h, 2 * (H - oy) / h);
    const g = el('fxh', box, `transform-origin:${W / 2}px ${oy}px;perspective:${h * 2.4}px;perspective-origin:50% ${oy}px`);
    // the wall: the old picture with a hole in it
    copy(a, el('fxl', g, `inset:0;clip-path:path(evenodd,'M0 0H${W}V${H}H0ZM${x} ${y}h${w}v${h}h${-w}Z')`));
    // the way through is dark at first and gets light while the door opens
    mv(el('fxl', g, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:linear-gradient(90deg,rgba(20,18,14,.75),rgba(20,18,14,.35))`), { opacity: 1 }, { opacity: 0 }, .06, .5, 'ease-out');
    const leaf = el('fxl', g, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:0 50%;box-shadow:inset -2px 0 0 rgba(255,255,255,.6)`);
    copy(a, leaf, -x, -y);
    mv(el('fxh', leaf, 'background:linear-gradient(90deg,rgba(20,18,14,.7),rgba(20,18,14,.3))'), { opacity: 0 }, { opacity: 1 }, 0, .46, 'linear');
    // a knob
    el('fxl', leaf, `right:${w * .07}px;top:${h * .52}px;width:${w * .07}px;height:${w * .07}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#d9b56c 40%,#7d5a22);box-shadow:0 2px 5px rgba(0,0,0,.4)`);
    mv(leaf, { transform: 'rotateY(0deg)' }, { transform: 'rotateY(86deg)' }, .05, .6, 'cubic-bezier(.5,.02,.3,1)');
    el('fxl', g, `left:${x - f}px;top:${y - f}px;width:${w + 2 * f}px;height:${h + f}px;box-sizing:border-box;border:${f}px solid #F4F2EC;border-bottom:0;box-shadow:0 1px 0 1px rgba(0,0,0,.14),inset 0 0 0 1px rgba(0,0,0,.12)`);
    mv(g, { transform: 'scale(1)' }, { transform: `scale(${S})` }, .3, 1, 'cubic-bezier(.7,0,.55,1)');
    return b;
  }
};
// Photo version: one full-screen photograph per stop. Scrolling, the buttons, a sideways swipe or a tap on the picture bring the next one.
// How it changes is the site's own PV.swap: it puts the moving pieces into box and returns the scene that lies underneath; going back plays the same thing backwards.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], { min, max, abs, round } = Math;
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, show = $('.pv'), wall = $('.pw', show), SC = $$('.ps', wall), SAY = $$('.py>*', show), TB = $$('[data-go]', show);
  const N = SC.length - 1, D = PV.d || 1100, EZ = 'cubic-bezier(.66,0,.2,1)';
  let cur = 0, want = 0, busy = false, hold = null, ht = 0, drift = [];
  const el = (c, p, css = '', html = '') => { const e = document.createElement('div'); e.className = c; e.style.cssText = css; e.innerHTML = html; p?.append(e); return e; };
  const poly = P => `polygon(${P.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`;

  function prep(a, b, back) {
    const W = wall.clientWidth, H = wall.clientHeight, A = [], box = el('fx');
    box.setAttribute('aria-hidden', 'true');
    // a second copy of a whole scene, in the state it is in now
    const copy = (s, p, x = 0, y = 0) => {
      const c = s.cloneNode(true), t = getComputedStyle($('img', s)).transform;
      c.classList.add('on'); c.style.cssText += `;inset:auto;left:${x}px;top:${y}px;width:${W}px;height:${H}px`;
      $$('img', c).forEach(i => { i.style.transform = t; }); p?.append(c); return c;
    };
    // mv(piece, from, to, start 0..1, end 0..1, easing) or mv(piece, whole list of keyframes)
    const mv = (e, f, to, t0 = 0, t1 = 1, ez = EZ) => {
      let K = f;
      if (!Array.isArray(f)) { K = [{ ...f, offset: 0 }]; if (t0) K.push({ ...f, offset: t0 }); K.at(-1).easing = ez; K.push({ ...to, offset: t1 }); if (t1 < 1) K.push({ ...to, offset: 1 }); }
      A.push(e.animate(K, { duration: D, fill: 'both', direction: back ? 'reverse' : 'normal' })); return e;
    };
    // a window of radius R (css gives its shape) that moves and grows over the picture while scene b stands still behind it; f(0..1) gives x, y from the middle and the scale
    const iris = (R, css, f, t0 = 0, t1 = 1) => {
      const k0 = 2 * R / min(W, H), w = el('fxl', box, `left:${W / 2 - R}px;top:${H / 2 - R}px;width:${2 * R}px;height:${2 * R}px;${css}`), i = el('fxh', w), n = 44, K = [], L = [];
      copy(b, i, W / 2 * -1 + R, H / 2 * -1 + R);
      for (let j = 0; j <= n; j++) {
        const { x = 0, y = 0, s } = f(j / n), g = min(1, s * k0), o = t0 + (t1 - t0) * j / n;
        K.push({ transform: `translate(${x}px,${y}px) scale(${s})`, offset: o }); L.push({ transform: `scale(${min(k0, 1 / s)}) translate(${-x * g}px,${-y * g}px)`, offset: o });
      }
      [K, L].forEach(q => { if (t0) q.unshift({ ...q[0], offset: 0 }); if (t1 < 1) q.push({ ...q.at(-1), offset: 1 }); });
      mv(w, K); mv(i, L); return w;
    };
    // for coverings: scene a is there until the middle, then it is gone
    const till = (t = .5) => mv(copy(a, box), [{ opacity: 1, offset: 0 }, { opacity: 1, offset: t }, { opacity: 0, offset: t }, { opacity: 0, offset: 1 }]);
    const under = PV.swap({ box, a, b, W, H, P: W < H, copy, mv, el, poly, till, iris });
    if (!back && under == b) {
      $$('img', b).forEach(i => mv(i, { transform: 'scale(1.12)' }, { transform: 'none' }, .1, 1, 'cubic-bezier(.2,.6,.2,1)'));
      $$('.pt', b).forEach((e, i) => mv(e, { translate: '0 .4em', opacity: 0 }, { translate: '0 0', opacity: 1 }, min(.6, (PV.w ?? .4) + .08 * i), 1, 'cubic-bezier(.2,.7,.2,1)'));
    }
    return { box, A, under };
  }
  async function swing(a, b, back) {
    const { box, A, under } = prep(a, b, back);
    under.classList.add('on'); wall.append(box); (under == b ? a : b).classList.remove('on');
    await Promise.all(A.map(x => x.finished));
    (back ? a : b).classList.add('on'); (back ? b : a).classList.remove('on'); A.forEach(x => x.cancel()); box.remove();
  }
  const ready = s => Promise.race([Promise.all($$('img', s).map(m => { m.loading = 'eager'; return m.decode().catch(() => { }); })), new Promise(r => setTimeout(r, 900))]);
  const ui = i => {
    show.dataset.i = i;
    const s = SC[i].style;
    document.documentElement.style.setProperty('--hk', s.getPropertyValue('--h') || s.getPropertyValue('--k'));
    SAY.forEach((e, k) => e.classList.toggle('on', k == i));
    TB.forEach(e => e.setAttribute('aria-pressed', e.dataset.go == i));
    dispatchEvent(new CustomEvent('stop', { detail: i }));
  };
  // while a picture stands still the camera moves in a little
  const live = () => { drift.forEach(d => d.cancel()); if (!RM) drift = $$('img', SC[cur]).map(i => i.animate([{ transform: 'none' }, { transform: 'scale(1.05)' }], { duration: 9000, easing: 'cubic-bezier(.35,0,.65,1)', fill: 'forwards' })); };
  async function go(i) {
    want = i; ui(i); if (busy) return; busy = true;
    while (cur != want) {
      const a = cur, b = want;
      await ready(SC[b]);
      if (!RM) await swing(SC[min(a, b)], SC[max(a, b)], b < a);
      cur = b; SC.forEach((s, k) => s.classList.toggle('on', k == b)); live();
    }
    busy = false;
  }
  const span = () => show.offsetHeight - innerHeight, at = () => round(min(1, max(0, (scrollY - show.offsetTop) / span())) * N);
  // a button goes straight to its picture; the scroll position follows without playing the ones in between
  const jump = i => {
    hold = show.offsetTop + span() * i / N; clearTimeout(ht); ht = setTimeout(() => { hold = null; }, 1800);
    scrollTo({ top: hold, behavior: RM ? 'instant' : 'smooth' }); go(i);
  };
  addEventListener('scroll', () => {
    if (hold != null) { if (abs(scrollY - hold) < 3) hold = null; return; }
    const i = at(); if (i != want) go(i);
  }, { passive: true });
  ['wheel', 'touchstart'].forEach(e => addEventListener(e, () => { hold = null; }, { passive: true }));
  TB.forEach(b => b.addEventListener('click', () => jump(+b.dataset.go)));
  let x0 = 0, y0 = 0;
  wall.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  wall.addEventListener('pointerup', e => {
    if (e.button || e.target.closest('a,button,label')) return;
    const x = e.clientX - x0, y = e.clientY - y0, i = abs(x) > 44 && abs(x) > 1.4 * abs(y) ? want - Math.sign(x) : abs(x) + abs(y) < 9 ? want + 1 : want;
    if (i != want && i >= 0 && i <= N) jump(i);
  });
  // the first time such layers are drawn costs a hitch: draw the middle of one change once, almost transparent, right after loading
  addEventListener('load', async () => {
    for (const s of SC) await ready(s);
    if (RM || busy || cur) return;
    const { box, A } = prep(SC[0], SC[1]);
    box.style.opacity = .004;
    A.forEach(x => { if (box.contains(x.effect.target)) { x.pause(); x.currentTime = D * .45; } else x.cancel(); });
    wall.append(box); setTimeout(() => { A.forEach(x => x.cancel()); box.remove(); }, 250);
  });
  ui(0); live(); if (at()) go(at());
})();
