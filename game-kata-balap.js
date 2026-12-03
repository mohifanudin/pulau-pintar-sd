'use strict';
const wordCards=[
[
['bayangan','Aku bisa memanjang saat kamu diam.','Aku mengikutimu saat ada cahaya.','Di lantai, bentukku menyerupai tubuhmu.'],
['kompas','Aku berguna saat orang kehilangan arah.','Salah satu ujung jarumku menunjuk utara magnetis.','Aku bukan peta.'],
['embun','Aku sering tampak sebelum matahari tinggi.','Aku datang ketika uap air mengenai permukaan dingin.','Aku seperti titik air di atas daun.'],
['gema','Aku terdengar sesudah sumberku berhenti.','Aku sering muncul di tebing.','Aku adalah pantulan bunyi.'],
['magnet','Aku bisa menarik benda tanpa menyentuhnya.','Aku punya dua kutub.','Paku besi dapat menempel padaku.'],
['jangkar','Aku bergerak turun agar benda lain tidak hanyut.','Aku bekerja di dasar air.','Aku diturunkan dari kapal.'],
['pelangi','Aku terlihat jika arah cahaya dan tetes air cocok.','Aku memiliki banyak warna.','Bentukku tampak seperti busur di langit.'],
['saringan','Aku membantu memisahkan dua ukuran benda.','Bagianku yang berlubang meloloskan yang kecil.','Di dapur aku bisa menahan ampas.'],
['jembatan','Kedua ujungku membantu orang bertemu.','Di bawahku bisa mengalir sungai.','Orang menyeberang di atasku.'],
['sumbu','Aku menghantarkan bahan bakar menuju api kecil.','Aku berada di tengah lilin.','Bagian atas diriku terbakar.'],
['jejak','Aku tertinggal ketika pemilikku sudah pergi.','Di pasir bentukku mudah terlihat.','Dari bentukku orang bisa menebak arah langkah.'],
['jarum','Aku kecil dan biasanya memiliki sebuah mata.','Mataku dapat dimasuki benang.','Aku membantu menjahit kain.']
],[
['orbit','Aku dapat digambar walau tidak ada garis di langit.','Gravitasi berperan pada bentukku.','Aku lintasan planet atau satelit.'],
['muara','Aku letak pertemuan, tetapi bukan persimpangan jalan.','Air sungai melewatiku di ujung alirannya.','Di dekat pantai, air tawar dan asin dapat bercampur.'],
['resapan','Aku mengurangi air yang mengalir di atas tanah.','Permukaan berpori membantuku.','Sumur jenis ini menyalurkan air masuk ke tanah.'],
['interval','Aku menyatakan jarak di antara dua hal.','Dalam musik aku membandingkan tinggi nada.','Dari do ke sol ada suatu jarak nada.'],
['legenda','Aku dapat membantumu membaca peta.','Bentuk kotak dan garis perlu keteranganku.','Di sini artiku daftar penjelas simbol.'],
['gesekan','Aku dapat memperlambat benda yang bergerak.','Ketika dua permukaan bersentuhan, aku bisa muncul.','Ban memerlukanku agar tidak mudah tergelincir.'],
['poros','Aku memungkinkan bagian lain berputar mengelilingiku.','Letakku dapat menembus pusat roda.','Aku disebut juga sumbu putar.'],
['irigasi','Aku menghubungkan sumber air dengan tanaman.','Saluran dan pintu air mengatur aliranku.','Petani menggunakanku untuk mengairi sawah.'],
['irama','Aku bisa kamu kenali bahkan tanpa melodi.','Ketukan panjang dan pendek menyusunku.','Kamu dapat menepukkanku mengikuti lagu.'],
['habitat','Jika aku rusak, makhluk hidup bisa sulit mencari makan.','Aku menyediakan kondisi yang diperlukan suatu jenis.','Aku tempat hidup alaminya.'],
['kompos','Aku berasal dari sisa yang diuraikan.','Aku membantu memperbaiki tanah.','Daun dan sisa sayur dapat menjadi bahan pembuatku.'],
['erosi','Aku memindahkan bagian permukaan dari satu tempat.','Air dan angin dapat menyebabkanku.','Akar tanaman membantu mengurangi pengikisan ini.']
],[
['inferensi','Aku bisa keliru meskipun petunjuk awal benar.','Aku menghubungkan bukti dengan sesuatu yang tidak disebut langsung.','Aku adalah kesimpulan yang ditarik dari penalaran.'],
['simetri','Lipat atau putar suatu bentuk, lalu amati apa yang tetap.','Aku berkaitan dengan kecocokan bentuk.','Pada kupu-kupu aku sering dikaitkan dengan sumbu.'],
['gradien','Aku bisa berubah meskipun dua garis melewati titik yang sama.','Aku membandingkan perubahan vertikal dan horizontal.','Aku menyatakan kemiringan garis.'],
['resonansi','Dorongan kecil yang waktunya tepat dapat memperkuatku.','Aku melibatkan getaran dan frekuensi alami.','Ayunan dapat makin tinggi bila dorongannya selaras.'],
['bias','Jumlah data besar belum tentu menghilangkanku.','Aku dapat muncul bila hanya satu kelompok yang terwakili.','Aku membuat hasil pengamatan cenderung menyimpang ke arah tertentu.'],
['analogi','Aku menjelaskan yang baru lewat sesuatu yang dikenal.','Aku membandingkan kesamaan hubungan.','Jantung sebagai pompa adalah salah satu contohnya.'],
['anomali','Aku menonjol saat banyak data mengikuti satu pola.','Aku mengundang pemeriksaan, tetapi belum pasti kesalahan.','Aku adalah penyimpangan dari yang lazim.'],
['hipotesis','Aku sebaiknya memberi kesempatan untuk dibantah.','Aku diajukan sebelum hasil percobaan diketahui.','Aku adalah dugaan sementara yang dapat diuji.'],
['osmosis','Peristiwa ini memerlukan membran dengan sifat tertentu.','Yang berpindah adalah molekul pelarut.','Air bergerak melewati membran semipermeabel.'],
['paradoks','Aku tampak bertentangan dengan penalaran biasa.','Pernyataanku mendorong pemeriksaan asumsi tersembunyi.','Aku bisa mengandung kebenaran meski sepintas bertentangan.'],
['variabel','Jika semuanya dibuat tetap, aku mungkin tidak membantu menjelaskan perbedaan.','Nilai atau keadaanku bisa berubah.','Peneliti membedakanku menjadi bebas, terikat, dan kontrol.'],
['abstraksi','Aku membantu model tetap berguna meski detail asli sangat banyak.','Aku memilih hal penting untuk tujuan tertentu.','Peta jalur kereta adalah contoh penyederhanaan ini.']
]];
const wordGame={
  start(l,stage=1){
    const t=gameRule('kata',l);t.length+=stage-1;
    const ids=wordCards[t.bank].map((_,i)=>i);
    const grade=typeof kelasAktif==='function'?kelasAktif():null;
    const cards=typeof kataRondeKelas==='function'?kataRondeKelas(grade,t):null;
    const deck=cards?cards.map((_,i)=>i):typeof ambilMisi==='function'?ambilMisi('kata-bank-'+t.bank,ids,t.length):shuffle(ids).slice(0,t.length);
    return {level:l,bank:t.bank,grade,cards,deck,round:0,hints:t.hints,initialHints:t.hints,limit:t.lives,mistakes:0,spent:0,tries:[],over:false};
  },
  act(s,a){
    if(s.over||s.round>=s.deck.length)return;
    if(a==='clue'&&s.hints<3){s.hints++;s.spent++;return;}
    if(!a.startsWith('word:'))return;
    const word=a.slice(5).normalize('NFC').toLocaleLowerCase('id').trim(),answer=(s.cards||wordCards[s.bank??(s.level-1)])[s.deck[s.round]][0];
    if(!word||word.length>40||s.tries.includes(word))return {message:'Masukkan tebakan yang berbeda.'};
    if(word===answer){s.round++;s.hints=s.initialHints||1;s.mistakes=0;s.tries=[];return {message:s.round===s.deck.length?'Semua kata terpecahkan!':'Tepat! Sekarang pecahkan kata berikutnya.'};}
    s.tries.push(word);s.mistakes++;s.spent+=2;if(s.mistakes>=(s.limit||4))s.over=true;
    return {message:'Kata itu belum cocok. Baca kembali petunjuk atau buka petunjuk lain.'};
  },
  won:s=>s.round===s.deck.length,lost:s=>s.over,score:s=>Math.max(15,100-2*s.spent),
  view(s){
    const row=(s.cards||wordCards[s.bank??(s.level-1)])[s.deck[s.round]],hints=row.slice(1,s.hints+1);
    return '<p class="game-rule">Temukan '+s.deck.length+' kata. Setiap kata memberi '+(s.limit||4)+' kesempatan. Membuka petunjuk tambahan mengurangi skor akhir.</p><div class="game-status"><b>Kata '+(s.round+1)+' dari '+s.deck.length+'</b><b>'+ ((s.limit||4)-s.mistakes)+' kesempatan</b></div><div class="word-clues"><ol>'+hints.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ol><b>'+row[0].replace(/[^a-z]/g,'').length+' huruf</b></div><form class="word-form" data-word-form><label for="tebakan">Tebakanmu</label><div><input id="tebakan" name="tebakan" maxlength="40" autocomplete="off" required><button type="submit" class="bigbtn">Tebak</button></div></form><button class="small-action" data-board-act="clue" '+(s.hints===3?'disabled':'')+'>Buka petunjuk tambahan</button>'+(s.tries.length?'<p>Sudah dicoba: '+s.tries.map(esc).join(', ')+'</p>':'');
  }
};
document.addEventListener('submit',e=>{if(!e.target.matches('[data-word-form]'))return;e.preventDefault();gameAction('word:'+e.target.elements.tebakan.value);main.querySelector('#tebakan')?.focus();});
function raceTrack(l,len){
  const rows=[];let safe=1;
  for(let i=0;i<len;i++){
    const next=[0,1,2].filter(n=>Math.abs(n-safe)<=1);safe=next[randInt(next.length)];
    const others=[0,1,2].filter(n=>n!==safe);
    const blocking=i<3?[]:l===3||i%4===0?others:[others[randInt(2)]];
    rows.push({blocking,coin:safe});
  }
  return rows;
}
const raceGame={
  start(l,stage=1){
    const rule=gameRule('balap',l),len=rule.length+(l-1)*10+stage-1,delay=rule.delay-4*(stage-1);
    const track=typeof jenisLintasan==='function'?jenisLintasan(l,len+5):null;
    return {len,delay,level:l,kind:track?.jenis,road:track?.rows||raceTrack(l,len+5),lane:1,distance:0,coins:0,running:false,crash:false,manual:false};
  },
  act(s,a){
    if(a==='pace'&&!s.running){s.manual=!s.manual;return;}
    if(a==='advance'&&s.running&&s.manual)a='tick';
    if(a==='drive'){s.running=!s.running;s.tickAt=Date.now()+(s.delay??[1150,850,640][s.level-1]);return;}
    if(!s.running)return;
    if(a==='left'||a==='right'){s.lane=Math.max(0,Math.min(2,s.lane+(a==='left'?-1:1)));return;}
    if(a!=='tick')return;
    s.tickAt=Date.now()+(s.delay??[1150,850,640][s.level-1]);
    const row=s.road[s.distance];
    if(row.blocking.includes(s.lane)){s.crash=true;s.running=false;return {message:'Mobil menyentuh pembatas.'};}
    if(row.coin===s.lane)s.coins++;
    s.distance++;if(s.distance===s.len)s.running=false;
  },
  won:s=>s.distance===s.len,lost:s=>s.crash,score:s=>Math.round(50+50*s.coins/s.len),
  view(s){
    const rows=Array.from({length:5},(_,idx)=>s.road[s.distance+4-idx]);
    return '<p class="game-rule">Capai garis akhir. Baris terbawah akan kamu lewati berikutnya. Arahkan mobil ke bintang dan hindari kerucut. Gunakan tombol kiri/kanan atau panah papan ketik.'+(s.kind?' Jenis lintasan: '+s.kind+'.':'')+'</p><div class="game-status"><b>'+s.distance+' / '+s.len+' ruas</b><b>★ '+s.coins+'</b></div><div class="race-track" aria-label="Lintasan tiga lajur">'+rows.map(row=>'<div class="race-row">'+[0,1,2].map(n=>'<span>'+(row.blocking.includes(n)?'🚧':row.coin===n?'⭐':'')+'</span>').join('')+'</div>').join('')+'<div class="race-garage">'+[0,1,2].map(n=>'<span>'+(n===s.lane?'<i class="board-token" data-piece="mobil">'+clay('balap')+'</i>':'')+'</span>').join('')+'</div></div><p class="maze-reader">Lajur mobil '+(s.lane+1)+'. Lajur aman berikutnya '+[0,1,2].filter(n=>!s.road[s.distance].blocking.includes(n)).map(n=>n+1).join(', ')+'.</p><div class="race-controls"><button aria-label="Pindah ke kiri" data-board-act="left" '+(!s.running?'disabled':'')+'>←</button><button class="bigbtn" data-board-act="drive">'+(s.running?'Jeda':s.distance?'Lanjut balap':'Mulai balap')+'</button><button aria-label="Pindah ke kanan" data-board-act="right" '+(!s.running?'disabled':'')+'>→</button></div><div class="actions">'+(!s.running?'<button class="small-action" data-board-act="pace" aria-pressed="'+!!s.manual+'">Tempo: '+(s.manual?'per langkah':'otomatis')+'</button>':'')+(s.running&&s.manual?'<button class="bigbtn light" data-board-act="advance">Maju satu ruas</button>':'')+'</div>';
  }
};
