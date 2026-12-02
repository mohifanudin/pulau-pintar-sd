// Studi kasus pendamping Capaian Pembelajaran Fase D. Kode unit mengikuti bank SMP.
(() => {
  'use strict';
  const units = new Map();
  const math = new Map();
  function register(subject, blocks) {
    for (const [code, rows, process] of blocks) units.set(subject + '/' + code, {rows, process});
  }
  function question(level, type, skill, prompt, correct, other, why, seed) {
    const values = correct.concat(other);
    const pivot = 1 + (seed % (values.length - 1));
    const options = values.slice(pivot).concat(values.slice(0,pivot));
    if (type !== 'order' && seed % 3 === 2) options.reverse();
    const answer = correct.map(value => options.indexOf(value));
    if (type === 'multi') answer.sort((a,b) => a-b);
    return {level, type, skill, prompt, options, answer, why};
  }
  function caseQuestions(t, data) {
    const result = [];
    const r = data.rows.map((row,i) => {
      if (row.length === 6) return row;
      if (row.length === 5) return [t.skills[i],...row];
      const definition = t.questions.find(q => q.level === 1 && q.skill === t.skills[i]).why;
      return [t.skills[i],...row,definition];
    });
    const [task, first, middle, last, fault, consequence] = data.process;
    const plain = s => s.charAt(0).toLowerCase() + s.slice(1);
    for (let i = 0; i < r.length; i++) {
      const [term, cue, scene, yes, no, reason] = r[i];
      const next = r[(i+1)%3], third = r[(i+2)%3];
      const choose = (l,p,a,w,why) => result.push(question(l,'single',term,p,[a],w,why,i+l));
      choose(1, cue + ' Pilih istilah yang sesuai.', term,[next[0],third[0]],term + ' berkaitan dengan petunjuk tersebut. ' + reason);
      choose(1,'Pada materi “' + t.title + '”, catatan mana yang mencontohkan ' + plain(term) + '?',scene,[next[2],third[2]],cue + ' ' + reason);
      choose(2,scene + ' Pilih simpulan atau tindakan yang paling tepat.',yes,[no,next[3]],reason);
      result.push(question(2,'multi',term,
        'Cocokkan A dan B. A: ' + cue + ' B: ' + next[1] + ' Pilih satu pasangan yang tepat untuk masing-masing.',
        ['A — '+term,'B — '+next[0]],['A — '+third[0],'B — '+term],cue + ' → ' + term + '. ' + next[1] + ' → ' + next[0] + '.',i+7));
      choose(3,scene + ' Seorang teman menyimpulkan, “' + no + '” Bukti atau pertimbangan mana yang paling kuat untuk mengujinya?', reason,[next[5],third[5]],yes + ' ' + reason);
      result.push(question(3,'multi',term,
        'Bandingkan dua situasi. A: ' + scene + ' B: ' + next[2] + ' Pilih satu keputusan yang didukung untuk A dan satu untuk B.',
        ['A — '+yes,'B — '+next[3]],['A — '+no,'B — '+next[4]],'A — '+reason+' B — '+next[5],i+6));
    }
    const skill = t.title;
    result.push(question(1,'single',skill,task + ' Apa yang perlu dilakukan terlebih dahulu dalam prosedur ini?',[first],[middle,last],consequence,0));
    result.push(question(2,'order',skill,task + ' Susun tiga langkah menurut hubungan prasyaratnya.',[first,middle,last],[],consequence,1));
    result.push(question(3,'single',skill,task + ' Seorang siswa mengusulkan, “' + fault + '” Apa pertimbangan yang menentukan apakah usulan itu layak?',[consequence],[r[0][5],r[1][5]],'Urutan yang mendukung tujuan itu adalah '+plain(first)+' → '+plain(middle)+' → '+plain(last)+'. '+consequence,2));
    return result;
  }
  globalThis.lengkapiBabSMP = t => {
    if (!t || t.grade < 7 || t.grade > 9) return [];
    const code = [t.grade,t.semester,t.chapter].join('');
    if (t.subject === 'Matematika' && math.has(code)) return math.get(code)(t);
    const data = units.get(t.subject+'/'+code);
    return data ? caseQuestions(t,data) : [];
  };
  register("Pendidikan Pancasila", [
    ["711", [
      ["Usul dasar negara","Seorang anggota sidang menyampaikan gagasan tentang prinsip negara merdeka.","Catatan sidang pertama BPUPK berisi sejumlah pandangan berbeda.","Bedakan gagasan tiap pembicara dari keputusan akhir.","Semua gagasan sudah menjadi rumusan resmi saat diucapkan.","Pendapat dalam sidang masih dapat dibahas dan diubah."],
      ["Piagam Jakarta","Naskah rancangan hasil kerja Panitia Sembilan bertanggal 22 Juni 1945.","Kelompok menemukan rancangan Juni dan Pembukaan UUD 1945 yang disahkan Agustus.","Bandingkan redaksi kedua naskah serta waktu penyusunannya.","Salin naskah Juni lalu beri label keputusan final Agustus.","Rancangan dan naskah yang disahkan memiliki kedudukan berbeda."],
      ["Pengesahan UUD 1945","PPKI menetapkan konstitusi sehari setelah Proklamasi.","Foto peringatan 17 Agustus ditempel pada keterangan pengesahan UUD.","Pisahkan peristiwa Proklamasi dari sidang PPKI 18 Agustus.","Dua peristiwa itu terjadi dalam sidang yang sama.","Selisih satu hari menandai dua peristiwa dengan tujuan berlainan."]
    ], ["Susun riwayat perumusan dasar negara tahun 1945.","Bahas usul dalam sidang pertama BPUPK","Rumuskan Piagam Jakarta pada Juni","Sahkan UUD dalam sidang PPKI Agustus","Letakkan pengesahan sebelum naskah usulan.","Usulan dibahas sebelum rancangan, lalu konstitusi disahkan."]],
    ["722", [
      ["Kesepakatan kelas","Semua anggota kelas menyetujui aturan bergiliran yang ditulis bersama.","Dua murid baru belum tahu cara bergiliran memakai alat.","Jelaskan aturan yang disepakati dan berikan kesempatan setara.","Anggap mereka sengaja melanggar sejak hari pertama.","Aturan bersama harus diketahui agar dapat dijalankan."],
      ["Sanksi sosial","Lingkungan menyatakan ketidaksetujuan terhadap perilaku yang tidak sopan.","Seorang tamu memotong antrean dan ditegur warga dengan baik.","Teguran merupakan reaksi sosial terhadap perilaku.","Setiap teguran dari warga adalah putusan pengadilan.","Reaksi masyarakat berbeda dari proses penegakan hukum negara."],
      ["Penghormatan keberagaman","Perbedaan kebiasaan disikapi dengan mendengar dan menyesuaikan interaksi.","Tamu menggunakan sapaan daerah yang belum dipahami tuan rumah.","Tanyakan maksud sapaan dengan sopan.","Putuskan bahwa sapaan itu penghinaan dari bunyinya saja.","Arti kebiasaan setempat perlu dipahami melalui konteks."]
    ], ["Kelas akan memberlakukan kesepakatan baru yang perlu dinilai setelah dicoba.","Dengar kebutuhan anggota kelas","Sepakati dan jalankan aturannya","Tinjau akibat pelaksanaan bersama","Nilai keberhasilan sebelum satu pun aturan diterapkan.","Dampak aturan baru dapat ditimbang setelah aturan dicoba."]],
    ["811", [
      ["Pembatasan kekuasaan","Aturan menetapkan batas wewenang pejabat.","Ketua organisasi ingin mengubah masa jabatannya sendiri tanpa rapat.","Periksa aturan dasar dan pihak yang berwenang menyetujui perubahan.","Jabatan ketua membuat seluruh prosedur gugur.","Batas kewenangan mencegah keputusan sepihak."],
      ["Hak menyampaikan pendapat","Warga memperoleh kesempatan mengutarakan gagasan secara bertanggung jawab.","Pimpinan rapat menutup sesi setelah hanya kelompoknya sendiri sempat bicara.","Buka kembali kesempatan untuk pendapat yang berbeda.","Undangan hadir sudah sama dengan kesempatan berbicara.","Partisipasi membutuhkan kesempatan nyata untuk menyampaikan pandangan."],
      ["Kepentingan bersama","Pemanfaatan ruang mempertimbangkan hak banyak pengguna.","Dua kelompok berhak memakai lapangan pada sore yang sama.","Atur jadwal yang juga menghormati hak kelompok lain.","Hak satu kelompok menghapus hak pengguna lain.","Pengaturan bersama dapat mempertemukan hak dan tanggung jawab."]
    ], ["Pengurus menetapkan jadwal penggunaan ruang berdasarkan aturan tertulis.","Periksa kewenangan dan aturan ruang","Dengar kebutuhan lalu tetapkan jadwal","Tinjau keberjalanannya dari catatan pemakaian","Terbitkan penilaian keberhasilan sebelum ruang dibuka.","Penilaian memerlukan jadwal yang sah dan bukti pelaksanaan."]],
    ["822", [
      ["Akomodasi kebutuhan","Kegiatan disesuaikan agar peserta dengan kebutuhan berbeda dapat terlibat.","Latihan dijadwalkan bertepatan dengan ibadah beberapa anggota.","Bahas waktu pengganti yang memungkinkan semua ikut.","Minta anggota yang berhalangan selalu absen.","Perubahan yang layak dapat memperluas partisipasi."],
      ["Stereotip","Satu sifat dilekatkan pada seluruh anggota kelompok.","Satu anak terlambat, lalu semua anak dari daerahnya dinilai tidak disiplin.","Nilai perilaku orang itu berdasarkan fakta individual.","Gunakan kejadian tunggal untuk menilai seluruh daerah.","Satu kejadian tidak mewakili setiap individu dalam kelompok."],
      ["Dialog lintas budaya","Pihak berbeda saling menjelaskan makna kebiasaan.","Tim bingung mengapa dua keluarga merayakan peristiwa dengan cara berbeda.","Undang keduanya menceritakan makna kebiasaannya.","Pilih kebiasaan yang lebih ramai sebagai satu-satunya yang benar.","Mendengar penjelasan pelaku membantu menghindari salah tafsir."]
    ], ["Tim ingin memperbaiki kebijakan kegiatan yang kurang inklusif.","Tanyakan hambatan kepada peserta terdampak","Sesuaikan dan coba rancangan kegiatan","Nilai perubahan dari pengalaman peserta","Nilai keberhasilan hanya dengan melihat rancangan awal.","Dampak penyesuaian perlu diperiksa lewat pengalaman nyata."]],
    ["911", [
      ["Verifikasi klaim","Pernyataan diuji melalui sumber yang dapat diperiksa.","Poster menyatakan semua siswa mendukung rencana, padahal hanya sepuluh yang diwawancarai.","Batasi klaim pada responden yang ditanya.","Tulis semua siswa karena sepuluh suara sudah bulat.","Luas kesimpulan dibatasi oleh siapa yang benar-benar dimintai pendapat."],
      ["Kritik membangun","Kritik menjelaskan persoalan dan menawarkan perbaikan.","Murid menilai antrean panjang lalu mengusulkan giliran per kelas.","Bahas usul dan buktinya dalam forum.","Serang pribadi petugas agar usul cepat dipenuhi.","Fokus pada masalah dan jalan keluar menjaga diskusi produktif."],
      ["Notula","Catatan rapat memuat keputusan serta tindak lanjut.","Peserta lupa siapa yang ditugasi memeriksa saluran air.","Periksa catatan kesepakatan dan penanggung jawab.","Anggap pembicara terakhir otomatis bertanggung jawab.","Penugasan perlu mengacu pada keputusan yang tercatat."]
    ], ["Warga kelas akan menyampaikan aspirasi tentang antrean.","Amati dan catat waktu tunggu","Sampaikan usul dengan data itu","Catat tanggapan forum dan tindak lanjut","Klaim bahwa usul telah diterima sebelum forum menanggapinya.","Usul yang diajukan belum menjadi keputusan sampai dibahas."]],
    ["922", [
      ["Layanan publik","Layanan diselenggarakan untuk memenuhi kebutuhan masyarakat.","Warga membandingkan waktu tunggu pengurusan dokumen di kantor daerah.","Gunakan data pelayanan untuk meminta perbaikan prosedur.","Ubah sendiri dokumen resmi agar proses terasa cepat.","Masukan warga dapat memperbaiki layanan melalui jalur yang tepat."],
      ["Aspirasi daerah","Warga menyuarakan kebutuhan di lingkungannya.","Warga pesisir meminta akses jalan ke tempat pelelangan ikan.","Sampaikan kebutuhan dan dampaknya pada forum perencanaan.","Anggap seluruh daerah harus mengusulkan proyek identik.","Kondisi daerah memberi dasar bagi usulan yang berbeda."],
      ["Pengawasan warga","Masyarakat mengikuti pelaksanaan keputusan publik.","Warga membandingkan rencana taman dengan pekerjaan yang sudah tampak.","Tanyakan selisih melalui kanal pengaduan dengan bukti.","Simpulkan penyelewengan dari satu foto tanpa konteks.","Pengawasan memerlukan data dan kesempatan klarifikasi."]
    ], ["Warga ingin memantau perbaikan taman dari usulan sampai evaluasi.","Ajukan kebutuhan dan dasar usulan","Pantau pekerjaan setelah rencana disetujui","Bandingkan hasil dengan rencana semula","Bandingkan hasil akhir sebelum pekerjaan dimulai.","Evaluasi membutuhkan rencana pembanding serta hasil yang dapat diamati."]]
  ]);
  function numericSet(t, tasks) {
    const out = [];
    for (const level of [1,2,3]) {
      const levelTasks = tasks.slice((level-1)*7, level*7);
      for (const [i, exercise] of levelTasks.entries()) {
        if (!Array.isArray(exercise)) {
          const {type, prompt, correct, other, why} = exercise;
          out.push(question(level, type, t.title, prompt, correct, other, why, level+i));
          continue;
        }
        const [prompt, value, why, ...wrong] = exercise;
        const format = v => typeof v === 'number' ? (Math.round(v*1e5)/1e5).toLocaleString('id-ID',{maximumFractionDigits:5}) : v;
        const answer = format(value);
        const distractors = [...new Set(wrong.map(format))].filter(v=>v!==answer);
        if (distractors.length < 2 && typeof value === 'number') {
          for (const delta of [1,-1,2,-2]) if (!distractors.includes(format(value+delta)) && format(value+delta)!==answer) distractors.push(format(value+delta));
        }
        out.push(question(level,'single',t.title,prompt,[answer],distractors.slice(0,3),why,level+i));
      }
    }
    return out;
  }
  math.set("711", t => numericSet(t, [
    ["Suhu −3 °C naik 8 °C. Berapa suhu akhirnya dalam °C?",5,"Mulai di −3 dan bergerak delapan satuan ke kanan.",11,-11],
    ["Lift di lantai 4 turun 7 lantai. Di lantai berapa ia berhenti jika lantai dasar diberi angka 0?",-3,"4 − 7 = −3.",3,11],
    ["Keranjang berisi 24 jeruk. Berapa jeruk dalam seperempat keranjang?",6,"24 dibagi 4 sama dengan 6.",20,96],
    ["Berapa hasil −6 × 3?",-18,"Tiga kelompok yang masing-masing bernilai −6 berjumlah −18.",18,-9],
    ["Jalur dari posisi −4 m ke posisi 3 m panjangnya berapa meter?",7,"Selisih kedua posisi adalah 3 − (−4) = 7.",1,-1],
    ["Dua pertiga dari 15 kelereng berjumlah berapa?",10,"Sepertiga dari 15 adalah 5, kemudian dikali 2.",5,30],
    ["Sebuah utang dicatat −12. Pembayaran 5 menaikkan saldo sebesar 5. Berapa saldonya?",-7,"−12 + 5 = −7.",7,-17],
    ["Suhu pagi −4 °C, naik 11 °C, lalu turun 3 °C. Berapa suhu malam?",4,"−4 + 11 − 3 = 4.",10,-18],
    ["Dua kelompok menyumbang masing-masing tiga perlima dari 20 buku miliknya. Berapa jumlah buku sumbangan?",24,"Tiap kelompok memberi 12 buku; keduanya memberi 24.",12,40],
    ["Lift bergerak dari −2 ke 5 lalu ke 1. Berapa lantai total yang dilewati berdasarkan jarak gerak?",11,"Naik 7 lantai dan turun 4 lantai, jaraknya 11.",3,7],
    ["Nilai awal permainan 7. Tiga kesalahan masing-masing mengurangi 4 poin. Berapa nilai akhirnya?",-5,"7 − 3 × 4 = −5.",5,19],
    ["Pita 32 cm dipotong sebesar tiga perempat panjang awal. Berapa cm yang tersisa?",8,"Yang tersisa seperempat dari 32.",24,28],
    ["Posisi penyelam −9 m. Ia naik 4 m lalu turun 2 m. Berapa posisi akhir relatif terhadap permukaan?",-7,"−9 + 4 − 2 = −7.",7,-15],
    {"type":"order","prompt":"Mesin saldo mulai pada −6, menerima delapan poin dan kemudian memotong tiga poin. Urutkan catatan mesinnya.","correct":["Catat saldo awal −6.","Tambahkan delapan sehingga saldo 2.","Potong tiga dari saldo 2 sehingga saldo −1."],"other":[],"why":"Saldo setiap tahap menjadi masukan bagi tahap berikutnya."},
    ["Suhu ruang A −7 °C dan B 5 °C. A dinaikkan 3 °C. Berapa selisih suhu B dan A sekarang?",9,"Suhu A menjadi −4, lalu 5 − (−4) = 9.",12,15],
    ["Dua perlima tabungan dipakai untuk alat. Sepertiga dari sisa dipakai untuk buku. Dari 90 ribu rupiah, berapa ribu tersisa?",36,"Sesudah membeli alat tersisa 54; sesudah memakai 18 tersisa 36.",30,54],
    ["Elevator mulai di −3, bergerak naik x lantai lalu turun 4 lantai dan berhenti di 2. Berapa x?",9,"Posisi sebelum turun adalah 6, sehingga dari −3 perlu naik 9.",5,1],
    ["Tim memperoleh 4 poin per jawaban benar dan kehilangan 2 per salah. Dari 8 jawaban, 5 benar. Berapa skor tim?",14,"Lima jawaban benar memberi 20, tiga salah mengurangi 6.",20,26],
    ["Keran mengisi tiga perempat ember per menit. Dari kosong, berapa ember penuh terkumpul selama 8 menit?",6,"8 × 3/4 = 6.",8,12],
    ["Selisih suhu tertinggi dan terendah 17 °C. Suhu tertinggi 6 °C. Berapakah suhu terendah?",-11,"6 − 17 = −11.",11,23],
    {"type":"multi","prompt":"Dari posisi −6, Rara berjalan ke 4 dan kembali ke −2. Pilih dua pernyataan benar.","correct":["Jarak yang ditempuh 16 satuan.","Besar perpindahan dari posisi awal 4 satuan."],"other":["Jarak yang ditempuh 4 satuan.","Besar perpindahan dari posisi awal 16 satuan."],"why":"Kedua ruas perjalanan panjangnya 10 dan 6, sedangkan posisi akhir terpaut 4 dari awal."}
  ]));
  math.set("712", t => numericSet(t, [
    ["Diskon 20% dari Rp50.000 bernilai berapa ribu rupiah?",10,"Seperlima dari 50 ribu adalah 10 ribu.",40,20],
    ["0,75 sama dengan berapa persen?",75,"Kalikan bilangan desimal dengan 100.",7.5,750],
    ["Tiga per lima dari 100 koin berapa koin?",60,"100 ÷ 5 × 3 = 60.",20,80],
    ["Jika 2/3 = x/12, berapakah x?",8,"Penyebut dikali 4 sehingga pembilang juga dikali 4.",6,10],
    ["Harga Rp19.700 dibulatkan ke ribuan terdekat menjadi berapa ribu rupiah?",20,"700 lebih dari setengah ribu sehingga dibulatkan naik.",19,21],
    ["Potongan seperempat harga dari 80 ribu bernilai berapa ribu?",20,"80 ÷ 4 = 20.",60,25],
    ["0,4 liter sama dengan berapa mililiter?",400,"Satu liter setara 1.000 mililiter.",40,4],
    ["Sepatu Rp200.000 didiskon 15%. Berapa ribu rupiah yang dibayar?",170,"Potongannya 30 ribu sehingga tersisa 170 ribu.",30,185],
    ["Buku A 0,6 kg dan buku B 3/4 kg. Berapa gram selisihnya?",150,"0,75 − 0,6 = 0,15 kg, yaitu 150 g.",15,1.35],
    ["Perkiraan total 3 barang masing-masing Rp19.800 bila setiap harga dibulatkan ke ribuan terdekat, dalam ribu rupiah?",60,"Setiap harga dibulatkan menjadi 20 ribu, lalu dikali tiga.",57,59.4],
    ["Dari 40 siswa, 3/8 berjalan kaki. Berapa siswa memakai cara lain?",25,"Yang berjalan 15 orang, jadi sisanya 25.",15,32],
    ["Sirup berisi 1,5 liter dibagi rata ke 6 gelas. Berapa mililiter per gelas?",250,"1.500 ÷ 6 = 250.",25,900],
    ["Pembeli membayar Rp72.000 setelah potongan Rp8.000. Berapa persen diskon dari harga semula?",10,"Harga semula 80 ribu. Delapan ribu merupakan 10 persennya.",8,11.11],
    {"type":"order","prompt":"Bandingkan harga satuan pak A (5 pensil Rp15.000) dan pak B (8 pensil Rp20.000) dengan menghitung selisihnya. Urutkan langkah berikut.","correct":["Bagilah harga setiap pak dengan jumlah pensilnya.","Catat hasil A Rp3.000 dan B Rp2.500 per pensil.","Kurangkan kedua hasil itu untuk mendapat selisih Rp500."],"other":[],"why":"Harga satuan membuat paket dengan isi berbeda dapat dibandingkan."},
    ["Tas Rp100.000 mendapat diskon 20% lalu 10% dari harga baru. Berapa ribu yang dibayar?",72,"80 ribu dikurangi 8 ribu menjadi 72 ribu.",70,80],
    ["Setelah diskon 25%, harga buku Rp45.000. Berapa ribu rupiah harga awal?",60,"45 ribu merupakan 75 persen dari harga awal.",56.25,33.75],
    ["Ada Rp100.000. Tiga barang seharga Rp24.800 dan satu Rp25.900. Berapa rupiah kekurangannya?",300,"Total 74.400 + 25.900 = 100.300 rupiah.",0,1300],
    ["Botol 0,8 L sudah terisi 3/4. Berapa mililiter lagi supaya penuh?",200,"Seperempat dari 800 mL adalah 200 mL.",600,250],
    ["Kelas memesan 30 buku Rp8.000 per buku. Diskon 12,5% untuk total pesanan. Berapa ribu harga bersih?",210,"Total 240 ribu dan potongan seperdelapannya 30 ribu.",30,228],
    ["Harga setelah dua diskon 50% berturut-turut dari Rp160.000 adalah berapa ribu?",40,"Harga menjadi 80 ribu kemudian separuhnya 40 ribu.",0,80],
    {"type":"multi","prompt":"Paket A berisi 6 botol 250 mL seharga Rp18.000. Paket B berisi 2 botol 1 L seharga Rp22.000. Pilih dua simpulan benar.","correct":["A berisi 1,5 liter.","B lebih murah Rp1.000 per liter."],"other":["A lebih murah per liter karena total harganya lebih rendah.","B berisi 0,5 liter lebih sedikit daripada A."],"why":"Harga per liter A Rp12.000 dan B Rp11.000. Total B dua liter."}
  ]));
  register("Bahasa Indonesia", [
    ["711", [
      ["Tampak lingkar cahaya jingga.","“Garis ungu membelah awan kelabu.”","Pembaca diajak membayangkan warna.","Pembaca mengetahui suhu awan secara tepat.","Warna dan garis dikenali melalui mata."],
      ["Gemerincing terdengar dari pintu.","“Klakson bersahutan dari balik tembok.”","Bunyi menghadirkan suasana jalan.","Kalimat memastikan warna kendaraan.","Kata bersahutan menunjukkan bunyi yang saling menanggapi."],
      ["Permukaan batu terasa kesat.","“Kain kasar itu menggesek siku.”","Sentuhan membuat sifat kain terbayang.","Kata kasar hanya menjelaskan warna.","Gesekan dan kekasaran berkaitan dengan kulit."]
    ], ["Penulis hendak mengubah hasil pengamatan menjadi deskripsi indrawi.","Amati objek dan catat kesan nyata","Pilih kata yang mewakili kesan itu","Periksa kembali kecocokan kalimat dengan objek","Isi dahulu semua bagian dengan warna rekaan.","Rincian deskripsi dapat diperiksa dengan membandingkannya dengan objek."]],
    ["722", [
      ["Awal cerita mengenalkan tokoh dan tempat.","“Pagi pertama di pulau itu, Tika tinggal bersama bibinya.”","Bagian ini menyiapkan latar cerita.","Masalah utama dipastikan selesai.","Belum ada benturan atau penyelesaian dalam kutipan."],
      ["Timbul hambatan yang mengubah rencana.","“Perahu terakhir berangkat, padahal kunci gudang masih dibawa Nara.”","Ketertinggalan kunci memunculkan masalah.","Keberangkatan perahu menutup semua masalah.","Kebutuhan mengembalikan kunci belum terpenuhi."],
      ["Tindakan tokoh mengatasi hambatan.","“Nara menelepon petugas dermaga. Kunci akhirnya kembali lewat perahu pos.”","Pengiriman kunci menyelesaikan hambatan.","Munculnya petugas selalu berarti awal cerita.","Tindakan tokoh menuntaskan persoalan yang ada."]
    ], ["Susun cerita tentang gambar yang hilang lalu ditemukan.","Kenalkan pemilik gambar dan ruang pamer","Ceritakan hilangnya gambar saat pameran","Tunjukkan bagaimana gambar ditemukan kembali","Letakkan kata kembali ditemukan sebelum gambar pernah hilang dalam alur maju ini.","Dalam alur maju, kehilangan menjadi masalah yang kemudian diselesaikan."]],
    ["811", [
      ["Jumlah pengunjung tercatat 83 orang.","“Meteran di halaman menunjukkan curah hujan 18 mm.”","Angka dapat diperiksa melalui catatan ukur.","Kalimat berisi ajakan membeli alat.","Hasil pengukuran dapat dicocokkan dengan bukti."],
      ["Penulis menilai pemandangan itu paling menawan.","“Menurut saya, rute barat jauh lebih menyenangkan.”","Penulis menyampaikan selera atau penilaian.","Kata menyenangkan membuktikan semua orang setuju.","Penilaian pengalaman dapat berbeda antarpembaca."],
      ["Kalimat mengajak orang melakukan tindakan.","“Mari bawa botol isi ulang saat berolahraga.”","Kalimat mengarahkan pembaca bertindak.","Kalimat melaporkan jumlah botol yang dibawa.","Kata mari menunjukkan tujuan persuasif."]
    ], ["Redaksi memeriksa angka jumlah peserta sebelum berita terbit.","Temukan klaim angka pada draf","Cocokkan dengan daftar hadir yang sah","Perbaiki atau terbitkan angka berdasarkan pemeriksaan","Anggap angka bulat selalu benar.","Daftar hadir menjadi dasar untuk menentukan angka yang dapat diberitakan."]],
    ["822", [
      ["Peristiwa pemicu menjelaskan mengapa sesuatu terjadi.","“Karena saluran tertutup daun, air sulit mengalir.”","Daun yang menutup saluran menjadi pemicu.","Air sulit mengalir menyebabkan daun sebelumnya menutup saluran.","Kata karena mengantar bagian yang menjelaskan pemicu."],
      ["Perubahan yang muncul setelah peristiwa pemicu.","“Akar mengikat tanah sehingga tebing lebih stabil.”","Tebing lebih stabil merupakan hasil.","Tebing lebih stabil adalah nama bahan akar.","Sehingga menghubungkan proses awal dengan hasilnya."],
      ["Dua keadaan ditimbang dengan dasar yang sama.","“Pada volume yang sama, wadah lebar lebih dangkal daripada wadah sempit.”","Kedalaman dua wadah dibandingkan.","Kutipan hanya mengurutkan hari.","Kata lebih dan daripada menandai perbandingan."]
    ], ["Tulisan akan menjelaskan mengapa air di dua wadah menguap berbeda cepat.","Tentukan perbedaan yang ingin dijelaskan","Kumpulkan hasil pengamatan pada kondisi tercatat","Susun penjelasan dengan merujuk hasil pengamatan","Tentukan kesimpulan pasti sebelum mengamati wadah.","Penjelasan berbasis bukti harus sesuai dengan kondisi dan hasil pengamatan."]],
    ["911", [
      ["Gagasan utama yang hendak dibela penulis.","“Sekolah perlu menambah waktu buka perpustakaan.”","Penulis mengajukan posisi untuk diperdebatkan.","Kalimat ini sendiri sudah membuktikan usulan berhasil.","Posisi memerlukan alasan dan dukungan."],
      ["Hasil pengamatan menopang suatu alasan.","“Dalam empat pekan, 62 peminjam datang menjelang jam tutup.”","Catatan waktu kunjungan dapat mendukung pembahasan jam buka.","Satu angka membuktikan semua siswa menginginkan jam malam.","Ruang lingkup data membatasi klaim."],
      ["Tanggapan yang menunjukkan kelemahan sebuah alasan.","“Pengunjung memang sedikit, tetapi survei dilakukan saat libur.”","Kondisi survei melemahkan kesimpulan penulis.","Kutipan menyerang sifat pribadi pengunjung.","Keberatan diarahkan pada representasi data."]
    ], ["Penulis ingin menanggapi pendapat bahwa semua siswa memilih majalah digital.","Identifikasi kata semua dalam klaim","Periksa apakah sampel mencakup kelompok yang relevan","Tulis tanggapan sesuai jangkauan data","Anggap satu kelas mewakili semua sekolah tanpa alasan.","Klaim luas menuntut bukti dengan cakupan yang sepadan."]],
    ["922", [
      ["Tokoh aku menceritakan pengalamannya.","“Aku menunggu kabar yang belum juga datang.”","Pembaca mengikuti pengalaman si aku.","Narator pasti tahu rahasia seluruh tokoh lain.","Kata aku menunjukkan posisi pencerita dalam kisah."],
      ["Benda diberi perilaku manusia.","“Pagar tua itu mengeluh setiap kali angin datang.”","Mengeluh menghidupkan bunyi pagar.","Pagar secara harfiah menyampaikan keluhan resmi.","Sifat manusia dipinjam untuk menghadirkan kesan."],
      ["Perbandingan dinyatakan dengan kata seperti atau bagai.","“Embun menggantung bagai manik-manik kaca.”","Embun dibandingkan dengan manik-manik.","Embun benar-benar berubah menjadi kaca.","Kata bagai menghubungkan dua hal yang dibandingkan."]
    ], ["Editor hendak menilai perubahan nuansa ketika narator aku diganti dia.","Tandai bagian yang menunjukkan pengalaman aku","Tulis ulang dengan narator dia dan sesuaikan informasi","Bandingkan akses pembaca terhadap pikiran tokoh","Hanya bandingkan jumlah huruf aku dan dia.","Sudut pandang memengaruhi informasi serta kedekatan yang dirasakan pembaca."]]
  ]);
  register("Bahasa Inggris", [
    ["711", [
      ["A speaker gives their own name.","“Hello, I’m Maya, your new classmate.”","Maya tells the listener who she is.","Maya asks what the listener likes.","The speaker uses I’m followed by her name."],
      ["A repeated activity is described.","“Every Friday, we clean our classroom.”","Cleaning is a regular Friday activity.","Cleaning happened only once.","Every Friday signals a routine."],
      ["The speaker says what they like better.","“I prefer drawing to singing.”","Drawing is the speaker’s preferred activity.","The speaker cannot sing.","A preference does not prove an inability."]
    ], ["Arrange a first-day conversation in which a newcomer answers a question.","Say hello to start the conversation","Ask the newcomer what their name is","Wait for the newcomer’s answer","Record the answer before asking the question.","An answer about the name follows the question in this exchange."]],
    ["722", [
      ["A speaker tells someone where to go.","“Turn right at the bank; the clinic is on your left.”","The bank is a landmark on the route.","The clinic is inside the bank.","At the bank marks the place to turn."],
      ["Instructions tell which action comes next.","“After mixing the colours, paint the border.”","Mix the colours before painting the border.","Paint the border before mixing.","After marks which action must come first."],
      ["The sign alerts readers to possible harm.","“Caution! Wet floor.”","Walk carefully because the floor may be slippery.","The sign tells people to wash the floor.","Caution alerts the reader to a risk."]
    ], ["The instruction says, “Before you serve the juice, pour it into clean cups after stirring.”","Stir the juice","Pour it into clean cups","Serve the cups","Serve the cups before they contain juice.","After and before identify which actions depend on earlier steps."]],
    ["811", [
      ["A completed action took place yesterday.","“Lina found the map last night.”","Finding the map is a completed past event.","Lina is still looking for the map now.","Found and last night mark a completed past event."],
      ["An activity was in progress when another event happened.","“We were eating when the bell rang.”","Eating was already in progress.","Eating necessarily started after the bell.","Were eating sets the background to the shorter event."],
      ["A linking word shows event order.","“We packed the tent. Afterwards, we walked home.”","Packing happened before walking home.","Afterwards means both actions began together.","Afterwards refers to a later event."]
    ], ["Use these clues: before returning home, Jo bought a ticket and watched the show with that ticket.","Buy the ticket","Watch the show","Return home","Place the return home between buying and watching.","The ticket is needed for the show, and home comes after the show."]],
    ["822", [
      ["Someone asks another person to do something politely.","“Could you close the window, please?”","The listener is being asked to act.","The speaker offers to close the window personally.","You identifies the person being asked to act."],
      ["Someone volunteers to help.","“Shall I carry one of those boxes for you?”","The speaker offers their own help.","The speaker asks the listener to carry more boxes.","Shall I introduces the speaker’s proposed action."],
      ["Someone asks whether they are allowed to act.","“May I use the atlas for a minute?”","The speaker asks for consent to use it.","The speaker says the atlas is already theirs.","May I asks for permission."]
    ], ["Ari wants to borrow a classmate’s atlas and promises to return it after use.","Ask if the atlas may be borrowed","Use the atlas once permission is given","Return it as promised","Assume permission before hearing the answer.","Asking and receiving consent come before borrowing another person’s item."]],
    ["911", [
      ["The sentence identifies a group or class.","“A dolphin is a marine mammal.”","The first sentence places dolphins in a class.","It reports the age of one dolphin.","The sentence classifies the animal broadly."],
      ["A sentence names an observable body characteristic.","“The bird has a curved beak.”","The sentence describes the shape of a body part.","It explains where the bird sleeps.","Curved describes the beak’s appearance."],
      ["A sentence explains what a part is used for.","“Webbed feet help ducks paddle.”","The feet have a role in swimming.","All birds with feet swim equally well.","Help ducks paddle links the body part to its use."]
    ], ["A report about a duck will move from classification to structure to use.","Introduce ducks as birds","Describe their webbed feet","Explain how those feet help movement in water","Refer to those feet before mentioning them.","Those feet needs a clear earlier reference."]],
    ["922", [
      ["A writer states the position to be supported.","“Our school should provide more bicycle racks.”","The writer proposes a change.","The sentence proves how many racks are needed.","Should presents a position that still requires support."],
      ["Information is offered to back a position.","“We counted 38 bikes but only 20 rack spaces on Monday.”","The count supports a discussion of extra spaces.","The count proves exactly 38 bikes arrive every day.","The figures describe the observed day."],
      ["A result depends on something happening.","“If the hall is closed, we will meet outside.”","Meeting outside depends on the hall being closed.","The hall is definitely closed already.","If introduces a condition, not a confirmed fact."]
    ], ["Write an argument that uses a count to support adding bicycle racks.","Count bicycles and available spaces","Compare the two numbers","State a recommendation that reflects the comparison","Choose the number of new racks without looking at the count.","A recommendation based on a count should follow the comparison."]]
  ]);
  register("Ilmu Pengetahuan Sosial", [
    ["711", [
      ["Letak ditulis memakai koordinat.","Peta mencatat titik P pada 3° LS, 110° BT.","Cari perpotongan garis lintang dan bujur.","Carilah hanya berdasarkan arah rumah warga.","Dua koordinat menyatakan posisi dalam sistem tetap."],
      ["Letak dijelaskan terhadap tempat lain.","Pasar terletak di sebelah timur stasiun.","Gunakan stasiun sebagai acuan.","Anggap letaknya selalu di timur pengamat.","Arah yang disebutkan mengacu pada stasiun."],
      ["Dua kawasan saling bertukar barang atau jasa.","Ikan dari pesisir dikirim ke desa pegunungan, sayur dikirim sebaliknya.","Kedua wilayah terhubung oleh kebutuhan berbeda.","Perdagangan menunjukkan kedua wilayah memiliki hasil identik.","Perbedaan hasil dapat mendorong pertukaran."]
    ], ["Peta akan menunjukkan lintasan barang dari desa ke kota.","Tandai desa asal dan kota tujuan","Gambar lintasan pengiriman di antara keduanya","Gunakan legenda untuk menerangkan panah yang sudah digambar","Beri arti panah yang arahnya berlawanan dengan pengiriman.","Panah dan legenda harus sesuai dengan arah arus barang."]],
    ["722", [
      ["Seseorang menambah kegunaan bahan.","Pengrajin mengubah bambu menjadi rak.","Pembuatan rak memberi kegunaan baru.","Bambu baru diantar tanpa diolah.","Bentuk dan fungsi bahan berubah."],
      ["Barang hasil usaha disalurkan ke pembeli.","Koperasi mengantar rak jadi ke toko.","Pengiriman menjembatani pembuat dan pembeli.","Koperasi sedang mengubah bambu menjadi rak.","Barang sudah berbentuk rak sebelum dikirim."],
      ["Barang dipakai untuk memenuhi kebutuhan.","Keluarga menggunakan rak untuk menyimpan buku.","Penggunaan rak memenuhi kebutuhan keluarga.","Keluarga otomatis berperan sebagai produsen rak.","Peranan ekonomi dilihat dari kegiatan saat itu."]
    ], ["Telusuri sepotong roti sejak dibuat hingga dimakan pembeli.","Buat roti dari adonan","Antarkan roti jadi ke kantin","Santap roti untuk memenuhi kebutuhan makan","Kirim produk jadi sebelum roti dipanggang.","Distribusi produk jadi memerlukan roti yang telah dibuat."]],
    ["811", [
      ["Pekerjaan berubah dengan kedudukan setara.","Dua guru sejenjang saling bertukar tempat tugas.","Perpindahan lokasi tidak otomatis menaikkan status.","Pindah ke gedung baru pasti merupakan promosi.","Jenjang jabatan keduanya tetap sama."],
      ["Seseorang berpindah ke kedudukan lebih tinggi.","Asisten dipromosikan menjadi koordinator unit.","Ada kenaikan kedudukan pekerjaan.","Perubahan ini semata pindah alamat.","Promosi mengubah tingkat tanggung jawab."],
      ["Kedudukan seseorang berpindah ke tingkat lebih rendah.","Mantan kepala bagian kembali menjadi staf tanpa tugas memimpin.","Kedudukan organisasinya menurun.","Usia menentukan jenis mobilitas itu.","Bandingkan kedudukan sebelum dan sesudah."]
    ], ["Analisis perubahan posisi dalam riwayat pekerjaan seseorang.","Catat jabatan awal","Bandingkan jabatan baru dengan struktur jenjang","Tentukan jenis mobilitas dari perbandingan","Simpulkan jenis mobilitas dari nama kotanya saja.","Arah mobilitas vertikal ditentukan melalui perbedaan jenjang kedudukan."]],
    ["822", [
      ["Kesaksian dibuat oleh pelaku atau saksi masa itu.","Buku harian ditulis pedagang pada hari pembukaan pasar.","Teliti tulisan sebagai kesaksian sezaman.","Kesaksian sezaman otomatis bebas kesalahan.","Kedekatan dengan peristiwa tetap memerlukan pemeriksaan."],
      ["Karya menyusun penjelasan dari sumber lain.","Sejarawan menyusun artikel dari arsip dan foto lama.","Artikel merupakan penafsiran berdasarkan sumber.","Artikel berubah menjadi arsip sezaman karena memuat gambar lama.","Pembedaan didasarkan pada hubungan penulis dengan peristiwa."],
      ["Peristiwa diurutkan berdasarkan waktu.","Dokumen menyebut rapat pada Mei dan pembukaan pada Juli tahun yang sama.","Tempatkan rapat sebelum pembukaan.","Ukuran huruf pada poster menentukan urutannya.","Bulan dan tahun membantu merekonstruksi urutan."]
    ], ["Susun garis waktu dari tiga catatan yang masih acak.","Periksa tanggal masing-masing catatan","Urutkan peristiwa menurut tanggal terverifikasi","Tulis garis waktu dengan sumber untuk tiap titik","Urutkan hanya menurut tanggal berkas dipindai.","Tanggal pindai dapat jauh berbeda dari tanggal peristiwa."]],
    ["911", [
      ["Peluang terbaik berikutnya dilepaskan karena memilih.","Rina punya satu sore; ia memilih belajar dan melepaskan pekerjaan senilai Rp40.000.","Nilai kesempatan kerja yang dilepas patut diperhitungkan.","Tambahkan semua pilihan yang mustahil dijalankan bersamaan.","Biaya peluang mengacu pada alternatif terbaik yang dilepas."],
      ["Barang didatangkan dari luar negeri.","Toko di Makassar membeli mesin langsung dari produsen Jepang.","Dari sudut Indonesia terjadi pembelian luar negeri.","Kegiatan ini otomatis ekspor Indonesia.","Arah masuk barang menentukan sudut pandang impor."],
      ["Barang dijual ke pasar negara lain.","Koperasi Indonesia mengirim kopi yang dibeli pemesan di Korea.","Dari sudut Indonesia terjadi penjualan keluar negeri.","Kopi dianggap impor ke Indonesia karena naik kapal.","Negara asal dan tujuan menentukan arah arus perdagangan."]
    ], ["Hitung biaya peluang ketika dua pilihan sore saling meniadakan.","Identifikasi pilihan yang dapat dilakukan","Pilih salah satu dan catat alternatif terbaik yang dilepas","Nilai manfaat alternatif yang dilepas","Jumlahkan hasil pilihan yang telah diambil sebagai biaya peluangnya sendiri.","Nilai alternatif yang hilang menjadi dasar biaya peluang."]],
    ["922", [
      ["Ukuran berhubungan dengan kegiatan dan pendapatan ekonomi.","Pendapatan per orang naik tetapi survei belum mengukur kesehatan.","Simpulkan perubahan pada ukuran pendapatan saja.","Kenaikan itu membuktikan semua aspek hidup membaik.","Pendapatan merupakan satu dimensi pembangunan."],
      ["Ukuran menunjukkan kondisi kehidupan masyarakat.","Proporsi anak yang menyelesaikan sekolah meningkat.","Catat sebagai perubahan pada bidang pendidikan.","Data itu secara langsung mengukur kejernihan sungai.","Penyelesaian sekolah menyangkut kondisi sosial."],
      ["Ukuran mencatat keadaan alam atau tekanan terhadapnya.","Hasil pemantauan menunjukkan mutu air turun ketika produksi naik.","Nilai dampak pada air bersama manfaat ekonomi.","Singkirkan data air karena produksi naik.","Kinerja ekonomi dan kondisi lingkungan dapat bergerak berbeda arah."]
    ], ["Bandingkan pembangunan dua daerah menggunakan pendidikan, pendapatan, dan kualitas air.","Pilih ukuran dan satuan yang sama","Kumpulkan data kedua daerah untuk periode sebanding","Bahas capaian dan keterbatasan tiap dimensi","Tetapkan pemenang hanya dari angka yang satuannya terbesar.","Satuan, periode, dan arti ukuran harus sebanding sebelum ditafsirkan."]]
  ]);
  register("Seni Musik", [
    ["711", [
      ["Terdengar pola panjang-pendek bunyi.","Gendang mengulang dua pukulan pendek dan satu panjang pada nada sama.","Pola durasinya berubah jika pukulan panjang dipendekkan.","Pola durasi hanya dapat berubah dengan mengganti instrumen."],
      ["Nada bergerak dari rendah ke tinggi.","Notasi do–mi–sol diganti do–fa–sol dalam durasi yang sama.","Lintasan nadanya berubah.","Perubahan itu hanya mengubah kecepatan."],
      ["Warna bunyi membedakan sumber suara.","Seruling dan biola bermain pada nada, durasi, dan kekuatan sama.","Keduanya masih dapat dibedakan melalui karakter bunyi.","Nada sama selalu menghapus perbedaan suara."]
    ], ["Uji apakah pendengar membedakan warna bunyi dua alat.","Samakan nada dan durasi","Rekam kedua alat dengan kondisi sebanding","Bandingkan karakter suara pada rekaman","Gunakan nada berbeda lalu anggap perbedaan pasti dari alat.","Nada dan durasi harus dikendalikan agar perbandingan menjawab pertanyaan."]],
    ["722", [
      ["Kecepatan ketukan berubah.","Lagu yang sama dimainkan dari 72 menjadi 96 ketuk per menit.","Ketukan menjadi lebih cepat.","Nada dasar pasti menjadi lebih tinggi."],
      ["Kekuatan bunyi berubah.","Vokalis menyanyi semakin lembut pada ketukan tetap.","Volume berangsur menurun.","Ketukan pasti menjadi lambat."],
      ["Napas mengikuti kesatuan kalimat lagu.","Penyanyi kehabisan napas di tengah kata penting.","Tandai napas di batas frasa yang tepat.","Ambil napas sesuka hati di tengah kata."]
    ], ["Kelompok hendak memperbaiki jeda napas dalam satu bait.","Temukan penggalan makna dalam lirik","Tandai tempat napas dan coba nyanyikan","Dengarkan apakah kalimat tetap utuh","Tandai jeda tiap dua suku kata tanpa membaca lirik.","Makna kalimat membantu menentukan batas napas yang masuk akal."]],
    ["811", [
      ["Alat menjaga pola ketukan.","Tamborin menandai ketukan kedua dan keempat.","Fungsinya dalam aransemen ini menjaga pola ritmis.","Tamborin harus memainkan seluruh melodi utama."],
      ["Alat membawakan rangkaian nada utama.","Rekorder membawakan do–re–mi sementara instrumen lain mengiringi.","Pendengar mengikuti lagu utama dari rekorder.","Rekorder hanya menghitung ketukan diam."],
      ["Alat mengisi akor pengiring.","Gitar membunyikan akor C dan F di bawah nyanyian.","Akor menopang melodi secara harmonis.","Setiap pergantian akor berarti tempo bertambah."]
    ], ["Ansambel ingin menyesuaikan akor dengan melodi.","Dengarkan bagian melodi yang akan diiringi","Coba akor pada titik pergantian","Dengarkan kembali kesesuaian bunyi bersama","Nilai keselarasan hanya dari warna gitar.","Kecocokan harmoni terdengar dari hubungan akor dengan melodi."]],
    ["822", [
      ["Motif diulang tanpa perubahan.","Pola do–re–mi terdengar kembali dengan durasi sama.","Pendengar mengenali pengulangan motif.","Setiap pengulangan menghasilkan motif yang berlawanan."],
      ["Motif diubah tetapi cirinya masih dikenali.","Tiga nada pembuka tetap, tetapi panjang nada terakhir digandakan.","Perubahan durasi menghasilkan variasi.","Motif tidak boleh lagi dikenali sebagai kerabat pola awal."],
      ["Bagian baru mempertegas perbedaan.","Sesudah bagian A tenang, bagian B memakai aksen pendek dan kuat.","Peralihan membangun perbedaan antarbagiannya.","Seluruh bagian mempertahankan karakter bunyi identik."]
    ], ["Pemain membuat variasi dari motif awal lalu mengujinya.","Mainkan dan catat motif asal","Ubah salah satu unsurnya dan mainkan","Bandingkan unsur yang tetap serta yang berubah","Bandingkan dengan motif asal yang belum pernah ditetapkan.","Patokan asal diperlukan agar perubahan dapat dikenali."]],
    ["911", [
      ["Orang yang mengetahui tradisi memberi keterangan.","Pemain senior menjelaskan kapan lagu panen biasanya dibawakan.","Catat keterangannya dengan izin dan konteks.","Anggap satu jawaban mencakup semua daerah."],
      ["Makna musik bergantung pada kegiatan dan masyarakat.","Lagu terdengar berbeda fungsinya saat upacara dibanding saat latihan panggung.","Dokumentasikan tempat, tujuan, dan peserta.","Judul lagu saja cukup menjelaskan setiap penggunaannya."],
      ["Sumber dan kontributor disebut dalam dokumentasi.","Video berisi permainan kelompok desa dan penjelasan sesepuh.","Cantumkan nama sesuai kesepakatan mereka.","Nama pengunggah menggantikan semua kredit pelaku."]
    ], ["Tim akan menerbitkan cuplikan wawancara pemain musik.","Sepakati izin dan cara menyebut narasumber","Rekam bagian yang disepakati","Terbitkan cuplikan sesuai izin dan kredit","Sebarkan dahulu lalu tanyakan apakah pemain bersedia.","Izin menentukan bagian yang boleh direkam dan dibagikan."]],
    ["922", [
      ["Nada yang dinyanyikan selaras dengan nada sasaran.","Rekaman menunjukkan nada panjang perlahan turun di bawah nada acuan.","Latih mempertahankan tinggi nada tersebut.","Naikkan volume pengeras tanpa memeriksa nada."],
      ["Kuat bunyi antarbagian proporsional.","Irama drum menutup seluruh melodi vokal.","Atur tingkat bunyi agar melodi terdengar.","Tambahkan volume drum agar semua bagian lebih jelas."],
      ["Pemain mulai bersama pada tanda yang sama.","Tiga pemain masuk sebelum aba-aba pada birama keempat.","Latih menunggu tanda dan menghitung ketukan awal.","Ganti nada dasar untuk menyatukan waktu masuk."]
    ], ["Nilai keberhasilan latihan bagian masuk bersama.","Rekam percobaan pertama sebagai pembanding","Latih tanda masuk lalu rekam percobaan kedua","Bandingkan waktu masuk kedua rekaman","Nilai perbaikan dari kerasnya tepuk tangan saja.","Bukti yang sesuai ialah selisih waktu masuk antarpemain."]]
  ]);
  register("Seni Rupa", [
    ["711", [
      ["Garis memisahkan benda dari latarnya.","Siluet kendi sulit dikenali karena pinggirnya tertutup coretan.","Perjelas batas luar yang membentuk siluet.","Tambahkan pola pada latar tanpa memperhatikan tepi kendi."],
      ["Bagian dibandingkan terhadap keseluruhan.","Pada model, tutup botol seperempat lebar badan; gambar menunjukkan sama lebar.","Perkecil tutup sesuai perbandingan model.","Gelapkan badan botol untuk mengubah perbandingan lebarnya."],
      ["Garis berulang membentuk gelap terang.","Sisi kanan kubus lebih gelap daripada sisi atas.","Rapatkan guratan pada bidang kanan.","Ubah setiap sisi menjadi sama gelap."]
    ], ["Gambarkan rasio tinggi dua benda yang berdampingan.","Ukur tinggi relatif kedua model","Pindahkan perbandingan itu ke sketsa","Periksa kembali sketsa terhadap model","Tentukan tinggi dari banyaknya warna.","Perbandingan ukuran memerlukan acuan panjang yang konsisten."]],
    ["722", [
      ["Dua warna berbeda kuat sehingga satu tampak menonjol.","Tulisan kuning pucat tenggelam di atas kertas putih.","Perkuat perbedaan terang-gelap tulisan dan latar.","Pakai kuning yang lebih pucat lagi."],
      ["Bobot visual tersebar dalam bidang.","Semua benda besar memenuhi sudut kiri, kanan nyaris kosong.","Atur ulang bobot jika diinginkan kesan seimbang.","Semua benda harus selalu sama ukuran."],
      ["Pengulangan unsur mengarahkan mata.","Motif segitiga kecil muncul berkala di sepanjang pinggir kain.","Jarak dan ulangan membentuk irama.","Irama hanya muncul apabila ada bunyi."]
    ], ["Uji keterbacaan pasangan warna pada poster.","Buat contoh tulisan dengan dua pasangan warna","Amati dari jarak baca yang sama","Pilih pasangan yang lebih mudah dibaca","Bandingkan satu poster dari dekat dan satu dari seberang lapangan.","Jarak yang sama menjaga perbandingan keterbacaan tetap adil."]],
    ["811", [
      ["Bentuk yang menutupi sebagian bentuk lain tampak di depan.","Daun A menutup sebagian pot B dalam gambar.","Daun A dibaca lebih dekat.","Pot B pasti lebih kecil dalam kenyataan."],
      ["Garis sejajar yang menjauh tampak bertemu di titik hilang.","Dua tepi jalan pada sketsa makin sempit ke arah cakrawala.","Gunakan titik hilang untuk menata arah tepi.","Buat kedua tepi melebar terus ke kejauhan."],
      ["Peralihan terang ke gelap berlangsung bertahap.","Gambar bola tampak sebagai lingkaran datar dengan satu warna.","Bangun perubahan nilai untuk memberi kesan volume.","Ganti nama objek pada label agar tampak membulat."]
    ], ["Buat sketsa lorong satu titik hilang.","Tentukan horizon dan titik hilang","Arahkan garis kedalaman ke titik itu","Periksa keselarasan tepi objek terhadap garis bantu","Pindahkan titik hilang tiap kali menggambar sisi lorong yang searah.","Garis sejajar yang menjauh dalam arah sama menggunakan titik hilang yang konsisten."]],
    ["822", [
      ["Tingkat kepentingan informasi tampak dari ukurannya.","Tanggal lomba besar tetapi judul kegiatan terlalu kecil.","Atur ukuran sesuai informasi yang harus dibaca dahulu.","Besarkan semua unsur sama rata."],
      ["Gambar sederhana mewakili suatu pesan.","Petunjuk toilet memakai lambang yang dikenali dari jauh.","Uji apakah pengguna memahami gambar tanpa kalimat panjang.","Semakin rumit gambarnya, semakin pasti dipahami."],
      ["Area kosong memberi ruang di antara unsur.","Jadwal kegiatan rapat menempel pada semua sisi gambar.","Berikan jarak agar kelompok informasi mudah dibedakan.","Isi semua ruang kosong dengan ornamen baru."]
    ], ["Uji pesan utama poster kepada pembaca yang belum melihatnya.","Tunjukkan poster untuk waktu singkat","Minta pembaca menyebut pesan yang ia tangkap","Bandingkan tanggapan dengan tujuan poster","Beri tahu pesan yang diharapkan sebelum uji.","Petunjuk yang dibocorkan membuat uji keterbacaan kehilangan makna."]],
    ["911", [
      ["Potongan bahan ditempel di permukaan datar.","Siswa menyusun potongan kertas warna menjadi wajah di karton.","Kertas tempel membentuk citra dua dimensi.","Karya dibuat dengan menekan cetakan berulang."],
      ["Bagian menonjol pada acuan memindahkan tinta.","Bagian datar yang tinggi pada cap diberi tinta lalu ditekan ke kertas.","Area tinggi menghasilkan jejak cetak.","Bagian cekung otomatis memberi jejak yang sama."],
      ["Benda tiga dimensi dirangkai menjadi karya.","Botol bekas, kawat dan kayu disatukan menjadi bentuk burung.","Susunan benda nyata membentuk volume.","Karya itu semata gambar datar botol."]
    ], ["Uji hasil cap pada kertas sebelum mencetak edisi akhir.","Siapkan acuan dengan permukaan timbul","Beri tinta dan buat satu cetak coba","Periksa jejak untuk menentukan perbaikan","Nilai hasil cetakan semata dari gambar acuan yang belum diberi tinta.","Cetak coba memperlihatkan apa yang sungguh berpindah ke kertas."]],
    ["922", [
      ["Gagasan mengikat pilihan karya dalam pameran.","Kurator memilih karya tentang kehidupan di tepi sungai.","Pilih karya menurut hubungan dengan tema.","Pilih hanya karya terbesar tanpa melihat isinya."],
      ["Keterangan pendek mendampingi karya.","Pengunjung ingin tahu pembuat dan media sebuah cetakan.","Sediakan informasi tepat pada label terdekat.","Letakkan informasi semua karya tanpa penanda."],
      ["Rute memengaruhi cara pengunjung berjumpa dengan karya.","Pintu masuk tertutup kerumunan karena dua jalur saling memotong.","Coba alur yang mengurangi persilangan.","Tambah karya di titik paling sempit."]
    ], ["Rancang lintasan pameran yang dapat diuji sebelum dibuka.","Petakan ruang dan pintu yang tersedia","Susun karya dan coba lintasan pengunjung","Perbaiki titik sempit berdasarkan uji jalan","Simpulkan jalur lancar hanya dari jumlah karya.","Uji jalan menunjukkan hambatan yang sulit terlihat dari daftar karya."]]
  ]);
  register("Seni Tari", [
    ["711", [
      ["Gerak menggunakan arah dan jangkauan.","Penari merentangkan tangan lalu bergerak dari depan ke belakang.","Bandingkan jangkauan dan arah gerak.","Ukur hanya keras iringan."],
      ["Lama dan kecepatan gerak diatur.","Frasa empat ketuk kini dilakukan dalam dua ketuk dengan lintasan sama.","Frasa berlangsung lebih cepat.","Lintasan harus menjadi lebih lebar."],
      ["Kualitas gerak terasa kuat atau lembut.","Gerak mendorong dibawakan ringan lalu tegas pada ketukan sama.","Perubahan terutama pada penggunaan tenaga.","Perubahan pasti terjadi pada jumlah ketukan."]
    ], ["Kelompok ingin mengetahui pengaruh tenaga pada kesan gerak.","Pilih satu gerak dan tempo tetap","Lakukan dengan dua kualitas tenaga","Bandingkan kesan kedua penampilan","Ubah lintasan dan tempo sekaligus lalu nilai hanya tenaga.","Menjaga unsur lain tetap membantu mengenali akibat perubahan tenaga."]],
    ["722", [
      ["Penari berjajar pada satu deret.","Lima penari berdiri berdampingan menghadap depan.","Barisan terlihat sebagai satu garis mendatar.","Baris itu otomatis melingkari pusat."],
      ["Penari mengelilingi sebuah pusat.","Delapan penari berjarak hampir sama dari titik tengah.","Formasi menekankan pusat.","Semua penari harus berdiri dalam satu baris depan."],
      ["Formasi memanjang dari sudut depan ke sudut belakang yang berlawanan.","Penari pertama di kiri depan dan terakhir di kanan belakang, lainnya di antaranya.","Susunan membentuk garis serong.","Susunan pasti sejajar tepi depan panggung."]
    ], ["Pindahkan kelompok dari baris ke lingkaran dengan jarak aman.","Tandai posisi akhir masing-masing","Latih jalur perpindahan secara perlahan","Coba dengan iringan setelah jalur lancar","Langsung bergerak cepat tanpa mengetahui tujuan tiap penari.","Posisi dan lintasan perlu dikenal sebelum kecepatan dinaikkan."]],
    ["811", [
      ["Semua melakukan gerak yang sama pada ketukan sama.","Empat penari mengangkat tangan tepat di ketuk pertama.","Mereka melakukan bagian bersama-sama.","Gerak baru disebut bersama jika kostum sama."],
      ["Gerak sama dimulai bergiliran berselang ketukan.","A mulai pada ketuk 1, B pada 3 dan C pada 5 dengan frasa sama.","Jeda antarpemain membentuk masuk susul-menyusul.","Semua harus kembali mulai pada ketuk pertama."],
      ["Gerak seorang dijawab oleh gerak pemain lain.","Kelompok kiri memberi gerak sapaan, kelompok kanan membalas dengan gerak berbeda.","Tampak hubungan panggil dan jawab.","Perbedaan gerak otomatis berarti salah."]
    ], ["Ciptakan kanon dengan selang dua ketuk.","Sepakati satu frasa gerak","Tetapkan saat masuk setiap kelompok","Jalankan frasa memakai waktu masuk tersebut","Minta semua kelompok memulai tanpa jeda.","Kanon membutuhkan materi gerak yang dikenali dan waktu masuk berbeda."]],
    ["822", [
      ["Gerak menyampaikan maksud yang dapat dikenali.","Penari menangkupkan tangan sebagai salam dalam konteks karya.","Cari hubungan bentuk salam dengan pesan.","Anggap semua gerak itu hiasan tanpa maksud."],
      ["Gerak menonjolkan keindahan bentuk tanpa pesan khusus.","Putaran pergelangan diciptakan untuk pola visual, tanpa arti khusus dalam karya.","Nilai kualitas bentuk dan alirannya.","Tetapkan satu arti wajib tanpa dukungan pencipta."],
      ["Gerak sehari-hari diolah menjadi bentuk tari.","Gerak memetik daun diperpanjang dan diberi aksen.","Sumber gerak diolah untuk kebutuhan pertunjukan.","Gerak harus disalin persis seperti di kebun."]
    ], ["Olah gerak menampi menjadi frasa tari yang masih dikenali.","Amati ciri utama gerak menampi","Ubah jangkauan dan aksennya dalam latihan","Uji apakah ciri sumber masih terbaca","Hilangkan semua ciri sumber sebelum mengamatinya.","Ciri yang dipilih menjadi penghubung bentuk asal dan hasil olahan."]],
    ["911", [
      ["Pencipta mencoba berbagai kemungkinan gerak.","Kelompok menjajaki tiga cara menggambarkan hujan.","Mereka sedang mencari bahan gerak.","Semua alternatif langsung menjadi urutan final."],
      ["Gerak terpilih disusun menjadi karya utuh.","Empat motif terpilih ditempatkan dalam bagian awal, tengah, akhir.","Urutan membentuk struktur pertunjukan.","Penyusunan hanya berarti menambah penari."],
      ["Karya ditelaah agar dapat diperbaiki.","Penonton uji sulit memahami perpindahan antara tenang dan gaduh.","Tinjau peralihan yang dimaksud.","Abaikan umpan balik karena latihan selesai."]
    ], ["Buat koreografi dari tema perubahan cuaca.","Jajaki dan rekam beberapa motif cuaca","Pilih dan rangkai motif terpilih","Tampilkan uji lalu nilai keterbacaan tema","Pilih hasil yang terbaik sebelum ada alternatif.","Pilihan membutuhkan percobaan dan penilaian memerlukan karya yang sudah dirangkai."]],
    ["922", [
      ["Benda digunakan oleh penari selama gerak.","Kipas dibuka dan diarahkan mengikuti frasa.","Latih pengendalian kipas bersama gerak penari.","Kipas yang dipegang hanya berfungsi sebagai lampu."],
      ["Suara mendukung suasana dan waktu gerak.","Dentang memberi tanda perubahan formasi.","Dengarkan tanda sebelum berpindah.","Warna baju menggantikan tanda bunyi."],
      ["Pakaian mendukung peran dan keleluasaan gerak.","Lengan kostum menghambat putaran tangan saat latihan.","Sesuaikan potongan agar gerak tetap aman.","Pertahankan potongan meski menghalangi tangan."]
    ], ["Periksa kostum baru sebelum pertunjukan.","Kenakan kostum seperti saat pentas","Coba bagian dengan jangkauan terluas","Perbaiki bagian yang membatasi gerak","Nilai kelayakan hanya ketika kostum diletakkan di meja.","Keterbatasan kostum dapat muncul saat tubuh benar-benar bergerak."]]
  ]);
  register("Seni Teater", [
    ["711", [
      ["Kata terdengar jelas sampai akhir suku kata.","Penonton salah mendengar malam sebagai makan walau suara cukup keras.","Perjelas pembentukan bunyi kata.","Naikkan volume saja tanpa memperjelas bunyi."],
      ["Tubuh menyampaikan maksud tanpa kata.","Tokoh menahan langkah dan mengangkat telapak untuk menolak.","Gerak tangan dan tubuh memperlihatkan penolakan.","Makna hanya dapat disampaikan dialog panjang."],
      ["Posisi pemain diatur agar adegan terbaca.","Tokoh utama terus tertutup punggung pemain lain.","Atur letak dan arah hadap pemain.","Ganti seluruh cerita karena posisi tidak dapat diubah."]
    ], ["Periksa keterlihatan pemain dari kursi belakang.","Susun posisi untuk satu adegan","Mainkan adegan sementara pengamat duduk di belakang","Perbaiki posisi berdasarkan bagian yang tertutup","Nilai keterlihatan hanya dari tempat pemain berdiri.","Sudut pandang penonton diperlukan untuk menguji penempatan pemain."]],
    ["722", [
      ["Kalimat diucapkan tokoh kepada lawan main.","Dalam naskah, Rani berkata, “Tolong tunggu di sini.”","Kalimat perlu disampaikan sebagai ucapan tokoh.","Semua huruf dalam naskah dibacakan sebagai narasi."],
      ["Keterangan menunjukkan tindakan atau suasana.","Teks dalam kurung berbunyi “menunduk lama”.","Pemain menafsirkan tindakan dalam latihan.","Semua keterangan dalam kurung wajib diteriakkan."],
      ["Keinginan tokoh berbenturan.","Satu tokoh ingin menyimpan surat, temannya mendesak agar surat dikirim.","Perbedaan tujuan menggerakkan adegan.","Adanya dua tokoh sudah pasti menimbulkan benturan."]
    ], ["Telusuri konflik dari naskah pendek.","Temukan apa yang diinginkan tiap tokoh","Cari tindakan yang mempertemukan dua keinginan yang bertentangan","Jelaskan dampak benturan terhadap adegan","Sebut konflik hanya dari banyaknya tanda seru.","Konflik ditentukan oleh benturan kepentingan atau tujuan."]],
    ["811", [
      ["Tokoh mengejar suatu hasil.","Tokoh terus menemui guru agar temannya diizinkan ikut pentas.","Izin bagi teman adalah hasil yang dikejarnya.","Nama gurunya adalah tujuan tokoh."],
      ["Ada penghalang antara tokoh dan keinginannya.","Rani ingin pulang tetapi jembatan ditutup.","Penutupan jembatan menghalangi tindakan Rani.","Keinginan pulang itu sendiri adalah jembatan."],
      ["Ada alasan batin di balik tindakan.","Tokoh mengembalikan medali karena merasa kemenangannya tidak adil.","Perasaan tentang keadilan menjelaskan tindakannya.","Medali yang mengilap membuktikan alasan batinnya."]
    ], ["Bangun pilihan akting berdasarkan tindakan tokoh di naskah.","Baca tindakan dan ucapannya pada adegan","Simpulkan tujuan serta hambatan dari bukti","Coba pilihan gerak dan suara yang sesuai","Pilih ekspresi acak lalu abaikan tindakan dalam teks.","Pilihan akting dapat diuji terhadap tujuan dan keadaan tokoh."]],
    ["822", [
      ["Pemain memperkenalkan ide situasi kepada rekannya.","Bima berkata, “Kereta kita berangkat satu menit lagi!”","Kalimat Bima membuka keadaan yang dapat dimainkan.","Bima sudah menetapkan semua akhir cerita."],
      ["Rekan mengakui situasi yang baru ditawarkan.","Sita membalas, “Benar, dan tiketku masih di loket.”","Balasan mempertahankan keadaan kereta yang akan pergi.","Sita wajib mengulangi persis kalimat Bima."],
      ["Pemain menambahkan konsekuensi pada keadaan yang diterima.","Tokoh lain menawarkan mengantar tiket sebelum pintu tertutup.","Tawaran menambah tindakan baru yang berkaitan.","Tambahan harus membatalkan semua kejadian sebelumnya."]
    ], ["Bangun improvisasi bersama dari satu keadaan.","Pemain pertama menawarkan keadaan","Rekan menanggapi dengan mengakui keadaan itu","Tambahkan tindakan yang mengembangkan kelanjutannya","Bantah semua keadaan yang diberikan agar adegan maju.","Tindakan bersama membutuhkan keadaan yang dapat diterima kedua pemain."]],
    ["911", [
      ["Pencahayaan mengarahkan perhatian.","Lampu menyisakan sorot hanya pada pemain yang membaca surat.","Fokus mata tertuju pada pembaca.","Kesan itu hanya berasal dari tinggi panggung."],
      ["Efek suara memberi petunjuk kejadian.","Suara hujan terdengar sebelum tokoh membuka payung.","Efek menandai keadaan yang ditanggapi tokoh.","Penonton harus melihat hujan sungguhan."],
      ["Penataan benda memberi ruang tindakan.","Meja besar menutup jalan keluar yang dipakai pemeran.","Ubah susunan agar jalur pemain tersedia.","Tambahkan perabot pada jalur yang sudah tertutup."]
    ], ["Uji isyarat suara yang harus tepat setelah pintu terbuka.","Tentukan tindakan pembuka pintu sebagai tanda","Latih operator memainkan suara sesudah tanda itu","Periksa ketepatan melalui rekaman adegan","Jalankan efek menurut dugaan tanpa memperhatikan tanda.","Isyarat teknis memerlukan peristiwa pemicu yang disepakati."]],
    ["922", [
      ["Pemain bersama-sama mengenali teks sebelum pementasan.","Pada pertemuan pertama tim duduk membaca seluruh dialog.","Tim mempelajari alur dan peran melalui teks.","Tim sudah menguji seluruh tata cahaya pertunjukan."],
      ["Latihan menyerupai kondisi pertunjukan lengkap.","Pemain berkostum menjalankan lakon dengan operator suara dan cahaya.","Tim memeriksa keterpaduan sebelum pentas.","Latihan itu hanya untuk menghafal nama tokoh."],
      ["Tanggapan spesifik membantu perbaikan.","Pengamat berkata, “Kalimat terakhir tertutup suara langkah.”","Catatan mengarahkan perbaikan pada momen tertentu.","Komentar hanya berguna jika berisi pujian."]
    ], ["Tindak lanjuti catatan bahwa dialog tertutup efek.","Tentukan bagian dialog dan efek yang bertabrakan","Sesuaikan waktu atau tingkat bunyi lalu ulangi","Minta pengamat memeriksa keterdengaran hasilnya","Nyatakan masalah selesai sebelum mencoba perubahan.","Perbaikan perlu diuji pada bagian yang sebelumnya bermasalah."]]
  ]);
  register("Prakarya Budi Daya", [
    ["711", [
      ["Daun membutuhkan sinar untuk membuat makanan.","Satu rak bibit terus tertutup kardus sementara airnya cukup.","Periksa apakah tanaman menerima cahaya yang sesuai.","Tambah air saja sebagai pengganti cahaya."],
      ["Akar menyerap cairan dari media.","Media dalam pot kering sementara pot pembanding masih lembap.","Periksa kebutuhan penyiraman sebelum menambah air.","Semua pot harus disiram sama banyak tanpa melihat media."],
      ["Air berlebih perlu jalan keluar.","Air menggenang berhari-hari di pot tanpa lubang.","Perbaiki jalan keluar air.","Tutup semua lubang sehingga tanah selalu penuh air."]
    ], ["Bandingkan dua pot untuk menguji pengaruh saluran keluar air.","Siapkan pot sebanding dengan saluran berbeda","Berikan volume air yang sama","Catat lama genangan dan bandingkan","Siram satu pot dua kali lebih banyak lalu simpulkan dari salurannya.","Volume air perlu sama bila yang diuji adalah saluran keluar."]],
    ["722", [
      ["Benih diperiksa sebelum ditanam.","Benih utuh dipisahkan dari yang retak dan rusak.","Gunakan benih yang sesuai kriteria untuk percobaan.","Anggap kerusakan benih tidak perlu dicatat."],
      ["Benih mulai tumbuh di tempat awal yang terkendali.","Biji ditempatkan pada baki dengan media dan kelembapan sesuai.","Pantau kemunculan kecambah di baki.","Tunggu hasil panen tanpa memantau pertumbuhan awal."],
      ["Bibit siap dipindahkan ke tempat tumbuh berikutnya.","Bibit berdaun sejati dan berakar baik mulai memenuhi baki.","Pindahkan dengan hati-hati sesuai kebutuhan jenisnya.","Tarik batang sekuatnya agar pekerjaan cepat."]
    ], ["Susun pekerjaan pembibitan dari benih hingga bedeng.","Pilih benih yang layak","Semaikan dan rawat hingga bibit siap","Pindahkan bibit siap ke bedeng","Pindahkan bibit sebelum benih berkecambah.","Tahap pindah memerlukan bibit yang sudah terbentuk."]],
    ["811", [
      ["Tanaman memerlukan ruang tumbuh.","Tanaman yang sangat rapat saling menutupi daunnya.","Atur jarak sesuai ukuran tanaman dewasa.","Rapatkan lagi agar seluruh daun berebut cahaya."],
      ["Tanaman pengganggu bersaing memakai sumber daya.","Rumput tumbuh lebat di sekitar sayur muda.","Singkirkan gulma dengan menjaga akar sayur.","Cabut semua tumbuhan termasuk sayur yang dipelihara."],
      ["Lapisan penutup membantu melindungi permukaan tanah.","Jerami diletakkan di permukaan bedeng dengan ruang di sekitar batang.","Amati kelembapan tanah di bawah penutup.","Timbun seluruh batang dan daun hingga tertutup."]
    ], ["Uji manfaat mulsa pada kelembapan tanah.","Pilih dua petak serupa dan beri mulsa pada satu petak","Siram sama banyak lalu ukur keduanya pada waktu sama","Bandingkan kelembapan hasil ukur","Ukur satu petak setelah hujan dan satu ketika kering.","Perlakuan selain mulsa perlu dibuat sebanding."]],
    ["822", [
      ["Perubahan yang tampak menjadi petunjuk awal.","Tiga daun berlubang tetapi penyebabnya belum diamati.","Catat bentuk kerusakan tanpa langsung memastikan penyebab.","Lubang membuktikan satu jenis serangga tertentu."],
      ["Pengamatan diulang menurut jadwal.","Setiap dua hari siswa menghitung daun yang baru rusak.","Gunakan seri catatan untuk melihat kecenderungan.","Satu foto akhir sama dengan rangkaian catatan bertanggal."],
      ["Penghalang atau pengambilan langsung membantu melindungi tanaman.","Jaring dipasang agar hewan tertentu tidak menjangkau bibit.","Periksa kondisi jaring dan perubahan kerusakan.","Anggap jaring baru selalu bekerja tanpa pemantauan."]
    ], ["Periksa apakah jaring mengurangi kerusakan daun.","Catat kerusakan awal pada petak sebanding","Pasang jaring pada petak uji dan pantau keduanya","Bandingkan penambahan kerusakan","Hitung semua lubang lama sebagai kerusakan baru.","Perubahan setelah pemasangan lebih relevan daripada jumlah lubang lama saja."]],
    ["911", [
      ["Kematangan hasil menentukan kesiapan dipetik.","Dua tomat seukuran berbeda warna dan kekerasannya.","Periksa ciri kematangan sesuai tujuan pemakaian.","Ukuran sama selalu berarti matang sama."],
      ["Hasil dipilah berdasarkan kondisi.","Hasil panen utuh dipisahkan dari yang memar.","Cegah hasil memar menurunkan mutu kelompok baik.","Campur semua hasil agar kondisi tidak tampak."],
      ["Wadah mencegah kerusakan setelah panen.","Daun mudah remuk dalam tumpukan tinggi di karung.","Pilih wadah yang mengurangi tekanan dan menjaga kondisi hasil.","Padatkan tumpukan sampai wadah penuh sesak."]
    ], ["Siapkan hasil panen agar siap dikirim.","Panen hasil yang memenuhi ciri siap","Pilah menurut kondisi dan mutu","Kemas kelompok terpilih sesuai kebutuhannya","Tutup kemasan tanpa memeriksa hasil yang memar.","Pemilahan sebelum pengemasan membantu mencegah kerusakan tersembunyi."]],
    ["922", [
      ["Pengeluaran untuk menjalankan produksi dicatat.","Kelompok membayar benih Rp25.000 dan media Rp15.000.","Dua biaya tersebut berjumlah Rp40.000.","Jumlah itu otomatis merupakan pendapatan."],
      ["Uang penjualan sebelum dikurangi biaya.","Dua belas ikat sayur terjual masing-masing Rp4.000.","Penjualan kotor berjumlah Rp48.000.","Rp48.000 selalu sama dengan laba bersih."],
      ["Selisih penerimaan dan biaya total.","Penerimaan Rp60.000 dan biaya total Rp45.000.","Keuntungannya Rp15.000.","Keuntungannya Rp105.000."]
    ], ["Nilai usaha sayur dari catatan satu periode.","Jumlahkan penerimaan dan biaya secara terpisah","Kurangkan total biaya dari penerimaan","Gunakan hasilnya untuk menilai surplus atau rugi","Hitung seluruh uang masuk sebagai laba.","Laba baru diketahui setelah biaya periode yang sama diperhitungkan."]]
  ]);
  register("Prakarya Kerajinan", [
    ["711", [
      ["Bahan dapat dibengkokkan tanpa mudah patah.","Dua strip diuji pada lengkungan sama, hanya satu tetap utuh.","Pilih strip utuh bila produk memerlukan lengkung tersebut.","Pilih strip yang retak karena pasti paling lentur."],
      ["Permukaan memberi kesan kasar atau halus.","Pegangan terasa licin ketika disentuh.","Pertimbangkan permukaan yang lebih mudah digenggam.","Warna gelap dengan sendirinya memberi cengkeraman."],
      ["Bahan menyerap cairan dengan kemampuan berbeda.","Tetes air cepat masuk pada kain A dan bertahan di permukaan kain B.","Untuk menyerap tumpahan, kain A lebih menjanjikan.","Kain B lebih menyerap karena tetesnya lebih lama tampak."]
    ], ["Uji daya serap dua bahan secara sebanding.","Siapkan sampel berukuran sama","Teteskan air dengan volume sama dan amati","Bandingkan air yang diserap dalam waktu yang sama","Gunakan tiga tetes pada A dan satu tetes pada B.","Jumlah air, waktu, dan ukuran bahan memengaruhi perbandingan."]],
    ["722", [
      ["Pita disilangkan atas-bawah.","Satu baris bilah disisipkan bergantian melewati bilah tegak.","Persilangan membentuk bidang anyaman.","Semua bilah cukup diletakkan sejajar."],
      ["Bahan panjang mengitari inti.","Pita melingkari batang berulang dengan tegangan seragam.","Periksa kerapatan tiap putaran.","Tarik salah satu ujung bebas tanpa mengelilingi inti."],
      ["Tali diikat untuk mengunci hubungan.","Dua ujung tali pada gelang mudah lepas.","Pilih dan uji ikatan yang sesuai.","Menambah warna saja pasti menguatkan sambungan."]
    ], ["Buat gelang lilit yang ujungnya dikunci.","Siapkan inti dan tahan ujung awal","Lilitkan bahan sampai panjang sasaran","Kunci ujung dan uji apakah lilitan bergeser","Uji kestabilan akhir sebelum lilitan selesai.","Ujung terkunci diperlukan untuk menilai kestabilan gelang jadi."]],
    ["811", [
      ["Benda dirancang memenuhi kegunaan tertentu.","Rak cantik miring saat menampung buku sasaran.","Uji kemampuan rak menahan buku yang dimaksud.","Keindahan menjamin fungsi menahan beban."],
      ["Bentuk disesuaikan dengan kenyamanan pemakai.","Gagang cangkir terlalu sempit untuk jari pengguna sasaran.","Uji ulang ukuran gagang dengan pemakai.","Nilai kenyamanan hanya dari foto."],
      ["Keindahan dipertimbangkan dalam bentuk dan hiasan.","Dua kotak sama kuat memiliki susunan motif berbeda.","Bandingkan keselarasan visual tiap rancangan.","Motif terpadat selalu paling sesuai."]
    ], ["Perbaiki ukuran gagang berdasarkan pengalaman pengguna.","Amati cara pengguna menggenggam contoh","Sesuaikan ukuran dan buat purwarupa","Uji kembali kenyamanan gagang baru","Tetapkan nyaman hanya dari nama produknya.","Ukuran yang dianggap nyaman perlu diperiksa pada pemakai sasaran."]],
    ["822", [
      ["Pembuat menelusuri asal gagasan motif.","Perancang mempelajari bentuk khas tenun daerah dan bertanya kepada perajinnya.","Catat asal dan makna yang disampaikan perajin.","Hapus asal motif supaya terlihat sepenuhnya baru."],
      ["Bentuk asal disederhanakan atau digayakan.","Bentuk daun diolah menjadi garis lengkung yang masih dikenali.","Pertahankan ciri penting sambil mengolah bentuk.","Perubahan sah hanya jika semua ciri hilang."],
      ["Satuan motif diulang teratur.","Cap bunga dipasang tiap empat sentimeter.","Jarak yang diulang membentuk pola visual.","Satu cap tanpa pengulangan membentuk deret teratur."]
    ], ["Kembangkan pola dari bentuk tumbuhan daerah.","Amati dan catat ciri bentuk sumber","Buat satuan motif olahan dari ciri itu","Ulangi satuan untuk menilai pola","Sebut pola sebagai motif tradisional asli tanpa memeriksa asal.","Pengembangan baru perlu dibedakan dari sumber yang menginspirasinya."]],
    ["911", [
      ["Gambaran awal menjelaskan rencana.","Dua alternatif kotak dituangkan di kertas dengan ukuran.","Bandingkan alternatif sebelum membuat model.","Gambar awal langsung membuktikan kekuatan kotak."],
      ["Model awal membantu menguji gagasan.","Satu kotak contoh diisi benda sasaran untuk melihat kecocokan.","Uji model sebelum memperbanyak produk.","Satu gambar cukup menggantikan semua uji pakai."],
      ["Rancangan diperbaiki berdasarkan temuan.","Setelah uji, penutup diperlebar agar tidak macet.","Catat perubahan dan uji ulang.","Perubahan otomatis berhasil sebelum dicoba."]
    ], ["Kembangkan penutup kotak dari rancangan ke perbaikan.","Buat sketsa ukuran penutup","Buat contoh dan uji buka-tutup","Revisi ukuran sesuai hasil uji","Produksi semua kotak sebelum memeriksa penutup.","Uji contoh mengungkap masalah yang sebaiknya diperbaiki sebelum produksi."]],
    ["922", [
      ["Hasil diperiksa terhadap kriteria.","Dari 20 dompet, dua ritsleting macet.","Pisahkan dua produk untuk diperbaiki dan diuji ulang.","Masukkan semua ke kelompok lolos karena bentuk sama."],
      ["Kemasan melindungi benda saat dibawa.","Keramik pecah ketika bergerak bebas di dalam dus.","Batasi gerak dengan pelindung yang sesuai.","Tempel gambar keramik lebih besar tanpa mengubah pelindung."],
      ["Keterangan membantu pengguna memahami barang.","Pembeli ingin tahu bahan dan cara merawat tas.","Tulis keterangan yang sesuai bahan tas.","Gunakan klaim tahan segala kondisi tanpa pengujian."]
    ], ["Uji kemasan untuk benda rapuh.","Tentukan kondisi pengiriman yang disimulasikan","Uji contoh dalam kemasan dengan kondisi itu","Periksa kerusakan untuk memperbaiki desain","Nilai perlindungan hanya dari cetakan pada kemasan.","Perlindungan benda perlu dibuktikan dengan kondisi uji yang relevan."]]
  ]);
  register("Prakarya Pengolahan", [
    ["711", [
      ["Bagian pangan berupa biji keluarga rumput.","Beras dan jagung menjadi bahan dasar bubur.","Keduanya termasuk kelompok serealia.","Keduanya termasuk umbi karena dimasak hingga lunak."],
      ["Cadangan makanan tumbuhan berada pada bagian yang membesar.","Singkong dikupas untuk membuat kudapan.","Bahan asalnya tergolong umbi akar.","Singkong adalah biji hanya karena dapat digiling."],
      ["Biji tanaman polong digunakan sebagai bahan pangan.","Kacang hijau direndam sebelum dibuat bubur.","Bahan ini berasal dari kelompok kacang-kacangan.","Semua bahan berbentuk kecil adalah serealia."]
    ], ["Susun katalog bahan menurut kelompok tumbuhannya.","Identifikasi nama dan bagian tanaman yang digunakan","Kelompokkan bahan menurut cirinya","Periksa contoh yang meragukan pada rujukan sebelum katalog terbit","Kelompokkan semata dari warna hidangan jadi.","Pengolahan dapat mengubah warna tanpa mengubah kelompok asal bahan."]],
    ["722", [
      ["Bahan berada di dalam air panas.","Kentang dimasukkan ke dalam air mendidih hingga matang.","Air menyentuh bahan saat memindahkan panas.","Kentang hanya menerima panas dari uap tanpa kontak air."],
      ["Bahan dipanaskan oleh uap.","Kue diletakkan di rak di atas air yang mendidih.","Pertahankan jarak kue dari air.","Seluruh kue harus terendam."],
      ["Panas dari ruang oven memasak bahan.","Roti diletakkan pada loyang di dalam oven panas.","Panas oven membantu pembentukan permukaan roti.","Roti harus dimasukkan ke dalam air mendidih di oven."]
    ], ["Susun penggunaan kukusan untuk bahan yang tidak boleh terendam.","Siapkan air dan rak di atas permukaan air","Setelah uap tersedia letakkan bahan pada rak","Periksa kematangan setelah waktu yang sesuai","Rendam rak dan bahan di dalam air panas.","Pemisahan bahan dari air membedakan pengukusan dan perebusan."]],
    ["811", [
      ["Kotoran pada permukaan dibersihkan sebelum penggunaan.","Meja masih memiliki sisa bahan dari kegiatan sebelumnya.","Bersihkan permukaan sesuai prosedur sebelum digunakan.","Tutup sisa kotoran dengan alat saji."],
      ["Peralatan untuk bahan mentah dipisah dari bahan siap santap.","Pisau bekas mengolah bahan mentah hendak dipakai untuk buah siap santap.","Gunakan alat bersih yang sesuai untuk buah.","Lap pisau dengan tangan lalu langsung pakai."],
      ["Wadah melindungi pangan dari paparan luar.","Kudapan menunggu dibagikan di ruang yang ramai.","Simpan tertutup dalam kondisi yang sesuai pangan.","Biarkan terbuka sepanjang hari supaya mudah dilihat."]
    ], ["Siapkan area sebelum mengiris buah siap santap.","Bersihkan tangan dan permukaan kerja","Pilih alat bersih yang terpisah dari bahan mentah","Gunakan alat itu lalu lindungi hasil siap santap","Letakkan buah yang telah diiris pada talenan mentah.","Pemisahan dan kebersihan mengurangi perpindahan kotoran ke pangan siap santap."]],
    ["822", [
      ["Banyak porsi baru dibagi banyak porsi asal.","Resep 4 porsi memerlukan 300 g tepung dan akan dibuat 10 porsi.","Kalikan 300 g dengan 10/4 menjadi 750 g.","Tambahkan 6 g karena ada 6 porsi tambahan."],
      ["Satuan diubah tanpa mengubah jumlah.","Timbangan memakai gram sedangkan kebutuhan tepung 0,35 kg.","Timbang 350 g.","Timbang 35 g."],
      ["Perbandingan bahan dijaga.","Campuran memakai santan dan air 2:3. Untuk 6 gelas santan, tentukan airnya.","Gunakan 9 gelas air agar rasio tetap.","Gunakan 7 gelas karena selisih awal satu gelas."]
    ], ["Sesuaikan resep 6 porsi menjadi 9 porsi.","Hitung faktor 9 dibagi 6","Kalikan setiap jumlah bahan dengan faktor tersebut","Samakan satuan sebelum menimbang hasil hitungan","Kalikan hanya bahan yang paling mahal.","Untuk menjaga perbandingan, seluruh bahan terukur dikalikan faktor yang sama."]],
    ["911", [
      ["Bau menjadi salah satu ciri yang diamati.","Panel membandingkan wangi dua olahan jahe.","Catat penilaian bau dalam kondisi sebanding.","Kerenyahan dapat dipastikan dari bau saja."],
      ["Sifat bahan terasa ketika disentuh atau dikunyah.","Keripik A patah renyah, B mudah melentur.","Catat perbedaan ciri fisik keripik.","Keduanya pasti sama tekstur karena rasa bumbunya sama."],
      ["Kesukaan diuji pada pemakai sasaran.","Dari 20 pencicip sasaran, 14 memilih produk B.","B lebih banyak disukai pada kelompok uji itu.","Semua konsumen di Indonesia pasti memilih B."]
    ], ["Bandingkan kesukaan pada dua varian dengan pengaruh merek diperkecil.","Siapkan contoh sebanding dan kode netral","Minta pencicip menilai dengan kriteria sama","Rekap tanggapan menurut kode sampel","Beri tahu varian unggulan sebelum penilaian.","Kode netral mengurangi pengaruh harapan terhadap penilaian."]],
    ["922", [
      ["Biaya produksi dibagi jumlah hasil layak.","Biaya Rp90.000 menghasilkan 30 bungkus layak jual.","Biaya rata-rata Rp3.000 per bungkus.","Biaya per bungkus Rp90.000."],
      ["Keterangan bungkus menjelaskan produk.","Pembeli ingin mengetahui bahan dalam kudapan campur.","Cantumkan daftar bahan berdasarkan isi sebenarnya.","Ganti daftar bahan dengan slogan paling sehat."],
      ["Sisa bahan dicegah sejak perencanaan.","Kantin membuang banyak porsi setiap Jumat.","Sesuaikan jumlah produksi dengan catatan permintaan.","Tambah produksi agar sisa terlihat kecil sebagai persentase."]
    ], ["Tentukan biaya per unit yang layak jual.","Jumlahkan biaya untuk satu produksi","Pasangkan total biaya itu dengan jumlah unit layak jual dari produksi yang sama","Bagi biaya dengan jumlah unit layak jual","Gunakan jumlah unit rencana meski sebagian gagal.","Pembagi yang tepat ialah unit layak dari periode biaya yang sama."]]
  ]);
  register("Prakarya Rekayasa", [
    ["711", [
      ["Masalah dilihat dari pengalaman pemakai.","Murid yang membawa banyak buku sulit membuka laci dengan satu tangan.","Catat kesulitan pengguna sebagai dasar rancangan.","Anggap warna laci pasti akar masalah."],
      ["Syarat terukur menyatakan kapan rancangan berhasil.","Kotak dinyatakan berhasil bila memuat delapan buku tanpa berubah bentuk.","Uji dengan delapan buku sesuai syarat.","Nyatakan berhasil karena nama produknya kotak kuat."],
      ["Batas membatasi pilihan rancangan.","Bahan yang tersedia dua lembar karton dan waktu satu jam.","Pilih desain yang mungkin dibuat dengan batas itu.","Rencanakan bahan tak terbatas tanpa meninjau ketersediaan."]
    ], ["Rancang tempat simpan berdasarkan permintaan pengguna.","Tanyakan benda dan cara pemakaiannya","Rumuskan kriteria terukur dari kebutuhan","Pilih rancangan yang memenuhi kriteria serta batas","Tentukan ukuran tanpa tahu benda yang disimpan.","Kebutuhan benda dan pengguna mendasari ukuran serta kriteria."]],
    ["722", [
      ["Susunan batang membentuk penopang.","Model segiempat berubah bentuk saat didorong; ditambah pengaku diagonal.","Bandingkan kekakuan rangka sebelum dan sesudah pengaku.","Warna batang menentukan perubahan bentuk."],
      ["Dua bagian disatukan di suatu titik.","Jembatan model gagal karena titik pertemuan dua bilah terlepas.","Periksa cara bilah terikat atau direkatkan.","Ganti seluruh warna jembatan untuk memperbaiki ikatan."],
      ["Bidang tumpuan membantu kestabilan.","Menara model tinggi berdiri pada kaki yang sangat sempit.","Uji pengaruh memperlebar tumpuan.","Tambahkan massa di puncak sebagai satu-satunya pilihan."]
    ], ["Uji pengaruh lebar alas model pada kestabilan.","Siapkan dua model sama kecuali alas","Beri gangguan sebanding pada keduanya","Bandingkan kecenderungan terguling","Gunakan tinggi, massa, dan gangguan berbeda sekaligus.","Mengubah hanya lebar alas membantu menjelaskan hasil."]],
    ["811", [
      ["Batang berputar pada titik tumpu.","Pengungkit model memiliki pegangan lebih panjang dari sisi beban.","Periksa pengaruh jarak gaya dari titik tumpu.","Letak titik tumpu tidak berpengaruh pada pengungkit."],
      ["Tali bergerak melalui roda beralur.","Katrol tetap memungkinkan siswa menarik tali ke bawah untuk menaikkan benda ringan.","Katrol tetap mengubah arah tarikan.","Satu katrol tetap ideal selalu mengurangi berat menjadi setengah."],
      ["Roda bergigi memindahkan putaran.","Dua roda gigi luar bersentuhan langsung.","Roda kedua berputar berlawanan arah dari yang pertama.","Keduanya pasti berputar searah."]
    ], ["Uji pengaruh panjang lengan pada tuas model.","Tetapkan beban dan posisi titik tumpu","Ubah jarak titik gaya lalu ukur gaya yang diperlukan","Bandingkan hasil tiap jarak","Ganti sekaligus berat beban setiap kali mengubah jarak.","Beban tetap memudahkan penilaian pengaruh panjang lengan."]],
    ["822", [
      ["Informasi lingkungan masuk ke sistem.","Sensor cahaya mendeteksi ruang menjadi gelap.","Bacaan sensor menjadi bahan keputusan.","Sensor sendiri adalah lampu keluaran."],
      ["Sistem mengolah bacaan menurut aturan.","Pengendali membandingkan bacaan cahaya dengan ambang.","Perbandingan menentukan perintah berikutnya.","Nilai ambang hanya hiasan pada diagram."],
      ["Komponen menjalankan perintah hasil pengolahan.","Lampu model menyala sesudah pengendali memberi sinyal.","Nyala lampu merupakan respons sistem.","Nyala lampu merupakan angka yang dibaca sensor sebelum keputusan."]
    ], ["Telusuri kerja lampu model otomatis ketika gelap.","Sensor memberikan nilai cahaya","Pengendali membandingkan nilai dengan ambang","Lampu merespons perintah pengendali","Nyalakan lampu karena dugaan tanpa membaca sensor dalam sistem ini.","Sistem otomatis yang dirancang mendasarkan perintah pada masukan terukur."]],
    ["911", [
      ["Kemampuan menahan beban diuji terukur.","Rak model diberi beban ringan bertahap dan lendutan dicatat.","Bandingkan lendutan dengan kriteria.","Nilai kekuatan hanya dari warna bahan."],
      ["Cara pemakai berinteraksi diamati.","Dua siswa mencoba membuka pengunci model dengan satu tangan.","Catat keberhasilan dan kesulitan tugas.","Abaikan pengguna karena pengunci tampak rapi."],
      ["Dua rancangan diuji dalam kondisi sebanding.","Rangka A dan B diberi beban sama pada titik sama.","Bandingkan hasil untuk perbedaan rancangan.","Letakkan beban A di tengah dan B di ujung lalu abaikan perbedaan."]
    ], ["Uji apakah revisi rak model mengurangi lendutan.","Catat lendutan model awal pada beban tertentu","Uji model revisi pada beban dan posisi sama","Bandingkan kedua hasil","Bandingkan model awal kosong dengan model revisi terisi.","Kondisi sama diperlukan untuk menilai pengaruh revisi."]],
    ["922", [
      ["Gambar menunjukkan hubungan antarbagian.","Tim menggambar panah dari tombol melalui pengendali ke lampu.","Panah menjelaskan arah hubungan sistem.","Panah hanya menunjukkan ukuran fisik perangkat."],
      ["Perubahan desain dicatat bersama alasannya.","Versi kedua punya pengunci lebih lebar setelah uji versi pertama.","Catat perubahan dan hasil ujinya.","Hapus catatan versi awal agar dokumen selalu singkat."],
      ["Langkah pemakaian membantu pengguna menjalankan produk.","Pengguna baru kesulitan mengetahui kapan laci terkunci.","Tambahkan langkah dan tanda keberhasilan yang dapat diperiksa.","Tulis produk mudah tanpa menjelaskan caranya."]
    ], ["Periksa petunjuk penggunaan pada pemakai baru.","Berikan petunjuk dan model yang sesuai versinya","Amati bagian yang membingungkan ketika dicoba","Revisi petunjuk berdasarkan kesulitan nyata","Jelaskan lisan semua langkah sebelum menguji apakah petunjuk mandiri jelas.","Uji mandiri menunjukkan informasi yang masih kurang dalam petunjuk tertulis."]]
  ]);
  register("Pendidikan Jasmani, Olahraga, dan Kesehatan", [
    ["711", [
      ["Bola diarahkan ke rekan.","Pembawa bola melihat satu rekan terbuka dan satu dijaga rapat.","Kirim bola ke ruang yang dapat dijangkau rekan terbuka.","Kirim selalu ke pemain terdekat meski jalurnya tertutup."],
      ["Pemain tanpa bola membuka jalur.","Dua pemain menyerang berdiri tepat di belakang penjaga.","Bergerak menyamping untuk menyediakan pilihan kepada pembawa bola.","Tetap bersembunyi tepat di belakang lawan."],
      ["Pemain bertahan melindungi area.","Dua penjaga mengejar pembawa bola sehingga sisi jauh kosong.","Bagi area yang perlu dijaga sambil memantau bola.","Semua penjaga wajib mengejar satu pemain yang sama."]
    ], ["Tim hendak mengevaluasi strategi membuka jalur umpan.","Amati situasi ketika jalur masih tertutup","Coba gerak tanpa bola untuk membuka sudut","Tinjau apakah umpan berikutnya lebih mudah diterima","Nilai dukungan hanya dari jumlah gol akhir.","Ketersediaan jalur umpan lebih langsung menunjukkan keberhasilan dukungan."]],
    ["722", [
      ["Pusat tubuh berpindah tempat.","Siswa melompat dari tanda A dan mendarat di tanda B.","Perpindahan lokasi merupakan ciri gerak ini.","Gerak berpindah hanya dapat terjadi ketika berlari."],
      ["Tubuh bergerak dengan tumpuan tetap.","Siswa berdiri pada satu tanda lalu memutar badan tanpa melangkah.","Putaran ini dilakukan di tempat.","Setiap gerak lengan berarti tubuh berpindah lokasi."],
      ["Gerak mengendalikan benda.","Siswa menangkap bola ringan dengan kedua tangan.","Perhatikan pengendalian benda saat menerima bola.","Menangkap hanya dinilai dari jarak lari."]
    ], ["Susun kegiatan berurutan untuk berjalan ke tanda, berhenti, lalu menangkap bola di sana.","Berjalan menuju tanda","Berhenti seimbang di atas tanda","Tangkap bola ringan yang kemudian diumpankan","Lempar bola sebelum pasangan siap di tanda.","Pengirim menunggu penerima siap agar tangkapan berlangsung terkendali."]],
    ["811", [
      ["Jumlah sesi per periode dihitung.","Rara berlatih Senin, Rabu dan Jumat.","Jadwal menunjukkan tiga sesi dalam sepekan.","Tiga sesi berarti tiap latihan pasti tiga jam."],
      ["Lama satu sesi dicatat.","Latihan dimulai pukul 07.10 dan selesai pukul 07.35.","Sesi berlangsung 25 menit.","Durasi sesi adalah tiga kali seminggu."],
      ["Berat-ringannya usaha diperkirakan.","Pada kecepatan lebih tinggi siswa merasa usaha bertambah meski lama sesi sama.","Bandingkan tingkat usaha pada kedua kecepatan.","Lama sesi yang sama menjamin usaha sama berat."]
    ], ["Evaluasi perubahan pola aktivitas dari buku catatan.","Catat tiap sesi dengan waktu dan gambaran usaha","Kelompokkan catatan selama satu pekan","Bandingkan frekuensi, durasi, dan usaha dengan rencana","Tentukan beban semua teman hanya dari satu catatan pribadi.","Catatan menggambarkan pengalaman individu pada waktu tertentu."]],
    ["822", [
      ["Denyut teratur menjadi acuan.","Setiap tepuk keempat menjadi tanda perubahan arah.","Hitung ketukan untuk mengetahui kapan berubah.","Lihat warna pakaian untuk menentukan ketukan."],
      ["Kecepatan ketukan dinyatakan per menit.","Musik berubah dari 80 ke 100 ketuk per menit.","Gerak per ketukan berlangsung lebih cepat.","Musik lebih cepat berarti gerakan harus lebih keras."],
      ["Peralihan menghubungkan dua rangkaian.","Setelah langkah silang, penari perlu kembali menghadap depan untuk gerak selanjutnya.","Latih gerak penghubung di antara kedua bagian.","Latih hanya sikap pertama tanpa mencoba bagian sesudahnya."]
    ], ["Latih perpindahan dari rangkaian A ke B.","Tentukan posisi akhir A serta posisi awal B","Coba gerak penghubung pada hitungan tertentu","Mainkan A, penghubung, dan B dengan iringan","Anggap perpindahan berhasil meski posisi awal B tak tercapai.","Peralihan dinilai dari keterhubungan posisi dan ketepatan waktunya."]],
    ["911", [
      ["Pemain jujur dan menghormati lawan.","Bola terakhir menyentuh tangan Riko sebelum keluar walau wasit tidak melihat.","Riko dapat mengakui sentuhan dengan sopan.","Kesempatan menang selalu membenarkan menyembunyikan kejadian."],
      ["Aturan disesuaikan agar tujuan belajar dapat tercapai.","Lapangan kecil dan kelompok baru belajar sehingga bola sulit dibagi.","Uji aturan sentuhan atau ukuran tim yang membuka kesempatan.","Hapus semua aturan agar pasti adil."],
      ["Tugas berganti secara terencana.","Pemain, pencatat, dan wasit siswa bertukar peran setelah satu ronde.","Semua mendapat pengalaman tugas berbeda.","Peran wasit harus selalu dipegang pencetak angka terbanyak."]
    ], ["Uji aturan agar kesempatan menyentuh bola lebih merata.","Catat sebaran sentuhan pada ronde awal","Coba satu perubahan aturan yang disepakati","Bandingkan distribusi sentuhan pada ronde berikutnya","Gunakan kemenangan tim sebagai satu-satunya ukuran pemerataan.","Pemerataan terlihat dari kesempatan tiap pemain mengambil peran."]],
    ["922", [
      ["Pengukuran awal menjadi acuan.","Sebelum program, siswa mencatat lama jalan nyaman di lintasan sekolah.","Simpan catatan sebagai pembanding bagi dirinya.","Catatan satu siswa menjadi target wajib semua siswa."],
      ["Perkembangan diperiksa dari waktu ke waktu.","Setiap pekan siswa mencatat kegiatan, lama, dan respons tubuh.","Gunakan rangkaian catatan untuk melihat perubahan.","Hapus pekan yang berbeda agar garis selalu naik."],
      ["Pengalaman ditelaah untuk membuat keputusan.","Dina menemukan latihan sering terlewat karena jadwal berbenturan.","Tinjau jadwal yang lebih mungkin ia jalankan.","Simpulkan ia tidak mungkin aktif dari satu pekan."]
    ], ["Evaluasi rencana aktivitas seseorang selama sebulan.","Catat keadaan awal dan rencana yang realistis","Pantau pelaksanaan pada tanggal yang jelas","Bandingkan dengan rencana lalu tentukan penyesuaian","Bandingkan dengan catatan orang lain tanpa memperhatikan kondisi.","Evaluasi pribadi lebih bermakna dengan acuan awal dan kendala orang tersebut."]]
  ]);
  register("Koding dan Kecerdasan Artifisial", [
    ["711", [
      ["Tindakan dijalankan saat pemicu tertentu terjadi.","Blok saat bendera diklik mengawali suara permainan.","Klik memicu rangkaian aksi.","Suara pasti berjalan hanya karena gambar bendera ada."],
      ["Nilai dapat disimpan dan diubah.","Skor awal 2 berubah setelah pemain mengumpulkan tiga bintang bernilai satu.","Skor akhir yang disimpan ialah 5.","Skor harus tetap 2 karena nilai awal sudah ditulis."],
      ["Pilihan bergantung pada syarat.","Karakter boleh melompat jika menyentuh lantai.","Periksa keadaan menyentuh lantai sebelum melompat.","Perintah melompat harus dijalankan setiap saat."]
    ], ["Telusuri program saat tombol ditekan, skor ditambah satu, lalu skor baru ditampilkan.","Terima kejadian tombol ditekan","Perbarui nilai skor","Tampilkan skor yang telah diperbarui","Tampilkan skor lama dan anggap sudah menunjukkan tambahan.","Tampilan harus membaca variabel sesudah nilainya berubah."]],
    ["722", [
      ["Ciri masukan membantu membedakan contoh.","Model mengenali perlengkapan dari bentuk dan ukuran gambarnya.","Bentuk dan ukuran menjadi ciri yang digunakan.","Nama kategori jawaban sudah pasti merupakan ukuran gambar."],
      ["Contoh diberi nama kelompok sebenarnya.","Foto biola ditandai alat musik gesek oleh guru.","Penanda itu menjadi kategori contoh.","Penanda itu menyatakan akurasi semua prediksi."],
      ["Contoh terpisah menguji kemampuan pada data baru.","Kelas menyimpan gambar yang belum pernah dipakai berlatih.","Gunakan gambar terpisah itu saat mengevaluasi.","Latih ulang dahulu dengan semua gambar uji agar penilaiannya jujur."]
    ], ["Uji apakah model mengenali benda baru.","Pisahkan contoh latihan dan uji","Latih model hanya dengan bagian latihan","Nilai prediksi pada contoh uji terpisah","Nilai model pada salinan identik dari gambar latihan dan sebut pasti siap.","Contoh uji yang terpisah lebih mampu menunjukkan kemampuan pada masukan baru."]],
    ["811", [
      ["Nilai menunjukkan banyaknya kejadian.","Setiap pesan masuk menambah penghitung satu, berapa pun panjang pesannya.","Setelah lima pesan, nilai naik lima.","Penghitung otomatis menjumlah seluruh huruf pesan."],
      ["Nilai menampung jumlah besaran yang ditambahkan.","Tiga sumbangan bernilai 2, 5, dan 4 ditambahkan ke total yang mulai dari nol.","Total akhirnya 11.","Total menjadi 3 karena hanya ada tiga sumbangan."],
      ["Sekumpulan langkah diberi nama agar dapat dipakai ulang.","Blok gambarBintang dipanggil di tiga bagian permainan.","Perubahan dalam prosedur dapat dipakai di ketiga panggilan.","Setiap pemanggilan memerlukan tiga salinan terpisah."]
    ], ["Hitung total isi tiga kotak dari daftar nilainya.","Mulai total dari nol","Tambahkan isi setiap kotak ke total","Laporkan total setelah seluruh daftar selesai","Kembalikan total ke nol setiap kali akan menambah kotak.","Pengembalian ke nol di tiap langkah akan menghilangkan jumlah sebelumnya."]],
    ["822", [
      ["Model memberi tanda positif padahal keadaan sebenarnya negatif.","Saringan menandai surat tugas guru sebagai spam walau surat itu sah.","Surat sah salah ditandai sebagai spam.","Model gagal menandai spam yang sebenarnya."],
      ["Model melewatkan contoh yang sebenarnya positif.","Pesan iklan sampah lolos dari detektor spam.","Ada spam yang luput dari tanda.","Pesan sah justru terblokir pada contoh ini."],
      ["Hasil prediksi sama dengan label sebenarnya.","Detektor memberi tanda spam pada pesan yang pemeriksa pastikan spam.","Prediksi sesuai keadaan sebenarnya.","Semua pesan berikutnya pasti diprediksi tepat."]
    ], ["Periksa jenis kesalahan detektor pesan dengan spam sebagai kelas positif.","Catat prediksi setiap pesan","Bandingkan dengan label pemeriksa","Kelompokkan kesalahan menurut arah perbedaannya","Tentukan positif palsu hanya dari jumlah pesan masuk.","Arah kesalahan memerlukan pasangan prediksi dan label sebenarnya."]],
    ["911", [
      ["Permintaan kepada sistem menjelaskan tugas.","Siswa meminta tiga contoh judul, masing-masing di bawah enam kata.","Batas jumlah dan panjang memperjelas hasil yang diminta.","Batas panjang otomatis menjamin fakta benar."],
      ["Pernyataan keluaran diperiksa pada sumber tepercaya.","Jawaban KA mencantumkan nama buku yang belum ditemukan di katalog.","Cari sumber dan cocokkan judul serta penulis.","Kerapian daftar pustaka membuktikan buku ada."],
      ["Hanya data yang diperlukan digunakan.","Permintaan contoh jadwal belajar tidak memerlukan alamat atau nomor siswa.","Gunakan contoh tanpa identitas pribadi.","Masukkan semua daftar kontak agar jadwal lebih akurat."]
    ], ["Periksa ringkasan yang dibuat oleh KA sebelum dipakai di kelas.","Tandai klaim yang dapat diperiksa","Bandingkan klaim dengan sumber yang relevan","Revisi atau hapus klaim yang tidak didukung","Terima klaim dari kelancaran bahasanya saja.","Kalimat yang lancar tetap dapat memuat informasi yang keliru."]],
    ["922", [
      ["Data tidak mewakili kelompok penggunaan secara seimbang.","Sistem pengenal tulisan dilatih hanya pada tulisan satu kelas.","Uji pada kelompok lain untuk menilai keterwakilan.","Hasil kelas itu menjamin kesetaraan untuk semua."],
      ["Proporsi seluruh prediksi yang benar dihitung.","Model benar pada 36 dari 40 contoh uji.","Akurasi pada set itu 90 persen.","Akurasi berarti semua kelompok memiliki tepat 90 persen."],
      ["Manusia dapat meninjau dan mengoreksi keputusan.","Sistem usul buku kadang keliru memahami kebutuhan akses siswa.","Sediakan cara guru meninjau atau membetulkan usulan.","Sembunyikan koreksi agar sistem selalu terlihat benar."]
    ], ["Evaluasi perbedaan hasil sistem pada dua kelompok.","Kumpulkan contoh uji tiap kelompok dengan izin dan tujuan jelas","Hitung ukuran kinerja masing-masing","Tinjau selisih dan perbaiki sebelum memperluas penggunaan","Laporkan hanya satu rata-rata meski satu kelompok sering gagal.","Ukuran per kelompok dapat mengungkap kesalahan yang tertutup di rata-rata."]]
  ]);
  register("Informatika", [
    ["711", [
      ["Masalah dibagi menjadi bagian.","Tim membagi layanan peminjaman menjadi pendaftaran, pencarian, dan pengembalian.","Setiap bagian dapat ditangani lalu digabung.","Pecahan tugas harus tidak berhubungan satu sama lain."],
      ["Kesamaan yang berulang dicari.","Setiap Senin jumlah peminjam naik sesudah istirahat.","Uji apakah pola waktu itu berulang pada pekan berikutnya.","Satu Senin membuktikan pola berlaku selamanya."],
      ["Informasi yang relevan dipilih untuk model.","Denah rute menunjukkan pintu dan koridor tetapi melewatkan warna ubin.","Simpan informasi yang menentukan pilihan jalan.","Setiap hal yang terlihat harus masuk model rute."]
    ], ["Buat model rute dari ruang kelas ke perpustakaan.","Tentukan tujuan dan titik yang harus dicapai","Pilih simpang dan jalan yang relevan","Uji apakah model menuntun pengguna sampai tujuan","Buang nama semua persimpangan tanpa menguji model.","Penyederhanaan layak bila informasi yang dibutuhkan pengguna tetap ada."]],
    ["712", [
      ["Data memasuki komputer melalui perangkat.","Pemindai menangkap kode pada kartu perpustakaan.","Kode menjadi masukan sistem.","Pemindai menyimpan semua arsip secara permanen."],
      ["Perangkat menjalankan operasi pada masukan.","Program menghitung jumlah buku pinjaman dari tiga catatan.","Perhitungan mengolah catatan menjadi hasil.","Hasil dijamin benar tanpa memperhatikan data."],
      ["Hasil dipertahankan untuk digunakan kemudian.","Berkas dipilih Simpan lalu dibuka lagi esok hari.","Periksa berkas tersimpan pada lokasi yang dituju.","Melihat tulisan di layar membuktikan sudah tersimpan."]
    ], ["Telusuri pencatatan jumlah buku dari pemindaian hingga berkas.","Pindai kode buku yang diterima","Hitung total dari kode yang masuk","Simpan total ke berkas pencatatan","Simpan total akhir sebelum semua kode dihitung.","Hasil persisten harus berasal dari pengolahan masukan yang lengkap."]],
    ["723", [
      ["Data berupa kelompok atau nama jenis.","Kolom warna sampul berisi merah, biru, dan hijau.","Gunakan kelompok warna untuk menghitung banyak buku per warna.","Jumlahkan merah dan biru sebagai besaran panjang."],
      ["Data berupa besaran yang dapat dihitung.","Kolom halaman berisi 72, 96, dan 120.","Rata-rata halaman dapat dihitung.","Nilai halaman sebaiknya dianggap hanya jenis warna."],
      ["Nilai logika memiliki dua keadaan.","Kolom sudah dikembalikan hanya berisi benar atau salah.","Saring nilai benar untuk melihat buku yang sudah kembali.","Cari nilai agak benar sebagai keadaan ketiga pada kolom ini."]
    ], ["Buat daftar buku yang sudah kembali dan hitung total halamannya.","Saring baris berstatus sudah kembali","Ambil jumlah halaman dari baris yang lolos","Jumlahkan nilai halaman tersebut","Jumlahkan seluruh baris baru kemudian abaikan status.","Pemilihan baris menentukan halaman mana yang boleh ikut perhitungan."]],
    ["724", [
      ["Frasa pencarian menentukan cakupan hasil.","Pencarian sejarah terlalu luas untuk tugas sejarah pasar kota Solo.","Tambahkan pasar, Solo, dan periode yang relevan.","Hapus semua kata khusus agar hasil pasti tepat."],
      ["Karya menyebut asal informasi.","Siswa menggunakan foto museum milik fotografer yang mengizinkan dengan kredit.","Cantumkan kredit yang memenuhi ketentuan penggunaan.","Kepemilikan foto berpindah karena disalin ke slide."],
      ["Informasi diurutkan agar mudah diikuti.","Slide pertama langsung menyajikan simpulan tanpa menjelaskan persoalan.","Kenalkan persoalan sebelum bukti dan simpulan.","Urutan slide tidak memengaruhi pemahaman."]
    ], ["Siapkan slide dari sumber daring yang mengizinkan pemakaian disertai kredit.","Telusuri sumber dan ketentuan penggunaannya","Pilih materi sesuai tujuan dan izin","Cantumkan sumber pada hasil presentasi","Rekam alamat sumber dari ingatan setelah semua laman ditutup.","Mencatat sumber saat memilih bahan membantu memberi kredit tepat."]],
    ["811", [
      ["Instruksi dijalankan menurut urutannya.","Program mulai dari 2, tambah 3, lalu kali 4.","Hasilnya 20 karena penjumlahan dijalankan dahulu.","Hasilnya 14 seolah perkalian dijalankan dulu."],
      ["Instruksi dipilih menurut kondisi.","Jika jumlah buku lebih dari 5, tampilkan penuh. Jumlah tepat 5.","Pesan penuh tidak muncul pada syarat itu.","Tepat 5 selalu memenuhi lebih dari 5."],
      ["Perintah sama dijalankan beberapa kali.","Program mulai 0 dan menambah 2 dalam empat putaran.","Nilai akhir 8.","Nilai akhir 6 karena putaran terakhir diabaikan."]
    ], ["Telusuri perintah mulai 3, ulangi tambah 2 dua kali, lalu tampilkan.","Tetapkan nilai awal 3","Jalankan dua penambahan sehingga nilai 7","Tampilkan nilai setelah perulangan","Tampilkan 3 sebagai hasil setelah perulangan.","Nilai berubah pada setiap putaran sebelum keluaran akhir."]],
    ["812", [
      ["Perangkat terhubung dalam satu lingkungan setempat.","Komputer perpustakaan tetap mencetak ke printer setempat saat sambungan luar sekolah terputus.","Koneksi lokal masih dapat melayani pencetakan.","Semua kegiatan jaringan pasti memerlukan sambungan Internet."],
      ["Koneksi menggunakan gelombang radio.","Tablet berhubungan dengan titik akses tanpa kabel data.","Kualitas sambungan dapat berubah menurut jarak dan penghalang.","Ikon Wi-Fi menjamin semua situs dapat dijangkau."],
      ["Jaringan saling terhubung secara luas.","Laman resmi di kota lain hanya dapat dibuka setelah sambungan keluar sekolah pulih.","Akses ke layanan jauh membutuhkan jalur jaringan yang sesuai.","Printer yang bisa dijangkau membuktikan seluruh Internet aktif."]
    ], ["Periksa gangguan akses laman melalui pengamatan biasa.","Periksa apakah perangkat terhubung ke jaringan setempat","Uji apakah layanan lokal yang dikenal tersedia","Bandingkan dengan ketersediaan laman luar","Simpulkan seluruh jaringan padam hanya karena satu laman sulit dibuka.","Perbandingan lokal dan luar membantu mempersempit letak gangguan."]],
    ["823", [
      ["Keterangan diperoleh dari pihak penghasil data.","Untuk jadwal resmi siswa membuka pengumuman sekolah penyelenggara.","Utamakan versi dari penyelenggara dan periksa tanggalnya.","Salinan anonim selalu lebih mutakhir."],
      ["Informasi dibandingkan dengan bukti independen.","Dua unggahan mengutip satu foto yang sama tanpa asal.","Cari konfirmasi lain yang independen.","Dua salinan identik sama kuat dengan dua sumber bebas."],
      ["Informasi pribadi dikelola sesuai kebutuhan.","Foto daftar hadir menampilkan alamat rumah seluruh anggota.","Hilangkan alamat sebelum membagikan informasi kehadiran yang diperlukan.","Bagikan semua kolom karena foto sudah tersedia."]
    ], ["Uji kabar perubahan jadwal sebelum membagikannya.","Tandai klaim dan tanggal yang disebut","Periksa pengumuman terbaru dari penyelenggara","Bagikan hasil yang terkonfirmasi dengan sumber","Jadikan banyaknya penerusan sebagai pengganti konfirmasi.","Jumlah penerusan tidak membuktikan keaslian jadwal."]],
    ["824", [
      ["Izin paling terbatas memungkinkan melihat isi.","Peserta cukup membaca jadwal final tanpa mengubahnya.","Berikan akses lihat kepada peserta.","Semua pembaca harus menjadi editor."],
      ["Seseorang memberi masukan tanpa mengganti naskah.","Penelaah ingin menunjuk kalimat yang rancu agar penulis merevisi.","Gunakan izin komentar.","Penelaah perlu menjadikan berkas terbuka untuk umum."],
      ["Perubahan terdahulu dapat ditinjau.","Bagian pendahuluan tiba-tiba hilang saat beberapa orang menyunting.","Tinjau versi sebelumnya sebelum memutuskan pemulihan.","Hapus dokumen dan mulai ulang tanpa memeriksa."]
    ], ["Tangani perubahan yang keliru pada dokumen bersama.","Periksa bagian yang berubah dan riwayatnya","Tentukan versi atau bagian yang perlu dipulihkan","Periksa kembali isi sesudah pemulihan","Pulihkan seluruh dokumen tanpa memeriksa suntingan sah yang lebih baru.","Pemulihan terarah membantu menjaga perubahan lain yang masih diperlukan."]],
    ["911", [
      ["Baris disusun menurut suatu nilai.","Daftar skor dari 18, 9, 14 disajikan dari kecil ke besar.","Urutan skor menjadi 9, 14, 18.","Skor 9 hilang karena paling kecil."],
      ["Baris dipilih menurut syarat.","Saringan nilai minimal 70 diterapkan pada 65, 70, 83.","Nilai 70 dan 83 tetap terlihat.","Nilai 70 harus disembunyikan karena tepat pada batas."],
      ["Beberapa nilai dirangkum menjadi satu ukuran.","Tiga jumlah kunjungan harian 12, 15, dan 9 diringkas per tiga hari.","Jumlah kunjungan 36.","Jumlah kunjungan 3 karena ada tiga hari."]
    ], ["Hitung total penjualan khusus cabang B dalam tabel.","Pilih baris yang kolom cabangnya B","Ambil nilai penjualan dari baris itu","Jumlahkan hasil terpilih","Urutkan alfabetis lalu jumlahkan semua cabang.","Syarat cabang menentukan baris mana yang termasuk total."]],
    ["912", [
      ["Nilai awal ditetapkan sebelum langkah berikut.","Variabel terkumpul diset nol sebelum membaca daftar.","Daftar kosong menghasilkan total nol untuk penjumlahan ini.","Variabel total selalu harus diawali satu."],
      ["Perubahan nilai dicatat selangkah demi selangkah.","Mulai 1, gandakan lalu tambah 3. Siswa menulis urutan 1, 2, 5.","Catatan menunjukkan kapan nilai berubah.","Catatan akhir saja menjelaskan semua nilai antara."],
      ["Syarat menentukan kapan proses selesai.","Selama n kurang dari 4, tambah 1; n mulai 2.","Proses berhenti pada n sama dengan 4.","Proses berhenti sebelum n dapat bernilai 3."]
    ], ["Telusuri pengulangan mulai dari k sama dengan 1 selama k kurang dari 3.","Tetapkan k menjadi 1","Tambahkan satu saat k masih kurang dari 3","Keluar ketika pemeriksaan menemukan k sama dengan 3","Berhenti sesudah satu kali tanpa memeriksa syarat lagi.","Syarat perulangan harus diperiksa lagi sebelum memutuskan lanjut."]],
    ["923", [
      ["Contoh masukan lazim menguji fungsi sehari-hari.","Aplikasi menerima usia 10 sampai 18; siswa menguji 14.","Empat belas adalah masukan biasa yang seharusnya diterima.","Masukan 14 berada di tepi rentang."],
      ["Nilai pada tepi rentang menguji ketepatan batas.","Formulir menerima 10 sampai 18 termasuk kedua ujungnya.","Coba tepat 10 dan 18 untuk memeriksa batas.","Uji hanya usia 14 untuk memastikan kedua ujung benar."],
      ["Masukan di luar ketentuan perlu ditangani.","Kolom jumlah murid memerlukan bilangan bulat positif dan mendapat kata banyak.","Berikan pesan yang membantu memperbaiki masukan.","Simpan kata itu sebagai angka tanpa pemeriksaan."]
    ], ["Uji pembaruan rentang yang harus mencakup kedua batas.","Catat batas dan hasil yang diharapkan","Coba contoh di dalam, pada, dan di luar batas","Bandingkan hasil aktual dengan harapan","Nyatakan benar hanya karena satu contoh tengah lolos.","Sebuah contoh tengah tidak menguji perilaku pada tepi rentang."]],
    ["924", [
      ["Aktivitas daring dapat meninggalkan rekaman.","Komentar yang sudah dihapus ternyata tersimpan pada tangkapan layar.","Pertimbangkan dampak sebelum menulis.","Menghapus unggahan menjamin semua salinan hilang."],
      ["Seseorang menyepakati penggunaan materinya.","Foto teman akan dipakai untuk poster umum, sebelumnya hanya diizinkan untuk tugas kelas.","Tanyakan izin untuk konteks baru.","Izin tugas kelas otomatis berlaku untuk semua publikasi."],
      ["Masalah disampaikan kepada pihak yang dapat membantu.","Pesan merendahkan terus muncul di forum sekolah.","Gunakan fitur lapor atau hubungi pengelola tepercaya sambil menjaga privasi.","Sebarkan pesan ke semua kelas agar viral."]
    ], ["Tanggapi perundungan di forum tanpa memperluas sebaran.","Amankan keterangan seperlunya secara privat","Sampaikan melalui kanal pelaporan yang sesuai","Ikuti tindak lanjut dengan pendamping tepercaya","Unggah ulang identitas semua pihak agar cepat ditangani.","Bukti terbatas dan jalur yang tepat membantu penanganan sambil melindungi pihak terkait."]]
  ]);
  register("Ilmu Pengetahuan Alam", [
    ["711", [
      ["Satu hal diubah dengan sengaja.","Dalam uji ayunan, panjang tali dibuat 20, 30, dan 40 cm.","Panjang tali adalah hal yang divariasikan.","Waktu yang diukur adalah hal yang sengaja diatur terlebih dahulu."],
      ["Hasil pengukuran merespons perlakuan.","Dalam uji pelarutan, siswa mencatat lama gula larut pada suhu air yang berbeda.","Lama pelarutan ialah hasil yang diamati.","Lama pelarutan harus ditetapkan sama sebelum uji."],
      ["Kondisi tertentu dijaga agar uji adil.","Uji penguapan menggunakan volume air dan ukuran wadah sama saat aliran udara dibedakan.","Volume awal dan ukuran wadah dipertahankan.","Semua kondisi termasuk aliran udara harus dibuat sama."]
    ], ["Uji pengaruh panjang tali terhadap waktu ayunan.","Tentukan beberapa panjang dan samakan kondisi lain","Ukur waktu jumlah ayunan yang sama pada tiap panjang","Bandingkan hasil untuk tiap panjang","Ukur tiga ayunan pada satu tali dan sepuluh pada tali lain tanpa konversi.","Jumlah ayunan atau perhitungan waktu per ayunan perlu sebanding."]],
    ["712", [
      ["Dua zat berada bersama tanpa harus membentuk zat baru.","Air garam diperoleh dengan melarutkan garam ke air.","Air garam merupakan campuran meski tampak seragam.","Semua bahan yang tampak seragam pasti zat tunggal."],
      ["Wujud atau bentuk berubah tanpa zat baru.","Lilin padat meleleh di dekat sumber hangat lalu membeku kembali.","Pelelehan mengubah wujud bahan.","Semua perubahan wujud menghasilkan bahan baru."],
      ["Bahan baru terbentuk.","Permukaan besi yang terpapar udara dan air berubah menjadi karat.","Pembentukan karat melibatkan perubahan kimia.","Karat adalah perubahan bentuk besi saja."]
    ], ["Pisahkan pasir dari air memakai penyaringan.","Pasang penyaring di atas wadah penerima","Tuang campuran pasir dan air ke penyaring","Amati pasir tertahan dan air yang lolos","Harapkan garam terlarut ikut tertahan seperti butir pasir.","Penyaring memisahkan berdasarkan ukuran partikel yang dapat melewatinya."]],
    ["723", [
      ["Organisme membuat bahan makanan sendiri.","Rumput menangkap energi cahaya dan membentuk bahan organik.","Rumput memasok energi ke tingkat pemakan rumput.","Rumput memperoleh semua makanan jadi dari belalang."],
      ["Organisme mendapat bahan makanan dengan memakan organisme lain.","Burung memakan ulat yang sebelumnya memakan daun.","Burung menerima energi dari ulat.","Burung menjadi produsen hanya karena berada di pohon."],
      ["Organisme menguraikan sisa makhluk hidup.","Jamur tumbuh pada batang mati dan membantu penguraian.","Unsur hara dapat kembali ke lingkungan.","Jamur mengembalikan semua energi rantai makanan ke matahari."]
    ], ["Telusuri aliran energi pada rantai rumput, belalang, dan katak.","Rumput menangkap energi cahaya","Belalang memperoleh energi dengan memakan rumput","Katak memperoleh energi dengan memakan belalang","Balik panah hanya karena katak berukuran lebih besar.","Arah panah energi mengikuti perpindahan dari yang dimakan ke pemakannya."]],
    ["724", [
      ["Unit terkecil penyusun makhluk hidup.","Mikroskop menunjukkan satu sel rambut akar sebagai satuan yang bekerja.","Struktur itu berada pada tingkat sel.","Satu sel rambut akar sama dengan seluruh organ akar."],
      ["Sekumpulan sel bekerja sama dalam fungsi tertentu.","Lapisan sel permukaan daun melindungi bagian di bawahnya.","Lapisan tersebut dapat dipelajari pada tingkat jaringan.","Setiap lapisan harus merupakan satu organisme lengkap."],
      ["Beberapa jaringan bekerja sebagai bagian tubuh tertentu.","Daun mengandung jaringan pelindung, pengangkut dan fotosintetik.","Daun adalah organ dengan beberapa jaringan.","Satu daun hanya dapat memiliki satu jenis jaringan."]
    ], ["Urutkan contoh tumbuhan dari tingkat lebih sederhana ke tingkat berikutnya.","Satu sel penyusun epidermis","Jaringan epidermis yang terdiri atas banyak sel","Daun yang memuat epidermis dan jaringan lain","Letakkan daun sebelum salah satu sel penyusunnya saat menyusun dari sederhana.","Jaringan tersusun dari sel dan beberapa jaringan menyusun organ."]],
    ["811", [
      ["Jarak keseluruhan dibagi waktu keseluruhan.","Pesepeda menempuh 300 m dalam 60 s termasuk jedanya.","Kelajuan rata-rata 5 m/s.","Kelajuan 360 m/s karena jarak dan waktu dijumlah."],
      ["Gaya memiliki arah saat dijumlahkan.","Model ditarik 12 N ke kanan dan 7 N ke kiri.","Resultannya 5 N ke kanan.","Resultannya 19 N ke kiri."],
      ["Gaya per luas bidang menentukan tekanan.","Dua balok memberi gaya sama; luas alas balok A separuh luas B.","Tekanan A dua kali B.","Tekanan A separuh B."]
    ], ["Hitung kelajuan rata-rata perjalanan dua bagian.","Jumlahkan jarak kedua bagian","Pasangkan jarak total itu dengan jumlah waktu kedua bagian termasuk jeda","Bagi jarak total dengan waktu total","Rata-ratakan dua kelajuan tanpa menimbang lama tiap bagian.","Rasio total jarak dan total waktu tetap berlaku untuk durasi perjalanan yang berbeda."]],
    ["812", [
      ["Panas merambat melalui bahan tanpa aliran massal bahan.","Ujung sendok logam menjadi hangat setelah ujung lain menyentuh teh panas.","Energi berpindah melalui logam.","Seluruh logam mengalir ke ujung gagang."],
      ["Aliran zat membawa energi panas.","Udara hangat naik dan udara sekitar bergerak menggantikannya.","Perpindahan panas berkaitan dengan gerak udara.","Gerak udara itu sama dengan rambatan dalam batang padat."],
      ["Energi panas sampai melalui gelombang elektromagnetik.","Energi Matahari mencapai Bumi melewati ruang antariksa.","Perpindahan ini dapat berlangsung tanpa medium bahan.","Harus ada aliran udara berkelanjutan antara Matahari dan Bumi."]
    ], ["Bandingkan laju pemanasan dua permukaan oleh lampu yang sama.","Siapkan permukaan sebanding dengan warna berbeda dan catat suhu awal","Letakkan pada jarak sama selama waktu sama","Bandingkan kenaikan suhunya","Bandingkan suhu akhir setelah menaruh satu permukaan lebih dekat tanpa mencatatnya.","Jarak, waktu, dan suhu awal memengaruhi tafsir perbedaan pemanasan."]],
    ["823", [
      ["Pertukaran gas terjadi antara udara dan tubuh.","Pada dinding alveolus yang tipis, oksigen masuk ke darah.","Alveolus mendukung pertukaran gas.","Alveolus merupakan tempat utama makanan diuraikan."],
      ["Darah membawa zat ke berbagai bagian tubuh.","Darah dari paru membawa oksigen menuju jaringan yang menggunakannya.","Transport dilakukan melalui sistem peredaran.","Oksigen dibawa oleh saluran pencernaan ke semua otot."],
      ["Makanan diolah dan zat gizi diserap.","Setelah pencernaan, banyak zat gizi diserap melalui usus halus.","Penyerapan menghubungkan makanan dengan pasokan zat ke tubuh.","Seluruh makanan masuk langsung ke alveolus."]
    ], ["Telusuri jalan oksigen dari udara ke otot.","Udara mencapai paru dan alveolus","Oksigen berpindah ke darah","Darah mengantarkan oksigen menuju jaringan otot","Kirim oksigen ke otot sebelum terjadi pertukaran gas di paru dalam alur ini.","Pengangkutan ke jaringan berlangsung setelah oksigen memasuki darah."]],
    ["824", [
      ["Banyak getaran setiap detik dihitung.","Garpu tala melakukan 120 getaran dalam 2 detik.","Frekuensinya 60 Hz.","Frekuensinya 240 Hz."],
      ["Bunyi kembali sesudah mengenai penghalang.","Suara tepukan terdengar lagi setelah memantul dari tebing.","Waktu tunda mencakup perjalanan pergi dan kembali.","Waktu tunda hanya menunjukkan perjalanan ke tebing."],
      ["Cahaya membelok saat melintasi batas medium dengan sudut tertentu.","Batang lurus tampak bengkok pada batas udara dan air.","Perubahan arah cahaya memengaruhi letak tampak batang.","Batang pasti berubah bentuk saat terlihat bengkok."]
    ], ["Hitung jarak dinding dari gema dengan cepat rambat yang diketahui.","Ukur waktu dari bunyi awal hingga gema kembali","Kalikan waktu itu dengan cepat rambat bunyi","Bagi jarak tempuh bunyi dengan dua","Gunakan hasil perkalian penuh sebagai jarak satu arah.","Gema menempuh lintasan menuju dinding dan kembali ke pengamat."]],
    ["911", [
      ["Komponen dipasang sepanjang satu jalur arus.","Dua lampu dalam satu jalur padam ketika satu sambungan dibuka.","Jalur arus terputus untuk keduanya.","Lampu lain selalu tetap menyala karena sumber masih terpasang."],
      ["Cabang menyediakan jalur arus terpisah.","Model dua lampu memakai cabang terpisah pada sumber ideal; satu cabang dibuka.","Lampu pada cabang utuh dapat tetap menyala.","Terbukanya satu cabang pasti membuka setiap cabang."],
      ["Energi digunakan per satuan waktu.","Lampu memakai 120 joule selama 20 detik.","Dayanya 6 watt.","Dayanya 2.400 watt."]
    ], ["Hitung energi yang dipakai lampu 12 W selama 5 menit dalam joule.","Ubah 5 menit menjadi 300 detik","Kalikan daya 12 joule per detik dengan 300 detik","Nyatakan hasil 3.600 joule","Kalikan 12 dengan 5 lalu nyatakan joule.","Perhitungan energi dalam joule memerlukan waktu yang konsisten dengan watt."]],
    ["912", [
      ["Susunan alel ditulis memakai lambang.","Model satu ciri menggunakan pasangan huruf Bb.","Bb menyatakan pasangan alel pada model.","Huruf Bb adalah pengukuran tinggi benda dalam sentimeter."],
      ["Ciri yang tampak atau terukur dibandingkan.","Dua tanaman sama tinggi meski komposisi alelnya belum diketahui.","Kesamaan tinggi saja belum membuktikan seluruh alelnya sama.","Tanaman sama tinggi pasti identik pada seluruh gennya."],
      ["Pangan berubah melalui aktivitas mikroorganisme yang sesuai.","Susu fermentasi memiliki rasa berbeda dari susu awal karena aktivitas mikroorganisme pangan.","Proses tersebut memengaruhi sifat pangan.","Setiap perubahan rasa membuktikan produk pasti aman dimakan."]
    ], ["Gunakan kotak persilangan sederhana Aa dengan aa pada model satu gen.","Catat kemungkinan alel dari masing-masing induk","Pasangkan alel dari kedua induk dalam kotak","Hitung proporsi kombinasi Aa dan aa","Pastikan keluarga beranak dua selalu mempunyai tepat satu dari tiap genotipe.","Proporsi kotak menyatakan peluang pada model, bukan kepastian jumlah dalam keluarga kecil."]],
    ["923", [
      ["Bumi berputar pada sumbunya.","Di lokasi yang sama Matahari tampak bergerak melintasi langit dari pagi ke sore.","Gerak harian tampak berkaitan dengan rotasi Bumi.","Bumi harus selesai mengelilingi Matahari setiap hari."],
      ["Bumi mengelilingi Matahari.","Ketika lintasan tahunan berlanjut, kemiringan sumbu turut memengaruhi lamanya siang.","Perubahan musiman berhubungan dengan revolusi dan kemiringan sumbu.","Setiap pergantian musim berarti arah rotasi Bumi berbalik."],
      ["Gas tertentu menyerap dan memancarkan radiasi inframerah.","Naiknya konsentrasi gas rumah kaca memengaruhi keseimbangan energi Bumi.","Tinjau perubahan jangka panjang dengan pengukuran yang sesuai.","Satu hari dingin membuktikan tidak ada perubahan iklim."]
    ], ["Uji klaim bahwa suatu daerah mengalami tren suhu meningkat.","Kumpulkan seri suhu cukup panjang dengan metode sebanding","Bandingkan statistik periode yang relevan","Nilai tren beserta variasi dan keterbatasan","Simpulkan tren puluhan tahun hanya dari satu siang panas.","Tren iklim memerlukan rangkaian data jangka panjang."]],
    ["924", [
      ["Gaya memindahkan benda searah gaya.","Gaya mendatar 8 N memindah kotak 3 m searah gaya.","Usaha oleh gaya itu 24 J.","Usaha 11 J karena angka dijumlah."],
      ["Energi tersimpan karena posisi terhadap acuan ketinggian.","Benda 2 kg diangkat 3 m dengan g dianggap 10 m/s².","Kenaikan energi potensial 60 J.","Kenaikan energi 15 J karena massa dan tinggi dijumlah."],
      ["Panel mengubah energi cahaya menjadi listrik.","Panel yang sebagian tertutup bayangan memberi keluaran lebih kecil pada pengamatan.","Catat keadaan cahaya saat membandingkan hasil panel.","Keluaran panel harus selalu konstan sepanjang hari."]
    ], ["Periksa pengaruh naungan terhadap daya panel model.","Catat keluaran tanpa naungan pada kondisi tertentu","Ukur dengan naungan sementara kondisi lain sebanding","Bandingkan daya hasil pengukuran","Bandingkan dua hari berbeda tanpa mencatat cahaya lalu tetapkan penyebab tunggal.","Perubahan cahaya sekitar juga dapat memengaruhi keluaran."]]
  ]);
  math.set("723", t => numericSet(t, [
    ["Perbandingan sirup dan air 1:4. Untuk 2 gelas sirup perlu berapa gelas air?",8,"Setiap gelas sirup memerlukan empat gelas air.",4,6],
    ["Harga tiga buku sama adalah Rp15.000. Berapa ribu rupiah untuk lima buku?",25,"Satu buku 5 ribu, lima buku 25 ribu.",15,75],
    ["Skala 1:1.000. Satu sentimeter di peta setara berapa meter sebenarnya?",10,"1.000 cm sama dengan 10 m.",100,1000],
    ["Pada skala 1:200, panjang denah 3 cm. Berapa meter panjang nyata?",6,"3 × 200 cm = 600 cm = 6 m.",600,60],
    ["Campuran 2:3 berisi total 20 gelas. Berapa gelas bagian pertama?",8,"Satu bagian 20/5 = 4. Bagian pertama 2 × 4.",12,10],
    ["Enam pekerja sederajat menyelesaikan pekerjaan dalam 4 hari. Berapa hari bagi 3 pekerja dengan laju tetap?",8,"Jumlah kerja 24 orang-hari, dibagi 3.",2,12],
    ["Empat meter kain seharga Rp60.000. Berapa ribu harga satu meter?",15,"60 dibagi 4 = 15.",24,240],
    ["Jarak sesungguhnya 1,5 km, skala 1:25.000. Berapa cm jarak peta?",6,"150.000 cm dibagi 25.000 sama dengan 6.",60,0.6],
    ["Untuk 8 orang diperlukan 600 g beras. Untuk 14 orang dengan porsi sama perlu berapa gram?",1050,"Satu orang 75 gram. Empat belas orang membutuhkan 1.050 gram.",900,840],
    ["Perbandingan siswa A dan B 3:5, jumlahnya 40. Berapa selisih banyaknya?",10,"Satu bagian 5, selisih dua bagian adalah 10.",8,15],
    ["Dua keran identik bersama mengisi bak dalam 18 menit. Jika tiga keran identik dipakai, berapa menit diperlukan?",12,"Kebutuhan total 36 keran-menit dibagi 3.",27,9],
    ["Foto selebar 8 cm dan tinggi 6 cm diperbesar serupa menjadi lebar 20 cm. Berapa tinggi barunya?",15,"Faktor perbesaran 20/8 = 2,5; tinggi menjadi 15.",18,12],
    ["Denah menunjukkan panjang 5 cm untuk ruang nyata 15 m. Berapa penyebut skala 1:n?",300,"1.500 cm dibagi 5 cm = 300.",3,3000],
    {"type":"order","prompt":"Sepeda bergerak tetap sejauh 18 km dalam 45 menit. Urutkan cara memakai jarak per menit untuk mencari jarak dalam 30 menit.","correct":["Bagi 18 km dengan 45 menit.","Gunakan hasil 0,4 km per menit untuk 30 menit.","Simpulkan jarak 12 km dari perkalian itu."],"other":[],"why":"Jarak per menit dikali lama perjalanan menghasilkan jarak total."},
    ["Rasio cat biru dan putih 2:5. Tersedia 18 L biru dan 35 L putih. Berapa liter campuran maksimum yang dapat dibuat?",49,"35 L putih cukup untuk tujuh kelompok; dipasangkan dengan 14 L biru.",53,63],
    ["Delapan orang bekerja 3 hari dari proyek yang semula perlu 8 orang selama 9 hari. Jika tersisa 6 pekerja, berapa hari lagi?",8,"Total 72 orang-hari, terpakai 24, sisa 48 dibagi 6.",6,12],
    ["Peta A skala 1:50.000 mencatat lintasan 8 cm. Pada peta B skala 1:20.000 berapa cm panjang lintasan sama?",20,"Panjang nyata 400.000 cm, dibagi 20.000 menjadi 20 cm.",3.2,16],
    ["Rasio uang Nia dan Ade 3:4. Setelah Nia menerima Rp10.000, uang mereka sama. Berapa ribu rupiah uang awal Ade?",40,"Selisih satu bagian adalah 10 ribu; Ade memiliki empat bagian.",30,70],
    ["Dua mesin identik menghasilkan 180 kartu dalam 15 menit. Berapa kartu dari tiga mesin selama 20 menit?",360,"Per mesin per menit 6 kartu; 3 × 20 × 6 = 360.",270,240],
    ["Denah 1:250 menunjukkan persegi panjang 4 cm kali 2 cm. Berapa meter persegi luas nyata?",50,"Sisinya 10 m dan 5 m sehingga luas 50 m².",20,500],
    {"type":"multi","prompt":"Bekal cukup bagi 12 orang selama 5 hari. Setelah 2 hari, jumlah pemakan menjadi 9. Pilih dua pernyataan benar.","correct":["Sisa bekal setara 36 orang-hari.","Bekal tersisa cukup untuk 4 hari bagi 9 orang."],"other":["Sisa bekal cukup untuk 3 hari berapa pun jumlah orangnya.","Dua hari awal memakai 12 orang-hari."],"why":"Total 60 orang-hari. Dua hari awal memakai 24, sehingga 36 tersisa."}
  ]));
  math.set("724", t => numericSet(t, [
    ["Pola 4, 7, 10, ... dilanjutkan dengan bilangan berapa?",13,"Bertambah 3 setiap langkah.",12,14],
    ["Jika x = 5, berapa nilai 3x + 1?",16,"3 × 5 + 1 = 16.",18,9],
    ["Pada bentuk 4(a + 2), berapa hasil bagian konstanta sesudah didistribusikan?",8,"Empat mengalikan 2 menjadi 8.",2,4],
    ["Syarat n kurang dari 6. Berapa bilangan bulat terbesar yang memenuhi?",5,"Enam tidak termasuk karena tandanya kurang dari.",6,7],
    ["Tabel x = 1, 2, 3 menghasilkan y = 5, 7, 9. Jika pola linear berlanjut, berapa y saat x = 4?",11,"Setiap x naik 1, y bertambah 2.",10,12],
    ["Suku pertama 9 dan beda 4. Berapa suku kedua?",13,"9 + 4 = 13.",5,36],
    ["Tiga kotak masing-masing berisi x pensil dan 2 penghapus. Berapa jumlah seluruh penghapus?",6,"3 × 2 = 6.",5,2],
    ["Pola bangku dimulai 5 pada baris pertama, bertambah 3 tiap baris. Berapa pada baris keenam?",20,"5 + 5 × 3 = 20.",23,18],
    ["Nilai 4(x−2) saat x = 7 adalah berapa?",20,"4 × (7−2) = 20.",26,36],
    ["Biaya masuk 9 ribu dan tiap permainan 4 ribu. Dengan 30 ribu, berapa permainan maksimal?",5,"Sisa 21 ribu cukup untuk lima permainan.",6,4],
    ["Jika 2a + 3a − a = 28, berapa a?",7,"Koefisien bersih 4, maka 28/4 = 7.",4,14],
    ["Tabel linear berisi (2,8) dan (3,11). Berapa nilai y saat x = 5?",17,"Dari 3 ke 5 ada dua kenaikan, masing-masing 3.",14,15],
    ["Banyak kursi bersisa setelah x dari 48 dipakai adalah 35. Berapa x?",13,"48 − x = 35 sehingga x = 13.",83,35],
    {"type":"order","prompt":"Temukan bilangan bulat terbesar n yang memenuhi 3n + 1 ≤ 16. Urutkan transformasi dari soal semula.","correct":["Kurangi kedua ruas dengan 1 sehingga 3n ≤ 15.","Bagi kedua ruas dengan 3 sehingga n ≤ 5.","Pilih 5 sebagai bilangan bulat terbesar yang memenuhi."],"other":[],"why":"Pembagian dengan bilangan positif mempertahankan arah tanda."},
    ["Panggung menyusun baris 7, 11, 15 kursi dan seterusnya. Baris ke berapa memiliki 43 kursi?",10,"7 + 4(n−1) = 43 sehingga n = 10.",9,11],
    ["Manakah nilai x sehingga 3(x+4) = 2x + 19?",7,"3x + 12 = 2x + 19 sehingga x = 7.",31,15],
    ["Dua paket biaya (ribu rupiah) A = 8 + 3n dan B = 2 + 5n. Pada n berapa biayanya sama?",3,"8 + 3n = 2 + 5n memberi 6 = 2n.",2,6],
    ["Pola batang persegi berjajar berbagi satu sisi adalah 4, 7, 10, ... . Dengan 31 batang berapa persegi yang dapat dibuat?",10,"4 + 3(n−1) = 31 sehingga n = 10.",9,11],
    ["Satu mobil memuat 7 orang. Dua guru dan 34 siswa ikut. Berapa mobil sedikitnya?",6,"Total 36 orang; lima mobil hanya memuat 35.",5,7],
    ["Biaya cetak 2.500 per lembar dengan pengeluaran awal 7.000. Untuk anggaran 30.000, berapa lembar terbanyak?",9,"Sisa 23.000 cukup untuk sembilan lembar, belum cukup untuk sepuluh.",10,12],
    {"type":"multi","prompt":"Tabel linear memuat pasangan (1,6) dan (4,15). Pilih dua pernyataan yang cocok dengan data.","correct":["Setiap kenaikan x satu satuan menaikkan y tiga satuan.","Saat x = 7, y = 24."],"other":["Aturan y = 6x memenuhi kedua baris.","Saat x = 0, y = 0."],"why":"Gradien 9/3 = 3 dan y = 3x + 3."}
  ]));
  math.set("811", t => numericSet(t, [
    ["Pada 3a + 5a, berapa koefisien a hasil penyederhanaan?",8,"Koefisien suku sejenis dijumlahkan.",15,2],
    ["Jika x + 8 = 19, berapa x?",11,"Kurangi 8 pada kedua ruas.",27,8],
    ["Untuk y = 2x + 3 dan x = 4, berapa y?",11,"2 × 4 + 3 = 11.",14,9],
    ["Jika 4x = 28, berapa x?",7,"Bagi kedua ruas dengan 4.",24,32],
    ["Bentuk 2p + 3 + 4p mempunyai suku konstanta berapa?",3,"Suku tanpa variabel ialah 3.",6,9],
    ["Grafik y = 5x + 2 memotong sumbu y pada nilai berapa?",2,"Pada sumbu y, x = 0.",5,7],
    ["Jika 7b − 2b = kb, berapa k?",5,"7 − 2 = 5.",9,14],
    ["Persamaan 3x + 5 = 26 mempunyai penyelesaian berapa?",7,"3x = 21 sehingga x = 7.",9,21],
    ["Nilai 4a + 3b − a untuk a = 2 dan b = 5 berapa?",21,"3a + 3b = 6 + 15.",19,23],
    ["Biaya taksi dalam ribuan y = 7 + 4x untuk x km. Berapa biaya tambahan dari 2 km menjadi 6 km?",16,"Biaya tetap hilang dalam selisih; 4 × 4 = 16.",23,31],
    ["Dua titik pada garis adalah (0,4) dan (3,10). Berapa gradiennya?",2,"Perubahan y dibagi perubahan x adalah 6/3.",3,6],
    ["Lebar persegi panjang x dan panjangnya x + 4. Jika keliling 32, berapa lebarnya?",6,"2x + 2(x+4) = 32 sehingga 4x = 24.",8,10],
    ["Tarif 6 + 3x ribu menghasilkan total 27 ribu. Berapa x?",7,"3x = 21.",9,11],
    {"type":"order","prompt":"Urutkan penyederhanaan 2(3m−4) + m sampai ditemukan konstantanya.","correct":["Distribusikan 2 ke kedua suku dalam kurung.","Gabungkan 6m dan m pada hasil 6m−8+m.","Baca konstanta −8 dari bentuk akhir 7m−8."],"other":[],"why":"Distribusi menghasilkan 6m−8 sebelum m ditambahkan."},
    ["Dua paket A = 20 + 2x, B = 8 + 5x. Berapa x saat harga sama?",4,"12 = 3x sehingga x = 4.",3,6],
    ["Tiket kategori A Rp3.000 lebih mahal dari B. Dua A dan tiga B berharga Rp46.000. Berapa ribu harga B?",8,"Dalam ribuan, 2(b+3) + 3b = 46, sehingga 5b = 40.",11,9.2],
    ["Garis melalui (2,9) dan (5,18). Berapa y ketika x = 0?",3,"Gradien 3; dari x = 2 ke x = 0, y turun 6.",0,6],
    ["Jika 2(3x−1) = 4(x+2), berapa x?",5,"6x−2 = 4x+8 sehingga 2x = 10.",3,10],
    ["Tangki berisi 48 L lalu berkurang 3 L per menit. Setelah berapa menit isinya sama dengan tangki kedua yang mulai 8 L dan bertambah 2 L per menit?",8,"48−3t = 8+2t sehingga 40 = 5t.",10,5],
    ["Tiga bilangan bulat berurutan berjumlah 72. Berapa yang terbesar?",25,"Bilangan tengah 24; yang terbesar 25.",24,26],
    {"type":"multi","prompt":"Biaya linear tercatat 18 ribu untuk 2 unit dan 34 ribu untuk 6 unit. Pilih dua simpulan benar.","correct":["Tiap unit tambahan menaikkan biaya 4 ribu.","Biaya tetapnya 10 ribu."],"other":["Biaya untuk empat unit 24 ribu.","Biaya tetapnya sama dengan biaya dua unit."],"why":"Gradiennya 16/4=4 dan model biayanya 10+4x, sehingga empat unit berbiaya 26 ribu."}
  ]));
  math.set("812", t => numericSet(t, [
    ["Relasi ditulis (1,4), (2,4), (3,5). Berapa banyak anggota domain?",3,"Masukan berbeda ialah 1, 2 dan 3.",2,5],
    ["Pada pasangan (1,6), (2,6), (3,9), berapa banyak nilai hasil berbeda?",2,"Nilai keluaran yang berbeda adalah 6 dan 9.",3,6],
    ["Jika f(x) = x + 7, berapa f(2)?",9,"2 + 7 = 9.",14,5],
    ["Masukan 1, 2, 3 dipetakan menurut y = 2x. Berapa keluaran terbesar?",6,"Keluaran berturut-turut 2, 4, 6.",3,5],
    ["Dalam relasi tinggi air bertambah dari 3 ke 11 cm dalam 4 menit. Berapa kenaikan rata-rata cm per menit?",2,"Perubahan 8 dibagi 4.",8,3],
    ["Jika f(4) = 13, berapa keluaran untuk masukan 4?",13,"Notasi f(4) menyatakan nilai hasil saat masukannya 4.",4,17],
    ["Aturan y = 3x − 1. Berapa hasil untuk masukan nol?",-1,"3 × 0 − 1 = −1.",0,1],
    ["Diberi f(x) = 4x − 3. Untuk f(x) = 21, berapa x?",6,"4x = 24.",5,8],
    ["Tabel masukan 0, 2, 4 dan keluaran 3, 7, 11. Berapa laju perubahan per satu masukan?",2,"Keluaran bertambah 4 tiap kenaikan masukan 2.",4,3],
    ["Domain {−2,−1,0,1,2} memakai aturan x². Berapa banyak nilai hasil berbeda?",3,"Hasil berbeda 0, 1 dan 4.",5,4],
    ["Harga perjalanan 12 ribu untuk 2 km dan 21 ribu untuk 5 km. Berapa kenaikan ribu per km?",3,"Selisih harga 9 untuk selisih jarak 3.",4.2,9],
    ["Untuk g(x) = 2x + 1, berapa g(5) − g(2)?",6,"11 − 5 = 6.",3,16],
    ["Fungsi memilih sisa bagi 3 dari masukan 0, 1, 2, 3, 4. Berapa banyak anggota range?",3,"Sisa yang muncul hanya 0, 1 dan 2.",5,4],
    {"type":"order","prompt":"Suhu 8 °C pada menit 1 dan 20 °C pada menit 4. Urutkan cara mencari laju rata-ratanya dari pasangan catatan itu.","correct":["Pasangkan selisih suhu dengan selisih waktu yang sama.","Tuliskan rasio 12 °C terhadap 3 menit.","Sederhanakan menjadi 4 °C per menit."],"other":[],"why":"Perubahan suhu harus dibagi lama selang yang sama, bukan waktu akhir."},
    ["Data fungsi ialah (1,4), (2,5), (1,6), (3,5). Berapa pasangan minimal perlu dihapus agar setiap masukan punya tepat satu keluaran?",1,"Salah satu dari dua pasangan berawalan 1 harus dihapus.",2,0],
    ["Aturan y = 2x + 3 dibatasi x bilangan bulat 1 sampai 5. Berapa banyak hasil yang lebih dari 8?",3,"Hasil 5, 7, 9, 11, 13; tiga di antaranya lebih dari 8.",2,4],
    ["Sebuah aturan linear memberi f(2)=10 dan f(6)=22. Berapa f(9)?",31,"Laju per masukan 12/4 = 3; tiga langkah dari 6 menambah 9.",28,34],
    ["f(x) = x² untuk x di {−3,−2,2,3,4}. Berapa masukan yang menghasilkan angka 4?",2,"Masukan −2 dan 2 sama-sama menghasilkan 4.",1,3],
    ["Dua aturan f(x)=4x+1 dan g(x)=2x+9 berlaku pada domain bilangan bulat. Nilai masukan berapakah yang menghasilkan keluaran sama?",4,"Persamaan 4x+1 = 2x+9 memberi x=4.",8,5],
    ["Tarif awal 5 ribu ditambah 2 ribu per menit. Jika masukan menit bilangan bulat 0 sampai 8, berapa nilai terbesar dalam range (ribu rupiah)?",21,"Maksimum terjadi di 8, sehingga 5 + 16 = 21.",16,13],
    {"type":"multi","prompt":"Aturan (x+1)² menghasilkan 1, 4, 9, 16 saat x = 0, 1, 2, 3. Pilih dua simpulan benar.","correct":["Kenaikan keluaran dari x=1 ke x=2 adalah 5.","Laju perubahan rata-rata dari x=1 ke x=3 adalah 6."],"other":["Semua kenaikan per satu masukan bernilai sama.","Laju perubahan rata-rata dari x=1 ke x=3 adalah 12."],"why":"Selisih berturut-turut 3, 5, 7. Untuk selang 1 ke 3 nilainya (16−4)/2 = 6."}
  ]));
  math.set("823", t => numericSet(t, [
    ["Dua sudut berpelurus, satu 64°. Berapa derajat sudut lainnya?",116,"180−64 = 116.",26,64],
    ["Dua sudut segitiga 40° dan 55°. Berapa derajat sudut ketiga?",85,"Jumlah sudut segitiga 180°.",95,105],
    ["Segitiga siku-siku memiliki kaki 3 dan 4 cm. Berapa cm sisi miringnya?",5,"√(9+16) = 5.",7,1],
    ["Satu sudut siku-siku besarnya berapa derajat?",90,"Sudut siku-siku adalah seperempat putaran penuh.",45,180],
    ["Sudut puncak segitiga sama kaki 40°. Berapa derajat masing-masing sudut alas?",70,"Sisa 140° dibagi dua sama besar.",140,40],
    ["Panjang sisi miring 13 cm dan satu kaki 5 cm. Berapa cm kaki lainnya?",12,"√(169−25) = 12.",8,18],
    ["Dua jalan tegak lurus sepanjang 6 m dan 8 m menghubungkan A ke B melalui tikungan. Berapa meter jarak lurus A–B?",10,"√(36+64) = 10.",14,2],
    ["Sudut berpelurus memiliki perbandingan 2:3. Berapa derajat sudut kecil?",72,"2/5 × 180 = 72.",60,108],
    ["Dua sudut segitiga masing-masing x dan 2x; sudut ketiga 60°. Berapa x dalam derajat?",40,"3x + 60 = 180.",60,30],
    ["Persegi panjang 9 m kali 12 m. Berapa meter diagonal?",15,"√(81+144) = 15.",21,3],
    ["Segitiga siku-siku berkaki 7 cm dan 24 cm. Berapa kelilingnya dalam cm?",56,"Sisi miring 25, keliling 7+24+25=56.",31,48],
    ["Sudut luar segitiga 118°. Salah satu sudut dalam yang tidak berdekatan 43°. Berapa derajat sudut dalam lain yang tidak berdekatan?",75,"Dua sudut jauh berjumlah 118°, jadi 118−43=75.",62,161],
    ["Denah menunjukkan beda koordinat mendatar 5 satuan dan tegak 12 satuan. Berapa satuan jarak lurus?",13,"√(25+144)=13.",17,7],
    {"type":"order","prompt":"Garis tinggi segitiga sama sisi membagi sudut puncaknya sama besar. Urutkan alasan untuk menghitung satu bagian sudut.","correct":["Gunakan jumlah ketiga sudut 180° dan fakta bahwa semuanya sama.","Tetapkan tiap sudut, termasuk sudut puncak, sebesar 60°.","Bagi sudut puncak menjadi dua bagian 30°."],"other":[],"why":"Kesamaan sudut memberi 60°; pembelahan sudut tersebut memberi 30°."},
    ["Segitiga memiliki sudut x+10, 2x, dan 50 derajat. Berapa sudut terbesarnya dalam derajat?",80,"3x+60=180 memberi x=40, sehingga sudutnya 50, 80, 50.",40,90],
    ["Jalur A berjalan 8 m ke timur lalu 15 m ke utara. Berapa meter dapat dihemat jika memakai lintasan lurus?",6,"Jalan berbelok 23 m, lurus 17 m, hemat 6.",17,23],
    ["Layar persegi panjang diagonal 26 inci dan tinggi 10 inci. Berapa inci lebarnya?",24,"Lebar √(26²−10²)=24.",16,36],
    ["Segitiga sama kaki bersisi 13, 13, dan alas 10 cm. Berapa tinggi ke alas dalam cm?",12,"Tinggi membagi alas jadi 5 cm, lalu √(13²−5²)=12.",8,9],
    ["Sudut berpelurus adalah 3x+5 dan x+15 derajat. Berapa derajat sudut kecil?",55,"4x+20=180, sehingga x=40 dan sudut kecil 55°.",40,125],
    ["Persegi mempunyai diagonal 10√2 cm. Berapa luas persegi dalam cm²?",100,"Sisi 10 cm, luasnya 100 cm².",200,20],
    {"type":"multi","prompt":"Segitiga bertitik A(−2,1), B(4,1), C(4,9). Pilih dua simpulan benar.","correct":["AB panjangnya 6 dan BC panjangnya 8.","Keliling segitiga adalah 24 satuan."],"other":["AC panjangnya 14 satuan.","Luas segitiga adalah 48 satuan persegi."],"why":"AC = √(6²+8²) = 10. Keliling 24 dan luas 24 satuan persegi."}
  ]));
  math.set("824", t => numericSet(t, [
    ["Lingkaran berkeliling 40 cm. Berapa cm panjang busur seperempat lingkaran?",10,"Seperempat dari 40 ialah 10.",20,5],
    ["Luas lingkaran 100 cm². Berapa cm² luas juring bersudut 90°?",25,"90/360 × 100 = 25.",50,90],
    ["Prisma beralas 12 cm² dan tinggi 5 cm. Berapa cm³ volumenya?",60,"Volume = luas alas × tinggi.",17,30],
    ["Keliling lingkaran berjari-jari 7 cm, dengan π=22/7, berapa cm?",44,"2 × 22/7 × 7 = 44.",22,154],
    ["Busur setengah lingkaran dengan keliling penuh 72 cm panjangnya berapa cm?",36,"Setengah dari 72 ialah 36.",72,18],
    ["Sebuah kubus bersisi 3 cm. Berapa cm³ volumenya?",27,"3 × 3 × 3 = 27.",9,18],
    ["Luas alas prisma 20 cm² dan volume 120 cm³. Berapa cm tingginya?",6,"120/20 = 6.",100,24],
    ["Lingkaran berjari-jari 14 cm memiliki busur bersudut 90°. Pakai π=22/7. Berapa cm panjang busur?",22,"Keliling 88 cm, seperempatnya 22.",44,154],
    ["Juring bersudut 120° pada lingkaran seluas 330 cm². Berapa cm² luasnya?",110,"120/360 × 330 = 110.",120,220],
    ["Prisma beralas segitiga dengan alas 8 cm dan tinggi segitiga 6 cm, panjang prisma 10 cm. Berapa cm³ volumenya?",240,"Luas segitiga 24 cm², dikali 10 menjadi 240.",480,120],
    ["Kotak 4 × 5 × 9 cm terisi air setengah kapasitas. Berapa cm³ air di dalamnya?",90,"Kapasitas 180 cm³, setengahnya 90.",180,45],
    ["Busur 12 cm pada lingkaran berkeliling 48 cm memiliki sudut pusat berapa derajat?",90,"12/48 × 360 = 90.",45,120],
    ["Sebuah juring seluas 30 cm² merupakan seperenam lingkaran. Berapa cm² luas seluruh lingkaran?",180,"30 × 6 = 180.",5,60],
    {"type":"order","prompt":"Wadah berbentuk balok berisi 120 cm³ air. Tambahkan 30 cm³ tanpa tumpah, lalu tuang separuh isinya ke gelas. Urutkan pencatatan volume air yang tertinggal.","correct":["Mulai dari isi 120 cm³.","Tambahkan 30 cm³ sehingga isi berubah menjadi 150 cm³.","Ambil separuh dari 150 cm³ dan sisakan 75 cm³."],"other":[],"why":"Separuh dihitung dari volume sesudah penambahan."},
    ["Taman berbentuk juring 90° berjari-jari 14 m. Berapa meter panjang pagar di seluruh tepi termasuk dua jari-jari, π=22/7?",50,"Busur 22 m ditambah dua jari-jari total 28 m.",22,44],
    ["Lintasan sepanjang 33 m mengikuti lingkaran keliling 88 m. Berapa derajat sudut pusat lintasan?",135,"33/88 × 360 = 135.",120,150],
    ["Dua juring berjari-jari sama bersudut 45° dan 135°. Jika luas pertama 28 cm², berapa cm² luas kedua?",84,"Pada jari-jari sama, luas sebanding sudut sehingga dikali tiga.",56,63],
    ["Tangki prisma beralas 0,5 m² dan tinggi 0,8 m. Berapa liter air pada keadaan 75% penuh?",300,"Volume penuh 0,4 m³ = 400 L; 75% ialah 300 L.",400,30],
    ["Sebuah prisma volumenya 540 cm³. Alasnya segitiga beralas 12 cm, tinggi 9 cm. Berapa cm panjang prisma?",10,"Luas alas 54 cm², 540/54 = 10.",5,15],
    ["Jumlah luas dua alas prisma sama adalah 52 cm². Jika volume 208 cm³, berapa cm tingginya?",8,"Satu alas 26 cm², lalu 208/26 = 8.",4,16],
    {"type":"multi","prompt":"Busur A sepanjang 15 cm bersudut pusat 60°. Busur B pada lingkaran yang sama bersudut 144°. Pilih dua pernyataan benar.","correct":["Panjang busur B adalah 36 cm.","Keliling lingkaran itu 90 cm."],"other":["Busur A meliputi seperempat keliling.","Rasio panjang B terhadap A adalah 3:2."],"why":"Busur A seperenam keliling. Pada lingkaran sama, panjang sebanding dengan sudut pusat."}
  ]));
  math.set("911", t => numericSet(t, [
    ["Titik (2,3) digeser 4 satuan ke kanan. Berapa koordinat x akhirnya?",6,"x bertambah 4 dari 2 menjadi 6.",2,-2],
    ["Bayangan titik (5,−2) pada sumbu y mempunyai koordinat x berapa?",-5,"Refleksi pada sumbu y membalik tanda x.",5,2],
    ["Titik (2,3) didilatasi faktor 3 berpusat O. Berapa koordinat y bayangan?",9,"Koordinat y dikalikan 3.",6,3],
    ["Titik (4,7) dicerminkan pada sumbu x. Berapa koordinat y barunya?",-7,"Refleksi pada sumbu x membalik tanda y.",7,-4],
    ["Garis sepanjang 8 cm digeser ke kiri 3 cm. Berapa cm panjang bayangannya?",8,"Translasi mempertahankan panjang.",5,11],
    ["Sisi persegi 5 cm didilatasi faktor 2. Berapa cm sisi baru?",10,"Panjang dikalikan faktor 2.",25,7],
    ["Titik (−1,6) bergerak turun 4 satuan. Berapa y akhir?",2,"6−4 = 2.",10,-2],
    ["Titik (−3,4) mengalami translasi (5,−7). Berapa koordinat y akhirnya?",-3,"4 + (−7) = −3.",3,2],
    ["Titik (2,5) dicerminkan pada garis y=x. Berapa koordinat x bayangan?",5,"Refleksi pada y=x menukar x dan y.",2,-2],
    ["Segitiga luasnya 12 cm² didilatasi faktor 3. Berapa cm² luas bayangan?",108,"Luas bertambah dengan faktor 3², jadi 12 × 9.",36,72],
    ["A(1,3) dipindah ke A′(6,1) dengan translasi. Titik B(−2,4) mengikuti translasi itu. Berapa x B′?",3,"Vektor perpindahan (5,−2), sehingga −2+5=3.",5,-7],
    ["Titik (−4,6) didilatasi faktor 1/2 berpusat O. Berapa x barunya?",-2,"Setengah dari −4 adalah −2.",2,-8],
    ["Keliling bangun asal 18 cm, setelah dilatasi 54 cm. Berapa faktor skala positif?",3,"Keliling berbanding lurus dengan faktor skala.",9,36],
    {"type":"order","prompt":"Titik (8,3) dicerminkan pada garis x=5. Urutkan cara menentukan bayangannya.","correct":["Tentukan bahwa titik asal tiga satuan di kanan garis cermin.","Pindahkan jarak tiga satuan itu ke kiri dari x=5 sambil mempertahankan y.","Catat hasil (2,3)."],"other":[],"why":"Bayangan berjarak tegak lurus sama dari garis cermin, pada sisi berlawanan."},
    ["Titik (2,1) digeser 3 ke kanan lalu dicerminkan pada sumbu y. Berapa x hasil akhir?",-5,"Setelah digeser x=5, lalu dicerminkan menjadi −5.",1,5],
    ["Sebuah persegi luas 16 cm² didilatasi hingga luas 144 cm². Berapa faktor skala positif?",3,"Rasio luas 9, sehingga rasio panjang √9=3.",9,6],
    ["Dilatasi berpusat di (1,1) dengan faktor 3 memetakan titik (3,2). Berapa x bayangan?",7,"Selisih x dari pusat 2 dikali 3 lalu ditambah 1.",9,6],
    ["Sebuah titik dicerminkan pada x=4 menjadi x=−2. Berapa x titik asal?",10,"Bayangan enam satuan kiri cermin, asal enam satuan di kanannya.",6,2],
    ["Balok sebangun memiliki keliling alas asal 20 cm dan bayangan 30 cm. Luas salah satu sisi asal 16 cm². Berapa cm² luas sisi bayangan yang bersesuaian?",36,"Faktor panjang 1,5; luas dikali 2,25 sehingga menjadi 36.",24,54],
    ["Titik berkoordinat y=−3 dicerminkan pada sumbu x, lalu digeser turun 7. Berapa y akhirnya?",-4,"Refleksi memberi y=3, lalu 3−7=−4.",4,-10],
    {"type":"multi","prompt":"Segmen panjang 15 cm ditranslasi kemudian didilatasi berfaktor positif, hingga panjang akhir 6 cm. Pilih dua simpulan benar.","correct":["Translasi mempertahankan panjang 15 cm.","Faktor dilatasi adalah 0,4."],"other":["Faktor dilatasi adalah 2,5.","Arah translasi dapat diketahui dari kedua panjang tersebut."],"why":"Faktor dilatasi adalah panjang baru dibagi panjang semula; panjang saja tidak memberi arah perpindahan."}
  ]));
  math.set("912", t => numericSet(t, [
    ["Berapa akar kuadrat utama dari 81?",9,"Bilangan taknegatif dengan kuadrat 81 ialah 9.",8,18],
    ["Pada notasi ilmiah 6 × 10³, berapa nilai bilangannya?",6000,"6 dikali seribu.",600,60000],
    ["Berapa nilai 2⁵?",32,"2 × 2 × 2 × 2 × 2 = 32.",10,25],
    ["Faktor panjang bangun ruang 2. Berapa faktor perubahan volumenya?",8,"Faktor volume ialah pangkat tiga faktor panjang.",4,6],
    ["Berapa √0,49?",0.7,"0,7 × 0,7 = 0,49.",0.07,7],
    ["Berapa pangkat n sehingga 100.000 = 10ⁿ?",5,"Lima faktor 10 menghasilkan 100.000.",4,6],
    ["Rusuk kubus 4 cm. Berapa cm³ volumenya?",64,"4³ = 64.",16,12],
    ["Ukuran 0,00032 m ditulis 3,2 × 10ⁿ m. Berapa n?",-4,"Koma digeser empat tempat ke kanan pada koefisien sehingga pangkatnya −4.",4,-3],
    ["√(144/9) sama dengan berapa?",4,"144/9 = 16 lalu akar utama 16 ialah 4.",16,12],
    ["Volume awal 18 cm³, semua panjang dikali 3. Berapa cm³ volume baru?",486,"Volume dikali 27, sehingga 18 × 27 = 486.",54,162],
    ["Jika 5³ × 5² = 5ⁿ, berapa n?",5,"Pada perkalian pangkat berbasis sama, pangkat dijumlahkan.",6,1],
    ["Hasil 8 × 10⁶ dibagi 2 × 10³ adalah berapa, dengan kedua bilangan notasi ilmiah diperlakukan sebagai satu kesatuan?",4000,"8/2 × 10³ = 4.000.",400,40000],
    ["Sebuah lantai persegi luasnya 2,25 m². Berapa meter panjang sisinya?",1.5,"Akar utama 2,25 ialah 1,5.",1.25,4.5],
    {"type":"order","prompt":"Dua benda sebangun berasio panjang kecil:besar = 1:2, dan volume besar 96 cm³. Urutkan cara menemukan volume kecil.","correct":["Ambil pangkat tiga dari rasio panjang untuk mendapat rasio volume 1:8.","Kalikan 96 cm³ dengan bagian 1/8.","Nyatakan volume kecil 12 cm³."],"other":[],"why":"Perubahan tiga dimensi membuat rasio volume menjadi pangkat tiga rasio panjang."},
    ["Kubus volume 216 cm³ diperkecil menjadi volume 27 cm³. Berapa cm selisih panjang rusuknya?",3,"Rusuk awal 6 dan rusuk baru 3, selisih 3.",9,6],
    ["Akar 70 berada di antara dua bilangan bulat berurutan. Berapa yang lebih kecil?",8,"8²=64 dan 9²=81, sehingga √70 di antara 8 dan 9.",7,9],
    ["Sebanyak 3 × 10⁴ butir, tiap butir massa 2 × 10⁻³ g. Berapa gram massa total?",60,"3 × 2 × 10¹ = 60.",6,600],
    ["Kotak sebangun A dan B berasio panjang 2:3. Volume A 64 cm³. Berapa cm³ volume B?",216,"64 × (3/2)³ = 216.",96,144],
    ["Jika 2ˣ × 4² = 2⁹, berapa x?",5,"4² = 2⁴, sehingga x+4=9.",7,3],
    ["Jarak 1,2 × 10⁶ m ditempuh dalam 3 × 10³ s. Berapa m/s kelajuannya?",400,"1,2/3 × 10³ = 400.",40,4000],
    {"type":"multi","prompt":"Panjang rusuk kubus diperbesar 10%; volume awalnya 1.000 cm³. Pilih dua hasil benar.","correct":["Faktor volume baru adalah 1,331.","Kenaikan volume sebesar 331 cm³."],"other":["Volume baru adalah 1.100 cm³.","Kenaikan volume persis 30%."],"why":"Tiga dimensi masing-masing dikali 1,1 sehingga faktor volume 1,1³ = 1,331."}
  ]));
  math.set("923", t => numericSet(t, [
    ["Median dari data 2, 5, 8 adalah berapa?",5,"Nilai tengah data terurut ialah 5.",2,8],
    ["Rata-rata 4, 6, 8 adalah berapa?",6,"Jumlah 18 dibagi 3 = 6.",18,4],
    ["Dadu adil bersisi enam bernomor 1–6. Peluang angka genap berapa persen?",50,"Tiga dari enam sisi genap, jadi 50%.",33.33,66.67],
    ["Berapa median 1, 3, 7, 9?",5,"Rata-rata dua nilai tengah 3 dan 7 ialah 5.",3,7],
    ["Kotak berisi 3 bola merah, 1 biru identik kecuali warna. Berapa persen peluang mengambil biru secara acak?",25,"Satu dari empat bola biru.",75,33.33],
    ["Berapa jangkauan data 12, 18, 15, 21?",9,"21−12 = 9.",12,15],
    ["Dua koin adil dilempar. Berapa banyak hasil berurutan yang mungkin bila tiap koin punya dua sisi?",4,"Dua kemungkinan bagi masing-masing memberi 2 × 2 = 4.",2,3],
    ["Rata-rata lima nilai 8. Berapa jumlah kelima nilai?",40,"Jumlah = rata-rata × banyak nilai.",13,1.6],
    ["Data 12, 4, 7, 3, 9, 5. Berapa mediannya?",6,"Urutan 3,4,5,7,9,12; rata-rata 5 dan 7 = 6.",7,5],
    ["Dua koin adil dan independen dilempar. Berapa persen peluang keduanya bergambar?",25,"Peluang 1/2 × 1/2 = 1/4.",50,75],
    ["Rata-rata empat bilangan adalah 10. Tiga di antaranya 7, 12, dan 8. Berapa bilangan keempat?",13,"Jumlah keempatnya 40 dikurangi 27 memberi 13.",10,14],
    ["Dadu adil dilempar sekali. Berapa persen peluang hasil lebih dari 2, dibulatkan ke persen utuh terdekat?",67,"Empat dari enam hasil memberi 66,67%, dibulatkan 67%.",33,50],
    ["Data 3, 4, 4, 5, 9. Nilai terbesar diubah menjadi 19. Berapa median baru?",4,"Nilai tengah tetap 4 setelah nilai terakhir berubah.",7,6],
    {"type":"order","prompt":"Kotak berisi lima kartu A dan tiga B. Satu kartu A dimasukkan sebelum sebuah kartu diambil secara acak. Urutkan cara mencari peluang B sesudah penambahan.","correct":["Catat isi baru enam A dan tiga B.","Hitung total baru sembilan kartu dari isi tersebut.","Bagi tiga kartu B dengan sembilan kartu sehingga peluangnya 1/3."],"other":[],"why":"Penambahan kartu mengubah penyebut peluang sebelum pengambilan."},
    ["Kelas A berisi 10 siswa dengan rata-rata 72, B berisi 20 siswa dengan rata-rata 81. Berapa rata-rata gabungan?",78,"(720+1.620)/30 = 78.",76.5,81],
    ["Data 3, 6, 8, 8, 10 memiliki median 8. Jika satu nilai 2 ditambahkan, berapa median baru?",7,"Enam data terurut menjadi 2,3,6,8,8,10; tengahnya 6 dan 8.",8,6],
    ["Kotak berisi 2 merah dan 2 biru. Dua bola diambil tanpa pengembalian. Berapa persen peluang tepat satu dari tiap warna, dibulatkan ke persen utuh?",67,"Merah-biru dan biru-merah masing-masing berpeluang 1/3, total 2/3.",50,33],
    ["Dua kelompok berukuran sama memiliki rata-rata 6 dan 12. Setelah satu nilai 20 diganti 8 pada kelompok kedua berisi 4 orang, berapa rata-rata baru kelompok kedua?",9,"Jumlah kelompok kedua turun 12; rata-rata turun 3 dari 12 menjadi 9.",10,8],
    ["Lima data terurut 2, 4, x, 8, 11 memiliki rata-rata 6. Berapa median kumpulan itu?",5,"Jumlah 30 dikurangi 25 memberi x=5. Nilai x terletak di tengah.",6,7],
    ["Frekuensi angka pada 30 lemparan koin ialah 18. Berapa poin persentase selisih frekuensi relatif angka dari peluang teoritis koin adil?",10,"18/30 = 60%, berbeda 10 poin persentase dari 50%.",20,8],
    {"type":"multi","prompt":"Dadu adil dilempar dua kali secara independen dan hasil dibaca berurutan. Pilih dua pernyataan benar.","correct":["Ada 36 pasangan hasil yang sama mungkin.","Ada enam pasangan yang jumlahnya tujuh."],"other":["Pasangan (1,6) dan (6,1) harus dihitung sebagai satu hasil.","Peluang jumlah tujuh adalah 1/3."],"why":"Setiap hasil lemparan pertama berpasangan dengan enam hasil kedua. Enam dari 36 pasangan berjumlah tujuh."}
  ]));
  math.set("924", t => numericSet(t, [
    ["Dua persamaan x+y=8 dan x−y=2. Berapa x?",5,"Jumlahkan persamaan sehingga 2x = 10.",3,6],
    ["Survei mengambil 10 siswa dari tiap kelas di 6 kelas. Berapa jumlah sampel?",60,"10 × 6 = 60.",16,6],
    ["Dalam 80 lemparan koin adil, berapa frekuensi harapan sisi angka?",40,"80 × 1/2 = 40.",80,20],
    ["Jika x=3 dan x+y=10, berapa y?",7,"10−3 = 7.",13,3],
    ["Satu dadu adil dilempar 60 kali. Berapa frekuensi harapan angka 1?",10,"60 × 1/6 = 10.",6,60],
    ["Populasi terdiri atas 120 murid. Sampel 30 orang merupakan berapa persen populasi?",25,"30/120 = 1/4 = 25%.",30,40],
    ["Dua harga a dan b memenuhi 2a+b=17 dan a=5. Berapa b?",7,"17−10 = 7.",12,3],
    ["Jumlah dua bilangan 24 dan selisihnya 6. Berapa bilangan yang lebih kecil?",9,"Bilangan besar 15, kecil 9; jumlah 24 dan selisih 6.",15,12],
    ["Kelas A 60 siswa dan B 40 siswa. Dari sampel proporsional 25, berapa orang diambil dari B?",10,"40% × 25 = 10.",15,20],
    ["Peluang menang permainan 0,3 pada tiap putaran. Dalam 200 putaran berapa harapan jumlah kemenangan?",60,"200 × 0,3 = 60.",30,140],
    ["Dua pulpen dan satu buku 14 ribu, satu pulpen dan satu buku 10 ribu. Berapa ribu harga satu pulpen?",4,"Selisih kedua tagihan mewakili satu pulpen.",6,10],
    ["Jika x+2y=18 dan x=2y, berapa y?",4.5,"2y+2y=18 sehingga y=4,5.",9,6],
    ["Empat anggota dipilih dari kelompok 40 dan delapan dari kelompok 80. Berapa persen tiap kelompok yang terambil?",10,"4/40 dan 8/80 keduanya 10%.",12,20],
    {"type":"order","prompt":"Sebuah dadu adil akan dilempar 90 kali. Urutkan cara menentukan frekuensi harapan hasil yang lebih dari empat.","correct":["Temukan hasil yang memenuhi, yaitu 5 dan 6.","Gunakan dua dari enam sisi untuk memperoleh peluang 1/3.","Kalikan 90 dengan 1/3 agar mendapat harapan 30 kejadian."],"other":[],"why":"Frekuensi harapan adalah banyak percobaan dikali peluang kejadian."},
    ["Sepuluh tiket terdiri atas dewasa Rp12.000 dan anak Rp7.000. Total Rp95.000. Berapa tiket dewasa?",5,"Jika semua anak total 70 ribu; selisih 25 ribu dibagi kenaikan 5 ribu per dewasa.",4,6],
    ["Koperasi membeli 3 pensil dan 2 buku seharga 21 ribu; 2 pensil dan 2 buku seharga 18 ribu. Berapa ribu harga satu buku?",6,"Selisih memberi pensil 3. Dua buku = 18−6 = 12.",3,9],
    ["Dua jenjang berisi 180 dan 120 murid. Survei secara proporsional memerlukan 50 siswa. Berapa dari jenjang pertama?",30,"180/300 × 50 = 30.",25,20],
    ["Dalam 300 putaran dengan peluang menang 0,2, tercatat 72 kemenangan. Berapa kemenangan aktual di atas frekuensi harapan?",12,"Harapan 60, hasil aktual 72, selisih 12.",60,72],
    ["Harga 4 roti dan 3 susu 29 ribu. Harga 2 roti dan 3 susu 19 ribu. Berapa ribu biaya dua roti dan satu susu?",13,"Dua roti 10 ribu, tiga susu 9 ribu, jadi total yang ditanya 13 ribu.",8,19],
    ["Keping adil dilempar dua kali per percobaan. Pada 120 percobaan, berapa harapan kejadian kedua lemparan berbeda?",60,"Dua dari empat pasangan hasil berbeda, jadi 120 × 1/2 = 60.",30,90],
    {"type":"multi","prompt":"Tiga kelompok berisi 80, 60, dan 60 orang. Sampel awalnya 8, 6, dan 3. Pilih dua simpulan benar.","correct":["Kelompok ketiga baru tersampel 5%.","Perlu tambahan 3 orang pada kelompok ketiga agar tiap kelompok tersampel 10%."],"other":["Sampel awal sudah proporsional karena dua kelompok berukuran sama.","Kelompok pertama kurang dua orang untuk mencapai 10%."],"why":"Delapan dari 80 dan enam dari 60 sama-sama 10%, sedangkan tiga dari 60 hanya 5%."}
  ]));
  // REGISTRATIONS
})();
