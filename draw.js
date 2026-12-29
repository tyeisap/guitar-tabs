// Draws every .bar cell from window.TAB. Loaded before app.js; also used for the PDF.
{const T=window.TAB,{BARS,NAMES,SPB,CLEF,COMP,METER}=T;
const ST=SPB===4?20.6:26,TOP=53,LS=12.2,BOT=TOP+5*LS,S1=BOT+7,S2=BOT+25,H=S2+13,ly=s=>TOP+(s-1)*LS,X=p=>24+p*ST,W=n=>20+n*ST;
const f=v=>String(+(Math.round((v+1e-9)*10)/10).toFixed(1)),esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// length in steps -> [flags, dots]
const VAL=new Map(SPB===4?[[4,[0,0]],[3,[1,1]],[2,[1,0]],[1.5,[2,1]],[1,[2,0]],[.5,[3,0]]]:[[3,[0,COMP?1:0]],[2,[0,0]],[1.5,[1,1]],[1,[1,0]],[.5,[2,0]]]);
const split=l=>{const o=[];while(l>1e-6){const v=[...VAL.keys()].find(k=>k<=l+1e-6);o.push(v);l-=v}return o};
function rhythm(ev,steps,prev){const out=[];
  const put=(seg,p,l,k)=>split(l).forEach((v,i)=>{seg.push([p,v,i===0||k==='rest'?k:'tie']);p+=v});
  for(let b=0;b<steps;b+=SPB){const inb=ev.filter(e=>e[0]>=b&&e[0]<b+SPB),seg=[];
    if(!inb.length||inb[0][0]>b)put(seg,b,(inb.length?inb[0][0]:b+SPB)-b,prev==='ring'?'tie':'rest');
    inb.forEach((e,i)=>{const p=e[0],nx=i+1<inb.length?inb[i+1][0]:b+SPB,st=e[6];
      if(st&&st<=nx-p){put(seg,p,st,'on');prev='rest';if(nx-p>st)put(seg,p+st,nx-p-st,'rest')}
      else{put(seg,p,nx-p,'on');prev=e[1]==='n'||e[1]==='g'?'ring':'rest'}});out.push(seg)}
  return[out,prev]}
function rest(x,l){const y=TOP+2*LS+4,[n,dot]=VAL.get(l),d=dot?`<circle class="rd" cx="${f(x+7)}" cy="${f(y-3)}" r="1.3"/>`:'';
  if(!n)return`<path class="r" d="M${f(x-3)} ${f(y-9)}l6 7q-5 4 1 10q-7-3-4 4"/>`+d;
  let o='';for(let i=0;i<Math.min(n,2);i++)o+=`<circle class="rd" cx="${f(x-3-i*1.4)}" cy="${f(y-5+i*6)}" r="1.9"/><path class="r" d="M${f(x-3-i*1.4)} ${f(y-3.6+i*6)}q4 1 6.4-3.4"/>`;
  return o+`<path class="r" d="M${f(x+3.6)} ${f(y-7)}l-4.6 17"/>`+d}
const fl=c=>esc(c).replaceAll('♭','<tspan class="fl" dx="-2.6">♭</tspan>');
function bar(n,carry){const [st,evs]=BARS[n-1],w=W(st),names=NAMES[n-1],six=[1,2,3,4,5,6];
  let o=`<path class="l" d="${six.map(s=>`M0 ${f(ly(s))}H${f(w)}`).join('')}"/><path class="bl" d="M${f(w-.5)} ${f(ly(1))}V${f(ly(6))}"/><path class="bl first" d="M.5 ${f(ly(1))}V${f(ly(6))}"/><g class="clef">${CLEF.map((c,i)=>`<text x="-9" y="${f(ly(i+1)+4)}">${c}</text>`).join('')}</g><text class="no" x="2" y="11">${n}${METER[n]?'　'+METER[n]:''}</text>`;
  for(const [s,c] of names)o+=`<text class="ch" x="${f(X(s)-6)}" y="26">${fl(c)}</text>`;
  const last={};
  evs.forEach(([p,k,ns,d,t],i)=>{const x=X(p);let g='';
    if(d===1)g+=`<path class="sd" d="M${f(x-3.6)} ${f(TOP-9.5)}v-6.5h7.2v6.5"/>`;
    if(d===-1)g+=`<path class="su" d="M${f(x-3.4)} ${f(TOP-16)}l3.4 7 3.4-7"/>`;
    if(k==='x'||k==='m'){const q=(k==='x'?[2,3,4,5]:[3,4]).filter(s=>!ns.some(a=>a[0]===s));
      g+=q.map(s=>`<rect class="bg" x="${f(x-5.4)}" y="${f(ly(s)-5)}" width="10.8" height="10"/>`).join('')+`<path class="x" d="${q.map(s=>`M${f(x-3.3)} ${f(ly(s)-3.3)}l6.6 6.6m0-6.6l-6.6 6.6`).join('')}"/>`}
    for(const [s,fr] of ns){const gh=k==='g'||k==='m',ww=gh||fr>9?15:10.4;
      g+=`<rect class="bg" x="${f(x-ww/2)}" y="${f(ly(s)-6)}" width="${ww}" height="12"/><text class="${gh?'g':'n'}" x="${f(x)}" y="${f(ly(s)+(gh?4:5))}">${gh?'(0)':fr}</text>`}
    if(t){const s=ns[0][0],x0=last[s]??x-14,y=ly(s)-6.5,m=(x0+x)/2;g+=`<path class="arc" d="M${f(x0+2)} ${f(y)}Q${f(m)} ${f(y-6)} ${f(x-2)} ${f(y)}"/><text class="t" x="${f(m)}" y="${f(y-5)}">${t}</text>`}
    for(const [s] of ns)last[s]=x;
    o+=`<g class="e" data-i="${i}">${g}</g>`});
  const [segs,nc]=rhythm(evs,st,carry),all=[];let r='',beams='';
  for(const seg of segs){const ns=seg.filter(q=>q[2]!=='rest');
    if(SPB===3&&!COMP&&seg.length>1)r+=`<text class="tr" x="${f((X(seg[0][0])+X(seg[0][0]+2))/2)}" y="${f(S2+11)}">3</text>`;
    for(const [p,l,k] of seg){const x=X(p);all.push([x,k]);if(k==='rest'){r+=rest(x,l);continue}
      r+=`<path class="s${k==='tie'?' tied':''}" d="M${f(x)} ${f(S1)}V${f(S2)}"/>`;if(VAL.get(l)[1])r+=`<circle class="d" cx="${f(x+4.6)}" cy="${f(S2-11)}" r="1.5"/>`}
    for(const L of [1,2,3]){const y=S2-(L-1)*5,have=ns.map(q=>VAL.get(q[1])[0]>=L);
      for(let i=0;i<ns.length;){if(!have[i]){i++;continue}let j=i;while(have[j+1])j++;const x0=X(ns[i][0]),x1=X(ns[j][0]);
        beams+=i<j?`M${f(x0-.6)} ${f(y)}H${f(x1+.6)}`:ns.length===1?`M${f(x0)} ${f(y)}q6-3 5.4-9.5`:`M${f(x0)} ${f(y)}h${i?-7:7}`;i=j+1}}}
  if(beams)r+=`<path class="b" d="${beams}"/>`;
  let px=carry==='ring'?0:null;
  for(const [x,k] of all){if(k==='tie'){const a=px??x-12;r+=`<path class="tie" d="M${f(a+1)} ${f(S2+4)}Q${f((a+x)/2)} ${f(S2+10)} ${f(x-1)} ${f(S2+4)}"/>`}px=k!=='rest'?x:null}
  return[`<svg viewBox="0 0 ${f(w)} ${f(H)}" role="img" aria-label="${n}小節目 ${esc(names.map(q=>q[1]).join(' '))}">${o}<g class="rh">${r}</g></svg>`,nc]}
T.X=X;T.W=W;       // app.js places the moving line with these
let c='rest';
for(const el of document.querySelectorAll('.bar')){let h;[h,c]=bar(+el.dataset.b,c);el.innerHTML=h;el.style.setProperty('--w',(W(BARS[el.dataset.b-1][0])/W(T.STEPS)).toFixed(4))}
function dia([name,fr,fg]){const N=fr.filter(c=>c!=='x'&&+c).map(Number),lo=N.length?Math.min(...N):1,hi=N.length?Math.max(...N):1,base=hi<=4&&lo<=2?1:lo,n=Math.max(4,hi-base+1),x0=13,y0=6,dx=58/n,dy=7.6,Y=s=>y0+(s-1)*dy,pts={};
  let o='';for(let s=1;s<=6;s++)o+=`<path d="M${x0} ${f(Y(s))}H${f(x0+n*dx)}" class="dl"/>`;
  for(let i=0;i<=n;i++)o+=`<path d="M${f(x0+i*dx)} ${f(Y(1))}V${f(Y(6))}" class="${!i&&base===1?'nut':'dl'}"/>`;
  fr.forEach((c,i)=>{const y=Y(6-i);
    if(c==='x')o+=`<path d="M4.4 ${f(y-2.2)}l4.4 4.4m0-4.4l-4.4 4.4" class="mx"/>`;else if(!+c)o+=`<circle cx="6.6" cy="${f(y)}" r="2.4" class="op"/>`;
    else(pts[fg[i]+'/'+c]??=[]).push([x0+(c-base+.5)*dx,y,fg[i]])});
  for(const a of Object.values(pts)){if(a[0][2]!=='-'&&a.length>1)o+=`<path d="M${f(a[0][0])} ${f(a[0][1])}V${f(a.at(-1)[1])}" class="barre"/>`;
    for(const [x,y,g] of a)o+=`<circle cx="${f(x)}" cy="${f(y)}" r="4" class="dot"/>${g==='-'?'':`<text x="${f(x)}" y="${f(y+2.2)}" class="fg">${g}</text>`}`}
  if(base>1)o+=`<text x="${f(x0+dx/2)}" y="53.5" class="fr">${base}f</text>`;
  return`<b>${esc(name).replaceAll('♭','<i class="fl">♭</i>')}</b><svg viewBox="0 0 74 55" role="img" aria-label="${esc(name)} 6弦から ${fr.join(' ')}">${o}</svg>`}
for(const el of document.querySelectorAll('.dia'))el.innerHTML=dia(T.FORMS[el.dataset.f])}
