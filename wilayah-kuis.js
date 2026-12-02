'use strict';

function districtTopic(grade,semester,chapter){
  const provinceNumber=Math.floor(chapter/100), districtNumber=chapter%100;
  const p=daerahIndonesia[provinceNumber-1],d=p?.districts[districtNumber-1];
  if(!d||!Number.isInteger(grade)||grade<1||grade>12||![1,2].includes(semester))return null;
  const [district,url,sd,smp]=d,total=sd+smp,fmt=n=>n.toLocaleString('id-ID');
  const skills=['Membaca nama wilayah','Membaca tabel pendidikan','Menarik kesimpulan dari data'];
  const q=(lv,skill,prompt,right,other0,other1,why)=>({level:lv,type:'single',skill,prompt,options:[right,other0,other1],answer:[0],why});
  const table={caption:'Satuan pendidikan di '+district+' · data 2 Desember 2026',headers:['Jenjang','Jumlah satuan'],rows:[['SD dan sederajat',fmt(sd)],['SMP dan sederajat',fmt(smp)]]};
  const one=q(1,skills[0],district+' tercatat di provinsi apa?',p.name,daerahIndonesia[provinceNumber%38].name,daerahIndonesia[(provinceNumber+1)%38].name,'Daftar wilayah pendidikan menempatkan '+district+' di '+p.name+'.');
  const two=q(1,skills[1],'Lihat tabel. Apa yang dihitung pada tabel ini?','Satuan pendidikan pada dua jenjang','Jumlah murid di setiap kelas','Tinggi gedung sekolah','Judul dan nama kolom menyebut satuan pendidikan.');
  const three=q(1,skills[1],'Angka pada baris “SMP dan sederajat” adalah …',fmt(smp),fmt(smp+1),fmt(smp+2),'Di baris itu tertulis '+fmt(smp)+' satuan.');
  const four=grade<4?q(2,skills[1],'Bila ingin mengetahui jumlah sekolah dasar, baris mana yang harus dibaca?','SD dan sederajat','SMP dan sederajat','Judul tabel saja','Nama baris menunjukkan jenjang yang sedang dihitung.'):
    q(2,skills[1],'Berapa jumlah satuan pendidikan kedua jenjang dalam tabel?',fmt(total),fmt(total+1),fmt(total+3),fmt(sd)+' + '+fmt(smp)+' = '+fmt(total)+'.');
  const five=q(2,skills[0],'Mana urutan wilayah dari cakupan lebih kecil ke lebih besar?',district+' → '+p.name+' → Indonesia','Indonesia → '+p.name+' → '+district,p.name+' → Indonesia → '+district,'Kabupaten/kota berada dalam provinsi, dan provinsi berada dalam Indonesia.');
  const six=q(2,skills[2],'Untuk melihat data wilayah yang sama pada waktu lain, apa yang paling penting dicatat?','Nama wilayah, jenjang, sumber, dan tanggal','Warna halaman web saja','Nama teman yang duduk di depan','Wilayah, jenjang, sumber, dan tanggal membuat data dapat dibandingkan.');
  const seven=q(3,skills[2],'Dapatkah tabel ini langsung menjawab berapa jumlah seluruh murid di '+district+'?','Belum. Tabel menghitung sekolah, bukan murid.','Bisa, satu sekolah selalu berisi satu murid.','Bisa, cukup membaca angka paling besar.','Untuk menghitung murid perlu data jumlah murid, yang tidak ada pada dua baris ini.');
  const eight=grade<7?q(3,skills[2],'Teman menjumlahkan angka SD dan SMP lalu menyebutnya jumlah sekolah Indonesia. Bagaimana memperbaikinya?','Sebut bahwa jumlah itu hanya untuk dua jenjang di '+district+'.','Ubah kata sekolah menjadi rumah saja.','Ganti nama daerah dengan nama pulau mana saja.','Wilayah dan jenjang dalam kesimpulan harus sama dengan cakupan tabel.'):
    q(3,skills[2],'Dua daerah memiliki jumlah sekolah yang sama. Apakah itu cukup membuktikan akses pendidikan per penduduk sama?','Belum. Perlu jumlah penduduk usia sekolah, kapasitas sekolah, dan jarak.','Ya, jumlah sekolah saja menetapkan akses tiap anak.','Ya, semua sekolah memiliki kapasitas dan jarak yang sama.','Jumlah satuan pendidikan belum mengukur kapasitas atau keterjangkauan untuk setiap anak.');
  const nine=q(3,skills[2],'Dalam contoh rekaan, satu SMP baru mulai beroperasi besok. Bagaimana memperbarui laporan dengan jujur?','Verifikasi perubahan dan cantumkan tanggal baru.','Ubah angka pada laporan lama tanpa catatan.','Hapus sumber supaya tanggal tidak membingungkan.','Perbedaan tanggal harus terlihat sehingga laporan lama dan baru bisa ditelusuri.');
  for(const item of [two,three,four,seven,eight])item.diagram=table;
  return {grade,semester,chapter,subject:regionSubject,title:'Membaca data '+district,regional:true,provinceNumber,districtNumber,skills,
    summary:district+' berada di '+p.name+'. Pada 2 Desember 2026, rujukan Kemendikdasmen mencatat '+fmt(sd)+' satuan SD/sederajat dan '+fmt(smp)+' satuan SMP/sederajat di wilayah ini.',
    sourceTitle:'Kemendikdasmen · Tabel kabupaten/kota '+p.name,sourceUrl:p.url,questions:[one,two,three,four,five,six,seven,eight,nine,...latihanKabupaten(grade,semester,p,d,table),...misiDaerah(grade,semester,district)]};
}
