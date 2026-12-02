'use strict';

const regionSubject='Jelajah Daerah';
let regionIndex=Number(localRead('pulau-region',0));
if(!daerahIndonesia[regionIndex]) regionIndex=0;
let districtIndex=-1, cultureTerm='', showWorks=8;
function regionPage(){
  const region=daerahIndonesia[regionIndex], ds=region.districts[districtIndex];
  const t=regionTopic(grade,semester,regionIndex+1);
  const district=ds?districtTopic(grade,semester,(regionIndex+1)*100+districtIndex+1):null;
  const readings=(globalThis.bacaanDaerah?.[region.name]||[]).filter(r=>r.url?.startsWith('https://'));
  const resources=readings.length?'<details class="skill-list"><summary>Bacaan dan kamus daerah ('+readings.length+')</summary><ul>'+readings.map(r=>'<li><a target="_blank" rel="noopener" href="'+esc(r.url)+'">'+esc(r.title)+'</a></li>').join('')+'</ul></details>':'';
  main.innerHTML='<div class="inner">'+back('#belajar','Ruang belajar')+'<section class="sheet"><p class="context">Muatan lokal · Pengayaan</p><h1>Jelajah daerah Indonesia</h1><p class="intro">Pilih wilayah yang ingin kamu pelajari. Setiap provinsi memiliki banyak bahasa dan tradisi. Sekolahmu dapat menentukan muatan lokal yang berbeda.</p>'+
  '<div class="library-controls">'+gradeSelect()+switcher('semester',[1,2],semester,'Semester')+'</div>'+
  '<div class="library-controls"><label>Provinsi<select id="province">'+daerahIndonesia.map((p,i)=>'<option value="'+i+'" '+(i===regionIndex?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select></label>'+
  '<label>Kabupaten atau kota<select id="district"><option value="-1">Semua wilayah</option>'+region.districts.map(([n],i)=>'<option value="'+i+'" '+(i===districtIndex?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label></div>'+
  '<div class="profile-box"><h2>'+esc(ds?ds[0]:region.name)+'</h2><p>'+region.districts.length+' kabupaten/kota tercatat di '+esc(region.name)+'.</p><a class="study-link" target="_blank" rel="noopener" href="'+esc(ds?ds[1]:region.url)+'">Lihat referensi pendidikan '+esc(ds?ds[0]:region.name)+'</a>'+(district?'<p>'+esc(district.summary)+'</p>'+btn('Kuis kabupaten/kota',route('bab',district),true):'')+
  '<p><b>Tugas bahasa daerah</b> · Tanyakan kepada penutur di '+esc(ds?ds[0]:region.name)+' cara mengucapkan salam atau terima kasih. Catat ungkapannya, nama bahasa menurut penutur, dan kapan ungkapan itu digunakan.</p>'+resources+'<p><a class="study-link" href="https://labbineka.kemendikdasmen.go.id/" target="_blank" rel="noopener">Baca cerita dan buku bahasa daerah di Labbineka</a></p><p><a class="study-link" href="https://petabahasa.kemendikdasmen.go.id/databahasa.php" target="_blank" rel="noopener">Telusuri bahasa dalam Peta Bahasa Badan Bahasa</a></p></div>'+
  '<h2 class="choose-title">Warisan budaya '+esc(region.name)+'</h2><p>Daftar tingkat provinsi ini menghubungkanmu ke catatan resmi Kementerian Kebudayaan. Sebuah tradisi bisa tercatat di lebih dari satu provinsi.</p>'+
  '<label class="sr-only" for="culture-query">Cari karya budaya</label><input type="search" id="culture-query" placeholder="Cari nama atau jenis karya budaya…" class="search-box" value="'+esc(cultureTerm)+'"><div id="culture-rows">'+cultureRows()+'</div>'+
  '<div class="actions regional-actions">'+btn('Kuis provinsi · Kelas '+grade,route('bab',t))+'</div></section></div>';
}
function cultureRows(){
  const rows=daerahIndonesia[regionIndex].works.filter(w=>(w[0]+' '+w[1]).toLocaleLowerCase('id').includes(cultureTerm.trim().toLocaleLowerCase('id')));
  return '<p class="meta found-count">'+rows.length+' karya tercatat</p><div class="book-list">'+rows.slice(0,showWorks).map(w=>
    '<a class="book-row" target="_blank" rel="noopener" href="https://dapobud.kemenbud.go.id/wbtb/'+esc(w[3])+'"><span><b>'+esc(w[0])+'</b><small>'+esc(w[1])+' · '+esc(w[2])+'</small></span></a>').join('')+'</div>'+(rows.length>showWorks?'<button class="textbtn" type="button" data-more-works>Tampilkan lebih banyak</button>':'');
}
document.addEventListener('change',e=>{
  if(e.target.id==='province'){
    const idx=Number(e.target.value);if(!daerahIndonesia[idx])return;
    regionIndex=idx;districtIndex=-1;cultureTerm='';showWorks=8;localWrite('pulau-region',idx);regionPage();
    document.querySelector('#province').focus({preventScroll:true});
  } else if(e.target.id==='district'){districtIndex=Number(e.target.value);regionPage();document.querySelector('#district').focus({preventScroll:true});}
});
document.addEventListener('input',e=>{if(e.target.id==='culture-query'){cultureTerm=e.target.value;showWorks=8;document.querySelector('#culture-rows').innerHTML=cultureRows();}});
document.addEventListener('click',e=>{if(e.target.closest('[data-more-works]')){showWorks+=12;document.querySelector('#culture-rows').innerHTML=cultureRows();}});

function regionTopic(g,s,ch){
  if(ch>=100)return districtTopic(g,s,ch);
  const region=daerahIndonesia[ch-1];if(!region||![1,2].includes(s)||g<1||g>12)return null;
  const others=daerahIndonesia.filter(p=>p!==region);
  const ds=region.districts, first=ds[(g+s-2)%ds.length][0], second=ds[(g+s-1)%ds.length][0];
  const outside=others[(g+ch)%others.length], otherDistrict=outside.districts.find(([name])=>!ds.some(([n])=>n===name))[0];
  const pos=(g*2+s-3)%region.works.length, work=region.works[pos];
  let alt=region.works[(pos+1)%region.works.length];
  if(alt[0]===work[0])alt=region.works.find(w=>w[0]!==work[0]);
  const single=(level,skill,prompt,options,why)=>({level,type:'single',skill,prompt,options,answer:[0],why});
  const multi=(level,skill,prompt,options,why)=>({level,type:'multi',skill,prompt,options,answer:[0,1],why});
  const skills=['Mengenal wilayah','Membaca catatan budaya','Menghargai penutur dan sumber'];
  const questions=[
    single(1,skills[0],'Di provinsi mana '+first+' berada?',[region.name,outside.name,others[(g+ch+1)%others.length].name],first+' tercantum dalam daftar kabupaten/kota '+region.name+'.'),
    single(1,skills[1],'Kartu budaya mencatat “'+work[0]+' — '+work[2]+'”. Angka itu menunjukkan apa?',['Tahun penetapan karya','Jumlah orang yang berlatih','Usia semua pelaku budaya'],'Data Pokok Kebudayaan mencatat tahun penetapan. Tradisinya bisa sudah hidup jauh lebih lama.'),
    single(1,skills[2],'Kamu ingin belajar satu sapaan dalam bahasa daerah. Kepada siapa kamu dapat menanyakan cara mengucapkannya?',['Penutur yang bersedia menjelaskan','Orang yang hanya menebak bunyinya','Orang yang belum pernah mendengarnya'],'Penutur dapat memberi contoh ucapan dan menjelaskan kapan sapaan dipakai.'),
    multi(2,skills[0],'Pilih dua wilayah yang tercatat di '+region.name+'.',[first,second,otherDistrict,outside.name],first+' dan '+second+' tercantum dalam data provinsi '+region.name+'.'),
    single(2,skills[1],'Kelas membuat label untuk “'+work[0]+'”. Informasi mana yang persis sesuai dengan catatan resmi?',[work[1]+' · penetapan '+work[2],work[1]+' · penetapan '+(Number(work[2])+1),'Semua warga menciptakannya pada '+work[2]],'Catatan Dapobud memberi kategori '+work[1]+' dan tahun penetapan '+work[2]+'.'),
    {level:2,type:'order',skill:skills[2],prompt:'Susun langkah wawancara dari sebelum percakapan sampai sesudahnya.',options:['Meminta izin sebelum mulai','Mendengarkan dan mencatat keterangan','Membaca catatan kembali bersama narasumber'],answer:[0,1,2],why:'Izin mendahului wawancara. Catatan dapat diperiksa setelah keterangan diberikan.'},
    single(3,skills[1],'Catatan '+work[0]+' memuat tahun '+work[2]+'. Seorang teman mengatakan itulah tahun pertama tradisi dilakukan. Tanggapan mana paling tepat?',['Tahun penetapan berbeda dari waktu asal-usul. Cari riwayatnya bersama pelaku tradisi.','Tahun dalam daftar selalu sama dengan awal tradisi.','Semua karya satu provinsi berasal dari tahun yang sama.'],'Penetapan adalah peristiwa pencatatan resmi. Menentukan asal-usul memerlukan bukti lain.'),
    multi(3,skills[2],'Pilih dua cara membuat cerita budaya daerah yang dapat diperiksa pembaca.',['Cantumkan sumber, tempat, dan waktu pengamatan.','Bedakan ucapan narasumber dari pendapat penulis.','Anggap satu penutur mewakili semua keluarga.','Buang keterangan yang belum sesuai dengan dugaan awal.'],'Pembaca dapat menelusuri sumber dan membedakan pengamatan dari tafsir.'),
    single(3,skills[0],'Kelompok hanya berkunjung ke '+second+'. Kesimpulan mana didukung oleh satu kunjungan?',['Kami menemukan contoh di lokasi yang dikunjungi.','Semua tempat di '+region.name+' pasti sama.','Wilayah lain tidak memiliki tradisi yang sejenis.'],'Satu kunjungan memberi contoh setempat. Kesimpulan tentang semua wilayah memerlukan bukti yang lebih luas.')
  ];
  if(g>=7){
    questions[0]=single(1,skills[1],'Basis data menempatkan “'+work[0]+'” dalam ranah apa?',[work[1],'Tata batas administrasi','Perubahan jumlah penduduk'],'Kementerian Kebudayaan mengelompokkannya sebagai '+work[1]+'.');
    questions[5]=single(2,skills[1],'Dua sumber menulis ejaan berbeda untuk tradisi yang disebut warga. Langkah penyuntingan mana paling tepat?',['Catat kedua bentuk dan tanyakan konteks penggunaannya.','Pilih yang lebih pendek dan hapus ejaan lain.','Anggap salah satunya nama provinsi.'],'Variasi ejaan dapat memiliki konteks bahasa, tempat, atau waktu yang perlu ditelusuri.');
  }
  if(g>=10)questions[8]=single(3,skills[0],'Tim ingin membandingkan praktik di '+first+' dan '+second+'. Rancangan mana paling mendukung perbandingan?',['Gunakan pertanyaan inti yang sama, catat konteks, dan dengarkan lebih dari satu narasumber di tiap lokasi.','Gunakan pertanyaan berbeda seluruhnya dan bandingkan jumlah kata jawaban.','Pilih hanya jawaban yang membenarkan dugaan awal.'],'Pertanyaan sebanding dan ragam narasumber membantu peneliti menilai persamaan serta perbedaan dengan adil.');
  questions.push(...latihanProvinsi(g,s,region,work,alt,first,second),...misiDaerah(g,s,region.name));
  return {grade:g,semester:s,subject:regionSubject,chapter:ch,title:'Mengenal '+region.name,regional:true,provinceNumber:ch,skills,questions,
    summary:first+' dan '+second+' termasuk wilayah '+region.name+'. Kementerian Kebudayaan mencatat '+work[0]+' sebagai '+work[1]+' pada '+work[2]+'.'+(alt[3]!==work[3]?' Contoh karya lain dalam daftar provinsi ini adalah '+alt[0]+'.':''),
    sourceTitle:'Dapobud · '+work[0],sourceUrl:'https://dapobud.kemenbud.go.id/wbtb/'+work[3]};
}
