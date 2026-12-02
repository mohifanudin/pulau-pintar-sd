'use strict';

// Remember recent draws for this player's grade, even after a page reload.
const memoMisiBaru=new Map();
function ambilMisi(kunci,pilihan,jumlah=1){
  const pemain=typeof player==='undefined'?'tamu':player?.key||'tamu';
  const kelas=typeof kelasAktif==='function'?kelasAktif()||0:0;
  const key='pulau-misi-v2-'+pemain+'-'+kelas+'-'+kunci;
  let lalu=memoMisiBaru.get(key);
  if(!lalu)try{lalu=JSON.parse(sessionStorage.getItem(key));}catch{}
  if(!Array.isArray(lalu))lalu=[];
  const tersedia=pilihan.filter(x=>!lalu.includes(x));
  const ambil=shuffle(tersedia).concat(lalu.filter(x=>pilihan.includes(x))).slice(0,jumlah);
  const berikut=lalu.filter(x=>!ambil.includes(x)).concat(ambil).slice(-Math.max(jumlah,Math.floor(pilihan.length/2)));
  memoMisiBaru.set(key,berikut);
  try{sessionStorage.setItem(key,JSON.stringify(berikut));}catch{}
  return ambil;
}
function papanTanggaBaru(level){
  const {n,up:ladders,down:snakes}=gameRule('tangga',level),end=n*n,wanted=ladders+snakes;
  // No square can be both an endpoint and a starting point. Reject boards
  // with unreachable finishes, including positions after a bad die roll.
  for(let attempt=0;attempt<40;attempt++){
    const used=new Set(),jumps=[];
    for(let i=0;i<wanted;i++){
      const up=i<ladders,pairs=[];
      for(let a=2;a<end;a++)if(!used.has(a)){
        for(let gap=n;gap<=2*n+level;gap++){
          const b=a+(up?gap:-gap);
          if(b>1&&b<end&&!used.has(b))pairs.push([a,b]);
        }
      }
      if(!pairs.length)break;
      const pair=pairs[randInt(pairs.length)];jumps.push(pair);pair.forEach(v=>used.add(v));
    }
    if(jumps.length!==wanted)continue;
    const backwards=Array.from({length:end+1},()=>[]),state={n,jumps};
    for(let p=1;p<end;p++)for(let die=1;die<=6;die++)backwards[snakeFall(state,p,die)].push(p);
    const queue=[end],seen=new Set(queue);
    for(let i=0;i<queue.length;i++)for(const q of backwards[queue[i]])if(!seen.has(q)){seen.add(q);queue.push(q);}
    if(seen.size===end)return jumps;
  }
  return defaultJumps(level);
}
function tujuanLabirin(s,level){
  const jarak=Array(s.cells.length).fill(-1),q=[0];jarak[0]=0;
  for(let i=0;i<q.length;i++)for(const [,v] of mazeWays(s,q[i]))if(jarak[v]<0){jarak[v]=jarak[q[i]]+1;q.push(v);}
  const ujung=q.filter(v=>v&&mazeWays(s,v).length===1).sort((a,b)=>jarak[b]-jarak[a]);
  const finish=ujung.slice(0,Math.max(1,Math.ceil(ujung.length/3)));
  s.exit=finish[randInt(finish.length)];
  const pilihan=shuffle(ujung.filter(v=>v!==s.exit));
  const cadangan=shuffle(q.filter(v=>v!==0&&v!==s.exit&&!pilihan.includes(v)));
  s.keys=pilihan.concat(cadangan).slice(0,gameRule('labirin',level).keys);
  s.optimum=mazeDistance(s,0);
}
function hurufAwalSos(s){
  const {opening}=gameRule('sos',s.level);if(!opening)return;
  const cells=shuffle(s.board.map((_,i)=>i));
  for(const i of cells){
    const letter=Math.random()<0.5?'S':'O';s.board[i]=letter;
    let freePoint=false;
    for(let j=0;j<s.board.length&&!freePoint;j++)if(!s.board[j]){
      for(const c of ['S','O']){s.board[j]=c;if(sosLines(s.board,s.n,j).length){freePoint=true;break;}}
      s.board[j]='';
    }
    if(freePoint)s.board[i]='';
    if(s.board.filter(Boolean).length>=opening)break;
  }
  s.preplaced=s.board.filter(Boolean).length;
}
function jenisLintasan(level,len){
  const jenis=ambilMisi('lintasan-'+level,['slalom','terowongan','tikungan'])[0];
  const rows=[];let safe=1,delta=Math.random()<.5?-1:1;
  for(let i=0;i<len;i++){
    const bebas=[0,1,2].filter(v=>Math.abs(safe-v)<=1);
    if(i>=3){
      if(jenis==='slalom'&&(i%4===1||i%4===2)){
        if(safe+delta<0||safe+delta>2)delta*=-1;
        safe+=delta;
      }else if(jenis!=='terowongan'||i%3!==1)safe=bebas[randInt(bebas.length)];
    }
    const others=[0,1,2].filter(v=>v!==safe);
    const rank=.12+.068*(level-1),two=Math.random()<rank+(jenis==='terowongan'&&i%5<3?.22:0);
    const blocking=i<2?[]:two?others:[others[randInt(2)]];
    rows.push({blocking,coin:safe,route:safe});
  }
  // A tempting detour can hold a star, provided the driver can reach the
  // previous and next stars with just one lane change each.
  for(let i=3;i<rows.length-1;i++){
    const row=rows[i];
    if(Math.random()>=.32)continue;
    const chance=[0,1,2].filter(v=>!row.blocking.includes(v)&&Math.abs(v-rows[i-1].coin)<=1&&Math.abs(v-rows[i+1].coin)<=1);
    if(chance.length)row.coin=chance[randInt(chance.length)];
  }
  return {jenis,rows};
}
const kataTambahan=[
[
['siluet','Aku menunjukkan garis luar suatu bentuk.','Detail wajah sering hilang pada gambarku.','Aku tampak gelap saat cahaya datang dari belakang.'],
['kepompong','Dari luar aku terlihat diam.','Di dalamku tubuh seekor hewan berubah.','Aku tahap di antara ulat dan kupu-kupu.'],
['layang-layang','Aku bisa terbang meski tidak punya sayap burung.','Benang menghubungkanku dengan tanganmu.','Angin menahanku di langit.'],
['teropong','Aku membuat benda jauh terlihat lebih dekat.','Kamu dapat membawaku untuk mengamati burung.','Lensa membantumu melihat melaluiku.'],
['gelembung','Aku mudah pecah saat disentuh.','Selaput tipis mengurung udara di dalamku.','Air sabun dapat menghasilkan banyak teman bulatku.'],
['rintik','Aku terdengar pelan di atas atap.','Aku datang sebagai butiran kecil dari langit.','Aku sebutan untuk titik-titik hujan yang halus.'],
['kelopak','Aku sudah melindungi bunga saat masih kuncup.','Pada banyak bunga warnaku hijau.','Aku terletak di bawah mahkota bunga.'],
['senja','Aku hadir sebentar sebelum malam.','Langit kadang tampak jingga saat aku tiba.','Waktuku dekat dengan terbenamnya matahari.']
],[
['delta','Bentukku dapat bercabang di ujung sungai.','Butiran yang dibawa air menumpuk membentukku.','Aku daratan endapan di dekat muara.'],
['pori','Aku kecil, dan sering berkumpul sangat banyak.','Air atau udara bisa melewatiku bergantung bahannya.','Aku adalah lubang kecil pada permukaan.'],
['satelit','Aku bergerak bersama benda yang lebih besar.','Aku bisa alami atau buatan.','Bulan adalah contohnya bagi Bumi.'],
['piktogram','Aku menyampaikan informasi dengan gambar ringkas.','Pada diagram, satu gambarku dapat mewakili lima benda.','Keterangan gambar memberi tahu nilainya.'],
['refleks','Aku muncul sebelum kamu sempat berpikir panjang.','Tubuh merespons rangsangan dengan cepat.','Menarik tangan dari permukaan panas adalah contohnya.'],
['intonasi','Kalimat yang sama dapat terdengar berbeda karenaku.','Aku terdengar saat suara seseorang naik dan turun.','Aku membantu pendengar mengenali pengucapan pertanyaan.'],
['fraksi','Aku menyatakan sebagian dari satu keseluruhan.','Untuk menyatakanku kamu dapat memakai pembilang dan penyebut.','Aku istilah lain untuk pecahan.'],
['presipitasi','Aku bagian dari siklus air.','Aku dapat turun dalam bentuk padat maupun cair.','Hujan, salju, dan hujan es adalah contohnya.']
],[
['interpolasi','Aku menaksir nilai yang belum tercatat.','Nilai yang kutaksir berada di antara dua data yang diketahui.','Menaksir suhu pukul dua dari data pukul satu dan tiga adalah contohnya.'],
['ambigu','Satu petunjuk bisa mengarah ke beberapa tafsir.','Kata ini dapat digunakan untuk menggambarkan kalimat bermakna ganda.','Aku terdiri dari enam huruf dan diawali huruf a.'],
['redundansi','Aku dapat membuat tulisan boros, namun membantu sistem bertahan.','Dalam data, pengulangan dapat berguna untuk pemeriksaan.','Aku merujuk pada kelebihan atau pengulangan unsur.'],
['momentum','Pada kecepatan sama aku lebih besar untuk benda yang lebih berat.','Aku memiliki besar sekaligus arah.','Nilai besarku adalah massa kali kelajuan.'],
['median','Aku tahan terhadap satu nilai yang sangat besar.','Urutkan datanya untuk menemukanku.','Aku nilai tengah atau rata-rata dua nilai tengah.'],
['isoterm','Titik yang kulalui mempunyai satu kesamaan.','Aku sering muncul pada peta cuaca.','Aku garis penghubung tempat dengan suhu yang sama.'],
['korelasi','Dua besaran naik bersama dapat menunjukkan kehadiranku.','Keberadaanku belum membuktikan sebab akibat.','Aku ukuran hubungan antara dua variabel.'],
['kontras','Aku dapat mengarahkan mata ke bagian penting sebuah desain.','Terang dan gelap dapat membuatku kuat.','Aku merujuk pada perbedaan yang mencolok.']
]];
kataTambahan.forEach((rows,i)=>wordCards[i].push(...rows));
