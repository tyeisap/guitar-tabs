// What the fretting hand should be holding at every event, worked out from the chord shapes and the notes.
// TAB.HOLDS[bar][event] = {h:{string:fret}, g:{string:finger}, next:true when the hand is on its way to the next shape}
// Rules: hold the chord's shape from the moment the chord starts, together with the notes that will be played on the other
// strings; change only when a note does not fit (same string, other fret, or out of reach).
{const T=window.TAB,{BARS,NAMES}=T,FO=(T.FORMS||[]).concat(T.SHAPES||[]).map(([n,fr,fg])=>({n,f:Object.fromEntries(fr.map((c,i)=>[6-i,c==='x'?null:+c])),g:Object.fromEntries((fg||[]).map((c,i)=>[6-i,c]))}));
const fretted=ns=>ns.filter(q=>q[1]>0),memo={};
// cheapest fingering of a set of notes, or null when a hand cannot do it. fix = fingers known from the chord diagram
function fingers(h,fix={}){
  const S=Object.keys(h).map(Number).filter(s=>h[s]>0).sort((a,b)=>b-a),key=S.map(s=>s+':'+h[s]+(fix[s]||'')).join()+'|'+Object.keys(h).filter(s=>h[s]===0);if(key in memo)return memo[key];
  if(!S.length)return memo[key]={g:{},c:0};
  let best=null;const g={};
  const ok=(s,x)=>{for(const t of S){if(t<=s||!(t in g))continue;const y=g[t];if(x==='T'||y==='T'){if(x===y)return 0;continue}
      if(x===y){if(h[s]!==h[t])return 0;for(let u=s+1;u<t;u++)if(h[u]!=null&&h[u]<h[s])return 0}   // one finger across: nothing lower in between
      else if(h[s]===h[t]?x<y:(h[s]>h[t])!==(x>y))return 0}return 1};
  const go=(k,c)=>{if(best&&c>=best.c)return;if(k===S.length){const F=S.filter(s=>g[s]!=='T').map(s=>h[s]);if(F.length&&(span(F)>lim||S.some(s=>g[s]==='T'&&h[s]-Math.min(...F)>1)))return;best={g:{...g},c};return}const s=S[k];
    for(const x of fix[s]?[fix[s]]:s===6?[1,2,3,4,'T']:[1,2,3,4]){if(!ok(s,x))continue;let d=0;
      if(x==='T')d=fix[s]?0:2.5;else{const others=S.filter(t=>g[t]!=='T').map(t=>h[t]),lo=Math.min(...others);d=Math.abs(x-1-(h[s]-lo))*.6+(S.some(t=>t in g&&g[t]===x)?(x===1?(S.length<3?.7:.4):1.1):0)}
      g[s]=x;go(k+1,c+d);delete g[s]}};
  const all=S.map(s=>h[s]),span=a=>Math.max(...a)-Math.min(...a),lim=Math.min(...all)>=5?4:3;
  if(span(all)<=lim+2)go(0,0);return memo[key]=best}
const fixOf=(h,fo)=>{const o={};if(fo)for(const s in h)if(h[s]>0&&fo.f[s]===h[s]&&/^[1-4T]$/.test(fo.g[s]))o[s]=fo.g[s]==='T'?'T':+fo.g[s];return o};
const hand=(h,fo)=>{const a=fingers(h,fixOf(h,fo));return a||fingers(h)};
// 1. regions: from one chord name to the next
const R=[];BARS.forEach(([,ev],b)=>{const cut=[...(T.HOLD||[]).filter(q=>q[0]===b+1).map(q=>[q[1],q[2],1]),...NAMES[b].map(q=>[q[0],q[1],0])].sort((p,q)=>p[0]-q[0]||q[2]-p[2]);
  ev.forEach((e,i)=>{let c=null;for(const q of cut)if(q[0]<=e[0]+.01&&!(c&&c[0]===q[0]))c=q;const id=c?b+'/'+c[0]:'';
    if(!R.length||(id&&R.at(-1).id!==id))R.push({id,name:c?c[1]:'',ev:[]});R.at(-1).ev.push({b,i,k:e[1],ns:e[2]})})});
// 2. the diagram that agrees best with what is played ("E7(高)" is another way to hold E7)
for(const r of R){let top=-1e9;for(const fo of FO){if(fo.n!==r.name&&!(fo.n.startsWith(r.name+'(')&&!NAMES.some(q=>q.some(x=>x[1]===fo.n))))continue;
    let v=fo.n===r.name?.5:0;for(const e of r.ev)if(e.k==='n')for(const [s,f] of e.ns)v+=fo.f[s]===f?1:f>0?-1:-.3;if(v>top){top=v;r.fo=fo}}}
// 3. notes at the end of a region that already belong to the next chord
for(let k=0;k+1<R.length;k++){const r=R[k],n=R[k+1];if(!n.fo||n.fo===r.fo)continue;
  while(r.ev.length>1){const e=r.ev.at(-1),f=fretted(e.ns);if(e.k!=='n'||!f.length||!f.every(q=>n.fo.f[q[0]]===q[1])||!r.fo||f.every(q=>r.fo.f[q[0]]===q[1]))break;n.ev.unshift(r.ev.pop())}}
// 4. inside a region: gather notes while one hand position covers them all
const H=BARS.map(b=>b[1].map(()=>null)),add=(h,opt,fo)=>{for(const [s,f] of opt)if(!(s in h)){h[s]=f;if(f>0&&!hand(h,fo))delete h[s]}return h};let prev={};
R.forEach((r,k)=>{const fo=r.fo,form=fo?Object.entries(fo.f).filter(q=>q[1]>0).map(q=>[+q[0],q[1]]):[],segs=[];let cur=null;
  const played=new Set(r.ev.filter(e=>e.k==='n').flatMap(e=>fretted(e.ns).map(q=>q[0]))),low=Math.max(0,...r.ev.filter(e=>e.k==='n').flatMap(e=>e.ns.map(q=>q[0])));
  // no diagram: if too few notes tell the shape, the hand most likely stays where it was
  const base=fo?form:played.size<3?Object.entries(prev).map(([s,f])=>[+s,f]).filter(q=>q[0]<=low&&q[1]>0):[];
  let last=r.ev.length;for(;last>1;last--){const e=r.ev[last-1];if(e.k==='g')continue;if(e.k==='n'&&!fretted(e.ns).length&&R[k+1]&&e.ns.some(q=>base.some(p=>p[0]===q[0])))continue;break}
  r.ev.forEach((e,j)=>{
    if(e.k==='n'&&j<last){const t=cur?{...cur.req}:null;let fit=!!t;
      if(t)for(const [s,f] of e.ns){if(s in t?t[s]!==f:f===0&&base.some(q=>q[0]===s)&&cur.n)fit=false;t[s]=f}
      if(fit&&fretted(e.ns).length&&!hand(t,fo))fit=false;
      if(fit)cur.req=t;else{const old=cur;cur={req:Object.fromEntries(e.ns),old:old?old.req:{},ev:[],n:0};segs.push(cur)}cur.n++}
    if(!cur){cur={req:{},old:{},ev:[],n:0};segs.push(cur)}
    e.away=e.k==='g'||j>=last;cur.ev.push(e)});
  let carry={};for(const s of segs){const h={...s.req};const first=fretted(s.ev.find(e=>e.k==='n')?.ns||[]),inForm=q=>fo&&fo.f[q[0]]===q[1];
    // back on the diagram: forget the detour. Two or more new notes elsewhere: the hand has moved, so nothing is kept
    const back=fo&&first.length&&first.every(inForm),moved=first.length>1&&!first.some(q=>inForm(q)||carry[q[0]]===q[1])&&s!==segs[0];
    if(!back&&!moved)add(h,Object.entries(carry).filter(q=>q[0] in s.old||fo?1:q[1]>0).map(q=>[+q[0],q[1]]),fo);if(!moved)add(h,base,fo);
    const a=hand(h,fo);s.h=h;for(const e of s.ev)H[e.b][e.i]={h,g:a?a.g:{}, ...(e.away?{next:true}:{})};carry=h}
  prev=carry});
// 5. on the way to the next chord: show where the hand is going
let nx=null;for(let b=H.length-1;b>=0;b--)for(let i=H[b].length-1;i>=0;i--){const x=H[b][i];if(x.next){if(nx){x.h=nx.h;x.g=nx.g}}else nx=x}
T.HOLDS=H}
