// Sumber per unit mengikuti identitas dan kelas buku pada katalog SIBI.
(() => {
  const topics = [];
  function build(grade, semester, subject, title, book, slug, cards, challenge) {
    const terms = cards.map(c => c[0]);
    const questions = [];
    function ask(level, skill, prompt, choices, key, why) {
      const offset = (questions.length + semester + grade) % choices.length;
      const options = choices.slice(offset).concat(choices.slice(0, offset));
      questions.push({level, type:"single", skill, prompt, options, answer:[options.indexOf(key)], why});
    }
    cards.forEach(([term, meaning, example]) => {
      ask(1, term, meaning + ". Istilah mana yang tepat?", terms, term, term + " — " + meaning + ".");
      ask(2, term, example + " Konsep apa yang ditunjukkan?", terms, term, term + " — " + meaning + ".");
    });
    const [prompt, right, wrong1, wrong2, why] = challenge;
    ask(3, title, prompt, [right,wrong1,wrong2], right, why);
    // Dua catatan kasus dinilai bersama. Identitas A dan B juga muncul di pilihan.
    for (let i = 0; i < 2; i++) {
      const left = cards[i], rightCard = cards[i + 1], other = cards[(i + 2) % cards.length];
      const entries = [
        ["A — " + left[0] + ". " + left[1] + ".", true],
        ["A — " + other[0] + ". " + other[1] + ".", false],
        ["B — " + left[0] + ". " + left[1] + ".", false],
        ["B — " + rightCard[0] + ". " + rightCard[1] + ".", true],
      ];
      const shift = (i + grade + semester) % entries.length;
      const choices = entries.slice(shift).concat(entries.slice(0, shift));
      questions.push({level:3, type:"multi", skill:title,
        prompt:"Catatan A. " + left[2] + " Catatan B. " + rightCard[2] + " Pilih dua penilaian yang cocok, satu untuk setiap catatan.",
        options:choices.map(entry => entry[0]), answer:choices.flatMap((entry, index) => entry[1] ? [index] : []),
        why:"A menunjukkan " + left[0].toLowerCase() + ". B menunjukkan " + rightCard[0].toLowerCase() + "."});
    }
    const definitions = cards.map(([t,m]) => t + " — " + m.charAt(0).toLowerCase() + m.slice(1) + ".");
    topics.push({grade, semester, subject:"SMK · " + subject, optional:true, chapter:semester, title,
      summary:definitions.join(" ") + "\n\n" + cards[0][2],
      sourceTitle:book, sourceUrl:"https://buku.kemendikdasmen.go.id/katalog/" + slug,
      skills:[...terms, title], questions});
  }
  build(12, 1, "Layanan Penunjang Keperawatan dan Caregiving", "Mengamati kebutuhan dan perubahan perilaku", "Layanan Penunjang Keperawatan dan Caregiving untuk SMK/MAK Kelas XII", "layanan-penunjang-keperawatan-dan-caregiving-untuk-smkmak-kelas-xii", [
    ["Observasi","Pencatatan hal yang terlihat atau terdengar","Pendamping mencatat bahwa ibu berjalan lebih pelan daripada kemarin."],
    ["Laporan subjektif","Keterangan pengalaman yang disampaikan orang itu sendiri","Pengguna layanan berkata bahwa ia merasa khawatir."],
    ["Serah terima","Penyampaian informasi relevan kepada petugas berikutnya","Petugas sore menerima catatan perubahan aktivitas pagi."],
  ], ["Dalam catatan tertulis “Pak R pasti depresi” hanya karena ia diam saat sarapan. Perbaikan mana paling tepat?","Catat perilaku nyata, dengarkan keterangannya, dan laporkan perubahan kepada petugas berwenang.","Pertahankan diagnosis karena berasal dari kesan pertama.","Hapus semua catatan karena pendamping bukan dokter.","Pengamatan membantu tindak lanjut tanpa menetapkan diagnosis."]);
  build(12, 2, "Layanan Penunjang Keperawatan dan Caregiving", "Otonomi dan mutu pendampingan", "Layanan Penunjang Keperawatan dan Caregiving untuk SMK/MAK Kelas XII", "layanan-penunjang-keperawatan-dan-caregiving-untuk-smkmak-kelas-xii", [
    ["Persetujuan","Kesediaan setelah memperoleh penjelasan","Pendamping menjelaskan bantuan yang ditawarkan sebelum menyentuh barang pribadi."],
    ["Kemandirian","Kemampuan melakukan kegiatan sendiri sesuai kapasitas","Pengguna layanan diberi kesempatan memilih dan memakai baju sendiri."],
    ["Kerahasiaan","Pembatasan akses terhadap informasi pribadi","Catatan kebutuhan dibahas hanya bersama tim yang berkepentingan."],
  ], ["Keluarga ingin seluruh rutinitas diambil alih padahal pengguna masih ingin melakukan bagian yang mampu ia kerjakan. Apa keputusan terbaik?","Sepakati bentuk bantuan bersama pengguna dan tim sesuai kemampuan serta kebutuhan.","Utamakan kecepatan dengan mengambil alih setiap kegiatan.","Abaikan semua bantuan supaya pengguna selalu mandiri.","Pendampingan menghormati pilihan sambil tetap memberi dukungan yang dibutuhkan."]);
  build(12, 1, "Konstruksi Jalan, Irigasi, dan Jembatan", "Bukti dalam laporan kondisi konstruksi", "Konstruksi Jalan, Irigasi, dan Jembatan untuk SMK/MAK Kelas XII", "konstruksi-jalan-irigasi-dan-jembatan-untuk-smkmak-kelas-xii", [
    ["Lokasi temuan","Posisi yang dapat ditemukan kembali","Petugas mencantumkan ruas, patok, dan sisi jalan pada gambar kerusakan."],
    ["Dimensi temuan","Ukuran geometri yang tercatat","Laporan mencantumkan panjang dan lebar area retak."],
    ["Riwayat kondisi","Rangkaian catatan lintas waktu","Foto pada patok sama dibandingkan dengan hasil bulan lalu."],
  ], ["Foto retak bertambah banyak, tetapi survei kedua meliputi dua kali panjang ruas awal. Apa yang harus dilakukan?","Bandingkan segmen dan ukuran yang setara sebelum menyatakan kerusakan memburuk.","Anggap semua penambahan foto bukti retak bertambah besar.","Bandingkan warna sampul kedua laporan.","Cakupan survei memengaruhi banyaknya temuan."]);
  build(12, 2, "Konstruksi Jalan, Irigasi, dan Jembatan", "Prioritas pemeliharaan dan anggaran", "Konstruksi Jalan, Irigasi, dan Jembatan untuk SMK/MAK Kelas XII", "konstruksi-jalan-irigasi-dan-jembatan-untuk-smkmak-kelas-xii", [
    ["Volume pekerjaan","Banyak pekerjaan menurut satuan kontraknya","Saluran sepanjang 35 meter perlu dibersihkan pada ruas pertama."],
    ["Harga satuan","Biaya untuk satu unit pekerjaan tertentu","Rencana menyebut Rp20.000 per meter pembersihan."],
    ["Subtotal","Volume dikalikan harga satuan untuk satu jenis pekerjaan","Petugas merangkum biaya satu ruas sebelum menambahkan ruas lain."],
  ], ["Panjang pekerjaan berubah dari 35 menjadi 42 meter, harga Rp20.000 per meter tetap. Berapa tambahan biaya pada pos ini?","Rp140.000","Rp840.000","Rp700.000","Selisih 7 meter dikalikan Rp20.000. Total baru dan tambahan biaya berbeda."]);
  build(12, 1, "Manajemen Logistik", "Mutu layanan pengiriman", "Manajemen Logistik untuk SMK/MAK Kelas XII", "manajemen-logistik-untuk-smkmak-kelas-xii", [
    ["Ketepatan waktu","Kesesuaian waktu tiba dengan janji layanan","Sembilan puluh dari seratus paket tiba sebelum tenggat."],
    ["Keutuhan barang","Kondisi fisik kiriman ketika diterima","Pembeli mendapati segel utuh tetapi gelas di dalam pecah."],
    ["Penelusuran kiriman","Kemampuan mengikuti pergerakan barang melalui catatan","Nomor paket membuka catatan dari gudang asal hingga tujuan."],
  ], ["Cabang melaporkan 98% kiriman tepat waktu, tetapi keluhan barang pecah meningkat. Apa penilaian yang tepat?","Kecepatan baik belum membuktikan keutuhan barang; telaah keduanya.","Tutup semua keluhan bila paket tepat waktu.","Kurangi jumlah catatan kerusakan agar mutu tampak sama.","Ketepatan waktu dan kondisi barang mengukur aspek layanan berbeda."]);
  build(12, 2, "Manajemen Logistik", "Informasi dan dokumen perdagangan", "Manajemen Logistik untuk SMK/MAK Kelas XII", "manajemen-logistik-untuk-smkmak-kelas-xii", [
    ["Faktur komersial","Rincian transaksi antara penjual dan pembeli","Petugas memeriksa jumlah tagihan dan nilai barang yang dijual."],
    ["Daftar kemasan","Rincian isi dan susunan kemasan kiriman","Gudang mencari nomor peti yang memuat produk tertentu."],
    ["Status transit","Keadaan kiriman ketika masih melalui perjalanan","Sistem mencatat paket berpindah ke pusat sortir berikutnya."],
  ], ["Data menyebut enam peti, tetapi daftar kemasan merinci lima. Sebelum laporan final, tindakan mana tepat?","Cocokkan identitas peti dan dokumen asal untuk menemukan selisih.","Ubah angka terkecil menjadi angka terbesar tanpa bukti.","Anggap status transit sudah membuktikan jumlah peti.","Pelacakan lokasi tidak menggantikan pemeriksaan jumlah dan identitas."]);
  build(12, 1, "Teknik Alat Berat", "Membaca riwayat kinerja unit", "Teknik Alat Berat untuk SMK/MAK Kelas XII", "teknik-alat-berat-untuk-smkmak-kelas-xii", [
    ["Jam kerja","Lama penggunaan alat menurut pencatat waktu","Dua unit seumur memiliki 800 dan 1.300 jam operasi."],
    ["Waktu henti","Waktu ketika unit tidak tersedia untuk pekerjaan","Satu alat menunggu pemeriksaan selama empat jam kerja terjadwal."],
    ["Produktivitas","Keluaran per satuan waktu atau sumber daya","Laporan membandingkan volume material per jam efektif."],
  ], ["Dua alat sama-sama memindahkan 100 unit material; waktu efektifnya lima dan delapan jam. Simpulan mana didukung?","Pada pengamatan ini alat pertama menghasilkan lebih banyak per jam.","Kedua alat pasti sama produktif karena totalnya sama.","Alat kedua selalu lebih baik untuk semua lokasi.","100/5 lebih besar daripada 100/8; kondisi lain tetap perlu diperiksa."]);
  build(12, 2, "Teknik Alat Berat", "Menilai catatan pemeliharaan", "Teknik Alat Berat untuk SMK/MAK Kelas XII", "teknik-alat-berat-untuk-smkmak-kelas-xii", [
    ["Inspeksi berkala","Pemeriksaan terjadwal mengikuti pedoman unit","Tim menelaah daftar periksa pada interval yang ditentukan pabrikan."],
    ["Temuan kondisi","Penyimpangan yang diamati dan dicatat","Operator mencatat indikator tak biasa tanpa menebak penyebab."],
    ["Tindak lanjut","Langkah lanjutan petugas berwenang setelah temuan","Supervisor menjadwalkan evaluasi dan menutup temuan setelah diverifikasi."],
  ], ["Formulir ditandai selesai sebelum pemeriksaan dilakukan. Apa dampak terpenting?","Catatan tidak dapat menjadi bukti kondisi unit dan perlu diperbaiki dengan pemeriksaan nyata.","Unit pasti rusak walau belum ada data kondisi.","Tanggal pada formulir dapat menggantikan pemeriksaan.","Keandalan keputusan bergantung pada bukti pekerjaan sebenarnya."]);
  build(12, 1, "Teknik Energi Surya, Hidro, dan Angin", "Menilai potensi sumber energi", "Teknik Energi Surya, Hidro, dan Angin untuk SMK/MAK Kelas XII", "teknik-energi-surya-hidro-dan-angin-untuk-smkmak-kelas-xii", [
    ["Iradiasi surya","Energi cahaya Matahari yang diterima per luas selama periode tertentu","Tim membandingkan catatan kWh per meter persegi per hari."],
    ["Debit","Volume air yang mengalir per satuan waktu","Catatan sungai menunjukkan liter per detik berubah menurut musim."],
    ["Kecepatan angin","Laju gerak udara pada titik pengukuran","Anemometer merekam variasi meter per detik sepanjang hari."],
  ], ["Satu pengukuran angin sangat tinggi dipakai untuk meramal produksi setahun. Mengapa rancangan kajian lemah?","Sampel sesaat tidak mewakili sebaran angin sepanjang waktu.","Angka tertinggi selalu sama dengan rata-rata tahunan.","Semua lokasi mempunyai angin yang tetap.","Perkiraan produksi membutuhkan data yang mewakili variasi keadaan."]);
  build(12, 2, "Teknik Energi Surya, Hidro, dan Angin", "Sistem energi hibrida", "Teknik Energi Surya, Hidro, dan Angin untuk SMK/MAK Kelas XII", "teknik-energi-surya-hidro-dan-angin-untuk-smkmak-kelas-xii", [
    ["Variasi pasokan","Perubahan energi tersedia dari waktu ke waktu","Produksi panel turun ketika matahari tertutup awan."],
    ["Profil beban","Pola kebutuhan energi pengguna menurut waktu","Sekolah mencatat puncak pemakaian saat bengkel siang beroperasi."],
    ["Komplementaritas","Sifat sumber yang dapat saling melengkapi","Angin di lokasi sering tersedia ketika produksi surya rendah."],
  ], ["Dua sumber punya jumlah energi tahunan besar, tetapi keduanya lemah pada malam yang sama. Apa yang masih harus dikaji?","Kesesuaian pasokan dengan beban per periode dan opsi penyeimbang.","Jumlah tahunan saja menjamin tidak pernah kekurangan.","Salah satu sumber harus selalu bekerja pada daya maksimum.","Kecukupan tahunan tidak menjamin pasokan tersedia saat dibutuhkan."]);
  build(11, 1, "Agribisnis Perbenihan Tanaman", "Asal dan cara perbanyakan benih", "Agribisnis Perbenihan Tanaman untuk SMK/MAK Kelas XI-XII", "agribisnis-perbenihan-tanaman-untuk-smkmak-kelas-xi-xii", [
    ["Generatif","Perbanyakan tumbuhan melalui biji hasil reproduksi seksual","Produsen memanen biji dari tanaman yang berbunga dan berbuah."],
    ["Vegetatif","Perbanyakan dengan bagian tubuh tanaman","Bibit baru berasal dari potongan batang tanaman induk."],
    ["Identitas varietas","Keterangan pembeda yang menghubungkan bahan dengan varietasnya","Label lot mencatat nama varietas dan sumber induknya."],
  ], ["Dua kantong varietas berbeda bercampur, meskipun seluruh bijinya terlihat sehat. Mengapa lot perlu ditelusuri?","Kesehatan visual tidak memastikan identitas varietas dan kemurnian lot.","Biji sehat pasti berasal dari varietas sama.","Cukup ubah semua label menjadi varietas terlaris.","Identitas varietas dan penampilan fisik adalah aspek mutu berbeda."]);
  build(11, 2, "Agribisnis Perbenihan Tanaman", "Pengujian mutu dan distribusi benih", "Agribisnis Perbenihan Tanaman untuk SMK/MAK Kelas XI-XII", "agribisnis-perbenihan-tanaman-untuk-smkmak-kelas-xi-xii", [
    ["Daya berkecambah","Persentase benih yang menghasilkan kecambah normal pada pengujian sesuai ketentuan","Dari 100 benih contoh, 88 menghasilkan kecambah normal."],
    ["Kemurnian fisik","Proporsi benih murni dibanding bahan lain dalam contoh","Petugas memisahkan bahan tanaman lain dan kerikil dari contoh."],
    ["Ketertelusuran lot","Kemampuan mengaitkan kemasan dengan kelompok produksi asal","Nomor pada kemasan menghubungkan penjualan dengan catatan pengujian."],
  ], ["Dua lot sama berat, tetapi contoh A menghasilkan 90 kecambah normal dari 100 dan B 72 dari 80. Bagaimana membandingkannya?","Persentase contoh sama, yaitu 90%, walau jumlah kecambah berbeda.","Lot A memiliki persentase lebih tinggi karena 90 lebih besar dari 72.","Lot B memiliki persentase hanya 72%.","Perbandingan harus memperhitungkan jumlah benih yang diuji."]);
  build(12, 1, "Kuliner", "Konsistensi hidangan untuk banyak porsi", "Kuliner untuk SMK/MAK Kelas XII", "kuliner-untuk-smkmak-kelas-xii", [
    ["Resep baku","Formula dan petunjuk untuk hasil yang konsisten","Dapur memakai takaran sama setiap kali membuat sepuluh porsi."],
    ["Hasil jadi","Jumlah produk yang diperoleh sesudah pengolahan","Dari satu adonan diperoleh 24 potong sesuai ukuran penjualan."],
    ["Ukuran porsi","Banyaknya produk untuk satu sajian","Satu pesanan menerima dua potong yang berbobot sebanding."],
  ], ["Resep menghasilkan 24 potong. Ada pesanan 18 porsi isi dua. Berapa faktor pengali resep?","1,5 kali","0,75 kali","2 kali","Kebutuhannya 36 potong; 36 dibagi 24 sama dengan 1,5."]);
  build(12, 2, "Kuliner", "Pelayanan makanan dan minuman", "Kuliner untuk SMK/MAK Kelas XII", "kuliner-untuk-smkmak-kelas-xii", [
    ["Pesanan khusus","Permintaan pelanggan yang perlu dicatat dan diteruskan dengan tepat","Tamu menyebut satu bahan yang harus dihindari."],
    ["Koordinasi dapur","Pertukaran informasi antara layanan dan bagian produksi","Pelayan mengonfirmasi komposisi sajian dengan penanggung jawab dapur."],
    ["Konfirmasi sajian","Pemeriksaan kecocokan pesanan sebelum menyerahkan makanan","Identitas hidangan dicocokkan dengan catatan meja."],
  ], ["Petugas belum bisa memastikan bahan suatu hidangan untuk permintaan khusus. Apa layanan paling tepat?","Sampaikan ketidakpastian, verifikasi dengan dapur, lalu beri pilihan berdasarkan informasi yang benar.","Jamin hidangan sesuai hanya dari bentuk luarnya.","Hapus catatan permintaan bila dapur sedang ramai.","Keterangan bahan harus dapat dipastikan sebelum memberi janji."]);
  build(11, 1, "Nautika Kapal Niaga", "Informasi peta laut", "Nautika Kapal Niaga untuk SMK/MAK Kelas XI", "nautika-kapal-niaga-untuk-smkmak-kelas-xi", [
    ["Skala","Perbandingan jarak pada gambar dan kenyataan","Dua pelabuhan terpisah 3 cm pada peta 1 : 100.000."],
    ["Legenda","Keterangan arti tanda peta","Pembaca memeriksa makna lambang suar."],
    ["Edisi","Identitas terbitan peta","Petugas memeriksa tahun pemutakhiran lembar."],
  ], ["Dua peta memuat simbol berbeda di tempat sama. Mana pemeriksaan awal paling tepat?","Bandingkan legenda, edisi, dan pembaruan.","Pilih warna paling terang.","Utamakan lembar paling tua.","Makna tanda dan waktu pembaruan menentukan tafsir."]);
  build(11, 2, "Nautika Kapal Niaga", "Catatan pelayaran", "Nautika Kapal Niaga untuk SMK/MAK Kelas XI", "nautika-kapal-niaga-untuk-smkmak-kelas-xi", [
    ["Waktu kejadian","Kapan peristiwa berlangsung","Laporan mencatat pukul 11.00 UTC."],
    ["Posisi","Letak pengamatan","Catatan mencantumkan lintang dan bujur."],
    ["Sumber data","Asal keterangan laporan","Petugas membedakan bacaan alat dan pesan kapal lain."],
  ], ["Dua laporan memakai UTC dan waktu lokal. Apa syarat membandingkan urutan peristiwanya?","Gunakan acuan waktu yang sama.","Bandingkan angka jam langsung.","Ganti tanggal menurut warna peta.","Angka jam pada zona berbeda belum tentu menunjukkan waktu yang sama."]);
  build(11, 1, "Pengembangan Gim", "Tujuan dan aturan permainan", "Pengembangan Gim  untuk SMK/MAK Kelas XI-XII", "pengembangan-gim-untuk-smkmak-kelas-xi-xii", [
    ["Tujuan pemain","Hasil yang hendak dicapai","Pemain diminta menemukan tiga artefak."],
    ["Aturan","Batas bagi aksi pemain","Tas hanya boleh memuat dua benda."],
    ["Umpan balik","Informasi setelah tindakan pemain","Indikator menyala setelah artefak ditemukan."],
  ], ["Pemain telah berhasil tetapi terus mencari karena tidak mengetahui hasilnya. Perbaikan mana terarah?","Tampilkan pencapaian dan langkah selanjutnya.","Tambah banyak objek tanpa petunjuk.","Ubah tekstur tanah saja.","Masalahnya adalah kejelasan hasil tindakan."]);
  build(11, 2, "Pengembangan Gim", "Menguji purwarupa", "Pengembangan Gim  untuk SMK/MAK Kelas XI-XII", "pengembangan-gim-untuk-smkmak-kelas-xi-xii", [
    ["Purwarupa","Versi awal penguji gagasan","Tim mencoba mekanik lompat dengan tokoh kotak."],
    ["Uji fungsi","Pemeriksaan perilaku sesuai ketentuan","Tombol jeda diuji apakah menghentikan waktu."],
    ["Uji pengguna","Pengamatan pengalaman pemain","Penguji mengamati pemula mencari menu tanpa arahan."],
  ], ["Semua tombol berfungsi tetapi delapan dari sepuluh pemain gagal menemukan menu. Apa yang perlu diperbaiki?","Keterlihatan dan navigasi menu.","Semua kode permainan karena pasti rusak.","Ukuran berkas suara saja.","Keterpakaian dapat bermasalah walau fungsi tombol benar."]);
  build(11, 1, "Kuliner", "Menyusun hidangan", "Kuliner untuk SMK/MAK Kelas XI-XII", "kuliner-untuk-smkmak-kelas-xi-xii", [
    ["Bahan utama","Komponen dasar identitas sajian","Ikan menjadi pusat hidangan."],
    ["Pelengkap","Komponen pendamping hidangan","Sayuran disajikan di sisi ikan."],
    ["Teknik pengolahan","Cara mengubah bahan menjadi sajian","Dapur membandingkan hasil mengukus dan memanggang."],
  ], ["Ikan sama dan porsi sama tetapi hasil kukus dan panggang berbeda tekstur. Apa faktor relevan?","Perpindahan panas dan perubahan air.","Nama restoran.","Warna seragam pelayan.","Cara pengolahan memengaruhi tekstur."]);
  build(11, 2, "Kuliner", "Produksi kue dan roti", "Kuliner untuk SMK/MAK Kelas XI-XII", "kuliner-untuk-smkmak-kelas-xi-xii", [
    ["Penimbangan","Pengukuran massa bahan","Terigu ditakar dalam gram."],
    ["Pembagian adonan","Pemisahan adonan menjadi porsi","Setiap roti ditarget memakai 50 gram."],
    ["Pemeriksaan hasil","Penilaian produk menurut kriteria","Tim mengukur keseragaman ukuran roti jadi."],
  ], ["Tersedia 1.350 g adonan bagi 25 roti masing-masing 50 g. Berapa sisanya sebelum kehilangan proses?","100 g","50 g","0 g","1.350 dikurangi 25 × 50 menghasilkan 100 g."]);
  build(12, 1, "Animasi", "Hubungan pose dan laju gerak", "Animasi Kelas XI-XII", "animasi-kelas-xi-xii", [
    ["Pose kunci","Pose penting pembentuk aksi","Tokoh ditandai saat bersiap, meloncat, dan mendarat."],
    ["In-between","Gambar penghubung pose utama","Asisten mengisi peralihan duduk ke berdiri."],
    ["Spacing","Jarak posisi tiap bingkai","Posisi bola makin berjauhan pada laju tayang tetap."],
  ], ["Bola harus tampak melambat menjelang berhenti. Apa perubahan tepat?","Kurangi jarak posisi antarbingkai terakhir.","Perbesar jarak semua posisi akhir.","Hapus gambar akhir.","Pada selang waktu sama, jarak lebih kecil berarti gerak lebih lambat."]);
  build(12, 2, "Animasi", "Kendali mutu hasil tayang", "Animasi Kelas XI-XII", "animasi-kelas-xi-xii", [
    ["Compositing","Penggabungan lapisan gambar","Karakter disatukan dengan latar dan bayangan."],
    ["Sinkronisasi","Kesesuaian waktu antarunsur","Bunyi ketuk tepat ketika pintu tertutup."],
    ["Pemeriksaan ekspor","Penilaian berkas hasil akhir","Editor memutar berkas final pada pemutar terpisah."],
  ], ["Pratinjau proyek bersuara, berkas akhir bisu. Apa yang perlu diperiksa?","Jalur audio ekspor dan hasil berkas baru.","Semua pose karakter.","Warna properti saja.","Pengaturan ekspor dapat berbeda dari pratinjau."]);
  build(11, 1, "Teknik Alat Berat", "Identitas dan dokumen unit", "Teknik Alat Berat untuk SMK/MAK Kelas XI", "teknik-alat-berat-untuk-smkmak-kelas-xi", [
    ["Fungsi unit","Jenis tugas utama suatu alat","Tim mencocokkan unit dengan tugas memindahkan material."],
    ["Spesifikasi","Keterangan teknis kemampuan unit","Dokumen mencantumkan kapasitas nominal."],
    ["Identitas unit","Penanda pembeda unit atau model","Petugas mencocokkan kode sebelum memakai buku servis."],
  ], ["Dua alat serupa bentuknya tetapi lain model. Bolehkah menganggap kapasitas sama?","Periksa spesifikasi model masing-masing.","Samakan bila warna cat serupa.","Gunakan angka terbesar dari kedua manual.","Rupa tidak membuktikan kesamaan kapasitas."]);
  build(11, 2, "Teknik Alat Berat", "Fungsi sistem unit", "Teknik Alat Berat untuk SMK/MAK Kelas XI", "teknik-alat-berat-untuk-smkmak-kelas-xi", [
    ["Sistem hidraulik","Penerus tenaga melalui fluida","Diagram menunjukkan aliran menuju aktuator."],
    ["Rangka bawah","Bagian penopang dan penggerak bawah","Gambar menunjukkan rantai dan roda penopang."],
    ["Sistem kelistrikan","Bagian pemasok atau pengguna energi listrik","Pada skema terlihat baterai dan indikator."],
  ], ["Indikator menampilkan peringatan yang belum ditafsirkan. Catatan mana layak dibuat?","Tulis gejala serta konteks dan laporkan sesuai pedoman.","Tulis dugaan kerusakan sebagai fakta pasti.","Abaikan karena cat unit utuh.","Temuan awal tidak cukup untuk menetapkan penyebab."]);
  build(11, 1, "Layanan Penunjang Keperawatan dan Caregiving", "Komunikasi dan kebutuhan pengguna", "Layanan Penunjang Keperawatan dan Caregiving untuk SMK/MAK Kelas XI", "layanan-penunjang-keperawatan-dan-caregiving-untuk-smkmak-kelas-xi", [
    ["Kebutuhan fisik","Keperluan terkait tubuh dan aktivitas harian","Pengguna butuh tempat istirahat nyaman."],
    ["Kebutuhan sosial","Keperluan hubungan dengan orang lain","Pengguna ingin terhubung dengan keluarganya."],
    ["Mendengarkan aktif","Memeriksa pemahaman atas pesan dengan penuh perhatian","Pendamping menyampaikan kembali inti permintaan dan meminta konfirmasi."],
  ], ["Pengguna mengatakan tidak nyaman tanpa penjelasan. Apa respons pertama?","Tanyakan bagian yang dirasa tidak nyaman dan dengarkan.","Tebak penyebab tunggal segera.","Bagikan keluhannya kepada semua pengunjung.","Keterangan pengguna membantu menentukan dukungan."]);
  build(11, 2, "Layanan Penunjang Keperawatan dan Caregiving", "Batas peran tim", "Layanan Penunjang Keperawatan dan Caregiving untuk SMK/MAK Kelas XI", "layanan-penunjang-keperawatan-dan-caregiving-untuk-smkmak-kelas-xi", [
    ["Privasi","Hak menjaga ruang dan informasi pribadi","Ruang bantuan personal diberi penyekat sesuai persetujuan."],
    ["Dokumentasi","Pencatatan kegiatan dan temuan faktual","Pendamping menulis waktu permintaan serta bantuan yang diberikan."],
    ["Rujukan internal","Meneruskan masalah ke petugas berwenang","Pertanyaan tentang terapi diteruskan kepada tenaga kesehatan yang menangani."],
  ], ["Keluarga meminta pendamping memutuskan perubahan obat. Apa jawabannya?","Teruskan permintaan kepada tenaga berwenang.","Tentukan sendiri dari ingatan.","Berjanji mengubah terapi tanpa berkonsultasi.","Keputusan terapi membutuhkan kewenangan klinis."]);
  build(11, 1, "Manajemen Logistik", "Memilih pemasok", "Manajemen Logistik Kelas XI", "manajemen-logistik-kelas-xi", [
    ["Permintaan pembelian","Usulan kebutuhan dari bagian pengguna","Gudang mengajukan kebutuhan karton."],
    ["Penawaran","Rincian harga dan syarat dari calon penyedia","Tiga pemasok memberi harga dan waktu kirim."],
    ["Pesanan pembelian","Pemesanan resmi ke pemasok terpilih","Perusahaan mengirim jumlah serta spesifikasi yang disepakati."],
  ], ["Harga dua pemasok sama; barang dibutuhkan sebelum pameran. Apa pembeda relevan?","Ketepatan tenggat dan kesesuaian mutu.","Panjang nama pemasok.","Warna pena pada penawaran.","Pengadaan menimbang harga dan kemampuan memenuhi kebutuhan."]);
  build(11, 2, "Manajemen Logistik", "Arus gudang", "Manajemen Logistik Kelas XI", "manajemen-logistik-kelas-xi", [
    ["Penerimaan","Pemeriksaan barang masuk","Petugas menghitung karton saat tiba."],
    ["Penempatan","Penyimpanan ke lokasi yang ditetapkan","Barang baru dicatat di rak B-3."],
    ["Pengambilan pesanan","Pengumpulan barang sesuai pesanan keluar","Petugas mengikuti daftar produk yang harus dikirim."],
  ], ["Sistem menunjukkan 20 unit di B-3; hanya ada 16. Apa tindakan sebelum mengubah saldo?","Periksa identitas, lokasi terkait, dan mutasi.","Tetapkan empat unit hilang permanen.","Ubah jumlah kiriman fisik menjadi 20 di atas kertas.","Selisih mungkin akibat pencatatan atau salah penempatan."]);
  build(11, 1, "Animasi", "Persiapan adegan", "Animasi Kelas XI dan XII", "animasi-kelas-xi-dan-xii", [
    ["Storyboard","Panel perencana urutan adegan","Sudut kamera digambar pada serangkaian panel."],
    ["Model sheet","Acuan bentuk karakter","Gambar tampak samping diperiksa terhadap panduan proporsi tokoh."],
    ["Animatik","Storyboard berwaktu yang dapat diputar","Panel diputar bersama rekaman dialog sementara."],
  ], ["Dialog tidak muat dalam durasi tetapi bentuk tokoh benar. Alat terbaik untuk menilai revisi waktu?","Animatik dengan dialog sementara.","Daftar warna tokoh.","Poster promosi akhir.","Hubungan bunyi dan waktu perlu dilihat sepanjang adegan."]);
  build(11, 2, "Animasi", "Mengelola aset", "Animasi Kelas XI dan XII", "animasi-kelas-xi-dan-xii", [
    ["Latar","Lingkungan visual adegan","Pasar digambar sebagai ruang cerita."],
    ["Properti","Benda yang hadir dalam aksi","Tas yang dibawa tokoh disiapkan sebagai aset."],
    ["Versi aset","Identitas revisi berkas","Nama dan catatan menunjukkan tas revisi ketiga disetujui."],
  ], ["Tas berubah bentuk antardua adegan tanpa alasan. Apa perbaikan tepat?","Cocokkan adegan dengan versi aset yang disetujui.","Pilih berkas terbesar tanpa mengecek.","Ubah cerita agar semua benda boleh berubah acak.","Kesinambungan memerlukan acuan yang sama."]);
  build(11, 1, "Teknik Energi Surya, Hidro, dan Angin", "Rantai perubahan energi", "Teknik Energi Surya Hidro dan Angin BS Kelas XI", "teknik-energi-surya-hidro-dan-angin-bs-kelas-xi", [
    ["Fotovoltaik","Perubahan energi cahaya menjadi listrik melalui sel","Modul memasok listrik ketika menerima cahaya."],
    ["Turbin air","Pengubah energi air menjadi putaran","Aliran menggerakkan sudu mikrohidro."],
    ["Turbin angin","Pengambil energi kinetik udara","Baling-baling berputar ketika angin bertiup."],
  ], ["Seorang siswa menyamakan masukan panel surya dan turbin air karena keluarannya listrik. Apa koreksinya?","Bentuk energi masuk berbeda meski keduanya dapat memasok listrik.","Keduanya harus memakai baterai sebagai sumber awal.","Keduanya selalu mengambil energi air.","Cahaya dan aliran air mengikuti rantai konversi berbeda."]);
  build(11, 2, "Teknik Energi Surya, Hidro, dan Angin", "Menafsirkan catatan energi", "Teknik Energi Surya Hidro dan Angin BS Kelas XI", "teknik-energi-surya-hidro-dan-angin-bs-kelas-xi", [
    ["Daya","Laju pemakaian atau perubahan energi","Beban diberi keterangan rata-rata 200 watt."],
    ["Durasi","Lama penggunaan","Satu sesi pemakaian berlangsung tiga jam."],
    ["Energi listrik","Akumulasi daya sepanjang waktu","Meter mencatat pemakaian dalam kWh."],
  ], ["Bandingkan 200 W selama tiga jam dan 300 W selama dua jam. Berapa energi masing-masing?","Sama-sama 0,6 kWh.","Sama-sama 6 kWh.","Yang 300 W selalu lebih banyak.","Keduanya 600 Wh; seribu Wh sama dengan satu kWh."]);
  build(11, 1, "Konstruksi Jalan, Irigasi, dan Jembatan", "Data ukur sipil", "Konstruksi Jalan, Irigasi, dan Jembatan untuk SMK/MAK Kelas XI", "konstruksi-jalan-irigasi-dan-jembatan-untuk-smkmak-kelas-xi", [
    ["Jarak mendatar","Jarak proyeksi horizontal","Denah menunjukkan jarak terproyeksi antardua patok."],
    ["Beda tinggi","Selisih elevasi titik","Patok akhir berada 0,8 m lebih rendah."],
    ["Kemiringan","Perbandingan beda tinggi dan jarak mendatar","Laporan menyebut penurunan per 100 m jalur."],
  ], ["Jalur turun 0,8 m sepanjang 40 m horizontal. Berapa besar kemiringannya?","2 persen","0,02 persen","50 persen","0,8 ÷ 40 × 100% = 2%."]);
  build(11, 2, "Konstruksi Jalan, Irigasi, dan Jembatan", "Kuantitas pekerjaan", "Konstruksi Jalan, Irigasi, dan Jembatan untuk SMK/MAK Kelas XI", "konstruksi-jalan-irigasi-dan-jembatan-untuk-smkmak-kelas-xi", [
    ["Panjang","Ukuran satu dimensi","Ruas diukur dari patok pertama ke terakhir."],
    ["Luas","Ukuran permukaan","Lebar dan panjang bidang jalan persegi panjang dikalikan."],
    ["Volume","Ukuran ruang tiga dimensi","Luas bidang dikalikan tebal lapisan seragam."],
  ], ["Lapisan persegi panjang 20 m × 3 m dengan tebal 0,1 m. Berapa volume geometris?","6 m³","60 m³","0,6 m³","20 × 3 × 0,1 menghasilkan 6."]);
  build(11, 1, "Produksi dan Siaran Program Televisi", "Peran kru dalam produksi", "Model Buku Teks SMK Berbasis Soft Skills: Produksi dan Siaran Program Televisi untuk SMK/MAK Kelas XI", "model-buku-teks-smk-berbasis-soft-skills-produksi-dan-siaran-program-televisi-untuk-smkmak-kelas-xi", [
    ["Produser","Penanggung jawab pengelolaan produksi program","Seseorang mengoordinasikan sumber daya dan jadwal keseluruhan."],
    ["Pengarah acara","Pengarah sajian dan pelaksanaan kreatif acara","Kru menerima arahan perpindahan segmen pada latihan."],
    ["Penata suara","Petugas pengelola mutu audio","Seorang kru memeriksa keseimbangan suara percakapan dan musik."],
  ], ["Dialog tertutup musik sementara alur acara sesuai rencana. Koordinasi mana paling tepat?","Bahas level audio dengan penata suara tanpa membongkar seluruh susunan acara.","Ubah jadwal semua segmen tanpa menguji audio.","Ulangi pengambilan gambar diam tanpa suara.","Masalah terletak pada hubungan level musik dan dialog."]);
  build(11, 2, "Produksi dan Siaran Program Televisi", "Kesiapan tayang", "Model Buku Teks SMK Berbasis Soft Skills: Produksi dan Siaran Program Televisi untuk SMK/MAK Kelas XI", "model-buku-teks-smk-berbasis-soft-skills-produksi-dan-siaran-program-televisi-untuk-smkmak-kelas-xi", [
    ["Rundown","Urutan segmen dan durasi acara","Tabel menunjukkan pembukaan, wawancara, dan penutup."],
    ["Gladi","Latihan alur sebelum tayang","Kru menjalankan perpindahan kamera serta segmen percobaan."],
    ["Evaluasi program","Penilaian hasil produksi berdasarkan tujuan","Sesudah tayang tim mencatat keterlambatan dan penyebabnya."],
  ], ["Slot 15 menit berisi pembuka 2, wawancara 12, dan penutup 2 menit. Apa keputusan saat rapat?","Kurangi atau alokasikan ulang satu menit sebelum tayang.","Jadwal tepat 15 menit tanpa perubahan.","Hapus seluruh penutup tanpa menghitung alternatif.","Total 16 menit melebihi slot satu menit."]);
  build(10, 1, "Teknika Kapal Niaga", "Unit pendukung operasi kapal niaga", "Dasar-Dasar Teknika Kapal Niaga untuk SMK/MAK Kelas X", "dasar-dasar-teknika-kapal-niaga-untuk-smkmak-kelas-x", [
    ["Mesin induk","Sumber tenaga utama penggerak kapal","Skema menunjukkan poros penggerak terhubung dengan mesin utama."],
    ["Mesin bantu","Mesin pendukung kebutuhan operasi di kapal","Generator melayani kebutuhan daya peralatan kapal."],
    ["Buku jurnal","Catatan kegiatan dan kondisi menurut waktu","Petugas mencatat pergantian giliran dan bacaan indikator."],
  ], ["Laporan menyebut mesin rusak tanpa waktu dan identitas unit. Apa revisinya?","Tambahkan waktu, identitas unit, dan gejala yang benar-benar diamati.","Tulis dugaan penyebab sebagai kepastian.","Gunakan nama semua mesin sekaligus.","Keterangan spesifik memungkinkan penelusuran."]);
  build(10, 2, "Teknika Kapal Niaga", "Budaya keselamatan dan lingkungan maritim", "Dasar-Dasar Teknika Kapal Niaga untuk SMK/MAK Kelas X", "dasar-dasar-teknika-kapal-niaga-untuk-smkmak-kelas-x", [
    ["Pencegahan","Langkah sebelum kejadian agar kemungkinan masalah berkurang","Rencana kerja menilai potensi tumpahan terlebih dahulu."],
    ["Pelaporan","Penyampaian temuan kepada pihak berwenang","Kru memberi tahu perwira tentang temuan tak biasa."],
    ["Rekaman tindak lanjut","Bukti penanganan setelah kejadian","Catatan menyebut tindakan tim bertugas dan hasil pemeriksaannya."],
  ], ["Noda terlihat di permukaan air dekat kapal tetapi asal belum pasti. Apa isi laporan awal?","Waktu, lokasi, penampakan, dan ketidakpastian sumber.","Tuduh kapal tertentu tanpa bukti.","Jangan catat jika penyebab belum diketahui.","Observasi dan kesimpulan perlu dibedakan."]);
  build(10, 1, "Teknika Kapal Penangkap Ikan", "Sistem pendukung usaha perikanan", "Dasar-Dasar Teknika Kapal Penangkap Ikan untuk SMK/MAK Kelas X", "dasar-dasar-teknika-kapal-penangkap-ikan-untuk-smkmak-kelas-x", [
    ["Propulsi","Sistem pendorong gerak kapal","Dokumen teknis membahas tenaga yang diteruskan ke penggerak."],
    ["Peralatan penanganan hasil","Sarana untuk menjaga atau memindahkan hasil tangkap","Petugas menyiapkan wadah penampung hasil siap pakai."],
    ["Log operasi","Catatan kegiatan harian unit","Kru menulis lama kerja dan kondisi peralatan menurut giliran."],
  ], ["Dua kapal pulang dengan hasil sama tetapi lama operasi berbeda. Apa ukuran awal untuk membandingkan hasil per waktu?","Jumlah hasil dibagi lama operasi masing-masing.","Warna lambung dibagi panjang kapal.","Jumlah hasil saja tanpa waktu.","Laju membutuhkan pembilang dan penyebut yang sesuai."]);
  build(10, 2, "Teknika Kapal Penangkap Ikan", "Penanganan dan identitas hasil", "Dasar-Dasar Teknika Kapal Penangkap Ikan untuk SMK/MAK Kelas X", "dasar-dasar-teknika-kapal-penangkap-ikan-untuk-smkmak-kelas-x", [
    ["Lot tangkapan","Kelompok hasil yang ditangani sebagai satu kesatuan","Keranjang dari satu waktu penangkapan diberi kode bersama."],
    ["Catatan penyimpanan","Riwayat kondisi tempat simpan","Kru mencatat waktu masuk dan kondisi ruang hasil."],
    ["Ketertelusuran","Kemampuan menelusuri hasil kembali ke riwayatnya","Penerima dapat menghubungkan kemasan dengan rekaman sumber."],
  ], ["Dua lot digabung dengan label lama hanya dari lot pertama. Apa masalahnya?","Riwayat lot kedua tidak terwakili dan pencatatan harus diperbaiki.","Label lama selalu mewakili semua hasil.","Menambah berat pada label cukup menjelaskan asal.","Bobot dan asal merupakan informasi berbeda."]);
  build(10, 1, "Teknik Furnitur", "Dari kebutuhan ke gambar kerja", "Dasar - dasar Teknik Furnitur untuk SMK/MAK Kelas X Semester 1", "dasar-dasar-teknik-furnitur-untuk-smkmak-kelas-x-semester-1", [
    ["Brief","Ringkasan kebutuhan pemesan","Klien menyebut ukuran ruangan dan fungsi rak."],
    ["Sketsa","Gambaran awal alternatif bentuk","Perancang mencoba tiga bentuk rak sebelum menentukan pilihan."],
    ["Gambar kerja","Gambar teknis dengan ukuran dan rincian produksi","Bengkel memerlukan panjang setiap komponen untuk membuat rak."],
  ], ["Sketsa menarik tetapi belum mencantumkan ukuran rak. Apa yang diperlukan sebelum pemotongan?","Gambar kerja yang terukur dan disepakati.","Foto referensi tanpa ukuran.","Daftar warna saja.","Produksi perlu ukuran komponen yang dapat diperiksa."]);
  build(10, 2, "Teknik Furnitur", "Kayu, sambungan, dan mutu komponen", "Dasar-Dasar Teknik Furnitur untuk SMK/MAK Kelas X Semester 2", "Dasar-Dasar-Teknik-Furnitur-untuk-SMKMAK-Kelas-X-Semester-2", [
    ["Arah serat","Arah susunan serat kayu","Pola memanjang diamati pada muka papan."],
    ["Sambungan","Bagian pengikat dua komponen","Kaki kursi bertemu rangka dudukan pada titik rakitan."],
    ["Pemeriksaan dimensi","Pencocokan ukuran komponen dengan gambar","Panjang panel diperiksa sebelum perakitan."],
  ], ["Dua panel seharusnya 400 mm tetapi satu 398 mm. Apa langkah evaluasi?","Bandingkan selisih dengan toleransi gambar sebelum memutuskan.","Pasti layak karena selisih kecil.","Pasti rusak tanpa melihat persyaratan.","Kriteria penerimaan berasal dari gambar dan toleransinya."]);
  build(10, 1, "Konstruksi dan Perawatan Bangunan Sipil", "Dokumen rancangan sipil", "Dasar-Dasar Konstruksi dan Perawatan Bangunan Sipil untuk SMK/MAK Kelas X", "dasar-dasar-konstruksi-dan-perawatan-bangunan-sipil-untuk-smkmak-kelas-x", [
    ["Denah","Gambar susunan ruang atau unsur dari atas","Posisi pintu dicari pada tampilan horizontal."],
    ["Potongan","Gambar melalui jalur irisan bangunan","Ketinggian lantai terhadap balok dibaca pada irisan tegak."],
    ["Tampak","Gambar sisi bangunan dari arah tertentu","Tim melihat komposisi bukaan pada wajah depan."],
  ], ["Panjang teras mudah terlihat pada denah, tetapi tinggi langit-langit belum jelas. Rujukan mana diperlukan?","Potongan dengan elevasi atau ukuran vertikal.","Daftar warna dinding.","Denah yang diperbesar tanpa informasi tinggi.","Ukuran vertikal membutuhkan representasi yang memuat elevasi."]);
  build(10, 2, "Konstruksi dan Perawatan Bangunan Sipil", "Mengamati kondisi bangunan", "Dasar-Dasar Konstruksi dan Perawatan Bangunan Sipil untuk SMK/MAK Kelas X", "dasar-dasar-konstruksi-dan-perawatan-bangunan-sipil-untuk-smkmak-kelas-x", [
    ["Inspeksi","Pemeriksaan kondisi unsur fisik","Petugas mengamati permukaan dinding dengan pedoman pemeriksaan."],
    ["Peta temuan","Penandaan tempat masalah pada gambar","Lokasi retak diberi nomor pada denah."],
    ["Perbandingan berkala","Penilaian perubahan antarwaktu","Foto lokasi sama diperiksa kembali sebulan kemudian."],
  ], ["Lebar retak pada foto tampak lebih besar karena jarak kamera berbeda. Apa yang dibutuhkan?","Pembanding ukuran dan metode dokumentasi yang setara.","Jumlah warna lebih banyak.","Foto baru saja tanpa lokasi.","Ukuran visual dipengaruhi skala gambar."]);
  build(10, 1, "Teknik Laboratorium Medik", "Identitas dan alur administrasi laboratorium", "Dasar-Dasar Teknik Laboratorium Medik untuk SMK/MAK Kelas X", "dasar-dasar-teknik-laboratorium-medik-untuk-smkmak-kelas-x", [
    ["Registrasi","Pencatatan permintaan pemeriksaan","Petugas menerima formulir dan mencatat nomor layanan."],
    ["Identifikasi","Pencocokan penanda subjek atau objek layanan","Kode permintaan dibandingkan dengan label terkait."],
    ["Kerahasiaan","Pembatasan akses terhadap informasi layanan","Laporan dikirim hanya ke penerima yang berwenang."],
  ], ["Dua nama mirip tetapi kode permintaan berbeda. Apa tindakan administratif?","Verifikasi identitas sesuai prosedur sebelum menghubungkan data.","Gabungkan karena namanya serupa.","Pilih hasil yang paling baru saja.","Kesamaan nama tidak memastikan kesamaan identitas."]);
  build(10, 2, "Teknik Laboratorium Medik", "Kualitas rekaman alat", "Dasar-Dasar Teknik Laboratorium Medik untuk SMK/MAK Kelas X", "dasar-dasar-teknik-laboratorium-medik-untuk-smkmak-kelas-x", [
    ["Kalibrasi","Pembandingan alat dengan acuan yang sesuai","Berkas alat memuat hasil perbandingan terhadap standar."],
    ["Pemeliharaan","Kegiatan menjaga kelayakan fungsi alat","Jadwal memuat pemeriksaan berkala sesuai manual."],
    ["Jejak audit","Rekaman siapa mengubah data, kapan, dan mengapa","Perbaikan salah ketik mencatat identitas penyunting serta waktu."],
  ], ["Satu angka pada laporan diubah tanpa mencatat alasan. Apa perbaikan sistem?","Pertahankan jejak koreksi dan identitas penanggung jawab.","Hapus semua rekaman lama permanen.","Izinkan perubahan tanpa penanda agar cepat.","Ketertelusuran penting untuk menilai keandalan laporan."]);
  build(10, 1, "Teknik Kimia Industri", "Masukan dan keluaran proses", "Dasar-Dasar Teknik Kimia Industri untuk SMK/MAK Kelas X", "dasar-dasar-teknik-kimia-industri-untuk-smkmak-kelas-x", [
    ["Bahan baku","Bahan yang masuk untuk diolah","Pabrik menerima bahan awal sebelum pengolahan."],
    ["Produk","Hasil yang dituju dari pengolahan","Keluaran sesuai spesifikasi dialokasikan untuk pelanggan."],
    ["Neraca massa","Pencatatan massa masuk, keluar, dan terakumulasi","Tim mencocokkan total massa aliran dalam satu periode."],
  ], ["Proses tanpa penambahan dan tanpa akumulasi menerima 100 kg, hanya 93 kg keluaran tercatat. Apa simpulan awal?","Ada selisih 7 kg yang perlu ditelusuri.","Tujuh kilogram pasti musnah.","Catatan otomatis seimbang.","Selisih dapat berasal dari aliran belum tercatat atau galat pengukuran."]);
  build(10, 2, "Teknik Kimia Industri", "Membandingkan hasil pengukuran", "Dasar-Dasar Teknik Kimia Industri untuk SMK/MAK Kelas X", "dasar-dasar-teknik-kimia-industri-untuk-smkmak-kelas-x", [
    ["Resolusi","Perubahan terkecil yang dapat ditampilkan alat","Timbangan menampilkan kelipatan 0,1 gram."],
    ["Presisi","Kedekatan hasil ulangan satu sama lain","Tiga bacaan hampir sama pada ulangan kondisi tetap."],
    ["Akurasi","Kedekatan terhadap nilai acuan","Hasil dibandingkan dengan bahan acuan bernilai diketahui."],
  ], ["Hasil 9,0; 9,0; 9,1 saat acuan 10,0. Apa tafsiran wajar?","Ulangan berdekatan tetapi berbeda dari acuan.","Akurasi pasti tinggi karena angka berdekatan.","Tidak ada selisih dari acuan.","Keterulangan dan kesesuaian acuan merupakan sifat berlainan."]);
  build(10, 1, "Pemasaran", "Mengenali pasar", "Dasar-Dasar Pemasaran untuk SMK/MAK Kelas X", "dasar-dasar-pemasaran-untuk-smkmak-kelas-x", [
    ["Segmentasi","Pembagian pasar menjadi kelompok dengan kebutuhan terkait","Usaha memisahkan pembeli hadiah dan pembeli kebutuhan harian."],
    ["Target pasar","Kelompok yang dipilih untuk dilayani","Toko memusatkan penawaran pada pembeli kebutuhan sekolah."],
    ["Posisi merek","Kesan khas yang ingin dibangun di benak sasaran","Produk diperkenalkan sebagai pilihan mudah diisi ulang."],
  ], ["Promosi menjangkau banyak orang, tetapi sedikit yang membutuhkan produk. Apa yang harus ditinjau?","Kesesuaian sasaran dengan kebutuhan produk.","Jumlah tanda seru di slogan saja.","Warna pakaian kasir saja.","Jangkauan luas tidak selalu menjangkau calon pembeli relevan."]);
  build(10, 2, "Pemasaran", "Layanan dan umpan balik pelanggan", "Dasar-Dasar Pemasaran untuk SMK/MAK Kelas X", "dasar-dasar-pemasaran-untuk-smkmak-kelas-x", [
    ["Keluhan","Pernyataan pelanggan mengenai pengalaman yang tidak sesuai harapan","Pembeli melaporkan ukuran barang berbeda dari pesanan."],
    ["Pemulihan layanan","Upaya memperbaiki pengalaman setelah terjadi masalah","Toko memeriksa pesanan dan menawarkan penyelesaian yang sesuai."],
    ["Kepuasan","Penilaian pelanggan terhadap pengalaman dibanding harapannya","Survei menanyakan apakah solusi memenuhi kebutuhan."],
  ], ["Keluhan turun setelah nomor layanan disembunyikan. Apakah kepuasan pasti meningkat?","Tidak; periksa akses pelaporan dan data pengalaman pelanggan.","Ya, angka keluhan satu-satunya ukuran.","Ya, semua keluhan yang tak dikirim sudah selesai.","Hambatan melapor juga menurunkan jumlah keluhan."]);
  build(10, 1, "Teknik Geologi Pertambangan", "Alur kajian sumber daya", "Dasar - dasar Teknik Geologi Pertambangan untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Teknik-Geologi-Pertambangan-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Eksplorasi","Pengumpulan bukti tentang potensi sumber daya","Tim mengumpulkan data geologi untuk mengenali sebaran batuan."],
    ["Pemetaan","Penyajian posisi dan sebaran objek","Temuan batuan diberi simbol pada peta."],
    ["Reklamasi","Pemulihan fungsi lingkungan setelah kegiatan","Rencana mencantumkan penataan kembali lahan terganggu."],
  ], ["Satu contoh batuan menarik ditemukan di satu titik. Apa batas kesimpulannya?","Temuan membuktikan keberadaan pada titik itu, bukan seluruh wilayah.","Seluruh bukit pasti memiliki kadar sama.","Data posisi tidak diperlukan lagi.","Sebaran perlu dibuktikan di lebih dari satu lokasi."]);
  build(10, 2, "Teknik Geologi Pertambangan", "Mengelompokkan batuan", "Dasar-Dasar Teknik Geologi Pertambangan untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-teknik-geologi-pertambangan-untuk-smkmak-kelas-x-semester-2", [
    ["Batuan beku","Batuan hasil pembekuan magma atau lava","Lava yang mendingin membentuk batuan baru."],
    ["Batuan sedimen","Batuan dari pengendapan dan proses lanjutan sedimen","Pasir terendapkan lalu mengalami pemadatan dan sementasi."],
    ["Batuan metamorf","Batuan yang berubah akibat tekanan atau suhu tanpa peleburan total","Batuan asal berubah tekstur saat mengalami tekanan tinggi."],
  ], ["Siswa mengelompokkan batuan semata dari warna hitam. Apa keberatannya?","Warna saja tidak menjelaskan asal; kaji tekstur dan bukti pembentukan.","Semua batuan hitam selalu beku.","Nama kolektor cukup menentukan jenis.","Pengelompokan didasarkan pada proses dan bukti pendukung."]);
  build(10, 1, "Teknik Tekstil", "Rantai bahan tekstil", "Dasar-Dasar Teknik Tekstil Untuk SMK/MAK Kelas X", "dasar-dasar-teknik-tekstil-untuk-smkmak-kelas-x", [
    ["Serat","Bahan halus penyusun benang","Kapas dipersiapkan sebelum dipintal."],
    ["Benang","Rangkaian serat atau filamen sebagai bahan pembentuk kain","Gulungan dipakai untuk ditenun."],
    ["Kain","Lembaran tekstil hasil pembentukan struktur","Lembaran hasil tenun diperiksa sebelum dipotong."],
  ], ["Mengapa berat gulungan benang saja belum menunjukkan panjang kain jadi?","Struktur, lebar dan pemakaian benang per panjang juga berpengaruh.","Semua kain memakai gulungan identik.","Berat selalu sama dengan panjang.","Massa bahan dan dimensi produk merupakan besaran berbeda."]);
  build(10, 2, "Teknik Tekstil", "Struktur dan mutu kain", "Dasar-Dasar Teknik Tekstil Untuk SMK/MAK Kelas X", "dasar-dasar-teknik-tekstil-untuk-smkmak-kelas-x", [
    ["Tenun","Kain dengan persilangan benang lusi dan pakan","Dua arah benang terlihat saling bersilang."],
    ["Rajut","Kain hasil jalinan jeratan benang","Permukaan menunjukkan deret jeratan."],
    ["Inspeksi cacat","Pemeriksaan penyimpangan terhadap kriteria kain","Petugas menandai bagian berlubang pada lembar hasil."],
  ], ["Dua kain bermotif sama berbeda kelenturan. Faktor apa patut dibandingkan?","Struktur benang, bahan, dan cara pembentukan kain.","Nama motif saja.","Warna label toko saja.","Motif tidak menentukan seluruh sifat struktur."]);
  build(10, 1, "Teknik Mesin", "Informasi pada gambar komponen", "Dasar-Dasar Teknik Mesin untuk SMK/MAK Kelas X", "dasar-dasar-teknik-mesin-untuk-smkmak-kelas-x", [
    ["Ukuran nominal","Ukuran sasaran yang tertera pada gambar","Poros ditulis berukuran 20 mm."],
    ["Toleransi","Rentang penyimpangan ukuran yang diizinkan","Gambar memberi batas plus atau minus 0,1 mm."],
    ["Skala gambar","Perbandingan ukuran gambar terhadap objek","Komponen kecil digambar dua kali ukuran aslinya."],
  ], ["Komponen disyaratkan 20 ± 0,1 mm dan terukur 20,08 mm. Bagaimana menilainya?","Masuk rentang 19,9–20,1 mm.","Pasti ditolak karena tidak tepat 20,00.","Harus dikalikan dua sesuai skala cetak.","Angka ukuran pada gambar dan toleransi menjadi acuan."]);
  build(10, 2, "Teknik Mesin", "Sifat bahan teknik", "Dasar-Dasar Teknik Mesin untuk SMK/MAK Kelas X", "dasar-dasar-teknik-mesin-untuk-smkmak-kelas-x", [
    ["Kekerasan","Ketahanan terhadap penetrasi atau gores pada kondisi uji tertentu","Contoh dibandingkan menurut hasil uji kekerasan."],
    ["Keuletan","Kemampuan berubah bentuk plastis sebelum patah","Sampel memanjang cukup banyak sebelum putus."],
    ["Massa jenis","Massa per satuan volume","Dua blok sevolume dibandingkan massanya."],
  ], ["Bahan paling keras dipilih otomatis untuk semua komponen lentur. Apa masalahnya?","Kekerasan saja tidak menjamin keuletan atau kesesuaian fungsi.","Bahan keras selalu paling ringan.","Semua sifat dapat ditebak dari warna.","Pemilihan perlu beberapa sifat sesuai tugas komponen."]);
  build(10, 1, "Teknik Logistik", "Aliran barang dan informasi", "Dasar-dasar Teknik Logistik untuk SMK/MAK Kelas X", "dasar-dasar-teknik-logistik-untuk-smkmak-kelas-x", [
    ["Arus barang","Perpindahan fisik produk","Karton meninggalkan gudang menuju toko."],
    ["Arus informasi","Pertukaran data yang mendukung perpindahan","Toko mengirim rincian jumlah pesanan."],
    ["Arus dana","Pergerakan pembayaran antar pihak","Pembeli melunasi tagihan pemasok."],
  ], ["Sistem mencatat pembayaran lunas. Apakah itu membuktikan barang sudah sampai?","Tidak; cocokkan dengan bukti pengiriman dan penerimaan.","Ya, uang lunas membuktikan lokasi fisik.","Ya, pesanan dan penerimaan selalu bersamaan.","Ketiga arus berkaitan tetapi waktunya dapat berbeda."]);
  build(10, 2, "Teknik Logistik", "Pencatatan stok", "Dasar-dasar Teknik Logistik untuk SMK/MAK Kelas X", "dasar-dasar-teknik-logistik-untuk-smkmak-kelas-x", [
    ["Saldo awal","Persediaan pada awal periode","Gudang membuka minggu dengan 40 dus."],
    ["Barang masuk","Penambahan persediaan yang diterima","Kiriman 12 dus diterima dari pabrik."],
    ["Barang keluar","Pengurangan persediaan karena disalurkan","Toko menerima 9 dus dari gudang."],
  ], ["Stok awal 40, masuk 12, keluar 9. Hitung saldo tanpa penyesuaian lain.","43 dus","61 dus","37 dus","40 + 12 − 9 = 43."]);
  build(10, 1, "Seni Rupa", "Unsur dan pengorganisasian rupa", "Dasar - dasar Seni Rupa untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Seni-Rupa-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Garis","Jejak visual yang membentang antara titik","Deret goresan mengarahkan mata menuju objek."],
    ["Tekstur","Kesan permukaan suatu unsur","Bidang terlihat kasar seperti anyaman."],
    ["Keseimbangan","Pengaturan bobot visual antarbagian","Satu bentuk besar diimbangi beberapa bentuk kecil."],
  ], ["Komposisi kurang seimbang meski jumlah objek kiri dan kanan sama. Mengapa?","Ukuran, kontras dan posisi turut memengaruhi bobot visual.","Jumlah yang sama selalu menjamin keseimbangan.","Keseimbangan hanya ditentukan harga alat.","Bobot visual tidak diukur dengan jumlah objek semata."]);
  build(10, 2, "Seni Rupa", "Menggambar bentuk dan ruang", "Dasar-Dasar Seni Rupa untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-seni-rupa-untuk-smkmak-kelas-x-semester-2", [
    ["Kontur","Batas luar bentuk","Tepi teko digambar dengan garis menyatu."],
    ["Arsiran","Goresan pembentuk perbedaan nilai gelap terang","Garis dirapatkan pada sisi bayangan."],
    ["Perspektif","Cara menyajikan ruang menurut sudut pandang","Garis jalan pada gambar mengarah ke titik hilang."],
  ], ["Teko terlihat datar meski konturnya sesuai. Apa revisi terarah?","Amati sumber cahaya dan bangun gradasi nilai pada bentuk.","Pertebal semua garis dengan ketebalan identik saja.","Beri ukuran angka tanpa melihat cahaya.","Pola gelap terang membantu menampilkan volume."]);
  build(10, 1, "Seni Pertunjukan", "Unsur produksi pertunjukan", "Dasar-Dasar Seni Pertunjukan untuk SMK/MAK Kelas X", "dasar-dasar-seni-pertunjukan-untuk-smkmak-kelas-x", [
    ["Pemeran","Pelaku yang membawakan peran","Seorang siswa memerankan pedagang dalam adegan."],
    ["Penata panggung","Pengelola susunan ruang pentas","Tim menentukan letak meja dan jalur pemain."],
    ["Penata suara","Pengelola bunyi yang terdengar penonton","Mikrofon dan musik pengiring diperiksa sebelum latihan."],
  ], ["Pemain belakang tidak terlihat karena papan latar menutupi jalur. Siapa perlu berkoordinasi?","Penata panggung dan pengarah gerak pemain.","Penata suara saja tanpa melihat ruang.","Petugas tiket saja.","Masalah melibatkan posisi unsur dan pemain."]);
  build(10, 2, "Seni Pertunjukan", "Pertunjukan dan penonton", "Dasar-Dasar Seni Pertunjukan untuk SMK/MAK Kelas X", "dasar-dasar-seni-pertunjukan-untuk-smkmak-kelas-x", [
    ["Segmentasi penonton","Pemilihan kelompok penonton dengan kebutuhan tertentu","Program menarget keluarga yang berkunjung pada akhir pekan."],
    ["Durasi sajian","Lama keseluruhan pertunjukan","Pengelola menyediakan slot 30 menit."],
    ["Evaluasi penonton","Pengumpulan tanggapan setelah pertunjukan","Panitia mencatat bagian yang sulit dipahami pengunjung."],
  ], ["Empat adegan masing-masing 8 menit tanpa jeda direncanakan pada slot 30 menit. Apa keputusan?","Pangkas setidaknya dua menit atau sepakati tambahan waktu.","Jadwal sudah cukup.","Tambah jeda panjang tanpa revisi.","Empat dikali delapan sama dengan 32 menit."]);
  build(10, 1, "Desain dan Produksi Kriya", "Dari inspirasi ke rancangan", "Dasar-Dasar Desain dan Produksi Kriya untuk SMK/MAK Kelas X", "dasar-dasar-desain-dan-produksi-kriya-untuk-smkmak-kelas-x", [
    ["Inspirasi","Sumber gagasan awal","Pembuat mengamati lengkung daun lokal."],
    ["Stilisasi","Pengolahan bentuk menjadi ragam hias","Daun disederhanakan menjadi bentuk berulang."],
    ["Purwarupa","Model awal untuk menguji rancangan","Bentuk wadah dicoba sebelum diproduksi banyak."],
  ], ["Motif disukai, tetapi wadah contoh tak dapat menutup rapat. Apa perbaikan utama?","Uji dan revisi hubungan tutup dan badan.","Ganti cerita asal motif saja.","Langsung produksi semua pesanan.","Penerimaan visual tidak menyelesaikan kelemahan fungsi."]);
  build(10, 2, "Desain dan Produksi Kriya", "Menilai kelayakan produk", "Dasar-Dasar Desain dan Produksi Kriya untuk SMK/MAK Kelas X", "dasar-dasar-desain-dan-produksi-kriya-untuk-smkmak-kelas-x", [
    ["Biaya bahan","Pengeluaran untuk bahan produk","Rotan yang digunakan tercatat Rp30.000."],
    ["Biaya kemasan","Pengeluaran pembungkus dan pelindung","Kotak pengaman dibeli Rp5.000."],
    ["Biaya tenaga","Nilai pekerjaan yang diperlukan menghasilkan produk","Pembuat mencatat waktu pengerjaan dan imbalannya."],
  ], ["Bahan Rp30.000, kemasan Rp5.000, tenaga Rp15.000. Berapa total tiga pos tersebut?","Rp50.000","Rp35.000","Rp45.000","Ketiga komponen harus dijumlahkan."]);
  build(10, 1, "Usaha Pertanian Terpadu", "Hubungan antarunit usaha", "Dasar-Dasar Usaha Pertanian Terpadu untuk SMK/MAK Kelas X", "dasar-dasar-usaha-pertanian-terpadu-untuk-smkmak-kelas-x", [
    ["Integrasi","Penghubungan beberapa kegiatan produksi agar saling mendukung","Pengelola menghubungkan usaha tanaman dengan pengolahan sisa organik."],
    ["Masukan usaha","Sumber daya yang diperlukan suatu unit","Benih dan media masuk ke unit persemaian."],
    ["Hasil samping","Keluaran tambahan selain hasil utama","Sisa tanaman dicatat setelah panen produk utama."],
  ], ["Manajer menyatakan semua hasil samping pasti langsung cocok digunakan unit lain. Apa yang harus diperiksa?","Kesesuaian mutu, kebutuhan, dan penanganan sebelum pemanfaatan.","Kesamaan warna bahan saja.","Nilai jual produk utama saja.","Keterhubungan tidak otomatis menjamin kelayakan bahan."]);
  build(10, 2, "Usaha Pertanian Terpadu", "Catatan hasil dan pengiriman", "Dasar-Dasar Usaha Pertanian Terpadu untuk SMK/MAK Kelas X", "dasar-dasar-usaha-pertanian-terpadu-untuk-smkmak-kelas-x", [
    ["Panen","Pengambilan hasil yang siap dari tempat produksi","Sayuran siap dipetik menurut kriteria usaha."],
    ["Sortasi","Pemisahan hasil menurut keadaan atau kriteria","Produk rusak dipisahkan dari kondisi baik."],
    ["Distribusi","Penyaluran hasil ke pengguna atau pembeli","Keranjang diberi jadwal pengiriman ke pasar."],
  ], ["Hasil panen 50 kg, 4 kg dipisahkan dan 3 kg dipakai sebagai contoh. Berapa sisa untuk dikirim?","43 kg","46 kg","57 kg","50 − 4 − 3 = 43."]);
  build(10, 1, "Teknik Perawatan Gedung", "Strategi perawatan aset", "Dasar-Dasar Teknik Perawatan Gedung, untuk SMK/MAK Kelas X", "dasar-dasar-teknik-perawatan-gedung-untuk-smkmak-kelas-x", [
    ["Preventif","Perawatan terencana sebelum gangguan terjadi","Saluran diperiksa sesuai jadwal sebelum musim hujan."],
    ["Korektif","Penanganan setelah ditemukan gangguan","Petugas berwenang memperbaiki engsel rusak."],
    ["Inventaris aset","Daftar komponen yang harus dikelola","Setiap ruang memiliki kode pintu dan perlengkapannya."],
  ], ["Biaya korektif turun setelah program preventif, tetapi luas gedung terlayani juga berkurang. Bagaimana mengevaluasi?","Bandingkan biaya dan gangguan terhadap cakupan aset yang sebanding.","Simpulkan seluruh penurunan pasti akibat program.","Bandingkan ukuran huruf pada laporan.","Cakupan aset turut mengubah total biaya."]);
  build(10, 2, "Teknik Perawatan Gedung", "Mengelola temuan penghuni", "Dasar-Dasar Teknik Perawatan Gedung, untuk SMK/MAK Kelas X", "dasar-dasar-teknik-perawatan-gedung-untuk-smkmak-kelas-x", [
    ["Keluhan pengguna","Informasi masalah dari penghuni","Penyewa melaporkan pintu sulit dibuka."],
    ["Pemeriksaan kondisi","Verifikasi keadaan komponen","Petugas mencocokkan laporan dengan kondisi lapangan."],
    ["Penutupan tiket","Penyelesaian administrasi sesudah hasil diverifikasi","Sistem mencatat perbaikan diterima setelah pengujian fungsi."],
  ], ["Tiket ditutup ketika suku cadang dipesan tetapi fungsi belum pulih. Apa koreksinya?","Tetap tandai sebagai sedang ditangani sampai fungsi dan hasil diperiksa.","Nyatakan selesai karena biaya sudah keluar.","Hapus komponen dari inventaris.","Pemesanan bukan bukti pemulihan fungsi."]);
  build(10, 1, "Teknik Konstruksi Kapal", "Perencanaan pembuatan kapal", "Dasar - dasar Teknik Konstruksi Kapal untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Teknik-Konstruksi-Kapal-Untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Kebutuhan operasi","Tujuan penggunaan yang harus dilayani rancangan","Pemilik menjelaskan jenis muatan dan layanan yang direncanakan."],
    ["Desain awal","Rancangan pendahuluan untuk menilai alternatif","Tim membandingkan beberapa bentuk lambung."],
    ["Rencana produksi","Pengaturan urutan dan sumber daya pembuatan","Galangan menetapkan jadwal dan kebutuhan material."],
  ], ["Jenis muatan berubah setelah desain awal disetujui. Apa yang harus dievaluasi?","Pengaruh kebutuhan baru pada desain dan rencana produksi.","Nama kapal saja.","Cat akhir tanpa memeriksa fungsi.","Perubahan kebutuhan dapat mengubah persyaratan rancangan."]);
  build(10, 2, "Teknik Konstruksi Kapal", "Membaca gambar dan revisi", "Dasar-Dasar Teknik Konstruksi Kapal untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-teknik-konstruksi-kapal-untuk-smkmak-kelas-x-semester-2", [
    ["Garis tengah","Acuan memanjang di tengah kapal","Gambar kiri dan kanan lambung dibandingkan terhadap satu garis."],
    ["Penampang","Irisan yang menunjukkan bentuk pada posisi tertentu","Perancang melihat bentuk melintang di satu stasiun."],
    ["Nomor revisi","Penanda perubahan versi dokumen","Gambar A-03 diperbarui menjadi A-04 dalam daftar resmi."],
  ], ["Pekerja memegang dua gambar dengan ukuran berbeda. Bagaimana menentukan acuan?","Cek revisi yang berlaku dan konfirmasi pengendalian dokumen.","Gunakan yang dicetak paling besar.","Rata-ratakan dua angka tanpa persetujuan.","Versi resmi menentukan persyaratan yang berlaku."]);
  build(10, 1, "Kimia Analisis", "Pertanyaan analitis dan bukti", "Dasar-Dasar Kimia Analisis untuk SMK/MAK Kelas X", "dasar-dasar-kimia-analisis-untuk-smkmak-kelas-x", [
    ["Analisis kualitatif","Penentuan jenis komponen","Laboratorium ditanya apakah suatu komponen terdapat pada produk."],
    ["Analisis kuantitatif","Pengukuran jumlah atau kadar komponen","Pelanggan membutuhkan angka kadar air."],
    ["Sampel representatif","Contoh yang mewakili bahan yang dinilai","Contoh diambil menurut rancangan yang mencakup beberapa bagian lot."],
  ], ["Satu sampel hanya dari permukaan dipakai mewakili lot berlapis berbeda. Apa kelemahannya?","Keterwakilan bagian lain tidak terjamin.","Semua hasil angka pasti nol.","Perlu mempercantik label saja.","Mutu kesimpulan bergantung pada cara mengambil contoh."]);
  build(10, 2, "Kimia Analisis", "Menafsirkan data hasil uji", "Dasar-Dasar Kimia Analisis untuk SMK/MAK Kelas X", "dasar-dasar-kimia-analisis-untuk-smkmak-kelas-x", [
    ["Blanko","Pembanding untuk mengamati kontribusi latar dalam pengujian","Tim mencatat sinyal latar dalam kondisi pembanding."],
    ["Ulangan","Pengukuran berulang pada kondisi ditetapkan","Contoh sama diukur tiga kali."],
    ["Acuan","Bahan atau nilai pembanding yang diketahui","Alat diperiksa terhadap nilai standar."],
  ], ["Tiga hasil berdekatan tetapi standar terbaca jauh dari nilai acuan. Kesimpulan mana wajar?","Presisi tampak baik, akurasi perlu diperiksa.","Kedekatan hasil pasti membuktikan akurasi.","Nilai standar dapat diabaikan.","Kesesuaian antarulangan berbeda dari kesesuaian dengan acuan."]);
  build(10, 1, "Desain Pemodelan dan Informasi Bangunan", "Mengelola model bangunan", "Dasar-Dasar Desain Pemodelan dan Informasi Bangunan untuk SMK/MAK Kelas X", "dasar-dasar-desain-pemodelan-dan-informasi-bangunan-untuk-smkmak-kelas-x", [
    ["Model geometris","Representasi bentuk dan ukuran","Model menampilkan posisi serta dimensi pintu."],
    ["Atribut","Informasi nongeometris yang melekat pada unsur","Jenis bahan dan kode pintu tercatat dalam objek."],
    ["Koordinasi disiplin","Penyelarasan rancangan lintas bidang","Model arsitektur diperiksa bersama model utilitas."],
  ], ["Dua pintu tampak sama di layar tetapi kelas material berbeda. Apa yang harus dibandingkan?","Atribut spesifikasi masing-masing objek.","Warna latar layar saja.","Besar berkas proyek saja.","Geometri sama tidak memastikan atribut material sama."]);
  build(10, 2, "Desain Pemodelan dan Informasi Bangunan", "Rancangan hijau dan pilihan material", "Dasar-Dasar Desain Pemodelan dan Informasi Bangunan untuk SMK/MAK Kelas X", "dasar-dasar-desain-pemodelan-dan-informasi-bangunan-untuk-smkmak-kelas-x", [
    ["Pencahayaan alami","Pemanfaatan cahaya siang dalam ruang","Perencana menilai arah dan ukuran bukaan."],
    ["Daur hidup bahan","Rangkaian dampak sejak bahan diperoleh hingga akhir pemakaian","Tim mempertimbangkan asal, keawetan, dan limbah material."],
    ["Pemeliharaan","Upaya mempertahankan fungsi saat digunakan","Akses perawatan direncanakan sejak tahap desain."],
  ], ["Bahan termurah harus diganti sering. Apa perbandingan yang lebih adil?","Bandingkan biaya dan dampak selama masa pakai yang setara.","Bandingkan harga beli saja.","Pilih menurut nama produk terpanjang.","Biaya awal tidak mewakili seluruh masa penggunaan."]);
  build(10, 1, "Teknik Energi Terbarukan", "Memilih sumber sesuai lokasi", "Dasar-Dasar Teknik Energi Terbarukan untuk SMK/MAK Kelas X", "dasar-dasar-teknik-energi-terbarukan-untuk-smkmak-kelas-x", [
    ["Energi surya","Energi dari radiasi matahari","Potensi lokasi dikaji memakai catatan penyinaran."],
    ["Energi angin","Energi dari gerak udara","Tim menilai pola angin pada lokasi usulan."],
    ["Energi hidro","Energi yang diperoleh dari aliran atau beda tinggi air","Potensi aliran sungai dinilai menurut musim."],
  ], ["Lokasi mendapat cahaya banyak tetapi tertutup bayangan pada jam beban tertinggi. Apa yang harus dikaji?","Profil produksi dan kebutuhan menurut waktu.","Hanya banyaknya hari cerah nasional.","Warna panel yang disukai warga.","Kesesuaian waktu memengaruhi manfaat pasokan."]);
  build(10, 2, "Teknik Energi Terbarukan", "Menilai konversi energi", "Dasar-Dasar Teknik Energi Terbarukan untuk SMK/MAK Kelas X", "dasar-dasar-teknik-energi-terbarukan-untuk-smkmak-kelas-x", [
    ["Energi masuk","Energi yang diterima sistem","Model menerima 100 satuan energi selama pengujian."],
    ["Energi berguna","Keluaran yang dimanfaatkan untuk tujuan sistem","Dari uji itu 65 satuan tercatat sebagai keluaran yang diinginkan."],
    ["Efisiensi","Perbandingan energi berguna dengan energi masuk","Teknisi menyajikan hasil konversi dalam persen."],
  ], ["Perangkat A memberikan 65 dari 100 satuan. B memberikan 80 dari 160 satuan. Mana lebih efisien?","A, karena 65% lebih besar daripada 50%.","B, karena 80 selalu lebih efisien daripada 65.","Keduanya sama karena sama-sama menghasilkan energi.","Bandingkan rasio keluaran berguna terhadap masukan."]);
  build(10, 1, "Agribisnis Ternak", "Catatan unit usaha peternakan", "Dasar-Dasar Agribisnis Ternak untuk SMK/MAK Kelas X", "dasar-dasar-agribisnis-ternak-untuk-smkmak-kelas-x", [
    ["Populasi","Jumlah ternak dalam kelompok","Unit mencatat 100 ekor pada awal pekan."],
    ["Konsumsi pakan","Jumlah pakan yang digunakan dalam periode","Gudang mencatat jumlah pakan yang benar-benar digunakan."],
    ["Biaya produksi","Pengeluaran untuk menjalankan usaha","Laporan memuat bahan, tenaga, dan biaya terkait."],
  ], ["Dua kandang memakai jumlah pakan sama, tetapi populasinya berbeda. Data apa yang membantu perbandingan?","Konsumsi per ekor pada periode yang sebanding.","Warna wadah pakan.","Jumlah pakan total saja.","Jumlah ternak dan waktu memengaruhi interpretasi."]);
  build(10, 2, "Agribisnis Ternak", "Mutu dan penanganan produk", "Dasar-Dasar Agribisnis Ternak untuk SMK/MAK Kelas X", "dasar-dasar-agribisnis-ternak-untuk-smkmak-kelas-x", [
    ["Pengumpulan","Penghimpunan hasil dari unit produksi","Telur dikumpulkan dari beberapa unit."],
    ["Sortasi","Pemisahan produk menurut kondisi","Telur retak dipisahkan dari telur utuh."],
    ["Pelabelan lot","Pemberian penanda asal kelompok produk","Kemasan ditautkan pada tanggal dan unit asal."],
  ], ["Keluhan berasal dari satu lot, tetapi semua kemasan tidak memiliki kode. Apa akibatnya?","Penelusuran kelompok yang terdampak menjadi sulit.","Mutu semua produk otomatis sama.","Kode cukup diganti dengan warna seragam.","Identitas lot menghubungkan produk dengan riwayatnya."]);
  build(10, 1, "Agribisnis Tanaman", "Faktor produksi kebun", "Dasar-Dasar Agribisnis Tanaman untuk SMK/MAK Kelas X", "dasar-dasar-agribisnis-tanaman-untuk-smkmak-kelas-x", [
    ["Lahan","Ruang fisik tempat produksi tanaman","Pengelola memetakan luas petak tersedia."],
    ["Tenaga kerja","Curahan pekerjaan manusia dalam produksi","Tim menghitung orang dan jam kegiatan."],
    ["Modal","Sumber daya pembiayaan atau sarana usaha","Anggaran digunakan membeli benih dan peralatan."],
  ], ["Produksi kebun meningkat saat luas lahan menjadi dua kali. Apakah produktivitas per luas pasti naik?","Belum; bandingkan hasil dibagi luas masing-masing periode.","Ya, asal produksi total naik.","Tidak mungkin dihitung walau luas dan hasil ada.","Total produksi dan hasil per luas berbeda."]);
  build(10, 2, "Agribisnis Tanaman", "Membandingkan hasil panen", "Dasar-Dasar Agribisnis Tanaman untuk SMK/MAK Kelas X", "dasar-dasar-agribisnis-tanaman-untuk-smkmak-kelas-x", [
    ["Produktivitas lahan","Hasil per satuan luas","Petak menghasilkan 300 kg pada 100 meter persegi."],
    ["Susut hasil","Pengurangan jumlah produk selama penanganan","Berat siap jual lebih kecil setelah bagian rusak dipisahkan."],
    ["Harga jual","Nilai penjualan per satuan barang","Pembeli membayar Rp4.000 per kilogram."],
  ], ["Panen 100 kg dan 5 kg tak layak jual. Berapa penerimaan jika sisanya laku Rp4.000 per kg?","Rp380.000","Rp400.000","Rp420.000","95 kg × Rp4.000 = Rp380.000."]);
  build(10, 1, "Pengembangan Perangkat Lunak dan Gim", "Kebutuhan, desain, dan pengujian", "Dasar-Dasar Pengembangan Perangkat Lunak dan Gim untuk SMK/MAK Kelas X", "dasar-dasar-pengembangan-perangkat-lunak-dan-gim-untuk-smkmak-kelas-x", [
    ["Kebutuhan pengguna","Kemampuan yang diperlukan pemakai","Petugas meminta aplikasi dapat mencari buku dari judul."],
    ["Rancangan antarmuka","Susunan kontrol dan tampilan aplikasi","Tim mencoba dua posisi kotak pencarian."],
    ["Kriteria penerimaan","Syarat yang dapat dipakai memutuskan fitur sesuai","Masukan judul yang tersedia harus menampilkan data buku terkait."],
  ], ["Aplikasi terlihat menarik tetapi judul yang ada selalu dilaporkan kosong. Evaluasi mana tepat?","Kriteria fungsi pencarian belum terpenuhi.","Tampilan menarik membuktikan fitur berfungsi.","Ganti semua warna sebelum menguji data.","Hasil perlu diuji terhadap kebutuhan yang dinyatakan."]);
  build(10, 2, "Pengembangan Perangkat Lunak dan Gim", "Membaca alur program", "Dasar-Dasar Pengembangan Perangkat Lunak dan Gim untuk SMK/MAK Kelas X", "dasar-dasar-pengembangan-perangkat-lunak-dan-gim-untuk-smkmak-kelas-x", [
    ["Variabel","Penyimpan nilai yang dapat berubah","Skor dimulai dari nol dan diperbarui."],
    ["Percabangan","Pemilihan langkah berdasarkan syarat","Poin ditambah hanya untuk jawaban benar."],
    ["Perulangan","Pelaksanaan blok beberapa kali","Program meninjau setiap jawaban dalam daftar."],
  ], ["Skor awal 2, setiap jawaban benar menambah 3. Dari empat jawaban, tiga benar. Berapa skor akhir?","11","14","9","2 + 3 × 3 = 11."]);
  build(10, 1, "Teknik Perminyakan", "Rangkaian industri energi", "Dasar-Dasar Teknik Perminyakan untuk SMK/MAK Kelas X", "dasar-dasar-teknik-perminyakan-untuk-smkmak-kelas-x", [
    ["Eksplorasi","Pengumpulan informasi untuk menilai potensi sumber daya","Siswa menelaah peta sebaran formasi pada kajian awal."],
    ["Produksi","Tahap menghasilkan sumber daya dari lapangan yang telah dikembangkan","Laporan mencatat jumlah hasil produksi lapangan."],
    ["Pengolahan","Tahap mengubah bahan mentah menjadi produk sesuai kebutuhan","Dokumen membedakan bahan masuk dan produk kilang."],
  ], ["Peta kajian awal dipakai untuk mengklaim jumlah produksi tahunan pasti. Apa kelemahannya?","Potensi awal tidak sama dengan keluaran produksi yang dibuktikan.","Semua peta otomatis menjamin hasil produksi.","Produksi tahunan dapat dibaca dari warna sampul.","Tahap eksplorasi dan produksi menjawab pertanyaan berlainan."]);
  build(10, 2, "Teknik Perminyakan", "Dokumentasi lingkungan industri", "Dasar-Dasar Teknik Perminyakan untuk SMK/MAK Kelas X", "dasar-dasar-teknik-perminyakan-untuk-smkmak-kelas-x", [
    ["Data dasar","Kondisi pembanding sebelum kegiatan","Tim menyusun catatan lingkungan sebelum proyek dimulai."],
    ["Pemantauan","Pengukuran berkala untuk membaca perubahan","Indikator lingkungan diperiksa di titik dan waktu tercatat."],
    ["Pelaporan","Penyampaian hasil dengan konteks dan bukti","Dokumen menyertakan lokasi, waktu, dan metode."],
  ], ["Data sebelum proyek diambil musim kemarau, data berikut pada puncak hujan. Bagaimana menafsirkan perbedaan?","Pertimbangkan pengaruh musim dan cari pembanding sepadan.","Semua perubahan pasti berasal dari proyek.","Perbedaan musim tidak pernah relevan.","Kondisi pengamatan lain dapat memengaruhi hasil."]);
  build(10, 1, "Agribisnis Perikanan", "Jenis usaha dan rantai nilai", "Dasar-Dasar Agribisnis Perikanan untuk SMK/MAK Kelas X", "dasar-dasar-agribisnis-perikanan-untuk-smkmak-kelas-x", [
    ["Pembenihan","Kegiatan menghasilkan benih untuk pembesaran","Unit memasok benih ikan ke petani kolam."],
    ["Pembesaran","Pemeliharaan ikan sampai ukuran tujuan usaha","Ikan dipelihara hingga memenuhi ukuran pasar."],
    ["Pemasaran","Kegiatan menghubungkan produk dengan pembeli","Tim menyusun penawaran untuk pelanggan hasil ikan."],
  ], ["Pembeli meminta ikan konsumsi dengan ukuran tertentu. Data apa relevan bagi unit pembesaran?","Sebaran ukuran hasil dan permintaan pasar.","Jumlah huruf pada merek pakan saja.","Warna karcis angkut.","Ukuran komoditas menentukan kesesuaian dengan pesanan."]);
  build(10, 2, "Agribisnis Perikanan", "Menghitung hasil dan penjualan", "Dasar-Dasar Agribisnis Perikanan untuk SMK/MAK Kelas X", "dasar-dasar-agribisnis-perikanan-untuk-smkmak-kelas-x", [
    ["Bobot total","Jumlah massa seluruh hasil","Keranjang berisi 30 kg ikan bersih."],
    ["Bobot rata-rata","Total bobot dibagi jumlah individu","Dua puluh ikan berbobot total 10 kg."],
    ["Nilai penjualan","Jumlah terjual dikalikan harga satuan","Penjual mencatat transaksi menurut kilogram dan harga per kg."],
  ], ["Harga Rp24.000/kg, bobot terjual 12,5 kg. Berapa nilai penjualan sebelum biaya?","Rp300.000","Rp288.000","Rp312.500","12,5 × Rp24.000 = Rp300.000."]);
  build(10, 1, "Perhotelan", "Koordinasi layanan tamu", "Dasar-Dasar Perhotelan untuk SMK/MAK Kelas X", "dasar-dasar-perhotelan-untuk-smkmak-kelas-x", [
    ["Reservasi","Pencatatan pemesanan sebelum kedatangan","Tamu memesan kamar dua malam melalui kanal resmi."],
    ["Front office","Bagian penerima dan pengelola informasi kedatangan tamu","Petugas mencocokkan data tamu dan reservasi saat tiba."],
    ["Housekeeping","Bagian pengelola kebersihan dan kesiapan kamar","Status kamar diperbarui sesudah diperiksa."],
  ], ["Reservasi tercatat tetapi kamar belum selesai dibersihkan. Apa komunikasi yang tepat?","Koordinasikan status dengan housekeeping dan beri informasi waktu yang jujur kepada tamu.","Janji kamar siap tanpa pemeriksaan.","Ubah nama pemesan agar sistem tampak lancar.","Pesanan dan kesiapan fisik kamar adalah status berbeda."]);
  build(10, 2, "Perhotelan", "Mutu layanan dan keberlanjutan", "Dasar-Dasar Perhotelan untuk SMK/MAK Kelas X", "dasar-dasar-perhotelan-untuk-smkmak-kelas-x", [
    ["Keluhan tamu","Ungkapan pengalaman yang tidak memenuhi harapan","Tamu melaporkan kamar berbeda dari yang disepakati."],
    ["Tindak lanjut layanan","Penanganan dan konfirmasi penyelesaian keluhan","Petugas mengecek apakah solusi yang disetujui telah terlaksana."],
    ["Penghematan sumber daya","Pemakaian air atau energi secara efisien","Hotel menilai konsumsi air per kamar terisi."],
  ], ["Air bulanan berkurang setengah ketika kamar terisi juga berkurang setengah. Apakah efisiensi per kamar membaik?","Belum terbukti; rasio air per kamar tetap jika faktor lain sama.","Pasti membaik dua kali lipat.","Pasti menjadi nol.","Perbandingan perlu mempertimbangkan tingkat hunian."]);
  build(10, 1, "Teknik Pengelasan dan Fabrikasi Logam", "Membaca pesanan fabrikasi", "Dasar-Dasar Teknik Pengelasan dan Fabrikasi Logam untuk SMK/MAK Kelas X", "dasar-dasar-teknik-pengelasan-dan-fabrikasi-logam-untuk-smkmak-kelas-x", [
    ["Material","Bahan yang disyaratkan rancangan","Spesifikasi menetapkan jenis lembar logam."],
    ["Dimensi","Ukuran geometris komponen","Gambar memuat panjang dan ketebalan panel."],
    ["Jumlah komponen","Banyak bagian yang diperlukan","Daftar bahan memuat empat penyangga identik."],
  ], ["Bahan tersedia setebal 2 mm tetapi gambar mensyaratkan 3 mm. Apa langkah tepat?","Tandai ketidaksesuaian dan minta keputusan pihak berwenang.","Ganti tanpa mencatat karena tampaknya serupa.","Hapus angka ketebalan pada gambar.","Perubahan material dapat memengaruhi fungsi dan penerimaan."]);
  build(10, 2, "Teknik Pengelasan dan Fabrikasi Logam", "Pelaporan pemeriksaan hasil", "Dasar-Dasar Teknik Pengelasan dan Fabrikasi Logam untuk SMK/MAK Kelas X", "dasar-dasar-teknik-pengelasan-dan-fabrikasi-logam-untuk-smkmak-kelas-x", [
    ["Kriteria penerimaan","Syarat mutu menurut dokumen","Pemeriksa membaca toleransi ukuran rangka."],
    ["Inspeksi visual","Pengamatan kondisi permukaan yang terlihat","Petugas mencatat posisi ketidakteraturan permukaan."],
    ["Rekaman hasil","Dokumentasi hasil pemeriksaan","Laporan memuat identitas bagian dan waktu pemeriksaan."],
  ], ["Permukaan terlihat rapi. Apakah itu cukup membuktikan semua persyaratan mutu?","Belum; nilai kriteria lain dan metode pemeriksaan yang disyaratkan.","Ya, tampilan menggantikan semua pemeriksaan.","Ya, jika foto dibuat lebih terang.","Inspeksi visual memiliki lingkup terbatas."]);
  build(10, 1, "Pekerjaan Sosial", "Komunikasi awal layanan sosial", "Dasar-Dasar Pekerjaan Sosial untuk SMK/MAK Kelas X", "dasar-dasar-pekerjaan-sosial-untuk-smkmak-kelas-x", [
    ["Pertanyaan terbuka","Pertanyaan yang memberi ruang menjelaskan pengalaman","Petugas bertanya apa kesulitan yang paling dirasakan."],
    ["Parafrasa","Menyampaikan kembali inti pesan dengan kata lain","Petugas menyebut ulang inti cerita lalu meminta koreksi."],
    ["Empati","Upaya memahami pengalaman dari sudut pandang orang lain","Pendamping mengakui kesulitan yang dirasakan tanpa menghakimi."],
  ], ["Petugas menyimpulkan kebutuhan utama sebelum mendengar penjelasan warga. Apa perbaikannya?","Gali pengalaman dengan pertanyaan terbuka dan periksa pemahaman.","Tentukan kebutuhan dari penampilan saja.","Anggap semua warga memiliki masalah yang sama.","Keterangan langsung membantu menghindari asumsi."]);
  build(10, 2, "Pekerjaan Sosial", "Perencanaan dan evaluasi dukungan", "Dasar-Dasar Pekerjaan Sosial untuk SMK/MAK Kelas X", "dasar-dasar-pekerjaan-sosial-untuk-smkmak-kelas-x", [
    ["Asesmen kebutuhan","Pengenalan kebutuhan serta kekuatan individu atau kelompok","Pendamping memetakan kendala akses dan dukungan keluarga."],
    ["Rencana layanan","Kesepakatan tujuan dan langkah dukungan","Warga dan petugas menyusun target serta jadwal tindak lanjut."],
    ["Evaluasi hasil","Peninjauan perubahan terhadap tujuan","Tim membandingkan pencapaian dengan keadaan awal."],
  ], ["Jumlah pertemuan meningkat, tetapi tujuan pengguna belum diperiksa. Kesimpulan mana tepat?","Aktivitas bertambah; hasil layanan masih perlu dinilai.","Banyak pertemuan otomatis membuktikan tujuan tercapai.","Tujuan pengguna tidak relevan sesudah kegiatan dimulai.","Masukan dan kegiatan berbeda dari hasil."]);
  build(10, 1, "Kehutanan", "Manfaat dan pengelolaan hutan", "Dasar-Dasar Kehutanan untuk SMK/MAK Kelas X", "dasar-dasar-kehutanan-untuk-smkmak-kelas-x", [
    ["Hasil kayu","Hasil hutan yang berasal dari bagian kayu","Laporan usaha mencatat volume kayu legal."],
    ["Hasil bukan kayu","Hasil hutan selain kayu","Koperasi mencatat rotan dan madu hutan."],
    ["Jasa lingkungan","Manfaat fungsi ekosistem bagi kehidupan","Daerah aliran sungai mendapat manfaat pengaturan air dari tutupan hutan."],
  ], ["Nilai hutan dihitung hanya dari penjualan kayu. Apa yang terlewat?","Hasil nonkayu dan manfaat ekosistem yang tak selalu dijual.","Seluruh nilai ekonomi sudah pasti tercakup.","Jumlah pohon menjadi tidak perlu diketahui.","Hutan memberi beragam fungsi dan hasil."]);
  build(10, 2, "Kehutanan", "Informasi untuk konservasi", "Dasar-Dasar Kehutanan untuk SMK/MAK Kelas X", "dasar-dasar-kehutanan-untuk-smkmak-kelas-x", [
    ["Inventarisasi","Pendataan jenis dan kondisi sumber daya","Tim mencatat jenis pohon pada petak contoh."],
    ["Pemantauan","Pengulangan pengamatan untuk melihat perubahan","Petak yang sama diperiksa pada beberapa periode."],
    ["Rehabilitasi","Upaya memulihkan fungsi lahan atau ekosistem","Program mengupayakan pemulihan area yang rusak."],
  ], ["Dua survei petak berbeda memberi jumlah pohon berbeda. Apakah hutan pasti mengalami penurunan?","Belum; bandingkan petak atau rancangan sampel yang sepadan.","Pasti karena seluruh lokasi identik.","Pasti karena urutan tanggal cukup sebagai bukti.","Perbedaan lokasi dapat menjelaskan perbedaan data."]);
  build(10, 1, "Kecantikan dan Spa", "Konsultasi dan pelayanan", "Dasar-Dasar Kecantikan dan Spa untuk SMK/MAK Kelas X", "dasar-dasar-kecantikan-dan-spa-untuk-smkmak-kelas-x", [
    ["Konsultasi","Percakapan untuk memahami kebutuhan pengguna","Petugas menanyakan harapan dan batas kenyamanan pelanggan."],
    ["Persetujuan","Kesediaan setelah penjelasan dipahami","Pelanggan menyatakan pilihan sesudah mendapat gambaran layanan."],
    ["Privasi","Perlindungan ruang serta informasi pribadi","Petugas menutup akses bagi orang yang tidak berkepentingan."],
  ], ["Pelanggan belum memahami pilihan layanan tetapi jadwal padat. Apa keputusan profesional?","Jelaskan pilihan dan beri kesempatan bertanya sebelum melanjutkan.","Anggap diam selalu berarti setuju.","Sebarkan riwayat pelanggan agar antrean cepat.","Keputusan pengguna perlu didasarkan pada informasi."]);
  build(10, 2, "Kecantikan dan Spa", "Mutu ruang layanan", "Dasar-Dasar Kecantikan dan Spa untuk SMK/MAK Kelas X", "dasar-dasar-kecantikan-dan-spa-untuk-smkmak-kelas-x", [
    ["Higiene personal","Kebersihan diri petugas dalam pelayanan","Tim memastikan praktik kebersihan tangan sesuai prosedur."],
    ["Pemeliharaan alat","Perawatan untuk menjaga kondisi alat","Pengelola mencatat jadwal dan pemeriksaan peralatan."],
    ["Evaluasi pelanggan","Pengumpulan tanggapan atas pengalaman layanan","Survei menanyakan kenyamanan selama kunjungan."],
  ], ["Pelanggan menyebut permukaan meja kurang bersih meski hasil layanan disukai. Apa respons tepat?","Tindak lanjuti masalah kebersihan dan nilai aspek layanan secara terpisah.","Abaikan karena hasil akhir disukai.","Ubah pertanyaan survei agar keluhan hilang.","Kepuasan pada hasil tidak membatalkan temuan kebersihan."]);
  build(10, 1, "Nautika Kapal Penangkapan Ikan", "Dokumen usaha penangkapan", "Dasar-Dasar Nautika Kapal Penangkapan Ikan untuk SMK/MAK Kelas X", "dasar-dasar-nautika-kapal-penangkapan-ikan-untuk-smkmak-kelas-x", [
    ["Daerah penangkapan","Wilayah berlangsungnya kegiatan penangkapan","Catatan mencantumkan posisi suatu kegiatan."],
    ["Hasil tangkapan","Jenis atau jumlah hasil yang diperoleh","Rekap menyebut bobot dan kelompok ikan."],
    ["Upaya penangkapan","Ukuran usaha seperti waktu operasi","Catatan memuat jumlah jam operasi pada perjalanan."],
  ], ["Dua perjalanan menghasilkan bobot sama, tetapi yang kedua memerlukan dua kali waktu. Apa yang berubah?","Hasil per jam perjalanan kedua lebih rendah.","Bobot per jam sama karena bobot total sama.","Semua aspek ekosistem pasti membaik.","Perbandingan hasil perlu mempertimbangkan upaya."]);
  build(10, 2, "Nautika Kapal Penangkapan Ikan", "Perikanan yang bertanggung jawab", "Dasar-Dasar Nautika Kapal Penangkapan Ikan untuk SMK/MAK Kelas X", "dasar-dasar-nautika-kapal-penangkapan-ikan-untuk-smkmak-kelas-x", [
    ["Selektivitas","Kemampuan membatasi hasil pada sasaran tertentu","Kajian menilai proporsi hasil sesuai spesies dan ukuran target."],
    ["Tangkapan sampingan","Hasil tertangkap yang bukan sasaran","Laporan memisahkan kelompok non-target."],
    ["Kepatuhan area","Kesesuaian lokasi kegiatan dengan ketentuan","Tim memeriksa apakah operasi berlangsung di area yang diperbolehkan."],
  ], ["Bobot total naik karena tangkapan non-target bertambah. Apakah selektivitas otomatis membaik?","Tidak; bandingkan komposisi target dengan non-target.","Ya, semua kenaikan bobot berarti lebih selektif.","Area dan komposisi tidak relevan.","Selektivitas berkaitan dengan ketepatan sasaran."]);
  build(10, 1, "Nautika Kapal Niaga", "Pelayanan dan perjalanan kapal niaga", "Dasar-Dasar Nautika Kapal Niaga untuk SMK/MAK Kelas X", "dasar-dasar-nautika-kapal-niaga-untuk-smkmak-kelas-x", [
    ["Pelabuhan asal","Tempat dimulainya pengiriman","Dokumen mencatat muatan berangkat dari Tanjung Perak."],
    ["Pelabuhan tujuan","Tempat tujuan pengiriman","Penerima menunggu di pelabuhan yang telah disepakati."],
    ["Manifest","Daftar muatan atau orang menurut konteks dokumen","Petugas mencocokkan daftar muatan dengan dokumen kirim."],
  ], ["Tujuan benar tetapi jumlah peti berbeda dari dokumen. Apa langkah awal?","Cocokkan identitas muatan dan bukti pencatatan sebelum menutup pemeriksaan.","Nyatakan benar karena tujuan sudah sama.","Abaikan selisih jika warna peti sama.","Tujuan dan jumlah merupakan data berbeda."]);
  build(10, 2, "Nautika Kapal Niaga", "Orientasi bagian kapal", "Dasar-Dasar Nautika Kapal Niaga untuk SMK/MAK Kelas X", "dasar-dasar-nautika-kapal-niaga-untuk-smkmak-kelas-x", [
    ["Haluan","Bagian depan kapal","Petugas menunjuk ujung depan pada gambar kapal."],
    ["Buritan","Bagian belakang kapal","Gambar tampak samping memperlihatkan ujung belakang."],
    ["Geladak","Lantai atau tingkat mendatar kapal","Diagram menandai ruang kerja pada dek atas."],
  ], ["Dua laporan memakai kanan menurut pengamat yang saling berhadapan. Bagaimana menghindari salah lokasi?","Gunakan acuan arah kapal yang disepakati dan identitas lokasi.","Anggap kanan selalu sama bagi kedua orang.","Hilangkan keterangan lokasi seluruhnya.","Acuan tetap membantu komunikasi antarpetugas."]);
  build(10, 1, "Teknik Jaringan Komputer dan Telekomunikasi", "Media dan layanan jaringan", "Dasar-Dasar Teknik Jaringan Komputer dan Telekomunikasi untuk SMK/MAK Kelas X", "dasar-dasar-teknik-jaringan-komputer-dan-telekomunikasi-untuk-smkmak-kelas-x", [
    ["Kabel tembaga","Media yang menghantarkan sinyal listrik","Kabel pasangan berpilin menghubungkan perangkat di lab."],
    ["Serat optik","Media yang membawa informasi melalui cahaya","Tautan memakai inti serat untuk membawa pulsa optik."],
    ["Nirkabel","Koneksi melalui gelombang elektromagnetik tanpa kabel ke perangkat pengguna","Tablet terhubung melalui Wi-Fi."],
  ], ["Tablet tersambung Wi-Fi lokal tetapi situs luar tidak terjangkau. Simpulan mana tepat?","Koneksi lokal belum membuktikan jalur internet berfungsi.","Semua kabel serat di dunia pasti putus.","Tablet pasti tidak tersambung ke jaringan apa pun.","Jaringan lokal dan akses luar merupakan tahap berbeda."]);
  build(10, 2, "Teknik Jaringan Komputer dan Telekomunikasi", "Menilai mutu sambungan", "Dasar-Dasar Teknik Jaringan Komputer dan Telekomunikasi untuk SMK/MAK Kelas X", "dasar-dasar-teknik-jaringan-komputer-dan-telekomunikasi-untuk-smkmak-kelas-x", [
    ["Laju transfer","Banyak data yang berpindah per satuan waktu","Pengujian mencatat megabit per detik."],
    ["Latensi","Waktu tunda perpindahan informasi","Pengguna melihat jeda respons saat komunikasi dua arah."],
    ["Ketersediaan","Bagian waktu layanan dapat diakses","Laporan memuat lama gangguan dalam periode sebulan."],
  ], ["Unduhan cepat tetapi percakapan terasa tertunda. Metrik mana perlu dilihat selain laju?","Latensi dan variasi tunda.","Warna kabel akses.","Panjang nama layanan.","Pengalaman interaktif peka terhadap waktu tunda."]);
  build(10, 1, "Projek IPAS", "Merancang pengamatan lingkungan", "Projek IPAS untuk SMK/MAK Kelas X", "projek-ipas-untuk-smkmak-kelas-x", [
    ["Pertanyaan riset","Pertanyaan yang dapat dijawab dengan data","Kelas menanyakan lokasi mana paling banyak sampah kemasan."],
    ["Satuan pengamatan","Unit dasar yang diteliti","Tiap kelompok menilai satu petak berukuran sama."],
    ["Variabel pengamatan","Hal yang diukur atau dicatat","Petugas mencatat jumlah kemasan per petak."],
  ], ["Kelompok A mencatat selama 10 menit dan B selama satu jam. Apa perbaikan sebelum membandingkan hasil?","Samakan atau perhitungkan lama pengamatan.","Bandingkan angka mentah sebagai bukti pasti.","Ganti warna tabel saja.","Kesempatan menemukan sampah dipengaruhi waktu."]);
  build(10, 2, "Projek IPAS", "Mengevaluasi proyek pengurangan sampah", "Projek IPAS untuk SMK/MAK Kelas X", "projek-ipas-untuk-smkmak-kelas-x", [
    ["Data awal","Ukuran sebelum intervensi","Kelas menimbang sisa kemasan sebelum program isi ulang."],
    ["Intervensi","Perubahan yang sengaja diterapkan","Sekolah menyediakan tempat isi ulang."],
    ["Indikator hasil","Ukuran yang dipakai menilai dampak","Tim mencatat massa sampah kemasan per siswa."],
  ], ["Sampah turun dari 20 ke 12 kg saat kehadiran turun dari 100 ke 60 siswa. Apa rasio sampah per siswa?","Tetap 0,2 kg per siswa.","Turun menjadi 0,12 kg per siswa.","Naik menjadi 0,6 kg per siswa.","20/100 dan 12/60 sama dengan 0,2."]);
  build(10, 1, "Informatika Terapan", "Menata dan membaca data kerja", "Informatika untuk SMK/MAK Kelas X Semester 1", "Informatika-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Rekaman","Satu entri lengkap pada tabel","Satu baris mewakili satu pesanan."],
    ["Kolom atribut","Tempat menyimpan satu jenis keterangan","Tanggal semua pesanan diletakkan pada kolom yang sama."],
    ["Penyaringan","Menampilkan entri yang memenuhi syarat","Petugas menampilkan hanya pesanan belum selesai."],
  ], ["Setelah filter, daftar terlihat berkurang. Apakah data lain terhapus?","Tidak otomatis; lepaskan filter untuk memeriksa tabel lengkap.","Ya, pasti hilang permanen.","Ya, semua baris berubah menjadi kosong.","Filter biasanya mengubah tampilan, bukan isi."]);
  build(10, 2, "Informatika Terapan", "Algoritma untuk kegiatan kerja", "Informatika untuk SMK/MAK Kelas X Semester 2", "informatika-untuk-smkmak-kelas-x-semester-2", [
    ["Urutan","Langkah yang dijalankan beruntun","Program membaca jumlah dahulu lalu menghitung total."],
    ["Percabangan","Pemilihan langkah berdasar kondisi","Pesanan di atas batas tertentu menerima potongan."],
    ["Pengulangan","Penerapan langkah untuk banyak entri","Semua baris transaksi diproses satu per satu."],
  ], ["Aturan potongan berlaku untuk nilai sedikitnya Rp100.000. Kasir memasukkan tepat Rp100.000. Apakah syarat terpenuhi?","Ya, karena batas termasuk pada kata sedikitnya.","Tidak, harus lebih dari Rp100.000.","Hanya jika nilainya Rp99.999.","Sedikitnya setara dengan lebih besar atau sama dengan."]);
  build(10, 1, "Teknologi Farmasi", "Mutu dan ketertelusuran produk", "Dasar-Dasar Teknologi Farmasi untuk SMK/MAK Kelas X", "dasar-dasar-teknologi-farmasi-untuk-smkmak-kelas-x", [
    ["Nomor bets","Kode pengenal kelompok produksi","Petugas menautkan kemasan ke satu kelompok pembuatan."],
    ["Tanggal kedaluwarsa","Batas waktu yang tercantum terkait jaminan mutu menurut ketentuan produk","Petugas membaca tanggal pada label."],
    ["Catatan distribusi","Rekaman aliran produk ke penerima","Unit mencatat tujuan dan jumlah pengiriman."],
  ], ["Dua kemasan bernama sama berbeda kode bets. Mengapa kode tetap disimpan?","Riwayat pembuatan dan penelusurannya bisa berbeda.","Nama produk selalu cukup untuk semua investigasi.","Kode bets menunjukkan identitas pasien.","Bets menghubungkan produk dengan kelompok produksinya."]);
  build(10, 2, "Teknologi Farmasi", "Mengelola persediaan secara bertanggung jawab", "Dasar-Dasar Teknologi Farmasi untuk SMK/MAK Kelas X", "dasar-dasar-teknologi-farmasi-untuk-smkmak-kelas-x", [
    ["FEFO","Pengutamaan barang dengan tanggal kedaluwarsa lebih dekat","Petugas menilai urutan keluaran dari tanggal yang tercatat."],
    ["Karantina persediaan","Pemisahan barang yang statusnya belum dapat dipastikan","Kemasan dengan label tak terbaca dipisahkan sesuai prosedur."],
    ["Pencocokan stok","Pembandingan catatan dengan jumlah fisik","Petugas menghitung sediaan dan membandingkan kartu stok."],
  ], ["Kiriman baru datang dengan kedaluwarsa lebih dekat daripada stok lama, keduanya layak. Urutan mana sesuai FEFO?","Dahulukan yang kedaluwarsanya lebih dekat sesuai prosedur.","Selalu keluarkan yang datang lebih dulu tanpa melihat tanggal.","Selalu keluarkan kemasan paling besar.","FEFO berpatokan pada kedaluwarsa, bukan sekadar kedatangan."]);
  build(10, 1, "Busana", "Identitas desain busana", "Dasar-Dasar Busana untuk SMK/MAK Kelas X", "dasar-dasar-busana-untuk-smkmak-kelas-x", [
    ["Siluet","Garis besar bentuk busana","Perancang membandingkan bentuk menyempit dan melebar."],
    ["Palet warna","Pilihan warna yang digunakan bersama","Rancangan menetapkan tiga warna utama koleksi."],
    ["Papan inspirasi","Kumpulan rujukan visual untuk arah desain","Tim menyusun foto, tekstur, dan suasana sebelum membuat sketsa."],
  ], ["Dua rancangan berwarna sama tetapi bentuk keseluruhan berbeda. Unsur apa menjelaskan bedanya?","Siluet","Jumlah huruf merek","Nomor halaman sketsa","Garis luar menentukan kesan bentuk keseluruhan."]);
  build(10, 2, "Busana", "Pola dan pemeriksaan ukuran", "Dasar-Dasar Busana untuk SMK/MAK Kelas X", "dasar-dasar-busana-untuk-smkmak-kelas-x", [
    ["Ukuran badan","Dimensi tubuh yang menjadi acuan rancangan","Perancang mencatat lingkar badan pemakai."],
    ["Kelonggaran","Tambahan ruang pada busana untuk gerak atau bentuk","Pola dibuat lebih lapang daripada ukuran tubuh."],
    ["Kampuh","Tambahan bahan di tepi untuk penyambungan","Garis potong terletak di luar garis jahit."],
  ], ["Siswa menyamakan semua tambahan kampuh dengan ruang gerak pemakai. Apa koreksinya?","Kampuh dipakai dalam sambungan, kelonggaran menentukan ruang pakai.","Kampuh selalu menjadi ruang gerak utuh.","Kelonggaran hanya nama lain warna kain.","Dua tambahan memiliki fungsi berbeda."]);
  build(10, 1, "Broadcasting dan Perfilman", "Merancang adegan", "Dasar-Dasar Broadcasting dan Perfilman untuk SMK/MAK Kelas X", "dasar-dasar-broadcasting-dan-perfilman-untuk-smkmak-kelas-x", [
    ["Sinopsis","Ringkasan jalan cerita","Proposal memuat inti cerita dalam satu paragraf."],
    ["Naskah","Rincian aksi dan dialog","Pemain membaca ucapan dan konteks kejadian tiap adegan."],
    ["Daftar pengambilan gambar","Rincian gambar yang perlu direkam","Tim menulis nomor dan ukuran gambar setiap rencana pengambilan."],
  ], ["Cerita sudah jelas tetapi tim baterai tak tahu jumlah pengambilan terencana. Dokumen mana paling membantu?","Daftar pengambilan gambar dan jadwal produksi.","Poster film akhir.","Nama tokoh saja.","Perencanaan teknis memerlukan rincian pengambilan."]);
  build(10, 2, "Broadcasting dan Perfilman", "Kontinuitas gambar dan bunyi", "Dasar-Dasar Broadcasting dan Perfilman untuk SMK/MAK Kelas X", "dasar-dasar-broadcasting-dan-perfilman-untuk-smkmak-kelas-x", [
    ["Kontinuitas","Kesinambungan detail antarcuplikan","Posisi gelas dipertahankan ketika sudut kamera berubah."],
    ["Suara latar","Bunyi lingkungan pendukung suasana","Rekaman suasana pasar melengkapi adegan kios."],
    ["Penyuntingan","Pemilihan dan penyusunan materi rekaman","Editor memilih urutan cuplikan untuk membangun cerita."],
  ], ["Penonton bingung karena gelas tiba-tiba berpindah sisi dalam aksi sambung. Apa yang ditinjau?","Kontinuitas posisi dan pilihan cuplikan.","Judul musik promosi.","Harga kamera saja.","Perubahan tak beralasan dapat mengganggu keterbacaan adegan."]);
  build(10, 1, "Animasi", "Tahap produksi animasi", "Dasar-Dasar Animasi untuk SMK/MAK Kelas X", "dasar-dasar-animasi-untuk-smkmak-kelas-x", [
    ["Praproduksi","Tahap merencanakan isi serta tampilan","Cerita dan desain karakter disepakati sebelum animasi dibuat."],
    ["Produksi","Tahap membuat materi utama","Animator membuat gerak tokoh sesuai rencana."],
    ["Pascaproduksi","Tahap merangkai dan menyelesaikan keluaran","Tim menggabungkan lapisan dan memeriksa hasil akhir."],
  ], ["Cerita belum disepakati tetapi semua adegan akhir mulai dibuat. Apa risiko utamanya?","Banyak kerja ulang jika arah cerita berubah.","Pekerjaan awal selalu menghapus semua risiko.","Warna studio pasti berubah.","Kesepakatan awal mengurangi perubahan mahal pada tahap lanjut."]);
  build(10, 2, "Animasi", "Waktu dan desain gerak", "Dasar-Dasar Animasi untuk SMK/MAK Kelas X", "dasar-dasar-animasi-untuk-smkmak-kelas-x", [
    ["Bingkai","Satu gambar dalam urutan animasi","Satu gambar diam dipilih dari rangkaian."],
    ["Laju bingkai","Jumlah bingkai yang ditampilkan per detik","Film diputar pada 24 bingkai tiap detik."],
    ["Pose utama","Posisi utama penjelas tahap aksi","Gerak tokoh ditandai pada saat duduk dan berdiri."],
  ], ["Ada 48 bingkai diputar pada 24 bingkai per detik. Berapa durasinya?","2 detik","24 detik","72 detik","Waktu sama dengan jumlah bingkai dibagi laju tayang."]);
  build(10, 1, "Akuntansi dan Keuangan Lembaga", "Persamaan dasar akuntansi", "Dasar-Dasar Akuntansi dan Keuangan Lembaga untuk SMK/MAK Kelas X", "dasar-dasar-akuntansi-dan-keuangan-lembaga-untuk-smkmak-kelas-x", [
    ["Aset","Sumber daya yang dikuasai entitas","Kas dan peralatan tercatat sebagai milik usaha."],
    ["Liabilitas","Kewajiban usaha kepada pihak lain","Pinjaman yang belum dilunasi dicatat pada laporan."],
    ["Ekuitas","Hak residual setelah kewajiban dikurangkan dari aset","Pemilik menilai bagian bersih usahanya."],
  ], ["Aset Rp15 juta dan liabilitas Rp6 juta. Berapa ekuitasnya?","Rp9 juta","Rp21 juta","Rp6 juta","Ekuitas = aset − liabilitas."]);
  build(10, 2, "Akuntansi dan Keuangan Lembaga", "Bukti dan siklus transaksi", "Dasar-Dasar Akuntansi dan Keuangan Lembaga untuk SMK/MAK Kelas X", "dasar-dasar-akuntansi-dan-keuangan-lembaga-untuk-smkmak-kelas-x", [
    ["Bukti transaksi","Dokumen pendukung kejadian keuangan","Kwitansi disimpan setelah pembayaran."],
    ["Jurnal","Pencatatan transaksi secara kronologis","Akuntan mencatat transaksi pada tanggal kejadian."],
    ["Buku besar","Pengelompokan catatan menurut akun","Semua mutasi kas dikumpulkan pada akun kas."],
  ], ["Saldo kas tampak benar tetapi satu transaksi tidak memiliki dokumen. Apa penilaian tepat?","Saldo akhir tidak membuktikan kelengkapan bukti transaksi.","Saldo benar otomatis menjamin bukti lengkap.","Hapus seluruh catatan lain.","Ketepatan angka dan keterlacakan transaksi perlu diperiksa terpisah."]);
  build(10, 1, "Manajemen Perkantoran dan Layanan Bisnis", "Alur pelayanan kantor", "Dasar - dasar Manajemen Perkantoran dan Layanan Bisnis untuk SMA/MAK Kelas X Semester 1", "Dasar-Dasar-Manajemen-Perkantoran-dan-Layanan-Bisnis-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Permintaan layanan","Kebutuhan yang diterima dari pengguna","Pegawai mengajukan reservasi ruang."],
    ["Disposisi","Arahan meneruskan atau menangani dokumen","Pimpinan memberi instruksi unit penanggung jawab."],
    ["Arsip","Rekaman yang dipelihara sebagai bukti","Bukti persetujuan disimpan dengan indeks."],
  ], ["Ruang dipesan dua unit pada waktu sama. Apa pemeriksaan paling berguna?","Periksa daftar permintaan, persetujuan, dan waktu booking.","Pilih instansi dengan nama lebih panjang.","Hapus kedua permintaan tanpa penjelasan.","Rekaman membantu menyelesaikan benturan secara transparan."]);
  build(10, 2, "Manajemen Perkantoran dan Layanan Bisnis", "Dokumen digital dan akses", "Dasar-Dasar Manajemen Perkantoran dan Layanan Bisnis untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-manajemen-perkantoran-dan-layanan-bisnis-untuk-smkmak-kelas-x-semester-2", [
    ["Indeks","Penanda untuk menemukan dokumen","Arsip diberi nomor agenda dan kategori."],
    ["Versi","Penanda revisi dokumen","Draf ketiga dibedakan dari naskah final."],
    ["Hak akses","Batas membaca atau mengubah berkas","Staf penerima dapat melihat tetapi tidak menyunting surat final."],
  ], ["Dua salinan bernama final berisi angka berbeda. Apa tindakan sebelum dikirim?","Periksa riwayat persetujuan dan versi sah.","Pilih ukuran berkas terbesar.","Kirim keduanya tanpa penjelasan.","Nama saja belum menjamin versi resmi."]);
  build(10, 1, "Usaha Layanan Pariwisata", "Kebutuhan wisatawan", "Dasar - dasar Usaha Layanan Pariwisata untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Usaha-Layanan-Pariwisata-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Atraksi","Hal yang menarik pengunjung ke destinasi","Wisatawan ingin melihat pertunjukan budaya setempat."],
    ["Aksesibilitas","Kemudahan mencapai dan menggunakan destinasi","Tim menilai rute, transportasi, serta akses masuk."],
    ["Amenitas","Fasilitas pendukung kenyamanan di destinasi","Pengunjung mencari toilet dan tempat istirahat."],
  ], ["Atraksi sangat diminati tetapi pengunjung sulit mencapai pintu masuk. Prioritas kajian mana?","Aksesibilitas","Nama pertunjukan saja","Warna poster","Hambatan terjadi pada perjalanan masuk ke lokasi."]);
  build(10, 2, "Usaha Layanan Pariwisata", "Komunikasi pemesanan", "Dasar-Dasar Usaha Layanan Pariwisata untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-usaha-layanan-pariwisata-untuk-smkmak-kelas-x-semester-2", [
    ["Itinerari","Susunan kegiatan dan waktu perjalanan","Wisatawan menerima urutan kunjungan harian."],
    ["Konfirmasi","Pengecekan kembali detail yang disepakati","Petugas mengulang tanggal dan jumlah peserta melalui telepon."],
    ["Voucher","Dokumen bukti hak atas layanan tertentu","Pengunjung menunjukkan bukti layanan yang telah dipesan."],
  ], ["Pelanggan menyebut “Jumat depan” dari zona waktu berbeda. Apa yang harus dikonfirmasi?","Tanggal, waktu setempat, dan lokasi yang tepat.","Hari Jumat saja sudah selalu jelas.","Nama depan petugas saja.","Acuan waktu eksplisit menghindari beda tafsir."]);
  build(10, 1, "Desain Komunikasi Visual", "Dari pesan menjadi ide", "Dasar - dasar Desain Komunikasi Visual untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Desain-Komunikasi-Visual-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Brief kreatif","Dokumen tujuan, sasaran, dan batas desain","Klien menjelaskan pembaca poster serta ajakan utamanya."],
    ["Sketsa","Gambar awal untuk menjelajah gagasan","Desainer membuat beberapa komposisi kecil."],
    ["Ilustrasi","Gambar yang membantu menyampaikan isi","Visual menunjukkan cara memakai kembali botol."],
  ], ["Poster indah tetapi pembaca tidak memahami tindakannya. Hal apa perlu ditinjau?","Kesesuaian pesan visual dengan tujuan brief.","Jumlah aplikasi desain saja.","Nama berkas gambar.","Keindahan saja tak memastikan komunikasi berhasil."]);
  build(10, 2, "Desain Komunikasi Visual", "Tipografi dan gambar digital", "Dasar-Dasar Desain Komunikasi Visual untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-desain-komunikasi-visual-untuk-smkmak-kelas-x-semester-2", [
    ["Hierarki","Urutan perhatian antarunsur","Judul ditonjolkan di atas rincian sekunder."],
    ["Kontras","Perbedaan visual yang membantu pembedaan","Huruf gelap diletakkan pada latar terang."],
    ["Vektor","Gambar tersusun dari bentuk matematis","Logo diperbesar tanpa kehilangan ketajaman bentuk."],
  ], ["Tulisan kecil abu muda sulit dibaca di atas putih meski logonya tajam. Apa yang perlu diuji?","Kontras dan ukuran teks pada ukuran pemakaian sebenarnya.","Besar berkas logo saja.","Jumlah warna merek tanpa melihat teks.","Ketajaman logo berbeda dari keterbacaan tulisan."]);
  build(10, 1, "Kuliner", "Alur layanan dan kebersihan dapur", "Dasar - dasar Kuliner untuk SMK/MAK Kelas X Semester 1", "dasar-dasar-kuliner-semester-1-untuk-smkmak-kelas-x", [
    ["Persiapan","Penyiapan bahan dan area sebelum produksi","Tim mengecek ketersediaan bahan sesuai resep."],
    ["Pemisahan","Pengelompokan alat atau bahan untuk mencegah perpindahan cemaran","Alat bahan mentah dijauhkan dari alat pangan siap saji."],
    ["Pelayanan","Penyampaian hidangan sesuai pesanan","Petugas mencocokkan sajian dengan nomor meja."],
  ], ["Satu talenan dipakai untuk bahan mentah lalu pangan siap saji tanpa penanganan. Apa koreksinya?","Gunakan alat bersih sesuai pemisahan kerja dan prosedur kebersihan.","Cukup dibalik tanpa memeriksa kebersihan.","Tambahkan hiasan sajian saja.","Alat dapat memindahkan cemaran antarbahan."]);
  build(10, 2, "Kuliner", "Metode dasar pengolahan", "Dasar-Dasar Kuliner untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-kuliner-untuk-smkmak-kelas-x-semester-2", [
    ["Merebus","Memasak dalam cairan mendidih","Sayur dimasukkan ke air mendidih."],
    ["Mengukus","Memasak dengan uap","Bahan berada di rak di atas air."],
    ["Memanggang","Memasak dengan panas kering","Kue diletakkan dalam oven tanpa rendaman."],
  ], ["Resep ingin bahan matang dengan uap dan tidak terendam. Bagaimana menilai persiapannya?","Pastikan rak menahan bahan di atas permukaan air.","Rendam seluruh bahan agar tetap disebut kukus.","Gunakan warna panci sebagai satu-satunya acuan.","Hubungan bahan dengan air membedakan kukus dari rebus."]);
  build(10, 1, "Teknik Pesawat Udara", "Dasar gaya pada model pesawat", "Dasar - dasar Teknik Pesawat Udara untuk SMK/MAK Kelas X Semester 1", "Buku-Siswa-Dasar-Dasar-Teknik-Pesawat-Udara-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Gaya angkat","Gaya aerodinamis tegak lurus arah aliran relatif","Pada ilustrasi terbang mendatar, panah gaya ini mengarah ke atas."],
    ["Hambat","Gaya aerodinamis yang melawan gerak relatif","Model menghadapi gaya berlawanan arah geraknya di udara."],
    ["Berat","Gaya gravitasi pada massa","Diagram menunjukkan panah menuju pusat Bumi."],
  ], ["Dalam model terbang lurus mendatar berkecepatan tetap tanpa percepatan vertikal, bagaimana gaya vertikal totalnya?","Resultan vertikal nol.","Berat harus nol.","Gaya angkat pasti nol.","Tidak ada percepatan vertikal berarti gaya vertikal seimbang."]);
  build(10, 2, "Teknik Pesawat Udara", "Fungsi struktur pada gambar", "Dasar-Dasar Teknik Pesawat Udara untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-teknik-pesawat-udara-untuk-smkmak-kelas-x-semester-2", [
    ["Fuselage","Badan utama pesawat","Diagram menunjukkan ruang utama tempat komponen lainnya terhubung."],
    ["Sayap","Permukaan utama penghasil gaya angkat pada pesawat sayap tetap","Gambar menyoroti bentang permukaan di kiri dan kanan badan."],
    ["Empennage","Kelompok permukaan ekor pesawat","Siswa mengenali susunan ekor pada gambar keseluruhan."],
  ], ["Dua komponen mirip secara visual di gambar berbeda model. Apa dasar tepat untuk mengidentifikasi?","Gambar dan identitas komponen khusus tipe yang sedang dipelajari.","Warna cat saja.","Foto pesawat mana pun dengan ukuran serupa.","Identifikasi teknik harus mengikuti dokumen yang sesuai tipe."]);
  build(10, 1, "Teknik Elektronika", "Alur produksi elektronika", "Dasar - dasar Teknik Elektronika untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Teknik-Elektronika-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Rancangan","Penetapan fungsi serta susunan produk","Tim menggambar blok fungsi sebelum membuat model."],
    ["Perakitan","Penggabungan komponen menurut rancangan","Bagian-bagian produk latihan disatukan sesuai dokumen."],
    ["Pemeriksaan mutu","Pembandingan hasil dengan syarat","Tim menguji keluaran produk terhadap spesifikasi."],
  ], ["Produk telah dirakit lengkap, tetapi fungsi belum diuji. Apa status yang tepat?","Perakitan selesai, pemenuhan syarat fungsi belum terverifikasi.","Produk otomatis lulus semua uji.","Rancangan dapat dihapus sebelum pemeriksaan.","Keutuhan rakitan dan keberhasilan fungsi perlu dibuktikan terpisah."]);
  build(10, 2, "Teknik Elektronika", "Logika digital", "Dasar-Dasar Teknik Elektronika untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-teknik-elektronika-untuk-smkmak-kelas-x-semester-2", [
    ["AND","Keluaran satu jika kedua masukan satu","Indikator menyala hanya saat dua syarat terpenuhi."],
    ["OR","Keluaran satu jika sedikitnya satu masukan satu","Sinyal aktif bila salah satu dari dua permintaan aktif."],
    ["NOT","Pembalikan nilai logika masukan","Masukan satu menghasilkan keluaran nol."],
  ], ["Untuk masukan A = 1 dan B = 0, pasangan keluaran AND dan OR mana benar?","AND = 0, OR = 1","AND = 1, OR = 0","Keduanya 0","AND membutuhkan dua nilai satu, OR cukup salah satunya."]);
  build(10, 1, "Teknik Otomotif", "Dokumen layanan bengkel", "Dasar - dasar Teknik Otomotif untuk SMK?MAK Kelas X Semester 1", "Dasar-Dasar-Teknik-Otomotif-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Keluhan pelanggan","Uraian pengalaman pengguna kendaraan","Pengguna melaporkan bunyi tidak biasa saat berkendara."],
    ["Perintah kerja","Dokumen ruang lingkup pekerjaan yang disepakati","Bengkel mencatat pekerjaan yang diminta dan disetujui."],
    ["Riwayat perawatan","Catatan pekerjaan sebelumnya","Teknisi merujuk waktu layanan yang sudah berlangsung."],
  ], ["Keluhan tentang bunyi langsung ditulis sebagai penyebab pasti. Apa revisi yang layak?","Pisahkan keterangan pengguna dari hasil pemeriksaan yang terverifikasi.","Hilangkan seluruh cerita pelanggan.","Tetapkan penyebab berdasarkan merek saja.","Keluhan penting tetapi belum membuktikan penyebab."]);
  build(10, 2, "Teknik Otomotif", "Sistem dan simbol otomotif", "Dasar-Dasar Teknik Otomotif untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-teknik-otomotif-untuk-smkmak-kelas-x-semester-2", [
    ["Sistem hidraulik","Penerusan tenaga melalui fluida cair","Diagram menampilkan silinder berisi cairan untuk meneruskan gaya."],
    ["Sistem pneumatik","Penerusan tenaga melalui gas bertekanan","Gambar menunjukkan udara sebagai media kerja."],
    ["Diagram kelistrikan","Gambar hubungan komponen listrik","Skema menghubungkan simbol baterai dengan indikator."],
  ], ["Siswa mengira dua sistem sama karena keduanya memakai saluran. Apa pembeda utamanya?","Jenis media kerja dan fungsi salurannya.","Warna kertas gambar.","Panjang nama komponennya.","Cairan, gas, dan penghantar listrik memiliki fungsi berbeda."]);
  build(10, 1, "Teknik Konstruksi dan Perumahan", "Menelusuri gambar rumah", "Dasar - dasar Teknik Konstruksi dan Perumahan untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Teknik-Konstruksi-dan-Perumahan-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Denah","Tampilan dari atas susunan ruang","Letak kamar terhadap dapur ditunjukkan pada gambar mendatar."],
    ["Tampak","Gambar penampilan dari salah satu sisi","Bentuk muka rumah terlihat pada gambar depan."],
    ["Potongan","Gambar irisan yang menyingkap susunan dalam","Ketinggian ruang ditunjukkan pada irisan vertikal."],
  ], ["Pemilik tahu posisi tangga dari denah tetapi membutuhkan tinggi antarlantai. Dokumen apa harus dibaca?","Potongan yang berisi ukuran vertikal.","Daftar warna eksterior.","Denah tanpa dimensi vertikal saja.","Potongan memperlihatkan hubungan ketinggian."]);
  build(10, 2, "Teknik Konstruksi dan Perumahan", "Skala dan kuantitas bahan", "Dasar-Dasar Teknik Konstruksi dan Perumahan untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-teknik-konstruksi-dan-perumahan-untuk-smkmak-kelas-x-semester-2", [
    ["Skala","Perbandingan panjang gambar dengan kenyataan","Denah digambar 1 : 100."],
    ["Luas bidang","Hasil kali panjang dan lebar untuk persegi panjang","Dinding persegi panjang dihitung dalam meter persegi."],
    ["Luas bersih","Luas bidang setelah bukaan yang relevan dikurangkan","Luas pintu dikurangkan dari dinding untuk perhitungan bidang cat."],
  ], ["Dinding 4 × 3 m memiliki bukaan pintu 2 m². Berapa luas bersih satu sisinya?","10 m²","14 m²","12 m²","Luas bruto 12 m² dikurangi bukaan 2 m²."]);
  build(10, 1, "Agriteknologi Pengolahan Hasil Pertanian", "Dari komoditas ke hasil olahan", "Dasar - dasar Agriteknologi Pengelolaan Hasil untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Agriteknologi-Pengolahan-Hasil-Pertanian-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Bahan baku","Komoditas awal pengolahan","Singkong segar datang ke unit pengolahan."],
    ["Proses termal","Perlakuan yang memanfaatkan perpindahan panas","Bahan dipanaskan dalam tahap tertentu sesuai proses."],
    ["Produk jadi","Keluaran yang sudah memenuhi spesifikasi","Kemasan siap jual diperiksa sebelum distribusi."],
  ], ["Berat bahan awal 20 kg dan hasil siap jual 12 kg. Berapa rendemen massa terhadap awal?","60 persen","40 persen","120 persen","12 dibagi 20 lalu dikalikan 100%."]);
  build(10, 2, "Agriteknologi Pengolahan Hasil Pertanian", "Penanganan komoditas segar", "Dasar-Dasar Agriteknologi Pengolahan Hasil Pertanian untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-agriteknologi-pengolahan-hasil-pertanian-untuk-smkmak-kelas-x-semester-2", [
    ["Sortasi","Pemisahan menurut kondisi yang ditentukan","Buah rusak dipisahkan dari buah utuh."],
    ["Grading","Pengelompokan menurut kelas mutu","Buah baik dibagi lagi menurut ukuran dan spesifikasi."],
    ["Pengemasan","Pemberian wadah pelindung produk","Pemisah melindungi buah dari tekanan selama pengiriman."],
  ], ["Semua buah lolos sortasi tetapi sebagian memar setelah perjalanan. Faktor mana perlu dinilai?","Susunan dan perlindungan kemasan selama pengangkutan.","Nama varietas saja.","Jumlah brosur promosi.","Kondisi saat berangkat dapat berubah selama distribusi."]);
  build(10, 1, "Layanan Kesehatan", "Etika dan informasi pengguna layanan", "Dasar - dasar Layanan Kesehatan untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Layanan-Kesehatan-Untuk-Siswa-Kelas-X-SMKMAK-Semester-1", [
    ["Kerahasiaan","Pembatasan pengungkapan informasi pribadi","Petugas membahas data hanya dengan pihak berwenang."],
    ["Persetujuan","Kesediaan seseorang setelah memahami keterangan","Pengguna diberi kesempatan bertanya sebelum menyatakan pilihan."],
    ["Komunikasi empatik","Penyampaian dan penerimaan pesan dengan menghargai perasaan","Petugas mendengarkan kecemasan dan memeriksa pemahaman."],
  ], ["Teman meminta data pengguna layanan dengan alasan penasaran. Apa respons tepat?","Jaga kerahasiaan dan ikuti jalur akses yang berwenang.","Bagikan selama melalui pesan pribadi.","Bagikan jika orang yang meminta sebaya.","Kedekatan pribadi bukan dasar akses informasi layanan."]);
  build(10, 2, "Layanan Kesehatan", "Pertumbuhan, perkembangan, dan variasi", "Dasar-Dasar Layanan Kesehatan untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-layanan-kesehatan-untuk-smkmak-kelas-x-semester-2", [
    ["Pertumbuhan","Perubahan ukuran tubuh yang dapat diukur","Catatan menunjukkan pertambahan tinggi tubuh."],
    ["Perkembangan","Perubahan kemampuan atau fungsi","Anak semakin mampu melakukan kegiatan secara mandiri."],
    ["Riwayat longitudinal","Pengamatan orang yang sama pada beberapa waktu","Catatan seorang anak ditata menurut bulan dan tahun."],
  ], ["Dua anak berbeda tinggi pada hari yang sama. Apakah langsung diketahui siapa yang tumbuh lebih cepat?","Belum; perlu perubahan tinggi masing-masing terhadap waktu.","Pasti anak yang hari itu lebih tinggi.","Pasti anak yang hari itu lebih pendek.","Kecepatan perubahan membutuhkan lebih dari satu waktu pengamatan."]);
  build(10, 1, "Teknik Geospasial", "Membaca informasi peta", "Dasar - dasar Teknik Geospasial untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Teknik-Geospasial-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Koordinat","Penanda posisi dalam sistem acuan","Satu titik dilengkapi angka lokasi dan informasi sistemnya."],
    ["Legenda","Penjelas simbol peta","Pembaca mengecek arti garis putus-putus."],
    ["Skala","Perbandingan panjang di peta dengan kenyataan","Peta menyatakan 1 : 25.000."],
  ], ["Pada peta 1 : 25.000, garis sepanjang 4 cm mewakili berapa di lapangan?","1 km","100 m","10 km","4 × 25.000 cm = 100.000 cm = 1 km."]);
  build(10, 2, "Teknik Geospasial", "Ukuran horizontal dan vertikal", "Dasar-Dasar Teknik Geospasial untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-teknik-geospasial-untuk-smkmak-kelas-x-semester-2", [
    ["Jarak horizontal","Panjang proyeksi pada bidang datar","Petugas menilai jarak berdasarkan proyeksi mendatar."],
    ["Beda tinggi","Selisih elevasi dua titik","Elevasi awal 45 m dan akhir 48 m terhadap acuan sama."],
    ["Luas horizontal","Ukuran bidang pada proyeksi mendatar","Petak mendatar 20 × 15 m diukur dalam meter persegi."],
  ], ["Elevasi awal 45 m dan akhir 48 m memakai datum sama. Berapa perubahan dari awal ke akhir?","Naik 3 m","Turun 3 m","Naik 93 m","48 − 45 = 3 meter di atas titik awal."]);
  build(10, 1, "Teknik Ketenagalistrikan", "Rantai layanan listrik", "Dasar - dasar Teknik Ketenagalistrikan untuk SMK/MAK Kelas X Semester 1", "Dasar-Dasar-Teknik-Ketenagalistrikan-untuk-SMKMAK-Kelas-X-Semester-1", [
    ["Pembangkitan","Pengubahan sumber energi menjadi listrik","Pembangkit surya memasok listrik ke sistem."],
    ["Transmisi","Penyaluran daya jarak jauh dalam sistem tenaga","Energi listrik dibawa melalui saluran utama ke wilayah lain."],
    ["Distribusi","Penyaluran ke jaringan pelanggan","Energi disalurkan dari gardu menuju kawasan pengguna."],
  ], ["Terjadi gangguan layanan di satu lingkungan sementara daerah lain normal. Apakah semua pembangkit pasti berhenti?","Belum; gangguan dapat berada pada bagian penyaluran setempat.","Ya, satu pelanggan padam membuktikan semua pembangkit berhenti.","Ya, sistem tenaga hanya terdiri dari pembangkit.","Rantai layanan memiliki beberapa tahap."]);
  build(10, 2, "Teknik Ketenagalistrikan", "Membaca besaran listrik", "Dasar-Dasar Teknik Ketenagalistrikan untuk SMK/MAK Kelas X Semester 2", "dasar-dasar-teknik-ketenagalistrikan-untuk-smkmak-kelas-x-semester-2", [
    ["Tegangan","Beda potensial listrik","Spesifikasi model pembelajaran ditulis dalam volt."],
    ["Arus","Laju aliran muatan listrik","Diagram mencantumkan besaran dalam ampere."],
    ["Daya","Laju perubahan energi","Beban berlabel daya dalam watt."],
  ], ["Pada contoh hitungan arus searah, beban menerima 12 V dan 0,5 A. Berapa daya?","6 W","24 W","12,5 W","P = V × I, sehingga 12 × 0,5 = 6."]);
  globalThis.kurikulumSMK = topics;
})();
