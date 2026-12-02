'use strict';

const topics = [...globalThis.bahasaTopics, ...globalThis.pancasilaTopics];
const subjects = [
  { id: 'bahasa', title: 'Bahasa Indonesia', art: 'buku.webp' },
  { id: 'pancasila', title: 'Pendidikan Pancasila', art: 'bendera.webp' }
];
const main = document.querySelector('#main');
const paths = {
  map: '<path d="m3 5 6-2 6 2 6-2v15l-6 3-6-3-6 2zM9 3v15m6-13v16"/>',
  star: '<path d="m12 2.4 3 6.1 6.7 1-4.9 4.8 1.2 6.7-6-3.2-6 3.2 1.2-6.7-4.9-4.8 6.7-1z"/>',
  sound: '<path d="M4 9h3l5-4v14l-5-4H4zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M4 9h3l5-4v14l-5-4H4zm12 0 5 6m0-6-5 6"/>',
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
function read(store, key, fallback) {
  try { return JSON.parse(window[store].getItem('pulau-v1-'+key)) ?? fallback; }
  catch { return fallback; }
}
function save(store, key, value) {
  try { window[store].setItem('pulau-v1-'+key,JSON.stringify(value)); } catch { /* Play works without storage. */ }
}
let grade = read('localStorage','grade',2) === 4 ? 4 : 2;
let semester = read('localStorage','semester',1) === 2 ? 2 : 1;
let soundOn = read('localStorage','sound',true) === true;
let records = read('localStorage','records',{});
if (!records || typeof records !== 'object' || Array.isArray(records)) records = {};
let run = read('sessionStorage','run',null);
let audio;
function play(kind) {
  if (!soundOn) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    audio ||= new Audio();
    if (audio.state === 'suspended') audio.resume().catch(()=>{});
    const notes = { tap:[523], good:[523,659,784], try:[392,440], finish:[523,659,784,1047] }[kind];
    notes.forEach((hz,index)=>{
      const tone=audio.createOscillator(), volume=audio.createGain();
      const start=audio.currentTime+index*.105, end=start+.20;
      tone.type='sine';tone.frequency.value=hz;volume.gain.setValueAtTime(.0001,start);
      volume.gain.exponentialRampToValueAtTime(.09,start+.018);volume.gain.exponentialRampToValueAtTime(.0001,end);
      tone.connect(volume);volume.connect(audio.destination);tone.start(start);tone.stop(end+.02);
    });
  } catch { /* Audio is optional on unsupported devices. */ }
}
function soundControl() {
  const control = document.querySelector('#sound');
  control.innerHTML=icon(soundOn?'sound':'mute')+' Suara '+(soundOn?'aktif':'mati');
  control.setAttribute('aria-pressed',String(soundOn));
}
document.querySelector('#sound').onclick=()=>{soundOn=!soundOn;save('localStorage','sound',soundOn);soundControl();play('tap');};
for(const item of document.querySelectorAll('[data-icon]')) item.innerHTML=icon(item.dataset.icon);
soundControl();
function key(t){return [t.grade,t.semester,subjects.find(s=>s.title===t.subject).id,t.chapter].join('/');}
function route(view,t){return '#'+view+'/'+key(t);}
function subjectHref(s){return '#materi/'+grade+'/'+semester+'/'+s.id;}
function context(t){return 'Kelas '+t.grade+' · Semester '+t.semester+' · '+esc(t.subject);}
function back(href,label){return '<a class="back" href="'+href+'">'+icon('left')+label+'</a>';}
function btn(label,href,light=false){return '<a class="bigbtn'+(light?' light':'')+'" href="'+href+'">'+label+'</a>';}
function switcher(type,values,current,label) {
  return '<fieldset><legend>'+label+'</legend><div class="switch '+(type==='semester'?'sem':'')+'">'+values.map(v=>'<button type="button" data-'+type+'="'+v+'" aria-pressed="'+(v===current)+'">'+label+' '+v+'</button>').join('')+'</div></fieldset>';
}
function home(){
  main.innerHTML='<section class="hero"><div class="hero-copy"><span class="chip">'+icon('flag')+' Kuis interaktif SD</span><h1>Petualangan <br><em>Pulau Pintar</em></h1><p>Pilih pelajaranmu, jawab kuis, dan kumpulkan bintang di setiap pulau!</p></div><span class="hero-sticker" aria-hidden="true">✦</span><img class="island" src="pulau.webp" alt="Bintang kecil membaca buku merah di antara dua pohon kelapa."></section>'+
  '<div class="layout"><aside class="filters" aria-label="Pilihan belajar"><div class="filter-title">'+icon('tune')+' Pilihan belajar</div>'+switcher('grade',[2,4],grade,'Kelas')+switcher('semester',[1,2],semester,'Semester')+'</aside>'+
  '<section aria-labelledby="pick"><div class="section-top"><h2 id="pick">Mau belajar apa?</h2><small>Kelas '+grade+' · Semester '+semester+'</small></div><div class="subject-grid">'+subjects.map((s,i)=>{
    const count=topics.filter(t=>t.grade===grade&&t.semester===semester&&t.subject===s.title).length;
    return '<a class="subject '+(i?'green':'')+'" href="'+subjectHref(s)+'"><div><h3>'+s.title+'</h3><div class="eyebrow">'+count+' materi</div></div><img src="'+s.art+'" alt=""><span class="cardbtn">Pilih materi</span></a>';
  }).join('')+'</div></section></div>';
}
function chapters(s){
  const list=topics.filter(t=>t.grade===grade&&t.semester===semester&&t.subject===s.title);
  main.innerHTML='<div class="inner">'+back('#belajar','Pilih pelajaran')+'<p class="context">Kelas '+grade+' · Semester '+semester+'</p><h1 class="view-title">'+s.title+'</h1><p class="intro">Pilih materi yang ingin kamu mainkan.</p><div class="chapter-list">'+list.map(t=>
    '<a class="chapter" href="'+route('bab',t)+'"><span class="chapter-mark">'+icon('book')+'</span><div><span class="meta">Bab '+t.chapter+' · '+t.questions.length+' soal</span><h2>'+esc(t.title)+'</h2></div><span class="tail">'+icon('right')+'</span></a>'
  ).join('')+'</div></div>';
}
function chapter(t,s){
  main.innerHTML='<div class="inner">'+back(subjectHref(s),'Daftar materi')+'<section class="sheet"><p class="context">'+context(t)+'</p><h1>'+esc(t.title)+'</h1><p class="meta">Bab '+t.chapter+' · Buku halaman '+esc(t.pages)+'</p><div class="summary"><b>Yuk, ingat dulu!</b><p>'+esc(t.summary)+'</p></div><p class="intro">Ada '+t.questions.length+' soal. Satu jawaban benar memberi satu bintang dan 20 poin.</p><div class="actions" style="margin-top:20px"><button class="bigbtn" data-start="'+key(t)+'">Mulai kuis</button></div></section></div>';
}
function shuffle(values){
  const a=[...values];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function start(t){
  run={key:key(t),order:shuffle(t.questions.map((_,i)=>i)),options:t.questions.map(()=>shuffle([1,2,3])),answers:[],index:0,done:false};
  saveRun();play('tap');location.hash=route('kuis',t);
}
function saveRun(){save('sessionStorage','run',run);}
function validRun(t){
  return run && run.key===key(t) && Array.isArray(run.order) && run.order.length===t.questions.length &&
    run.order.every(i=>Number.isInteger(i)&&t.questions[i]) && Array.isArray(run.options) && run.options.length===t.questions.length &&
    run.options.every(row=>Array.isArray(row)&&row.length===3&&new Set(row).size===3&&row.every(i=>[1,2,3].includes(i))) &&
    Array.isArray(run.answers) && run.answers.every(i=>[1,2,3].includes(i)) && Number.isInteger(run.index) && run.index>=0 && run.index<t.questions.length;
}
function correct(){return run.answers.filter(n=>n===1).length;}
function quiz(t){
  const idx=run.index, qi=run.order[idx], q=t.questions[qi], a=run.answers[idx], n=t.questions.length;
  main.innerHTML='<div class="inner">'+back(route('bab',t),'Kembali ke materi')+'<section class="sheet"><div class="quiz-head"><p class="context">'+context(t)+'</p><span class="chip">'+icon('star')+' '+(correct()*20)+' poin</span></div><div class="scoreline"><span>Soal '+(idx+1)+' dari '+n+'</span><span class="meta">'+esc(t.title)+'</span></div><div class="track"><span style="width:'+(100*(idx+1)/n)+'%"></span></div><h1 class="question">'+esc(q[0])+'</h1><div class="answers">'+run.options[qi].map((opt,i)=>{
    const mark=a && opt===1?'good':a&&opt===a?'miss':'';
    return '<button type="button" class="answer '+mark+'" data-answer="'+opt+'" '+(a?'disabled':'')+'><span class="letter">'+'ABC'[i]+'</span>'+esc(q[opt])+(mark?icon(mark==='good'?'check':'cross'):'')+'</button>';
  }).join('')+'</div>'+(a?'<div class="feedback '+(a===1?'':'try')+'" role="status"><strong>'+(a===1?'Betul! Kamu mendapat satu bintang.':'Yuk, kita pelajari bersama.')+'</strong><p>'+(a===1?'':'Jawaban yang tepat <b>'+esc(q[1])+'</b>. ')+esc(q[4])+'</p></div><div class="actions"><button class="bigbtn" data-next>'+(idx===n-1?'Lihat hasil akhir':'Soal berikutnya')+'</button></div>':'')+'</section></div>';
}
function next(t){
  if(!run.answers[run.index]||run.done)return;
  if(run.index===run.order.length-1){
    run.done=true;saveRun();
    records[run.key]=Math.max(Number(records[run.key])||0,correct());
    save('localStorage','records',records);play('finish');location.hash=route('hasil',t);
  } else {run.index++;saveRun();play('tap');quiz(t);focusMain();}
}
function confetti(){
  const colors=['#f38a78','#8b62cc','#52ad80','#f9ba37','#84cce1'];
  return '<div class="confetti" aria-hidden="true">'+Array.from({length:42},(_,i)=>'<i style="--x:'+Math.random()*100+'%;--c:'+colors[i%5]+';--d:'+Math.random()*.8+'s"></i>').join('')+'</div>';
}
function result(t,s){
  const count=correct(),total=t.questions.length;
  main.innerHTML='<div class="inner">'+back(subjectHref(s),'Daftar materi')+'<section class="sheet result">'+confetti()+'<img class="mascot" src="ikon.svg" alt=""><p class="context">'+context(t)+'</p><h1>Kuis selesai!</h1><p>'+esc(t.title)+'</p><div class="points">'+count*20+' <small style="font-size:1.1rem">/ 100 poin</small></div><div class="stars" aria-hidden="true">'+'★'.repeat(count)+'☆'.repeat(total-count)+'</div><p>'+count+' dari '+total+' jawaban benar. '+(count===total?'Semua bintang terkumpul!':count===0?'Kamu sudah mencoba. Yuk, baca pembahasannya!':'Terus berlatih, ya!')+'</p><div class="actions"><button class="bigbtn" data-start="'+key(t)+'">Main lagi</button>'+btn('Pilih materi lain',subjectHref(s),true)+'</div></section><details class="sheet review"><summary>Lihat pembahasan '+total+' soal</summary><ol>'+run.order.map((qi,i)=>{
    const q=t.questions[qi],chosen=run.answers[i];
    return '<li><b>'+esc(q[0])+'</b><p>Jawabanmu: '+esc(q[chosen])+'.</p>'+(chosen!==1?'<p>Jawaban benar: '+esc(q[1])+'.</p>':'')+'<small>'+esc(q[4])+'</small></li>';
  }).join('')+'</ol></details></div>';
}
function collection(){
  const played=topics.filter(t=>Object.hasOwn(records,key(t)));
  const total=played.reduce((sum,t)=>sum+records[key(t)],0);
  main.innerHTML='<div class="inner">'+back('#belajar','Ruang belajar')+'<section class="sheet"><span class="chip">'+icon('star')+' '+total+' bintang</span><h1>Koleksi bintang</h1><p class="intro">Bintang terbaik dari setiap materi tersimpan di perangkat ini.</p>'+(played.length?'<div class="collection">'+played.map(t=>'<a href="'+route('bab',t)+'" class="record"><div><small>'+context(t)+'</small><h3>'+esc(t.title)+'</h3></div><span>★ '+records[key(t)]+' / '+t.questions.length+'</span></a>').join('')+'</div>':'<div class="empty"><p>Mainkan satu kuis untuk mengisi koleksimu.</p>'+btn('Pilih pelajaran','#belajar')+'</div>')+'</section></div>';
}
function focusMain(){main.focus({preventScroll:true});window.scrollTo(0,0);}
let activeTopic;
function render(){
  const [view,g,sem,sub,ch]=location.hash.slice(1).split('/');
  const s=subjects.find(x=>x.id===sub), t=topics.find(x=>x.grade===Number(g)&&x.semester===Number(sem)&&x.subject===s?.title&&x.chapter===Number(ch));
  if(s&&['2','4'].includes(g)&&['1','2'].includes(sem)){grade=Number(g);semester=Number(sem);save('localStorage','grade',grade);save('localStorage','semester',semester);}
  activeTopic=t;
  document.querySelector('#learnNav').classList.toggle('active',view!=='koleksi');
  document.querySelector('#starsNav').classList.toggle('active',view==='koleksi');
  if(view==='koleksi')collection();
  else if(view==='materi'&&s&&String(grade)===g&&String(semester)===sem)chapters(s);
  else if(t&&view==='bab')chapter(t,s);
  else if(t&&['kuis','hasil'].includes(view)){
    if(!validRun(t)){location.replace(route('bab',t));return;}
    if(run.done && view==='kuis'){location.replace(route('hasil',t));return;}
    if(!run.done && view==='hasil'){location.replace(route('kuis',t));return;}
    if(run.done)result(t,s);else quiz(t);
  } else home();
  document.title=(main.querySelector('h1')?.textContent.replace(/\s+/g,' ').trim()||'Ruang belajar')+' · Pulau Pintar';
}
main.addEventListener('click',event=>{
  const el=event.target.closest('button');if(!el)return;
  if(el.hasAttribute('data-grade')||el.hasAttribute('data-semester')){
    if(el.dataset.grade)grade=Number(el.dataset.grade);else semester=Number(el.dataset.semester);
    save('localStorage','grade',grade);save('localStorage','semester',semester);play('tap');home();
    main.querySelector(el.dataset.grade?'[data-grade="'+grade+'"]':'[data-semester="'+semester+'"]').focus({preventScroll:true});
  } else if(el.dataset.start && activeTopic)start(activeTopic);
  else if(el.dataset.answer && activeTopic && !run.done && run.answers[run.index]===undefined){
    const a=Number(el.dataset.answer);run.answers.push(a);saveRun();play(a===1?'good':'try');quiz(activeTopic);main.querySelector('[data-next]').focus({preventScroll:true});
  } else if(el.hasAttribute('data-next')&&activeTopic)next(activeTopic);
});
document.querySelector('.skip').addEventListener('click', event=>{event.preventDefault();main.focus();});
window.addEventListener('hashchange',()=>{render();focusMain();});
render();
