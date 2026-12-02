'use strict';

function lembarDaerah(){
  const result=[];
  function q(level,type,skill,prompt,options,answer,why,diagram){
    result.push({level,type,skill,prompt,options,answer,why,diagram});
  }
  return {result,one:(l,s,p,a,b,c,w,d)=>q(l,'single',s,p,[a,b,c],[0],w,d),
    two:(l,s,p,a,b,c,e,w,d)=>q(l,'multi',s,p,[a,b,c,e],[0,1],w,d),
    order:(l,s,p,items,w,d)=>q(l,'order',s,p,items,items.map((_,i)=>i),w,d)};
}
function latihanProvinsi(g,s,region,work,alt,first,second){
  const {one,two,order,result}=lembarDaerah(),[name,domain,year]=work, [name2,domain2,year2]=alt;
  const marks={caption:'Dua kartu warisan budaya · '+region.name,headers:['Karya','Ranah','Tahun penetapan'],rows:[work.slice(0,3),alt.slice(0,3)]};
  const town=region.districts.find(d=>d[0]===first),town2=region.districts.find(d=>d[0]===second);
  const atlas={caption:'Contoh wilayah dalam '+region.name,headers:['Wilayah','SD/sederajat','SMP/sederajat'],rows:[town,town2].map(d=>[d[0],d[2],d[3]])};
  const a='Membaca kartu budaya',b='Membandingkan wilayah',c='Melakukan wawancara';
  one(1,a,'Pada dua kartu ini, apa nama karya di baris kedua?',name2,name,region.name,'Nama karya dibaca pada kolom pertama baris kedua.',marks);
  one(1,a,'Kolom mana memuat jenis atau kelompok budaya?', 'Ranah','Tahun penetapan','Wilayah sekolah','Ranah adalah pengelompokan karya dalam catatan.',marks);
  one(1,b,'Pada tabel wilayah, baris mana memuat '+town[0]+'?', 'Baris pertama','Baris kedua','Judul kolom','Baris pertama diberi label '+town[0]+'.',atlas);
  one(1,b,'Adakah tabel ini memuat nama pribadi murid?', 'Tidak, yang ditulis adalah nama wilayah dan jumlah sekolah.','Ya, semua nama murid di dalamnya.','Ya, angka menandai nomor pribadi murid.','Isi kolom adalah ringkasan pendidikan per wilayah.',atlas);
  one(1,c,'Apa sebutan untuk orang yang menjawab pertanyaan tentang pengalaman budayanya?', 'Narasumber','Judul catatan','Tanggal acara','Narasumber memberi keterangan berdasarkan pengalaman atau pengetahuannya.');
  two(1,a,'Pilih dua informasi yang bisa kamu salin persis dari kartu '+name+'.',domain,'Penetapan '+year,'Hari pertama tradisi dilakukan','Jumlah seluruh penutur','Ranah dan tahun penetapan tertulis pada kartu.',marks);
  one(1,c,'Catatan lapangan akan dipakai lagi minggu depan. Apa arti “tempat pengamatan”?','Lokasi saat kegiatan diamati','Nama penyusun buku','Urutan halaman','Tempat menjawab pertanyaan “di mana”.');
  one(2,a,'Rani menulis label untuk baris kedua. Pasangan mana sesuai?',name2+' · '+year2,name2+' · '+(Number(year2)+1),name+' · '+(Number(year)+2),'Baris kedua menempatkan '+name2+' pada penetapan tahun '+year2+'.',marks);
  one(2,b,g<4?'Jika mencari data pendidikan '+second+', nama apa yang dibaca lebih dahulu?':'Berapa SD/sederajat yang tercatat pada '+second+'?',g<4?second:String(town2[2]),g<4?first:String(town2[2]+1),g<4?region.name:String(town2[2]+2),'Cari nama wilayah di kolom pertama lalu ikuti baris ke kanan.',atlas);
  one(2,c,'Narasumber mengajarkan satu sapaan dan mengatakan sapaan itu untuk teman sebaya. Bagaimana menuliskannya?','Catat sapaan beserta pemakaiannya untuk teman sebaya.','Tulis bahwa sapaan itu cocok untuk setiap situasi.','Buang keterangan cara memakai sapaan.','Kapan suatu ungkapan dipakai merupakan bagian dari maknanya.');
  order(2,a,'Susun cara membuat label dari kartu arsip.',['Temukan karya pada kartu beridentitas jelas','Salin nama dan tahun dari baris yang sama','Periksa salinan terhadap sumbernya'],'Menyalin dari satu baris lalu memeriksa kembali mengurangi risiko tertukar.',marks);
  two(2,c,'Sebelum merekam penuturan, dua hal apa yang perlu disepakati?','Apakah narasumber bersedia direkam.','Untuk apa rekaman akan digunakan.','Berapa banyak penonton yang pasti menyukai hasilnya.','Bahwa semua ucapan bebas disebarkan tanpa bertanya.','Penutur dapat mengambil keputusan setelah mengetahui rencana penggunaan.');
  one(2,b,'Teman memberi judul tabel “Semua sekolah Indonesia”. Judul yang lebih tepat?', 'Dua contoh wilayah di '+region.name,'Semua anak yang tinggal di Indonesia','Nama seluruh sekolah di provinsi ini','Tabel hanya merangkum dua wilayah dan dua jenjang.',atlas);
  one(2,a,'Tahun pada kartu kedua salah ketik satu tahun lebih akhir. Isian mana yang memulihkannya?',String(year2),String(Number(year2)+1),String(Number(year2)-1),'Gunakan tahun pada entri '+name2+'.',marks);
  one(3,c,'Dua penutur memberi contoh sapaan berbeda. Apa yang perlu dipelajari sebelum menyimpulkan salah satu keliru?','Siapa lawan bicara, tempat, dan situasi masing-masing.','Siapa yang berbicara paling keras.','Keterangan mana yang paling pendek.','Pilihan bahasa bisa berubah menurut lawan bicara dan keadaan.');
  two(3,a,'Pilih dua simpulan yang dapat didukung oleh dua kartu di tabel ini.','Kedua nama tercantum pada daftar provinsi yang dipilih.','Setiap entri mempunyai tahun penetapan tercatat.','Setiap warga pasti menjalankan keduanya.','Keduanya pasti lahir tepat pada tahun penetapannya.','Daftar membuktikan pencatatan dan penetapan, bukan kebiasaan setiap warga.',marks);
  one(3,b,g<7?'Bolehkah dua baris ini langsung dijumlahkan lalu disebut jumlah semua sekolah provinsi?':'Jika dua wilayah mempunyai jumlah sekolah mirip, data tambahan apa membantu menguji kesamaan akses?',g<7?'Belum, tabel ini hanya dua wilayah.':'Jumlah penduduk usia sekolah, kapasitas, dan jarak tempuh.',g<7?'Boleh, dua baris selalu mewakili semua wilayah.':'Nama wilayah yang paling panjang.',g<7?'Boleh, asal diberi judul provinsi.':'Warna yang dipakai untuk mencetak tabel.','Ukuran dan cakupan data harus cocok dengan kesimpulan yang ingin dibuat.',atlas);
  one(3,c,'Setelah draf ditulis, narasumber menjelaskan satu kata tersalin keliru. Apa cara memperbaiki laporan?','Periksa bagian terkait dan catat koreksi dari narasumber.','Pertahankan karena draf sudah dicetak.','Ubah semua kutipan agar terdengar seragam.','Memeriksa kembali menjaga arti ucapan dan jejak koreksinya.');
  order(3,a,'Dua arsip menulis tahun yang berlainan untuk satu karya. Susun cara menanganinya.',['Simpan identitas kedua arsip','Periksa apakah angka merujuk pencatatan, penetapan, atau acara','Terangkan perbedaan yang terverifikasi dalam laporan'],'Angka yang berbeda bisa merujuk jenis peristiwa berbeda.');
  one(3,c,'Penutur setuju untuk tugas kelas. Kelompok ingin mengunggah rekaman ke situs umum. Apa langkah yang tepat?','Jelaskan rencana baru dan minta persetujuan untuk publikasi.','Langsung unggah karena tugasnya sudah dinilai.','Cukup ganti judul tanpa membicarakan penggunaan baru.','Persetujuan untuk kelas memiliki lingkup yang berbeda dari publikasi umum.');
  one(3,a,'Jika sebuah tradisi juga tercatat di provinsi tetangga, apa penyajian yang dapat dipertanggungjawabkan?','Cantumkan sumber dan kaitan tiap wilayah yang diketahui.','Hapus entri tetangga agar hanya ada satu pemilik.','Sebut semua variasi dari dua wilayah pasti identik.','Satu karya dapat terkait dengan beberapa wilayah dan memiliki variasi setempat.');
  return result;
}

function latihanKabupaten(g,s,province,d,table){
  const {one,two,order,result}=lembarDaerah(),[name,,sd,smp]=d;
  const a='Membaca data wilayah', b='Mengolah jumlah satuan',c='Menguji kesimpulan';
  const fmt=n=>n.toLocaleString('id-ID'),larger=sd>smp?'SD dan sederajat':'SMP dan sederajat';
  const count=g<=3?3+(g+s)%3:6+g+s;
  const demo={caption:'Contoh kegiatan membaca di '+name+' · data rekaan',headers:['Hari','Kelompok yang hadir'],rows:[['Senin',count],['Selasa',count+2],['Rabu',count-1]]};
  one(1,a,'Tabel pendidikan untuk '+name+' memuat berapa jenjang?', 'Dua','Satu','Tiga','Ada satu baris SD/sederajat dan satu baris SMP/sederajat.',table);
  one(1,a,'Nama apa yang menjadi wilayah pada judul tabel ini?',name,province.name,'Indonesia seluruhnya','Judul menyebut '+name+'.',table);
  one(1,a,'Sumber data sekolah dicatat tanggal berapa?','2 Desember 2026','2 Desember 2025','12 Februari 2026','Tanggal pada judul menunjukkan waktu rujukan.',table);
  one(1,b,'Pada contoh kegiatan membaca, berapa kelompok hadir hari Senin?',fmt(count),fmt(count+1),fmt(count+2),'Baris Senin mencatat '+fmt(count)+' kelompok.',demo);
  one(1,b,'Pada hari apa kelompok terbanyak hadir dalam contoh?', 'Selasa','Senin','Rabu','Jumlah Selasa lebih besar daripada dua hari lain.',demo);
  two(1,a,'Pilih dua label yang berlaku pada data pendidikan di tabel.','Satuan pendidikan','SD/sederajat dan SMP/sederajat','Nama murid','Rata-rata nilai ulangan','Tabel menghitung satuan pendidikan menurut dua jenjang.',table);
  one(1,b,'Apa satuan yang dipakai di tabel hari membaca?', 'Kelompok','Kabupaten','Orang per kelas','Judul kolom kedua menyebut kelompok.',demo);
  one(2,b,'Berapa selisih jumlah kelompok Selasa dan Rabu?', '3 kelompok','2 kelompok','1 kelompok',fmt(count+2)+' − '+fmt(count-1)+' = 3.',demo);
  order(2,b,'Urutkan hari dari jumlah kelompok yang paling sedikit ke paling banyak.',['Rabu','Senin','Selasa'],'Nilainya berurutan '+[count-1,count,count+2].join(', ')+'.',demo);
  one(2,a,'Jenjang mana yang jumlah satuannya lebih banyak dalam tabel wilayah ini?',larger,sd>smp?'SMP dan sederajat':'SD dan sederajat','Kedua jenjang sama banyak',fmt(sd)+' dibandingkan dengan '+fmt(smp)+'.',table);
  one(2,b,g<4?'Jika satu kelompok tambahan datang pada hari Senin, berapa jumlah Senin?':'Berapa kali hadir kelompok jika ketiga hari dijumlahkan?',fmt(g<4?count+1:3*count+1),fmt(g<4?count+2:3*count+2),fmt(g<4?count:3*count-1),g<4?'Tambahkan satu pada jumlah Senin.':'Jumlahkan semua baris: '+count+' + '+(count+2)+' + '+(count-1)+'.',demo);
  two(2,c,'Pilih dua hal yang dicantumkan saat menyalin angka dari tabel pendidikan ke laporan.','Nama wilayah dan jenjang.','Tanggal rujukan data.','Perkiraan pekerjaan semua orang tua.','Dugaan nilai rata-rata setiap kelas.','Wilayah, jenjang, dan tanggal membantu menafsirkan angka dengan tepat.',table);
  one(2,b,'Hari Rabu tersedia '+(count-2)+' meja. Jika satu kelompok perlu satu meja, apakah sudah cukup?', 'Kurang satu meja.','Tepat cukup.','Ada dua meja lebih.','Ada '+(count-1)+' kelompok untuk '+(count-2)+' meja.',demo);
  one(2,a,g<=3?'Jika ingin memeriksa jumlah sekolah, tabel mana yang perlu dibuka?':'Berapa selisih jumlah satuan dua jenjang di '+name+'?',g<=3?'Tabel satuan pendidikan':fmt(Math.abs(sd-smp)),g<=3?'Tabel kelompok yang hadir':fmt(Math.abs(sd-smp)+1),g<=3?'Daftar judul bacaan':fmt(Math.abs(sd-smp)+2),g<=3?'Pertanyaan tentang sekolah dijawab memakai tabel satuan pendidikan.':'Kurangkan jumlah yang lebih kecil dari jumlah yang lebih besar.',table);
  one(3,c,'Mila mengatakan jumlah kehadiran tiga hari sama dengan jumlah kelompok berbeda. Apa yang harus diketahui dulu?','Apakah ada kelompok yang hadir lebih dari sekali.','Apakah tabel memakai warna biru.','Apakah hari Rabu dicetak paling akhir.','Satu kelompok bisa tercatat pada beberapa hari.',demo);
  two(3,c,'Pilih dua hal yang perlu sama saat membandingkan jumlah sekolah wilayah ini pada dua tahun.','Batas wilayah yang dihitung.','Jenjang dan arti satuan yang dihitung.','Nama petugas yang mengetik harus sama.','Ukuran huruf kedua laporan harus sama.','Perubahan batas wilayah atau definisi bisa mengubah jumlah walau sekolahnya tetap.',table);
  one(3,b,'Satu kelompok berpindah jadwal dari Selasa ke Rabu. Kesimpulan mana benar?', 'Total kehadiran tiga hari tetap.','Total kehadiran bertambah dua.','Total kehadiran berkurang satu.','Satu dikurangkan pada Selasa dan satu ditambahkan pada Rabu.',demo);
  one(3,c,'Temanmu ingin memakai tabel hari membaca sebagai angka resmi pemerintah. Bagian mana perlu ia perhatikan?','Keterangan “data rekaan” pada judul.','Hari yang memiliki nilai tertinggi.','Nama wilayah yang muncul pada judul.','Contoh latihan tidak menjadi data resmi hanya karena mencantumkan nama wilayah.',demo);
  order(3,c,'Dua laporan berbeda angka untuk jenjang yang sama. Susun pemeriksaan sebelum mengambil simpulan.',['Simpan sumber dan tanggal tiap laporan','Cocokkan batas wilayah serta jenjang yang dihitung','Tulis simpulan dengan sebab perbedaan yang didukung bukti'],'Pencocokan cakupan mendahului penafsiran perubahan jumlah.',table);
  one(3,c,g<7?'Bila belum punya data sekolah tahun depan, ucapan mana yang jujur?':'Jumlah satuan naik tetapi jumlah penduduk usia sekolah naik lebih cepat. Apa yang mungkin terjadi?',g<7?'Data yang diketahui saat ini sesuai tanggal yang tercatat.':'Satuan pendidikan per penduduk usia sekolah justru bisa menurun.',g<7?'Angka tahun depan pasti persis sama.':'Rasio sekolah per penduduk pasti naik.',g<7?'Isi saja dengan angka paling tinggi.':'Jumlah sekolah dan rasionya selalu bergerak sama.','Kesimpulan harus mengikuti waktu, pembilang, dan penyebut yang didukung data.',table);
  one(3,c,'Sekolah ingin tahu apakah kegiatan membaca menarik bagi peserta. Data tambahan mana paling membantu?', 'Pendapat peserta tentang pengalaman mengikuti kegiatan.','Jumlah kecamatan di provinsi lain.','Ukuran kertas daftar hadir.','Kehadiran dan pendapat menjawab pertanyaan berbeda tentang kegiatan.',demo);
  return result;
}
