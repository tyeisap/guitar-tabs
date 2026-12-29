const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),fl=s=>esc(s).replaceAll('♭','<i class="fl">♭</i>');
let tabs=[];
function draw(){
  const q=$('#q').value.trim().toLowerCase().replaceAll('♯','#'),k=$('#sort').value;
  const L=tabs.map(Names.apply).filter(t=>!q||[t.title,t.artist,t.tuning,t.feel,...(t.tags||[]),...t.chords].join('\n').toLowerCase().includes(q))
    .sort((a,b)=>k==='name'?a.title.localeCompare(b.title,'ja'):k==='bpm'?a.bpm-b.bpm:b.date.localeCompare(a.date));
  $('#list').innerHTML=L.map(t=>`<li><a href="tab.html?id=${encodeURIComponent(t.id)}"><h2>${fl(t.title)}${t.artist?`<span class="by">${esc(t.artist)}</span>`:''}</h2>
<p class="facts">${[t.tuning+(t.tuning==='標準'?'チューニング':''),t.capo?`カポ${t.capo}`:'カポなし',t.feel,t.meter,t.bars+'小節'].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('')}</p>
<p class="used">${t.chords.slice(0,8).map(c=>`<span>${fl(c)}</span>`).join('')}${t.chords.length>8?`<span>ほか${t.chords.length-8}</span>`:''}</p>
<p class="bpm" style="margin:0">${t.bpm}<small>BPM</small></p></a><button class="rename" data-id="${t.id}">曲名を変える</button></li>`).join('');
  $('#msg').hidden=!!L.length;if(!L.length)$('#msg').textContent=tabs.length?'見つからない。別の言葉でさがす。':'まだTAB譜がない。'}
fetch('tabs.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{tabs=d.tabs;$('#count').textContent=tabs.length+'曲';$('#tools').hidden=tabs.length<4;draw()})
  .catch(()=>{$('#msg').hidden=false;$('#msg').textContent='一覧を読み込めない。通信を確かめて、開き直す。'});
$('#list').onclick=e=>{const b=e.target.closest('.rename');if(b)Names.edit(tabs.find(t=>t.id===b.dataset.id),draw)};
$('#q').oninput=draw;$('#sort').onchange=draw;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
