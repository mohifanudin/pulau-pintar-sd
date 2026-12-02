'use strict';

function lengkapiBabSMK(t){
  const [artifact,rule,found,action,sign,steps,model,measure]=kasusKejuruan[t.title];
  const additions=[], skill=t.title;
  const card=(caption,headers,rows)=>({caption,headers,rows});
  const doc=card(artifact+' · dokumen latihan',['Kolom','Isi'],[['Syarat',rule],['Temuan awal',found]]);
  const flow=card('Alur latihan · '+artifact,['Tahap','Kegiatan'],steps.map((s,i)=>[String(i+1),s]));
  function record(level,type,prompt,options,answer,why,diagram){
    additions.push({level,type,skill,prompt:artifact+' — '+prompt,options,answer,why,diagram});
  }
  const one=(lv,prompt,correct,b,c,why,diagram)=>record(lv,'single',prompt,[correct,b,c],[0],why,diagram);
  const two=(lv,prompt,correctA,correctB,b,c,why,diagram)=>record(lv,'multi',prompt,[correctA,correctB,b,c],[0,1],why,diagram);
  const order=(lv,prompt,steps,why,diagram)=>record(lv,'order',prompt,steps,steps.map((_,i)=>i),why,diagram);
  const quote=s=>'“'+s+'”';
  one(1,'Pernyataan mana yang merupakan temuan awal pada dokumen?',found,rule,sign,'Kolom temuan awal melaporkan keadaan yang diperiksa. Persyaratannya adalah '+rule.toLowerCase()+'.',doc);
  one(1,'Apa yang hendak dipastikan oleh pemeriksa?',rule,found,'Semua bagian langsung diterima saat dicatat.','Kriteria ditentukan sebelum menilai hasil. Dalam kasus ini: '+rule+'.',doc);
  one(2,'Kamu menerima catatan ini untuk ditindaklanjuti. Langkah mana yang menyasar selisihnya?',action,'Tutup temuan karena syaratnya sudah ditulis.','Ganti isi kolom syarat dengan temuan awal.',action+'. Sesudahnya periksa apakah bukti berikut sudah ada: '+sign.toLowerCase()+'.',doc);
  two(2,'Pilih satu tindakan dan satu bukti yang cocok untuk menyelesaikan kasus.',action,sign,'Mengganti nomor dokumen tanpa memeriksa isi.','Status tertulis “diterima” sebelum verifikasi.','Tindakan mengatasi temuan. Bukti menunjukkan terpenuhinya syarat: '+sign+'.',doc);
  one(2,'Dalam berita acara tertulis '+quote(sign)+'. Di bagian mana kalimat itu paling tepat setelah benar-benar diperiksa?','Hasil verifikasi sesudah tindak lanjut','Persyaratan awal sebelum ada pemeriksaan','Daftar hal yang belum pernah diperiksa','Kalimat itu menggambarkan hasil yang harus dapat diperiksa setelah perbaikan.',doc);
  one(3,'Seorang rekan mengganti status menjadi selesai segera setelah usul perbaikan dikirim. Apa penilaianmu?','Tahan penutupan sampai ada bukti: '+sign.toLowerCase()+'.','Tutup karena usul perbaikan dan hasil pemeriksaan bernilai sama.','Hapus temuan supaya hanya keputusan terbaru yang tersisa.','Mengirim usul '+quote(action.toLowerCase())+' dan memverifikasi hasilnya adalah dua peristiwa berbeda.',doc);
  two(3,'Dalam serah terima, tanda tangan sudah ada tetapi bukti hasil belum dilampirkan. Dua catatan apa yang paling berguna untuk pemeriksa berikutnya?','Masalah terbuka: '+found.toLowerCase()+'.','Bukti yang masih dicari: '+sign.toLowerCase()+'.','Masalah pasti sudah hilang karena formulir ditandatangani.','Persyaratan sebelumnya boleh diganti tanpa persetujuan.','Pemeriksa perlu mengetahui kondisi awal dan bukti yang dapat menutup temuan.',doc);
  one(1,'Pada alur kerja ini, kegiatan apa yang mendahului '+quote(steps[1])+'?',steps[0],steps[2],steps[1],'Tahap pertama ialah '+steps[0]+'.',flow);
  one(1,'Apa kegiatan terakhir sebelum pekerjaan pada alur latihan dapat diserahterimakan?',steps[2],steps[0],steps[1],'Tahap penutup di lembar alur adalah '+steps[2]+'.',flow);
  order(2,'Susun kegiatan kelompok agar setiap tahap memiliki masukan yang diperlukan.',steps,'Alur yang disepakati: '+steps.join(' → ')+'.');
  one(3,'Kelompok sudah sampai pada tahap '+quote(steps[2])+', lalu hasil '+quote(steps[0])+' berubah. Apa yang perlu diperiksa ulang?','Pengaruh perubahan pada '+steps[1]+' dan hasil tahap akhir.','Hanya ejaan judul lembar yang terakhir disimpan.','Semua hasil tetap berlaku hanya karena dikerjakan lebih dahulu.','Dalam alur ini tahap kedua memakai hasil tahap pertama. Perubahan dapat memengaruhi hasil berikutnya.',flow);
  one(3,'Satu anggota berkata '+quote(steps[1])+' sudah dilakukan. Hasilnya belum bisa ditunjukkan. Sebelum '+quote(steps[2])+', keputusan mana paling tepat?','Periksa keluaran tahap kedua, lalu lanjutkan bila syaratnya terpenuhi.','Hitung pernyataan lisan sebagai seluruh bukti hasil akhir.','Ulangi seluruh pekerjaan dari awal tanpa mengecek bukti yang ada.','Verifikasi di titik yang belum jelas mencegah meneruskan kekeliruan dan mengulangi pekerjaan yang sudah terbukti.',flow);
  const seed=[...artifact].reduce((n,c)=>n+c.codePointAt(0),0);
  const k=3+seed%7, fmt=n=>Number(n).toLocaleString('id-ID',{maximumFractionDigits:2});
  function num(level,prompt,n,unit,delta,why,diagram){
    const show=v=>fmt(v)+(unit?' '+unit:'');
    one(level,prompt,show(n),show(n+delta),show(n-delta),why,diagram);
  }
  if(model==='rasio'){
    const nA=4*k,nB=5*k,okA=3*k,okB=4*k;
    const tbl=card('Sampel rekaan · '+measure,['Kelompok','Diperiksa','Memenuhi kriteria'],[['Pagi',nA,okA],['Sore',nB,okB]]);
    num(1,'Berapa banyak anggota sampel pagi yang diperiksa?',nA,'',1,'Penyebut pada kelompok pagi adalah '+nA+'.',tbl);
    num(1,'Berapa sampel sore yang memenuhi kriteria?',okB,'',1,'Kolom hasil melaporkan '+okB+' dari '+nB+' untuk sore.',tbl);
    one(1,'Angka pada kolom “diperiksa” menunjukkan apa?','Semua anggota sampel yang dinilai pada kelompok itu','Hanya catatan yang memenuhi kriteria','Seluruh populasi nasional','Kolom “diperiksa” mencakup yang memenuhi maupun belum memenuhi kriteria.',tbl);
    num(2,'Berapa banyak sampel pagi yang belum memenuhi kriteria?',nA-okA,'',1,nA+' − '+okA+' = '+(nA-okA)+'.',tbl);
    one(2,'Pasangan persentase mana tepat untuk tabel ini?','Pagi 75%, sore 80%','Pagi 80%, sore 75%','Pagi 75%, sore 100%','Hitung hasil dibagi jumlah yang diperiksa pada kelompok yang sama.',tbl);
    num(2,'Jika satu hasil sore yang semula lolos dikoreksi menjadi belum lolos, berapa hasil lolos kedua kelompok?',okA+okB-1,'',1,'Jumlah terkoreksi: '+okA+' + '+okB+' − 1.',tbl);
    one(3,'Bagaimana menghitung tingkat lolos gabungan tanpa menyamakan ukuran dua sampel yang berbeda?',(okA+okB)+' ÷ '+(nA+nB)+' × 100%', '(75% + 80%) ÷ 2 tanpa bobot','80% − 75%','Jumlahkan pembilang dan penyebut masing-masing kelompok lebih dahulu.',tbl);
    one(3,'Tambahkan '+k+' sampel sore yang belum memenuhi kriteria. Kelompok mana sekarang memiliki tingkat lolos lebih tinggi?','Pagi, karena 75% lebih besar dari sekitar 66,7%.','Sore, karena jumlah lolosnya lebih banyak.','Keduanya tetap 80%.','Sore menjadi '+okB+' dari '+(nB+k)+', atau 2/3. Pagi tetap 3/4.',tbl);
    two(3,'Dua hal apa yang perlu diperiksa sebelum hasil sampel dipakai untuk menyimpulkan mutu seluruh pekerjaan?','Cara pemilihan sampel dari tiap kelompok.','Kesamaan definisi memenuhi kriteria.','Kelompok terbesar otomatis mewakili semua kondisi.','Satu persentase cukup walau penyebut tidak diketahui.','Cakupan sampel dan keseragaman kriteria menentukan batas simpulan.',tbl);
  }else if(model==='batas'){
    const [what,unit]=measure.split('/'),m=20+4*k,margin=2+k%3,lo=m-margin,hi=m+margin;
    const tbl=card('Spesifikasi rekaan · '+what+' · rentang inklusif '+lo+'–'+hi+' '+unit,['Contoh','Nilai ('+unit+')'],[['A',lo],['B',hi+1],['C',hi],['D',lo-2]]);
    num(1,'Baca contoh B. Berapa nilainya?',hi+1,unit,1,'Nilai B ada pada baris kedua tabel.',tbl);
    num(1,'Berapa batas bawah yang tertulis pada kartu simulasi?',lo,unit,1,'Rentang tertulis mulai '+lo+' hingga '+hi+' '+unit+'.',tbl);
    one(1,'Apa arti kata “inklusif” pada batas ini?','Nilai tepat pada kedua batas termasuk diterima.','Kedua batas selalu ditolak.','Hanya nilai tengah diterima.','Tanda rentang inklusif mengizinkan nilai yang sama dengan batas bawah atau atas.',tbl);
    two(2,'Pilih dua contoh yang berada dalam rentang.', 'A','C','B','D','A berada di batas bawah dan C di batas atas. Keduanya termasuk.',tbl);
    num(2,'Berapa jarak nilai D dari batas terdekat?',2,unit,1,lo+' − '+(lo-2)+' = 2 '+unit+'.',tbl);
    num(2,'Jika B turun satu satuan pada simulasi, berapa jumlah contoh yang memenuhi batas?',3,'contoh',1,'B masuk di batas atas. A dan C tetap memenuhi.',tbl);
    one(3,'Ada koreksi pencatatan: semua nilai tabel harus ditambah satu. Contoh mana saja kini masuk rentang?','Hanya A','A dan C','B dan D','A menjadi '+(lo+1)+'. B dan C melebihi '+hi+' sedangkan D masih di bawah '+lo+'.',tbl);
    one(3,'Rentang baru diperketat satu satuan dari kedua ujung. Berapa contoh lama yang tetap diterima?','Tidak ada','Dua contoh','Semua empat contoh','A dan C sebelumnya persis pada batas lama, sehingga sekarang juga keluar dari rentang.',tbl);
    one(3,'Hasil bacaan C memiliki ketidakpastian satu satuan ke atas atau ke bawah. Kesimpulan apa yang paling dapat dipertanggungjawabkan?','Nilai terbaca tepat di batas, tetapi kemungkinan nilai sebenarnya melintasi batas.','C pasti melampaui batas karena punya ketidakpastian.','C pasti aman di tengah rentang.','Rentang kemungkinan C mencakup '+(hi+1)+' '+unit+', di atas batas latihan.',tbl);
  }else if(model==='stok'){
    const initial=8*k,received=3*k,sent=4*k,book=initial+received-sent,actual=book-2;
    const tbl=card('Simulasi persediaan · '+measure,['Keterangan','Jumlah'],[['Saldo awal',initial],['Diterima',received],['Diserahkan',sent],['Hitung fisik akhir',actual]]);
    num(1,'Berapa saldo sebelum mutasi?',initial,'',1,'Saldo awal langsung terbaca pada baris pertama.',tbl);
    num(1,'Berapa unit yang benar-benar diserahkan?',sent,'',1,'Baris diserahkan mencatat barang keluar.',tbl);
    one(1,'Apa arti hitung fisik akhir?','Jumlah yang ditemukan saat pemeriksaan langsung.','Jumlah permintaan yang belum disetujui.','Jumlah yang direncanakan untuk diterima.','Hitung fisik merupakan pengamatan pada waktu pemeriksaan.',tbl);
    num(2,'Berapa saldo akhir menurut catatan mutasi?',book,'',2,initial+' + '+received+' − '+sent+' = '+book+'.',tbl);
    num(2,'Berapa selisih antara saldo buku dan hitung fisik?',2,'',1,book+' − '+actual+' = 2.',tbl);
    num(2,'Sebanyak '+k+' unit fisik sudah dipesan dan belum dikirim. Berapa yang belum dialokasikan?',actual-k,'',1,'Gunakan hitung fisik '+actual+' lalu kurangi pesanan '+k+'.',tbl);
    one(3,'Ditemukan bukti dua unit tambahan telah diserahkan sebelum hitung fisik, tetapi belum dibukukan. Apa dampaknya?','Saldo buku terkoreksi sama dengan hitung fisik.','Saldo buku bertambah dua unit.','Selisih menjadi empat walau hitung fisik tetap.','Penyerahan yang belum tercatat mengurangi saldo buku dua unit.',tbl);
    two(3,'Sebelum menyatakan penyebab selisih, dua bukti apa yang perlu diperiksa?','Waktu transaksi dibandingkan dengan jam hitung fisik.','Identitas dan bukti mutasi untuk item yang sama.','Harga tertinggi item sejenis di luar lokasi.','Banyaknya orang yang menduga ada kehilangan.','Selisih dapat berasal dari waktu pencatatan maupun identitas item.',tbl);
    num(3,'Dua unit yang kurang ditemukan di lokasi semestinya. Setelah '+k+' unit pesanan dikirim, berapa saldo fisik baru?',book-k,'',2,actual+' + 2 − '+k+' = '+(book-k)+'.',tbl);
  }else if(model==='biaya'){
    const volume=k*4, a=6000,b=5000,fee=3000*k,money=n=>'Rp'+fmt(n);
    const tbl=card('Dua penawaran rekaan · '+measure+' · kebutuhan '+volume+' unit',['Opsi','Biaya tetap','Biaya per unit'],[['A','Rp0',money(a)],['B',money(fee),money(b)]]);
    one(1,'Biaya mana pada opsi B tetap sama meskipun jumlah unit berubah?',money(fee),money(b),money(a),'Biaya tetap dibebankan sekali per pesanan.',tbl);
    one(1,'Berapa biaya untuk satu unit tambahan pada opsi A?',money(a),money(b),money(fee),'Biaya tambahan satu unit mengikuti kolom biaya per unit.',tbl);
    one(1,'Apakah angka per unit B sudah menunjukkan seluruh tagihan?', 'Belum, masih ada biaya tetap.','Ya, biaya tetap dibebankan pada A saja.','Ya, jumlah unit tidak berpengaruh.','Tagihan B terdiri dari biaya tetap dan biaya per unit dikali jumlah.',tbl);
    one(2,'Berapa total penawaran A untuk kebutuhan lengkap?',money(volume*a),money(volume*b),money(volume*a+fee),volume+' × '+money(a)+' = '+money(volume*a)+'.',tbl);
    one(2,'Tulisan perhitungan mana yang benar untuk B?',money(fee)+' + '+volume+' × '+money(b),volume+' × ('+money(fee)+' + '+money(b)+')',money(fee)+' + '+money(b),'Biaya tetap dihitung sekali.',tbl);
    one(2,'Berapa penghematan jika penawaran termurah dipilih untuk jumlah awal?',money(1000*k),money(fee),money(4000*k),'Selisih adalah total A dikurangi total B termasuk biaya tetap.',tbl);
    num(3,'Pada pesanan berapa unit kedua total tepat sama?',3*k,'unit',1,'Selisih per unit Rp1.000 harus menutup biaya tetap '+money(fee)+'.',tbl);
    one(3,'Jika kebutuhan dibagi dua sama banyak dan hanya separuh dipesan hari ini, opsi mana lebih murah untuk pesanan hari ini?','A, karena pesanan turun ke bawah titik impas.','B, karena harga satuannya selalu memastikan total terendah.','Keduanya sama karena volume dibagi dua.',2*k+' unit lebih kecil dari titik impas '+3*k+' unit.',tbl);
    one(3,'Pemasok B menagih biaya tetap dua kali karena pesanan awal dipecah menjadi dua kiriman. Mana yang kini lebih murah untuk seluruh unit?','A lebih murah.','B tetap lebih murah.','Keduanya sama.','Biaya tambahan B menjadi '+money(2*fee)+', melebihi penghematan harga satuan '+money(volume*(a-b))+'.',tbl);
  }else if(model==='waktu'){
    const a=k+2,b=k+4,c=k+1,total=a+b+c,limit=total+2;
    const tbl=card('Simulasi waktu · '+measure+' · tahapan berurutan, tenggat '+limit+' menit sejak mulai',['Kegiatan','Durasi (menit)'],steps.map((step,i)=>[step,[a,b,c][i]]));
    num(1,'Berapa menit dijadwalkan untuk kegiatan pembuka?',a,'menit',1,'Baca baris '+steps[0]+'.',tbl);
    one(1,'Kegiatan mana memerlukan waktu paling lama?',steps[1],steps[0],steps[2],b+' menit merupakan durasi terbesar.',tbl);
    one(1,'Apa satuan angka pada kolom durasi?','Menit per kegiatan','Jumlah pekerja per tahap','Nomor urut dokumen','Kolom berisi lama setiap kegiatan dalam menit.',tbl);
    num(2,'Berapa lama semua kegiatan jika dilaksanakan berurutan tanpa jeda?',total,'menit',1,[a,b,c].join(' + ')+' = '+total+'.',tbl);
    num(2,'Pada menit ke berapa tahap terakhir dapat dimulai paling cepat?',a+b,'menit',1,'Dua tahap terdahulu harus selesai lebih dulu.',tbl);
    num(2,'Berapa kelonggaran sebelum tenggat?',2,'menit',1,limit+' − '+total+' = 2.',tbl);
    num(3,'Tahap pertama mundur 5 menit tanpa ada waktu yang dihemat. Berapa menit terlambat dari tenggat?',3,'menit',1,'Jeda 5 menit menggunakan kelonggaran 2 menit, tersisa keterlambatan 3 menit.',tbl);
    one(3,'Usul baru menjalankan tahap terakhir bersamaan dengan tahap kedua. Apa yang harus benar sebelum penghematan waktunya boleh dihitung?','Keluaran yang dibutuhkan tahap terakhir sudah tersedia dan perubahan alur sudah diverifikasi.','Kedua tahap punya durasi berbeda.','Rencana lama sudah dicetak.','Ketergantungan hasil, bukan hanya panjang durasi, menentukan apakah dua tahap bisa berjalan bersama.',tbl);
    num(3,'Satu peninjauan tambahan 4 menit dibutuhkan, tetapi tahap kedua dipersingkat 3 menit. Berapa menit tersisa sebelum tenggat?',1,'menit',1,'Durasi bersih bertambah satu menit. Dari kelonggaran dua menit tersisa satu.',tbl);
  }else if(model==='pilih'){
    const budget=2*k+6, time=k+4;
    const tbl=card('Keputusan rekaan · '+measure+' · batas biaya '+budget+' poin dan waktu '+time+' jam. Bukti peninjauan wajib.',['Paket','Biaya (poin)','Durasi (jam)','Bukti'],[['A',budget-2,time,'Ada'],['B',budget-3,time+1,'Ada'],['C',budget+1,time-1,'Ada'],['D',budget-4,time-2,'Belum ada']]);
    num(1,'Berapa batas biaya yang ditetapkan dalam skenario?',budget,'poin',1,'Batas biaya tertulis pada judul tabel.',tbl);
    one(1,'Paket mana belum menyertakan bukti peninjauan?','D','C','A','Kolom terakhir menyatakan bukti D belum ada.',tbl);
    one(1,'Paket mana paling cepat selesai menurut tabel?','D','C','B','Durasi terkecil adalah '+(time-2)+' jam. Kelayakan masih bergantung pada syarat lain.',tbl);
    one(2,'Paket mana memenuhi tiga syarat awal sekaligus?','A','B','C','B terlambat, C melebihi anggaran, D belum memberi bukti.',tbl);
    num(2,'Berapa poin pengurangan biaya minimum agar C masuk anggaran?',1,'poin',1,'Biaya C berada satu poin di atas batas.',tbl);
    two(2,'Jika tenggat dilonggarkan satu jam, paket mana yang memenuhi semua syarat?','A','B','C','D','B kini tepat waktu. Biaya C dan bukti D belum berubah.',tbl);
    one(3,'Batas waktu dipercepat satu jam, lalu D melengkapi buktinya. Paket mana kini lolos seluruh syarat?','Hanya D','A dan D','C dan D','A melewati tenggat baru, C melewati anggaran, dan D kini punya bukti.',tbl);
    one(3,'Bukti untuk paket A ternyata belum diverifikasi. Mana simpulan yang masih didukung sebelum ada pemeriksaan lanjutan?','Pilihan A perlu ditinjau karena satu syarat wajib belum terbukti.','Pilih A karena biaya rendah menggantikan syarat bukti.','Pilih C karena lebih cepat walau anggaran tetap.','Bukti adalah syarat wajib dalam kasus ini dan tidak dapat diganti oleh keunggulan lain.',tbl);
    one(3,'Paket B menawarkan dua jam lebih cepat dengan biaya tambahan empat poin. Apakah sekarang lolos menurut batas awal?','Belum, waktunya cukup tetapi biayanya satu poin di atas batas.','Ya, penghematan waktu selalu membayar selisih biaya.','Belum, waktunya masih satu jam di atas tenggat.','Biaya baru '+(budget-3)+' + 4 = '+(budget+1)+' poin; waktu baru '+(time-1)+' jam.',tbl);
  }
  return additions;
}
