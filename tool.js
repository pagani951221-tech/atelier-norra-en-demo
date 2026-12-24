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
