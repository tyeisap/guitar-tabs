// Names the reader gave to songs. Kept in this browser only: the site has no server to save to.
const Names=(()=>{
  const KEY='guitar-tabs-names',load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
  const apply=t=>({...t,...load()[t.id]});
  function save(id,v){const a=load();if(v)a[id]=v;else delete a[id];try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch{return false}}
  function edit(orig,done){
    const now=apply(orig),d=document.createElement('dialog');d.className='rename-box';
    d.innerHTML=`<form method="dialog"><h2>曲名を変える</h2>
<label>曲名<input name="title" maxlength="80" required autocomplete="off"></label>
<label>演奏者<input name="artist" maxlength="80" autocomplete="off"></label>
<p class="note">この端末のこのブラウザだけに保存される。</p><p class="err" role="alert" hidden>保存できない。ブラウザの設定で、このサイトの保存を許可する。</p>
<div class="acts"><button type="submit" class="ok">保存</button><button type="button" class="no">やめる</button>${load()[orig.id]?'<button type="button" class="back">元の名前に戻す</button>':''}</div></form>`;
    const f=d.querySelector('form'),shut=()=>{d.close();d.remove()};f.elements.title.value=now.title;f.elements.artist.value=now.artist||'';
    const put=v=>{if(save(orig.id,v)){shut();done(apply(orig))}else d.querySelector('.err').hidden=false};
    f.onsubmit=e=>{e.preventDefault();const title=f.elements.title.value.trim(),artist=f.elements.artist.value.trim();if(!title){f.elements.title.value='';f.reportValidity();return}
      put(title===orig.title&&artist===(orig.artist||'')?null:{title,artist})};
    d.querySelector('.no').onclick=shut;d.addEventListener('cancel',e=>{e.preventDefault();shut()});const b=d.querySelector('.back');if(b)b.onclick=()=>put(null);
    d.addEventListener('keydown',e=>e.stopPropagation());document.body.append(d);d.showModal();f.elements.title.select()}
  return{apply,edit}})();
