'use strict';
function materialList(){
  const existing=[...bahasaTopics,...pancasilaTopics].map(prepareTopic);
  const extra=[globalThis.kurikulumSD,globalThis.kurikulumSMP,globalThis.kurikulumSMA,globalThis.pendalamanIslam,globalThis.kurikulumSMK].filter(Array.isArray).flat();
  const arab=(globalThis.materiBahasaArab||[]).map(t=>t.grade<11&&t.chapter===2?{...t,chapter:1}:t);
  return existing.concat(extra.map(extendIslamTopic),pendalamanMatematika(globalThis.kurikulumSMA||[]),
    arab,globalThis.materiQuran||[],globalThis.paiMenengahBaru||[]).map(lengkapiBab).concat(babMatematikaEnam);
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
  return '<label class="pick-grade">Kelas<select data-school-grade>'+[[1,6],[7,9],[10,12]].map(([start,end])=>
    '<optgroup label="'+schoolStage(start)+'">'+Array.from({length:end-start+1},(_,i)=>{const n=start+i;return '<option value="'+n+'" '+(grade===n?'selected':'')+'>'+schoolStage(n)+' · Kelas '+n+'</option>';}).join('')+'</optgroup>').join('')+'</select></label>';
}
function groupIcon(name){
  if(/matematika|fisika|kimia|ekonomi/i.test(name))return '∑';
  if(/seni|musik|tari|teater/i.test(name))return '♪';
  if(/bahasa/i.test(name))return 'Aa';
  if(/informatika|koding/i.test(name))return '{ }';
  if(/agama|kepercayaan/i.test(name))return '✧';
  return '✦';
}
let subjectFilter='Semua', subjectSearch='';
function subjectCards(){
  const byTitle=new Map();
  for(const t of availableTopics()){
    if(!byTitle.has(t.subject))byTitle.set(t.subject,[]);
    byTitle.get(t.subject).push(t);
  }
  const rows=[...byTitle].filter(([name,items])=>(subjectFilter==='Semua'||subjectGroup(items[0])===subjectFilter)&&name.toLocaleLowerCase('id').includes(subjectSearch.toLocaleLowerCase('id').trim()));
  const label=rows.length+' pelajaran';
  return '<p class="meta found-count" role="status">'+label+'</p><div class="course-grid">'+rows.map(([title,items])=>{
    const id=subjectId(title), count=items.reduce((a,t)=>a+t.questions.length,0);
    const art=id==='bahasa'?'buku.webp':id==='pancasila'?'bendera.webp':'';
    return '<a class="course" href="'+subjectHref({id})+'"><span class="course-icon" aria-hidden="true">'+(art?'<img src="'+art+'" alt="">':groupIcon(title))+'</span>'+
      '<span><b>'+esc(title)+'</b><small>'+items.length+' materi · '+count+' soal'+(items[0].optional?' · Pilihan':'')+'</small></span></a>';
  }).join('')+'</div>'+(rows.length?'':'<p>Belum ada pelajaran yang cocok. Coba kata lain atau pilih Semua.</p>');
}
function home(){
  const stage=schoolStage(grade), groups=[...new Set(availableTopics().map(subjectGroup))];
  if(subjectFilter!=='Semua'&&!groups.includes(subjectFilter))subjectFilter='Semua';
  main.innerHTML='<section class="hero"><div class="hero-copy"><span class="chip">'+icon('flag')+' SD · SMP · SMA/SMK</span><h1>Petualangan <br><em>Pulau Pintar</em></h1><p>Pilih kelasmu, pelajari materi, lalu coba tiga level tantangan.</p></div><span class="hero-sticker" aria-hidden="true">✦</span><img class="island" src="pulau.webp" alt="Bintang kecil membaca buku di pulau."></section>'+
    '<div class="catalog-layout"><aside class="study-controls"><h2>Pilihan belajar</h2>'+gradeSelect()+switcher('semester',[1,2],semester,'Semester')+
    '<div class="identity-summary"><strong>'+esc(player?player.name:'Bermain sebagai tamu')+'</strong><a href="#pemain">'+(player?'Kelola pemain':'Isi nama pemain')+'</a></div>'+
    '<a class="study-link" href="#daftar-bab">'+icon('book')+' Daftar bab dan soal</a><a class="study-link" href="#islam">'+icon('book')+' Ruang belajar Islam</a><a class="study-link" href="#daerah">'+icon('map')+' Jelajah daerah Indonesia</a><a class="study-link" href="#buku">'+icon('book')+' Buku resmi kelas '+grade+'</a>'+
    '<a class="study-link" href="#bab/'+grade+'/'+semester+'/kuis-campuran/1">'+icon('star')+' Kuis campuran</a></aside>'+
    '<section><div class="section-top"><h2>Mau belajar apa?</h2><small>'+stage+' · Kelas '+grade+' · Semester '+semester+'</small></div>'+
    '<label class="sr-only" for="filter-subject">Cari pelajaran</label><input type="search" id="filter-subject" class="search-box" placeholder="Cari pelajaran…" value="'+esc(subjectSearch)+'">'+
    '<div class="filter-chips">'+['Semua',...groups].map(g=>'<button type="button" data-filter="'+esc(g)+'" aria-pressed="'+(g===subjectFilter)+'">'+esc(g)+'</button>').join('')+'</div><div id="course-results">'+subjectCards()+'</div></section></div>';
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
    const previous=[], added=[];
    for(const t of eligible)t.questions.forEach((q,i)=>{
      const bank=i<(t.previousCount??t.questions.length)?previous:added;
      bank.push({...q,skill:t.subject,originTopic:t.title});
    });
    const questions=previous.concat(added);
    rounds.push({grade:g,semester:sem,chapter:1,subject:'Kuis Campuran',title:'Tantangan lintas pelajaran',mix:true,
      summary:'Selesaikan sepuluh soal dari beberapa pelajaran umum. Mata pelajaran dan urutan soal diundi tiap kali kamu bermain.',skills,questions});
  }
  return rounds;
}
function pickRound(t,level){
  const pool=shuffle(indicesAtLevel(t,level));
  if(!t.mix)return pool;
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
  return shuffle(order);
}
function roundSize(t,lv){const size=indicesAtLevel(t,lv).length;return t.mix?Math.min(10,size):size;}
function studySource(t){
  if(t.mix)return '<a class="study-link" href="#buku">Buka buku resmi kelas '+t.grade+'</a>';
  const html=[];
  if(t.regional)html.push('<a href="'+esc(t.districtNumber?daerahIndonesia[t.provinceNumber-1].districts[t.districtNumber-1][1]:daerahIndonesia[t.provinceNumber-1].url)+'" target="_blank" rel="noopener">Data wilayah Kemendikdasmen</a>');
  if(t.sourceUrl && /^https:\/\//.test(t.sourceUrl))html.push('<a target="_blank" rel="noopener" href="'+esc(t.sourceUrl)+'">'+esc(t.sourceTitle||'Sumber resmi')+'</a>');
  if(t.verseSourceUrl==='https://tanzil.net')html.push('<a target="_blank" rel="noopener" href="https://tanzil.net">'+esc(t.verseSourceTitle)+'</a>');
  html.push('<a href="#buku">Perpustakaan kelas '+t.grade+'</a>');
  return '<p class="source-links">'+html.join(' · ')+'</p>';
}
document.addEventListener('change',e=>{
  if(e.target.id==='directory-subject'){chapterSubject=e.target.value;chapterDirectory();main.querySelector('#directory-subject').focus({preventScroll:true});return;}
  if(!e.target.matches('[data-school-grade]'))return;
  grade=Number(e.target.value);save('localStorage','grade',grade);subjectSearch='';subjectFilter='Semua';bookSearch='';bookKind='Semua';
  if(location.hash==='#buku')library();else if(location.hash==='#daerah')regionPage();else if(location.hash==='#islam')islamPage();else if(location.hash==='#daftar-bab')chapterDirectory();else home();
  main.querySelector('[data-school-grade]')?.focus();
});
document.addEventListener('input',e=>{
  if(e.target.id==='filter-subject'){subjectSearch=e.target.value;document.querySelector('#course-results').innerHTML=subjectCards();}
  if(e.target.id==='book-query'){bookSearch=e.target.value;document.querySelector('#library-results').innerHTML=libraryRows();}
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.filter){subjectFilter=b.dataset.filter;home();main.querySelector('[data-filter][aria-pressed=true]')?.focus({preventScroll:true});}
  if(b.dataset.bookKind){bookKind=b.dataset.bookKind;library();main.querySelector('[data-book-kind][aria-pressed=true]')?.focus({preventScroll:true});}
});


function resolveTopic(k){
  const [g,term,sub,num]=k.split('/');
  if(sub===subjectId(regionSubject))return regionTopic(Number(g),Number(term),Number(num));
  return topics.find(t=>t.grade===Number(g)&&t.semester===Number(term)&&subjectId(t.subject)===sub&&t.chapter===Number(num));
}
function subjectBooks(name){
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
