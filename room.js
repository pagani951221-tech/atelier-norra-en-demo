// The room. Every picture was rendered beforehand in Blender (src/blend); this file finds the right one for each hour and each place in the scroll.
// First screen: 72 pictures of one day, moved by hand. Then a film of 201 pictures, moved by the scroll. While something moves two neighbours are blended, at rest there is always one whole picture.
// Without WebGL or a video decoder the page shows its stills instead (class no3d, style.css).
(()=>{
const E=document.documentElement;if(E.classList.contains('no3d'))return;
const $=s=>document.querySelector(s),{sin,cos,asin,atan2,exp,min,max,abs,floor,round,hypot,sign,PI}=Math;
const cl=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=x=>(x=cl(x))*x*(3-2*x),rad=PI/180;
const sec=$('.show'),pin=$('.pin'),cv=$('.pin canvas'),first=$('.still img'),li=[...document.querySelectorAll('.caps li')],hour=$('#hour'),clock=$('#clock'),night=$('#night');
const gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true}),out=()=>{E.classList.remove('live');E.classList.add('no3d')};
if(!gl)return out();
const VER='?v=9',COARSE=matchMedia('(pointer:coarse)').matches;

// ── the numbers of the pictures (src/blend/scene.py, sheets.py; src/test.py numbers compares them) ──
// camera at the six stops: turn, eye height, distance, pivot x and z, points a metre, where the pivot stands on the page, horizon
const CAM={d:[[33,3.1,9.6,-.15,0,170,908,190],[39,3.3,9,-.2,0,168,896,175],[27,2.6,8.2,-.1,.3,178,922,205],[21,2.7,8.6,-.4,0,176,922,200],[29,2.6,8.6,-.1,-.2,168,955,200],[35,2.9,9.4,-.15,0,170,908,190]],
  m:[[28,2.6,8,-.7,-.35,113,196,176],[30,2.7,7.8,-.85,-.4,113,205,158],[26,2.3,6.8,-.8,.2,134,205,188],[22,2.4,7.4,-1.15,0,118,236,180],[26,2.3,7,-.62,-.45,120,195,185],[30,2.5,7.6,-1.05,-.35,99,187,186]]};
const HOUR=[9.75,9.1,10.7,11.5,13.8,20.2],BOX={d:[-2.64,-2.19,2.05,1.9],m:[-2.64,-2.19,2.05,1.2]};   // the room from outside: left, back, right, front
const ARC={d:[[-1.6,2.8,.25],[1.8,1.1,2.6]],m:[[-1.1,2.62,-.5],[1.2,1.15,1.6]]},REG={d:[0,0,1440,900],m:[-150,80,720,704]};   // REG: which part of the page a picture shows, in points
const START=9.75,idx=h=>h<=START?(h-8)/.175:10+(h-START)*61/11.25,hrs=i=>i<=10?8+.175*i:START+(i-10)*11.25/61,LAST=71;
const SKY=[[7.6,0xE9E6DF],[10,0xE4E5E1],[16,0xE5E4DE],[17.6,0xE3DAD3],[19,0xC8CCD8],[21,0xBFC4D2]].map(([h,c])=>[h,[c>>16,c>>8&255,c&255].map(x=>x/255)]);
const sky=h=>{let i=0;while(i<SKY.length-2&&h>SKY[i+1][0])i++;const[a,b]=[SKY[i],SKY[i+1]],t=cl((h-a[0])/(b[0]-a[0]));return a[1].map((x,j)=>lerp(x,b[1][j],t))};
const sunAt=h=>{const a=(h-12.35)*15*rad,L=55*rad,e=asin(cos(L)*cos(a)),f=atan2(sin(a),sin(L)*cos(a))+10*rad;return[-cos(f)*cos(e),sin(e),-sin(f)*cos(e)]};
let kind='d';
const between=(K,t)=>{const i=min(4,floor(t)),u=sm(t-i);return[K[i],K[i+1],u]};
const camAt=t=>{const[a,b,u]=between(CAM[kind],t);return a.map((x,j)=>lerp(x,b[j],u))},hourAt=t=>{const[a,b,u]=between(HOUR,t);return lerp(a,b,u)};
const project=([az,hc,d,px,pz,s,X,Y],[x,y,z])=>{const S=sin(az*rad),C=cos(az*rad),a=x-px-S*d,b=y-hc,c=z-pz-C*d,q=-(a*S+c*C);return[X+s*d*(a*C-c*S)/q,Y-s*d*b/q]};
const onArc=(c,h)=>{const[o,r]=ARC[kind],v=sunAt(h);return project(c,o.map((x,j)=>x+r[j]*v[j]))};

// ── drawing: one quad ──
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
// a,b: two neighbours of a film, s: the sharp picture of a stop, z: the next sharp one. Outside the picture its last row runs out into the page colour, so there is no edge to see; at the top of the phone's picture everything fades before the edge, or the furniture that flies in would run out in streaks.
// f: how far every part of a moves until b (w: how much a full byte is, 0 = not known): both are pushed towards each other before one is laid over the other, or a slow scroll shows everything twice.
const FS=`precision highp float;uniform sampler2D a,b,s,z,f;uniform vec4 P,R;uniform vec3 g,k;uniform float w;
vec2 way(vec2 u){vec4 q=texture2D(f,u);return((q.rb*256.+q.ga)*(2./257.)-1.)*w;}
vec2 edge(vec2 p){return 1.-smoothstep(.42,.5,abs(p-.5));}
vec3 film(vec2 u,float t){float j=smoothstep(.14,.86,t),i=1.-j;vec2 p=u,q=u;if(w>0.){vec2 m=way(u);m=way(u+m*(.5-t));p=u-m*t;q=u+m*(1.-t);vec2 e=edge(p),g=edge(q);float x=e.x*e.y*i,y=g.x*g.y*j;if(x+y>1e-4){i=x;j=y;}}return(texture2D(a,p).rgb*i+texture2D(b,q).rgb*j)/(i+j);}
void main(){vec2 q=(vec2(gl_FragCoord.x,P.w-gl_FragCoord.y)-P.xy)/P.z,u=(q-R.xy)/R.zw,c=clamp(u,.0016,.9984);
vec3 x=film(c,k.x);if(k.y>0.)x=mix(x,texture2D(s,c).rgb,k.y);if(k.z>0.)x=mix(x,texture2D(z,c).rgb,k.z);
gl_FragColor=vec4(mix(x,g,max(smoothstep(0.,90.,length((u-c)*R.zw)),R.y>0.?1.-smoothstep(0.,46.,q.y-R.y):0.)),1.);}`;
// the seventh stop: how much lighter or darker each colour gets with another material (src/reel.py mix), added up as powers of two on the light of the plain picture
const MIX=`precision highp float;uniform sampler2D o,m0,m1,m2,m3,m4;uniform vec2 n,w0,w1,w2,w3,w4;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec2 u=gl_FragCoord.xy/n;vec3 y=max((lin(texture2D(o,u).rgb)-.0035)/.988,0.),v=min((y-.4)/.6,.98);y=mix(y,.4+.6*(1.05*v/(1.05-v)),step(.4,y));
y*=exp2(texture2D(m0,u).rgb*w0.x+w0.y+texture2D(m1,u).rgb*w1.x+w1.y+texture2D(m2,u).rgb*w2.x+w2.y+texture2D(m3,u).rgb*w3.x+w3.y+texture2D(m4,u).rgb*w4.x+w4.y);
v=max(y-.4,0.)/.6;y=mix(y,.4+.6*min(1.05*v/(v+1.05),.98),step(.4,y));gl_FragColor=vec4(srgb(y*.988+.0035),1.);}`;
let main,mixer,blank;
const program=(fs,names)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}
  gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'shader');const u={p};names.split(' ').forEach(n=>u[n]=gl.getUniformLocation(p,n));return u};
const texture=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);return t};
const setup=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  main=program(FS,'a b s z f P R g k w');mixer=program(MIX,'o m0 m1 m2 m3 m4 n w0 w1 w2 w3 w4');blank=texture();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([228,229,225,255]))};
const bind=(p,T)=>{gl.useProgram(p.p);T.forEach(([n,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t||blank);gl.uniform1i(p[n],i)})};

// how far the parts of the pictures move (film/<d|m>-flow.bin, _shared/3d/flow.py): for every pair a plane and what is left over it on a coarse grid -> one small picture, two bytes for x and two for y
const flow=async url=>{const r=await fetch(url,{priority:'low'});if(!r.ok)throw r.status;const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[X,Y,N]=new Uint16Array(b,0,3),P=new Float32Array(b,8,N*7),D=new Int8Array(b,8+N*28),v=new Float32Array(X*Y*2),o=new Uint8Array(X*Y*4);
  return i=>{const p=P.subarray(i*7,i*7+7);if(!p[0])return 0;let m=1e-6,j=i*2*X*Y;for(let k=0;k<2;k++)for(let y=0,c=0;y<Y;y++)for(let x=0,s=c;x<X;x++){s=(s+D[j++])<<24>>24;if(!x)c=s;m=max(m,abs(v[(y*X+x)*2+k]=s/127*p[0]+p[1+3*k]+p[2+3*k]*((x+.5)/X-.5)+p[3+3*k]*((y+.5)/Y-.5)))}
    for(let n=0;n<v.length;n++){const q=round((v[n]/m+1)*32767.5);o[n*2]=q>>8;o[n*2+1]=q&255}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,X,Y,0,gl.RGBA,gl.UNSIGNED_BYTE,o);return m}};

// ── a row of pictures in H.264: film/<d|m>-<name>.bin = length, list, then the pictures in the order they are needed (every twelfth, every fourth, the rest; for the film the stops, every eighth, the rest) ──
class Reel{
  constructor(name,n){Object.assign(this,{name,n,at:new Map,size:new Map,cache:new Map,pool:[],busy:new Set,last:-9,pushed:0,got:0,dead:0,dir:1,pos:0})}
  async load(){if(this.asked)return;this.asked=true;const k=kind;try{
    const r=await fetch(`film/${k}-${this.name}.bin${VER}`);if(!r.ok)throw r.status;const rd=r.body.getReader();let b=new Uint8Array(1<<16),n=0,h,j=0,o=0;
    for(;;){const{done,value}=await rd.read();if(k!=kind)return rd.cancel();if(done)break;if(n+value.length>b.length){const c=new Uint8Array(max(n+value.length,b.length*2));c.set(b.subarray(0,n));b=c}b.set(value,n);n+=value.length;
      if(!h&&n>4){const m=new DataView(b.buffer).getUint32(0,true);if(n>=4+m){h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+m)));o=4+m;const c=new Uint8Array(max(n,o+h.size.reduce((x,y)=>x+y,0)));c.set(b.subarray(0,n));b=c;this.keys=h.key;this.h=h;this.max=2*h.gap+(COARSE?1:3);if(this.name=='film')flow(`film/${k}-flow.bin${VER}`).then(f=>{if(k==kind){this.flow=f;kick()}},e=>console.warn('flow',e))}}
      if(h){this.buf=b;while(j<h.ids.length&&o+h.size[j]<=n){this.at.set(h.ids[j],o);this.size.set(h.ids[j],h.size[j]);o+=h.size[j++]}if(j>=h.first)this.go?.();kick()}}
    this.done=true}catch(e){console.warn(this.name,e);if(!this.h&&!live)out();this.go?.()}}
  open(){this.dec=new VideoDecoder({output:f=>{const n=round(f.timestamp/1e3);this.busy.delete(n);if(!this.cache.has(n))this.keep(n,f);f.close();kick()},error:e=>{   // Quota: the browser took the decoder back while the tab was in the background
      console.warn(this.name,e);this.dec=null;this.busy.clear();if(e.name!='QuotaExceededError'&&++this.dead>4)this.broken=true;kick()}});
    this.dec.configure({codec:this.h.codec,codedWidth:this.h.w,codedHeight:this.h.h,optimizeForLatency:true});this.last=-9;this.busy.clear()}
  // a new picture takes the place of the one that is farthest from where we are
  keep(n,f){let t;if(this.cache.size<this.max)t=this.pool.pop()||texture();else{let w=-1,far=-1;for(const k of this.cache.keys()){if(this.shown?.includes(k))continue;const d=abs(k-this.pos)+((k-this.pos)*this.dir<0?2:0);if(d>far){far=d;w=k}}if(far<=abs(n-this.pos))return;t=this.cache.get(w);this.cache.delete(w)}
    gl.bindTexture(gl.TEXTURE_2D,t);const put=x=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,x);
    try{put(f)}catch{const c=this.c||=Object.assign(document.createElement('canvas'),{width:this.h.w,height:this.h.h});c.getContext('2d').drawImage(f,0,0,c.width,c.height);put(c)}   // older browsers decode, but take no video frame as a texture
    this.cache.set(n,t)}
  need(n){if(!this.h||this.broken||n<0||n>=this.n||this.cache.has(n)||this.busy.has(n))return;let k=n;while(!this.keys.includes(k))k--;
    for(let j=k;j<=n;j++)if(!this.at.has(j)){k=n=this.keys.reduce((a,x)=>this.at.has(x)&&(a<0||abs(x-n)<abs(a-n))?x:a,-1);if(n<0||this.cache.has(n)||this.busy.has(n))return;break}   // not here yet: the nearest one that stands on its own
    if(!this.dec)this.open();if(this.dec.decodeQueueSize>14||this.pushing)return;
    for(let j=this.last>=k&&this.last<n?this.last+1:k;j<=n;j++){const o=this.at.get(j);this.dec.decode(new EncodedVideoChunk({type:this.keys.includes(j)?'key':'delta',timestamp:j*1e3,data:this.buf.subarray(o,o+this.size.get(j))}));this.busy.add(j);this.last=j}this.pushed=performance.now()}
  // the two pictures for a place between them, or the nearest there is
  pair(p,ahead){this.pos=p;const A=min(this.n-1,floor(p+1e-4)),B=min(this.n-1,A+1),fr=p-A,m=this.cache;this.need(A);if(fr>.004)this.need(B);
    if(ahead&&this.h&&(this.dec?.decodeQueueSize||0)<6){if(this.dir>0)for(let i=1;i<6;i++)this.need(min(this.n-1,B+i-1));else{let k=A;while(k>0&&!this.keys.includes(k))k--;this.need(k-1);this.need(B)}}
    if(this.busy.size&&this.dec&&!this.dec.decodeQueueSize&&!this.pushing&&performance.now()-this.pushed>180){this.last=-9;this.pushing=this.dec.flush().catch(()=>{}).then(()=>{this.pushing=null;this.busy.clear();kick()})}   // some decoders hold the last picture back until more comes
    const a=m.get(A),b=m.get(B);if(a&&(b||fr<.004)){this.shown=[A,b?B:A];return[a,b||a,b&&b!=a?fr:0,b&&b!=a?this.way(A):0]}
    let n=a?A:b?B:-1;if(n<0)for(const k of m.keys())if(n<0||abs(k-p)<abs(n-p))n=k;this.shown=[n,n];return n<0?null:[m.get(n),m.get(n),0,0]}
  way(A){if(!this.flow)return 0;this.ways||=texture();if(this.at_!==A){this.at_=A;gl.bindTexture(gl.TEXTURE_2D,this.ways);this.w=this.flow(A)}return this.w}
  whole(n){return this.shown?.[0]==n&&this.cache.has(n)}
  drop(gone){if(!gone)for(const t of[...this.cache.values(),...this.pool,this.ways])gl.deleteTexture(t);this.ways=this.at_=null;this.cache.clear();this.pool=[];this.shown=null;this.busy.clear();this.last=-9;try{this.dec?.close()}catch{}this.dec=null}
}
let day,film;
const reels=()=>{day?.drop();film?.drop();day=new Reel('day',72);film=new Reel('film',201);day.go=()=>film.load()};

// ── the sharp pictures of the stops ──
const pics=new Map;   // name -> {t: texture, w, h}
const file=n=>`img/${n}${kind=='m'?'-p':''}.webp${VER}`;
const pic=n=>{if(pics.has(n)){const p=pics.get(n);pics.delete(n);pics.set(n,p);return p.t&&p}const p={},k=kind;pics.set(n,p);
  (async()=>{const b=await createImageBitmap(await(await fetch(file(n))).blob());if(k!=kind||pics.get(n)!=p)return;p.w=b.width;p.h=b.height;p.t=texture(b);b.close();
    for(const[o,q]of pics)if(pics.size>(COARSE?4:7)&&q.t&&o!='s0'&&q!=sharp&&q!=next&&q!=p){gl.deleteTexture(q.t);pics.delete(o)}kick()})().catch(e=>{console.warn(n,e);p.bad=true})};
// materials: choice 0, 1 or 2 for walls, floor, sofa, cloth, lamps. The small files come when the visitor is near; on the graphics card there are only the ones in use
const SLOT=['walls','floor','sofa','cloth','lamps'];let files=null,maps=new Map,mixed=null;
const near=()=>{if(files)return;files={};fetch('img/mix/range.json'+VER).then(r=>r.json()).then(j=>{files.range=j[kind];kick()}).catch(()=>{});for(const n of SLOT)for(const c of[1,2])files[n+c]=fetch(file('mix/'+n+c)).then(r=>r.blob())};
const map=n=>{const m=maps.get(n);if(m)return m.t&&m;const q={};maps.set(n,q);files[n].then(b=>createImageBitmap(b)).then(b=>{if(maps.get(n)==q){q.t=texture(b);kick()}b.close()}).catch(e=>console.warn(n,e))};
const mix=()=>{near();const c=E.mix||[0,0,0,0,0],key=c.join(''),base=pic('s4');if(!base||!files.range)return mixed||base;if(mixed?.key==key)return mixed;if(key=='00000'){if(mixed&&mixed!=sharp&&mixed!=next)gl.deleteTexture(mixed.t);mixed=null;return base}
  const T=c.map((v,i)=>v?map(SLOT[i]+v):0);if(T.some(t=>t===undefined))return mixed||base;   // still on its way
  const t=texture(),f=gl.createFramebuffer();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,base.w,base.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  bind(mixer,[['o',base.t],...T.map((x,i)=>['m'+i,x&&x.t])]);gl.uniform2f(mixer.n,base.w,base.h);T.forEach((x,i)=>{const[lo,hi]=x?files.range[SLOT[i]+c[i]]:[0,0];gl.uniform2f(mixer['w'+i],hi-lo,lo)});gl.viewport(0,0,base.w,base.h);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);for(const[n,m]of maps)if(m.t&&!T.includes(m)){gl.deleteTexture(m.t);maps.delete(n)}
  if(mixed&&mixed!=sharp&&mixed!=next)gl.deleteTexture(mixed.t);return mixed={t,key,own:true}};

// ── the sun's path: thin line, a dot an hour, the sun. It ends where the room stands in front of it ──
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','sun');svg.setAttribute('aria-hidden','true');
svg.innerHTML='<defs><clipPath id="behind"><path clip-rule="evenodd"/></clipPath><radialGradient id="glow"><stop offset="0" stop-color="#ffcc85" stop-opacity=".62"/><stop offset=".35" stop-color="#ffcc85" stop-opacity=".40"/><stop offset=".7" stop-color="#ffcc85" stop-opacity=".09"/><stop offset="1" stop-color="#ffcc85" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#behind)"><g fill="none" stroke-linecap="round"><path/><path/><path/></g><circle fill="url(#glow)"/><circle fill="#ffc04e"/></g>';
cv.after(svg);const cut=svg.querySelector('clipPath path'),ink=svg.querySelector('g g'),[line,dots,big]=ink.children,[glow,disc]=svg.querySelectorAll('circle');let sunXY=[0,0],drawn='';
const sunDraw=(t,h,[s,x,y])=>{const c=camAt(t),at=p=>[p[0]*s+x,p[1]*s+y],w=(kind=='d'?20:14)*s,up=cl((sunAt(h)[1]+.03)/.05),key=[t.toFixed(4),s,x,y,W,H,kind].join();sunXY=at(onArc(c,h));
  if(key!=drawn){drawn=key;const[l,b,r,f]=BOX[kind],P=h=>at(onArc(c,h)).map(v=>v.toFixed(1)).join(' '),dot=L=>L.map(h=>`M${P(h)}h.01`).join(''),L=[];for(let h=5.4;h<=19.3;h+=.2317)L.push(P(h));
    line.setAttribute('d','M'+L.join('L'));dots.setAttribute('d',dot([7,8,10,11,13,14,16,17,19]));big.setAttribute('d',dot([6,9,12,15,18]));
    line.setAttribute('stroke-width',max(1,1.1*s));dots.setAttribute('stroke-width',max(3,3.8*s));big.setAttribute('stroke-width',max(4.6,5.8*s));
    cut.setAttribute('d',`M-99-99H${W+99}V${H+199}H-99Z M`+[[l,2.8,f],[l,2.8,b],[r,2.8,b],[r,-.3,b],[r,-.3,f],[l,-.3,f]].map(p=>at(project(c,p)).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z')}
  const e=cl((h-17.1)/1);ink.setAttribute('stroke',`rgb(${[[70,120],[74,126],[66,150]].map(([a,b])=>round(lerp(a,b,e)))})`);line.setAttribute('opacity',.42);dots.setAttribute('opacity',.6);big.setAttribute('opacity',.6);
  for(const[o,r]of[[glow,w*4.4],[disc,w]]){o.setAttribute('cx',sunXY[0].toFixed(1));o.setAttribute('cy',sunXY[1].toFixed(1));o.setAttribute('r',r.toFixed(1));o.setAttribute('opacity',min(.99,up).toFixed(2))}};   // .99: see-through from the start, or the browser stops for .2 s at dusk to learn how to draw that

// ── where we are ──
let W=0,H=0,dpr=1,F=null,live=false,on=true,raf=0,last=0,seg=0;
let user=START,want=10,hf=10,moved=0,run=null,held=null;   // hf: the hour on the screen, as a place in the row of 72; want: where it is going
let fresh=true,share=0,fp=0,rest=1,off=0,from=0,sharp=null,next=null,ks=0,kz=0;               // fp: the film on the screen; 0 to 200 forwards, 200 to 240 back again from evening to afternoon for the seventh stop
const kick=()=>{if(!raf&&on&&live)raf=requestAnimationFrame(frame)};
const say=h=>{const q=round(h*4)/4,s=`${floor(q)}:${String(q%1*60).padStart(2,'0')}`;if(clock.textContent!=s){clock.textContent=s;hour.value=q;hour.setAttribute('aria-valuetext',s)}const n=h>18?'Back to the morning':'See it at night';if(night.textContent!=n)night.textContent=n};
const set=h=>{user=min(21,max(8,h));want=idx(user);moved=performance.now();run=null;kick()};
const go=(h,ms)=>{if(h>20.9)pic('night');run={a:hf,b:idx(h),t:performance.now(),ms};user=h;moved=0;kick()};
const place=v=>{const i=min(5,floor(v)),u=sm(v-i);return F[i].map((a,j)=>lerp(a,F[i+1][j],u))};
function frame(now){raf=0;const dt=min(.05,max(.001,(now-last)/1e3));last=now;
  const r=sec.getBoundingClientRect(),f=(share=cl(-r.top/max(1,r.height-H)))*6.5,i=min(6,floor(f)),t=i>5?0:cl((f-i-.36)/.6),to=(i+t)*40,at=t>.6?i+1:t<.3?i:-1;let busy=false;
  if(at!=seg){seg=at;li.forEach((e,j)=>e.classList.toggle('on',j==at))}
  if(fresh){fresh=false;fp=to}   // the page was opened further down
  const story=to>0||fp>0;cv.classList.toggle('grab',!story);
  if(story&&hf!=10&&run?.b!=10){held=null;go(START,300)}   // somebody moved the sun and scrolls on: it runs home first, the film begins at 9:45
  if(run){const p=cl((now-run.t)/run.ms);hf=want=p<1?lerp(run.a,run.b,run.ms>999?p<.5?4*p**3:1-(2-2*p)**3/2:sm(p)):run.b;if(p==1){run=null;hf=want=round(hf)}busy=true}
  else if(!story){if(now-moved>140)want=round(want);const d=want-hf;day.dir=d<0?-1:1;hf=abs(d)<.012?want:hf+d*(1-exp(-dt*15));busy=hf!=want||now-moved<200}
  if(story&&hf==10){const gap=to-fp;if(abs(gap)>1e-3)film.dir=(gap>0?1:-1)*(fp>200?-1:1);const s=dt*(150+4*abs(gap));fp=abs(gap)<=s?to:fp+sign(gap)*s;const w=fp>200?400-fp:fp;if(abs(gap)>.004){rest=0;from=off*=exp(-dt*10)}else{rest=min(1,rest+dt/.5);off=lerp(from,round(w)-w,sm(rest))}if(rest<1)busy=true}   // when the scroll rests the film glides on to the nearest whole picture, and back to its place when it goes on
  const inFilm=fp>0||story&&hf==10,p=fp>200?400-fp:fp,v=fp/40,R=inFilm?film:day,h=inFilm?hourAt(p/40):hrs(hf);
  const own=R.pair(inFilm?max(0,p+off):hf,true),T=own||(inFilm&&day.pair(10));
  // at rest the sharp picture of the stop comes up over the film
  const s=round(v),stop=inFilm?(abs(v-s)<1e-3&&rest>.2?s:-1):hf!=want||run?-1:hf==10?0:hf==LAST?7:-1,name=n=>n==6?mix():n==7?pic('night'):n<0?null:pic('s'+n);let g=stop<0?null:name(stop)||null;if(inFilm)for(const n of[s,s+(to>fp?1:-1)])if(n>=0&&n<7&&abs(v-n)<.75)name(n);
  if(!T&&!g)g=sharp||pic('s0')||null;   // nothing decoded yet: the picture that is there stays
  if(fp>170)near();if(COARSE&&fp>120&&own&&day.cache.size)day.drop();   // a phone's memory is small, the day is far away here
  const leave=()=>{if(sharp?.own&&sharp!=g){gl.deleteTexture(sharp.t);if(mixed==sharp)mixed=null}};
  if(!next&&stop==6&&sharp&&g&&g!=sharp&&ks==1)next=g;   // other materials: one sharp picture goes over into the next
  if(next&&stop==6){kz=min(1,kz+dt/.3);busy=true;if(kz==1){const old=sharp;sharp=next;next=null;kz=0;if(old.own)gl.deleteTexture(old.t)}}
  else{if(next){if(next.own){gl.deleteTexture(next.t);if(mixed==next)mixed=null}next=null;kz=0}
    if(g&&g==sharp){ks=min(1,ks+dt/.24);if(ks<1)busy=true}else{ks=max(0,ks-dt/.12);if(!ks||!T&&g){leave();sharp=g;if(!T)ks=g?1:0}if(ks||g)busy=true}}
  const q=place(v),[A,B,k,w=0]=T||[blank,blank,0];gl.viewport(0,0,cv.width,cv.height);bind(main,[['a',A],['b',B],['s',sharp?.t],['z',next?.t],['f',film.ways]]);gl.uniform1f(main.w,w);gl.uniform4f(main.P,q[1]*dpr,q[2]*dpr,q[0]*dpr,cv.height);gl.uniform4f(main.R,...REG[kind]);gl.uniform3f(main.g,...sky(h));gl.uniform3f(main.k,k,ks,kz);gl.drawArrays(gl.TRIANGLES,0,3);
  sunDraw(p/40,h,q);say(story?START:run?hrs(hf):user);
  if(busy||R.busy.size)kick()}

// ── size, start, and what a hand can do ──
const size=()=>{W=pin.clientWidth;H=pin.clientHeight;if(!W||!H)return;const k=matchMedia('(max-aspect-ratio:19/20)').matches?'m':'d';F=self.fit();if(k!=kind||!day){kind=k;if(day&&share>0&&share<1)scrollTo({top:sec.offsetTop+share*(sec.offsetHeight-H),behavior:'instant'});   // a phone that is turned keeps its stop
    for(const p of[...pics.values(),...maps.values()])p.t&&gl.deleteTexture(p.t);pics.clear();maps.clear();files=null;sharp=next=mixed=null;ks=kz=0;reels();begin()}
  dpr=min(devicePixelRatio||1,k=='m'?2.7:2);const h=cv.clientHeight,w=round(W*dpr),t=round(h*dpr);if(cv.width!=w||cv.height!=t){cv.width=w;cv.height=t;svg.setAttribute('viewBox',`0 0 ${W} ${h}`)}
  if(live){cancelAnimationFrame(raf);frame(performance.now())}};   // at once: a canvas is empty after a change of size
// the first picture is on the page already; the canvas takes it over at the same place, then the hours come in behind it
let begun=false;const begin=async()=>{const k=kind;if(!begun){begun=true;try{await first.decode()}catch{}if(k!=kind)return;
    if(first.naturalWidth){pics.set('s0',sharp={t:texture(first),w:first.naturalWidth,h:first.naturalHeight});ks=1}}
  live=true;cv.dataset.ready=1;kick();requestAnimationFrame(()=>requestAnimationFrame(()=>E.classList.add('live')));day.load();if(scrollY>40)film.load();
  // the samples of the last stop are drawn once now, too faint to see: the browser needs .15 s to learn how, and later that would hold up the film
  setTimeout(()=>{const e=li[6],s=e.style;if(fp||scrollY>40)return;e.inert=true;s.transition='none';s.visibility='visible';s.opacity=.01;setTimeout(()=>{s.transition=s.visibility=s.opacity='';e.inert=false},200)},1500)};
const boot=async()=>{if(!(await VideoDecoder.isConfigSupported({codec:'avc1.640032',codedWidth:1600,codedHeight:1008}).catch(()=>({}))).supported)return out();
  try{setup()}catch(e){console.warn(e);return out()}if(scrollY>40)E.classList.add('cut');
  size();new ResizeObserver(size).observe(pin);document.fonts?.ready.then(size);addEventListener('scroll',()=>{film?.load();kick()},{passive:true});
  new IntersectionObserver(([e])=>{on=e.isIntersecting;kick()}).observe(pin)};
// graphics lost: the still of this stop until they are back, and the page without 3D if they do not come back
let gone=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();live=false;E.classList.remove('live');const n=min(5,round(fp/40)),q=fp?F[n]:F[0];$('.still source').srcset=first.src=file(fp?'s'+n:'s0');self.fit(q);gone=setTimeout(out,4000)});
cv.addEventListener('webglcontextrestored',()=>{clearTimeout(gone);for(const r of[day,film]){r.cache.clear();r.pool=[];r.drop(true);r.dead=0}pics.clear();maps.clear();sharp=next=mixed=null;ks=kz=0;drawn='';setup();live=true;E.classList.add('live');kick()});

hour.addEventListener('input',()=>{if(!fp)go(+hour.value,260)});night.addEventListener('click',()=>go(user>18?START:21,2600));
// sideways on the room moves the sun, up and down stays with the page (touch-action: pan-y). Whoever takes the sun itself leads it along its path.
cv.addEventListener('pointerdown',e=>{if(e.button||fp>0||!F)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;held={id:e.pointerId,x,y,h:run?hrs(hf):user,sun:hypot(x-sunXY[0],y-sunXY[1])<max(34,30*F[0][0]),live:false};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(!held||held.id!=e.pointerId){if(!held&&e.pointerType=='mouse')cv.classList.toggle('sunny',!fp&&hypot(x-sunXY[0],y-sunXY[1])<30);return}
  if(!held.live){if(abs(x-held.x)<(held.sun?2:4)&&!(held.sun&&abs(y-held.y)>3))return;held.live=true}
  if(!held.sun)return set(held.h+(x-held.x)/W*(kind=='m'?12:14));
  const c=camAt(0),[s,X,Y]=F[0];let n=user,d=1e9;for(let h=max(8,user-3);h<=min(21,user+3);h+=.05){const q=onArc(c,h),e=hypot(q[0]*s+X-x,q[1]*s+Y-y);if(e<d){d=e;n=h}}set(n)});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(held?.id==e.pointerId)held=null});
addEventListener('palette',kick);
self.norra={set,go,project,onArc,camAt,sky,hourAt,get state(){return{hf,want,user,fp,off,seg,ks,kz,rest,kind,F,W,H,dpr,live,sun:sunXY,cache:[day?.cache.size,film?.cache.size],loaded:[day?.at.size,film?.at.size],shown:[day?.shown,film?.shown],mix:mixed?.key,pics:[...pics.keys()],busy:!!raf}}};
boot();
})();
