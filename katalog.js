'use strict';
function materialList(){
  const existing=[...bahasaTopics,...pancasilaTopics].map(prepareTopic);
  const extra=[globalThis.kurikulumSD,globalThis.kurikulumSMP,globalThis.kurikulumSMA,globalThis.pendalamanIslam,globalThis.kurikulumSMK].filter(Array.isArray).flat();
  const arab=(globalThis.materiBahasaArab||[]).map(t=>t.grade<11&&t.chapter===2?{...t,chapter:1}:t);
  return existing.concat(extra.map(extendIslamTopic),pendalamanMatematika(globalThis.kurikulumSMA||[]),
    arab,globalThis.materiQuran||[],globalThis.paiMenengahBaru||[]).map(lengkapiBab).concat(babMatematikaEnam).map(t=>{
    const expand=t.grade<=6?globalThis.misiDasar:globalThis.misiMenengah;
    const misi=expand?expand(t):[];
    const listen=t.practiceSound;
    const recording=listen?[{type:"single",level:2,skill:"Menyimak tuturan",prompt:listen.prompt,options:listen.options,answer:[0],why:listen.why,audio:listen.audio,transcript:listen.text,speaker:listen.speaker}]:[];
    const additions=misi.concat(recording);
    const skills=[...new Set([...t.skills,...additions.map(q=>q.skill).filter(Boolean)])];
    return {...t,skills,beforeMissions:t.questions.length,questions:t.questions.concat(additions)};
  }).concat(globalThis.materiDewasa||[]);
}
function lengkapiBab(t){
  if(islamSubjects.includes(t.subject))return t;
  let additions;
  if(t.subject.startsWith('SMK · '))additions=lengkapiBabSMK(t);
  else if(t.grade<=6)additions=lengkapiBabSD(t);
  else if(t.grade<=9)additions=lengkapiBabSMP(t);
  else additions=lengkapiBabSMA(t);
  return {...t,previousCount:t.questions.length,questions:t.questions.concat(additions),skills:[...new Set([...t.skills,...additions.map(q=>q.skill).filter(Boolean)])]};
}
function schoolStage(n){return n<=6?'SD':n<=9?'SMP':'SMA/SMK';}
function subjectId(title){
  if(title==='Bahasa Indonesia')return 'bahasa';
  if(title==='Pendidikan Pancasila')return 'pancasila';
  return title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
function subjectGroup(t){
  if(islamSubjects.includes(t.subject))return 'Agama Islam';
  if(t.subject.startsWith('SMK · '))return 'Kejuruan SMK';
  if(/seni|prakarya/i.test(t.subject))return 'Seni & prakarya';
  return t.optional?'Pilihan':'Umum';
}
function availableTopics(){return topics.filter(t=>t.grade===grade&&t.semester===semester&&!t.mix);}
let chapterSubject='';
function chapterDirectory(){
  const all=availableTopics();
  const names=[...new Set(all.map(t=>t.subject))].sort((a,b)=>a.localeCompare(b,'id'));
  if(!names.includes(chapterSubject))chapterSubject='';
  const visible=all.filter(t=>!chapterSubject||t.subject===chapterSubject);
  const rows=names.filter(name=>!chapterSubject||name===chapterSubject).map(name=>{
    const group=visible.filter(t=>t.subject===name);
    return '<section class="islam-course"><h2>'+esc(name)+'</h2>'+group.map(t=>{
      const counts=levels.map((l,i)=>l.name+' '+roundSize(t,i+1)).join(' · ');
      return '<a class="book-row" href="'+route('bab',t)+'"><span><b>'+quizText(t.title)+'</b><small>'+counts+'</small></span>'+icon('right')+'</a>';
    }).join('')+'</section>';
  }).join('');
  main.innerHTML='<div class="inner">'+back('#belajar','Pilih pelajaran')+'<section class="sheet"><h1>Daftar bab dan soal</h1><div class="library-controls">'+gradeSelect()+switcher('semester',[1,2],semester,'Semester')+'</div>'+
    '<label class="pick-grade">Pelajaran<select id="directory-subject"><option value="">Semua pelajaran</option>'+names.map(name=>'<option '+(chapterSubject===name?'selected ':'')+'value="'+esc(name)+'">'+esc(name)+'</option>').join('')+'</select></label>'+
    '<p class="meta found-count" role="status">'+visible.length+' materi · '+visible.reduce((sum,t)=>sum+t.questions.length,0).toLocaleString('id-ID')+' soal · Kelas '+grade+' · Semester '+semester+'</p>'+rows+'</section></div>';
}
function gradeSelect(){
  return '<label class="pick-grade">Jenjang<select data-school-grade>'+[[1,6],[7,9],[10,12]].map(([start,end])=>
    '<optgroup label="'+schoolStage(start)+'">'+Array.from({length:end-start+1},(_,i)=>{const n=start+i;return '<option value="'+n+'" '+(grade===n?'selected':'')+'>'+schoolStage(n)+' · Kelas '+n+'</option>';}).join('')+'</optgroup>').join('')+'<optgroup label="Belajar lanjutan">'+[13,14].map(n=>'<option value="'+n+'" '+(grade===n?'selected':'')+'>'+namaJenjang(n)+'</option>').join('')+'</optgroup></select></label>';
}
const subjectArt=[
  [/matematika/i,'hitung','mint'],[/bahasa indonesia/i,'buku','pink'],[/pancasila/i,'bendera','sky'],[/arab/i,'bahasa','aqua'],[/qur|hadis/i,'quran','mint'],[/agama islam/i,'agama','lilac'],
  [/inggris|mandarin|jepang|korea|jerman|prancis|bahasa/i,'bahasa','lilac'],[/informatika|koding|perangkat lunak/i,'kode','sky'],[/tari/i,'tari','pink'],[/musik/i,'musik','lilac'],[/teater/i,'teater','aqua'],[/seni|prakarya|desain/i,'seni','peach'],[/olahraga|jasmani/i,'olahraga','mint'],[/kimia/i,'kimia','pink'],[/geografi|sosial|sosiologi|antropologi/i,'geografi','sky'],[/muatan lokal/i,'geografi','aqua'],[/sejarah/i,'sejarah','peach'],[/biologi|pertanian/i,'biologi','mint'],[/ekonomi|akuntansi/i,'ekonomi','peach'],[/fisika|alam/i,'sains','aqua'],[/smk/i,'teknik','lilac']
];
function artFor(title){const hit=subjectArt.find(([pattern])=>pattern.test(title));return hit?hit.slice(1):['buku','sky'];}
function clay(name,css=''){return '<img class="clay '+css+'" src="'+(name==='bendera'?'bendera.webp':'lencana/'+name+'.webp')+'" alt="" decoding="async">';}
function sprite(name){return '<span aria-hidden="true" class="toy toy-'+name+'"></span>';}
let subjectFilter='Semua', subjectSearch='';
function subjectCards(){
  const byTitle=new Map();
  for(const t of availableTopics()){
    if(!byTitle.has(t.subject))byTitle.set(t.subject,[]);
    byTitle.get(t.subject).push(t);
  }
  const rows=[...byTitle].filter(([name,items])=>(subjectFilter==='Semua'||subjectGroup(items[0])===subjectFilter)&&name.toLocaleLowerCase('id').includes(subjectSearch.toLocaleLowerCase('id').trim()));
  return '<p class="sr-only" role="status">'+rows.length+' pelajaran ditemukan</p><div class="course-grid">'+rows.map(([title,items])=>{
    const id=subjectId(title),count=items.reduce((a,t)=>a+t.questions.length,0),[art,tint]=artFor(title);
    return '<a class="course tone-'+tint+'" href="'+subjectHref({id})+'"><span class="course-icon" aria-hidden="true">'+clay(art)+'</span><span><b>'+esc(title)+'</b><small>'+items.length+' materi · '+count+' soal</small></span></a>';
  }).join('')+'</div>'+(rows.length?'':'<p class="empty">Belum menemukan pelajarannya? Coba kata lain atau pilih Semua.</p>');
}
function homeDewasa(){
  const entries=learningTopics.filter(t=>t.grade===grade);
  main.innerHTML='<section class="sheet"><div class="catalog-top"><div><h1>Kuis '+namaJenjang(grade)+'</h1><p>'+(grade===13?'Latih penalaran akademik dan uji kesimpulan dari sebuah kasus.':'Asah kecakapan sehari-hari melalui situasi yang dekat dengan kehidupanmu.')+'</p></div>'+gradeSelect()+'</div><div class="chapter-list">'+entries.map(t=>'<a class="chapter" href="'+route('bab',t)+'"><span class="chapter-mark">'+clay(grade===13?'sains':'buku')+'</span><div><small>Paket '+t.semester+' · '+esc(t.subject)+'</small><h2>'+esc(t.title)+'</h2><p>'+esc(t.summary)+'</p><small>'+t.questions.length+' soal · 3 level</small></div>'+icon('right')+'</a>').join('')+'</div></section>';
}
function home(){
  if(grade>12){homeDewasa();return;}
  const groups=[...new Set(availableTopics().map(subjectGroup))];
  if(subjectFilter!=='Semua'&&!groups.includes(subjectFilter))subjectFilter='Semua';
  const mixed='#bab/'+grade+'/'+semester+'/kuis-campuran/1';
  main.innerHTML='<section class="launch-hero"><div class="launch-copy"><div class="orbit-chip">'+clay('roket')+' Arena kuis</div><h1>Main kuis,<br><em>raih bintang!</em></h1><p>Pecahkan teka-teki pelajaranmu atau coba kejutan dari beberapa pelajaran sekaligus.</p><div class="launch-actions"><button class="bigbtn" data-catalog>Pilih pelajaran</button><a class="mix-btn" href="#bank-soal">'+clay('hitung')+' Bank soal acak</a><a class="mix-btn" href="#game">'+clay('game')+' Taman Game</a></div></div><div class="launch-picture"><img src="misi-angkasa.webp" alt="Maskot Pulau Pintar meluncur bersama dua bintang dengan roket koral." fetchpriority="high"></div></section>'+
    '<section id="pilihan-pelajaran" class="catalog-section" aria-labelledby="catalog-title"><div class="catalog-top"><div><h2 tabindex="-1" id="catalog-title">Pilih pelajaran</h2><p>'+schoolStage(grade)+' · Kelas '+grade+' · Semester '+semester+'</p></div><div class="catalog-pickers">'+gradeSelect()+switcher('semester',[1,2],semester,'Semester')+'</div></div>'+
    '<div class="catalog-tools"><div class="filter-chips">'+['Semua',...groups].map(g=>'<button type="button" data-filter="'+esc(g)+'" aria-pressed="'+(g===subjectFilter)+'">'+esc(g)+'</button>').join('')+'</div><label class="search-wrap"><span class="sr-only">Cari pelajaran</span>'+icon('search')+'<input type="search" id="filter-subject" class="search-box" placeholder="Cari pelajaran" value="'+esc(subjectSearch)+'"></label></div><div id="course-results">'+subjectCards()+'</div></section>'+
    '<section class="more-places"><h2>Jelajah lainnya</h2><div class="portal-grid">'+[[mixed,'cup','Kuis campuran'],['#daftar-bab','book','Daftar bab dan soal'],['#islam','pack','Ruang belajar Islam'],['#daerah','planet','Jelajah daerah Indonesia']].map(([url,art,name])=>'<a href="'+url+'">'+sprite(art)+name+'</a>').join('')+'</div></section>';
}
let bookSearch='', bookKind='Semua';
function booksForGrade(){
  return pustakaResmi.concat(bukuMadrasah).filter(row=>row[0]===grade);
}
function bookUrl(ref){
  return ref.startsWith('https://cms2025.kemenag.go.id/')?ref:'https://buku.kemendikdasmen.go.id/katalog/'+ref;
}
function libraryRows(){
  const all=booksForGrade();
  const rows=all.filter(([,title,,who,fmt,track])=>(bookKind==='Semua'||[who,fmt,track].includes(bookKind))&&title.toLowerCase().includes(bookSearch.trim().toLowerCase()));
  return '<p class="meta found-count" role="status">'+rows.length+' bahan belajar kelas '+grade+'</p><div class="book-list">'+rows.map(([,title,slug,who,fmt,track])=>
    '<a class="book-row" href="'+esc(bookUrl(slug))+'" target="_blank" rel="noopener"><span class="chapter-mark">'+icon('book')+'</span><span><b>'+esc(title)+'</b><small>'+who+' · '+fmt+(track==='SMK'?' · Kejuruan':track==='Madrasah'?' · Kemenag':'')+'</small></span></a>').join('')+'</div>'+(rows.length?'':'<p>Tidak ada judul yang cocok dengan pencarian ini.</p>');
}
function library(){
  if(grade>12){
    const resources=learningTopics.filter(t=>t.grade===grade&&t.sourceUrl?.startsWith('https://'));
    main.innerHTML='<div class="inner">'+back('#belajar','Pilihan kuis')+'<section class="sheet"><h1>Bahan belajar '+namaJenjang(grade)+'</h1>'+gradeSelect()+'<div class="book-list">'+resources.map(t=>'<a class="book-row" target="_blank" rel="noopener" href="'+esc(t.sourceUrl)+'">'+esc(t.sourceTitle||t.title)+'</a>').join('')+'</div><a class="bigbtn light" href="#belajar">Buka paket latihan</a></section></div>';return;
  }
  const all=booksForGrade();
  const kinds=['Semua','Siswa','Guru','Audio','Interaktif','SMK','Madrasah'].filter(k=>k==='Semua'||all.some(r=>r.slice(3).includes(k)));
  if(!kinds.includes(bookKind))bookKind='Semua';
  main.innerHTML='<div class="inner">'+back('#belajar','Ruang belajar')+'<section class="sheet"><h1>Perpustakaan buku resmi</h1><p class="intro">Buka buku siswa, panduan guru, dan bahan belajar dari SIBI dan Kementerian Agama.</p><div class="library-controls">'+gradeSelect()+'<label>Cari judul<input id="book-query" class="search-box" type="search" placeholder="Judul atau mata pelajaran…" value="'+esc(bookSearch)+'"></label></div><div class="filter-chips">'+kinds.map(k=>'<button type="button" data-book-kind="'+esc(k)+'" aria-pressed="'+(k===bookKind)+'">'+k+'</button>').join('')+'</div><div id="library-results">'+libraryRows()+'</div></section></div>';
}
function makeMixed(all){
  const rounds=[];
  for(let g=1;g<=12;g++)for(let sem=1;sem<=2;sem++){
    const eligible=all.filter(t=>t.grade===g&&t.semester===sem&&subjectGroup(t)==='Umum');
    if(!eligible.length)continue;
    const skills=[...new Set(eligible.map(t=>t.subject))];
    // Saved mixed rounds reference question indices. Keep the previous bank in front.
    const previous=[], added=[], missions=[];
    for(const t of eligible)t.questions.forEach((q,i)=>{
      const cutoff=t.beforeMissions??t.questions.length;
      const bank=i>=cutoff?missions:i<(t.previousCount??cutoff)?previous:added;
      bank.push({...q,skill:t.subject,originTopic:t.title});
    });
    const questions=previous.concat(added,missions);
    rounds.push({grade:g,semester:sem,chapter:1,subject:'Kuis Campuran',title:'Tantangan lintas pelajaran',mix:true,
      summary:'Selesaikan lima belas soal dari beberapa pelajaran umum. Mata pelajaran dan urutan soal diundi tiap kali kamu bermain.',skills,questions});
  }
  return rounds;
}
function pickRound(t,level){
  const pool=shuffle(indicesAtLevel(t,level));
  // Start with a clue-based problem, then space the remaining new challenges throughout the round.
  if(!t.mix){
    const missions=pool.filter(i=>t.questions[i].misi);
    if(!missions.length)return pool;
    const rest=pool.filter(i=>!t.questions[i].misi),order=[],step=Math.ceil(rest.length/missions.length);
    for(const i of missions){order.push(i,...rest.splice(0,step));}
    return order.concat(rest);
  }
  const groups=new Map();
  for(const qi of pool){const name=t.questions[qi].skill;if(!groups.has(name))groups.set(name,[]);groups.get(name).push(qi);}
  const order=[], seen=new Set(), subjects=shuffle([...groups.values()]);
  const target=roundSize(t,level);
  while(order.length<target&&subjects.some(choices=>choices.length)){
    for(const choices of subjects){
      while(choices.length){
        const qi=choices.pop(), prompt=t.questions[qi].prompt;
        if(seen.has(prompt))continue;
        seen.add(prompt);order.push(qi);break;
      }
      if(order.length===target)break;
    }
  }
  const mixed=shuffle(order);
  const reasoning=mixed.findIndex(i=>t.questions[i].misi);
  if(reasoning>0)[mixed[0],mixed[reasoning]]=[mixed[reasoning],mixed[0]];
  if(reasoning<0){
    const first=mixed[0],alt=pool.find(i=>t.questions[i].misi&&t.questions[i].skill===t.questions[first].skill&&!seen.has(t.questions[i].prompt));
    if(alt!==undefined)mixed[0]=alt;
  }
  return globalThis.soalDinamis?.ensureMathSlots(t,mixed,pool)||mixed;
}
function roundSize(t,lv){const size=indicesAtLevel(t,lv).length;return t.mix?Math.min(15,size):size;}
function studySource(t){
  if(t.mix)return '<a class="study-link" href="#buku">Buka buku resmi kelas '+t.grade+'</a>';
  const html=[];
  if(t.regional)html.push('<a href="'+esc(t.districtNumber?daerahIndonesia[t.provinceNumber-1].districts[t.districtNumber-1][1]:daerahIndonesia[t.provinceNumber-1].url)+'" target="_blank" rel="noopener">Data wilayah Kemendikdasmen</a>');
  if(t.sourceUrl && /^https:\/\//.test(t.sourceUrl))html.push('<a target="_blank" rel="noopener" href="'+esc(t.sourceUrl)+'">'+esc(t.sourceTitle||'Sumber resmi')+'</a>');
  if(t.verseSourceUrl==='https://tanzil.net')html.push('<a target="_blank" rel="noopener" href="https://tanzil.net">'+esc(t.verseSourceTitle)+'</a>');
  html.push('<a href="#buku">Bahan belajar '+namaJenjang(t.grade)+'</a>');
  return '<p class="source-links">'+html.join(' · ')+'</p>';
}
document.addEventListener('change',e=>{
  if(e.target.id==='directory-subject'){chapterSubject=e.target.value;chapterDirectory();main.querySelector('#directory-subject').focus({preventScroll:true});return;}
  if(!e.target.matches('[data-school-grade]'))return;
  grade=Number(e.target.value);save('localStorage','grade',grade);subjectSearch='';subjectFilter='Semua';bookSearch='';bookKind='Semua';
  if(location.hash==='#bank-soal'&&grade<=12)bankLibrary();else if(location.hash==='#buku')library();else if(grade>12)home();else if(location.hash==='#daerah')regionPage();else if(location.hash==='#islam')islamPage();else if(location.hash==='#daftar-bab')chapterDirectory();else home();
  main.querySelector('[data-school-grade]')?.focus();
});
document.addEventListener('input',e=>{
  if(e.target.id==='filter-subject'){subjectSearch=e.target.value;document.querySelector('#course-results').innerHTML=subjectCards();}
  if(e.target.id==='book-query'){bookSearch=e.target.value;document.querySelector('#library-results').innerHTML=libraryRows();}
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-catalog')){const title=main.querySelector('#catalog-title');title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return;}
  if(b.dataset.filter){subjectFilter=b.dataset.filter;home();main.querySelector('[data-filter][aria-pressed=true]')?.focus({preventScroll:true});}
  if(b.dataset.bookKind){bookKind=b.dataset.bookKind;library();main.querySelector('[data-book-kind][aria-pressed=true]')?.focus({preventScroll:true});}
});


function resolveTopic(k){
  const [g,term,sub,num]=k.split('/');
  if(sub?.startsWith('bank-')&&typeof bankResolve==='function')return bankResolve(g,term,sub,num);
  if(sub===subjectId(regionSubject))return regionTopic(Number(g),Number(term),Number(num));
  return topics.find(t=>t.grade===Number(g)&&t.semester===Number(term)&&subjectId(t.subject)===sub&&t.chapter===Number(num));
}
function subjectBooks(name){
  if(grade>12)return '';
  const plain=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const n=plain(name);
  const aliases=n.includes('agama islam')?['agama islam']:n.includes('ilmu pengetahuan alam dan sosial')?['ipas']:
    n.includes('jasmani')?['pjok']:n.includes('ilmu pengetahuan sosial')?['ips']:n.includes('ilmu pengetahuan alam')?['ipa']:[n];
  const rows=booksForGrade().filter(r=>aliases.some(a=>plain(r[6])===a||plain(r[1]).includes(a))).sort((a,b)=>Number(b[3]==='Siswa')-Number(a[3]==='Siswa'));
  if(!rows.length)return '<p class="source-links"><a href="#buku">Buka perpustakaan kelas '+grade+'</a></p>';
  return '<details class="skill-list related-books"><summary>Bacaan resmi untuk pelajaran ini ('+rows.length+')</summary><ul>'+rows.map(r=>'<li><a href="'+esc(bookUrl(r[2]))+'" rel="noopener" target="_blank">'+esc(r[1])+'</a></li>').join('')+'</ul></details>';
}

function readingNotes(t){
  if(!t.submaterials?.length)return '';
  return '<details class="skill-list reading-notes"><summary>Baca penjelasan per submateri ('+t.submaterials.length+')</summary>'+t.submaterials.map(m=>
    '<article><h3>'+quizText(m.title)+'</h3><p>'+quizText(m.summary)+'</p>'+(m.sourceUrl?.startsWith('https://')?'<a href="'+esc(m.sourceUrl)+'" target="_blank" rel="noopener">'+esc(m.sourceTitle||'Buku rujukan')+'</a>':'')+'</article>').join('')+'</details>';
}
