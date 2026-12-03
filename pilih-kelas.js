'use strict';

// Satu pilihan per pemain di tab ini. Penyimpanan memori juga berfungsi di peramban yang membatasi sessionStorage.
const kelasTabMemori=new Map();
function idPilihanKelas(){return 'pulau-kelas-tab-v1-'+(player?.key||'tamu');}
function nomorKelas(value){
  const n=Number(value);
  return Number.isInteger(n)&&n>=1&&n<=14?n:null;
}
function kelasAktif(){
  const id=idPilihanKelas();
  if(kelasTabMemori.has(id))return kelasTabMemori.get(id);
  let n=null;
  try{n=nomorKelas(sessionStorage.getItem(id));}catch{}
  if(n)kelasTabMemori.set(id,n);
  return n;
}
function catatPilihanKelas(value){
  const n=nomorKelas(value);if(!n)return null;
  const id=idPilihanKelas();
  kelasTabMemori.set(id,n);
  try{sessionStorage.setItem(id,String(n));}catch{}
  terapkanKelas(n);save('localStorage','grade',n);
  return n;
}
function terapkanKelas(n){
  if(grade!==n){subjectSearch='';subjectFilter='Semua';chapterSubject='';bookSearch='';bookKind='Semua';}
  grade=n;
}
function namaJenjang(n){return n===13?'Mahasiswa':n===14?'Umum':'kelas '+n;}
function periodeJenjang(n,term){return (n>12?'Paket ':'Semester ')+term;}
function panelPilihanKelas(inPark=false){
  const stages=[['SD','Sekolah Dasar',1,6,'buku','mint'],['SMP','Sekolah Menengah Pertama',7,9,'planet','lilac'],['SMA / SMK','Sekolah Menengah Atas atau Kejuruan',10,12,'roket','peach']];
  const cards=stages.map(([short,full,from,to,art,tone])=>{
    const image=art==='planet'?sprite('planet'):art==='buku'?sprite('book'):clay(art);
    const buttons=Array.from({length:to-from+1},(_,i)=>'<button type="button" class="kelas-option" data-pilih-kelas="'+(from+i)+'" aria-label="Kelas '+(from+i)+' '+full+'">Kelas <b>'+(from+i)+'</b></button>').join('');
    return '<section class="kelas-stage kelas-'+tone+'" aria-label="'+full+'"><div class="kelas-stage-head">'+image+'<h2>'+short+'</h2></div><div class="kelas-options">'+buttons+'</div></section>';
  }).join('');
  main.innerHTML='<section class="kelas-awal">'+(inPark?'<h2 id="jenjang-taman" tabindex="-1">Pilih jenjang belajarmu</h2>':'<header class="kelas-hero"><div><h1>Pilih jenjang belajarmu</h1><p>Kamu kelas berapa? Untuk kuliah atau belajar mandiri, pilih Mahasiswa atau Umum.</p></div><img src="misi-angkasa.webp" width="600" height="400" alt="Maskot mint terbang bersama dua bintang."></header>')+'<div class="kelas-stages">'+cards+'<section class="kelas-stage kelas-lanjutan"><div class="kelas-stage-head">'+clay('buku')+'<h2>Belajar lanjutan</h2></div><div class="kelas-options"><button class="kelas-option" data-pilih-kelas="13"><b>Mahasiswa</b></button><button class="kelas-option" data-pilih-kelas="14"><b>Umum</b></button></div></section></div><p class="kelas-pulihkan"><a href="#pemain">Sudah pernah bermain? Pulihkan pemain</a></p></section>';
  document.title='Pilih kelas · Pulau Pintar';
}
function wajibPilihKelas(inPark=false){
  const n=kelasAktif();
  if(n){terapkanKelas(n);return true;}
  panelPilihanKelas(inPark);
  return false;
}
function kelasSesuaiRute(view,g){
  const n=kelasAktif();if(n)terapkanKelas(n);
  if(['pemain','koleksi','buku','game'].includes(view))return true;
  if(!wajibPilihKelas())return false;
  const goal=['materi','bab','kuis','hasil'].includes(view)?nomorKelas(g):null;
  if(!goal||n===goal)return true;
  main.innerHTML='<section class="kelas-mismatch sheet"><div class="kelas-mismatch-art">'+sprite('planet')+'</div><h1>Materi ini untuk '+namaJenjang(goal)+'</h1><p>Kamu sedang belajar di '+namaJenjang(n)+'. Pilih kelas yang ingin kamu buka.</p><div class="actions"><a class="bigbtn" href="#belajar">Tetap di '+namaJenjang(n)+'</a><button type="button" class="bigbtn light" data-pilih-kelas="'+goal+'">Ganti ke '+namaJenjang(goal)+'</button></div></section>';
  document.title='Pilih kelas materi · Pulau Pintar';
  return false;
}
document.addEventListener('change',event=>{
  if(event.target.matches('[data-school-grade]'))catatPilihanKelas(event.target.value);
},true);
document.addEventListener('click',event=>{
  const target=event.target.closest?.('[data-pilih-kelas]');if(!target)return;
  const n=catatPilihanKelas(target.dataset.pilihKelas);if(!n)return;
  play('tap');
  const [view,g]=location.hash.slice(1).split('/');
  if(['materi','bab','kuis','hasil'].includes(view)&&nomorKelas(g)&&Number(g)!==n){location.hash='#belajar';return;}
  render();focusMain();
});
