const {BARS,NAMES,SECS,OPEN,BPM,SPB,SHIFT}=window.TAB;
const $=s=>document.querySelector(s),cells=[...document.querySelectorAll('.bar')];
const marks=()=>{for(const t of document.querySelectorAll(".tab")){let y=-1e9;for(const b of t.children){const n=b.offsetTop;b.classList.toggle("r0",Math.abs(n-y)>4);y=n}}};
new ResizeObserver(marks).observe(document.querySelector("main"));
/* ---- neck: the shape the hand holds (hold.js) with the strings to sound lit up. Always on screen ---- */
const neck=$('#neck'),fx=n=>1-2**(-n/12),NS=Math.max(0,...BARS.flatMap(b=>b[1].flatMap(e=>e[2].map(q=>q[1]))));
let geo=null,at=[0,-1];
function drawNeck(){
  const w=neck.clientWidth,h=neck.clientHeight;if(!w)return;
  const last=Math.max(w<560?10:w<1000?13:17,NS+1),x0=40,k=(w-x0+20)/fx(last),X=n=>x0+k*fx(n),top=h*.11,gap=(h*.68)/5,Y=s=>top+(s-1)*gap;geo={X,Y,gap,x0,h,w};
  let o=`<rect x="${x0-6}" y="${top-gap*.45}" width="6" height="${gap*5.9}" fill="#f4efe4"/>`;
  for(let n=1;n<=last;n++)o+=`<path d="M${X(n)} ${top-gap*.45}v${gap*5.9}" stroke="#8f8779" stroke-width="2"/>`;
  for(let n=1;n<=last;n++)if([3,5,7,9,12,15,17,19].includes(n)){const c=(X(n)+X(n-1))/2;for(const y of n===12?[1.5,3.5]:[2.5])o+=`<circle cx="${c}" cy="${top+y*gap}" r="${gap*.15}" fill="#6d6459"/>`;
    o+=`<text x="${c}" y="${h-4}" text-anchor="middle" font-size="13" font-weight="600" fill="#cfc6b4">${n}</text>`}
  for(let s=1;s<=6;s++)o+=`<path d="M${x0-6} ${Y(s)}H${w}" stroke="#d9cfba" stroke-width="${.8+s*.3}"/>`;
  neck.innerHTML=o+'<g id="hit"></g>';showNotes()}
function showNotes(){
  if(!geo)return;const g=$('#hit'),{X,Y,gap,x0,w}=geo,[b,i]=at,e=BARS[b]?.[1][Math.max(i,0)],H=TAB.HOLDS[b]?.[Math.max(i,0)];
  if(!e||!H){g.innerHTML='';return}
  const r=Math.min(gap*.48,17),px=f=>X(f)-Math.min(gap*.8,(X(f)-X(f-1))*.5),hit=i<0?[]:e[2],mute=i>=0&&(e[1]==='x'||e[1]==='m'),off=mute||(H.next&&i>=0),soft=e[1]!=='n';
  let glow='',bars='',o='';const by={},say=[],now=new Map(hit);
  for(const [s,f] of hit){const x=f?px(f):x0-6;glow+=`<path d="M${x} ${Y(s)}H${w}" class="gl${soft?' soft':''}"/><path d="M${x} ${Y(s)}H${w}" class="gs${soft?' soft':''}"/>`}
  const dot=(s,f,on)=>{const x=px(f),y=Y(s),c=on?(soft?'on soft':'on'):off?'up':'dn',n=H.h[s]===f?H.g[s]||'':'';if(n&&!off)(by[n+'/'+f]??=[]).push([x,y]);
    o+=`<circle cx="${x}" cy="${y}" r="${r}" class="${c}"${on?` data-n="${s}:${f}"`:''}/><text x="${x}" y="${y+r*.42}" font-size="${r*1.2}" class="${c}">${n}</text>`};
  for(const k in H.h){const s=+k,f=H.h[s];if(f>0&&!(now.has(s)&&now.get(s)!==f))dot(s,f,now.get(s)===f)}
  for(const [s,f] of hit){say.push(`${s}弦${f||'開放'}`);if(f){if(H.h[s]!==f)dot(s,f,true)}
    else o+=`<circle cx="${x0-22}" cy="${Y(s)}" r="${r*.92}" class="on${soft?' soft':''}" data-n="${s}:0"/><text x="${x0-22}" y="${Y(s)+r*.42}" font-size="${r*1.2}" class="on${soft?' soft':''}">0</text>`}
  for(const a of Object.values(by))if(a.length>1)bars+=`<path d="M${a[0][0]} ${Math.min(...a.map(q=>q[1]))}V${Math.max(...a.map(q=>q[1]))}" class="br" stroke-width="${r*1.5}"/>`;
  g.innerHTML=glow+bars+o;
  const held=Object.entries(H.h).filter(q=>q[1]>0).reverse().map(([s,f])=>`${s}弦${f}フレット`).join(' ');neck.setAttribute('aria-label',`押さえる形 ${held||'なし'}。${mute?'ミュート':say.length?'鳴らす '+say.join(' '):''}`)}
new ResizeObserver(drawNeck).observe(neck);
/* ---- sound ---- */
let ac,out,timer,playing=false,cur=0,evI=0,tBar=0,queue=[],raf,held={},cache={},noise;
function pluck(m){ // Karplus-Strong, tuned like the recording
  if(cache[m])return cache[m];
  const sr=ac.sampleRate,f=440*2**((m+SHIFT-69)/12),N=sr/f-.5,n=Math.floor(N),fr=N-n,L=Math.floor(sr*2.4),y=new Float32Array(L+n+2);
  let b=Float32Array.from({length:n+1},()=>Math.random()*2-1);
  for(let k=0;k<2;k++)b=b.map((v,i)=>.5*(v+b[(i+n)%(n+1)]));
  const pp=Math.max(1,Math.floor(n*.16));for(let i=0;i<=n;i++)y[i]=b[i]-b[(i+n+1-pp)%(n+1)];
  const g=m>52?.9965:.998;let pk=0;
  for(let i=n+1;i<y.length;i++){const a=y[i-n],c=y[i-n-1],d=i>n+1?y[i-n-2]:0;y[i]=g*((1-fr)*.5*(a+c)+fr*.5*(c+d))}
  for(const v of y)pk=Math.max(pk,Math.abs(v));
  const buf=ac.createBuffer(1,L,sr),o=buf.getChannelData(0);for(let i=0;i<L;i++)o[i]=y[i+n+1]/pk*Math.min(1,(L-i)/2000);
  return cache[m]=buf}
function init(){
  ac=new (window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor(),lo=ac.createBiquadFilter(),hi=ac.createBiquadFilter();
  lo.type='peaking';lo.frequency.value=190;lo.gain.value=4;lo.Q.value=.8;hi.type='highshelf';hi.frequency.value=3800;hi.gain.value=-5;
  out=ac.createGain();out.gain.value=.55;out.connect(lo);lo.connect(hi);hi.connect(c);c.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate*.05,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.009))}
function stopString(s,t){const h=held[s];if(h){h.g.gain.setTargetAtTime(0,t,.008);h.n.stop(t+.08);held[s]=null}}
function fire(ev,t){const [,k,ns,dir,tech,a]=ev;
  if(k==='x'||k==='m'){for(let s=1;s<=6;s++)stopString(s,t);const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;f.type='bandpass';f.frequency.value=1500;f.Q.value=.7;g.gain.value=.5*a;n.connect(f);f.connect(g);g.connect(out);n.start(t)}
  if(k==='n'&&ns.length>2)for(let s=1;s<=6;s++)stopString(s,t);
  const l=dir<0?[...ns].reverse():ns;
  l.forEach(([s,f],i)=>{const u=t+i*(ns.length>2?.009:.003);stopString(s,u);const n=ac.createBufferSource(),g=ac.createGain();n.buffer=pluck(OPEN[s]+f);
    g.gain.value=(k==='n'?(tech?.34:.26+.24*a):.16)*(s>4?1.1:.9);n.connect(g);g.connect(out);n.start(u);held[s]={n,g}})}
/* ---- transport ---- */
const range=$('#range'),speed=$('#speed'),loop=$('#loop'),btn=$('#play'),nowOut=$('#now');
const step=()=>60/(BPM*speed.value)/SPB;
const span=()=>{const s=SECS.find(s=>s[0]===range.value);return s?[s[2]-1,s[3]-1]:[0,BARS.length-1]};
const nameAt=(b,p)=>{let n=NAMES[b][0]?.[1]||'';for(const [s,c] of NAMES[b])if(p>=s-.01)n=c;return n};
function sched(){
  while(tBar!==null&&playing){const [len,evs]=BARS[cur];
    if(evI>=evs.length){const end=tBar+len*step();if(end>ac.currentTime+.18)return;
      const [a,z]=span();tBar=end;evI=0;if(cur>=z){if(loop.getAttribute('aria-pressed')==='true'){cur=a;tl.push([end,cur]);continue}else{queue.push([end,-1]);tBar=null;return}}else cur++;tl.push([end,cur]);continue}
    const e=evs[evI],t=tBar+e[0]*step();if(t>ac.currentTime+.18)return;
    fire(e,Math.max(t,ac.currentTime));queue.push([t,cur,evI]);evI++}}
// the place in the tab: last note reached (index -1 = start of the bar). Stopping keeps it, playing goes on from it.
let lit=[],nowBar=-1,hereBar=0,here=-1,from=0,tl=[];
const rule=document.createElementNS('http://www.w3.org/2000/svg','path');rule.id='line';rule.setAttribute('d','M0 31V142');
function line(b,p){const g=cells[b].querySelector('svg');if(rule.parentNode!==g)g.insertBefore(rule,g.querySelector('.e'));   // behind the numbers, so they stay readable
  rule.setAttribute('transform',`translate(${Math.min(TAB.X(p),TAB.W(BARS[b][0])).toFixed(1)} 0)`)}
function mark(b,i){
  for(const e of lit)e.classList.remove('on');lit=[];
  if(b!==nowBar){cells[nowBar]?.classList.remove('now');nowBar=b;const c=cells[b];c.classList.add('now');
    if(playing){const r=c.getBoundingClientRect(),lid=neck.getBoundingClientRect().bottom;if(r.top<lid+4||r.bottom>innerHeight-84)scrollTo({top:scrollY+r.top-lid-14,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
  const p=i<0?0:BARS[b][1][i][0],nm=nameAt(b,p);hereBar=b;here=i;if(!playing)line(b,p);
  if(i>=0){const e=cells[b].querySelector(`[data-i="${i}"]`);if(e){e.classList.add('on');lit=[e]}}
  nowOut.innerHTML=`${b+1}小節　${nm.replaceAll('♭','<i class="fl">♭</i>')}`;at=[b,i];showNotes()}
function frame(){const t=ac.currentTime-(ac.outputLatency||0);
  while(tl.length>1&&tl[1][0]<=t)tl.shift();
  while(queue.length&&queue[0][0]<=t){const q=queue.shift();if(q[1]<0){stop();mark(span()[0],-1);return}mark(q[1],q[2])}
  if(!playing)return;
  const [t0,b]=tl[0],p=Math.min(Math.max((t-t0)/step(),from),BARS[b][0]);if(b!==nowBar)mark(b,-1);line(b,p);if(p>from)from=0;raf=requestAnimationFrame(frame)}
function start(b,i=-1){if(!ac)init();ac.resume();clearInterval(timer);cancelAnimationFrame(raf);for(let s=1;s<=6;s++)stopString(s,ac.currentTime);
  from=i<0?0:BARS[b][1][i][0];cur=b;evI=Math.max(i,0);queue=[];tBar=ac.currentTime+.12-from*step();tl=[[tBar,b]];playing=true;mark(b,i);btn.textContent='■';btn.setAttribute('aria-label','停止');sched();timer=setInterval(sched,40);raf=requestAnimationFrame(frame)}
function stop(){playing=false;clearInterval(timer);cancelAnimationFrame(raf);queue=[];if(ac)for(let s=1;s<=6;s++)stopString(s,ac.currentTime);btn.textContent='▶';btn.setAttribute('aria-label','再生');mark(hereBar,here)}
btn.onclick=()=>{if(playing)return stop();const [a,z]=span();if(hereBar<a||hereBar>z)start(a);else start(hereBar,here)};
document.querySelector('main').onclick=e=>{const g=e.target.closest('.go');if(g){range.value=g.dataset.s;start(span()[0]);return}
  const c=e.target.closest('.bar');if(!c)return;const b=+c.dataset.b-1,[a,z]=span();if(b<a||b>z)range.value='all';let i=-1,near=1e9;for(const q of c.querySelectorAll('.e')){const r=q.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.right)/2);if(d<near){near=d;i=+q.dataset.i}}   // the notes are small on a phone: take the closest one
  if(playing)start(b,i);else mark(b,i)};
range.onchange=()=>{const a=span()[0];if(playing)start(a);else{mark(a,-1);cells[a].scrollIntoView({block:'center'})}};
speed.onchange=()=>{if(playing)start(hereBar,here)};
loop.onclick=()=>loop.setAttribute('aria-pressed',loop.getAttribute('aria-pressed')!=='true');
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('button,select,input')){e.preventDefault();btn.click()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()});
mark(0,-1);drawNeck();
