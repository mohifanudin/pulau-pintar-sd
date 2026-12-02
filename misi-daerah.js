'use strict';
function misiDaerah(g,s,place){
  const {one,two,order,result}=lembarDaerah();
  const code=Array.from(place).reduce((n,c)=>n+c.codePointAt(0),0);
  const base=(g<=3?2:5+g)+(code%3),extra=g<=3?1:2+s,skill=s===1?'Merencanakan pameran':'Merencanakan pojok baca';
  const caption=(s===1?'Pameran budaya':'Pojok baca')+' di '+place+' · simulasi';
  const item=s===1?'kartu karya':'buku cerita';
  const tbl={caption,headers:['Meja','Siap dipakai','Masih diperiksa'],rows:[['A',base+extra,1],['B',base,extra+2]]};
  const total=base*2+extra, waiting=extra+3, capacity=g<=3?2:g<7?3:g<10?5:7;
  const plans={caption:caption+' · aturan permainan',headers:['Pilihan','Lama per putaran','Kelompok per putaran'],rows:[['Jalur biru',6,2],['Jalur ungu',9,3]]};
  const digit=(lv,p,n,w,t)=>one(lv,skill,p,String(n),String(n+1),String(Math.max(0,n-1)===n?n+2:n-1),w,t);
  digit(1,'Dua meja perlu dibuka. Berapa '+item+' yang sudah boleh dipakai tanpa menunggu pemeriksaan?',total,'Jumlahkan yang siap di meja A dan B. Kolom pemeriksaan belum boleh digunakan.',tbl);
  one(1,skill,'Kedua meja ingin memulai dengan jumlah yang sama. Ke meja mana tambahan pertama sebaiknya diberikan?','Meja B','Meja A','Keduanya sudah sama banyak','Meja B memiliki lebih sedikit bahan yang siap.',tbl);
  digit(1,'Berapa '+item+' tambahan yang harus siap di meja B agar menyamai meja A sekarang?',extra,(base+extra)+' dikurangi '+base+' sama dengan '+extra+'.',tbl);
  one(1,skill,'Satu bahan yang sedang diperiksa di meja A ternyata boleh dipakai. Angka mana yang ikut berubah?','Siap bertambah satu dan yang diperiksa berkurang satu.','Kedua kolom bertambah satu.','Kedua kolom berkurang satu.','Benda yang sama berpindah status. Jumlah semua benda tidak berubah.',tbl);
  two(1,skill,'Pilih dua tindakan yang membuat jumlah bahan siap pakai di meja B bertambah.','Menyelesaikan pemeriksaan satu bahan B yang layak.','Memindahkan satu bahan siap pakai dari A ke B.','Memindahkan bahan dari B ke A.','Menambah label pada bahan yang masih menunggu.','Satu bahan dapat menjadi siap setelah diperiksa atau dipindahkan dalam keadaan siap.',tbl);
  digit(2,'Seluruh pemeriksaan selesai dan semua bahan layak dipakai. Berapa jumlah siap baru dari kedua meja?',total+waiting,'Gabungkan bahan siap dan '+waiting+' bahan yang sudah lolos pemeriksaan.',tbl);
  digit(2,'Pengunjung meminjam '+extra+' bahan siap dari B dan satu dari A. Berapa bahan siap yang masih ada?',total-extra-1,total+' dikurangi '+extra+' dan satu lagi.',tbl);
  digit(2,'Setiap kelompok mengambil '+capacity+' bahan siap. Berapa kelompok penuh paling banyak yang dapat dilayani sekarang?',Math.floor(total/capacity),'Bagi '+total+' dengan '+capacity+' dan hitung kelompok yang mendapat lengkap.',tbl);
  order(2,skill,'Bahan belum siap sengaja dipisahkan. Susun langkah untuk membagikannya secara tertib.',['Periksa bahan yang masih menunggu','Pindahkan yang layak ke tumpukan siap','Bagikan dari tumpukan siap dan catat jumlahnya'],'Bahan diperiksa sebelum masuk persediaan yang dapat dibagikan.',tbl);
  one(2,skill,'Ada waktu enam menit untuk satu putaran. Jalur mana dapat melayani dua kelompok sampai selesai?','Biru','Ungu','Kedua jalur selesai sebelum enam menit','Jalur biru selesai tepat pada menit keenam. Jalur ungu perlu sembilan menit.',plans);
  digit(3,'Jika kedua jalur mulai bersamaan dan berulang selama 18 menit, berapa kelompok yang selesai lewat keduanya?',12,'Biru menyelesaikan 3 × 2 kelompok. Ungu menyelesaikan 2 × 3 kelompok. Jumlahnya 12.',plans);
  one(3,skill,'Enam kelompok datang bersamaan. Setiap kelompok harus memilih jalur yang sama. Mana yang menyelesaikan seluruhnya lebih cepat?','Keduanya selesai pada menit ke-18.','Biru selesai pada menit ke-6.','Ungu selesai pada menit ke-9.','Biru perlu tiga putaran dan ungu dua putaran. Keduanya menghabiskan 18 menit.',plans);
  digit(3,'Petugas ingin menyiapkan '+(Math.floor(total/capacity)+1)+' paket berisi '+capacity+' bahan. Berapa bahan siap tambahan yang tepat diperlukan?',capacity-total%capacity,'Kebutuhan paket dikurangi '+total+' bahan yang sudah siap.',tbl);
  two(3,skill,'Satu bahan siap di A dikirim ke B, lalu satu bahan siap di B selesai dipinjam dan keluar. Pilih dua dampak akhirnya.','Jumlah siap di meja B kembali ke jumlah awal.','Jumlah siap dari kedua meja berkurang satu.','Jumlah yang menunggu pemeriksaan bertambah satu.','Meja A kembali ke jumlah awal.','Perpindahan pertama menjaga jumlah gabungan. Peminjaman menguranginya satu.',tbl);
  one(3,skill,g<7?'Saat menghitung ulang, satu bahan tertulis di A dan B padahal hanya ada satu benda. Bagaimana memperbaiki jumlah gabungan?':'Dua tim melaporkan sepuluh pengunjung per jalur. Apa yang diperlukan untuk mengetahui jumlah orang yang berbeda?',g<7?'Cari baris yang ganda dan kurangi satu dari jumlah gabungan.':'Periksa pengunjung yang tercatat pada kedua jalur.',g<7?'Tambahkan satu pada masing-masing meja.':'Jumlahkan dua catatan tanpa memeriksa.',g<7?'Jumlah gabungan sudah tepat.':'Pakai laporan dari jalur paling cepat.','Catatan ganda menghitung benda atau orang yang sama lebih dari sekali.');
  if(g<=3){
    const short={caption,headers:['Kelompok','Selesai'],rows:[['Biru',3],['Ungu',2]]};
    result[10]={level:3,type:'single',skill,prompt:'Satu kelompok lagi selesai di jalur ungu. Apakah jumlah selesai kedua jalur sekarang sama?',options:['Ya, masing-masing tiga.','Belum, ungu masih dua.','Ya, masing-masing empat.'],answer:[0],why:'Dua kelompok ungu ditambah satu menjadi tiga, sama dengan biru.',diagram:short};
    result[11]={level:3,type:'single',skill,prompt:'Satu kelompok biru ternyata tercatat dua kali. Jika catatan diperbaiki, berapa kelompok yang selesai di kedua jalur?',options:['Empat','Lima','Enam'],answer:[0],why:'Biru tinggal dua kelompok berbeda. Ditambah dua dari ungu, jumlahnya empat.',diagram:short};
  }else if(g>=7){
    const k=g+extra,initial=g>=10?4*k:2*k;
    const survey={caption,headers:['Putaran','Yang menjawab','Memilih jalur biru'],rows:[['Awal',initial,k],['Akhir',initial+2*k,2*k]]};
    result[0]={level:1,type:'single',skill,prompt:'Jumlah pemilih biru naik dua kali. Apakah persentasenya pasti naik dua kali juga? Gunakan kedua baris.',options:['Tidak, jumlah orang yang menjawab juga bertambah.','Ya, karena jumlah pemilihnya tepat dua kali.','Tidak, karena setiap survei harus menghasilkan 50%.'],answer:[0],why:'Bagian yang memilih biru harus dibandingkan dengan jumlah responden pada putaran yang sama.',diagram:survey};
    const delta=g>=10?'8⅓ poin persentase':'0 poin persentase';
    result[10]={level:3,type:'single',skill,prompt:'Hitung perubahan porsi pemilih biru dari awal ke akhir.',options:[delta,'25 poin persentase','50 poin persentase'],answer:[0],why:g>=10?'Awal ¼ = 25%. Akhir 2/6 = 33⅓%. Selisihnya 8⅓ poin persentase.':'Awal ½ dan akhir 2/4 sama-sama 50%. Selisihnya nol.',diagram:survey};
    result[11]={level:3,type:'multi',skill,prompt:'Tim mengklaim perubahan tata ruang membuat peserta lebih menyukai biru. Pilih dua pemeriksaan yang dibutuhkan untuk menilai klaim sebab-akibat itu.',options:['Periksa apakah kedua kelompok responden sebanding.','Periksa perubahan lain yang terjadi bersamaan.','Anggap dua putaran pasti mewakili semua warga.','Pakai jumlah mentah terakhir saja.'],answer:[0,1],why:'Perbedaan peserta dan perubahan lain bisa menjelaskan hasil. Dua baris ringkasan belum mengisolasi efek tata ruang.',diagram:survey};
  }
  return result.map(q=>({...q,misi:true}));
}
