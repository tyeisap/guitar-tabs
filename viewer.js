// Fills body.html with one song (tabs/ID.json) and hands over to app.js, the same code the single-page tabs use.
(async()=>{
  const id=new URLSearchParams(location.search).get('id')||'';
  try{
    if(!/^[a-z0-9-]+$/.test(id))throw 0;
    const get=(u,k)=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r[k]()});
    const [tpl,d]=await Promise.all([get('body.html','text'),get(`tabs/${id}.json`,'json')]);
    let h=tpl;for(const k in d.parts)h=h.split(`<!--${k}-->`).join(d.parts[k]);
    document.body.innerHTML=h;document.title=d.meta.title+' | ギターTAB帳';
    document.querySelector('header').insertAdjacentHTML('afterbegin',`<nav class="nav"><a href="./">← 一覧</a>${d.pdf?`<a href="tabs/${id}.pdf">PDF</a>`:''}</nav>`);
    const T=window.TAB=d.data;for(const b of T.BARS)for(const e of b[1])e[2]=T.NS[e[2]];for(const s of ['draw.js','app.js'])await new Promise((ok,ng)=>document.body.append(Object.assign(document.createElement('script'),{src:s,onload:ok,onerror:ng})));
  }catch{document.body.innerHTML='<p class="state">このTAB譜を開けない。<a href="./">一覧へ戻る</a></p>'}
})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
