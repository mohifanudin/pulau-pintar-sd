'use strict';

const learningTopics=materialList();
const topics=integrateUploads(learningTopics.concat(makeMixed(learningTopics)));
const subjects=[...new Set(topics.map(t=>t.subject))].map(title=>({id:subjectId(title),title}));
subjects.push({title:regionSubject,id:subjectId(regionSubject)});
const main = document.querySelector('#main');
const paths = {
  map: '<path d="m3 5 6-2 6 2 6-2v15l-6 3-6-3-6 2zM9 3v15m6-13v16"/>',
  star: '<path d="m12 2.4 3 6.1 6.7 1-4.9 4.8 1.2 6.7-6-3.2-6 3.2 1.2-6.7-4.9-4.8 6.7-1z"/>',
  sound: '<path d="M4 9h3l5-4v14l-5-4H4zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M4 9h3l5-4v14l-5-4H4zm12 0 5 6m0-6-5 6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  tune: '<path d="M3 7h5m4 0h9M3 17h9m4 0h5"/><circle cx="10" cy="7" r="2"/><circle cx="14" cy="17" r="2"/>',
  book: '<path d="M3 4c4-1 6 0 9 2 3-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2zM12 6v14"/>',
  check: '<path d="m4 12 5 5L20 6"/>', cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  left: '<path d="m14 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
  flag: '<path d="M4 21V4c5-4 10 4 16 0v10c-6 4-11-4-16 0"/>'
};
function icon(name) {
  return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+paths[name]+'</svg>';
}
function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function scopedStorageKey(key){
  const personal=key==='records'||key==='level-records'||key==='run'||key.startsWith('writing-');
  return 'pulau-v1-'+(personal&&player?'p-'+player.key+'-':'')+key;
}
function read(store, key, fallback) {
  try { return JSON.parse(window[store].getItem(scopedStorageKey(key))) ?? fallback; }
  catch { return fallback; }
}
function save(store, key, value) {
  try { window[store].setItem(scopedStorageKey(key),JSON.stringify(value)); } catch { /* Play works without storage. */ }
}
let grade = Number(read('localStorage','grade',2));
if(!Number.isInteger(grade)||grade<1||grade>14)grade=2;
let semester = read('localStorage','semester',1) === 2 ? 2 : 1;
let soundOn = read('localStorage','sound',true) === true;
let records = read('localStorage','records',{});
if (!records || typeof records !== 'object' || Array.isArray(records)) records = {};
let run = read('sessionStorage','run',null);
let selectedLevel=1;
let tickHandle;
let bookmarks=read('localStorage','level-records',{});
if(!bookmarks || typeof bookmarks!=='object' || Array.isArray(bookmarks)) bookmarks={};
const effectFiles={tap:'ketuk',start:'bismillah',good:'alhamdulillah',streak:'maa-syaa-allah',try:'coba',finish:'alhamdulillah',clock:'waktu'};
const spokenEffects=new Set(['start','good','streak','finish']);
let activeEffect,queuedSpeech;
function quietEffect(){
  queuedSpeech=null;
  if(activeEffect){activeEffect.pause();activeEffect=null;}
}
function play(kind){
  if(!soundOn||!effectFiles[kind])return;
  if(activeEffect?.dataset.speech==='true'&&!activeEffect.paused&&!activeEffect.ended){
    if(spokenEffects.has(kind))queuedSpeech=kind;
    return;
  }
  try{
    const clip=new Audio();
    if(!clip.canPlayType('audio/mpeg'))return;
    quietEffect();
    clip.dataset.speech=String(spokenEffects.has(kind));
    clip.onended=()=>{
      if(activeEffect!==clip||!queuedSpeech)return;
      const next=queuedSpeech;queuedSpeech=null;play(next);
    };
    clip.src='irama/'+effectFiles[kind]+'.mp3';
    clip.volume=kind==='clock'?.48:.8;
    activeEffect=clip;
    clip.play()?.catch(()=>{});
  }catch{/* Playback is optional on devices without audio output. */}
}
function soundControl() {
  const control = document.querySelector('#sound');
  control.innerHTML=icon(soundOn?'sound':'mute')+'<span>Suara '+(soundOn?'aktif':'mati')+'</span>';
  control.setAttribute('aria-label',(soundOn?'Matikan':'Aktifkan')+' efek dan suara permainan');
  control.setAttribute('aria-pressed',String(soundOn));
}
document.addEventListener('play',event=>{if(event.target.tagName==='AUDIO')quietEffect();},true);
document.querySelector('#sound').onclick=()=>{soundOn=!soundOn;save('localStorage','sound',soundOn);soundControl();if(soundOn)play('tap');else quietEffect();};
for(const item of document.querySelectorAll('[data-icon]')) item.innerHTML=icon(item.dataset.icon);
soundControl();
function key(t){if(t.bank)return [t.grade,1,bankSlug(t.bank),1].join('/');return [t.grade,t.semester,subjects.find(s=>s.title===t.subject).id,t.chapter].join('/');}
function route(view,t){return '#'+view+'/'+key(t);}
function subjectHref(s){if(s.bank)return legacySubjectLink(s.bank);if(s.title===regionSubject)return '#daerah';if(s.id==='kuis-campuran')return '#belajar';return '#materi/'+grade+'/'+semester+'/'+s.id;}
function context(t){if(t.bank)return 'Kelas '+t.grade+' · Bank soal · '+esc(t.subject);return namaJenjang(t.grade)+' · '+periodeJenjang(t.grade,t.semester)+' · '+esc(t.subject);}
function back(href,label){return '<a class="back" href="'+href+'">'+icon('left')+label+'</a>';}
function btn(label,href,light=false){return '<a class="bigbtn'+(light?' light':'')+'" href="'+href+'">'+label+'</a>';}
function switcher(type,values,current,label) {
  return '<fieldset><legend>'+label+'</legend><div class="switch '+(type==='semester'?'sem':'')+'">'+values.map(v=>'<button type="button" data-'+type+'="'+v+'" aria-pressed="'+(v===current)+'">'+label+' '+v+'</button>').join('')+'</div></fieldset>';
}
function chapters(s){
  const list=topics.filter(t=>t.grade===grade&&t.semester===semester&&t.subject===s.title);
  main.innerHTML='<div class="inner">'+back('#belajar','Pilih pelajaran')+'<p class="context">'+namaJenjang(grade)+' · '+periodeJenjang(grade,semester)+'</p><h1 class="view-title">'+s.title+'</h1><p class="intro">Pilih materi, lalu tentukan level tantanganmu. '+(grade<=12?'Urutan semester dapat disesuaikan oleh sekolah.':'')+'</p>'+subjectBooks(s.title)+'<div class="chapter-list">'+list.map(t=>
    '<a class="chapter" href="'+route('bab',t)+'"><span class="chapter-mark">'+icon('book')+'</span><div><span class="meta">'+(t.bookChapter?'Bab buku '+t.bookChapter:'Materi '+t.chapter)+' · '+chapterQuestionText(t)+'</span><h2>'+quizText(t.title)+'</h2><small>'+levels.map((l,i)=>l.name+' '+roundSize(t,i+1)).join(' · ')+'</small></div><span class="tail">'+icon('right')+'</span></a>'
  ).join('')+'</div></div>';
}
function shuffle(values){
  const a=[...values];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function confetti(){
  const colors=['#ff66af','#9372ff','#31cfb9','#ffcf46','#4dc9fb'];
  return '<div class="confetti" aria-hidden="true">'+Array.from({length:42},(_,i)=>'<i style="--x:'+Math.random()*100+'%;--c:'+colors[i%5]+';--d:'+Math.random()*.8+'s"></i>').join('')+'</div>';
}
function focusMain(){main.focus({preventScroll:true});window.scrollTo(0,0);}
let activeTopic;
function render(){
  clearInterval(tickHandle);
  const [view,g,sem,sub,ch]=location.hash.slice(1).split('/');
  if(view==='mahasiswa'||view==='umum'){
    catatPilihanKelas(view==='mahasiswa'?13:14);
    location.replace('#belajar');return;
  }
  if(!['kuis','hasil','game'].includes(view))quietEffect();
  document.querySelector('#starsNav').classList.toggle('active',view==='koleksi');
  document.querySelector('#learnNav').classList.toggle('active',!['koleksi','buku','pemain','game'].includes(view));
  document.querySelector('#bookNav').classList.toggle('active',view==='buku');
  document.querySelector('#playerNav').classList.toggle('active',view==='pemain');
  document.querySelector('#gameNav').classList.toggle('active',view==='game');
  activeTopic=null;
  if(typeof kelasSesuaiRute==='function'&&!kelasSesuaiRute(view,g)){
    document.body.classList.remove('playing');quietEffect();refreshWallet();return;
  }
  document.body.classList.toggle('playing',view==='kuis');
  const t=resolveTopic([g,sem,sub,ch].join('/'));
  const s=t?.bank?{bank:t.bank,title:t.subject}:subjects.find(x=>x.id===sub);
  if(t?.regional){regionIndex=t.provinceNumber-1;districtIndex=t.districtNumber?t.districtNumber-1:-1;}
  if(s&&!t?.bank&&/^(?:[1-9]|1[0-4])$/.test(g)&&['1','2'].includes(sem)){grade=Number(g);semester=Number(sem);save('localStorage','grade',grade);save('localStorage','semester',semester);}
  activeTopic=t;
  if(view==='bank-soal'){location.replace('#belajar');return;}
  if(t?.bank&&(!['kuis','hasil'].includes(view)||!validRun(t))){location.replace(legacySubjectLink(t.bank));return;}
  if(view==='game')gameRoute(g,sem,sub);
  else if(grade>12&&['daerah','islam','daftar-bab'].includes(view))home();
  else if(view==='daerah')regionPage();
  else if(view==='daftar-bab')chapterDirectory();
  else if(view==='islam')islamPage();
  else if(view==='pemain')playerView();
  else if(view==='buku')library();
  else if(view==='koleksi')collection();
  else if(view==='materi'&&s&&String(grade)===g&&String(semester)===sem)chapters(s);
  else if(t&&view==='bab')chapter(t,s);
  else if(t&&['kuis','hasil'].includes(view)){
    if(!validRun(t)){location.replace(route('bab',t));return;}
    if(run.done && view==='kuis'){location.replace(route('hasil',t));return;}
    if(!run.done && view==='hasil'){location.replace(route('kuis',t));return;}
    if(run.done)result(t,s);else quiz(t);
  } else home();
  if(t&&['kuis','hasil'].includes(view))creditAnswers(t);
  refreshWallet();
  document.title=(main.querySelector('h1')?.textContent.replace(/\s+/g,' ').trim()||'Ruang belajar')+' · Pulau Pintar';
}
main.addEventListener('click',event=>{
  const levelLink=event.target.closest('[data-go-level]');
  if(levelLink) selectedLevel=Number(levelLink.dataset.goLevel);
  const el=event.target.closest('button');if(!el)return;
  if(el.hasAttribute('data-grade')||el.hasAttribute('data-semester')){
    if(el.dataset.grade){if(typeof catatPilihanKelas==='function')catatPilihanKelas(el.dataset.grade);else grade=Number(el.dataset.grade);}else semester=Number(el.dataset.semester);
    save('localStorage','grade',grade);save('localStorage','semester',semester);play('tap');
    if(location.hash==='#daerah')regionPage();else if(location.hash==='#islam')islamPage();else if(location.hash==='#daftar-bab')chapterDirectory();else home();
    main.querySelector(el.dataset.grade?'[data-grade="'+grade+'"]':'[data-semester="'+semester+'"]').focus({preventScroll:true});
  } else if(el.dataset.level && activeTopic){
    selectedLevel=Number(el.dataset.level);
    chapter(activeTopic,subjects.find(s=>s.title===activeTopic.subject));
    main.querySelector('[data-level="'+selectedLevel+'"]').focus({preventScroll:true});
  } else if(el.dataset.start && activeTopic) start(activeTopic,Number(el.dataset.start));
  else if(el.hasAttribute('data-choice') && activeTopic) choose(activeTopic,Number(el.dataset.choice));
  else if(el.hasAttribute('data-bank-send')&&activeTopic)submit(activeTopic,run.draft);
  else if(el.hasAttribute('data-submit') && activeTopic) submit(activeTopic,run.draft);
  else if(el.hasAttribute('data-next') && activeTopic) next(activeTopic);
});
main.addEventListener('input',event=>{
  if(event.target.id==='writing' && activeTopic) save('sessionStorage','writing-'+key(activeTopic),event.target.value);
});
function checkVisibleClock(){
  if(activeTopic && location.hash.startsWith('#kuis/') && validRun(activeTopic) && !run.done) advanceClock(activeTopic);
}
document.addEventListener('visibilitychange',checkVisibleClock);
window.addEventListener('pageshow',checkVisibleClock);
window.addEventListener('focus',refreshWallet);
document.querySelector('.skip').addEventListener('click', event=>{event.preventDefault();main.focus();});
window.addEventListener('hashchange',()=>{render();focusMain();});
render();
if(player)syncPlayer(player);
