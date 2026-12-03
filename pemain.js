'use strict';

const playerApi='https://pulau-pintar-pemain.ifanudin-b23.workers.dev';
const profileListKey='pulau-profiles-v1';
const currentKey='pulau-selected-v1';
const queuePrefix='pulau-pending-v1-';
function localRead(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function localWrite(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
let players=localRead(profileListKey,[]);
if(!Array.isArray(players))players=[];
let player=players.find(p=>p.key===localRead(currentKey,''))||null;
let profileReturn='#belajar';
const syncing=new Set();
const memoryQueue=new Map();
const nicknamePattern=/^[\p{L}\p{M}\p{N} .'’_-]{1,32}$/u;
function savePlayers(){
  const byId=new Map((localRead(profileListKey,[])||[]).map(p=>[p.key,p]));
  for(const p of players)byId.set(p.key,p);
  players=[...byId.values()];localWrite(profileListKey,players);
}
function selectPlayer(p) {
  player=p;localWrite(currentKey,p?.key||'');
  records=read('localStorage','records',{});bookmarks=read('localStorage','level-records',{});
  run=read('sessionStorage','run',null);
  if(location.hash==='#pemain'){playerView();refreshWallet();}else render();
  if(p)syncPlayer(p);
}
function nameKey(){
  return [...crypto.getRandomValues(new Uint8Array(32))].map(n=>n.toString(16).padStart(2,'0')).join('');
}
function parkEntry(){return document.querySelector('meta[name="park-entry"]')?.content||'';}
async function remote(p,path,payload) {
  if((path==='/progres'||(path==='/dompet'&&payload.rescue))&&parkEntry())payload={...payload,parkEntry:parkEntry()};
  const controller=new AbortController();
  const stop=setTimeout(()=>controller.abort(),8500);
  try{
    const r=await fetch(playerApi+path,{method:'POST',headers:{Authorization:'Bearer '+p.key,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Object.assign(Error('Layanan belum tersedia'),{status:r.status});const data=await r.json();if(!data.ok)throw Error('storage');return data;
  }finally{clearTimeout(stop);}
}
function pendingJobs(p){
  const prefix=queuePrefix+p.key+'-';
  const entries=new Map([...memoryQueue].filter(([k])=>k.startsWith(prefix)));
  try{
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);if(k?.startsWith(prefix)){const value=localRead(k,null);if(value)entries.set(k,value);}
    }
  }catch{}
  return [...entries];
}
function playerStatus(p){
  if(!p)return 'Kode pemain dapat membawa bintang dan progres game ke HP lain.';
  if(syncing.has(p.key))return 'Menyimpan hasil…';
  const pending=pendingJobs(p).length;
  if(!p.remote || pending)return 'Tersimpan di perangkat ini. '+(pending?pending+' hasil menunggu dikirim ke Turso.':'Nama menunggu dikirim ke Turso.');
  return 'Nama dan hasil yang sudah dimainkan tersimpan di Turso.';
}
function statusHtml(){
  return '<span data-profile-status aria-live="polite">'+esc(playerStatus(player))+'</span>';
}
function refreshStatus(){
  for(const el of document.querySelectorAll('[data-profile-status]'))el.textContent=playerStatus(player);
}
async function syncPlayer(p){
  if(!p||syncing.has(p.key))return;
  syncing.add(p.key);refreshStatus();
  try{
    if(!p.remote){await remote(p,'/pemain',{name:p.name});p.remote=true;savePlayers();}
    const sent=new Set();
    for(;;){
      const pending=pendingJobs(p).filter(([key])=>!sent.has(key));
      if(!pending.length)break;
      for(const [key,job] of pending){
        await remote(p,'/hasil',job);sent.add(key);memoryQueue.delete(key);try{localStorage.removeItem(key);}catch{}
      }
    }
  }catch{/* Another visit, reconnect, or the retry button can deliver pending results. */}
  finally{syncing.delete(p.key);refreshStatus();}
}
function queueScore(t,value){
  if(run.cloudQueued || !player || !run.attemptId || run.owner!==player.key)return;
  const job={attempt:run.attemptId,topic:key(t),level:run.level,correct:value.earned,total:value.total};
  const k=queuePrefix+player.key+'-'+job.attempt;
  memoryQueue.set(k,job);
  if(localWrite(k,job)){run.cloudQueued=true;persistRun();}
  syncPlayer(player);
}
function playerView(){
  if(location.hash==='#pulihkan'){
    main.innerHTML='<div class="inner">'+back('#pemain','Profil pemain')+'<section class="sheet"><h1>Pulihkan pemain</h1>'+transferPanel(true)+'</section></div>';
    return;
  }
  main.innerHTML='<div class="inner">'+back('#belajar','Ruang belajar')+'<section class="sheet"><h1>Nama pemain</h1>'+
    '<p class="intro">Pilih nama panggilan untuk profilmu. Setiap profil memiliki bintang dan progres sendiri.</p>'+
    '<form id="profile-form" class="player-form"><label for="nickname">Nama panggilan</label><div><input id="nickname" name="nickname" aria-describedby="profile-error" maxlength="32" autocomplete="off" placeholder="Contoh: Bintang" required><button class="bigbtn" type="submit">Gunakan nama</button></div><p role="alert" id="profile-error"></p></form>'+
    '<div class="profile-box"><b>'+esc(player?'Sedang bermain sebagai '+player.name:'Sedang bermain sebagai tamu')+'</b><p>'+statusHtml()+'</p><div class="actions">'+btn(profileReturn.startsWith('#bab/')?'Kembali ke materi':'Pilih pelajaran',profileReturn)+
    (player?'<button type="button" class="textbtn" data-retry-sync>Kirim ulang data tertunda</button><button type="button" class="textbtn" data-history>Lihat riwayat kuis</button>':'')+'</div><div id="cloud-history" aria-live="polite"></div></div>'+
    (players.length?'<div class="profile-list"><h2>Pemain di perangkat ini</h2>'+players.map((p,i)=>'<button type="button" data-switch-player="'+i+'" aria-pressed="'+(p.key===player?.key)+'">'+esc(p.name)+'</button>').join('')+'<button type="button" data-guest>Mode tamu</button></div>':'')+transferPanel()+'</section></div>';
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='profile-form')return;
  e.preventDefault();
  const name=e.target.elements.nickname.value.trim().normalize('NFC');
  if(!nicknamePattern.test(name)){e.target.elements.nickname.setAttribute('aria-invalid','true');e.target.elements.nickname.focus();document.querySelector('#profile-error').textContent='Gunakan 1–32 huruf, angka, spasi, atau tanda pada nama.';return;}
  let p=players.find(p=>p.name.toLocaleLowerCase('id')===name.toLocaleLowerCase('id'));
  if(!p){p={name,key:nameKey(),remote:false};players.push(p);savePlayers();}
  selectPlayer(p);
});
document.addEventListener('click',async e=>{
  const link=e.target.closest('a[href="#pemain"]');
  if(link)profileReturn=link.hasAttribute('data-player-return')?location.hash:'#belajar';
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-switch-player'))selectPlayer(players[Number(b.dataset.switchPlayer)]);
  else if(b.hasAttribute('data-guest'))selectPlayer(null);
  else if(b.hasAttribute('data-retry-sync'))syncPlayer(player);
  else if(b.hasAttribute('data-history') && player){
    const panel=document.querySelector('#cloud-history'), p=player;
    panel.textContent='Memuat riwayat…';
    try{
      const {history}=await remote(p,'/riwayat',{});
      if(!panel.isConnected||player?.key!==p.key)return;
      panel.innerHTML=history.length?'<h3>15 hasil terbaru</h3><ul>'+history.map(([topic,lv,correct,total,date])=>{
        const t=resolveTopic(topic);
        return '<li>'+esc(t?namaJenjang(t.grade)+' · '+t.subject+' · '+t.title:topic)+' · Level '+esc(lv)+' · '+esc(Math.round(100*correct/total))+'/100 poin · '+esc(new Date(date.replace(' ','T')+'Z').toLocaleDateString('id-ID'))+'</li>';
      }).join('')+'</ul>':'Belum ada hasil kuis di Turso.';
    }catch{if(panel.isConnected)panel.textContent='Riwayat belum dapat dimuat. Coba lagi saat terhubung.';}
  }
});
window.addEventListener('online',()=>syncPlayer(player));
