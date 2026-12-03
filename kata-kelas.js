'use strict';

const kosakataPerKelas=new Map();
const istilahLanjutan={
  13:[
    ['sampel','Kelompok kecil yang diamati untuk mempelajari kelompok yang lebih besar.'],
    ['median','Ukuran pemusatan yang ditemukan dengan mengurutkan data dan mencari bagian tengahnya.'],
    ['anggaran','Rencana jumlah dana untuk menjalankan kegiatan proyek.'],
    ['rubrik','Panduan penilaian yang memuat kriteria dan deskripsi mutu pekerjaan.'],
    ['populasi','Keseluruhan kelompok sasaran yang ingin dipahami peneliti.'],
    ['variabel','Besaran atau ciri yang nilainya bisa berbeda di antara pengamatan.'],
    ['hipotesis','Dugaan sementara yang bisa diuji dengan bukti.'],
    ['indikator','Tanda terukur yang dipakai untuk melihat kemajuan menuju tujuan.'],
    ['korelasi','Hubungan antara dua besaran yang dapat berubah bersama.'],
    ['replikasi','Pengulangan penelitian untuk memeriksa apakah hasilnya dapat ditemukan kembali.'],
    ['evaluasi','Penilaian sistematis terhadap proses atau hasil suatu kegiatan.'],
    ['responden','Orang yang memberikan jawaban dalam sebuah survei.'],
    ['literatur','Kumpulan karya tulis yang dipakai sebagai bahan kajian.'],
    ['abstrak','Ringkasan singkat sebuah tulisan ilmiah.'],
    ['sitasi','Rujukan pada sumber yang dipakai dalam suatu tulisan.'],
    ['metode','Cara sistematis untuk menjalankan penelitian.']
  ],
  14:[
    ['diskon','Potongan terhadap harga awal suatu barang.'],
    ['struk','Bukti pembayaran yang biasanya dicetak kasir setelah belanja.'],
    ['saldo','Jumlah dana yang tercatat tersedia pada suatu rekening.'],
    ['lusin','Satuan untuk kelompok berisi dua belas barang.'],
    ['ongkir','Singkatan sehari-hari untuk biaya pengiriman barang.'],
    ['jadwal','Daftar waktu pelaksanaan beberapa kegiatan.'],
    ['sumber','Asal informasi yang ditelusuri saat memeriksa sebuah kabar.'],
    ['arsip','Kumpulan rekaman atau dokumen yang disimpan untuk digunakan kembali.'],
    ['anggaran','Rencana pemasukan dan pengeluaran untuk periode tertentu.'],
    ['cadangan','Persediaan tambahan yang disimpan untuk kebutuhan tak terduga.'],
    ['verifikasi','Pemeriksaan untuk memastikan kebenaran sebuah informasi.'],
    ['lampiran','Berkas yang disertakan bersama sebuah pesan atau surat.'],
    ['loket','Tempat orang membeli tiket atau membayar layanan.'],
    ['antrean','Barisan orang yang menunggu giliran.'],
    ['garansi','Jaminan perbaikan barang dalam waktu tertentu.'],
    ['nota','Bukti pembelian barang yang diberikan oleh penjual.']
  ]
};
function kataMateriKelas(grade){
  if(kosakataPerKelas.has(grade))return kosakataPerKelas.get(grade);
  const words=new Map();
  for(const [i,[word,prompt]] of (istilahLanjutan[grade]||[]).entries()){
    words.set(word,{word,prompt,subject:namaJenjang(grade),level:1+Math.floor(i/4)});
  }
  for(const t of learningTopics){
    if(t.grade!==grade)continue;
    for(const q of t.questions){
      if(q.type!=='single'||q.audio||q.diagram||q.reading)continue;
      const word=q.options[q.answer[0]].toLocaleLowerCase('id').trim();
      if(!/^[a-z]{3,16}$/.test(word)||new Set(word).size<2||words.has(word))continue;
      if(q.prompt.toLowerCase().includes(word)||/huruf kapital|nama teman|pilihan berikut|di bawah ini|dengarkan|perhatikan gambar/i.test(q.prompt))continue;
      words.set(word,{word,subject:t.subject,prompt:q.prompt,level:q.level});
    }
  }
  const bank=Array.from(words.values()).sort((a,b)=>a.level-b.level||a.word.length-b.word.length);
  kosakataPerKelas.set(grade,bank);
  return bank;
}
function kataRondeKelas(grade,rule){
  if(!grade)return null;
  const bank=kataMateriKelas(grade);
  if(bank.length<rule.length)return null;
  const span=Math.min(bank.length,Math.max(rule.length*3,Math.ceil(bank.length/2)));
  const offset=Math.round((bank.length-span)*rule.bank/2);
  const byWord=new Map(bank.slice(offset,offset+span).map(row=>[row.word,row]));
  const chosen=ambilMisi('tebak-kelas-'+grade,Array.from(byWord.keys()),rule.length);
  return chosen.map(word=>{
    const {subject,prompt}=byWord.get(word);
    let letters=shuffle(Array.from(word)).join('');
    if(letters===word)letters=word.slice(1)+word[0];
    return [word,subject+' · '+prompt,'Susun huruf ini: '+Array.from(letters.toUpperCase()).join(' · '),
      'Kata dimulai dengan “'+word.slice(0,2)+'” dan berakhir dengan “'+word.at(-1)+'”.'];
  });
}
