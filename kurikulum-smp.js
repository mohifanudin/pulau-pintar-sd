// Setiap kartu memuat istilah, pengertian, kasus, simpulan tepat, miskonsepsi, dan alasan.
// Urutan tema per semester merupakan rancangan latihan untuk Fase D.
(() => {
  const topics = [];
  const phaseDocument = "https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf";
  const islamBooks = {
    7: ["Pendidikan Agama Islam dan Budi Pekerti untuk SMP Kelas VII", "pendidikan-agama-islam-dan-budi-pekerti-untuk-smp-kelas-vii"],
    8: ["Pendidikan Agama Islam dan Budi Pekerti untuk SMP Kelas VIII", "pendidikan-agama-islam-dan-budi-pekerti-untuk-smp-kelas-viii"],
    9: ["Pendidikan Agama Islam dan Budi Pekerti untuk SMP/MTs Kelas IX", "pendidikan-agama-islam-dan-budi-pekerti-untuk-smpmts-kelas-ix"]
  };

  function rotateChoices(choices, offset) {
    return choices.slice(offset).concat(choices.slice(0, offset));
  }

  function addTopic(grade, semester, chapter, subject, page, title, cards) {
    const terms = cards.map(card => card[0]);
    const questions = [];
    const definitions = cards.map(([term, meaning]) => term + " — " + meaning.charAt(0).toLowerCase() + meaning.slice(1) + ".");
    for (const [i, [term, meaning, example, conclusion, mistake, explanation]] of cards.entries()) {
      const basicOptions = rotateChoices(terms, (i + semester) % 3);
      questions.push({level: 1, type: "single", skill: term,
        prompt: meaning + ". Istilah mana yang sesuai?", options: basicOptions,
        answer: [basicOptions.indexOf(term)], why: term + " — " + meaning.charAt(0).toLowerCase() + meaning.slice(1) + "."});
      const appliedOptions = rotateChoices(terms, (i + grade) % 3);
      questions.push({level: 2, type: "single", skill: term,
        prompt: example + " Konsep manakah yang paling langsung ditunjukkan?",
        options: appliedOptions, answer: [appliedOptions.indexOf(term)], why: explanation});
      const next = cards[(i + 1) % cards.length];
      const paired = [
        ["A — " + conclusion, true], ["A — " + mistake, false],
        ["B — " + next[4], false], ["B — " + next[3], true]
      ];
      const positions = rotateChoices(paired, (grade + semester + i) % 4);
      questions.push({level: 3, type: "multi", skill: term,
        prompt: "A. " + example + " B. " + next[2] + " Pilih satu simpulan yang tepat untuk A dan satu untuk B.",
        options: positions.map(choice => choice[0]), answer: positions.flatMap((choice, idx) => choice[1] ? [idx] : []),
        why: "A — " + explanation + " B — " + next[5]});
    }
    const book = islamBooks[grade];
    const [,, workedExample, workedConclusion,, workedReason] = cards[0];
    const summary = definitions.join(" ") + "\n\n" + workedExample + " " + workedConclusion + " " + workedReason;
    topics.push({grade, semester, subject, chapter, title, summary,
      sourceTitle: page ? "Capaian Pembelajaran Fase D · " + subject + " · BSKAP 046/H/KR/2025, hlm. PDF " + page : book[0],
      sourceUrl: page ? phaseDocument + "#page=" + page : "https://buku.kemendikdasmen.go.id/katalog/" + book[1],
      skills: terms, questions});
  }

  addTopic(7, 1, 1, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Pedoman hidup dan mengingat Allah", [
    ["Al-Qur’an","Kitab suci umat Islam yang diwahyukan Allah kepada Nabi Muhammad saw.","Naila mempelajari makna ayat dan menimbang cara mengamalkannya.","Memahami makna membantu menghubungkan bacaan dengan tindakan.","Membacanya berarti tidak perlu memperhatikan perilaku.","Al-Qur’an menjadi pedoman hidup."],
    ["Sunah","Tuntunan Nabi Muhammad saw. melalui perkataan, perbuatan, dan persetujuan beliau","Farhan mempelajari contoh Nabi dalam melaksanakan salat.","Keteladanan Nabi membantu memahami pelaksanaan ibadah.","Setiap kebiasaan teman otomatis disebut sunah Nabi.","Rujukannya ialah tuntunan Rasulullah."],
    ["Zikir","Mengingat Allah melalui hati dan ungkapan yang baik","Sesudah salat, Salma menyebut nama Allah dengan penuh perhatian.","Zikir melatih kesadaran untuk mengingat Allah.","Zikir hanya bermakna bila terdengar semua orang.","Mengingat Allah tidak bergantung pada penonton."],
  ]);
  addTopic(7, 2, 2, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Menjaga lisan dan menilai kabar", [
    ["Gibah","Membicarakan keburukan orang yang tidak hadir dan tidak ia sukai, meski hal itu benar","Teman-teman membahas kekurangan Rafi untuk hiburan saat ia tidak hadir.","Hentikan pembicaraan yang merugikan itu.","Semua cerita yang benar pasti boleh dijadikan hiburan.","Kebenaran cerita tidak menghapus kewajiban menjaga kehormatan."],
    ["Tabayun","Mengecek kejelasan atau kebenaran berita sebelum menyikapinya","Pesan berantai menuduh seorang siswa. Sinta memeriksa sumber tanpa menyebarkannya.","Pemeriksaan mencegah tuduhan tanpa dasar.","Membagikan dahulu mempermudah koreksi tanpa risiko.","Penyebaran awal dapat merugikan orang lain."],
    ["Muhasabah","Menilai diri untuk memperbaiki tindakan","Sepulang sekolah Dimas mengingat perkataannya lalu berencana meminta maaf.","Refleksi memberi arah perbaikan.","Menilai diri cukup dengan mencari kesalahan teman.","Perhatian diarahkan pada tindakan sendiri."],
  ]);
  addTopic(8, 1, 1, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Integritas dan kepedulian terhadap alam", [
    ["Amanah","Menjalankan kepercayaan dan menjaga titipan","Bendahara menyimpan uang kelas sesuai kesepakatan dan membuat catatan lengkap.","Anggota kelas dapat memeriksa penggunaannya.","Titipan dapat dipakai sesuka pemegangnya.","Pengelola terikat tujuan yang dipercayakan."],
    ["Jujur","Menyampaikan hal sesuai kenyataan","Nisa mencatat hasil panen kebun apa adanya walau hasilnya lebih sedikit.","Data nyata dapat dipakai memperbaiki cara berkebun.","Angka boleh dibesarkan supaya sekolah terlihat baik.","Kejujuran berlaku juga saat hasil mengecewakan."],
    ["Menjaga kelestarian","Merawat nikmat alam dan menghindari kerusakan","Siswa mengatur penyiraman menurut kebutuhan agar air tidak terbuang.","Penghematan air menunjukkan kepedulian pada ciptaan.","Mensyukuri air berarti boleh menghabiskannya.","Syukur dapat tampak dalam cara menggunakan nikmat."],
  ]);
  addTopic(8, 2, 2, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Toleransi dan muamalah", [
    ["Tasamuh","Sikap toleran yang menghormati perbedaan","Panitia memberi waktu teman menjalankan ibadahnya sebelum kegiatan bersama.","Kegiatan tetap terbuka bagi peserta berbeda keyakinan.","Menghormati mengharuskan semua orang menyeragamkan ibadah.","Penghormatan dan keseragaman berbeda."],
    ["Jual beli yang jujur","Pertukaran barang dengan keterbukaan dan kesepakatan","Penjual memberi tahu bahwa sampul buku bekasnya robek sebelum pembeli memutuskan.","Pembeli dapat mengambil keputusan dengan informasi cukup.","Cacat harus disembunyikan sampai pembayaran selesai.","Keterbukaan menjaga kepercayaan dalam transaksi."],
    ["Tanggung jawab utang","Kewajiban peminjam memenuhi kesepakatan dengan pemberi pinjaman","Amin mencatat pinjaman dan menghubungi pemilik sebelum tenggat ketika kesulitan.","Komunikasi dan usaha melunasi menjaga amanah.","Diam sampai ditagih adalah satu-satunya cara menghormati pemilik.","Kesepakatan perlu dijaga secara terbuka."],
  ]);
  addTopic(9, 1, 1, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Ilmu, adab, dan pertanggungjawaban", [
    ["Semangat mencari ilmu","Kesungguhan belajar dan mencari penjelasan yang benar","Fina belum memahami pelajaran lalu membandingkan sumber dan bertanya dengan santun.","Bertanya dan menelaah sumber membantu pemahaman.","Menyalin jawaban tanpa memahami sudah cukup disebut mendalami ilmu.","Belajar melibatkan usaha memahami."],
    ["Adab berkomunikasi","Cara menyampaikan pesan yang menjaga kebenaran dan kehormatan","Siswa mengoreksi kesalahan temannya secara pribadi dengan bahasa sopan.","Koreksi dapat membangun tanpa mempermalukan.","Semakin banyak orang menonton, semakin santun koreksinya.","Cara menyampaikan memengaruhi martabat teman."],
    ["Iman kepada hari akhir","Keyakinan bahwa kehidupan dunia diikuti pertanggungjawaban di akhirat","Seorang remaja tetap mengembalikan barang meski tidak ada yang melihat.","Kesadaran pertanggungjawaban mendukung perilaku baik.","Tiada saksi manusia berarti perbuatan tak berarti.","Iman mendorong tanggung jawab dalam keadaan tersembunyi."],
  ]);
  addTopic(9, 2, 2, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Ikhtiar, kasih sayang, dan tawakal", [
    ["Ikhtiar","Usaha sungguh-sungguh memilih dan menjalankan langkah yang baik","Menjelang ujian, Faris membuat jadwal belajar dan memperbaiki kesalahan latihan.","Upaya nyata merupakan bentuk ikhtiar.","Menerima takdir berarti menolak belajar.","Manusia tetap bertanggung jawab atas usahanya."],
    ["Tawakal","Menyerahkan hasil kepada Allah setelah berusaha","Setelah mempersiapkan lomba dengan baik, Zahra berdoa dan menerima hasilnya.","Tawakal berjalan bersama usaha.","Tawakal berarti sengaja meninggalkan persiapan.","Berserah diri bukan alasan mengabaikan kewajiban."],
    ["Kasih sayang terhadap ciptaan","Sikap memelihara sesama dan alam sebagai amanah","Warga membersihkan sungai bersama agar makhluk di sekitarnya dapat hidup lebih baik.","Merawat lingkungan dapat mewujudkan tanggung jawab manusia di bumi.","Kasih sayang hanya berlaku saat ada hadiah.","Pemeliharaan ciptaan memiliki nilai dalam tindakan sehari-hari."],
  ]);
  addTopic(7, 1, 1, "Pendidikan Pancasila", 85, "Lahirnya dasar negara", [
    ["Sidang BPUPK","Forum yang membahas dasar negara menjelang kemerdekaan","Sukarno mengemukakan gagasan dasar negara pada 1 Juni 1945.","Gagasan itu bagian dari proses sebelum kemerdekaan.","Semua tahap selesai pada hari pidato itu.","Perumusan berlanjut setelah sidang."],
    ["Panitia Sembilan","Panitia yang menyusun Piagam Jakarta","Sembilan tokoh merumuskan naskah pada 22 Juni 1945.","Piagam Jakarta merupakan tahap perumusan.","Naskah itu dibuat sesudah pengesahan UUD 1945.","Juni mendahului pengesahan Agustus."],
    ["Sidang PPKI","Forum yang mengesahkan UUD 1945 setelah proklamasi","Pada 18 Agustus 1945 UUD disahkan dengan dasar negara dalam pembukaannya.","Rumusan final dapat dibaca di Pembukaan UUD 1945.","Semua sila tercantum sebagai judul tiap pasal.","Rumusan terdapat dalam alinea keempat Pembukaan."],
  ]);
  addTopic(7, 2, 2, "Pendidikan Pancasila", 85, "Norma dan keberagaman", [
    ["Norma kesopanan","Patokan perilaku santun dalam pergaulan","Pengunjung menunggu tuan rumah mempersilakan masuk.","Tindakan memperhatikan tata krama.","Kebiasaan itu harus seragam di semua daerah.","Bentuk kesopanan dapat berbeda menurut lingkungan."],
    ["Norma kesusilaan","Patokan yang berkaitan dengan suara hati tentang baik dan buruk","Mira merasa bersalah menyalin jawaban meski tidak terlihat guru.","Suara hati mendorong Mira mengakui tindakannya.","Tanpa pengawasan tak ada pertimbangan moral.","Kejujuran berlaku meski tidak diawasi."],
    ["Norma hukum","Aturan yang ditetapkan pihak berwenang dan dapat ditegakkan secara resmi","Pengendara menghadapi sanksi resmi karena melanggar aturan lalu lintas.","Penindakan terkait ketentuan yang berlaku.","Semua pelanggaran tata krama otomatis mendapat tilang.","Sanksi resmi mengikuti jenis aturan dan kewenangan."],
  ]);
  addTopic(8, 1, 1, "Pendidikan Pancasila", 85, "Konstitusi dan kehidupan bersama", [
    ["Konstitusi","Hukum dasar yang mengatur penyelenggaraan negara","Siswa mencari jaminan pendidikan pada UUD NRI Tahun 1945.","UUD menjadi rujukan dasar ketatanegaraan.","Tata tertib kelas dapat mengganti UUD.","Aturan sekolah dan konstitusi berbeda lingkup."],
    ["Hak","Sesuatu yang berhak diterima atau dilakukan seseorang","Anak memperoleh kesempatan belajar tanpa dibedakan sukunya.","Akses pendidikan perlu terbuka secara adil.","Hak pendidikan hanya bagi ketua kelas.","Kedudukan siswa setara."],
    ["Kewajiban","Tanggung jawab yang harus dijalankan","Peminjam mengembalikan buku milik umum tepat waktu.","Tindakan menjaga kesempatan peminjam berikutnya.","Hak meminjam berarti boleh menyimpan selamanya.","Kewajiban merawat menyertai penggunaan fasilitas bersama."],
  ]);
  addTopic(8, 2, 2, "Pendidikan Pancasila", 85, "Kebinekaan dan persatuan", [
    ["Toleransi","Sikap menghormati perbedaan keyakinan atau praktik","Panitia menggeser latihan agar teman dapat beribadah.","Penyesuaian memberi ruang berpartisipasi.","Persatuan menuntut semua anak beribadah sama.","Kebersamaan dapat dijaga sambil menghormati perbedaan."],
    ["Gotong royong","Kerja bersama sukarela untuk tujuan bersama","Warga membagi tugas memperbaiki taman kampung.","Peran yang berbeda saling melengkapi.","Semua orang harus mengerjakan tugas identik.","Pembagian menurut kemampuan mendukung tujuan bersama."],
    ["Prasangka","Penilaian dini sebelum ada informasi yang cukup","Teman baru dianggap tidak suka bekerja hanya karena asal daerahnya.","Penilaian perlu dikoreksi lewat interaksi nyata.","Asal daerah cukup untuk menilai perilaku setiap orang.","Generalisasi mengabaikan perbedaan individu."],
  ]);
  addTopic(9, 1, 1, "Pendidikan Pancasila", 85, "Menyampaikan pendapat secara bertanggung jawab", [
    ["Fakta","Pernyataan yang dapat diperiksa","Dalam rapat, siswa menunjukkan daftar hadir dengan 42 tanda tangan.","Daftar dapat diperiksa sebagai bukti jumlah peserta.","Daftar itu membuktikan semua peserta setuju.","Kehadiran berbeda dari persetujuan."],
    ["Aspirasi","Harapan atau usulan warga","Siswa meminta ruang baca yang dapat digunakan sepulang sekolah.","Usulan dapat dibahas bersama pihak sekolah.","Mengusulkan ruang berarti ruang itu sudah disetujui.","Aspirasi masih perlu ditimbang."],
    ["Musyawarah","Pembahasan bersama untuk mencari keputusan","Kelas mendengar dua alasan lalu mencapai kesepakatan jadwal.","Keputusan mempertimbangkan suara peserta.","Ketua harus selalu memilih usulnya sendiri.","Musyawarah mengutamakan kepentingan bersama."],
  ]);
  addTopic(9, 2, 2, "Pendidikan Pancasila", 85, "NKRI dan partisipasi warga", [
    ["Persatuan wilayah","Keterikatan berbagai daerah sebagai satu negara","Pulau-pulau dihubungkan layanan umum dan dipahami sebagai bagian NKRI.","Keterpisahan laut tidak menghapus kesatuan negara.","Setiap pulau otomatis merupakan negara sendiri.","Wilayah kepulauan adalah bagian dari satu kesatuan."],
    ["Otonomi daerah","Kewenangan daerah mengurus urusan tertentu dalam kerangka negara kesatuan","Pemerintah daerah menyesuaikan layanan lokal dengan kebutuhan warga sesuai kewenangan.","Penyesuaian lokal dapat berjalan dalam NKRI.","Daerah bebas mengganti konstitusi negara.","Kewenangan daerah tetap berada dalam tatanan nasional."],
    ["Partisipasi warga","Keikutsertaan masyarakat dalam kehidupan publik","Remaja menyampaikan hasil survei akses taman kepada forum warga.","Masukan berbukti membantu memperbaiki layanan.","Berpartisipasi hanya berarti memegang jabatan.","Warga dapat memberi masukan tanpa menjadi pejabat."],
  ]);
  addTopic(7, 1, 1, "Bahasa Indonesia", 96, "Mengamati dan mendeskripsikan", [
    ["Citraan penglihatan","Kesan yang seolah ditangkap mata","“Ujung daun itu merah seperti bara.”","Warna membuat daun mudah dibayangkan.","Kalimat itu memberi tahu bunyi daun.","Merah menyebut kesan visual."],
    ["Citraan pendengaran","Kesan yang seolah ditangkap telinga","“Dentang lonceng memecah pagi.”","Kata dentang membangun suasana lewat bunyi.","Dentang menjelaskan suhu pagi.","Lonceng menghasilkan suara yang dapat didengar."],
    ["Citraan perabaan","Kesan yang seolah dirasakan kulit","“Permukaan batu itu kesat di telapak tanganku.”","Kesat menjelaskan tekstur batu.","Kesat memberi tahu besar batu.","Telapak tangan mengenali tekstur melalui sentuhan."],
  ]);
  addTopic(7, 2, 2, "Bahasa Indonesia", 96, "Situasi, tindakan, dan akibat dalam cerita", [
    ["Orientasi","Bagian yang mengenalkan tokoh, waktu, atau latar","“Saat libur, Sita tinggal di rumah nenek di Wonosobo.”","Pembaca memperoleh latar awal.","Konflik telah selesai pada kalimat ini.","Tokoh dan tempat baru diperkenalkan."],
    ["Komplikasi","Bagian saat masalah muncul atau berkembang","“Kunci gudang hilang, padahal bekal perjalanan tersimpan di dalam.”","Kehilangan kunci menghambat tujuan tokoh.","Kalimat membuktikan gudang sudah terbuka.","Ada rintangan yang perlu diselesaikan."],
    ["Resolusi","Bagian yang menunjukkan penyelesaian masalah cerita","“Setelah meminjam kunci cadangan, mereka berhasil mengambil bekal.”","Tindakan meminjam kunci menuntaskan masalah akses.","Bekal masih tak dapat diambil pada akhir kutipan.","Penanda berhasil menunjukkan hasil tindakan."],
  ]);
  addTopic(8, 1, 1, "Bahasa Indonesia", 96, "Membedakan isi berita, iklan, dan opini", [
    ["Fakta terukur","Pernyataan yang dapat diperiksa dengan bukti","“Timbangan panitia menunjukkan hasil panen 28 kilogram.”","Catatan penimbangan dapat memeriksa klaim.","Klaim pasti keliru karena berisi angka.","Pengukuran dapat diverifikasi kembali."],
    ["Opini","Penilaian atau pandangan yang dapat berbeda antarorang","“Menurutku, kebun sekolah ini yang paling indah.”","Kata paling indah menunjukkan penilaian penutur.","Pernyataan itu membuktikan semua pengunjung setuju.","Ukuran keindahan dapat berbeda."],
    ["Ajakan","Tuturan yang mendorong pembaca bertindak","“Mari bawa botol isi ulang ke sekolah besok!”","Pembaca diminta melakukan tindakan tertentu.","Kalimat memastikan semua siswa sudah membawa botol.","Kata mari mengarahkan tindakan pada masa berikutnya."],
  ]);
  addTopic(8, 2, 2, "Bahasa Indonesia", 96, "Bukti dan hubungan dalam teks penjelasan", [
    ["Sebab","Hal yang memicu peristiwa lain","“Karena saluran tersumbat, air meluap.” Bagian yang dicermati ialah saluran tersumbat.","Sumbatan menjelaskan mengapa air meluap.","Sumbatan dinyatakan sebagai akibat luapan.","Kata karena memperkenalkan penyebab."],
    ["Akibat","Hasil yang ditimbulkan oleh suatu keadaan","“Hujan deras membuat tanah lapang tergenang.” Cermati bagian tanah lapang tergenang.","Genangan merupakan dampak yang diterangkan.","Genangan disebut sebagai penyebab hujan.","Kata membuat menghubungkan penyebab dengan hasil."],
    ["Perbandingan","Hubungan yang menunjukkan persamaan atau perbedaan","“Berbeda dengan lahan terbuka, tanah berumput menahan lebih banyak air.”","Penulis menyandingkan dua keadaan lahan.","Penulis menyebut kedua lahan sama persis.","Frasa berbeda dengan menandai hal yang dibandingkan."],
  ]);
  addTopic(9, 1, 1, "Bahasa Indonesia", 96, "Menimbang argumen", [
    ["Tesis","Pendapat utama yang hendak dipertahankan","“Sekolah perlu memperpanjang jam buka perpustakaan.”","Klaim ini memerlukan alasan pendukung.","Usulan itu sendiri sudah membuktikan dampaknya.","Pernyataan utama harus ditopang bukti."],
    ["Bukti","Informasi yang dapat mendukung atau menguji alasan","“Dalam jajak pendapat terhadap 80 siswa, 56 kesulitan datang pada jam buka.”","Angka mendukung adanya masalah akses pada responden.","Data itu membuktikan semua siswa di Indonesia kesulitan.","Kesimpulan harus sesuai kelompok yang diteliti."],
    ["Sanggahan","Tanggapan beralasan terhadap pendapat lain","“Jam tambahan memang bermanfaat, tetapi tanpa petugas layanan tidak berjalan.”","Penulis menunjukkan syarat yang belum dipenuhi.","Penulis pasti menolak semua perpustakaan.","Sanggahan diarahkan pada pelaksanaan usulan."],
  ]);
  addTopic(9, 2, 2, "Bahasa Indonesia", 96, "Sudut pandang dan bahasa sastra", [
    ["Sudut pandang orang pertama","Penceritaan oleh tokoh yang memakai kata aku atau saya","“Aku menyimpan surat itu tanpa tahu apa yang Rani pikirkan.”","Pembaca dibatasi pada pengetahuan tokoh aku.","Tokoh aku pasti mengetahui semua pikiran Rani.","Narator sendiri mengakui batas pengetahuannya."],
    ["Personifikasi","Pemberian sifat atau tindakan manusia kepada benda atau gejala alam","“Angin mengetuk jendela kamar kami.”","Angin digambarkan seolah mampu mengetuk.","Teks tersebut memastikan ada orang di luar jendela.","Mengetuk adalah tindakan manusia yang dipinjam untuk menggambarkan angin."],
    ["Simile","Perbandingan eksplisit dengan kata seperti atau bagai","“Harapannya seperti nyala kecil di tengah gelap.”","Nyala kecil menggambarkan harapan yang masih hidup.","Harapan tokoh berubah menjadi api sungguhan.","Kata seperti menandai perbandingan kiasan."],
  ]);
  addTopic(7, 1, 1, "Matematika", 116, "Bilangan dan operasi dalam situasi sehari-hari", [
    ["Penjumlahan bilangan bulat","Menggabungkan perubahan yang memiliki tanda","Suhu mulai −3 °C lalu naik 8 °C.","Suhu akhir 5 °C.","Suhu akhir −11 °C.","Naik berarti menambahkan 8 pada −3."],
    ["Pengurangan bilangan bulat","Menghitung selisih dengan memperhatikan urutan","Di gunung suhu 2 °C, sedangkan di pantai 19 °C. Hitung suhu pantai dikurangi suhu gunung.","Selisih suhu 17 °C.","Selisih suhu 21 °C.","Selisihnya adalah 19 − 2."],
    ["Perkalian pecahan","Menentukan bagian dari suatu bagian","Lina memakai setengah dari tiga perempat meter pita.","Pita terpakai 3/8 m.","Pita terpakai 5/4 m.","Setengah dari 3/4 adalah 1/2 × 3/4."],
  ]);
  addTopic(7, 2, 2, "Matematika", 116, "Rasio, skala, dan perbandingan", [
    ["Rasio senilai","Dua besaran naik atau turun dengan faktor yang sama","Tiga buku seharga Rp18.000. Toko memakai harga satuan tetap.","Lima buku berharga Rp30.000.","Lima buku berharga Rp23.000.","Satu buku berharga Rp6.000."],
    ["Skala","Perbandingan panjang pada gambar dengan panjang sebenarnya dalam satuan yang sama","Pada denah berskala 1 : 200, dinding tergambar sepanjang 4 cm.","Panjang dinding sebenarnya 8 m.","Panjang dinding sebenarnya 800 m.","4 × 200 cm = 800 cm = 8 m."],
    ["Perbandingan berbalik nilai","Pada pekerjaan tetap, satu besaran naik saat besaran lain turun dengan faktor kebalikan","Empat pompa identik mengisi bak dalam 6 jam. Kini digunakan delapan pompa dengan debit tetap.","Bak penuh dalam 3 jam.","Bak penuh dalam 12 jam.","Jumlah pompa dua kali lipat sehingga waktu menjadi setengah."],
  ]);
  addTopic(8, 1, 1, "Matematika", 116, "Aljabar dan hubungan linear", [
    ["Penyederhanaan suku sejenis","Menggabungkan suku dengan variabel dan pangkat yang sama","Rena membeli 3x pensil lalu mendapat 2x pensil lagi.","Jumlah pensil adalah 5x.","Jumlah pensil adalah 5x².","Menjumlahkan koefisien tidak mengubah pangkat x."],
    ["Persamaan linear","Kalimat matematika dengan tanda sama dengan dan variabel berpangkat satu","Tiga kotak berisi sama banyak ditambah 2 kelereng berjumlah 20.","Tiap kotak berisi 6 kelereng.","Tiap kotak berisi 7 kelereng.","Dari 3x + 2 = 20 diperoleh 3x = 18."],
    ["Fungsi linear","Aturan yang menghubungkan masukan dan keluaran dengan laju perubahan tetap","Ongkir tetap Rp4.000 ditambah Rp2.000 per kg. Paket berbobot 3 kg.","Ongkir paket Rp10.000.","Ongkir paket Rp18.000.","Biaya tetap hanya dibayar sekali, sehingga 4.000 + 3 × 2.000 = 10.000."],
  ]);
  addTopic(8, 2, 2, "Matematika", 116, "Sudut, segitiga, dan jarak", [
    ["Sudut berpelurus","Dua sudut bersebelahan yang bersama-sama membentuk garis lurus","Salah satu sudut pada pasangan berpelurus bernilai 68°.","Sudut pasangannya 112°.","Sudut pasangannya 22°.","Garis lurus membentuk sudut 180°, sehingga 180 − 68 = 112."],
    ["Jumlah sudut segitiga","Hubungan antara tiga sudut dalam segitiga pada bidang datar","Dua sudut dalam segitiga adalah 47° dan 58°.","Sudut ketiga 75°.","Sudut ketiga 105°.","Ketiganya berjumlah 180°, jadi sisanya 180 − 105."],
    ["Teorema Pythagoras","Hubungan kuadrat sisi miring dan kedua kaki segitiga siku-siku","Tangga menyentuh tembok pada tinggi 4 m. Kaki tangga berjarak 3 m dari tembok tegak.","Panjang tangga 5 m.","Panjang tangga 7 m.","Kuadrat sisi miring 3² + 4² = 25."],
  ]);
  addTopic(9, 1, 1, "Matematika", 116, "Perubahan bentuk dan ukuran", [
    ["Translasi","Perpindahan semua titik dengan vektor yang sama","Titik (2, −1) digeser 3 satuan ke kanan dan 4 ke atas.","Bayangan titik adalah (5, 3).","Bayangan titik adalah (−1, −5).","Tambahkan 3 pada koordinat x dan 4 pada y."],
    ["Refleksi","Pencerminan terhadap garis dengan jarak tegak lurus yang sama","Titik (−2, 4) dicerminkan terhadap sumbu y.","Bayangannya (2, 4).","Bayangannya (−2, −4).","Refleksi pada sumbu y mengubah tanda koordinat x saja."],
    ["Dilatasi","Perubahan ukuran dari pusat dengan faktor skala tertentu","Persegi dengan sisi 3 cm didilatasi dengan faktor 2.","Luas bayangan 36 cm².","Luas bayangan 18 cm².","Sisi menjadi 6 cm sehingga luas menjadi empat kali luas awal."],
  ]);
  addTopic(9, 2, 2, "Matematika", 116, "Data dan peluang", [
    ["Median","Nilai tengah setelah data diurutkan","Catatan waktu lari dalam detik ialah 12, 17, 10, 15, dan 11. Pelatih mencari nilai tengah.","Nilai tengahnya 12 detik.","Nilai tengahnya 10 detik karena terletak di tengah daftar awal.","Urutannya 10, 11, 12, 15, 17."],
    ["Rata-rata","Jumlah seluruh nilai dibagi banyak data","Empat nilai kuis adalah 60, 70, 80, dan 90. Siswa membagi totalnya merata.","Hasil pembagian rata adalah 75.","Hasil pembagian rata adalah 80.","Jumlahnya 300 dan 300 ÷ 4 = 75."],
    ["Peluang teoretis","Perbandingan banyak hasil yang diinginkan dengan semua hasil yang sama mungkin","Satu dadu adil dilempar. Pemain menang jika muncul bilangan lebih dari 4.","Peluang menang 1/3.","Peluang menang 1/2.","Hasil yang menang ialah 5 atau 6, yaitu dua dari enam kemungkinan."],
  ]);
  addTopic(7, 1, 1, "Ilmu Pengetahuan Alam", 157, "Pengukuran dan penyelidikan", [
    ["Variabel bebas","Faktor yang sengaja diubah dalam percobaan","Tiga kelompok memberi air 20, 40, dan 60 mL pada bibit sejenis.","Volume air yang diberikan adalah faktor yang diubah.","Tinggi akhir bibit sengaja dibuat berbeda oleh peneliti.","Peneliti menentukan volume sebelum mengamati hasil."],
    ["Variabel terikat","Besaran yang diamati sebagai hasil percobaan","Kelompok mencatat panjang akar pada akhir uji pengaruh jumlah air.","Panjang akar menjadi hasil pengamatan.","Panjang akar harus disamakan sebelum dicatat sebagai hasil.","Data akar dipakai untuk membandingkan respons bibit."],
    ["Variabel kontrol","Faktor yang dipertahankan sama agar pembandingan adil","Dalam uji volume air, semua bibit mendapat jenis tanah dan cahaya yang sama.","Kesamaan cahaya dan tanah membantu menguji pengaruh air.","Semakin banyak faktor dibedakan, semakin jelas pengaruh air.","Perbedaan cahaya atau tanah bisa ikut memengaruhi pertumbuhan."],
  ]);
  addTopic(7, 2, 2, "Ilmu Pengetahuan Alam", 157, "Ekosistem dan perubahan populasi", [
    ["Produsen","Organisme yang membuat bahan makanan sendiri, misalnya melalui fotosintesis","Di kolam, alga memanfaatkan cahaya sebagai sumber energi.","Berkurangnya cahaya dapat menurunkan produksi makanan alga.","Alga memperoleh seluruh makanannya dengan memakan ikan kecil.","Alga berfotosintesis menggunakan energi cahaya."],
    ["Konsumen","Organisme yang memperoleh energi dengan memakan organisme lain","Belalang memakan rumput lalu menjadi mangsa katak.","Energi berpindah dari rumput ke belalang lalu ke katak.","Energi berpindah dari katak ke rumput karena katak lebih besar.","Arah aliran energi mengikuti perpindahan makanan."],
    ["Pengurai","Organisme yang menguraikan sisa makhluk hidup menjadi zat lebih sederhana","Jamur tumbuh pada tumpukan daun yang telah gugur.","Penguraian membantu unsur hara kembali ke lingkungan.","Jamur menghasilkan cahaya yang menjadi energi utama daun.","Jamur memperoleh bahan organik dari daun mati."],
  ]);
  addTopic(8, 1, 1, "Ilmu Pengetahuan Alam", 157, "Gerak, gaya, dan tekanan", [
    ["Kelajuan rata-rata","Jarak total dibagi waktu tempuh total","Robot berjalan 12 m dalam 4 detik.","Kelajuannya 3 m/s.","Kelajuannya 48 m/s.","12 meter dibagi 4 detik menghasilkan 3 meter per detik."],
    ["Resultan gaya","Jumlah gaya dengan memperhatikan arah","Troli ditarik 10 N ke kanan dan 6 N ke kiri.","Gaya bersih 4 N ke kanan.","Gaya bersih 16 N ke kiri.","Dua gaya berlawanan arah dikurangkan."],
    ["Tekanan","Gaya tegak lurus per satuan luas permukaan","Dua kotak berbobot sama menekan pasir. Alas kotak A lebih sempit.","Tekanan kotak A lebih besar.","Tekanan pasti sama karena beratnya sama.","Pada gaya yang sama, luas sentuh lebih kecil menghasilkan tekanan lebih besar."],
  ]);
  addTopic(8, 2, 2, "Ilmu Pengetahuan Alam", 157, "Sel dan sistem organ manusia", [
    ["Sistem pernapasan","Sistem organ yang mempertukarkan gas antara tubuh dan lingkungan","Oksigen dari udara di alveolus berpindah ke darah.","Dinding alveolus yang tipis mendukung pertukaran gas.","Alveolus bertugas mencerna lemak menjadi asam lemak.","Gas berdifusi melalui permukaan alveolus dan kapiler."],
    ["Sistem peredaran darah","Sistem pengangkut zat melalui jantung dan pembuluh darah","Oksigen yang baru masuk ke darah harus sampai ke otot kaki.","Aliran darah membantu mengantar oksigen ke otot.","Oksigen harus melewati lambung sebelum mencapai otot.","Darah membawa oksigen ke jaringan yang memerlukannya."],
    ["Sistem pencernaan","Sistem organ yang memecah makanan dan menyerap zat gizi","Bagian dalam usus halus memiliki banyak jonjot.","Jonjot memperluas permukaan penyerapan.","Jonjot menutup semua jalan zat gizi menuju darah.","Luas permukaan yang besar mendukung penyerapan hasil pencernaan."],
  ]);
  addTopic(9, 1, 1, "Ilmu Pengetahuan Alam", 157, "Listrik dan energi", [
    ["Rangkaian seri","Susunan komponen dalam satu lintasan arus","Dua lampu terhubung pada satu lintasan. Satu lampu dilepas.","Kedua lampu padam karena lintasan terputus.","Lampu lainnya pasti menjadi dua kali lebih terang.","Arus memerlukan lintasan tertutup."],
    ["Rangkaian paralel","Susunan yang menyediakan lebih dari satu cabang arus","Dua lampu pada cabang terpisah dihubungkan ke baterai. Sakelar satu cabang dibuka.","Lampu di cabang yang masih tertutup dapat tetap menyala.","Kedua lampu pasti padam karena setiap cabang harus lengkap sekaligus.","Cabang lain masih memiliki lintasan tertutup dari dan ke baterai."],
    ["Daya listrik","Laju pemakaian atau perubahan energi listrik","Lampu 10 W menyala selama 3 jam.","Lampu memakai energi 30 Wh.","Lampu memakai energi 3 Wh.","Energi dalam Wh adalah daya dalam watt dikalikan waktu dalam jam."],
  ]);
  addTopic(9, 2, 2, "Ilmu Pengetahuan Alam", 157, "Bumi, iklim, dan bukti perubahan", [
    ["Rotasi Bumi","Perputaran Bumi pada porosnya","Satu kota bergantian menghadap dan membelakangi Matahari dalam sehari.","Pergantian siang dan malam berkaitan dengan rotasi.","Pergantian siang dan malam disebabkan orbit Bulan.","Sisi yang menghadap Matahari menerima cahaya langsung."],
    ["Revolusi Bumi","Gerak Bumi mengelilingi Matahari dalam orbit","Posisi Bumi sepanjang tahun berubah dan sumbu Bumi miring.","Kombinasi kemiringan sumbu dan revolusi memengaruhi musim.","Musim berlawanan di dua belahan hanya karena jarak Bumi ke Matahari.","Kemiringan mengubah sudut penyinaran dan lama siang menurut posisi orbit."],
    ["Efek rumah kaca","Penyerapan dan pemancaran kembali radiasi inframerah oleh gas tertentu di atmosfer","Pengukuran jangka panjang menunjukkan bertambahnya karbon dioksida.","Gas tambahan dapat memperkuat pemanasan dekat permukaan.","Karbon dioksida mendinginkan Bumi karena menghentikan semua cahaya tampak.","Gas rumah kaca memengaruhi keluarnya energi inframerah dari sistem Bumi."],
  ]);
  addTopic(7, 1, 1, "Ilmu Pengetahuan Sosial", 192, "Ruang, lokasi, dan interaksi", [
    ["Lokasi absolut","Letak berdasarkan koordinat","Peta menandai desa dengan lintang dan bujur.","Koordinat membantu menemukan titik yang sama.","Koordinat berubah setiap kali jalan baru dibangun.","Koordinat memakai acuan geografis tetap."],
    ["Lokasi relatif","Letak berdasarkan hubungan dengan tempat lain","Warga menyebut pos terletak di sebelah timur pasar.","Pasar dipakai sebagai acuan.","Keterangan itu sudah memberikan angka lintang.","Patokan berupa tempat yang dikenali."],
    ["Interaksi antarruang","Hubungan antartempat lewat perpindahan manusia, barang, atau informasi","Sayur dari pegunungan dikirim ke pesisir.","Perbedaan hasil daerah mendorong pertukaran.","Kiriman membuktikan kedua daerah menghasilkan barang identik.","Kebutuhan dapat dipenuhi dari tempat lain."],
  ]);
  addTopic(7, 2, 2, "Ilmu Pengetahuan Sosial", 192, "Kegiatan ekonomi dan keterbatasan", [
    ["Produksi","Kegiatan menghasilkan atau menambah kegunaan barang dan jasa","Pengrajin mengubah tanah liat menjadi kendi.","Bahan mendapat bentuk dan guna baru.","Kegiatan berakhir sebatas memindahkan kendi.","Pembuatan kendi menambah nilai guna."],
    ["Distribusi","Kegiatan menyalurkan barang ke pengguna","Pedagang mengantar kendi dari bengkel ke pasar.","Barang menjadi lebih mudah dijangkau pembeli.","Pengantar menciptakan tanah liat baru.","Penyaluran menjembatani pembuat dan pengguna."],
    ["Konsumsi","Pemakaian barang atau jasa untuk memenuhi kebutuhan","Keluarga memakai kendi untuk menyimpan air.","Keluarga memperoleh manfaat dari kendi.","Keluarga bertindak sebagai pembuat kendi.","Barang dipakai sesuai kebutuhan rumah tangga."],
  ]);
  addTopic(8, 1, 1, "Ilmu Pengetahuan Sosial", 192, "Perubahan dan mobilitas sosial", [
    ["Mobilitas horizontal","Perpindahan kedudukan yang sederajat","Seorang guru pindah ke sekolah lain dengan jabatan sama.","Perpindahan tempat tidak otomatis menaikkan kedudukan.","Pindah sekolah selalu berarti promosi.","Jabatan tetap sederajat."],
    ["Mobilitas vertikal naik","Perpindahan menuju kedudukan sosial lebih tinggi","Petugas perpustakaan diangkat menjadi kepala perpustakaan.","Wewenang baru menunjukkan kenaikan posisi.","Kenaikan hanya terjadi jika pindah kota.","Perubahan terjadi pada jenjang jabatan."],
    ["Mobilitas vertikal turun","Perpindahan menuju kedudukan lebih rendah","Ketua unit diberhentikan dari jabatan ketua dan kembali menjadi staf.","Posisi organisasinya menurun.","Keadaan ini membuktikan nilai dirinya sebagai manusia berkurang.","Kedudukan sosial berbeda dari martabat manusia."],
  ]);
  addTopic(8, 2, 2, "Ilmu Pengetahuan Sosial", 192, "Sejarah melalui jejak dan sumber", [
    ["Sumber primer","Bukti yang berasal langsung dari masa atau pelaku peristiwa","Peneliti membaca surat asli yang ditulis peserta rapat pada hari itu.","Surat mendekatkan peneliti pada sudut pandang pelaku.","Saksi langsung pasti bebas dari bias.","Kesaksian tetap perlu dibandingkan."],
    ["Sumber sekunder","Uraian kemudian yang mengolah sumber tentang peristiwa","Sejarawan menulis buku berdasarkan arsip beberapa rapat.","Buku menawarkan penafsiran atas sumber.","Semua kutipan buku otomatis ditulis saat rapat.","Penulis bekerja sesudah kejadian."],
    ["Kronologi","Urutan peristiwa dari waktu ke waktu","Kelas menata berita bertanggal 1908, 1928, dan 1945.","Urutan membantu menelusuri perubahan.","Kedekatan tahun saja membuktikan sebab akibat.","Waktu menunjukkan urutan, belum tentu penyebab."],
  ]);
  addTopic(9, 1, 1, "Ilmu Pengetahuan Sosial", 192, "Perdagangan dan pilihan ekonomi", [
    ["Biaya peluang","Nilai alternatif terbaik yang dilepas ketika memilih","Intan hanya punya waktu untuk les atau membantu toko. Ia memilih les.","Manfaat membantu toko yang dilepas adalah biaya peluang.","Semua biaya sekolah seumur hidup adalah biaya peluang keputusan itu.","Bandingkan dengan alternatif terbaik yang tersedia saat itu."],
    ["Impor","Pembelian barang atau jasa dari luar negeri","Perusahaan Indonesia membeli mesin buatan Jepang untuk dipakai di Bandung.","Dilihat dari Indonesia, mesin merupakan barang impor.","Mesin adalah ekspor Indonesia karena masuk pelabuhan.","Arah barang menuju negara pembeli."],
    ["Ekspor","Penjualan barang atau jasa ke luar negeri","Petani menjual kakao Indonesia kepada pembeli di Korea.","Kakao menjadi ekspor Indonesia.","Kakao disebut impor Indonesia karena dibeli orang lain.","Barang dikirim keluar dari negara penjual."],
  ]);
  addTopic(9, 2, 2, "Ilmu Pengetahuan Sosial", 192, "Pembangunan dan keberlanjutan", [
    ["Indikator ekonomi","Ukuran kegiatan atau hasil ekonomi","Laporan kota menunjukkan kenaikan pendapatan rata-rata.","Angka rata-rata perlu dilengkapi informasi pemerataan.","Rata-rata naik menjamin setiap keluarga lebih sejahtera.","Rata-rata dapat naik walau sebagian tak mengalami kenaikan."],
    ["Indikator sosial","Ukuran kondisi kehidupan masyarakat","Desa mencatat proporsi anak yang menyelesaikan sekolah.","Data membantu menilai akses pendidikan.","Angka tersebut langsung mengukur kualitas air sungai.","Pendidikan merupakan dimensi sosial."],
    ["Indikator lingkungan","Ukuran kondisi alam dan dampak kegiatan manusia","Warga mengukur kualitas air sebelum dan sesudah pembangunan.","Pengukuran berulang membantu memantau dampak lingkungan.","Banyaknya toko saja cukup membuktikan sungai bersih.","Kualitas air perlu dinilai melalui data lingkungan."],
  ]);
  addTopic(7, 1, 1, "Bahasa Inggris", 135, "Introducing people and everyday routines", [
    ["Introducing yourself","Telling someone your name","At a new club, Dira says, “Hi, I’m Dira.”","Dira introduces herself.","Dira asks another person’s name.","I’m diikuti nama penutur."],
    ["Giving a routine","Telling what someone regularly does","“I walk to school every weekday.”","Walking to school is a repeated activity.","The speaker is only walking right now.","Every weekday menandai kebiasaan."],
    ["Stating a preference","Telling what someone likes more","“I prefer drawing to singing.”","Drawing is the speaker’s first choice.","Singing is the speaker’s first choice.","Prefer A to B menunjukkan A lebih disukai."],
  ]);
  addTopic(7, 2, 2, "Bahasa Inggris", 135, "Following directions and procedures", [
    ["Direction","An instruction about where to go","“Turn left after the library.”","The library is a landmark on the route.","The reader must enter the library.","After the library menunjukkan titik untuk berbelok."],
    ["Sequence","A cue showing the order of steps","“First rinse the bottle, then fill it.”","Rinsing happens before filling.","The bottle must be filled before rinsing.","First dan then menetapkan urutan."],
    ["Warning","A message about a possible danger","“Caution! The floor is wet.”","A visitor should take care while walking.","The sign invites people to wash the floor.","Caution menandai peringatan."],
  ]);
  addTopic(8, 1, 1, "Bahasa Inggris", 135, "Recounting what happened", [
    ["Past event","An action stated as completed in the past","“We visited the museum on Monday.”","The visit already happened.","The visit is a future plan.","Visited dan keterangan waktu menempatkan peristiwa di masa lalu."],
    ["Past background action","An activity in progress at a past moment","“I was sketching when the bell rang.”","Sketching was in progress at the time of the bell.","Sketching began only after the bell.","Was sketching memberi latar bagi peristiwa singkat rang."],
    ["Time connector","An expression linking events by time","“After the show ended, we caught a bus.”","They caught the bus after the show.","The bus ride occurred before the show ended.","After menunjukkan urutan dua kejadian."],
  ]);
  addTopic(8, 2, 2, "Bahasa Inggris", 135, "Requests, offers, and permissions", [
    ["Polite request","Asking another person to do something","“Could you carry this box, please?”","The speaker wants help with the box.","The speaker is offering to carry the listener.","Could you ... please meminta tindakan lawan bicara."],
    ["Offer","Volunteering to do something for someone","“Shall I hold the door for you?”","The speaker offers help.","The listener is ordered to hold the door.","Shall I menawarkan tindakan penutur sendiri."],
    ["Permission","Asking whether one is allowed to act","“May I use the camera?”","The speaker wants approval before using the camera.","The camera has already been given away.","May I menanyakan izin."],
  ]);
  addTopic(9, 1, 1, "Bahasa Inggris", 135, "Reading information reports", [
    ["General classification","A statement identifying what group something belongs to","“A mangrove is a tree or shrub that grows along tropical coasts.”","The sentence identifies a class of plants.","The sentence recounts one person’s holiday.","A general definition opens an information report."],
    ["Physical feature","A statement describing the form or structure of something","“Some mangroves have roots that rise above the mud.”","The sentence describes a visible structure.","The sentence gives a command to cut roots.","Have roots menyebut ciri tumbuhan."],
    ["Function","A statement explaining what a feature helps something do","“These roots help the plant obtain oxygen.”","The roots have a role in obtaining oxygen.","The sentence gives the roots’ colour.","Help ... obtain menerangkan kegunaan."],
  ]);
  addTopic(9, 2, 2, "Bahasa Inggris", 135, "Arguments, conditions, and stance", [
    ["Claim","A main point a writer wants readers to accept","“Our school should provide more refill stations.”","The writer proposes a change.","The writer has already proved that all taps work.","Should menyatakan posisi yang membutuhkan dukungan."],
    ["Supporting evidence","Information offered to support a claim","“In our class survey, 22 of 30 pupils carried refillable bottles.”","The result describes pupils in this survey.","It proves every pupil in the country owns a bottle.","The sample limits the conclusion."],
    ["Condition","A requirement for an outcome expressed with if","“If the tank is empty, the station will stop working.”","An empty tank is the stated condition.","The sentence says the tank is empty now.","If introduces a possibility rather than a confirmed event."],
  ]);
  addTopic(7, 1, 1, "Pendidikan Jasmani, Olahraga, dan Kesehatan", 313, "Keputusan dalam permainan beregu", [
    ["Umpan","Memindahkan bola kepada kawan","Pada permainan bola tangan, teman bebas berdiri dekat sasaran.","Mengoper kepadanya membuka peluang.","Membawa bola sendiri selalu pilihan terbaik.","Posisi rekan dan lawan memengaruhi pilihan."],
    ["Dukungan tanpa bola","Gerak membuka ruang untuk membantu pembawa bola","Setelah mengoper, Sari berlari ke ruang kosong.","Rekannya mendapat pilihan operan baru.","Pemain tanpa bola tidak berperan.","Pergerakan ikut membentuk serangan."],
    ["Penjagaan ruang","Melindungi daerah tertentu ketika bertahan","Pemain bertahan menutup jalur menuju sasaran.","Menjaga jalur mempersempit pilihan lawan.","Semua pemain harus mengejar bola yang sama.","Meninggalkan area dapat membuka celah."],
  ]);
  addTopic(7, 2, 2, "Pendidikan Jasmani, Olahraga, dan Kesehatan", 313, "Kendali gerak dan keseimbangan", [
    ["Gerak lokomotor","Gerak berpindah tempat","Peserta meloncat dari satu tanda ke tanda berikutnya.","Pusat tubuh berpindah lokasi.","Berpindah hanya berlaku untuk gerak berjalan.","Meloncat juga mengubah tempat."],
    ["Gerak nonlokomotor","Gerak yang dilakukan tanpa berpindah tempat utama","Siswa memutar badan dengan kaki tetap pada tanda.","Putaran melatih kendali tubuh di tempat.","Semua putaran berarti berpindah lapangan.","Lokasi tumpuan tetap."],
    ["Gerak manipulatif","Gerak mengendalikan benda","Dalam permainan target siswa menggulirkan bola ke lingkaran.","Pengaturan arah dan tenaga memengaruhi sasaran.","Semua lemparan harus sekuat mungkin.","Ketepatan memerlukan tenaga yang sesuai."],
  ]);
  addTopic(8, 1, 1, "Pendidikan Jasmani, Olahraga, dan Kesehatan", 313, "Menyusun kegiatan kebugaran", [
    ["Frekuensi","Banyak sesi dalam periode tertentu","Jadwal mencatat latihan tiap Senin, Rabu, dan Jumat.","Terdapat tiga sesi per minggu.","Durasi tiap sesi pasti tiga menit.","Jumlah sesi berbeda dari lama sesi."],
    ["Durasi","Lama waktu suatu sesi aktivitas","Kelas mencatat berjalan selama 15 menit.","Lima belas menit menyatakan waktu aktivitas.","Catatan tersebut menentukan berapa kali seminggu siswa berjalan.","Satu sesi tidak menunjukkan frekuensi mingguan."],
    ["Intensitas","Berat-ringannya usaha dalam aktivitas","Di rute yang sama siswa membandingkan jalan santai dan jalan cepat.","Perubahan kecepatan dapat mengubah tingkat usaha.","Jarak sama selalu menuntut usaha per menit sama.","Laju gerak berpengaruh pada tuntutan aktivitas."],
  ]);
  addTopic(8, 2, 2, "Pendidikan Jasmani, Olahraga, dan Kesehatan", 313, "Rangkaian gerak berirama", [
    ["Ketukan","Denyut teratur sebagai acuan waktu","Peserta melangkah mengikuti hitungan satu sampai delapan.","Hitungan menjaga langkah kelompok serempak.","Ketukan menentukan arah hadap secara otomatis.","Arah hadap dan waktu adalah unsur berbeda."],
    ["Tempo","Cepat lambatnya ketukan","Musik pengiring berubah dari 80 menjadi 100 ketuk per menit.","Jeda antarketuk menjadi lebih pendek.","Jumlah ketuk per menit naik sehingga gerak harus lebih lambat.","Lebih banyak ketuk tiap menit berarti tempo lebih cepat."],
    ["Transisi","Penghubung antarbagian rangkaian","Kelompok menyisipkan langkah kecil dari gerak menyamping menuju putaran.","Langkah penghubung membantu kesinambungan.","Gerak penghubung harus sama panjang dengan seluruh rangkaian.","Transisi mendukung perpindahan gerak."],
  ]);
  addTopic(9, 1, 1, "Pendidikan Jasmani, Olahraga, dan Kesehatan", 313, "Sportivitas dan pengelolaan permainan", [
    ["Fair play","Perilaku bermain jujur sesuai aturan","Rafa mengaku bola terakhir menyentuh tangannya walau wasit ragu.","Kejujuran menjaga keadilan permainan.","Kejujuran hanya berlaku saat tim unggul.","Aturan berlaku untuk semua tim."],
    ["Modifikasi permainan","Penyesuaian aturan atau alat untuk tujuan belajar","Guru mengecilkan lapangan dan memakai bola lebih lunak untuk pemula.","Penyesuaian dapat meningkatkan kesempatan berlatih.","Semua modifikasi pasti menghilangkan tujuan belajar.","Modifikasi dipilih agar keterampilan tetap terlatih."],
    ["Rotasi peran","Pergiliran posisi agar tiap anggota belajar beberapa tugas","Peserta bergantian menjadi pemain, pencatat, dan pengamat.","Semua mendapat kesempatan memahami peran berbeda.","Pencatat tidak boleh menjadi pemain selamanya.","Rotasi menyebarkan pengalaman."],
  ]);
  addTopic(9, 2, 2, "Pendidikan Jasmani, Olahraga, dan Kesehatan", 313, "Mengevaluasi aktivitas mandiri", [
    ["Data awal","Hasil sebelum program dimulai","Siswa mencatat banyak operan tepat sebelum latihan berlangsung.","Catatan dapat menjadi pembanding kemajuan.","Data awal saja membuktikan program berhasil.","Perubahan membutuhkan data berikutnya."],
    ["Pemantauan","Pengamatan berkala selama kegiatan","Di tiap latihan, jumlah operan tepat dan jumlah percobaan dicatat.","Persentase tepat dapat dibandingkan antarpertemuan.","Total sukses saja selalu cukup meski percobaan jauh berbeda.","Banyak percobaan memengaruhi jumlah keberhasilan."],
    ["Refleksi","Peninjauan hasil untuk menentukan perbaikan","Sesudah membandingkan catatan, siswa memilih melatih arah operan.","Rencana berikutnya didasarkan pada temuan latihan.","Satu kegagalan berarti seluruh latihan sia-sia.","Evaluasi membantu memilih perbaikan tertentu."],
  ]);
  addTopic(7, 1, 1, "Informatika", 182, "Memecah dan memodelkan masalah", [
    ["Dekomposisi","Memecah persoalan besar menjadi tugas kecil","Panitia membagi pendaftaran menjadi pencatatan, pemeriksaan, dan pemberian nomor.","Setiap bagian bisa diuji tersendiri.","Pemecahan tugas berarti tujuan akhir tidak perlu dicek.","Bagian tetap harus bekerja bersama."],
    ["Pengenalan pola","Mencari kesamaan pada beberapa kejadian","Petugas melihat formulir kosong selalu tertolak pada kolom yang sama.","Pola membantu menemukan bagian yang perlu diperiksa.","Pola membuktikan nama semua peserta sama.","Kesamaan ada pada kesalahan isian."],
    ["Abstraksi","Memilih informasi penting untuk tujuan tertentu","Peta rute bus menampilkan halte dan sambungan tetapi mengabaikan warna rumah.","Halte diperlukan untuk merancang perjalanan.","Semakin banyak detail tak terkait selalu makin baik.","Model berguna bila sesuai tujuan."],
  ]);
  addTopic(7, 2, 2, "Informatika", 182, "Representasi dan pengelolaan data", [
    ["Kategori","Data dalam kelompok atau label","Daftar perpustakaan memuat genre buku seperti fantasi dan sejarah.","Genre dapat dipakai mengelompokkan judul.","Genre harus dijumlahkan untuk mencari total.","Label bukan besaran hitung."],
    ["Numerik","Data berupa jumlah atau ukuran","Kolom peminjaman berisi banyak buku yang dipinjam tiap hari.","Nilai harian dapat dijumlahkan.","Angka harus diperlakukan sebagai nama genre.","Banyak buku adalah kuantitas."],
    ["Boolean","Data dengan dua nilai logis","Sistem menyimpan status “sudah dikembalikan” sebagai benar atau salah.","Dua nilai cukup untuk status itu.","Status dua nilai menunjukkan nama peminjam.","Status dan identitas merupakan data berbeda."],
  ]);
  addTopic(8, 1, 1, "Informatika", 182, "Menyusun algoritma", [
    ["Sekuens","Langkah yang dijalankan berurutan","Robot bergerak maju lalu membelok sebelum berhenti.","Menukar langkah dapat mengubah posisi akhir.","Urutan selalu tidak berpengaruh.","Gerakan berikutnya bergantung pada posisi sebelumnya."],
    ["Percabangan","Pemilihan tindakan menurut suatu kondisi","Jika stok nol, tampilkan “habis”; selain itu, tampilkan “tersedia”.","Stok 0 menghasilkan pesan habis.","Stok 0 menghasilkan kedua pesan sekaligus.","Hanya cabang yang memenuhi kondisi dijalankan."],
    ["Perulangan","Pelaksanaan blok instruksi beberapa kali","Program menambah dua poin sebanyak tiga kali dari nol.","Skor akhirnya enam.","Skor akhirnya lima karena 2 + 3.","Tiga penambahan dua berarti 2 + 2 + 2."],
  ]);
  addTopic(8, 2, 2, "Informatika", 182, "Informasi digital yang dapat dipercaya", [
    ["Sumber primer","Sumber langsung untuk peristiwa atau data tertentu","Redaksi memeriksa pengumuman asli penyelenggara lomba.","Jadwal dapat diperiksa pada penerbit aslinya.","Unggahan yang paling ramai pasti paling asli.","Kedekatan dengan peristiwa berbeda dari popularitas."],
    ["Pemeriksaan silang","Membandingkan informasi melalui sumber independen","Siswa membandingkan laporan lokasi banjir dari pengamat berbeda.","Kesamaan bukti independen memperkuat kesimpulan.","Sepuluh salinan dari satu unggahan adalah sepuluh bukti independen.","Salinan dapat mewarisi kesalahan yang sama."],
    ["Privasi","Pengendalian informasi pribadi","Formulir komentar buku meminta alamat rumah meski tak diperlukan.","Kolom alamat patut dihilangkan.","Semua data yang mungkin dikumpulkan pasti perlu.","Kumpulkan data yang sesuai tujuan."],
  ]);
  addTopic(9, 1, 1, "Informatika", 182, "Lembar kerja dan analisis data", [
    ["Pengurutan","Menata baris menurut urutan nilai","Siswa menata semua catatan waktu lomba dari terkecil ke terbesar.","Seluruh baris perlu ikut berpindah agar nama tetap cocok.","Kolom waktu saja boleh diacak terpisah dari nama.","Baris mewakili satu peserta."],
    ["Penyaringan","Menampilkan baris yang memenuhi syarat","Petugas hanya ingin melihat buku yang masih dipinjam.","Gunakan syarat status belum kembali.","Buku yang disembunyikan oleh filter harus dihapus.","Filter mengubah tampilan, bukan isi asli."],
    ["Agregasi","Merangkum banyak nilai menjadi ukuran bersama","Koperasi menjumlahkan penjualan tujuh hari untuk laporan mingguan.","Hasil menjawab jumlah seluruh minggu.","Total mingguan sama dengan rata-rata harian.","Rata-rata memerlukan pembagian dengan banyak hari."],
  ]);
  addTopic(9, 2, 2, "Informatika", 182, "Menguji dan memperbaiki solusi", [
    ["Kasus normal","Masukan yang mewakili pemakaian biasa","Sistem menerima usia 12 sampai 18. Penguji memasukkan 15.","15 menguji masukan umum dalam rentang.","Satu masukan biasa cukup membuktikan semua batas benar.","Nilai di batas juga perlu diuji."],
    ["Kasus batas","Masukan tepat di sekitar ambang aturan","Sistem menerima nilai minimal 70. Penguji mencoba 69 dan 70.","Dua nilai menguji perubahan keputusan tepat di ambang.","Hanya 100 yang dapat menguji batas kelulusan 70.","Batas kelulusan terletak di antara 69 dan 70."],
    ["Kasus tidak valid","Masukan yang melanggar format atau syarat","Kolom jumlah buku menerima teks “biru”.","Sistem perlu memberi pesan masukan tak sesuai.","Teks harus selalu diubah menjadi jumlah nol tanpa pemberitahuan.","Nilai tak sah berbeda dari jumlah nol."],
  ]);
  addTopic(7, 1, 1, "Seni Musik", 241, "Unsur bunyi dalam lagu", [
    ["Ritme","Pola panjang pendek bunyi dan jeda","Tepuk panjang disusul dua tepuk pendek berulang.","Pola tetap dikenali meski dibawakan lebih cepat.","Mengubah tempo selalu mengganti urutan panjang pendek.","Ritme dan kecepatan adalah unsur berbeda."],
    ["Melodi","Rangkaian nada yang membentuk alur","Pemain suling memainkan rangkaian do–mi–sol.","Perubahan tinggi nada membentuk jalur melodi.","Hanya keras lembut yang membedakan do dari sol.","Nada memiliki tinggi berbeda."],
    ["Timbre","Warna bunyi yang membedakan sumber suara","Suling dan biola memainkan nada yang sama tetapi terdengar berbeda.","Warna bunyi membantu mengenali instrumen.","Nada sama membuat semua alat terdengar identik.","Sumber bunyi memiliki karakter berbeda."],
  ]);
  addTopic(7, 2, 2, "Seni Musik", 241, "Membawakan lagu bersama", [
    ["Tempo","Cepat lambatnya sajian","Dirigen menaikkan ketukan dari 72 menjadi 96 per menit.","Lagu dimainkan lebih cepat.","Lagu harus selalu lebih keras.","Kecepatan berbeda dari volume."],
    ["Dinamika","Perubahan keras lembut bunyi","Paduan suara berangsur dari lembut ke keras.","Perubahan ini memperkuat bagian puncak.","Nada otomatis naik satu oktaf.","Keras lembut tidak sama dengan tinggi rendah."],
    ["Frasering","Pembagian kalimat musikal","Penyanyi mengambil napas pada akhir gagasan lirik.","Makna kalimat lagu terdengar utuh.","Napas harus diambil di tengah setiap kata.","Batas frase membantu penyampaian makna."],
  ]);
  addTopic(8, 1, 1, "Seni Musik", 241, "Fungsi instrumen dalam ansambel", [
    ["Instrumen ritmis","Alat yang terutama menjaga pola ketukan","Kendang memberi pola waktu bagi kelompok.","Perannya membantu kekompakan waktu.","Kendang harus selalu memainkan melodi utama.","Fokus cuplikan ialah pola ketukan."],
    ["Instrumen melodis","Alat yang membawakan jalur nada utama","Suling membawakan tema yang akan dikenali pendengar.","Tema didengar lewat urutan nadanya.","Suling hanya boleh mengisi jeda sunyi.","Suling dapat membawa melodi."],
    ["Pengiring harmonis","Bagian yang memberi landasan akor","Gitar memainkan rangkaian akor di bawah vokal.","Akor mendukung suasana melodi.","Pengiring harus selalu mengalahkan volume vokal.","Keseimbangan membantu tema terdengar."],
  ]);
  addTopic(8, 2, 2, "Seni Musik", 241, "Mengembangkan motif", [
    ["Repetisi","Pengulangan bahan musikal","Motif tiga nada diulang dengan urutan dan ritme sama.","Pendengar mendapat titik pengenal.","Setiap pengulangan wajib mengganti semua nada.","Repetisi mempertahankan materi tertentu."],
    ["Variasi","Pengubahan sebagian unsur motif yang masih dikenali","Motif awal kembali dengan ritme yang dihias.","Kemiripan tetap menghubungkan dua bagian.","Variasi harus menghilangkan semua ciri awal.","Ada kesinambungan dan perubahan."],
    ["Kontras","Perbedaan mencolok antarbagian","Bagian tenang disusul bagian cepat dan kuat.","Perbedaan membangun daya tarik bentuk.","Kontras berarti semua bagian harus seragam.","Pendengar mengenali peralihan karakter."],
  ]);
  addTopic(9, 1, 1, "Seni Musik", 241, "Dokumentasi musik Nusantara", [
    ["Narasumber","Orang yang memberikan informasi berdasarkan pengetahuan atau pengalaman","Pemain setempat menjelaskan kapan sebuah lagu dimainkan.","Kesaksiannya memberi konteks tradisi.","Satu narasumber otomatis mewakili semua daerah.","Keterangan terkait pengalaman dan tempat."],
    ["Konteks pertunjukan","Keadaan sosial tempat musik digunakan","Kelompok membandingkan musik pada pesta panen dan latihan sekolah.","Fungsi musik dapat berbeda sesuai acara.","Instrumen sama menjamin fungsi selalu sama.","Tujuan pertunjukan memengaruhi pemaknaan."],
    ["Atribusi","Penyebutan pencipta atau asal sumber secara layak","Program konser mencantumkan asal lagu dan pengaransemen.","Penonton dapat mengenali kontribusi.","Mencantumkan nama otomatis menggantikan izin apa pun.","Pengakuan asal dan izin penggunaan berbeda."],
  ]);
  addTopic(9, 2, 2, "Seni Musik", 241, "Merefleksikan hasil pertunjukan", [
    ["Intonasi","Ketepatan tinggi nada saat dimainkan atau dinyanyikan","Rekaman menunjukkan satu suara sedikit lebih rendah dari nada acuan.","Bagian itu perlu dilatih terhadap nada acuan.","Solusinya selalu mempercepat tempo.","Masalahnya terletak pada tinggi nada."],
    ["Keseimbangan","Perbandingan kuat bunyi antarbagian","Vokal hilang tertutup drum pada rekaman latihan.","Atur kuat bunyi relatif agar vokal terdengar.","Semua bagian harus selalu diperdengarkan sama keras.","Fungsi utama tiap bagian perlu dipertimbangkan."],
    ["Kekompakan masuk","Ketepatan anggota memulai bunyi pada waktu yang disepakati","Ansambel masuk tidak serentak sesudah jeda dua ketuk.","Latih hitungan diam dan isyarat masuk.","Mengganti lirik saja akan menyelesaikan keterlambatan.","Masalah terjadi pada koordinasi waktu."],
  ]);
  addTopic(7, 1, 1, "Seni Rupa", 248, "Menggambar benda sekitar", [
    ["Garis kontur","Garis yang menunjukkan batas luar suatu bentuk","Penggambar menelusuri tepi luar teko.","Siluet membantu mengenali bentuk teko.","Kontur harus memenuhi semua permukaan dengan arsiran.","Batas bentuk berbeda dari gelap terang."],
    ["Proporsi","Perbandingan ukuran bagian-bagian","Pegangan cangkir tergambar lebih besar dari badan padahal model menunjukkan sebaliknya.","Bandingkan lebar pegangan dengan badan.","Menambah warna pasti membetulkan ukuran.","Perbandingan ukuran perlu diperbaiki."],
    ["Arsiran","Susunan goresan untuk membangun gelap terang","Di sisi gelap kendi, goresan pensil dibuat lebih rapat.","Kerapatan goresan dapat menambah kesan gelap.","Arsiran hanya berfungsi memberi nama benda.","Nilai terang gelap membangun volume."],
  ]);
  addTopic(7, 2, 2, "Seni Rupa", 248, "Warna dan komposisi", [
    ["Kontras warna","Perbedaan warna yang menonjolkan bagian","Tulisan kuning terang diletakkan di bidang ungu gelap.","Perbedaan membantu tulisan terlihat.","Kontras otomatis menjamin setiap ukuran huruf terbaca.","Ukuran huruf tetap berpengaruh."],
    ["Keseimbangan","Pengaturan bobot visual pada bidang","Satu bentuk besar di kiri diimbangi beberapa bentuk kecil di kanan.","Komposisi dapat seimbang tanpa simetris.","Seimbang selalu berarti bentuk kiri dan kanan identik.","Bobot visual dapat dibangun lewat beberapa unsur."],
    ["Irama visual","Pengulangan unsur yang menuntun pandangan","Gambar daun berulang bergantian besar dan kecil.","Pola ukuran membentuk irama.","Irama hanya mungkin dalam bunyi.","Pengulangan visual juga menimbulkan ritme."],
  ]);
  addTopic(8, 1, 1, "Seni Rupa", 248, "Ruang pada gambar dua dimensi", [
    ["Tumpang tindih","Kesan kedalaman saat suatu bentuk menutupi sebagian bentuk lain","Gambar pohon menutup sebagian rumah.","Pohon terlihat lebih dekat dalam gambar.","Rumah pasti lebih kecil di dunia nyata.","Penutupan memberi petunjuk kedalaman."],
    ["Perspektif linear","Penggambaran ruang melalui garis yang menuju titik hilang","Tepi jalan lurus pada gambar tampak saling mendekat ke cakrawala.","Garis membantu menciptakan kesan jarak.","Jalan nyata pasti menyempit sampai lebarnya nol.","Perspektif menunjukkan cara pandang."],
    ["Gradasi nilai","Perubahan bertahap dari terang ke gelap","Bayangan pada gambar bola berubah perlahan dari terang ke gelap.","Peralihan membantu bentuk tampak bulat.","Semua bagian bola perlu dihitamkan sama rata.","Perbedaan cahaya mengungkap volume."],
  ]);
  addTopic(8, 2, 2, "Seni Rupa", 248, "Pesan visual dalam poster", [
    ["Hierarki","Urutan perhatian melalui perbedaan ukuran atau penempatan","Judul besar dibaca sebelum keterangan waktu yang lebih kecil.","Penonton menangkap topik terlebih dahulu.","Semua teks harus selalu berukuran sama.","Urutan visual dapat disengaja."],
    ["Piktogram","Simbol gambar sederhana untuk menyampaikan informasi","Ikon botol isi ulang dipasang pada titik air.","Simbol membantu pengguna mengenali fasilitas.","Ikon tanpa konteks selalu dipahami semua orang.","Makna simbol perlu diuji pada pengguna."],
    ["Ruang kosong","Area tanpa unsur utama yang memberi jarak","Desainer menyisakan bidang kosong di sekitar judul.","Judul lebih mudah dipisahkan dari teks lain.","Semua ruang kosong wajib diisi ornamen.","Jarak mendukung keterbacaan."],
  ]);
  addTopic(9, 1, 1, "Seni Rupa", 248, "Medium dan teknik", [
    ["Kolase","Penyusunan bahan yang ditempel pada bidang","Potongan koran dan kain disusun menjadi pemandangan.","Tekstur asli bahan dapat menjadi bagian karya.","Semua bagian wajib digambar ulang dengan pensil.","Bahan tempel sudah membentuk unsur visual."],
    ["Cetak tinggi","Pemindahan tinta dari permukaan menonjol","Pada cap sederhana, permukaan timbul menyentuh kertas.","Bagian timbul memindahkan tinta.","Bagian cekung selalu mencetak paling pekat.","Tinta berpindah melalui kontak permukaan."],
    ["Assemblage","Penyusunan objek menjadi karya tiga dimensi","Kotak, gulungan karton, dan tutup botol dirangkai menjadi bentuk ruang.","Karya dapat diamati dari beberapa sisi.","Ketebalan benda tidak memengaruhi penataan.","Objek nyata menempati ruang."],
  ]);
  addTopic(9, 2, 2, "Seni Rupa", 248, "Kurasi pameran kelas", [
    ["Tema kuratorial","Gagasan yang mengikat pilihan karya","Panitia memilih gambar tentang perubahan sungai dari musim ke musim.","Karya dipilih menurut relevansinya dengan tema.","Cukup memilih semua gambar paling besar.","Ukuran bukan ukuran utama kesesuaian tema."],
    ["Label karya","Informasi singkat yang menyertai karya","Kartunya memuat judul, nama pembuat, medium, dan tahun.","Pengunjung bisa mengenali identitas karya.","Label harus menggantikan pengamatan pengunjung.","Label mendukung pengalaman melihat."],
    ["Alur kunjungan","Penataan urutan dan jalur pengunjung","Panitia mengatur jarak agar jalan menuju karya terakhir tidak terhalang.","Alur perlu mempertimbangkan akses dan jarak pandang.","Menaruh semua karya di pintu selalu memudahkan.","Sebaran ruang memengaruhi pengalaman pengunjung."],
  ]);
  addTopic(7, 1, 1, "Seni Tari", 258, "Unsur gerak", [
    ["Ruang","Arah, level, dan luas jangkauan gerak","Penari membuka lengan lebar lalu bergerak ke pojok panggung.","Jangkauan dan arah mengubah penggunaan ruang.","Perubahan itu harus selalu mengubah tempo.","Unsur ruang dapat diubah terpisah."],
    ["Waktu","Durasi, tempo, dan ritme gerak","Ungkapan yang sama dilakukan dalam empat lalu delapan hitungan.","Durasi versi kedua lebih panjang pada tempo sama.","Jumlah hitungan tidak memengaruhi durasi.","Setiap hitungan memerlukan waktu."],
    ["Tenaga","Kualitas kekuatan atau tekanan gerak","Gerak mendorong dilakukan tegas lalu lembut.","Perbedaan aksen mengubah karakter gerak.","Tenaga hanya berarti berpindah lebih jauh.","Kualitas dorongan juga membentuk ekspresi."],
  ]);
  addTopic(7, 2, 2, "Seni Tari", 258, "Pola lantai dan formasi", [
    ["Garis lurus","Formasi penari berada pada satu jalur lurus","Empat penari berjajar dari depan ke belakang.","Formasi terlihat memanjang dalam ruang.","Semua penari harus bergerak melingkar.","Susunan posisi menentukan pola."],
    ["Lingkaran","Formasi penari mengitari satu pusat","Penari menjaga jarak mengelilingi sebuah titik.","Jarak antarpemain perlu dijaga saat bergerak.","Lingkaran selalu memerlukan satu penari tepat di pusat.","Pusat dapat berupa titik imajiner."],
    ["Diagonal","Formasi miring melintasi ruang","Penari berjajar dari sudut kiri depan ke kanan belakang.","Formasi menghubungkan dua arah panggung.","Penonton hanya melihat garis mendatar.","Diagonal menyilang bidang pentas."],
  ]);
  addTopic(8, 1, 1, "Seni Tari", 258, "Waktu dan hubungan antarpemain", [
    ["Serempak","Beberapa penari melakukan gerak sama pada waktu yang sama","Semua mengangkat tangan tepat pada ketukan pertama.","Kekompakan bergantung pada isyarat bersama.","Setiap penari wajib mulai di waktu berbeda.","Serempak menyatukan awal gerak."],
    ["Kanon","Gerak sama dimulai bergiliran","Gerak ombak dimulai penari kedua satu hitungan sesudah penari pertama.","Selisih masuk menimbulkan efek gelombang.","Efek kanon muncul karena semua mulai sekaligus.","Kanon menggunakan susulan waktu."],
    ["Saling respons","Gerak kelompok menanggapi gerak kelompok lain","Kelompok kiri membungkuk; kelompok kanan membalas dengan rentangan.","Kedua kelompok membentuk percakapan gerak.","Tanggapan harus meniru gerak pertama persis.","Respons dapat melanjutkan atau mengontraskan."],
  ]);
  addTopic(8, 2, 2, "Seni Tari", 258, "Gerak dan makna", [
    ["Gerak maknawi","Gerak yang menggambarkan maksud tertentu","Gerak menabur menggambarkan petani menyebar benih.","Penonton dapat menafsirkan tindakan menabur.","Setiap gerak tari tanpa pengecualian memiliki arti yang sama.","Makna terkait konteks."],
    ["Gerak murni","Gerak yang terutama mengolah keindahan bentuk","Penari memutar pergelangan demi membentuk garis halus, tanpa maksud bercerita.","Gerak dapat dinikmati dari bentuknya.","Gerak itu wajib melambangkan peristiwa sejarah.","Tidak semua gerak bersifat naratif."],
    ["Stilisasi","Pengolahan gerak keseharian menjadi gerak tari","Langkah berjalan dibuat lebih lebar, berpola, dan beraksen.","Gerak tetap berakar pada berjalan tetapi bentuknya diolah.","Stilisasi berarti menyalin persis tanpa perubahan.","Pengolahan bentuk membentuk ungkapan baru."],
  ]);
  addTopic(9, 1, 1, "Seni Tari", 258, "Mencipta tari bertema", [
    ["Eksplorasi","Penjelajahan pilihan gerak sebelum menetapkan rangkaian","Kelompok mencoba lima cara menggambarkan hujan.","Pilihan yang terkumpul menjadi bahan penciptaan.","Pilihan pertama harus langsung menjadi bentuk akhir.","Eksplorasi membuka alternatif."],
    ["Komposisi","Penataan motif menjadi kesatuan","Penari menyusun motif hujan ringan, deras, lalu reda.","Urutan membangun perkembangan tema.","Semua motif harus ditempatkan acak.","Penataan mengarahkan pengalaman penonton."],
    ["Evaluasi","Penilaian hasil untuk menentukan revisi","Rekaman menunjukkan motif puncak terlalu singkat untuk terbaca.","Perpanjang atau pertegas motif dan uji ulang.","Rekaman hanya berguna untuk promosi.","Pengamatan memberi dasar revisi."],
  ]);
  addTopic(9, 2, 2, "Seni Tari", 258, "Pendukung pertunjukan", [
    ["Properti","Benda yang digunakan penari dalam gerak","Kipas dibuka bersamaan sebagai bagian rangkaian.","Ukuran kipas perlu memungkinkan gerak aman.","Kipas hanya berfungsi sebagai latar tetap.","Properti berinteraksi dengan tubuh."],
    ["Iringan","Bunyi yang mendukung struktur atau suasana tari","Ketukan kendang memberi isyarat pergantian bagian.","Penari dapat mendengarkan tanda untuk transisi.","Setiap gerak harus memiliki satu bunyi terpisah.","Iringan dapat memberi tanda atau suasana."],
    ["Tata busana","Pakaian yang mendukung karakter dan kebutuhan gerak","Rok latihan diganti bahan yang memberi ruang melangkah.","Busana perlu diuji bersama gerak sesungguhnya.","Busana cukup dinilai dari warna tanpa mencoba gerak.","Fungsi gerak dan ekspresi sama-sama penting."],
  ]);
  addTopic(7, 1, 1, "Seni Teater", 266, "Tubuh, suara, dan ruang", [
    ["Artikulasi","Kejelasan pengucapan bunyi ujaran","Penonton dekat panggung tak memahami kata karena suku kata tertelan.","Latihan kejelasan kata lebih sesuai daripada sekadar berteriak.","Kata pasti jelas jika suara dibesarkan.","Kejelasan berbeda dari keras suara."],
    ["Gestur","Gerak tubuh yang menyampaikan maksud","Tokoh mengulurkan telapak tangan seolah meminta benda.","Gerak memberi petunjuk maksud tokoh.","Maksud hanya dapat disampaikan lewat dialog.","Tubuh juga membawa makna."],
    ["Blocking","Penempatan dan perpindahan pemain di panggung","Seorang aktor menutupi tokoh yang sedang berbicara.","Ubah posisi agar respons keduanya terlihat.","Semua aktor harus berdiri segaris sepanjang pentas.","Posisi mengikuti kebutuhan adegan."],
  ]);
  addTopic(7, 2, 2, "Seni Teater", 266, "Membaca naskah", [
    ["Dialog","Tuturan yang diucapkan tokoh","“Aku akan kembali sebelum senja,” ujar Lila.","Kalimat diucapkan oleh pemain Lila.","Kalimat itu selalu menjadi instruksi lampu.","Dialog merupakan ucapan tokoh."],
    ["Petunjuk laku","Keterangan tentang tindakan atau keadaan panggung","Naskah mencantumkan “Lila menutup jendela perlahan.”","Pemain melakukan tindakan yang diarahkan.","Semua petunjuk laku harus dibacakan keras.","Petunjuk memberi arahan pementasan."],
    ["Konflik","Pertentangan keinginan atau hambatan dalam cerita","Dua saudara menginginkan penggunaan ruang yang sama pada waktu sama.","Keinginan bertabrakan dapat menggerakkan adegan.","Konflik hanya ada saat tokoh berteriak.","Pertentangan dapat berlangsung tenang."],
  ]);
  addTopic(8, 1, 1, "Seni Teater", 266, "Membangun tokoh", [
    ["Tujuan tokoh","Hal yang ingin dicapai seorang tokoh","Raka berusaha memperoleh izin ikut lomba.","Permohonan Raka dapat dimainkan sebagai usaha meraih tujuan.","Tujuan hanya boleh dijelaskan lewat narator.","Aksi dan dialog mengungkap keinginan."],
    ["Hambatan","Hal yang menghalangi tercapainya tujuan","Bus terakhir telah pergi saat tokoh perlu pulang.","Hambatan menuntut tindakan baru.","Kepergian bus membuktikan tokoh tidak ingin pulang.","Keinginan dan hambatan adalah hal berbeda."],
    ["Motivasi","Alasan yang melandasi tindakan tokoh","Tia mengembalikan surat karena ingin menjaga kepercayaan sahabatnya.","Keinginan menjaga kepercayaan menjelaskan tindakannya.","Mengembalikan surat pasti karena diperintah.","Alasan muncul dari keterangan naskah."],
  ]);
  addTopic(8, 2, 2, "Seni Teater", 266, "Improvisasi kelompok", [
    ["Tawaran adegan","Informasi atau aksi yang dapat dikembangkan lawan main","Aktor menunjuk lantai sambil berkata, “Lihat, ada jejak basah!”","Lawan main mendapat bahan untuk merespons.","Tawaran berarti seluruh akhir cerita sudah pasti.","Detail membuka kemungkinan."],
    ["Penerimaan","Menanggapi dasar situasi yang sudah dibangun","Lawan main menunduk memeriksa jejak yang baru disebut.","Ia menjaga kesinambungan dunia adegan.","Menerima berarti harus mengulangi kalimat yang sama.","Respons dapat berupa tindakan."],
    ["Pengembangan","Menambahkan informasi yang memajukan adegan","Setelah memeriksa jejak, tokoh menemukan jejak menuju gudang.","Informasi baru memberi arah tindakan berikutnya.","Perkembangan harus menghapus jejak sebelumnya.","Tambahan bertumpu pada situasi awal."],
  ]);
  addTopic(9, 1, 1, "Seni Teater", 266, "Desain pertunjukan", [
    ["Tata cahaya","Pengaturan pencahayaan untuk fokus atau suasana","Sorot perlahan berpindah dari meja ke pintu saat tamu datang.","Cahaya menuntun perhatian penonton.","Semakin terang semua sudut selalu semakin jelas fokusnya.","Fokus memerlukan pemilihan."],
    ["Tata bunyi","Penataan suara dan efek dalam pertunjukan","Bunyi hujan diperdengarkan saat tokoh membahas jalan tergenang.","Efek mendukung latar peristiwa.","Efek harus mengalahkan dialog.","Keseimbangan menjaga kata tetap terdengar."],
    ["Tata panggung","Penataan lingkungan fisik permainan","Satu bangku dan papan jadwal membentuk kesan halte.","Beberapa tanda dapat mewakili tempat.","Semua benda di halte nyata harus dihadirkan persis.","Pemilihan unsur cukup membangun konteks."],
  ]);
  addTopic(9, 2, 2, "Seni Teater", 266, "Latihan dan penilaian pementasan", [
    ["Pembacaan naskah","Tahap mengenali teks, peran, dan makna bersama","Pemain mendiskusikan adegan sambil membaca teks tanpa tata panggung.","Pemahaman awal membantu pilihan pemeranan.","Pertemuan ini sudah menjadi pertunjukan lengkap.","Fokus tahap ini ialah teks."],
    ["Gladi bersih","Latihan utuh mendekati keadaan pertunjukan","Kelompok menjalankan drama lengkap dengan kostum, bunyi, dan perubahan panggung.","Ketidaksesuaian teknis dapat ditemukan sebelum tampil.","Teknik sebaiknya baru dicoba saat penonton hadir.","Gladi menguji hubungan antarunsur."],
    ["Umpan balik","Tanggapan terarah berdasarkan pengamatan","Penonton uji menyebut dua kalimat hilang tertutup efek hujan.","Kelompok memiliki masalah khusus untuk diperbaiki.","Pernyataan “jelek semua” sama tepatnya.","Masukan terperinci memberi arah tindakan."],
  ]);
  addTopic(7, 1, 1, "Prakarya Budi Daya", 272, "Kebutuhan tanaman sayur", [
    ["Cahaya","Sumber energi fotosintesis","Dua pot mendapat air sama tetapi satu terus berada di sudut sangat gelap.","Letak pot memengaruhi energi yang diperoleh daun.","Air menggantikan semua kebutuhan cahaya.","Daun menggunakan cahaya untuk fotosintesis."],
    ["Air","Bahan yang dibutuhkan tanaman dan membantu perpindahan zat","Media pot kering dan tanaman layu, sedangkan pot pembanding lembap.","Periksa kebutuhan penyiraman dan kondisi media.","Pupuk selalu menggantikan air yang kurang.","Ketersediaan air memengaruhi keadaan tanaman."],
    ["Drainase","Jalan keluar kelebihan air dari media","Air tersisa lama menggenangi pot tanpa lubang.","Perbaiki jalan keluarnya air.","Genangan selalu menambah udara di sekitar akar.","Media tergenang dapat kekurangan udara."],
  ]);
  addTopic(7, 2, 2, "Prakarya Budi Daya", 272, "Dari benih ke bibit", [
    ["Seleksi benih","Memilih benih yang sesuai dan dalam kondisi baik","Kelas memisahkan benih utuh dari benih rusak sebelum menanam.","Catat asal dan kondisi benih.","Benih rusak pasti berkecambah lebih cepat.","Mutu bahan awal memengaruhi hasil."],
    ["Penyemaian","Menumbuhkan benih sampai menjadi bibit awal","Benih ditaruh pada wadah semai dan dijaga kelembapannya.","Wadah memudahkan pengamatan bibit kecil.","Seluruh bibit harus langsung dipanen saat muncul.","Persemaian merupakan tahap awal."],
    ["Pindah tanam","Memindahkan bibit yang siap ke tempat pembesaran","Bibit telah cukup kuat dan dipindah dari baki ke pot lebih luas.","Jaga akar saat memindahkan.","Akar harus ditarik kuat agar cepat lepas.","Kerusakan akar dapat mengganggu pertumbuhan."],
  ]);
  addTopic(8, 1, 1, "Prakarya Budi Daya", 272, "Merencanakan pemeliharaan", [
    ["Jarak tanam","Ruang antarindividu tanaman","Tanaman ditanam sangat rapat hingga daunnya saling menaungi.","Atur ruang sesuai kebutuhan jenis tanaman.","Semakin rapat selalu semakin tinggi hasil tiap tanaman.","Tanaman dapat bersaing memperoleh cahaya."],
    ["Penyiangan","Mengurangi tumbuhan pengganggu di sekitar tanaman utama","Rumput liar tumbuh memenuhi petak bayam.","Singkirkan gulma dengan menjaga akar bayam.","Cabut semua tanaman utama agar gulma mudah dilihat.","Tujuannya mengurangi persaingan."],
    ["Pemulsaan","Menutup permukaan tanah dengan bahan yang sesuai","Permukaan petak diberi mulsa untuk mengurangi penguapan.","Periksa kelembapan di bawah mulsa.","Tanah bermulsa tak perlu dipantau lagi.","Kebutuhan air tetap bergantung kondisi."],
  ]);
  addTopic(8, 2, 2, "Prakarya Budi Daya", 272, "Pengamatan gangguan tanaman", [
    ["Gejala","Perubahan pada tanaman yang dapat diamati","Kelompok memotret daun berlubang tanpa melihat penyebabnya.","Lubang adalah tanda yang diamati, penyebab masih perlu diperiksa.","Lubang saja membuktikan satu spesies tertentu.","Gejala belum cukup menentukan penyebab."],
    ["Pemantauan","Pemeriksaan berkala untuk melihat perubahan","Jumlah daun rusak dicatat pada petak sama tiap pekan.","Catatan membantu melihat kecenderungan.","Satu hitungan membuktikan tren sepanjang musim.","Tren memerlukan beberapa pengamatan."],
    ["Pengendalian fisik","Penanganan dengan tindakan atau penghalang fisik","Jaring dipasang untuk menghalangi masuknya serangga pada petak tertentu.","Periksa celah dan pengaruh jaring terhadap tanaman.","Jaring otomatis memperbaiki daun yang sudah rusak.","Penghalang bertujuan mencegah gangguan tambahan."],
  ]);
  addTopic(9, 1, 1, "Prakarya Budi Daya", 272, "Panen dan penanganan hasil", [
    ["Kriteria panen","Ciri yang menunjukkan hasil siap dipetik untuk tujuan tertentu","Kelas membandingkan ukuran dan kondisi daun sebelum memanen.","Pilih hasil sesuai tujuan penggunaan.","Semua tanaman satu petak selalu siap bersamaan.","Kematangan dapat berbeda."],
    ["Sortasi","Pemisahan hasil menurut kondisi atau mutu","Daun layu dipisahkan dari daun segar setelah panen.","Pemisahan membantu memilih penanganan selanjutnya.","Hasil sortir harus selalu dibuang seluruhnya.","Kondisi berbeda memerlukan keputusan berbeda."],
    ["Kemasan hasil","Wadah pelindung selama penyimpanan atau pengangkutan","Daun memar saat tertekan tumpukan terlalu berat.","Kurangi tekanan dan pilih wadah sesuai.","Menumpuk makin berat selalu menghemat hasil.","Tekanan dapat merusak jaringan daun."],
  ]);
  addTopic(9, 2, 2, "Prakarya Budi Daya", 272, "Mengevaluasi usaha kecil", [
    ["Biaya produksi","Pengeluaran untuk menghasilkan produk","Benih berharga Rp8.000 dan media Rp12.000, tanpa pengeluaran lain.","Biaya tercatat Rp20.000.","Biaya cukup dihitung dari benih.","Kedua pengeluaran digunakan dalam produksi."],
    ["Penerimaan","Nilai penjualan sebelum dikurangi biaya","Sepuluh ikat sayur terjual Rp3.000 per ikat.","Penerimaan Rp30.000.","Penerimaan pasti sama dengan laba.","Biaya belum dikurangkan."],
    ["Laba","Selisih positif penerimaan dan biaya","Proyek memperoleh Rp45.000 dengan seluruh biaya Rp32.000.","Laba Rp13.000.","Laba Rp77.000.","Kurangkan biaya dari penerimaan."],
  ]);
  addTopic(7, 1, 1, "Prakarya Kerajinan", 277, "Bahan dan sifatnya", [
    ["Kelenturan","Kemampuan bahan dibengkokkan tanpa mudah patah","Pita pandan dapat ditekuk mengikuti sudut anyaman.","Bahan cocok diuji untuk bagian yang perlu ditekuk.","Bahan lentur pasti paling kuat menanggung beban.","Kekuatan dan kelenturan perlu diuji terpisah."],
    ["Tekstur","Sifat permukaan yang dapat dilihat atau diraba","Dua papan sama ukuran terasa halus dan kasar.","Pemilihan permukaan perlu sesuai bagian yang disentuh.","Tekstur menentukan ukuran papan.","Permukaan dan dimensi adalah sifat berbeda."],
    ["Daya serap","Kemampuan bahan menyerap cairan","Setetes air cepat meresap pada satu bahan tetapi bertahan di permukaan bahan lain.","Pertimbangkan sifat ini untuk tatakan minum.","Semua bahan menyerap air dengan laju sama.","Hasil uji menunjukkan perbedaan serapan."],
  ]);
  addTopic(7, 2, 2, "Prakarya Kerajinan", 277, "Teknik menyusun kerajinan", [
    ["Anyam","Teknik menyilang-nyilangkan bilah atau pita","Pita lewat bergantian di atas dan di bawah jalur tegak.","Pola silang mengikat susunan.","Pola hanya terbentuk dengan mengecat permukaan.","Struktur anyaman berasal dari persilangan."],
    ["Lilit","Teknik membalut bagian dengan putaran bahan","Tali dililit rapat mengelilingi wadah bekas.","Tegangan perlu dijaga agar lilitan rapi.","Jarak lilitan tidak memengaruhi penutupannya.","Kerapatan menentukan permukaan yang tertutup."],
    ["Simpul","Ikatan yang dibentuk dengan menyilangkan dan menarik tali","Gantungan disusun dari deret ikatan pada tali.","Uji kekencangan sebelum dipakai.","Warna tali membuktikan kekuatan ikatan.","Keamanan bergantung bahan dan bentuk ikatan."],
  ]);
  addTopic(8, 1, 1, "Prakarya Kerajinan", 277, "Merancang benda pakai", [
    ["Fungsi","Kegunaan utama produk","Tempat pensil harus dapat menampung enam pensil.","Uji muat dengan pensil yang dimaksud.","Motif cantik saja membuktikan kapasitas cukup.","Fungsi harus diuji langsung."],
    ["Ergonomi","Kesesuaian produk dengan kenyamanan pemakai","Pegangan tas terasa tajam pada tangan.","Bulatkan atau lapisi bagian pegangan lalu uji.","Memperbesar logo otomatis membuatnya nyaman.","Bagian yang bersentuhan dengan tangan perlu ditinjau."],
    ["Estetika","Pengolahan unsur rupa agar produk memiliki kualitas visual","Motif daun diulang pada tepi wadah agar terlihat serasi.","Pengulangan dapat membangun kesatuan.","Keserasian warna menggantikan uji kekuatan.","Tampilan dan kekuatan adalah pertimbangan berbeda."],
  ]);
  addTopic(8, 2, 2, "Prakarya Kerajinan", 277, "Mengembangkan motif daerah", [
    ["Sumber inspirasi","Rujukan awal untuk melahirkan gagasan","Pembuat mengamati bentuk ombak di pesisir untuk sketsa.","Keterangan asal inspirasi memperjelas gagasan.","Mengamati ombak berarti harus menyalin foto orang lain.","Pengamatan dapat diolah menjadi motif baru."],
    ["Stilisasi","Penyederhanaan bentuk tanpa menghilangkan ciri utamanya","Bentuk ikan diolah menjadi lengkung sederhana yang masih dikenali.","Ciri terpilih membuat ikan terbaca.","Semua sisik asli wajib disalin.","Bentuk hias dapat disederhanakan."],
    ["Repetisi","Pengulangan unsur untuk membentuk pola","Satu motif ikan disusun berulang pada pita kain.","Jarak pengulangan memengaruhi irama pola.","Pola berulang harus memenuhi setiap ruang kosong.","Jarak adalah bagian dari komposisi."],
  ]);
  addTopic(9, 1, 1, "Prakarya Kerajinan", 277, "Purwarupa dan proses produksi", [
    ["Sketsa","Gambar awal untuk menjelajahi bentuk","Tiga kemungkinan bentuk dudukan ponsel digambar sebelum dibuat.","Sketsa membantu membandingkan ide.","Semua sketsa sudah membuktikan produk stabil.","Kestabilan perlu diuji pada model."],
    ["Purwarupa","Model awal yang dibuat untuk diuji","Model karton dudukan dicoba dengan beban tiruan yang sesuai.","Model dapat mengungkap masalah sudut sandaran.","Purwarupa yang belum diuji sudah pasti layak dijual.","Uji memberi bukti fungsi."],
    ["Revisi","Perubahan berdasarkan hasil uji","Kaki dudukan diperlebar setelah model mudah terbalik.","Uji kembali apakah perubahan meningkatkan kestabilan.","Satu perubahan menjamin semua masalah hilang.","Perbaikan perlu dinilai kembali."],
  ]);
  addTopic(9, 2, 2, "Prakarya Kerajinan", 277, "Menilai produk dan kemasan", [
    ["Kendali mutu","Pemeriksaan hasil terhadap kriteria","Tim mengecek semua ikatan keranjang sebelum dipajang.","Pemeriksaan membantu menemukan sambungan lepas.","Label mahal menjamin sambungan aman.","Kriteria harus diperiksa pada produk."],
    ["Perlindungan kemasan","Fungsi mencegah produk rusak selama penanganan","Hiasan tanah liat pecah ketika dua produk saling berbenturan.","Tambahkan pemisah yang sesuai.","Perbesar tulisan merek untuk mencegah benturan.","Pelindung fisik mengurangi kontak."],
    ["Informasi produk","Keterangan bagi pengguna tentang bahan, fungsi, atau perawatan","Pembeli tidak tahu apakah keranjang boleh direndam.","Sertakan cara perawatan sesuai sifat bahan.","Semua bahan dapat direndam tanpa akibat.","Pengguna membutuhkan informasi yang relevan."],
  ]);
  addTopic(7, 1, 1, "Prakarya Pengolahan", 281, "Mengenali bahan pangan lokal", [
    ["Serealia","Kelompok tanaman penghasil biji sebagai sumber pangan seperti padi","Kelompok memilih jagung untuk produk berbahan biji tanaman rumput-rumputan.","Jagung termasuk serealia.","Jagung digolongkan umbi karena dapat direbus.","Penggolongan dilihat dari asal bahan."],
    ["Umbi","Bagian tumbuhan yang membesar sebagai penyimpan cadangan makanan","Singkong menjadi bahan utama kudapan.","Bagian yang diolah adalah umbi akar.","Semua umbi merupakan buah tumbuhan.","Umbi dapat berasal dari organ berbeda."],
    ["Kacang-kacangan","Biji pangan dari kelompok polong-polongan","Siswa menggunakan kedelai untuk proyek olahan.","Kedelai tergolong kacang-kacangan.","Kedelai berubah menjadi serealia karena berbentuk biji.","Kelompok tumbuhannya berbeda."],
  ]);
  addTopic(7, 2, 2, "Prakarya Pengolahan", 281, "Teknik memasak dengan panas", [
    ["Merebus","Memasak bahan dalam cairan mendidih","Jagung terendam air panas hingga matang.","Bahan bersentuhan dengan cairan.","Air hanya menyentuh bahan sebagai uap.","Pada perebusan bahan berada dalam cairan."],
    ["Mengukus","Memasak dengan uap air","Kukusan menaruh potongan umbi di atas air mendidih.","Bahan dipanaskan terutama oleh uap.","Umbi harus seluruhnya tenggelam.","Rak memisahkan bahan dari air."],
    ["Memanggang","Memasak dengan panas kering pada alat yang sesuai","Kue ditempatkan pada loyang di oven.","Panas kering membentuk permukaan kue.","Kue harus terendam air selama pemanggangan.","Oven memanaskan tanpa rendaman air."],
  ]);
  addTopic(8, 1, 1, "Prakarya Pengolahan", 281, "Tahap kerja yang higienis", [
    ["Pembersihan","Menghilangkan kotoran dari alat atau permukaan","Meja masih memiliki sisa adonan sebelum kelompok baru bekerja.","Bersihkan sebelum menyiapkan bahan berikutnya.","Menutup sisa adonan dengan kain sudah menghilangkan kotoran.","Penutupan tidak mengangkat kotoran."],
    ["Pemisahan alat","Menghindari perpindahan cemaran antarbahan","Talenan bekas bahan mentah akan dipakai untuk makanan siap santap.","Gunakan alat bersih yang terpisah.","Memakai sisi yang sama tanpa pencucian aman jika sebentar.","Kontak dapat memindahkan cemaran."],
    ["Penyimpanan tertutup","Menjaga bahan dari paparan debu dan gangguan lain","Kue siap saji dibiarkan terbuka di dekat jalan berdebu.","Gunakan wadah bersih sesuai produk.","Wadah terbuka selalu lebih aman karena terlihat.","Pelindung membatasi paparan lingkungan."],
  ]);
  addTopic(8, 2, 2, "Prakarya Pengolahan", 281, "Mengubah ukuran resep", [
    ["Faktor pengali","Perbandingan porsi tujuan dengan porsi awal","Resep untuk 4 porsi akan dibuat menjadi 12 porsi.","Takaran bahan dikalikan tiga jika proporsinya tetap.","Semua bahan cukup ditambah tiga gram.","12 dibagi 4 sama dengan 3."],
    ["Konversi satuan","Mengubah cara menulis jumlah tanpa mengubah besarnya","Daftar belanja mencantumkan 0,75 kg tepung.","Sediakan 750 gram.","Sediakan 75 gram.","Satu kilogram setara seribu gram."],
    ["Rasio bahan","Perbandingan dua jumlah dalam resep","Minuman memakai sari dan air dengan rasio 1 : 3. Sari tersedia 200 mL.","Air yang diperlukan 600 mL.","Air yang diperlukan 200 mL.","Tiga bagian air untuk satu bagian sari."],
  ]);
  addTopic(9, 1, 1, "Prakarya Pengolahan", 281, "Menilai hasil olahan", [
    ["Aroma","Karakter yang diamati melalui penciuman","Panel menilai wangi pandan pada dua contoh.","Gunakan cara penyajian serupa saat membandingkan.","Warna hijau saja membuktikan aroma paling kuat.","Aroma perlu diamati langsung."],
    ["Tekstur","Sifat seperti renyah, lunak, atau kenyal","Keripik yang semula renyah menjadi lembek dalam kemasan terbuka.","Kemasan perlu dievaluasi untuk menjaga kerenyahan.","Mengganti nama produk mengembalikan kerenyahan.","Paparan lingkungan dapat mengubah tekstur."],
    ["Penerimaan konsumen","Tanggapan pemakai terhadap produk","Dua puluh siswa menilai kesukaan terhadap dua rasa.","Kesimpulan awal dibatasi pada panel yang mencoba.","Hasil itu menjamin seluruh Indonesia menyukai rasa sama.","Panel terbatas bukan seluruh populasi."],
  ]);
  addTopic(9, 2, 2, "Prakarya Pengolahan", 281, "Perencanaan jual dan kemasan", [
    ["Biaya satuan","Total biaya dibagi jumlah produk","Biaya keseluruhan Rp48.000 menghasilkan 12 paket.","Biaya per paket Rp4.000.","Biaya per paket Rp48.012.","Pembagian biaya memberi biaya rata-rata."],
    ["Informasi label","Keterangan yang membantu pembeli mengenali isi produk","Pembeli ingin tahu bahan penyusun kudapan.","Daftar bahan perlu mudah dibaca.","Gambar hias menggantikan semua keterangan bahan.","Tampilan tidak cukup menjelaskan isi."],
    ["Pengurangan limbah","Upaya mengurangi sisa bahan atau kemasan","Tim sering membeli bahan melebihi jumlah pesanan.","Sesuaikan pembelian dengan kebutuhan yang dihitung.","Menambah cetakan brosur mengurangi sisa bahan secara langsung.","Perencanaan jumlah mengurangi kelebihan bahan."],
  ]);
  addTopic(7, 1, 1, "Prakarya Rekayasa", 285, "Merancang solusi sederhana", [
    ["Kebutuhan pengguna","Masalah nyata yang hendak dibantu oleh produk","Pengguna kesulitan membaca buku tebal dengan satu tangan.","Tujuan rancangan dapat berupa penyangga buku.","Warna favorit perancang saja menentukan kebutuhan pengguna.","Masalah berasal dari pengalaman pemakai."],
    ["Kriteria keberhasilan","Syarat terukur untuk menilai rancangan","Penyangga diharapkan menahan buku 500 gram selama lima menit.","Pengujian dapat dilakukan sesuai beban dan durasi itu.","Cukup menyebut produk bagus tanpa mencoba.","Kriteria konkret dapat diuji."],
    ["Kendala","Batas sumber daya atau keadaan rancangan","Tim hanya memiliki dua lembar karton dan 30 menit.","Pemilihan desain harus menyesuaikan bahan dan waktu.","Kendala selalu sama dengan fungsi produk.","Batas pengerjaan berbeda dari kegunaan."],
  ]);
  addTopic(7, 2, 2, "Prakarya Rekayasa", 285, "Struktur, sambungan, dan kestabilan", [
    ["Struktur rangka","Susunan bagian yang membentuk kerangka penahan","Model menara memakai batang dan pengaku diagonal.","Pengaku dapat mengurangi perubahan bentuk.","Cat tebal pasti menggantikan pengaku.","Susunan rangka berpengaruh pada kekakuan."],
    ["Sambungan","Bagian yang menghubungkan komponen","Dua bilah mudah terlepas pada titik pertemuan.","Periksa teknik penyambungan dan luas kontak.","Hanya warna bilah perlu diperbaiki.","Kerusakan terletak pada hubungan antarbagian."],
    ["Alas penopang","Bidang pijakan yang membantu benda tetap tegak","Menara tinggi terjungkal ketika disentuh ringan.","Coba perluas alas dan uji kestabilan.","Membuat alas semakin sempit selalu memperbaiki stabilitas.","Lebar pijakan memengaruhi kecenderungan terbalik."],
  ]);
  addTopic(8, 1, 1, "Prakarya Rekayasa", 285, "Mekanisme gerak", [
    ["Tuas","Batang yang berputar terhadap titik tumpu","Penjepit berputar pada poros ketika kedua pegangan ditekan.","Letak poros memengaruhi gerak ujung.","Tanpa titik putar, mekanisme pasti tetap sama.","Titik tumpu menentukan cara tuas bergerak."],
    ["Katrol","Roda beralur untuk menuntun tali","Model sumur memakai roda tetap sehingga tali dapat ditarik ke bawah.","Katrol tetap mengubah arah tarikan.","Satu katrol tetap ideal selalu membagi beban menjadi dua.","Perubahan arah berbeda dari penggandaan gaya."],
    ["Roda gigi","Roda bergigi yang saling menyalurkan putaran","Dua roda gigi luar bersentuhan langsung.","Saat satu berputar searah jarum jam, pasangannya berlawanan.","Keduanya selalu berputar searah.","Gigi yang bersinggungan mendorong arah putar berlawanan."],
  ]);
  addTopic(8, 2, 2, "Prakarya Rekayasa", 285, "Sistem kendali model", [
    ["Masukan","Informasi atau sinyal yang diterima sistem","Model lampu membaca keadaan terang atau gelap lewat sensor.","Hasil sensor memberi informasi lingkungan.","Sensor selalu merupakan lampu penanda.","Pendeteksi dan penampil memiliki peran berbeda."],
    ["Pemroses","Bagian yang menafsirkan masukan menurut aturan","Pengendali membandingkan angka cahaya dengan ambang.","Aturan ambang menentukan keputusan.","Pengendali menghasilkan cahaya karena membaca angka.","Mengolah data berbeda dari melakukan aksi fisik."],
    ["Keluaran","Aksi atau hasil yang diberikan sistem","Lampu indikator menyala setelah ambang terlewati.","Cahaya adalah hasil sistem yang dapat diamati.","Cahaya indikator merupakan keputusan yang belum dieksekusi.","Keluaran menunjukkan aksi sudah terjadi."],
  ]);
  addTopic(9, 1, 1, "Prakarya Rekayasa", 285, "Uji purwarupa", [
    ["Uji beban","Pengujian kemampuan mendukung beban tertentu","Jembatan model diberi pemberat secara bertahap dengan pengawasan.","Catat beban dan perubahan bentuk.","Tidak perlu mencatat karena jembatan masih berdiri.","Perubahan bentuk juga data penting."],
    ["Uji penggunaan","Pemeriksaan cara pengguna berinteraksi dengan model","Tiga siswa mencoba membuka wadah memakai petunjuk yang sama.","Kesulitan berulang menunjukkan bagian yang perlu dikaji.","Kesulitan selalu kesalahan pengguna.","Rancangan dan petunjuk juga dapat membingungkan."],
    ["Uji pembanding","Pengujian alternatif dalam kondisi setara","Dua bentuk penyangga diuji dengan beban dan alas sama.","Perbedaan hasil lebih mudah dikaitkan dengan bentuk.","Ganti semua kondisi sekaligus agar perbandingan adil.","Kondisi sama menjaga arti perbandingan."],
  ]);
  addTopic(9, 2, 2, "Prakarya Rekayasa", 285, "Perbaikan dan dokumentasi teknik", [
    ["Diagram sistem","Gambar hubungan bagian dan aliran kerja","Kelompok menggambar sensor menuju pengendali lalu lampu.","Panah menunjukkan aliran informasi atau aksi sesuai legenda.","Panah selalu menunjukkan ukuran fisik komponen.","Diagram menjelaskan hubungan fungsi."],
    ["Catatan revisi","Rekaman perubahan dan alasannya","Tim menulis bahwa alas diperlebar setelah model goyah.","Tim berikutnya dapat melacak alasan perubahan.","Menghapus versi lama selalu memperjelas perbandingan.","Riwayat membantu menilai dampak revisi."],
    ["Petunjuk penggunaan","Panduan langkah dan batas pemakaian","Produk dipinjam kelas lain yang belum pernah menggunakannya.","Sediakan cara pakai dan batas beban hasil pengujian.","Pengguna harus menebak semua batas agar kreatif.","Informasi membantu penggunaan yang sesuai."],
  ]);
  addTopic(7, 1, 1, "Koding dan Kecerdasan Artifisial", 344, "Program visual yang merespons pengguna", [
    ["Peristiwa","Pemicu yang memulai aksi program","Tokoh bergerak saat pemain menekan spasi.","Aksi dimulai ketika tombol ditekan.","Tokoh harus bergerak walau tak ada pemicu.","Blok dipasang pada peristiwa penekanan tombol."],
    ["Variabel","Tempat menyimpan nilai yang dapat berubah","Permainan menyimpan jumlah bintang yang terkumpul.","Nilai dapat bertambah setiap bintang diambil.","Jumlah bintang harus ditulis ulang sebagai gambar baru saja.","Penyimpanan nilai memudahkan pembaruan."],
    ["Kondisi","Pengujian benar atau salah yang menentukan tindakan","Pintu terbuka bila pemain memiliki sedikitnya tiga kunci.","Pemain dengan tiga kunci boleh masuk.","Tepat tiga kunci belum memenuhi syarat.","Sedikitnya mencakup nilai batas."],
  ]);
  addTopic(7, 2, 2, "Koding dan Kecerdasan Artifisial", 344, "Data untuk mengenali pola", [
    ["Fitur","Ciri masukan yang dipakai untuk membedakan contoh","Program membedakan daun berdasarkan panjang dan lebar.","Panjang dan lebar menjadi masukan pengenal.","Nama kelas yang akan ditebak adalah salah satu ukuran daun.","Ciri masukan berbeda dari target."],
    ["Label","Jawaban acuan yang dilekatkan pada contoh berlabel","Guru menandai foto daun dengan nama jenis tanamannya.","Nama jenis berfungsi sebagai target belajar.","Nama file acak pasti menunjukkan jenis daun.","Label harus mewakili kelas yang dimaksud."],
    ["Data uji","Contoh terpisah untuk menilai hasil pada data baru","Tim menyisihkan foto yang tidak dipakai saat latihan.","Foto tersebut membantu menilai kemampuan pada contoh baru.","Memakai ulang semua foto latihan cukup mengukur generalisasi.","Contoh terpisah mengurangi kesan berhasil karena menghafal."],
  ]);
  addTopic(8, 1, 1, "Koding dan Kecerdasan Artifisial", 344, "Pemrograman berulang dan modular", [
    ["Penghitung","Variabel untuk mencatat banyak kejadian","Program mulai dari nol dan menambah satu setiap jawaban benar.","Tujuh jawaban benar memberi hitungan tujuh.","Banyak jawaban salah juga otomatis ditambahkan.","Penambahan hanya terjadi pada kondisi benar."],
    ["Akumulator","Variabel untuk mengumpulkan total beberapa nilai","Program menambahkan durasi 4, 6, lalu 5 menit ke total awal nol.","Total durasi 15 menit.","Total selalu sama dengan nilai terakhir, 5 menit.","Nilai baru ditambahkan pada total sebelumnya."],
    ["Prosedur","Sekumpulan langkah bernama yang dapat dipakai kembali","Blok “gambarBintang” dipanggil di lima posisi.","Mengubah isi blok dapat memperbarui kelima gambar.","Lima posisi mewajibkan menulis ulang seluruh instruksi.","Pemanggilan menggunakan langkah bernama yang sama."],
  ]);
  addTopic(8, 2, 2, "Koding dan Kecerdasan Artifisial", 344, "Memeriksa keluaran model", [
    ["Positif palsu","Hasil positif yang sebenarnya negatif","Model menandai gambar kucing sebagai “ada anjing”.","Peringatan anjing tidak sesuai isi gambar.","Model melewatkan anjing yang memang ada.","Hasilnya positif, kenyataannya negatif."],
    ["Negatif palsu","Hasil negatif yang sebenarnya positif","Foto berisi anjing tetapi model menulis “tidak ada anjing”.","Anjing yang ada gagal terdeteksi.","Model menemukan anjing tambahan yang tidak ada.","Hasilnya negatif, kenyataannya positif."],
    ["Prediksi tepat","Hasil yang sesuai dengan label acuan","Foto anjing dilabeli “ada anjing” oleh model dan pemeriksa.","Contoh ini benar tetapi belum membuktikan semua foto akan benar.","Satu keberhasilan menjamin model sempurna.","Penilaian perlu banyak contoh yang beragam."],
  ]);
  addTopic(9, 1, 1, "Koding dan Kecerdasan Artifisial", 344, "Mengelola informasi dari KA generatif", [
    ["Instruksi","Perintah yang menentukan tugas sistem","Siswa menulis “ringkas bacaan ini dalam tiga kalimat”.","Tugas dan batas panjang menjadi lebih jelas.","Instruksi singkat menjamin semua fakta benar.","Kejelasan tugas berbeda dari ketepatan isi."],
    ["Verifikasi","Pengecekan jawaban terhadap bukti yang dapat dipercaya","Sistem mengusulkan tanggal peristiwa dan siswa memeriksanya di arsip.","Tanggal perlu didukung sumber yang benar-benar memuatnya.","Kalimat lancar sudah membuktikan tanggal tepat.","Model dapat menghasilkan informasi meyakinkan yang keliru."],
    ["Minimisasi data","Mengurangi data pribadi yang tidak diperlukan","Sebelum memasukkan contoh surat, siswa menghapus nama lengkap dan alamat.","Tujuan latihan tetap tercapai dengan risiko privasi lebih kecil.","Semua identitas wajib disertakan agar ringkasan lancar.","Informasi pribadi tidak diperlukan untuk melatih struktur surat."],
  ]);
  addTopic(9, 2, 2, "Koding dan Kecerdasan Artifisial", 344, "Menguji dampak proyek KA", [
    ["Bias data","Keterwakilan data yang timpang sehingga hasil dapat berat sebelah","Aplikasi pembaca tulisan hanya dilatih dengan tulisan satu kelas.","Uji tulisan kelas lain sebelum menyatakan sistem berlaku umum.","Kinerja pada satu kelas menjamin semua gaya tulisan terbaca.","Sampel sempit dapat melewatkan variasi."],
    ["Akurasi","Bagian prediksi yang benar dari semua contoh yang diperiksa","Dari 40 contoh berlabel, 32 dikenali dengan tepat.","Akurasi pada sampel itu 80 persen.","Akurasi sampel itu 32 persen.","32 dibagi 40 sama dengan 0,8."],
    ["Pengawasan manusia","Pemeriksaan dan keputusan manusia pada penggunaan yang berdampak","Model menyarankan buku, tetapi guru dan siswa dapat memperbaiki rekomendasinya.","Pengguna dapat mengoreksi saran yang kurang sesuai.","Saran sistem harus menjadi keputusan akhir.","Pilihan pembaca dan konteks dapat melampaui data model."],
  ]);
  addTopic(7, 1, 3, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Makna tiga macam sujud", [
    ["Sujud syukur","Sujud sebagai ungkapan syukur kepada Allah atas nikmat atau terhindar dari kesulitan","Seorang muslim menerima kabar baik yang sangat berarti lalu ingin menyatakan syukur melalui sujud.","Sujud berkaitan dengan ungkapan syukur atas nikmat.","Sujud itu hanya berkaitan dengan kelupaan dalam salat.","Latar peristiwanya adalah diterimanya nikmat."],
    ["Sujud sahwi","Sujud yang berkaitan dengan kekeliruan atau kelupaan tertentu dalam salat","Dalam pelajaran fikih, guru membahas keraguan jumlah rakaat dan tuntunan sujud yang berkaitan dengannya.","Pembahasan menyangkut sujud sahwi.","Keraguan jumlah rakaat adalah ciri khusus sujud tilawah.","Sahwi berhubungan dengan kelupaan dalam pelaksanaan salat."],
    ["Sujud tilawah","Sujud yang berkaitan dengan membaca atau mendengar ayat sajdah","Siswa mempelajari penanda ayat sajdah saat tadarus.","Sujud yang sedang dibahas berkaitan dengan bacaan ayat sajdah.","Penanda berarti semua ayat pada halaman itu adalah ayat sajdah.","Penanda mengacu pada ayat tertentu."],
  ]);
  addTopic(7, 2, 4, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Kemudahan beribadah", [
    ["Rukhsah","Keringanan beribadah dalam keadaan yang memenuhi ketentuan","Di kelas, guru menerangkan bahwa keadaan tertentu memberi kemudahan, misalnya dalam perjalanan yang memenuhi syarat.","Pelaksanaan perlu mengikuti ketentuan untuk keadaan tersebut.","Rukhsah berarti setiap orang bebas meninggalkan semua kewajiban.","Keringanan memiliki alasan dan syarat."],
    ["Jamak","Menggabungkan pelaksanaan dua salat tertentu dalam satu waktu sesuai ketentuan","Dalam contoh perjalanan yang memenuhi syarat, Zuhur dan Asar dilaksanakan pada satu waktu.","Yang dibicarakan ialah penggabungan waktu dua salat.","Jamak berarti mengurangi semua salat menjadi dua rakaat.","Penggabungan waktu berbeda dari pemendekan rakaat."],
    ["Qasar","Meringkas salat empat rakaat menjadi dua dalam keadaan yang memenuhi ketentuan","Musafir dalam contoh yang memenuhi syarat melaksanakan Zuhur dua rakaat.","Perubahan yang dicontohkan menyangkut jumlah rakaat.","Semua salat termasuk Subuh dipendekkan menjadi satu rakaat.","Qasar berlaku pada salat empat rakaat dengan ketentuan fikih."],
  ]);
  addTopic(8, 1, 3, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Salat dan kepedulian umat", [
    ["Salat gerhana","Salat yang berkaitan dengan peristiwa gerhana","Komunitas muslim berkumpul untuk salat ketika terjadi gerhana Matahari.","Ibadah berkaitan dengan tanda kebesaran Allah di alam.","Salat ini dilakukan khusus untuk memohon turunnya hujan.","Peristiwa pemicunya ialah gerhana."],
    ["Salat istiska","Salat untuk memohon hujan kepada Allah","Masyarakat yang mengalami kekeringan berkumpul memohon turunnya hujan.","Permohonan hujan merupakan tujuan ibadah ini.","Tujuan utamanya mendoakan jenazah tertentu.","Istiska bermakna memohon hujan."],
    ["Salat jenazah","Salat untuk mendoakan seorang muslim yang meninggal","Warga berkumpul menunaikan salat untuk anggota masyarakat yang wafat.","Kegiatan ini memperlihatkan kepedulian kepada sesama.","Salat hanya sah bila terjadi gerhana pada hari yang sama.","Salat jenazah berkaitan dengan orang yang wafat."],
  ]);
  addTopic(8, 2, 4, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Ilmu dan literasi pada masa Abbasiyah", [
    ["Penerjemahan","Pengalihan teks ilmu dari satu bahasa ke bahasa lain","Sarjana mengalihbahasakan karya ilmiah agar dapat dipelajari pembaca berbahasa Arab.","Akses bahasa lebih luas membantu pertukaran pengetahuan.","Terjemahan membuat pemeriksaan istilah tidak diperlukan.","Makna istilah tetap perlu ditelaah."],
    ["Perpustakaan","Lembaga atau ruang yang menghimpun dan menyediakan bahan bacaan","Penuntut ilmu di Baghdad mempelajari karya yang disimpan dalam koleksi.","Koleksi mendukung pembelajaran lintas generasi.","Karya hanya bermanfaat jika tidak boleh dibaca.","Akses dan pelestarian saling melengkapi."],
    ["Pengamatan ilmiah","Pengumpulan bukti melalui pengamatan terarah","Dalam pembelajaran tentang ilmuwan muslim, siswa membandingkan catatan hasil pengamatan sebelum menyimpulkan.","Kesimpulan menjadi lebih dapat diperiksa.","Nama tokoh saja dapat menggantikan bukti pengamatan.","Semangat keilmuan tampak pada cara mencari bukti."],
  ]);
  addTopic(9, 1, 3, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Syukur, ibadah, dan berbagi", [
    ["Akikah","Ibadah yang berkaitan dengan ungkapan syukur atas kelahiran anak","Keluarga menyambut kelahiran anak dan membagikan hidangan akikah.","Kelahiran anak menjadi konteks ibadah ini.","Akikah hanya berlangsung pada hari raya Iduladha.","Akikah berbeda konteks dari ibadah kurban."],
    ["Kurban","Ibadah pada Iduladha dan hari tasyrik sesuai ketentuan","Panitia menyalurkan daging hewan kurban kepada warga pada perayaan Iduladha.","Pembagian menunjukkan dimensi kepedulian sosial.","Kurban hanya bertujuan mengadakan perlombaan hewan.","Ibadah mencakup ketaatan kepada Allah dan berbagi."],
    ["Sedekah","Pemberian atau kebaikan sukarela untuk mencari rida Allah","Seorang siswa menyisihkan uang jajannya untuk membantu teman tanpa meminta balasan.","Kebaikan dapat dilakukan tanpa menunggu perayaan tertentu.","Semua sedekah harus selalu dikaitkan dengan kelahiran anak.","Sedekah sukarela dapat dilakukan pada berbagai kesempatan."],
  ]);
  addTopic(9, 2, 4, "Pendidikan Agama Islam dan Budi Pekerti", 0, "Jejak tiga pusat peradaban", [
    ["Daulah Usmani","Kesultanan yang kemudian berpusat di Istanbul","Siswa menelusuri karya arsitektur di Istanbul pada masa Sultan Sulaiman.","Istanbul relevan untuk pembahasan peradaban Usmani.","Istanbul adalah kota tempat berdirinya Taj Mahal.","Taj Mahal berada di Agra, bukan Istanbul."],
    ["Daulah Syafawi","Dinasti yang berkembang di Persia dengan Isfahan sebagai salah satu pusatnya","Kelompok menelaah karya bangunan dan seni dari Isfahan pada masa Syah Abbas I.","Isfahan memberi contoh perkembangan seni era Syafawi.","Semua karya di Isfahan otomatis merupakan peninggalan India Mughal.","Tempat, periode, dan penguasa perlu dicocokkan."],
    ["Daulah Mughal","Dinasti yang berkembang di anak benua India","Kelas meneliti Taj Mahal di Agra yang dibangun atas perintah Shah Jahan.","Bangunan tersebut menjadi contoh peninggalan Mughal.","Bangunan itu didirikan di Baghdad oleh Abbasiyah.","Agra dan Shah Jahan menunjukkan konteks India Mughal."],
  ]);
  addTopic(7, 1, 3, "Matematika", 116, "Pecahan, desimal, dan belanja", [
    ["Diskon","Pengurangan harga berdasarkan besar potongan","Tas Rp80.000 mendapat potongan 25 persen.","Harga setelah diskon Rp60.000.","Harga akhir Rp20.000.","Potongannya Rp20.000, yang dibayar ialah sisanya."],
    ["Pecahan ekuivalen","Dua penulisan pecahan yang bernilai sama","Kue dibagi menjadi 12 bagian sama. Tiga bagian disisihkan.","Bagian yang disisihkan sama dengan 1/4 kue.","Bagian itu sama dengan 1/3 kue.","3/12 disederhanakan dengan membagi pembilang dan penyebut dengan 3."],
    ["Estimasi","Perkiraan berbasis pembulatan atau pembanding","Tiga barang berharga Rp9.900, Rp19.800, dan Rp10.200. Pembeli memperkirakan total ke ribuan terdekat.","Perkiraan total sekitar Rp40.000.","Perkiraan total sekitar Rp30.000.","Bulatkan menjadi 10.000, 20.000, dan 10.000."],
  ]);
  addTopic(7, 2, 4, "Matematika", 116, "Pola, tabel, dan bahasa aljabar", [
    ["Pola aritmetika","Barisan dengan selisih tetap antarsuku","Barisan 4, 7, 10, 13 berlanjut dengan selisih yang sama.","Suku keenam 19.","Suku keenam 16.","Suku kelima 16, kemudian tambahkan 3 lagi."],
    ["Sifat distributif","Perkalian pada jumlah dikenakan pada tiap suku","Satu paket berisi x kelereng merah dan 2 biru. Ada 4 paket identik.","Jumlah kelereng 4x + 8.","Jumlah kelereng 4x + 2.","Baik x maupun 2 dikalikan empat."],
    ["Pertidaksamaan","Hubungan yang memakai batas lebih besar atau lebih kecil","Kursi pentas tersedia paling banyak 30. Sudah ada 22 pendaftar.","Tambahan peserta paling banyak 8.","Tambahan peserta harus tepat 8.","Batasnya x + 22 ≤ 30."],
  ]);
  addTopic(8, 1, 3, "Matematika", 116, "Relasi, fungsi, dan pasangan nilai", [
    ["Domain","Himpunan masukan suatu fungsi","Mesin hanya menerima bilangan 1, 2, dan 3 sebagai masukan, dengan aturan dikali dua.","Domain adalah {1, 2, 3}.","Domain adalah {2, 4, 6} karena itu hasilnya.","Domain merujuk pada masukan."],
    ["Range","Himpunan keluaran yang benar-benar dihasilkan","Masukan 1, 2, 3 dipetakan oleh aturan tambah empat. Fokus pada hasil yang muncul.","Range ialah {5, 6, 7}.","Range pasti semua bilangan asli.","Hanya hasil dari masukan yang tersedia yang dihitung."],
    ["Laju perubahan","Perubahan keluaran per satu unit perubahan masukan","Pada grafik lurus, y naik dari 5 ke 11 saat x naik dari 1 ke 3.","Laju per satu x adalah 3.","Laju per satu x adalah 6.","Perubahan 6 dibagi perubahan 2."],
  ]);
  addTopic(8, 2, 4, "Matematika", 116, "Lingkaran dan ukuran bangun ruang", [
    ["Panjang busur","Panjang bagian keliling di antara dua titik lingkaran","Seperempat putaran sebuah roda berkeliling 88 cm ditandai pita.","Panjang pita 22 cm.","Panjang pita 44 cm.","Seperempat dari 88 adalah 22."],
    ["Luas juring","Luas bagian lingkaran yang dibatasi dua jari-jari dan satu busur","Lingkaran seluas 120 cm² dibagi juring dengan sudut pusat 90°.","Luas juring 30 cm².","Luas juring 90 cm².","90/360 sama dengan seperempat."],
    ["Volume prisma","Luas alas dikalikan tinggi tegak prisma","Prisma memiliki luas alas 12 cm² dan tinggi 7 cm.","Volumenya 84 cm³.","Volumenya 19 cm³.","Satuan luas dikali panjang menjadi satuan volume."],
  ]);
  addTopic(9, 1, 3, "Matematika", 116, "Skala ruang, akar, dan pangkat", [
    ["Akar kuadrat","Bilangan tak negatif yang jika dikuadratkan menghasilkan bilangan semula","Luas persegi 144 cm². Siswa mencari panjang satu sisi.","Sisinya 12 cm.","Sisinya 72 cm.","12 × 12 = 144."],
    ["Notasi ilmiah","Penulisan a × 10 pangkat n dengan 1 ≤ a < 10","Panjang 0,00042 m akan dicatat dalam bentuk baku.","Panjangnya 4,2 × 10⁻⁴ m.","Panjangnya 4,2 × 10⁴ m.","Bilangan kecil membutuhkan pangkat negatif."],
    ["Perubahan volume sebangun","Hubungan volume bangun sebangun dengan pangkat tiga faktor panjang","Model kubus diperbesar sehingga semua rusuk menjadi tiga kali panjang semula.","Volumenya menjadi 27 kali semula.","Volumenya menjadi tiga kali semula.","Faktor panjang bekerja dalam tiga dimensi."],
  ]);
  addTopic(9, 2, 4, "Matematika", 116, "Dua persamaan dan data sampel", [
    ["SPLDV","Dua persamaan linear yang harus dipenuhi pasangan nilai yang sama","Dua pensil dan satu penghapus Rp7.000. Satu pensil dan satu penghapus Rp4.000.","Harga satu pensil Rp3.000 dan penghapus Rp1.000.","Harga keduanya pasti Rp3.500.","Selisih kedua persamaan memberi harga satu pensil."],
    ["Sampel representatif","Bagian populasi yang cukup mewakili keragamannya","Sekolah menilai menu kantin dengan pemilihan acak siswa dari setiap tingkat.","Beberapa tingkat terwakili, tetapi hasil tetap merupakan taksiran.","Satu kelompok penyuka menu saja pasti mewakili semua siswa.","Pemilihan sampel memengaruhi kesimpulan."],
    ["Frekuensi harapan","Peluang kejadian dikalikan jumlah percobaan","Dadu adil dilempar 120 kali. Kejadian yang dicatat adalah munculnya enam.","Frekuensi harapan 20 kali, bukan jaminan hasil aktual.","Angka enam wajib muncul tepat 20 kali.","120 × 1/6 = 20, tetapi hasil acak dapat bervariasi."],
  ]);
  addTopic(7, 1, 3, "Ilmu Pengetahuan Alam", 157, "Materi dan perubahannya", [
    ["Campuran","Gabungan zat yang komponennya tidak terikat menjadi zat tunggal baru","Air bercampur pasir lalu dipisahkan memakai penyaring.","Pasir dapat tertahan sementara air melewati saring.","Semua campuran pasti hanya terdiri dari unsur logam.","Perbedaan ukuran partikel membantu pemisahan."],
    ["Perubahan fisika","Perubahan wujud atau bentuk yang tidak menghasilkan zat baru","Es mencair menjadi air di dalam gelas.","Zat penyusunnya tetap air.","Es berubah menjadi unsur lain.","Wujud berubah tetapi identitas zat tidak."],
    ["Perubahan kimia","Perubahan yang menghasilkan zat dengan susunan kimia berbeda","Permukaan besi lembap membentuk karat.","Karatan menunjukkan pembentukan zat baru.","Karat hanyalah besi yang lebih halus secara fisik.","Karat terbentuk melalui reaksi kimia."],
  ]);
  addTopic(7, 2, 4, "Ilmu Pengetahuan Alam", 157, "Klasifikasi dan organisasi kehidupan", [
    ["Sel","Unit struktural dan fungsional terkecil makhluk hidup","Preparat bawang menunjukkan unit-unit kecil yang berbatas jelas.","Tiap unit merupakan bagian penyusun jaringan.","Tiap unit yang tampak pasti sebuah organ lengkap.","Tingkat sel lebih sederhana daripada organ."],
    ["Jaringan","Kumpulan sel yang bekerja bersama menjalankan fungsi tertentu","Berkas pembuluh pada daun memiliki kelompok sel pengangkut air.","Kelompok tersebut menjalankan fungsi angkut.","Setiap kelompok sel pasti merupakan satu organisme utuh.","Sel-sel dapat terspesialisasi dan bekerja sama."],
    ["Organ","Bagian tubuh yang terdiri dari beberapa jaringan dengan fungsi tertentu","Daun terdiri dari jaringan pelindung, jaringan fotosintetik, dan jaringan pengangkut.","Daun dapat dipelajari sebagai satu organ.","Daun hanya berisi satu jenis sel.","Beberapa jaringan mendukung kerja daun."],
  ]);
  addTopic(8, 1, 3, "Ilmu Pengetahuan Alam", 157, "Kalor dan perpindahannya", [
    ["Konduksi","Perpindahan energi panas melalui zat tanpa perpindahan massal zat tersebut","Ujung gagang logam panci terasa hangat meski tidak menyentuh sumber panas.","Panas merambat melalui logam.","Logam harus mengalir seperti air untuk membawa panas.","Energi dapat berpindah melalui bahan padat."],
    ["Konveksi","Perpindahan panas yang melibatkan gerak massa fluida","Dalam model, air hangat naik dan air lebih sejuk turun.","Gerak air membawa energi melalui cairan.","Cairan harus diam sepenuhnya agar konveksi terjadi.","Konveksi melibatkan aliran fluida."],
    ["Radiasi","Perpindahan energi melalui gelombang elektromagnetik","Permukaan Bumi menerima energi Matahari melewati ruang angkasa.","Energi dapat merambat tanpa zat perantara.","Udara harus mengisi seluruh ruang antara Matahari dan Bumi.","Radiasi dapat melintasi ruang hampa."],
  ]);
  addTopic(8, 2, 4, "Ilmu Pengetahuan Alam", 157, "Getaran, bunyi, dan cahaya", [
    ["Frekuensi","Banyak getaran per satuan waktu","Benda melakukan 120 getaran dalam 2 detik.","Frekuensinya 60 Hz.","Frekuensinya 240 Hz.","120 dibagi 2 menghasilkan 60 getaran per detik."],
    ["Pemantulan bunyi","Kembalinya gelombang bunyi setelah mengenai permukaan","Tepukan di ruang luas terdengar kembali setelah mengenai dinding jauh.","Waktu tunda mencakup perjalanan pergi dan kembali.","Waktu tunda hanya untuk perjalanan satu arah.","Bunyi kembali ke pendengar melalui pantulan."],
    ["Pembiasan cahaya","Perubahan arah cahaya akibat perubahan laju pada batas medium saat datang miring","Sedotan di air terlihat membelok di permukaan meski tetap lurus.","Perbedaan arah sinar menimbulkan kesan bengkok.","Sedotan pasti patah tepat di permukaan air.","Lintasan cahaya berubah saat melewati batas medium."],
  ]);
  addTopic(9, 1, 3, "Ilmu Pengetahuan Alam", 157, "Pewarisan sifat dan pangan fermentasi", [
    ["Genotipe","Susunan alel yang dimiliki individu pada sifat yang sedang ditinjau","Dalam model satu gen, tanaman memiliki pasangan alel Aa.","Tanaman tersebut heterozigot pada lokus itu.","Aa dan AA adalah susunan alel yang sama.","Kedua huruf mewakili alel."],
    ["Fenotipe","Ciri teramati yang merupakan hasil interaksi sifat genetik dan lingkungan","Dua tanaman dicatat berbeda tinggi setelah tumbuh pada kondisi cahaya berbeda.","Tinggi merupakan ciri yang diamati; penyebabnya perlu dikaji.","Perbedaan tinggi saja membuktikan seluruh gennya berbeda.","Kondisi tumbuh juga memengaruhi fenotipe."],
    ["Fermentasi pangan","Pemanfaatan aktivitas mikroorganisme dalam pengolahan pangan","Dalam pembahasan tempe, kapang berperan mengubah bahan pangan kedelai.","Contoh tersebut merupakan bioteknologi konvensional.","Tempe hanya berubah karena bentuk kedelai dipotong.","Proses biologis berperan dalam perubahan bahan."],
  ]);
  addTopic(9, 2, 4, "Ilmu Pengetahuan Alam", 157, "Energi dan teknologi di sekitar kita", [
    ["Usaha mekanik","Hasil gaya searah perpindahan dikali panjang perpindahan","Gaya mendatar 8 N mendorong benda sejauh 3 m searah gaya.","Usaha oleh gaya itu 24 J.","Usahanya 11 J.","Kalikan 8 N dengan 3 m."],
    ["Energi potensial gravitasi","Energi karena posisi pada ketinggian terhadap acuan","Dua buku bermassa sama diletakkan pada rak 1 m dan 2 m dari lantai.","Buku di rak 2 m memiliki energi potensial lebih besar terhadap lantai.","Energi potensial kedua buku sama hanya karena massanya sama.","Dengan acuan dan massa sama, ketinggian memengaruhi energi."],
    ["Energi surya","Energi yang bersumber dari radiasi Matahari","Panel fotovoltaik mendapat lebih sedikit cahaya ketika tertutup bayangan.","Daya keluaran dapat menurun jika kondisi lain tetap.","Panel selalu menghasilkan daya sama saat malam dan siang.","Sel fotovoltaik memanfaatkan cahaya yang jatuh padanya."],
  ]);
  addTopic(7, 1, 3, "Informatika", 182, "Sistem komputer", [
    ["Masukan","Data yang diberikan kepada komputer lewat perangkat atau proses","Mikrofon menangkap suara untuk direkam.","Sinyal suara menjadi masukan bagi sistem.","Mikrofon berfungsi menampilkan hasil rekaman lewat pengeras suara.","Perekaman menerima sinyal dari lingkungan."],
    ["Pemrosesan","Pengolahan data berdasarkan instruksi","Program menghitung jumlah hadir dari daftar siswa.","Komputer mengubah data daftar menjadi hasil hitung.","Menyimpan daftar tanpa menjalankan rumus sudah menghasilkan total.","Pemrosesan memerlukan operasi pada data."],
    ["Penyimpanan","Pemeliharaan data agar dapat dipakai kembali","Murid menyimpan dokumen pada media penyimpanan sebelum menutup aplikasi.","Dokumen dapat dibuka kembali jika penyimpanan berhasil.","Menampilkan dokumen di layar selalu menyimpannya secara permanen.","Tampilan dan berkas simpan berbeda."],
  ]);
  addTopic(7, 2, 4, "Informatika", 182, "Mencari dan menyajikan informasi", [
    ["Kata kunci","Istilah terpilih untuk menemukan informasi relevan","Murid mencari catatan curah hujan kotanya untuk 2025.","Nama kota, curah hujan, dan tahun mempersempit pencarian.","Menambah kata umum yang tak terkait selalu memperbaiki hasil.","Istilah harus sesuai kebutuhan informasi."],
    ["Atribusi sumber","Penyebutan asal konten yang digunakan","Grafik presentasi memakai data dari laporan cuaca setempat.","Cantumkan penerbit, periode, dan rujukan data.","Mencantumkan nama sendiri cukup untuk semua data pihak lain.","Pembaca perlu dapat menelusuri asal angka."],
    ["Struktur presentasi","Penataan bagian agar pesan mudah diikuti","Slide awal menunjukkan pertanyaan, tengah menyajikan data, akhir menyimpulkan.","Susunan menuntun audiens memahami alasan kesimpulan.","Kesimpulan tidak perlu berkaitan dengan data pada slide.","Hubungan pertanyaan, bukti, dan simpulan penting."],
  ]);
  addTopic(8, 1, 3, "Informatika", 182, "Jaringan dan akses", [
    ["Jaringan lokal","Koneksi perangkat dalam lingkup terbatas","Komputer di satu lab berbagi pencetak melalui jaringan sekolah meski internet putus.","Layanan lokal dapat tersedia tanpa koneksi internet.","Jaringan lokal dan internet adalah hal yang selalu identik.","Perangkat setempat dapat saling terhubung."],
    ["Akses nirkabel","Koneksi data tanpa kabel antara perangkat dan titik akses","Tablet tersambung ke titik akses kelas melalui Wi-Fi.","Sambungan Wi-Fi menunjukkan koneksi ke jaringan setempat.","Ikon Wi-Fi selalu membuktikan situs luar dapat dibuka.","Sambungan lokal belum menjamin jalur ke internet."],
    ["Internet","Jaringan antarjaringan yang menghubungkan banyak wilayah","Sekolah mengakses katalog perpustakaan di kota lain melalui jaringan global.","Akses memerlukan jalur antarjaringan yang berfungsi.","Kabel antara komputer dan pencetak saja cukup menjangkau semua kota.","Jangkauan internet melampaui satu jaringan lokal."],
  ]);
  addTopic(8, 2, 4, "Informatika", 182, "Dokumen kolaboratif dan hak akses", [
    ["Hak baca","Izin melihat isi tanpa hak mengubahnya","Panitia membagikan jadwal final agar peserta dapat melihat tetapi tidak mengedit.","Peran pemirsa cukup untuk tujuan itu.","Semua peserta perlu hak pemilik agar dapat mengetahui jadwal.","Izin sesuai kebutuhan membatasi perubahan tak sengaja."],
    ["Hak komentar","Izin memberi masukan tanpa mengganti teks utama langsung","Guru meminta teman menandai bagian laporan yang membingungkan.","Izin komentar mendukung umpan balik.","Setiap komentar otomatis mengganti naskah final.","Masukan dapat diputuskan oleh penulis."],
    ["Riwayat versi","Catatan perubahan yang memungkinkan penelusuran keadaan sebelumnya","Sebuah paragraf hilang setelah beberapa penyuntingan.","Periksa versi sebelum paragraf hilang.","Semua anggota harus menulis ulang dari ingatan sebelum mengecek riwayat.","Rekaman versi dapat menunjukkan kapan perubahan terjadi."],
  ]);
  addTopic(9, 1, 3, "Informatika", 182, "Berpikir dengan pseudokode", [
    ["Inisialisasi","Memberi nilai awal sebelum pengolahan","Sebelum menghitung banyak buku, algoritma menetapkan hitung ← 0.","Nilai awal mencegah sisa hitung sebelumnya terbawa.","Nilai awal seharusnya selalu 100 untuk semua masalah.","Nilai awal dipilih menurut operasi."],
    ["Penelusuran","Mengikuti langkah program sambil mencatat perubahan nilai","Dari x = 2, lakukan x ← x + 3 lalu x ← 2 × x.","Nilai akhirnya 10.","Nilai akhirnya 7 karena tiap baris mulai dari 2.","Instruksi berikut memakai nilai terbaru."],
    ["Kondisi berhenti","Syarat yang mengakhiri perulangan","Pembaca daftar berhenti ketika mencapai tanda AKHIR.","Tanda akhir mencegah pembacaan melewati daftar.","Tanda akhir harus dihitung sebagai satu nama siswa.","Penanda kontrol bukan data peserta."],
  ]);
  addTopic(9, 2, 4, "Informatika", 182, "Jejak digital dan komunikasi berempati", [
    ["Jejak digital","Catatan aktivitas yang dapat tersimpan atau tersebar secara digital","Foto kelas diunggah lalu disalin orang lain.","Menghapus unggahan awal belum tentu menghapus salinan.","Menghapus satu unggahan menjamin semua salinan lenyap.","Pihak lain dapat menyimpan ulang."],
    ["Persetujuan","Kesediaan seseorang setelah memahami pemakaian kontennya","Editor ingin memasukkan suara temannya ke video publik.","Tanyakan izin dan jelaskan tujuan publikasi.","Teman yang pernah berbicara di kelas otomatis setuju suaranya disebarkan.","Percakapan kelas dan tayangan publik berbeda konteks."],
    ["Pelaporan","Penyampaian kejadian kepada pihak yang dapat membantu menanganinya","Siswa menerima ejekan berulang di ruang kelas daring.","Simpan bukti seperlunya dan minta bantuan guru atau pengelola.","Mengirim ulang ejekan ke semua grup pasti menyelesaikan masalah.","Pelaporan terarah membantu penanganan tanpa memperluas paparan."],
  ]);
  // Nomori unit sesuai urutan belajar di masing-masing kelas dan mata pelajaran.
  const chapterCounts = new Map();
  topics.sort((a, b) => a.grade - b.grade || a.semester - b.semester || a.chapter - b.chapter);
  for (const topic of topics) {
    const key = topic.grade + ":" + topic.subject;
    topic.chapter = (chapterCounts.get(key) || 0) + 1;
    chapterCounts.set(key, topic.chapter);
  }
  globalThis.kurikulumSMP = topics;
})();
