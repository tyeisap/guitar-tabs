// Fills body.html with one song (tabs/ID.json) and hands over to app.js, the same code the single-page tabs use.
// songs are stored compactly (see build.py): BARS is one string, NS the note sets it refers to
function unpack(T){const NS=T.NS.split(' ').map(q=>q==='-'?[]:q.split(',').map(x=>x.split(':').map(Number))),D={v:1,'^':-1,'.':0};
  T.BARS=T.BARS.split('|').map(l=>{const [st,...ev]=l.split(' ');return[+st,ev.map(e=>{const m=e.match(/^([\d.]+)([nxgm])(\d+)([v^.])([hps]?)(\d+)(?:~([\d.]+))?$/),o=[+m[1],m[2],NS[m[3]],D[m[4]],m[5]||0,m[6]/10];if(m[7])o.push(+m[7]);return o})]});return T}
(async()=>{
  const id=new URLSearchParams(location.search).get('id')||'';
  try{
    if(!/^[a-z0-9-]+$/.test(id))throw 0;
    const get=(u,k)=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r[k]()});
    const [tpl,d]=await Promise.all([get('body.html','text'),get(`tabs/${id}.json`,'json')]);
    d.parts.SECS=d.parts.SECS.replace(/<!--bars (\d+)-(\d+)-->/g,(_,a,z)=>{let o='';for(let n=+a;n<=z;n++)o+=`<div class="bar" data-b="${n}"></div>`;return o});
    let h=tpl;for(const k in d.parts)h=h.split(`<!--${k}-->`).join(d.parts[k]);
    document.body.innerHTML=h;
    const orig={id,title:d.meta.title,artist:d.meta.artist},show=n=>{document.title=n.title+' | ギターTAB帳';const h1=document.querySelector('h1');h1.textContent=n.title;if(n.artist)h1.append(Object.assign(document.createElement('span'),{className:'by',textContent:n.artist}))};
    document.querySelector('header').insertAdjacentHTML('afterbegin',`<nav class="nav"><a href="./">← 一覧</a><span>${d.pdf?`<a href="tabs/${id}.pdf">PDF</a>`:''}<button class="rename">曲名を変える</button></span></nav>`);
    show(Names.apply(orig));document.querySelector('.rename').onclick=()=>Names.edit(orig,show);
    window.TAB=unpack(d.data);for(const s of ['draw.js','hold.js','app.js'])await new Promise((ok,ng)=>document.body.append(Object.assign(document.createElement('script'),{src:s,onload:ok,onerror:ng})));
  }catch{document.body.innerHTML='<p class="state">このTAB譜を開けない。<a href="./">一覧へ戻る</a></p>'}
})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
