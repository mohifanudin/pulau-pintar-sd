'use strict';

const levels = [
  { name: 'Pemula', description: 'Gunakan petunjuk untuk memilih dan memberi alasan.', seconds: 60 },
  { name: 'Penjelajah', description: 'Gabungkan dua petunjuk untuk memecahkan masalah.', seconds: 75 },
  { name: 'Ahli', description: 'Timbang bukti, pecahkan kasus, dan periksa alasan.', seconds: 90 }
];
const diagramSoal = {
  '2-2': {
    caption: 'Pilihan olahraga kelas Lala', headers: ['Olahraga', 'Jumlah anak'], rows: [['Renang', 3], ['Lari', 5], ['Senam', 4]], bars: true,
    prompt: 'Baca grafik. Dua anak berpindah dari lari ke renang. Olahraga mana yang sekarang paling banyak dipilih?',
    options: ['Renang', 'Lari', 'Senam'], why: 'Renang menjadi 5, lari tinggal 3, dan senam tetap 4.'
  },
  '2-4': {
    caption: 'Jadwal memasak dua keluarga', headers: ['Hari', 'Keluarga Nur', 'Keluarga Rio'], rows: [['Sabtu', 'Sup jagung', 'Nasi goreng'], ['Minggu', 'Nasi goreng', 'Sayur bening']],
    prompt: 'Masakan apa yang dibuat kedua keluarga pada hari berbeda?',
    options: ['Nasi goreng', 'Sup jagung', 'Sayur bening'], why: 'Keluarga Rio memasak nasi goreng pada Sabtu. Keluarga Nur memasaknya pada Minggu.'
  },
  '4-3': {
    caption: 'Denah sekolah · Utara di atas', headers: ['Barat', 'Tengah', 'Timur'], rows: [['Kebun', 'Perpustakaan', 'Aula'], ['Kantin', 'Lapangan', 'Kelas'], ['Gerbang', 'Pos jaga', 'Taman']],
    prompt: 'Dari gerbang kamu berjalan satu petak ke timur, lalu dua petak ke utara. Di mana kamu tiba?',
    options: ['Perpustakaan', 'Aula', 'Kebun'], why: 'Dari gerbang kamu tiba di pos jaga, lalu lewat lapangan dan sampai di perpustakaan.'
  },
  '4-5': {
    caption: 'Catatan belanja kelas', headers: ['Barang', 'Harga satu buah'], rows: [['Pensil', 'Rp2.000,00'], ['Penghapus', 'Rp1.500,00'], ['Buku', 'Rp4.000,00']],
    prompt: 'Dina punya Rp6.000,00. Ia membeli satu buku. Barang apa yang bisa ditambahkan agar uangnya habis tepat?',
    options: ['Satu pensil', 'Satu penghapus', 'Dua penghapus'], why: 'Sesudah membeli buku, sisa uang Dina Rp2.000,00. Jumlah itu pas untuk satu pensil.'
  }
};

function prepareTopic(t) {
  const bahasa = t.subject === 'Bahasa Indonesia';
  const bank = bahasa ? (t.grade === 2 ? bahasa2Lanjut : bahasa4Lanjut) : pancasilaLanjut[t.grade];
  const chapterBank = bank[t.chapter];
  const original = t.questions.map(([prompt, good, other, last, why]) => ({
    level: 1, type: 'single', skill: '', prompt, options: [good, other, last], answer: [0], why
  }));
  const questions = original.concat(chapterBank.questions);
  const skills = [...chapterBank.skills];
  let practice;
  if (bahasa) {
    practice = latihanBahasa[t.grade][t.chapter-1];
    skills.push('Menyimak cerita');
    questions.push({
      level: 2, type: 'single', skill: 'Menyimak cerita', prompt: practice.prompt,
      options: practice.options, answer: [0], why: practice.why,
      reading: practice.text
    });
    const diagram = diagramSoal[t.grade+'-'+t.chapter];
    if (diagram) {
      skills.push('Membaca informasi visual');
      questions.push({level: 3, type: 'single', skill: 'Membaca informasi visual', prompt: diagram.prompt,
        options: diagram.options, answer: [0], why: diagram.why, diagram});
    }
  }
  return {...t, questions, skills: [...new Set(skills)], practice,practiceSound:bahasa?rekamanBab[t.grade+'-'+t.chapter]:null};
}

function indicesAtLevel(topic, level) {
  return topic.questions.flatMap((q,i)=>q.level===level?[i]:[]);
}
function roundMinutes(level, count) {
  return Math.ceil(levels[level-1].seconds*count/60);
}
function clockText(seconds) {
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function answerMatches(q, selected) {
  if(q.type==='written')return false;
  if(q.type==='fields')return Array.isArray(selected)&&selected.length===q.fields.length&&q.fields.every((f,i)=>bankFieldMatches(f,selected[i]));
  if (!selected || selected.length !== q.answer.length) return false;
  return q.type==='multi' ? q.answer.every(i=>selected.includes(i)) : q.answer.every((i,j)=>i===selected[j]);
}
function diagramView(data) {
  return '<div class="visual-data"><table><caption>'+esc(data.caption)+'</caption><thead><tr>'+
    data.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
    data.rows.map(row=>'<tr>'+row.map((cell,i)=>'<td>'+ (data.bars&&i===1?'<span class="bars" aria-hidden="true">'+'●'.repeat(cell)+'</span> ':'')+esc(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function stimulus(q) {
  if(q.diagram) return diagramView(q.diagram);
  if(q.reading)return '<div class="listening"><strong>Bacaan singkat</strong><p>'+quizText(q.reading)+'</p></div>';
  if(!q.audio) return '';
  return '<div class="listening"><strong>Dengarkan penuturnya</strong><audio controls preload="none" aria-label="Rekaman penutur bahasa Indonesia" src="'+esc(q.audio)+'"></audio><small>'+esc(q.speaker||'Penutur bahasa Indonesia')+' · <a href="rekaman/kredit.html" target="_blank" rel="noopener">Kredit rekaman</a></small><details><summary>Baca transkrip</summary><p>'+quizText(q.transcript)+'</p></details></div>';
}

function practiceView(t) {
  const p=t.practiceSound||t.practice;
  if(!p) return '';
  return '<details class="practice"><summary>Latihan berbicara dan menulis</summary><p class="meta">Latihan bebas di luar waktu kuis. Bahas bersama guru atau pendamping.</p>'+
    '<h3>Dengarkan dulu</h3>'+stimulus({audio:p.audio,transcript:p.text,speaker:p.speaker})+
    '<h3>Ceritakan dengan suaramu</h3><p>'+esc(p.speak)+'</p><h3>Tulis dengan kata-katamu</h3><label for="writing">'+esc(p.write)+'</label>'+
    '<textarea id="writing" rows="4" placeholder="Tulis di sini atau gunakan buku tulismu.">'+esc(read('sessionStorage','writing-'+key(t),''))+'</textarea>'+
    '<small>Tulisan di sini disimpan selama tab ini terbuka.</small></details>';
}
function levelRecords(t) {
  const all=bookmarks[key(t)]||{};
  const old=records[key(t)];
  if(!Number.isInteger(old) || old<0 || old>5) return all;
  const oldResult={earned:old,total:5,points:old*20};
  if(all[1] && all[1].points>=oldResult.points) return all;
  return {...all,1:oldResult};
}
function chapter(t,s) {
  const scores=levelRecords(t);
  const levelButtons=levels.map((l,i)=>{
    const lv=i+1, n=roundSize(t,lv);
    const best=scores[lv];
    return '<button type="button" class="level-option" data-level="'+lv+'" aria-pressed="'+(selectedLevel===lv)+'">'+clay(['biologi','roket','bintang'][i],'level-toy')+'<b>Level '+lv+' · '+l.name+'</b><span>'+esc(l.description)+'</span><small>'+n+' soal · '+roundMinutes(lv,n)+' menit</small>'+(best?'<small>Rekor '+best.points+'/100</small>':'')+'</button>';
  }).join('');
  const n=roundSize(t,selectedLevel);
  const resume=validRun(t)&&!run.done&&run.level===selectedLevel;
  const resumeLink=resume?btn(Date.now()>=run.deadline&&!run.lastAnsweredAt?'Lihat hasil kuis sebelumnya':'Lanjutkan kuis',route('kuis',t)):'';
  main.innerHTML='<div class="inner">'+back(subjectHref(s),'Daftar materi')+'<section class="sheet"><p class="context">'+context(t)+'</p><h1>'+quizText(t.title)+'</h1><p class="meta">'+(t.bookChapter?'Bab buku '+t.bookChapter:'Materi '+t.chapter)+(t.pages?' · Buku halaman '+esc(t.pages):'')+' · '+(t.mix?'Soal dari beberapa pelajaran':chapterQuestionText(t))+'</p>'+
  '<h2 class="choose-title">Pilih level tantangan</h2><div class="level-grid">'+levelButtons+'</div>'+
  '<p class="round-info">'+(t.uploads?.length&&!t.uploadOnly?'Soal materi dan pengayaan diacak dalam satu ronde. ':'')+'Ada <b>'+n+' soal</b> dalam <b>'+roundMinutes(selectedLevel,n)+' menit</b>. Waktu mulai saat kamu menekan Mulai. Jika waktu habis, jawaban yang sudah dikirim tetap dihitung.</p>'+
  '<div class="actions">'+resumeLink+'<button type="button" data-start="'+selectedLevel+'" class="bigbtn '+(resume?'light':'')+'">'+(resume?'Mulai ulang':'Mulai kuis')+' · '+levels[selectedLevel-1].name+'</button></div>'+
  '<p class="player-note">'+(player?'Pemain <b>'+esc(player.name)+'</b>.':'Mode tamu. <a href="#pemain" data-player-return>Isi nama pemain</a> untuk menyimpan hasil ke Turso.')+'</p><details class="mission-notes"><summary>Pelajari materi dan sumber</summary><div class="summary"><b>Ringkasan bab</b><p>'+quizText(t.summary)+'</p></div>'+readingNotes(t)+'<details class="skill-list"><summary>Materi yang dilatih ('+t.skills.length+')</summary><ul>'+t.skills.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>'+studySource(t)+'</details>'+practiceView(t)+'</section></div>';
}

function persistRun(){save('sessionStorage','run',run);}
function questionForRound(t,position){
  return run.version===3?run.questions[position]:t.questions[run.order[position]];
}
function start(t, level) {
  if(t.bank){location.hash=legacySubjectLink(t.bank);return;}
  const order=t.uploadOnly?Array.from({length:bankRoundCount},(_,i)=>i):pickRound(t,level);
  const attemptId=crypto.randomUUID();
  const previous=run?.key===key(t)&&Array.isArray(run.questions)?run.questions:[];
  const questions=t.uploadOnly?[]:globalThis.soalDinamis?.prepare(t,order,level,attemptId,previous)||order.map(i=>t.questions[i]);
  if(t.uploads?.length)return integratedStart(t,level,order,questions,attemptId);
  beginRound(t,level,order,questions,attemptId);
}
function beginRound(t,level,order,questions,attemptId){
  const now=Date.now();
  run={version:3,key:key(t),level,order,questions,owner:player?.key||null,attemptId,
    options:questions.map(q=>{
      const variants=shuffle(q.options.map((_,i)=>i));
      if(q.type==='order'&&answerMatches(q,variants)) variants.push(variants.shift());
      return variants;
    }),
    answers:[],draft:[],index:0,started:now,deadline:now+60000*roundMinutes(level,order.length),done:false};
  run.earnFrom=0;run.walletAttempt=run.attemptId;selectedLevel=level;persistRun();play('start');location.hash=route('kuis',t);
}
function validRun(t) {
  if(!run || run.key!==key(t)||(run.version===3&&run.owner!==(player?.key||null))) return false;
  // Old five-question sessions keep their answers and receive time on first opening after the update.
  if(!run.version && Array.isArray(run.order)&&run.order.length===5&&Array.isArray(run.options)&&Array.isArray(run.answers)&&
     run.order.every(i=>Number.isInteger(i)&&i>=0&&i<5&&Array.isArray(run.options[i]))){
    const old=run, now=Date.now();
    run={...old,version:2,level:1,options:old.order.map(i=>old.options[i].map(n=>n-1)),
      answers:old.answers.map(n=>[n-1]),draft:[],started:now,deadline:now+300000,finished:old.done?now:null};
    persistRun();
  }
  if(![2,3].includes(run.version) || !levels[run.level-1] || !Number.isFinite(run.started)||!Number.isFinite(run.deadline)||
    !Array.isArray(run.order)||!run.order.length||new Set(run.order).size!==run.order.length||
    !Number.isInteger(run.index)||run.index<0||run.index>=run.order.length||
    !Array.isArray(run.answers)||run.answers.length>run.order.length||!Array.isArray(run.draft)||
    !Array.isArray(run.options)||run.options.length!==run.order.length) return false;
  if(run.version===3&&(!Array.isArray(run.questions)||run.questions.length!==run.order.length))return false;
  return run.order.every((qi,i)=>{
    const q=questionForRound(t,i),row=run.options[i];
    if(!Number.isInteger(qi)||qi<0||!q||q.level!==run.level||!Array.isArray(q.options)||!Array.isArray(q.answer)||
       !Array.isArray(row)||row.length!==q.options.length||new Set(row).size!==row.length||
       !row.every(n=>Number.isInteger(n)&&n>=0&&n<q.options.length)) return false;
    if((t.bank||q.imported)&&['fields','written'].includes(q.type)){
      const a=run.answers[i],fields=q.fields;
      if(q.type==='fields'&&(!Array.isArray(fields)||!fields.length||!fields.every(f=>typeof f.label==='string'&&(Array.isArray(f.options)?Number.isInteger(f.correct)&&f.correct>=0&&f.correct<f.options.length:Array.isArray(f.accepted)&&f.accepted.length))))return false;
      return typeof q.prompt==='string'&&typeof q.model==='string'&&typeof q.why==='string'&&(!a||(Array.isArray(a)&&a.length===(q.type==='written'?1:fields.length)&&a.every(x=>typeof x==='string'&&x.trim())));
    }
    if(run.version===3&&(!['single','multi','order'].includes(q.type)||typeof q.prompt!=='string'||typeof q.why!=='string'||
       !q.options.every(o=>typeof o==='string')||!q.answer.length||!q.answer.every(n=>row.includes(n))||
       new Set(q.answer).size!==q.answer.length||(q.type==='single'&&q.answer.length!==1)||
       (q.type==='multi'&&(q.answer.length<2||q.answer.length>=q.options.length))||(q.type==='order'&&q.answer.length!==q.options.length)))return false;
    const a=run.answers[i];
    return a===undefined || (Array.isArray(a)&&a.length===q.answer.length&&new Set(a).size===a.length&&a.every(n=>row.includes(n)));
  });
}
function performanceFor(t){
  const earned=run.answers.reduce((sum,a,i)=>sum+Number(answerMatches(questionForRound(t,i),a)),0);
  const total=run.version===3?run.questions.filter(q=>q.type!=='written').length:run.order.length;
  return {earned,total,points:total?Math.round(100*earned/total):0};
}
function endRun(t,timedOut) {
  if(run.done) return;
  run.done=true;run.timedOut=timedOut;run.finished=run.lastAnsweredAt||Math.min(Date.now(),run.deadline);
  run.draft=[];persistRun();clearInterval(tickHandle);
  const value=performanceFor(t), scores=bookmarks[run.key]||{};
  if(!scores[run.level] || value.points>scores[run.level].points || (value.points===scores[run.level].points&&value.earned>scores[run.level].earned)) {
    bookmarks[run.key]={...scores,[run.level]:value};save('localStorage','level-records',bookmarks);
  }
  queueScore(t,value);play('finish');location.replace(route('hasil',t));
}
function advanceClock(t) {
  if(run.done) return false;
  const remaining=Math.max(0,Math.ceil((run.deadline-(run.lastAnsweredAt||Date.now()))/1000));
  if(!remaining&&!run.lastAnsweredAt){endRun(t,true);return false;}
  const tag=main.querySelector('[data-clock]');
  if(tag) {
    tag.textContent=clockText(remaining);
    tag.parentElement.classList.toggle('urgent',remaining<=60);
    const message=main.querySelector('[data-time-note]');
    if(remaining<=60 && !run.lastAnsweredAt && message && !message.textContent){message.textContent='Waktu tersisa satu menit atau kurang.';if(!run.minuteCue){run.minuteCue=true;persistRun();play('clock');}}
  }
  return true;
}
function responseText(q, selected){
  if(['fields','written'].includes(q.type))return bankFieldValues(q,selected);
  return selected?.length ? selected.map(i=>q.options[i]).join(q.type==='order'?' → ':' dan ') : 'Belum dijawab';
}
function currentStreak(t){
  let count=0;
  for(let i=run.answers.length-1;i>=0&&answerMatches(questionForRound(t,i),run.answers[i]);i--)count++;
  return count;
}
function answerPanel(t){
  const q=questionForRound(t,run.index), response=run.answers[run.index];
  if(q.type==='fields'||q.type==='written')return bankResponse(t,q);
  const selection=response || run.draft, correct=answerMatches(q,response);
  const limit=q.answer.length;
  const instructions={single:'Pilih satu jawaban.',multi:'Pilih '+limit+' jawaban, lalu kirim.',order:'Ketuk potongan sesuai urutan. Ketuk lagi untuk melepasnya.'};
  const buttons=run.options[run.index].map((n,i)=>{
    const pos=selection.indexOf(n), selected=pos!==-1;
    const good=response&&(q.type==='order'?selected&&q.answer[pos]===n:q.answer.includes(n));
    const state=response?(good?'good':selected?'miss':''):(selected?'picked':'');
    const marker=q.type==='order'?(selected?String(pos+1):'·'):q.type==='multi'&&!(q.imported||t.bank)?(selected?'✓':'□'):String.fromCharCode(65+(q.imported||t.bank?n:i));
    return '<button type="button" data-choice="'+n+'" class="answer '+state+'" aria-pressed="'+selected+'" '+(response?'disabled':'')+'><span class="letter" aria-hidden="true">'+marker+'</span>'+
      (q.type==='order'&&selected?'<span class="sr-only">Urutan '+(pos+1)+'. </span>':'')+'<span class="answer-text">'+quizText(q.options[n])+'</span>'+(good?icon('check'):state==='miss'?icon('cross'):'')+'</button>';
  }).join('');
  let controls='';
  if(response){
    controls='<div class="feedback '+(correct?'':'try')+'" role="status">'+clay(correct?(currentStreak(t)%3===0?'pesta':'bintang'):'pikir','response-toy')+'<strong>'+(correct?(currentStreak(t)%3===0?currentStreak(t)+' jawaban beruntun!':'Betul! Satu bintang untukmu.'):'Coba lihat petunjuk ini.')+'</strong><p>'+
      (correct?'':'Jawaban yang tepat <b>'+quizText(responseText(q,q.answer))+'</b>. ')+quizText(q.why)+'</p></div><div class="actions"><button class="bigbtn" data-next>'+(run.index===run.order.length-1?'Lihat hasil akhir':'Soal berikutnya')+'</button></div>';
  } else if(q.type!=='single'){
    controls='<div class="submit-row"><button type="button" class="bigbtn" data-submit '+(selection.length!==limit?'disabled':'')+'>Kirim jawaban</button><span role="status">'+selection.length+' dari '+limit+' dipilih</span></div>';
  }
  return '<p class="answer-rule">'+instructions[q.type]+'</p><div class="answers">'+buttons+'</div>'+controls;
}
function questionHeading(prompt){
  const cut=prompt.lastIndexOf('\n');
  if(cut<0)return quizText(prompt);
  return '<span class="problem-context">'+quizText(prompt.slice(0,cut))+'</span>\n'+quizText(prompt.slice(cut+1));
}
function quiz(t) {
  const q=questionForRound(t,run.index), n=run.order.length;
  main.innerHTML='<div class="inner">'+back(route('bab',t),'Kembali ke materi')+'<section class="sheet quiz-sheet'+(q.imported||t.bank?' bank-question':'')+'"><div class="quiz-head"><p class="context">'+context(t)+'</p><div class="quiz-badges"><span class="chip">'+icon('star')+' '+performanceFor(t).points+' poin</span><span class="timer">'+clay('waktu')+' Sisa waktu <b role="timer" data-clock></b></span></div></div>'+
    '<p class="time-note" aria-live="polite" data-time-note></p><div class="scoreline"><span>Soal '+(run.index+1)+' dari '+n+'</span><span class="meta">Level '+run.level+' · '+levels[run.level-1].name+'</span></div><div class="track"><span style="width:'+(100*(run.index+1)/n)+'%"></span></div>'+
    (run.answers[run.index]&&q.skill&&!islamSubjects.includes(t.subject)?'<p class="skill-name">'+esc(q.skill)+'</p>':'')+(q.enrichment?'<p class="skill-name">Pengayaan · '+esc(q.enrichment)+'</p>':'')+stimulus(q)+'<h1 class="question">'+questionHeading(q.prompt)+'</h1><div id="response-panel">'+answerPanel(t)+'</div></section></div>';
  clearInterval(tickHandle);
  if(advanceClock(t)&&!run.lastAnsweredAt) tickHandle=setInterval(()=>advanceClock(t),250);
}
function submit(t,selected){
  if(!advanceClock(t)||run.answers[run.index]) return;
  const q=questionForRound(t,run.index);
  if(q.type==='fields'||q.type==='written'){
    if(selected.length!==(q.type==='written'?1:q.fields.length)||!Array.from(selected).every(v=>typeof v==='string'&&v.trim()))return;
  }else if(selected.length!==q.answer.length)return;
  if(!run.walletAttempt){run.walletAttempt=run.attemptId||crypto.randomUUID();run.earnFrom=run.answers.length;}
  run.answers.push([...selected]);run.draft=[];
  if(run.answers.length===run.order.length){run.lastAnsweredAt=Date.now();clearInterval(tickHandle);}
  creditAnswers(t);
  const streak=currentStreak(t);
  persistRun();play(q.type==='written'?'tap':streak && streak%3===0?'streak':streak?'good':'try');quiz(t);
  main.querySelector('[data-next]')?.focus({preventScroll:true});
}
function choose(t,value){
  if(!advanceClock(t)||run.answers[run.index]) return;
  const q=questionForRound(t,run.index);
  if(q.type==='single'){submit(t,[value]);return;}
  const pos=run.draft.indexOf(value);
  if(pos!==-1) run.draft.splice(pos,1);
  else if(run.draft.length<q.answer.length) run.draft.push(value);
  else return;
  persistRun();
  main.querySelector('#response-panel').innerHTML=answerPanel(t);
  main.querySelector('[data-choice="'+value+'"]')?.focus({preventScroll:true});
}
function next(t) {
  if(!advanceClock(t)||!run.answers[run.index]) return;
  if(run.index===run.order.length-1){endRun(t,false);return;}
  run.index++;run.draft=[];persistRun();quiz(t);focusMain();
}
function result(t,s){
  const score=performanceFor(t);
  queueScore(t,score);
  const {earned,total,points}=score,missing=run.order.length-run.answers.length;
  const written=run.version===3?run.answers.filter((_,i)=>run.questions[i].type==='written').length:0;
  const seconds=Math.max(0,Math.ceil(((run.finished||run.deadline)-run.started)/1000));
  main.innerHTML='<div class="inner">'+back(subjectHref(s),'Daftar materi')+'<section class="sheet result">'+confetti()+'<div class="prize-orbit" aria-hidden="true">'+clay('bintang','satellite a')+sprite('cup')+clay('pesta','satellite b')+'</div><p class="context">'+context(t)+'</p><h1>'+(run.timedOut?'Waktu habis!':'Kuis selesai!')+'</h1><p>'+quizText(t.title)+' · Level '+run.level+' '+levels[run.level-1].name+'</p><div class="points">'+points+' <small style="font-size:1.1rem">/ 100 poin</small></div><p class="result-star">★ '+earned+' bintang</p><p>'+earned+' dari '+total+(total!==run.order.length?' soal otomatis benar':' soal benar')+(written?' · '+written+' jawaban terbuka untuk dibahas':'')+' · Waktu '+clockText(seconds)+'</p>'+(missing?'<p>'+missing+' soal belum dijawab. Yuk, pelajari pembahasannya!</p>':'')+
    lifeSummary()+'<p class="player-note">'+(player?esc(player.name)+' · '+statusHtml():'Mode tamu · hasil di perangkat ini.')+'</p><div class="actions"><button class="bigbtn" data-start="'+run.level+'">Main lagi</button><a class="bigbtn light" href="'+route('bab',t)+'" data-go-level="'+Math.min(3,run.level+1)+'">'+(run.level<3?'Coba level '+(run.level+1):'Pilih level')+'</a>'+btn('Taman Game','#game',true)+btn('Materi lain',subjectHref(s),true)+'</div></section>'+
    '<details class="sheet review"><summary>Lihat pembahasan '+run.order.length+' soal</summary><ol>'+run.order.map((qi,i)=>{
      const q=questionForRound(t,i), a=run.answers[i];
      if(q.type==='fields'||q.type==='written')return '<li class="bank-lines"><b>'+quizText(q.prompt)+'</b><p>Jawabanmu: '+quizText(responseText(q,a))+'</p><p>'+(q.type==='written'?'Contoh jawaban':'Kunci jawaban')+': '+quizText(q.type==='written'?q.model:bankFieldKey(q))+'</p><small>'+quizText(q.why)+'</small></li>';
      return '<li><b>'+quizText(q.prompt)+'</b>'+stimulus(q)+'<p>Jawabanmu: '+quizText(responseText(q,a))+'</p>'+(!answerMatches(q,a)?'<p>Jawaban benar: '+quizText(responseText(q,q.answer))+'</p>':'')+'<small>'+quizText(q.why)+'</small></li>';
    }).join('')+'</ol></details></div>';
}
function collection(){
  const cards=[];
  let total=0;
  const recordedKeys=new Set([...Object.keys(records),...Object.keys(bookmarks)]);
  for(const k of recordedKeys){
    const t=resolveTopic(k);if(!t)continue;
    for(const [level,v] of Object.entries(levelRecords(t))){
      total+=v.earned;
      cards.push('<a href="'+route('bab',t)+'" data-go-level="'+level+'" class="record"><div><small>'+context(t)+' · Level '+level+'</small><h3>'+quizText(t.title)+'</h3></div><span>★ '+v.earned+' / '+v.total+'</span></a>');
    }
  }
  main.innerHTML='<div class="inner">'+back('#belajar','Ruang belajar')+'<section class="sheet"><span class="chip">'+icon('star')+' '+total+' bintang</span><h1>Koleksi bintang</h1>'+lifeSummary()+'<p class="intro">Hasil terbaik setiap level tersimpan di perangkat ini.</p>'+(cards.length?'<div class="collection">'+cards.join('')+'</div>':'<div class="empty"><p>Mainkan satu kuis untuk mengisi koleksimu.</p>'+btn('Pilih pelajaran','#belajar')+'</div>')+'</section></div>';
}
