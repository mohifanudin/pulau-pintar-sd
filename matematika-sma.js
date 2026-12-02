'use strict';
// Additional worked examples for the core mathematics course. Each row holds
// the prompt, the correct response, two distractors, and the worked reasoning.
function pendalamanMatematika(sma) {
  const units=[
    [10,1,'Barisan dan deret','Pada barisan aritmetika, selisih dua suku berurutan tetap. Jika kursi baris pertama berjumlah 12 dan setiap baris bertambah 3, baris keempat memuat 12 + 3 × 3 = 21 kursi. Jumlah empat baris berbeda dengan banyak kursi di baris keempat.',[
      ['Deret bilangan 7, 11, 15, 19 mempunyai beda berapa?','4','7','11','Selisih 11 − 7 dan 15 − 11 sama-sama 4.'],
      ['Barisan 3, 6, 12, 24 membesar dengan aturan apa?','Dikalikan 2 setiap langkah','Ditambah 3 setiap langkah','Dikalikan 3 setiap langkah','Setiap suku adalah dua kali suku sebelumnya.'],
      ['Rak pertama berisi 9 botol. Setiap rak berikutnya berisi 2 botol lebih banyak. Berapa botol pada rak keenam?','19','21','54','Dari rak pertama ke rak keenam ada lima kenaikan. Hasilnya 9 + 5 × 2 = 19.'],
      ['Berapa jumlah tiket pada lima tumpukan yang berisi 4, 7, 10, 13, dan 16 tiket?','50','16','60','Jumlah kelima tumpukan adalah 4 + 7 + 10 + 13 + 16 = 50.'],
      ['Tumpukan pertama berisi 5 buku. Pada tumpukan kedelapan ada 26 buku. Jika polanya aritmetika, mana alasan yang tepat?','Ada tujuh selang sehingga bedanya (26 − 5) ÷ 7 = 3.','Ada delapan selang sehingga bedanya 21 ÷ 8.','Jumlah buku di semua tumpukan pasti 26.','Delapan tumpukan memiliki tujuh selang, dan kenaikan totalnya 21 buku.'],
      ['Dua pola dimulai dari 4. Pola A bertambah 4, pola B dikali 2. Pada suku mana keduanya pertama kali berbeda?','Suku ketiga','Suku kedua','Suku keempat','A menghasilkan 4, 8, 12; B menghasilkan 4, 8, 16.']
    ]],
    [10,2,'Sebaran data dan pencilan','Dua kelompok bisa memiliki rata-rata sama tetapi sebaran berbeda. Rentang adalah nilai terbesar dikurangi nilai terkecil. Median adalah nilai tengah sesudah data diurutkan. Pencilan dapat menggeser rata-rata jauh dari kebanyakan data.',[
      ['Untuk mencari median, apa langkah pertamanya?','Mengurutkan data','Menjumlahkan nilai terbesar saja','Menghapus semua nilai yang sama','Posisi tengah baru bermakna sesudah angka disusun menurut nilainya.'],
      ['Data 4, 6, 6, 9 memiliki rentang berapa?','5','6','9','Rentang = 9 − 4 = 5.'],
      ['Median dari 8, 3, 5, 10 adalah …','6,5','5','8','Urutannya 3, 5, 8, 10. Rata-rata dua nilai tengah adalah 6,5.'],
      ['Waktu tempuh lima hari adalah 10, 11, 11, 12, dan 46 menit. Berapa mediannya?','11 menit','18 menit','46 menit','Pada lima nilai yang sudah urut, nilai ketiga adalah median.'],
      ['Kelompok A memiliki nilai 5, 5, 5. Kelompok B memiliki 1, 5, 9. Kesimpulan mana tepat?','Rata-rata sama tetapi rentang B lebih besar.','Rata-rata B lebih besar karena memiliki 9.','Rentang kedua kelompok sama.','Keduanya berjumlah 15 dari tiga nilai. Rentang A nol, sedangkan B delapan.'],
      ['Nilai maksimum pada data urut 2, 3, 3, 4, 8 berubah menjadi 80. Apa yang terjadi?','Median tetap, rata-rata naik.','Median dan rata-rata tetap.','Median naik menjadi 4.','Nilai tengah tetap 3, sedangkan jumlah seluruh nilai bertambah 72.']
    ]],
    [11,1,'Model pertumbuhan dan penyusutan','Pertumbuhan persentase dihitung dari jumlah terakhir. Pertumbuhan 10% memakai faktor 1,10 dan penyusutan 10% memakai faktor 0,90. Karena dasar hitung berubah, naik 10% lalu turun 10% tidak kembali tepat ke awal.',[
      ['Faktor pengali untuk penyusutan 20% adalah …','0,80','1,20','0,20','Yang tersisa adalah 100% − 20% = 80% dari jumlah awal.'],
      ['Jumlah awal 120 bertambah 25%. Berapa tambahannya?','30','145','25','Seperempat dari 120 adalah 30.'],
      ['Massa bahan 200 g berkurang 10% tiap tahap. Berapa massa setelah dua tahap?','162 g','160 g','180 g','Tahap pertama 180 g. Tahap kedua menyisakan 90% × 180 = 162 g.'],
      ['Jumlah 80 benda bertambah 50% tiap tahap. Berapa jumlah setelah dua tahap?','180','160','120','Jumlah menjadi 120, lalu 120 × 1,5 = 180.'],
      ['Indeks mula-mula 100, naik 10% lalu turun 10%. Mengapa akhirnya 99?','Penurunan dihitung dari 110 sehingga besarnya 11.','Kedua perubahan selalu dihitung dari 100.','Karena 10% sama dengan satu satuan.','Penambahan sebesar 10 diikuti pengurangan sebesar 11.'],
      ['Model mencatat massa 100, 80, 60, 40 g dalam selang waktu sama. Model mana tepat untuk empat pengamatan ini?','Pengurangan tetap 20 g tiap selang.','Penyusutan tetap 20% tiap selang.','Pengurangan 40 g setiap selang.','Selisih selalu −20. Rasio 80/100 dan 60/80 berbeda.']
    ]],
    [11,2,'Invers dan pembatasan domain','Fungsi invers membalik masukan dan keluaran. Jika f(x) = 3x + 2, keluaran y dapat dikembalikan ke x dengan (y − 2)/3. Sebuah fungsi memiliki invers sebagai fungsi pada hasilnya jika tiap keluaran berasal dari tepat satu masukan.',[
      ['Jika f(4) = 14 dan f memiliki invers, berapa f⁻¹(14)?','4','14','1/14','Invers mengembalikan keluaran ke masukan semula.'],
      ['Operasi apa yang membalik penambahan 7?','Pengurangan 7','Pembagian 7','Penambahan 7','Mengurangi 7 setelah menambah 7 menghasilkan nilai awal.'],
      ['Mesin mengubah x menjadi 2x − 5. Keluaran 17 berasal dari masukan berapa?','11','6','29','Dari 2x − 5 = 17 diperoleh 2x = 22 dan x = 11.'],
      ['Jika f(x) = (x + 3)/4, bentuk inversnya adalah …','4x − 3','4x + 3','(x − 3)/4','Dari y = (x + 3)/4 diperoleh x = 4y − 3.'],
      ['Mengapa f(x) = x² untuk semua bilangan real tidak mempunyai invers yang berupa fungsi pada seluruh hasilnya?','Misalnya 2 dan −2 sama-sama menghasilkan 4.','Semua hasilnya bernilai negatif.','Nol tidak boleh dikuadratkan.','Satu keluaran 4 memiliki dua asal sehingga tidak ada satu jawaban balik yang unik.'],
      ['Pembatasan mana membuat x² dapat dibalik oleh akar kuadrat tak negatif?','x ≥ 0','Semua x kecuali 0','Semua bilangan bulat positif dan negatif','Pada x ≥ 0, setiap keluaran mempunyai satu akar tak negatif.']
    ]],
    [12,1,'Busur dan juring lingkaran','Bagian lingkaran yang dibatasi dua jari-jari dan sebuah busur disebut juring. Porsi busur dan porsi luas juring terhadap lingkaran penuh sama-sama sebesar sudut pusat dibagi 360°. Panjang memakai satuan biasa, sedangkan luas memakai satuan persegi.',[
      ['Sudut pusat 90° mengambil berapa bagian dari lingkaran?','Seperempat','Setengah','Sepertiga','90/360 = 1/4.'],
      ['Busur adalah …','Bagian keliling lingkaran antara dua titik','Daerah di luar lingkaran','Garis lurus dari pusat ke tepi','Busur mengikuti lengkungan keliling.'],
      ['Keliling lingkaran 60 cm. Berapa panjang busur bersudut pusat 120°?','20 cm','30 cm','40 cm','120/360 adalah sepertiga. Sepertiga dari 60 cm adalah 20 cm.'],
      ['Lingkaran seluas 200 cm² dibagi menjadi lima juring sama besar. Berapa luas satu juring?','40 cm²','72 cm²','20 cm²','Satu dari lima bagian sama besar mempunyai luas 200/5 = 40 cm².'],
      ['Untuk sudut pusat yang sama, jari-jari diperbesar dua kali. Bagaimana perubahan busur dan luas juring?','Busur menjadi dua kali dan luas menjadi empat kali.','Keduanya menjadi dua kali.','Busur menjadi empat kali dan luas menjadi dua kali.','Keliling sebanding dengan r, sedangkan luas sebanding dengan r².'],
      ['Dua juring memiliki sudut pusat sama pada lingkaran yang berbeda. Apakah panjang busurnya pasti sama?','Belum tentu, jari-jarinya juga menentukan panjang busur.','Pasti sama karena sudutnya sama.','Pasti berbeda walaupun jari-jarinya sama.','Sudut menetapkan proporsi keliling; keliling bergantung pada jari-jari.']
    ]],
    [12,2,'Pencacahan dan pilihan tanpa pengembalian','Prinsip perkalian menghitung pilihan berurutan. Tiga pilihan baju dan dua pilihan topi menghasilkan enam pasangan. Jika benda diambil tanpa pengembalian, banyak pilihan pada langkah berikutnya berkurang. Pertimbangkan pula apakah urutan membedakan hasil.',[
      ['Ada 3 roti dan 2 minuman. Berapa paket berbeda jika memilih satu dari tiap jenis?','6','5','3','Setiap roti dapat dipasangkan dengan dua minuman.'],
      ['Dalam pemilihan ketua dan wakil, apakah menukar kedua orang menghasilkan susunan baru?','Ya, karena perannya berbeda.','Tidak, karena jumlah orangnya sama.','Hanya jika keduanya sekelas.','Nama yang sama dapat menempati jabatan berbeda.'],
      ['Dari lima siswa dipilih seorang ketua lalu seorang wakil berbeda. Berapa susunan mungkin?','20','25','10','Ada 5 pilihan ketua dan 4 pilihan wakil.'],
      ['Dalam kantong ada 3 kelereng merah dan 2 biru. Jika yang pertama merah dan disimpan di luar, peluang berikutnya biru berapa?','2/4','2/5','1/4','Dua kelereng biru masih ada dari empat kelereng tersisa.'],
      ['Mengapa banyak tim dua orang dari lima siswa adalah 10, bukan 20?','Tiap pasangan terhitung dua kali jika urutan dianggap berbeda.','Kedua anggota harus memiliki jabatan berbeda.','Sesudah satu orang dipilih hanya ada dua orang tersisa.','Pasangan A–B dan B–A adalah tim yang sama. Jadi 5 × 4 dibagi 2.'],
      ['Dua rute berbeda tersedia untuk perjalanan pergi dan untuk pulang. Jika pulang harus memakai rute berbeda dari pergi, ada berapa pasangan rute?','2','4','1','Ada dua pilihan pergi. Setelah memilih, hanya satu rute pulang yang berbeda.']
    ]]
  ];
  return units.map(([grade,semester,title,summary,items])=>{
    const related=sma.filter(t=>t.grade===grade&&t.semester===semester&&t.subject==='Matematika');
    const base=related[0],skills=[title,'Menghitung dari model','Menilai alasan matematika'];
    return {grade,semester,subject:'Matematika',chapter:Math.max(...related.map(t=>t.chapter),0)+1,title,summary,skills,sourceTitle:base?.sourceTitle||'Capaian Pembelajaran Matematika',sourceUrl:base?.sourceUrl||'https://kurikulum.kemendikdasmen.go.id/panduan-mapel',
      questions:items.map(([prompt,good,d1,d2,why],i)=>({level:1+Math.floor(i/2),type:'single',skill:skills[Math.floor(i/2)],prompt,options:[good,d1,d2],answer:[0],why}))};
  });
}
