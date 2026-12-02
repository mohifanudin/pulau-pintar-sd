/* Latihan tambahan. Setiap kelompok memuat contoh, persoalan penerapan,
   dan perubahan keadaan untuk tiga konsep yang dapat dibandingkan. */
(() => {
  'use strict';
  const banks = new Map();
  const math = new Map();
  const split = (s, separator) => s.trim().split(separator).map(x => x.trim());
  function cards(text) {
    for (const block of split(text,/\n\s*\n/)) {
      const [name,...lines] = split(block,'\n');
      banks.set(name,lines.map(line => split(line,'|')));
    }
  }
  function question(level,type,skill,prompt,options,answer,why) {
    const seed = [...prompt].reduce((s,c)=>(Math.imul(s,31)+c.codePointAt(0))>>>0,7);
    const positions=options.map((_,i)=>i);
    let state=seed;
    for(let i=positions.length-1;i>0;i--){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      const j=state%(i+1);
      [positions[i],positions[j]]=[positions[j],positions[i]];
    }
    if(type==='order'&&positions.every((v,i)=>v===i)) positions.push(positions.shift());
    const keys=answer.map(a=>positions.indexOf(a));
    if(type==='multi')keys.sort((a,b)=>a-b);
    return {level,type,skill,prompt,options:positions.map(i=>options[i]),answer:keys,why};
  }
  function cardQuestions(skill,rows,seed) {
    const result=[[],[],[]];
    for(let i=0;i<rows.length;i++){
      const row=rows[i], [label,clue,task,action,change,outcome]=row;
      const others=[1,2].map(j=>rows[(i+j)%rows.length]);
      const single=(level,prompt,correct,index,why)=>question(level,'single',skill,prompt,[correct,...others.map(r=>r[index])],[0],why);
      result[0].push(single(1,clue,label,0,'Jawabannya '+label+'. Contoh lain: '+action+'.'));
      result[1].push(single(2,task,action,3,'Jawaban yang sesuai ialah “'+action+'”. Ini contoh '+label.toLowerCase()+'.'));
      result[2].push(single(3,change,outcome,5,outcome+'.'));
    }
    // Campurkan dua kebutuhan yang benar-benar berbeda dalam satu percobaan.
    if(rows.length>=3){
      const a=rows[seed%rows.length], b=rows[(seed+1)%rows.length], c=rows[(seed+2)%rows.length];
      if(new Set([a[3],b[3],c[3],c[0]]).size===4)
        result[2].push(question(3,'multi',skill,'Kerjakan dua tugas berikut. (1) '+a[2]+' (2) '+b[2]+' Pilih satu jawaban untuk tiap tugas.',[a[3],b[3],c[3],c[0]],[0,1],'Tugas pertama: '+a[3]+'. Tugas kedua: '+b[3]+'.'));
    }
    return result;
  }
cards(`
Suku kata
ro-ti|Bagaimana kata roti dipenggal menjadi suku kata?|Bacalah “ro”, lalu tambahkan “ti”. Apa hasilnya?|roti|Jika “ro” pada roti diganti “ha”, kata apa terbentuk?|hati karena bagian akhir ti tetap
ke-la-pa|Bagaimana tiga suku kata dalam kelapa ditulis?|Gabungkan ke, la, dan pa secara berurutan.|kelapa|Dari ke-la-pa, hilangkan suku kata pertama. Bunyi apa tersisa?|lapa karena ke dihilangkan
me-ja|Bagaimana kata meja dipenggal?|Gabungkan bunyi me dengan ja. Benda apa disebut?|meja|Apa beda me-ja dan me-rah jika didengar?|Suku kata kedua berubah dari ja menjadi rah

Kalimat ajakan
Mengajak|“Mari kita rawat taman!” Apa maksud penuturnya?|Teman ingin membaca bersama. Bagaimana ia memulainya?|Ayo membaca bersama!|Ucapan “Kamu harus ikut!” membuat teman sedih. Bagaimana mengubahnya menjadi ajakan?|Katakan “Mau ikut bermain bersama kami?” agar teman boleh memilih
Menerima ajakan|“Tentu, aku mau ikut!” menunjukkan tanggapan apa?|Kamu bersedia menggambar bersama. Apa jawabmu?|Baik, aku ikut menggambar.|Temanmu menerima ajakan tetapi belum tahu tempatnya. Apa kelanjutan yang membantu?|Sebutkan tempat bertemu agar ia dapat ikut
Menolak santun|“Terima kasih, kali ini aku belum bisa.” Termasuk tanggapan apa?|Kamu sedang membantu ayah saat diajak pergi. Apa jawabanmu?|Terima kasih, aku perlu membantu ayah dulu.|Teman menolak ajakan karena harus pulang. Bagaimana kamu menghormatinya?|Biarkan ia pulang dan tawarkan bermain pada lain waktu

Huruf awal
p|Huruf apa mengawali kata pita?|Isi bagian kosong pada “_adi” agar menjadi nama tanaman penghasil beras.|Pasang huruf p untuk membentuk padi|Kartu p–i–t–a kehilangan huruf terdepan. Apa yang masih terbaca?|ita karena hanya p yang lepas
s|Apa huruf pertama dalam kata sisir?|Mana bunyi awal yang sama dengan “sapu”?|Bunyi s pada susu|Sisi memilih “asin” untuk kelompok kata berawalan s. Perbaikan apa tepat?|Ganti dengan “sabun” karena s harus di awal
l|Huruf apa paling depan pada lampu?|Nama benda berbunyi “lilin”. Huruf apa harus kamu siapkan lebih dahulu?|Ambil kartu l|Kata “lima” diganti menjadi “sima”. Bagian mana yang tetap?|Bunyi ima tetap karena hanya huruf pertama diganti

Ide pokok
Perawatan kebun|“Kami menyiram tanaman dan mencabut gulma di kebun.” Apa topiknya?|Bacaan membahas menyiram, memupuk, dan memotong ranting. Pilih judulnya.|Cara Merawat Tanaman|Paragraf perawatan tanaman disisipi “Harga sepatu naik”. Mengapa perlu dipindah?|Harga sepatu tidak menjelaskan cara merawat tanaman
Layanan perpustakaan|“Perpustakaan meminjamkan buku dan menyediakan ruang baca.” Apa yang dibicarakan?|Kalimat mana menaungi informasi meminjam dan mengembalikan buku?|Perpustakaan melayani pembaca.|Tambahan “Ada loket pengembalian” cocok dengan paragraf tentang apa?|Layanan perpustakaan karena loket membantu pengunjung
Manfaat bersepeda|“Bersepeda membuat badan bergerak dan dapat mengantar kita ke sekolah.” Apa gagasan umumnya?|Dua rincian menyebut tubuh aktif dan perjalanan singkat. Apa judul yang pas?|Manfaat Naik Sepeda|Jika “warna sadelku merah” menggantikan rincian tubuh aktif, apa yang hilang?|Salah satu bukti manfaat bersepeda

Teks petunjuk
Alat|Gunting dan penggaris dalam petunjuk kerajinan termasuk apa?|Kamu harus memotong kertas mengikuti garis. Apa yang disiapkan?|Siapkan gunting yang sesuai untuk anak|Petunjuk meminta garis sepanjang 5 cm tetapi hanya menyediakan lem. Apa yang kurang?|Penggaris agar panjang garis dapat diukur
Bahan|Kertas yang berubah menjadi kipas disebut apa dalam daftar persiapan?|Kamu akan membuat pembatas buku dari karton. Apa yang nanti menjadi pembatasnya?|Selembar karton|Karton tebal diganti tisu tipis. Bagaimana perubahan itu dapat memengaruhi hasil?|Pembatas lebih mudah tertekuk karena bahannya lebih tipis
Langkah|“Pertama lipat kertas menjadi dua.” Bagian apakah ini?|Anak sudah menyiapkan alat dan bahan. Apa yang ia ikuti selanjutnya?|Urutan tindakan membuat benda|Petunjuk menyebut “rekatkan kedua ujung” sebelum memberi tahu apa yang dipotong. Bagaimana memperjelasnya?|Sebutkan bagian yang harus dipotong sebelum merekatkan ujungnya

Urutan peristiwa
Awal|“Pagi itu Bima menemukan biji.” Jika cerita dimulai di sini, bagian apakah ini?|Sebelum ada kecambah, Bima menanam biji. Pilih peristiwa terdahulu.|Bima memasukkan biji ke tanah|Cerita dimulai ketika biji masih di tangan. Ilustrasi manakah cocok pada pembuka?|Tangan memegang biji yang belum ditanam
Peristiwa lanjutan|Kata “kemudian” biasanya mengantar bagian apa?|Rani membuat adonan, kemudian menuangkannya ke loyang. Apa yang dilakukan sesudah mengaduk?|Menuang adonan ke loyang|Penulis menukar urutan menuang dan membuat adonan. Mengapa membingungkan?|Adonan belum tersedia untuk dituang
Penutup|“Akhirnya kami sampai di rumah.” Kalimat ini berada di bagian apa?|Sesudah motornya diperbaiki, Nia bisa pulang. Apa akhir ceritanya?|Nia tiba kembali di rumah|Jika cerita berakhir pada perjalanan pulang, kalimat baru mana berfungsi sebagai penutup?|Keluarga menyambutnya saat sampai di rumah

Teks deskripsi
Penglihatan|“Atapnya merah dan menjulang.” Indra apa dipakai mengamati?|Gambarkan taman melalui warna bunga yang terlihat.|Kelopak bunga tampak ungu muda|Mengapa kalimat “Dindingnya hijau pucat” lebih membantu daripada “Bagus sekali”?|Warna dapat dibayangkan dengan lebih jelas daripada penilaian umum
Pendengaran|“Terdengar derit pintu.” Indra apa menangkapnya?|Deskripsikan suasana pasar lewat bunyi.|Teriakan penjual bersahutan|Bacaan berlatar malam sunyi. Rincian bunyi apa dapat menegaskan suasana?|Bunyi detak jam terdengar jelas dalam keheningan
Perabaan|“Permukaannya kasar saat disentuh.” Indra apa berperan?|Gambarkan permukaan kulit buah dari sentuhan.|Kulitnya berbintil saat diraba|Dua kain tampak sama warnanya. Bagaimana deskripsi membedakannya tanpa membahas warna?|Bandingkan teksturnya, misalnya licin dan kasar

Surat pribadi
Sapaan|“Halo, Nisa!” termasuk bagian mana dalam surat teman?|Kamu baru mulai menulis surat untuk sahabat. Pilih pembukanya.|Hai, Rini, apa kabar?|Surat untuk nenek disalin dari surat untuk teman sebaya. Bagian mana perlu disesuaikan?|Sapaan dan pilihan kata agar santun kepada nenek
Isi|“Kemarin kami berkemah di tepi danau.” Bagian ini menyampaikan apa?|Kamu hendak menceritakan pengalaman pertama bermain angklung. Kalimat mana cocok?|Kemarin aku mencoba dua nada bersama teman.|Surat bertanya kabar teman namun langsung diakhiri tanpa cerita yang dijanjikan. Apa tambahan tepat?|Ceritakan pengalaman yang dijanjikan pada bagian isi
Penutup|“Salam hangat, Jati.” Bagian ini disebut apa?|Kamu selesai bercerita. Pilih kalimat yang menjaga percakapan berlanjut.|Kutunggu ceritamu, ya.|Surat sampai tanpa tanda tangan atau nama pengirim. Informasi mana perlu dipulihkan?|Nama penulis supaya penerima tahu siapa yang berkirim surat

Fakta dan opini
Fakta terukur|“Panjang pita 12 cm.” Ini jenis pernyataan apa?|Pilih pernyataan yang dapat dicek dengan timbangan.|Massa paket itu 2 kg.|Dua orang menaksir panjang tali secara berbeda. Bagaimana menguji klaim panjangnya?|Ukur tali yang sama memakai satuan dan titik awal yang sama
Opini|“Taman ini paling nyaman.” Termasuk pernyataan apa?|Seorang siswa ingin menyatakan seleranya. Mana yang sesuai?|Menurutku, lukisan itu sangat menarik.|Bolehkah hasil survei lima penyuka lagu disebut bukti bahwa semua anak menyukainya?|Tidak, pilihan lima anak tidak mewakili semua anak
Fakta catatan|“Daftar hadir mencatat 19 peserta.” Klaim ini berdasarkan apa?|Panitia mengatakan 22 buku telah dipinjam. Bukti apa paling sesuai?|Catatan peminjaman pada tanggal tersebut|Dua daftar hadir berbeda tanggal menghasilkan jumlah berlainan. Apa langkah sebelum menyebut salah hitung?|Samakan tanggal yang dibandingkan karena pesertanya dapat berbeda

Ringkasan
Gagasan utama|Informasi yang tetap penting walaupun contoh dihapus disebut apa?|Bacaan menjelaskan lebah memindah serbuk sari saat mencari nektar. Apa isi ringkasnya?|Lebah membantu penyerbukan saat mencari nektar.|Ringkasan hanya menyebut warna bunga. Apa masalahnya?|Peran lebah yang menjadi pokok bahasan hilang
Rincian pendukung|Contoh yang menerangkan gagasan utama disebut apa?|Ringkasan sudah menyatakan banjir menghambat perjalanan. Apa satu rincian relevan?|Jembatan ditutup sehingga kendaraan memutar.|Artikel memuat lima nama jalan terdampak. Bagaimana memadatkannya tanpa membuang akibat utama?|Sebutkan beberapa jalan tertutup dan pertahankan akibatnya bagi warga
Simpulan setia teks|Ringkasan yang mempertahankan makna sumber memiliki ciri apa?|Sumber mengatakan “sebagian peserta berjalan kaki”. Pilih bentuk ringkas yang setia.|Sebagian peserta datang berjalan kaki.|Penulis ringkasan mengganti “mungkin” menjadi “pasti”. Mengapa harus diperbaiki?|Tingkat kepastian berubah melampaui isi sumber
`);
cards(`
Hello
Hello!|Apa sapaan saat baru bertemu?|Edo melihat teman baru. Apa yang dapat Edo katakan?|Hello, I am Edo.|“Goodbye!” diucapkan saat mulai berkenalan. Apa yang perlu diubah?|Ganti dengan “Hello!” karena pertemuan baru dimulai
Goodbye!|Ucapan apa digunakan saat berpisah?|Temanmu akan pulang. Apa ucapanmu?|Bye, see you tomorrow!|Pesan “See you tomorrow” dikirim Jumat. Kapan waktu yang disebut?|Sabtu, karena tomorrow berarti besok
Thank you!|Apa ungkapan saat menerima bantuan?|Buku yang jatuh dikembalikan teman. Bagaimana menanggapinya?|Thank you for helping me.|Teman membalas ucapan terima kasihmu dengan “You’re welcome”. Apa maksudnya?|Ia berkata “sama-sama”, bukan memberi salam perpisahan

Colours
Red|Bagaimana mengatakan merah?|Pilih label untuk krayon merah.|A red crayon|Instruksi “Colour the roof red” berlaku pada bagian mana?|Atap diberi warna merah
Blue|Apa bahasa Inggris biru?|Kamu melihat tas biru. Bagaimana menyebutnya?|A blue bag|“My bag is blue, not black.” Pilih tas milik pembicara.|Tas biru karena warna hitam disangkal
Yellow|Bagaimana mengatakan kuning?|Tulis label Inggris untuk lingkaran kuning.|A yellow circle|Dalam “one yellow star and two blue stars”, bintang kuning ada berapa?|Satu, sedangkan dua lainnya biru

Numbers
Three|Bagaimana menulis angka 3 dalam bahasa Inggris?|Ada dua kelereng lalu ditambah satu. Sebutkan jumlahnya dalam bahasa Inggris.|Three marbles|“Take three; leave one.” Dari empat benda, berapa yang tetap di meja?|Satu karena tiga diambil
Five|Angka berapa berbunyi “faiv” dalam bahasa Inggris?|Lengkapi urutan “three, four, …”.|Five comes next|“I have five; you have two fewer.” Berapa milikmu?|Three karena five dikurangi two
Eight|Angka 8 ditulis bagaimana dalam bahasa Inggris?|Hitung dua kelompok berisi empat bola. Pilih labelnya.|Eight balls|“Eight pencils for two children, equally.” Berapa bagian tiap anak?|Four karena delapan dibagi dua sama banyak

Family
Mother|Apa sebutan bahasa Inggris untuk ibu?|Sita mengenalkan ibunya. Apa yang ia katakan?|This is my mother.|“My mother is Beni’s sister.” Apa hubungan Beni dengan pembicara?|Beni pamannya karena ia saudara laki-laki ibu
Brother|Apa sebutan untuk saudara laki-laki?|Ari menunjukkan Danu, adik laki-lakinya. Pilih kalimatnya.|Danu is my brother.|“Rina and I have the same parents. I am a boy.” Siapa pembicara bagi Rina?|Saudara laki-laki Rina
Grandfather|Bagaimana menyebut kakek?|Tom mengenalkan ayah dari ibunya. Pilih sebutannya.|My grandfather|“Grandfather is my father’s father.” Di sisi keluarga mana kakek ini?|Di pihak ayah karena yang dimaksud ayah dari ayah

Greetings
Good morning|Apa sapaan pagi dalam bahasa Inggris?|Masuk kelas pukul 08.00, bagaimana menyapa guru?|Good morning, Ma’am.|Pentas dimulai pukul 08.00. Apa yang perlu diperbaiki dari “Good evening, everyone”?|Gunakan “Good morning” karena acaranya pagi
Good afternoon|Sapaan apa cocok pukul dua siang?|Kamu bertemu guru sepulang makan siang. Apa ucapanmu?|Good afternoon, Sir.|Undangan berubah dari 09.00 ke 14.00. Bagaimana salam pembukanya berubah?|Dari good morning menjadi good afternoon
Good night|Ucapan apa lazim saat hendak tidur?|Adik bersiap naik ke tempat tidur. Pilih ucapanmu.|Good night, sleep well.|Teman datang berkunjung pukul tujuh malam. Mengapa “Good night” kurang cocok untuk menyambut?|Gunakan “Good evening” saat bertemu, sedangkan “Good night” lazim saat berpisah atau tidur

Classroom objects
Ruler|Benda apa dalam bahasa Inggris untuk penggaris?|“Draw a straight line.” Alat kelas mana membantu?|Use a ruler.|“The ruler is under the notebook.” Apa yang perlu diangkat untuk melihat penggaris?|Buku catatan karena penggaris ada di bawahnya
Eraser|Apa bahasa Inggris penghapus?|“I made a pencil mistake.” Apa yang dibutuhkan?|An eraser|“Bring your eraser, not your sharpener.” Benda mana ditinggal?|Rautan karena yang diminta hanya penghapus
Board|Apa bahasa Inggris untuk papan tulis kelas?|Guru menunjuk tulisan besar di depan. Lengkapi “Look at the …”.|Look at the board.|“Write on paper; read from the board.” Di mana murid menulis?|Di kertas meskipun bacaan ada di papan

Daily activities
Wake up|Apa ungkapan Inggris untuk bangun tidur?|Ali membuka mata setelah tidur malam. Ucapannya?|I wake up.|“I wake up before I eat.” Aktivitas apa pasti lebih awal?|Bangun tidur mendahului makan
Have lunch|Apa ungkapan untuk makan siang?|“It is noon. We are hungry.” Kegiatan apa cocok?|We have lunch.|“After lunch we read.” Kapan kegiatan membaca dilakukan?|Sesudah makan siang
Brush my teeth|Apa ungkapan “menyikat gigiku”?|Pilih kegiatan yang memakai toothbrush.|I brush my teeth.|“I brush my teeth twice a day.” Jika catatan hanya satu kali, apa kekurangannya?|Satu kegiatan menyikat gigi lagi untuk memenuhi twice

Describing people
Tall|Kata Inggris apa berarti tinggi untuk orang?|“Nina can reach the high shelf.” Bagaimana menggambarkan tinggi Nina bila dibanding anak lebih pendek?|Nina is tall.|“Lia is taller than Wati.” Apakah Wati pasti paling pendek di kelas?|Tidak, kalimat hanya membandingkan Lia dan Wati
Curly|Kata apa berarti keriting untuk rambut?|Describe hair that forms curls.|She has curly hair.|“He has short curly hair.” Dua ciri apa harus tampak?|Rambut pendek dan keriting
Helpful|Sifat apa berarti suka membantu?|“Rudi carries a friend’s books.” Pilih sifat yang sesuai.|Rudi is helpful.|Jika penulis ingin membuktikan sifat helpful, rincian apa menguatkannya?|Tokoh membantu temannya merapikan barang

Buying fruit
Price|Apa arti price pada label buah?|Kamu ingin tahu harga satu mangga. Pertanyaanmu?|How much is one mango?|“Two for Rp6.000, single Rp4.000.” Berapa hematnya bila membeli sepasang?|Rp2.000 karena dua harga satuan berjumlah Rp8.000
Change|Apa arti change ketika kasir mengembalikan uang?|Total Rp7.000 dibayar dengan Rp10.000. Apa yang kamu terima?|Rp3.000 in change|“Keep the change” setelah membayar lebih berarti apa?|Penjual boleh menyimpan uang kembaliannya
A kilo|Apa arti a kilo of oranges?|Kamu membeli jeruk berdasarkan massa, bukan jumlah buah. Apa permintaanmu?|A kilo of oranges, please.|Dua kantong masing-masing half a kilo digabung. Label mana sesuai?|One kilo karena dua setengah kilogram membentuk satu kilogram

Library directions
Turn left|Apa arti belok kiri dalam petunjuk Inggris?|Pintu buku anak ada di kiri. Beri petunjuk saat sampai simpang.|Turn left at the corner.|“Pass the desk, then turn left.” Apa yang salah jika langsung berbelok sebelum meja?|Titik beloknya terlalu awal karena meja harus dilewati dahulu
Next to|Ungkapan apa berarti tepat di samping?|Rak komik berdampingan dengan meja. Bagaimana menerangkannya?|The comics are next to the desk.|“Next to” menggantikan “opposite”. Apa perubahan pada denah?|Letaknya bergeser dari berhadapan menjadi berdampingan
Between|Apa kata Inggris untuk di antara?|Atlas berada di tengah kamus dan ensiklopedia. Pilih petunjuknya.|The atlas is between the two books.|Urutan kiri ke kanan dictionary–atlas–story. Jika atlas dan story ditukar, apa di tengah?|Story karena menempati posisi kedua

Healthy habits
Drink water|Ungkapan apa berarti minum air?|“I am thirsty after playing.” Pilih jawaban yang sesuai.|I drink some water.|“Bring water before practice.” Apa yang perlu dilakukan lebih dahulu?|Menyiapkan air sebelum latihan dimulai
Wash hands|Bagaimana mengatakan mencuci tangan?|“Before eating, I clean my hands.” Pilih kegiatan itu.|I wash my hands.|“Wash your hands after gardening and before lunch.” Kapan satu cuci tangan memenuhi kedua petunjuk?|Setelah berkebun selesai dan sebelum mulai makan
Get enough sleep|Apa arti istirahat tidur yang cukup dalam bahasa Inggris?|Pilih kalimat tentang kebiasaan tidur teratur.|I go to bed at a regular time.|“I felt tired because I stayed up late.” Apa penyebab yang disebut dalam kalimat?|Begadang karena because menerangkan sebab rasa lelah

Past events
Went|Bentuk lampau go adalah apa?|Lengkapi “Yesterday we … to the lake.”|We went to the lake.|Kalimat “Tomorrow we went” hendak tetap bercerita tentang kemarin. Apa yang diganti?|Ganti tomorrow dengan yesterday agar cocok dengan went
Saw|Bentuk lampau see adalah apa?|Pilih kalimat untuk “Aku melihat pelangi kemarin”.|I saw a rainbow yesterday.|“I saw birds before it rained.” Peristiwa manakah terdahulu?|Melihat burung terjadi sebelum hujan
Did not play|Bagaimana menyangkal kegiatan bermain pada masa lampau?|Hujan kemarin membuat mereka tidak bermain. Pilih kalimatnya.|They did not play yesterday.|Mengapa “did not played” perlu diperbaiki?|Sesudah did not dipakai bentuk dasar play
`);
// Paket numerasi menyediakan pertanyaan konteks terpisah untuk tiap kelas dan semester.
  // w adalah angka yang salah namun masih masuk akal pada operasi tersebut.
  function numbers(route, text) {math.set(route,split(text,'\n').map(line=>split(line,'|')));}
  numbers('1/1',`
1|Bilangan tepat sesudah 7?|8|6|9|Saat maju satu langkah dari 7 kita tiba di 8.
1|Mana lebih sedikit dari lima kancing?|4 kancing|6 kancing|7 kancing|Empat muncul sebelum lima dalam urutan bilangan.
1|Ada enam titik. Jika dikelompokkan lima dan sisanya, berapa sisanya?|1|2|5|Enam sama dengan lima ditambah satu.
1|Bilangan apa berada di antara 3 dan 5?|4|2|6|Urutannya adalah 3, 4, 5.
1|Berapa jumlah jari satu tangan ditambah tiga?|8|7|9|Lima jari ditambah tiga sama dengan delapan.
1|Mana yang menunjukkan kelompok kosong?|0|1|10|Nol menunjukkan tidak ada anggota.
1|Dua pasang sandal berisi berapa sandal satuan?|4|2|6|Tiap pasang berisi dua, jadi 2 + 2 = 4.
2|Lima kupu-kupu hinggap, lalu dua pergi. Berapa tinggal?|3|7|2|Lima dikurangi dua sama dengan tiga.
2|Satu kantong berisi 4 biji, yang lain 3. Berapa jika disatukan?|7|6|8|4 + 3 = 7.
2|Mira punya dua stik. Agar menjadi enam, perlu berapa lagi?|4|3|8|2 + 4 = 6.
2|Ada sembilan kursi dan tujuh anak. Berapa kursi kosong jika satu anak satu kursi?|2|1|3|9 − 7 = 2.
2|Tujuh kartu disusun, dua menghadap bawah. Berapa yang menghadap atas?|5|7|9|7 − 2 = 5.
2|Dari angka 2 maju tiga langkah. Berhenti di angka berapa?|5|4|6|Langkahnya menuju 3, 4, lalu 5.
2|Kelompok pertama 6 orang, berikutnya 4. Selisihnya?|2|4|10|6 − 4 = 2.
3|Ada 4 pot. Datang 3, lalu 2 dibawa pulang. Berapa pot sekarang?|5|6|9|4 + 3 − 2 = 5.
3|Dua kotak bersama-sama berisi 8 biji. Kotak pertama 3. Jika satu biji dari kotak kedua masuk ke pertama, isi keduanya menjadi apa?|4 dan 4|3 dan 5|5 dan 5|Mula-mula 3 dan 5. Satu berpindah sehingga menjadi 4 dan 4.
3|Mana dua kelompok berbeda ukuran yang jumlahnya tepat sepuluh?|6 dan 4|5 dan 5|6 dan 5|6 + 4 = 10 dan kedua ukuran berbeda.
3|Lala duduk ketiga dari depan pada baris lima anak. Berapa anak di belakangnya?|2|3|4|Sesudah urutan ketiga masih ada urutan keempat dan kelima.
3|Ari menghitung benda yang sama dua kali sehingga mendapat 7. Berapa jumlah sebenarnya jika hanya satu benda terhitung dua kali?|6|8|5|Satu hitungan tambahan harus dikurangi sekali.
3|Tujuh kue untuk tiga anak, masing-masing mendapat dua. Berapa sisa?|1|2|4|Tiga kali dua menghabiskan enam kue.
3|Tiga kotak berisi 1, 2, dan 3 bola. Satu bola dipindah dari kotak ketiga ke pertama. Apa yang berubah?|Ketiganya kini berisi 2|Jumlah semua bola bertambah|Kotak kedua menjadi kosong|Isi baru adalah 2, 2, dan 2. Jumlahnya tetap enam.
`);
  // Baris ringkas: pertanyaan, kunci, dua hasil pengecoh, dan bukti penghitungan.
  function mathRows(key,text) {
    const data=split(text,'\n').map((s,i)=>[Math.floor(i/7)+1,...split(s,'|')]);
    math.set(key,data);
  }
  mathRows('1/2',`
Bentuk sisi uang logam jika dilihat dari depan?|Lingkaran|Segitiga|Persegi|Tepinya melengkung membentuk lingkaran.
Berapa sudut segitiga?|3|4|2|Segitiga memiliki tiga pojok.
Pita 4 jengkal dan 6 jengkal diukur anak yang sama. Mana lebih panjang?|Pita 6 jengkal|Pita 4 jengkal|Keduanya sama|Enam jengkal melebihi empat.
Setelah A-B-A-B pada pola berulang, apa berikutnya?|A|B|C|Pasangan AB diulang.
Benda mana menyerupai kubus?|Dadu biasa|Kelereng|Kaleng minum|Dadu berbentuk kotak dengan enam sisi persegi.
Mana permukaan yang mudah menggelinding ke berbagai arah?|Permukaan bola|Sisi datar buku|Sisi datar penghapus|Bola membulat ke semua arah.
Apa nama garis tepi penggaris yang tidak membelok?|Lurus|Lengkung|Zigzag|Tepi panjang penggaris membentuk garis lurus.
Kertas persegi dilipat dari satu sudut ke sudut yang berhadapan sepanjang diagonal. Bentuk bagian yang tampak?|Segitiga|Lingkaran|Persegi panjang|Diagonal membagi persegi menjadi dua segitiga.
Tali panjangnya 7 klip, tali lain 5 klip yang sama. Selisih?|2 klip|3 klip|12 klip|7 − 5 = 2.
Pola tepuk-diam-diam diulang. Bunyi keempat?|Tepuk|Diam|Dua tepuk|Bunyi keempat memulai kelompok baru.
Manakah benda yang bisa berdiri pada alas bundar?|Kaleng silinder|Bola bulat|Dadu kubus|Kaleng mempunyai alas datar berbentuk lingkaran.
Papan A memuat 5 kubus, B memuat 3 kubus sama besar secara berjajar. Papan mana lebih pendek jika pas?|B|A|Sama|Tiga kubus berjajar lebih pendek dari lima.
Mira meletakkan enam stik sama panjang tanpa celah. Jika dua stik diambil dari ujung, berapa stik tersisa?|4|2|8|6 − 2 = 4.
Dua persegi sama ukuran ditempel sepanjang satu sisi penuh. Bentuk luar gabungannya?|Persegi panjang|Segitiga|Lingkaran|Gabungan memiliki empat sisi dengan panjang dua kali lebarnya.
Dina memakai klip besar, Lani klip kecil untuk tali yang sama. Siapa kemungkinan mendapat hitungan lebih besar?|Lani|Dina|Selalu sama|Lebih banyak klip kecil diperlukan menutup panjang sama.
Dalam pola merah-biru-kuning berulang, warna urutan ketujuh?|Merah|Biru|Kuning|Enam pertama dua putaran, ketujuh kembali merah.
Dua anak mengukur meja dengan stik sama. Seorang membuat celah di antara stik. Apa pengaruhnya?|Ia bisa mencatat terlalu sedikit stik|Meja menjadi lebih pendek|Stiknya bertambah panjang|Celah menutup jarak tanpa dihitung sebagai stik.
Raka menyebut semua benda bulat sebagai bola. Contoh mana menunjukkan masalahnya?|Koin tampak bundar tetapi pipih|Kelereng berbentuk bola|Bola tenis membulat|Koin merupakan benda pipih, berbeda dari bentuk bola.
Tiga pita berurutan 2, 4, dan 6 klip. Jika pola panjangnya diteruskan, pita berikutnya?|8 klip|7 klip|12 klip|Tiap pita bertambah dua klip.
Dua segitiga sama besar hasil memotong persegi mengikuti diagonal dapat mengembalikan bentuk asal bagaimana?|Satukan sepanjang bekas potongan|Tempelkan hanya ujungnya|Jauhkan kedua sisi panjang|Bekas diagonal yang direkatkan kembali mengembalikan persegi.
Pada susunan lingkaran-persegi-persegi, bagian keempat hilang dan bagian kelima persegi. Apa bagian keempat?|Lingkaran|Persegi|Segitiga|Pola dimulai lagi setelah tiga bentuk.
`);
// Tiga soal tiap baris: mengenali, menggunakan, kemudian menyelesaikan kasus.
  function numericUnit(route,source){
    const data=[];
    for(const line of split(source,'\n')){
      const fields=split(line,'|');
      for(let level=1;level<=3;level++){
        const [prompt,key,why]=fields.slice((level-1)*3,level*3);
        const n=Number(key),d=Number.isInteger(n)?(n<20?1:n<120?5:10):0.1;
        const wrong=[n+d,n-d<0?n+2*d:n-d].map(x=>Math.round(x*100000)/100000);
        data.push([level,prompt,String(n).replace('.',','),...wrong.map(x=>String(x).replace('.',',')),why]);
      }
    }
    math.set(route,data);
  }
  numericUnit('2/1',`
Berapa puluhan pada 73?|7|73 = 7 puluhan + 3 satuan.|Empat ikat isi 10 dan enam lidi lepas berjumlah berapa?|46|4 × 10 + 6 = 46.|Dari 58 lidi, tukar 10 lidi lepas menjadi seikat. Jika mula-mula hanya 4 ikat, berapa ikat sekarang?|5|Satu ikat baru ditambah empat ikat lama.
Nilai angka 8 dalam 81?|80|8 ada pada tempat puluhan.|Jumlah 34 dan 25?|59|30 + 20 + 4 + 5 = 59.|Kas berisi 46 koin. Datang 28 lalu 14 dipakai. Sisa?|60|46 + 28 − 14 = 60.
Bilangan tepat sebelum 60?|59|Mundur satu dari 60.|Ada 62 lembar, 17 terpakai. Tersisa?|45|62 − 17 = 45.|Suatu bilangan dikurangi 18 menjadi 39. Bilangannya?|57|39 + 18 = 57.
Berapa satuan pada 40?|0|40 terdiri atas 4 puluhan tanpa satuan lepas.|Dua bilangan 71 dan 17. Selisih keduanya?|54|71 − 17 = 54.|Eka menulis 25 untuk lima puluh dua. Berapa selisih nilai catatan dan yang dimaksud?|27|52 − 25 = 27.
Lengkapi 12, 14, 16, … dengan pola tambah dua.|18|16 + 2 = 18.|Dari 23 maju tiga lompatan dengan tiap lompatan 5. Sampai mana?|38|23 + 15 = 38.|Mulai dari 19 dan lanjutkan pola tambah 4. Setelah berapa lompatan tiba di 35?|4|Selisih 16 dibagi 4.
Angka apa pada tempat puluhan bilangan 96?|9|9 bernilai 90.|Tujuh puluhan dikurangi dua puluhan tersisa berapa satuan?|50|70 − 20 = 50.|Angka satuan bilangan dua angka adalah 3. Puluhannya dua lebih besar dari satuannya. Berapa bilangan itu?|53|Puluhannya 3 + 2 = 5.
Empat puluh delapan ditulis berapa?|48|Empat puluhan dan delapan satuan.|Berapa lagi dari 47 agar menjadi 70?|23|70 − 47 = 23.|Dua kotak berisi 29 dan 31 kartu. Berapa kartu harus dipindah dari kotak kedua ke pertama agar sama?|1|Setelah satu dipindah kedua kotak berisi 30.
`);
  numericUnit('2/2',`
Satu jam berapa menit?|60|Satu putaran jarum menit adalah 60 menit.|Latihan mulai pukul 08.00 selama 30 menit. Menit berapa setelah pukul delapan selesai?|30|08.00 + 30 menit = 08.30.|Dari pukul 07.45 ke 08.15 ada berapa menit?|30|15 menit menuju 08.00 dan 15 menit lagi.
Satu meter berapa sentimeter?|100|1 m = 100 cm.|Pita 60 cm ditambah 25 cm. Panjang total dalam cm?|85|60 + 25 = 85.|Dari pita satu meter dipotong 34 cm dan 21 cm. Sisa cm?|45|100 − 34 − 21 = 45.
Enam pasangan sepatu berisi berapa sepatu?|12|6 × 2 = 12.|Tabel jumlah tas: Senin 7, Selasa 9. Berapa tas dari dua hari?|16|7 + 9 = 16.|Catatan: 7 tas merah dan 9 biru. Dua tas biru ternyata merah. Berapa tas merah setelah koreksi?|9|7 + 2 = 9.
Setengah jam berapa menit?|30|60 dibagi 2.|Pukul 10.15 ditambah 10 menit. Berapa menit lewat sepuluh?|25|15 + 10 = 25.|Dua kegiatan masing-masing 15 menit dipisah istirahat 5 menit. Total menit dari mulai sampai akhir?|35|15 + 5 + 15 = 35.
Mana panjang yang sama dengan 2 m dalam cm?|200|2 × 100 = 200.|Garis dari angka 3 ke angka 12 di penggaris. Berapa cm panjangnya?|9|12 − 3 = 9.|Sebuah garis 14 cm dimulai pada angka 4. Angka apa di ujungnya?|18|4 + 14 = 18.
Dalam turus, empat garis tegak dicoret satu garis miring menunjukkan berapa?|5|Satu kelompok tersebut bernilai lima.|Diagram: 3 gambar apel, tiap gambar 2 buah. Berapa buah?|6|3 × 2 = 6.|Diagram apel 4 gambar, pir 2 gambar. Satu gambar berarti 3 buah. Berapa selisih jumlah buah?|6|(4 − 2) × 3 = 6.
Berapa hari dalam seminggu?|7|Senin sampai Minggu ada tujuh hari.|Paket tiba 3 hari setelah tanggal 12. Tanggal berapa?|15|12 + 3 = 15.|Tanaman disiram tiap dua hari mulai tanggal 4. Pada tanggal berapa penyiraman ketiga?|8|Urutannya 4, 6, 8.
`);
  numericUnit('3/1',`
Nilai angka 7 dalam 745?|700|7 menempati ratusan.|Enam ratus, empat puluh, dan tiga digabung menjadi?|643|600 + 40 + 3 = 643.|Dari 386 tambahkan satu ratusan lalu kurangi dua puluhan. Hasilnya?|466|386 + 100 − 20 = 466.
Bilangan sesudah 399?|400|399 + 1 = 400.|Tambahkan 145 dan 216.|361|145 + 216 = 361.|Persediaan 245 buku, datang 128 dan dipinjam 76. Tersisa?|297|245 + 128 − 76 = 297.
Enam kelompok masing-masing dua isi. Berapa isi semuanya?|12|6 × 2 = 12.|Ada 8 rak masing-masing 5 buku. Total?|40|8 × 5 = 40.|Sembilan kotak isi 6, dua kotak disumbangkan seluruhnya. Berapa isi yang tinggal?|42|(9 − 2) × 6 = 42.
Berapa puluhan penuh dalam 90?|9|9 × 10 = 90.|Ada 72 bola dikemas per 8. Banyak kemasan?|9|72 ÷ 8 = 9.|48 bola dibagi ke 6 tim. Tiap tim memberikan 2 bola ke gudang. Berapa bola tinggal pada tiap tim?|6|48 ÷ 6 − 2 = 6.
Berapakah 4 × 4?|16|4 + 4 + 4 + 4 = 16.|Barisan kursi terdiri atas 7 baris yang masing-masing 4. Berapa jumlah kursi?|28|7 × 4 = 28.|Tersedia 32 kursi untuk 6 baris isi 5. Berapa kursi diletakkan di luar barisan?|2|32 − 6 × 5 = 2.
Angka puluhan dari 508?|0|508 = 500 + 0 + 8.|Kenaikan dari 278 ke 300 berapa?|22|300 − 278 = 22.|Bilangan tiga angka memiliki 2 ratusan. Puluhannya 4 dan satuannya dua kali puluhannya. Berapa bilangannya?|248|Satuannya 8.
Lima kali tiga berapa?|15|5 × 3 = 15.|Tiga kantong masing-masing 9 biji dan satu biji lepas. Total?|28|3 × 9 + 1 = 28.|36 biji dibagi ke kantong isi 4 atau isi 6. Berapa lebih banyak kantong jika memakai isi 4?|3|36 ÷ 4 − 36 ÷ 6 = 9 − 6.
`);
  numericUnit('3/2',`
Satu kue dibagi empat sama besar. Berapa penyebut satu potongnya?|4|Penyebut menyatakan jumlah bagian sama besar.|Tiga dari delapan potong dimakan. Berapa potong tersisa?|5|8 − 3 = 5.|Dua kue sama besar masing-masing dibagi empat. Lima potong dimakan. Berapa potong tersisa?|3|8 − 5 = 3.
Berapa sisi segi lima?|5|Segi lima mempunyai lima ruas sisi.|Dua segitiga terpisah memiliki berapa sudut seluruhnya?|6|2 × 3 = 6.|Dua persegi sisi 3 cm digabung sepanjang satu sisi jadi persegi panjang. Berapa cm keliling bentuk baru?|18|Ukuran baru 6 × 3 cm, keliling 2 × 9.
Satu kilogram berapa gram?|1000|1 kg = 1000 g.|Berapa gram dalam setengah kilogram?|500|1000 ÷ 2 = 500.|Satu kilogram tepung dipakai 250 g lalu 300 g. Sisa gram?|450|1000 − 250 − 300 = 450.
Berapa cm dalam 3 meter?|300|3 × 100 = 300.|Tiga pita 20 cm disambung tanpa bertumpuk. Total panjang cm?|60|3 × 20 = 60.|Tali 2 m dipotong empat sama panjang. Berapa cm tiap potong?|50|200 ÷ 4 = 50.
Seperdua ditulis dengan pembilang berapa?|1|Dalam 1/2 angka atasnya 1.|Separuh dari 18 kelereng sebanyak berapa?|9|18 ÷ 2 = 9.|Setengah dari 20 anak memilih biru. Dari sisanya, 4 memilih hijau. Berapa yang belum memilih?|6|20 − 10 − 4 = 6.
Berapa sudut siku-siku pada satu persegi panjang?|4|Keempat pojoknya siku-siku.|Empat sisi sama panjang masing-masing 5 cm. Keliling dalam cm?|20|4 × 5 = 20.|Keliling persegi 28 cm. Jika sisinya bertambah 1 cm, berapa keliling barunya?|32|Sisi mula-mula 7, menjadi 8, keliling 32.
Seperempat jam ada berapa menit?|15|60 ÷ 4 = 15.|Dari pukul 09.10 hingga 09.40 ada berapa menit?|30|40 − 10 = 30.|Latihan dua kali seperempat jam lalu sepuluh menit lagi. Total menit?|40|15 + 15 + 10 = 40.
`);
const workshops = new Map();
  const extraReasoning = new Map();
  function reasoning(text){
    for(const line of split(text,'\n')) {
      const [name,...fields]=split(line,'|');
      extraReasoning.set(name,fields);
    }
  }
  function workshop(text) {
    for(const block of split(text,/\n\s*\n/)) {
      const [name,...lines]=split(block,'\n');
      workshops.set(name,{rows:lines.slice(0,3).map(s=>split(s,'|')),challenge:split(lines[3],'|')});
    }
  }
  function workshopQuestions(skill,entry,seed,reasonKey=skill) {
    const {rows,challenge}=entry;
    const result=[[],[],[]], col=n=>rows.map(r=>r[n]);
    for(const [i,[label,clue,task,action]] of rows.entries()) {
      result[0].push(question(1,'single',skill,clue,col(0),[i],'Jawabannya '+label+'. Contoh penerapannya: '+action+'.'));
      result[1].push(question(2,'single',skill,task,col(3),[i],action+'. Konsep yang dipakai ialah '+label+'.'));
    }
    const [task,key,wrong1,wrong2,reason]=challenge;
    result[2].push(question(3,'single',skill,task,[key,wrong1,wrong2],[0],reason));
    const a=rows[seed%3],b=rows[(seed+1)%3],c=rows[(seed+2)%3];
    result[2].push(question(3,'multi',skill,'Dua kelompok mendapat tugas berbeda. Kelompok A: '+a[2]+' Kelompok B: '+b[2]+' Pilih satu jawaban tepat untuk setiap kelompok.',['A — '+a[3],'B — '+b[3],'A — '+c[3],'B — '+c[3]],[0,1],'Kelompok A: '+a[3]+'. Kelompok B: '+b[3]+'.'));
    const second = extraReasoning.get(reasonKey);
    if(second){
      const [prompt,good,d1,d2,why]=second;
      result[2].push(question(3,'single',skill,prompt,[good,d1,d2],[0],why));
    }else{
      const options=[a[1],b[1],c[1]];
      result[2].push(question(3,'single',skill,'Kartu berisi jawaban “'+c[0]+'” terlepas dari pertanyaannya. Di bawahnya terselip pertanyaan untuk “'+a[0]+'”. Untuk memasang kembali kartu dengan benar, manakah pertanyaan milik kartu jawaban tersebut?',options,[2],'Pasang “'+c[0]+'” bersama pertanyaan “'+c[1]+'”'));
    }
    return result;
  }
  workshop(`
Ketukan
Satu ketuk|Satu hitungan teratur dalam musik disebut apa?|Satu tepuk harus jatuh pada tiap hitungan. Bagaimana bertepuk?|Tepuk tepat sekali setiap hitungan
Dua ketuk|Nada mulai pada satu dan ditahan sampai tepat sebelum tiga. Berapa lama?|Bunyikan nada selama dua hitungan tanpa memutusnya. Bagaimana caranya?|Mulai pada satu dan tahan melewati hitungan dua
Jeda satu ketuk|Bagian tanpa bunyi selama satu hitungan disebut apa?|Simbol kosong menandai diam pada ketukan keempat. Apa yang dilakukan?|Tetap hitung empat tanpa bertepuk
Tiga bar berisi masing-masing empat ketukan. Ketukan terakhir tiap bar diam. Berapa tepuk terdengar?|9 tepuk|12 tepuk|3 tepuk|Tiap bar memuat tiga tepuk dan satu diam, jadi 3 × 3 = 9.

Bunyi tubuh
Tepuk tangan|Bunyi dari kedua telapak yang dipertemukan disebut apa?|Partitur sederhana menandai kedua telapak bertemu. Gerak apa sesuai?|Pertemukan kedua telapak tangan
Jentikan jari|Bunyi singkat saat ibu jari dan jari tengah saling meluncur disebut apa?|Kamu ingin bunyi kecil dari satu tangan saja. Pilih cara yang sesuai.|Jentikkan jari perlahan
Hentakan kaki|Bunyi saat telapak kaki menjejak lantai disebut apa?|Bunyikan ketukan memakai kaki tanpa berteriak. Bagaimana?|Jejakkan kaki sesuai hitungan
Urutan tepuk–jentik–hentak dimainkan dua kali. Bunyi kelima berasal dari mana?|Jari yang dijentikkan|Telapak yang bertepuk|Kaki yang menjejak|Bunyi keempat memulai putaran kedua, sehingga bunyi kelima adalah jentikan.

Tempo
Lambat|Lagu bergerak pelan. Bagaimana temponya?|Beri waktu agar tiap langkah raksasa terdengar berat. Bagaimana jarak ketukannya?|Beri jarak lebih panjang antarketukan
Cepat|Banyak ketukan berurutan dalam waktu singkat. Bagaimana temponya?|Iringi adegan kelinci berlari dengan ketukan rapat.|Perpendek jarak antarketukan
Tetap|Jarak antarketukan tidak berubah. Bagaimana temponya?|Iringi barisan yang harus berjalan serempak sepanjang lagu.|Jaga jarak antarketukan sama
Rekaman kedua lebih nyaring tetapi kedua rekaman sama-sama berisi 8 ketuk dalam 4 detik. Apa yang berubah?|Kuat bunyi, tempo tetap|Tempo menjadi dua kali lipat|Jumlah ketukan berkurang|Laju ketukan sama, sedangkan volume terdengar berbeda.

Dinamika
Lembut|Istilah untuk bunyi pelan dalam kekuatan suara?|Pengiring tidak boleh menutup suara pembaca puisi. Apa caranya?|Mainkan pengiring dengan lembut
Kuat|Lawan bunyi lembut dalam dinamika ialah apa?|Satu aksen perlu menonjol tanpa mempercepat lagu. Apa caranya?|Bunyikan satu ketuk lebih kuat
Makin lembut|Bunyi berangsur mengecil. Bagaimana perubahan dinamikanya?|Gambarkan langkah yang menjauh secara perlahan melalui volume.|Kurangi kuat bunyi sedikit demi sedikit
Alat dipukul lebih kuat, tetapi jarak pukul tetap. Kesimpulan mana cocok?|Dinamika berubah dan tempo tetap|Tempo meningkat dan melodi turun|Pola ketuk hilang|Kekuatan pukulan memengaruhi keras bunyi, sedangkan jarak tetap menjaga tempo.

Tinggi nada
Naik|Urutan do–re–mi bergerak ke arah mana?|Buat nada berikut pada tangga do–re–mi terdengar lebih tinggi daripada re.|Nyanyikan mi setelah re
Turun|Urutan sol–fa–mi terdengar ke arah mana?|Turunkan satu langkah dari fa dalam urutan do–re–mi–fa–sol.|Nyanyikan mi setelah fa
Tetap|Urutan la–la–la memiliki arah nada apa?|Ulangi nada yang sama tanpa mengubah tinggi nada.|Nyanyikan la lagi setelah la
Penyanyi mengulang nada sol lebih pelan. Apakah itu pasti nada lebih rendah?|Tidak, keras suara dan tinggi nada berbeda|Ya, semua bunyi pelan rendah|Ya, nama nadanya berubah menjadi fa|Sol yang sama dapat dinyanyikan dengan berbagai kekuatan.

Warna bunyi
Petikan senar|Dawai dipetik lalu bergetar. Sumber bunyi apa ini?|Gitar diminta memberi bunyi pendek dengan satu jari. Bagaimana?|Petik satu senar
Tiupan udara|Pada seruling, udara dalam tabung bergetar. Cara bunyi apa ini?|Pemain ingin membunyikan seruling tanpa memukulnya. Bagaimana?|Tiup lubang tiup seruling
Pukulan membran|Kulit gendang digetarkan dengan tangan. Sumber bunyi apa ini?|Kamu diminta memberi aksen pada gendang. Bagaimana?|Pukul bagian membrannya
Gitar dan seruling membunyikan nada sama pada kuat yang mirip. Apa yang membantu mengenali alatnya?|Warna bunyi|Nama nada saja|Jumlah pemain saja|Sumber getaran membentuk warna bunyi yang berbeda.

Pola irama
Pengulangan|Motif ta-ti-ti terdengar kembali persis. Apa yang terjadi?|Ulangi pola panjang–pendek–pendek. Mana caranya?|Mainkan kembali susunan lama
Variasi|Pukulan terakhir motif diubah sementara bagian awal tetap. Apa ini?|Ubah akhir motif tanpa mengubah jumlah ketuk.|Ganti satu bunyi panjang dengan dua bunyi setengah ketuk
Jeda|Pada bagan, satu hitungan tetap berjalan meski tak terdengar. Apa ini?|Beri ruang hening antara dua tepuk.|Diam satu ketuk lalu lanjutkan
Satu ketukan dibagi menjadi dua bunyi sama panjang. Jika tempo tetap, bagaimana durasi seluruh ketukan?|Tetap satu ketuk|Menjadi dua ketuk|Menjadi setengah ketuk|Dua setengah ketuk mengisi waktu satu ketukan.

Ansambel
Pembawa melodi|Pemain yang memainkan rangkaian nada utama memiliki peran apa?|Lagu belum dapat dikenali karena tak ada nada utamanya. Apa yang perlu masuk?|Mainkan rangkaian melodi utama
Penjaga ketukan|Pemain yang memberi denyut teratur berperan sebagai apa?|Kelompok sulit tetap serempak. Apa bantuan pemain ritmis?|Berikan ketukan acuan tetap
Pemberi aba-aba|Orang yang menandai kapan kelompok mulai berperan sebagai apa?|Beberapa pemain mulai terlalu awal. Apa tugas pemimpin?|Berikan isyarat masuk yang disepakati
Pengiring menutupi melodi meskipun semua tepat waktu. Perbaikan mana paling sesuai?|Lembutkan pengiring agar melodi terdengar|Percepat semua pemain|Hilangkan seluruh ketukan|Masalahnya keseimbangan bunyi, bukan keteraturan waktu.

Melodi
Motif|Gagasan pendek do–mi–sol yang mudah dikenali disebut apa?|Ciptakan bahan awal sebuah lagu singkat.|Mulai dengan rangkaian tiga nada yang mudah diingat
Frasa|Penggalan melodi yang terasa seperti satu kalimat disebut apa?|Penyanyi perlu bernapas tanpa memutus kata atau gagasan. Di mana?|Ambil napas pada batas frasa
Kontur|Garis arah tinggi-rendah melodi disebut apa?|Gambarkan do–mi–sol–mi dengan garis. Bagaimana bentuknya?|Garis naik lalu turun
Melodi dipindah lebih tinggi dengan jarak antarnada dan durasi sama. Ciri apa bertahan?|Bentuk naik-turun relatifnya|Tinggi nada awal persis|Nama semua nadanya pasti sama|Perpindahan seragam mempertahankan kontur.

Apresiasi musik
Deskripsi|“Terdengar seruling setelah gendang.” Ini jenis tanggapan apa?|Catat hal yang sungguh terdengar sebelum memberi penilaian.|Sebutkan alat masuk secara berurutan
Penafsiran|“Jeda panjang membuatku merasa tegang.” Tanggapan ini menjelaskan apa?|Jelaskan hubungan bunyi dan kesan saat mendengar.|Hubungkan jeda dengan rasa menunggu
Pendapat beralasan|“Menurutku penutupnya berhasil karena melodi terdengar jelas.” Ini apa?|Beri tanggapan yang dapat didiskusikan teman.|Sampaikan penilaian disertai alasan bunyi
Dua pendengar memberi tafsir suasana berbeda. Bagaimana membahas perbedaan itu?|Minta masing-masing menunjukkan bagian bunyi pendukung|Pilih tafsir penonton paling tua|Putuskan musiknya pasti salah|Penafsiran bisa berbeda dan dapat diperiksa lewat rincian yang terdengar.

Aransemen
Instrumentasi|Memilih alat mana yang memainkan bagian tertentu disebut apa?|Melodi akan dibawakan seruling dengan pengiring gitar. Apa keputusan itu?|Bagi bagian musik menurut warna alat
Introduksi|Bagian pengantar sebelum melodi utama disebut apa?|Pemain butuh penanda tempo sebelum vokal masuk. Apa yang dibuat?|Tambahkan pembuka pendek yang memberi ketukan
Koda|Bagian tambahan untuk mengakhiri karya disebut apa?|Penampilan berhenti mendadak tanpa rasa selesai. Apa pilihan arranger?|Buat penutup yang menyelesaikan frasa
Aransemen baru menambah gendang tetapi orang tetap mengenali lagu. Unsur apa dapat tetap dipertahankan?|Melodi utamanya|Semua alat asli wajib sama|Semua nada harus lebih keras|Warna dan iringan boleh diolah sambil menjaga melodi yang dikenali.

Evaluasi pertunjukan
Ketepatan masuk|Mulai sesuai aba-aba dinilai dari aspek apa?|Tiga pemain masuk sebelum isyarat. Apa sasaran latihan?|Latih masuk bersama setelah aba-aba
Keseimbangan volume|Suara solo tenggelam oleh pengiring. Aspek apa perlu dinilai?|Lirik tak terdengar meskipun vokal tepat nada. Apa tindakannya?|Turunkan volume pengiring dan cek dari kursi penonton
Kejelasan akhir|Pemain berhenti pada hitungan berlainan. Aspek apa terganggu?|Latih akhir lagu agar seluruh pemain selesai bersama.|Sepakati hitungan terakhir dan isyarat berhenti
Penilai menulis “buruk sekali” tanpa contoh. Catatan mana lebih membantu?|Sebut bagian, masalah yang terdengar, dan satu latihan perbaikan|Beri angka saja tanpa konteks|Ubah semua alat tanpa mendengar ulang|Umpan balik spesifik menghubungkan bukti dengan langkah latihan.
`);
workshop(`
Garis
Lurus|Bentuk garis seperti sisi penggaris?|Buat tiang bendera pada gambar. Garis mana membantu?|Tarik garis lurus dari bawah ke atas
Lengkung|Bentuk garis seperti busur pelangi?|Gambar lengkungan punggung kucing.|Ayunkan pensil membentuk busur
Zigzag|Garis yang berganti arah tajam berulang disebut apa?|Gambar tepi bergerigi pada mahkota kertas.|Sambungkan garis miring bergantian
Dua garis sama panjang, satu dilengkungkan. Apa yang berubah?|Bentuk jalurnya|Warna garis pasti berubah|Bahan pensil berubah|Panjang yang sama bisa membentuk jalur berbeda.

Warna
Hijau|Kuning dan biru pada cat sekolah biasanya menghasilkan apa?|Kebutuhan warna daun hanya dapat dipenuhi dengan cat biru dan kuning. Bagaimana?|Campur sedikit biru dengan kuning
Jingga|Campuran cat merah dan kuning menghasilkan warna apa?|Pilih campuran untuk menggambar jeruk jingga.|Campurkan merah dan kuning
Ungu|Campuran cat biru dan merah biasanya menghasilkan warna apa?|Kamu ingin melukis buah anggur ungu. Apa percobaan awal?|Campurkan sedikit merah dan biru di palet
Cat hijau terlalu gelap untuk daun muda. Apa percobaan yang hemat?|Uji sedikit hijau dengan sedikit kuning atau putih di palet|Tuang semua cat sekaligus|Tambahkan semua warna sampai habis|Percobaan kecil menunjukkan hasil sebelum mengubah seluruh campuran.

Tekstur
Halus|Permukaan licin tanpa tonjolan terasa bagaimana?|Pilih permukaan yang cocok untuk rabaan kelopak halus.|Gunakan kertas licin
Kasar|Permukaan ampelas terasa bagaimana?|Buat contoh rabaan kulit pohon yang kasar.|Gunakan bahan berbutir yang aman disentuh
Tekstur semu|Batu tampak kasar pada foto licin. Tekstur yang tampak itu apa?|Buat gambar bulu tanpa menempelkan bulu asli.|Gunakan goresan pendek yang menyerupai bulu
Gambar kulit kayu terasa rata saat diraba. Mengapa mata dan tangan memberi kesan berbeda?|Gambar menampilkan tekstur semu|Hanya benda kasar boleh digambar|Kulit kayu selalu licin|Pola visual dapat menyerupai permukaan tanpa memiliki rabaan yang sama.

Kolase
Potongan kertas|Bahan kolase berupa lembar yang digunting kecil disebut apa?|Membuat sisik ikan dari majalah bekas. Bahan yang dipilih?|Potong halaman berwarna menjadi sisik
Daun kering|Bahan alam tipis dari tumbuhan untuk kolase ini apa?|Buat sayap kupu-kupu dari bahan alam pipih.|Susun dua helai daun kering
Perekat|Bahan apa membuat potongan menempel pada alas?|Susunan sudah pas dan harus dipasang tetap. Apa langkah selanjutnya?|Oleskan lem tipis lalu tekan
Potongan mudah lepas setelah ditempel pada alas berdebu. Apa perbaikan pertama?|Bersihkan dan keringkan alas sebelum merekatkan|Tambah air banyak pada lem|Pakai alas yang lebih berdebu|Debu dapat menghalangi lem menyentuh alas.

Bidang
Segitiga|Bidang datar dibatasi tiga ruas lurus disebut apa?|Gambarkan atap sederhana dengan tiga sisi.|Buat bentuk dengan tiga sudut
Persegi|Empat sisi sama dan empat sudut siku-siku membentuk apa?|Buat motif ubin dengan sisi sama panjang dan sudut siku-siku.|Bentuk empat sisi sama pada kisi tegak lurus
Lingkaran|Bidang datar dengan tepi melengkung mengitari pusat disebut apa?|Pola roda membutuhkan tepi bundar tertutup.|Jiplak tepi tutup bulat
Garis gambar nyaris berbentuk segitiga tetapi ujungnya tidak bertemu. Apa yang kurang agar membatasi bidang?|Tutup celah di antara ujung garis|Warnai bagian jauh di luar|Tambahkan bayangan panjang|Batas tertutup memisahkan bagian dalam dari luar.

Motif berulang
Pengulangan selang-seling|Merah-biru-merah-biru membentuk pola apa?|Gunakan daun dan bunga bergantian pada bingkai.|Susun daun–bunga berulang
Unit tiga unsur|Lingkaran-kotak-kotak muncul lagi dari awal. Apa unit dasarnya?|Buat pola dari satu bintang dan dua titik tiap putaran.|Susun bintang–titik–titik lalu ulangi
Simetri cermin|Dua bagian motif saling berhadapan seperti bayangan. Ciri apa ini?|Lipat untuk membuat jejak cat yang sama di sisi seberang.|Tekan kedua sisi sepanjang garis lipat
Pola ikan–daun–daun diulang. Bentuk ke-11 seharusnya apa?|Daun|Ikan|Tidak ada bentuk|Setelah sembilan bentuk, urutan ke-10 ikan dan ke-11 daun.

Dua dimensi
Panjang|Ukuran dari ujung ke ujung pada sisi memanjang gambar disebut apa?|Buat poster berukuran panjang 30 cm. Bagaimana memeriksanya?|Ukur sisi panjang kertas dengan penggaris
Lebar|Ukuran sisi pendek pada kertas persegi panjang mendatar disebut apa?|Kartu 20 × 10 cm. Berapa ukuran sisi pendeknya?|Tandai 10 cm pada sisi pendek
Ilusi kedalaman|Jalan pada gambar tampak menjauh walau kertas rata. Efek apa ini?|Gambar dua pohon sama jenis, satu tampak lebih jauh.|Gambarkan pohon jauh lebih kecil
Foto patung ditempel di kertas. Apa beda foto dan patung aslinya?|Foto dinikmati pada bidang, patung bisa dilihat dari beragam sisi|Foto bisa diputari untuk melihat belakang patung|Patung hanya mempunyai panjang dan lebar|Representasi dua dimensi tidak memiliki volume benda yang digambarkan.

Tiga dimensi
Volume|Ruang yang ditempati benda tiga dimensi disebut apa?|Buat buah dari tanah liat agar memiliki isi dan ketebalan.|Bentuk gumpalan menjadi buah
Tumpuan|Bagian yang menyangga patung agar tegak disebut apa?|Patung hewan mudah roboh ke samping. Apa yang diuji?|Lebarkan atau perbaiki posisi alas penyangga
Sudut pandang|Posisi pengamat terhadap karya disebut apa?|Periksa apakah bagian belakang patung sudah dikerjakan.|Putar patung dan amati dari belakang
Dua patung tampak persis dari depan. Bagaimana memeriksa bahwa bentuknya berbeda?|Lihat dari samping dan belakang|Bandingkan judulnya saja|Hitung warna pada alas saja|Perbedaan volume dapat tersembunyi jika hanya dilihat dari depan.

Komposisi
Pusat perhatian|Bagian gambar yang paling menarik pandangan disebut apa?|Poster ajakan membaca perlu menonjolkan bukunya. Bagaimana?|Buat buku lebih menonjol daripada ornamen
Keseimbangan|Sebaran unsur terasa setara pada bidang. Prinsip apa ini?|Semua unsur berat berkumpul di kiri. Bagaimana mengimbanginya?|Atur unsur penyeimbang di kanan
Ruang kosong|Bagian bidang yang sengaja dibiarkan lapang disebut apa?|Judul sulit dibaca karena berhimpitan dengan ornamen.|Sisakan jarak antara huruf dan hiasan
Poster terasa sesak setelah semua ruang diberi hiasan. Apa perbaikan untuk memperjelas pesan?|Kurangi ornamen di sekitar pesan utama|Tambah gambar pada semua celah|Samakan warna teks dan latar|Ruang kosong membantu mata menemukan pesan.

Kontras
Terang–gelap|Hitam bertemu putih menunjukkan kontras apa?|Teks pada kertas putih nyaris tak terbaca. Apa perbaikannya?|Pilih tulisan gelap di atas latar terang
Besar–kecil|Satu bentuk jauh lebih besar dari yang lain. Kontras apa?|Tonjolkan satu apel di antara apel-apaI kecil.|Perbesar apel yang menjadi fokus
Kasar–halus|Dua bahan berlainan rabaan membentuk kontras apa?|Bedakan kulit pohon dari kelopak pada kolase.|Pasangkan bahan kasar dan bahan halus
Dua warna berbeda tampak sama gelap pada salinan hitam putih. Bagaimana menjaga tulisan terbaca?|Bedakan pula nilai terang dan gelap teks dan latar|Gunakan dua warna sama terang|Perkecil huruf lebih jauh|Perbedaan warna saja dapat hilang dalam cetakan hitam putih.

Sketsa
Bentuk dasar|Lingkaran awal untuk menggambar kepala berfungsi sebagai apa?|Mulailah gambar burung sebelum menggambar bulu.|Tandai kepala dan badan dengan bentuk sederhana
Proporsi|Perbandingan ukuran bagian objek disebut apa?|Kaki kursi tampak lebih panjang dari seluruh kursi asli. Apa yang diperiksa?|Bandingkan panjang kaki dengan badan kursi
Garis bantu|Garis tipis sementara untuk menjaga posisi disebut apa?|Tempatkan kedua mata sejajar dalam sketsa wajah.|Tarik garis panduan tipis sebelum menggambar mata
Gambar terperinci baru selesai tetapi posisi benda utama keliru. Bagaimana mengurangi pekerjaan ulang?|Periksa banyaknya ruang dan posisi objek sejak sketsa awal|Tebalkan semua detail terlebih dahulu|Warnai latar sebelum mengamati benda|Memeriksa bentuk besar lebih awal mencegah rincian dibangun di posisi keliru.

Kurasi pameran
Tema|Gagasan yang menghubungkan karya dalam pameran disebut apa?|Pilih karya untuk pameran kehidupan sungai.|Kelompokkan karya yang berkaitan dengan sungai
Label karya|Keterangan dekat karya yang memuat judul dan pembuat disebut apa?|Pengunjung keliru mengira siapa perupa suatu lukisan.|Pasang nama pembuat dan judul di dekat karya
Alur kunjungan|Urutan penonton berpindah antarbagian pameran disebut apa?|Pengunjung melewati bagian proses karena penandanya kabur.|Beri arah dari sketsa menuju hasil akhir
Dua karya unggul membahas tema berbeda, hanya satu ruang tersedia untuk tema hutan. Apa dasar keputusan?|Kesesuaian karya dengan tema dan tujuan pameran|Harga bingkai termahal|Urutan nama penulis semata|Kurasi menghubungkan pemilihan karya dengan gagasan pameran.
`);
workshop(`
Gerak anggota tubuh
Kepala|Mengangguk memakai bagian tubuh apa?|Peragakan setuju dengan gerak kecil tanpa berbicara.|Anggukkan kepala perlahan
Tangan|Melambai memakai bagian tubuh apa?|Sapa penonton dari tempatmu tanpa berjalan.|Lambaikan tangan
Kaki|Berjinjit bertumpu pada bagian tubuh apa?|Tubuh hendak tampak sedikit lebih tinggi tanpa meloncat.|Angkat tumit dengan seimbang
Saat tangan bergelombang, kaki tetap di tempat. Anggota tubuh mana membuat gerak utama?|Tangan|Kaki yang diam|Semua berpindah tempat|Gerak yang terlihat berupa gelombang tangan.

Ruang gerak
Dekat|Jarak satu langkah dari teman disebut dekat atau jauh?|Teman duet harus saling menjangkau tanpa berpindah.|Pilih jarak yang dapat dijangkau tangan
Jauh|Dua kelompok berdiri pada ujung panggung berlawanan. Bagaimana jaraknya?|Buat gambaran dua perahu terpisah lebar.|Tempatkan kelompok pada dua sisi ruang
Ruang pribadi|Ruang di sekitar tubuh penari saat tetap di tempat disebut apa?|Rentangkan tangan tanpa menyentuh teman.|Periksa ruang di sekeliling tubuh
Panggung dipersempit tetapi jumlah penari tetap. Apa penyesuaian awal?|Kecilkan jangkauan gerak dan atur kembali jarak|Lebarkan semua langkah|Tutup mata saat bergerak|Jangkauan dan jarak mengurangi risiko bersentuhan.

Level rendah
Duduk|Gerakan bertumpu pada alas dengan pinggul menyentuh lantai disebut apa?|Gambarkan bunga kecil dekat tanah tanpa berdiri.|Mulai dengan posisi duduk
Jongkok|Lutut menekuk dalam dan kaki tetap menopang tubuh. Posisi apa?|Turunkan tubuh sambil telapak kaki menjadi tumpuan.|Turun ke posisi jongkok yang nyaman
Merangkak|Tubuh berpindah rendah bertumpu pada tangan dan lutut. Gerak apa?|Tirukan gerak anak kucing dekat lantai.|Bergerak perlahan dengan tangan dan lutut
Dua penari sama-sama dekat lantai, satu duduk dan satu merangkak. Apa kesamaan keduanya?|Keduanya memakai level rendah|Keduanya selalu diam|Keduanya bertumpu hanya pada kaki|Level menyatakan tinggi tubuh, bukan satu bentuk tumpuan saja.

Tempo gerak
Cepat|Gerak dilakukan dalam hitungan yang rapat. Temponya?|Tirukan tetes hujan yang makin rapat.|Perpendek waktu antargerak
Lambat|Gerakan memerlukan waktu panjang per perubahan posisi. Temponya?|Gambarkan daun jatuh perlahan.|Panjangkan waktu satu ayunan
Jeda|Gerak berhenti sejenak tetapi hitungan terus berjalan. Apa ini?|Penari harus diam pada hitungan empat.|Tahan posisi pada ketukan keempat
Gerak memutar berlangsung empat hitungan lalu diubah menjadi delapan dengan ketukan sama. Apa akibatnya?|Satu putaran dilakukan lebih lambat|Putaran pasti lebih besar|Musiknya pasti lebih keras|Jarak gerak sama ditempuh dalam waktu lebih lama.

Tenaga gerak
Ringan|Sentuhan selembut helai bulu memberi kesan tenaga apa?|Tirukan kupu-kupu hinggap.|Turunkan tangan dengan lembut
Kuat|Dorongan kokoh memberi kesan tenaga apa?|Peragakan mendorong batu besar tanpa batu nyata.|Tegangkan lengan dan arahkan berat tubuh ke depan
Aksen|Penekanan tenaga pada satu gerak disebut apa?|Tonjolkan pukulan pada hitungan akhir.|Tambahkan tekanan singkat pada hitungan terakhir
Gerak lembut dilakukan cepat. Apakah itu pasti gerak bertenaga kuat?|Tidak, tempo dan kekuatan adalah unsur berbeda|Ya, cepat selalu berarti kuat|Tidak ada gerak cepat yang lembut|Kecepatan menyatakan waktu, tenaga menyatakan intensitas gerak.

Gerak bermakna
Menanam|Menaruh benih dan menutup tanah dapat melambangkan kegiatan apa?|Sampaikan kegiatan petani memasukkan benih.|Bungkuk dan gerakkan tangan menabur
Menyapa|Lambaian ke arah orang datang menandakan apa?|Dua tokoh baru berjumpa dengan gembira.|Arahkan lambaian kepada pasangan
Mendayung|Gerak menarik dayung imajiner melambangkan apa?|Perlihatkan perahu bergerak tanpa properti.|Ayunkan kedua lengan seolah menarik dayung
Gerak menabur belum terbaca karena tangan hanya melambai di atas. Perubahan apa membantu?|Arahkan pandangan dan gerak tangan ke tanah|Perkeras pengeras suara|Tambah tepuk penonton|Arah dan konteks gerak memberi petunjuk makna.

Pola lantai
Lurus|Penari berjejer pada satu garis. Pola apa?|Buat formasi barisan dari depan ke belakang.|Tempatkan penari segaris
Lingkaran|Penari mengelilingi titik tengah. Pola apa?|Semua penari perlu menghadap satu pusat.|Berdirilah mengitari titik pusat
Diagonal|Baris dari sudut kiri depan ke kanan belakang disebut apa?|Perlihatkan jalur panggung yang menyerong.|Arahkan barisan dari satu sudut ke sudut berlawanan
Dari atas terlihat lingkaran, sementara semua tangan bergerak lurus. Apa pola lantainya?|Lingkaran|Garis lurus tangan|Tidak berpola|Pola lantai dilihat dari susunan posisi penari.

Karakter tari
Tegas|Langkah mantap dan pandangan lurus dapat memberi kesan apa?|Gambarkan penjaga yang siap bertugas.|Gunakan langkah mantap dan sikap sigap
Ragu|Langkah maju lalu tertahan dapat memberi kesan apa?|Tokoh belum yakin memasuki tempat asing.|Tahan langkah dan amati sekeliling
Riang|Lompatan kecil ringan dan senyum dapat memberi kesan apa?|Tokoh bertemu sahabat setelah lama berpisah.|Gunakan gerak terbuka dan ringan
Dua tokoh memakai kostum sama. Bagaimana penonton bisa membedakan wataknya?|Lewat kualitas gerak, tempo, dan ekspresi|Hanya lewat ukuran panggung|Harus selalu ada tulisan nama|Penari bisa menyatakan watak melalui cara bergerak.

Properti tari
Selendang|Kain panjang lentur sebagai alat gerak tari disebut apa?|Buat gelombang kain di udara tanpa membelit teman.|Ayunkan ujung selendang dalam ruang aman
Kipas|Alat yang dapat dibuka dan ditutup dengan tangan disebut apa?|Ciptakan perubahan bentuk dari sempit menjadi lebar.|Buka kipas sesuai hitungan
Payung|Alat bertangkai berkanopi untuk gerak menaungi disebut apa?|Peragakan adegan berlindung dari hujan.|Angkat payung dengan jarak cukup dari teman
Ruang pentas lebih sempit daripada tempat latihan. Apa yang perlu diuji saat memakai properti?|Jalur ayun dan jaraknya dari penari lain|Harga pembeliannya saja|Nama mereknya saja|Ukuran properti memperluas ruang yang dipakai penari.

Desain kelompok
Serempak|Semua penari melakukan motif sama pada waktu sama. Desain apa?|Tonjolkan kesatuan enam penari.|Gerakkan keenamnya pada hitungan yang sama
Bergantian|Dua kelompok tampil satu sesudah yang lain. Desain apa?|Buat kesan tanya dan jawab antarkelompok.|Kelompok kedua menjawab setelah kelompok pertama
Kanon|Motif sama dimulai berurutan dengan selang waktu. Desain apa?|Buat gelombang dari kiri ke kanan memakai gerak identik.|Mulai motif sama satu hitung berselang
Empat penari mulai pada hitungan 1, 2, 3, 4 dengan motif sama. Jika motif berdurasi empat hitungan, kapan penari keempat selesai?|Akhir hitungan 7|Akhir hitungan 4|Akhir hitungan 8|Penari keempat bergerak pada 4, 5, 6, dan 7.

Koreografi
Eksplorasi|Mencoba berbagai kemungkinan gerak terjadi pada tahap apa?|Cari bentuk gerak ombak sebelum menentukan urutan.|Cobalah beberapa ayunan dan arah
Penyusunan|Merangkai motif terpilih menjadi rangkaian terjadi pada tahap apa?|Tiga motif sudah dipilih tetapi belum terhubung.|Tentukan urutan dan perpindahan antarmotif
Evaluasi|Meninjau rekaman untuk memperbaiki karya termasuk tahap apa?|Perpindahan tampak tersendat saat direkam.|Periksa transisi dan coba perbaikan
Dua motif bagus sendiri-sendiri tetapi sulit disambung. Bagian mana sebaiknya diolah?|Transisi antara akhir motif pertama dan awal berikutnya|Judul tanpa mencoba gerak|Jumlah penonton|Transisi menghubungkan posisi, arah, dan tenaga antarmotif.

Apresiasi tari
Pengamatan|Menulis “dua penari berputar searah” merupakan apa?|Sebelum menafsir, catat yang terlihat.|Catat arah dan jumlah penari secara konkret
Interpretasi|Menghubungkan putaran dengan pusaran air merupakan apa?|Jelaskan makna yang kamu tangkap dari gerak.|Hubungkan pola melingkar dengan gambaran pusaran
Saran beralasan|Mengusulkan jarak lebih lebar karena tangan bersentuhan merupakan apa?|Berikan tanggapan yang dapat dicoba saat latihan.|Jelaskan bagian serta perbaikan yang spesifik
Penonton menganggap gerak melambangkan angin. Apa yang membuat tafsirnya lebih kuat?|Ia menyebut ayunan ringan dan arah gerak yang berubah|Ia menyebut harga kostum|Ia menyatakan semua penonton wajib setuju|Bukti pada gerak mendukung penafsiran.
`);
workshop(`
Ekspresi wajah
Gembira|Senyum lebar sesudah mendapat kabar baik dapat menunjukkan rasa apa?|Tokoh baru menang dalam permainan. Bagaimana wajahnya?|Tampilkan senyum dan mata berbinar
Kecewa|Wajah murung karena rencana batal dapat menunjukkan rasa apa?|Tokoh gagal menemui sahabatnya. Apa ekspresi yang mendukung?|Turunkan sudut bibir dan pandangan
Terkejut|Mata membesar karena hal tak terduga menunjukkan rasa apa?|Tokoh melihat hadiah tiba-tiba muncul. Apa yang dilakukan?|Buka mata dan angkat alis sesaat
Tokoh tertawa tetapi mengucapkan “Aku sedih sekali.” Apa yang perlu diperjelas jika sungguh dimaksud sedih?|Selaraskan mimik dengan kesedihan dalam adegan|Perkeras lampu saja|Ulangi dialog lebih cepat|Mimik membantu penonton menafsirkan emosi tokoh.

Pantomim
Benda imajiner|Gelas yang diperagakan tanpa gelas sungguhan disebut apa?|Tunjukkan minum tanpa membawa gelas.|Bentuk genggaman seolah memegang gelas
Gerak tanpa ujaran|Menyampaikan tindakan lewat tubuh tanpa kata terjadi bagaimana?|Peragakan membuka pintu pada pentas tanpa suara.|Putar kenop khayalan lalu dorong
Titik tetap|Posisi dinding khayalan tak berubah ketika diperagakan. Prinsip apa?|Agar dinding terlihat menetap, apa yang dijaga?|Sentuhkan tangan di bidang khayal yang sama
Pemain mula-mula mengangkat kotak besar, kemudian tangannya rapat tanpa alasan. Apa yang merusak ilusi?|Ukuran benda imajiner berubah|Kotak tidak berwarna|Penonton tidak membawa kotak|Jarak tangan menandai lebar kotak yang dibayangkan.

Imajinasi
Alih fungsi benda|Pensil dianggap tongkat peri dalam permainan drama. Apa prosesnya?|Kain segitiga akan dijadikan layar perahu. Bagaimana?|Bentangkan kain seolah tertiup angin
Tempat rekaan|Lantai kelas dibayangkan sebagai jembatan. Apa yang diciptakan?|Anak melintas di jembatan sempit yang dibayangkan.|Melangkah hati-hati mengikuti jalur sempit
Keadaan rekaan|Ruangan tenang dianggap sedang hujan lebat. Apa yang dibayangkan?|Peragakan hujan tanpa menyiram panggung.|Tutup kepala dan berlari mencari teduh
Dalam adegan beku, batu khayalan mula-mula berat lalu diterbangkan tanpa sebab. Bagaimana menjaga cerita?|Beri alasan perubahan atau pertahankan sifat beratnya|Ganti semua tokoh|Berhenti memainkan cerita|Dunia rekaan lebih dipahami jika tindakannya konsisten.

Tokoh
Tokoh utama|Siapa yang paling banyak mengalami masalah inti cerita?|Cerita mengikuti usaha Dara menemukan kucingnya. Siapa pusat cerita?|Dara si pencari kucing
Tokoh pendukung|Tokoh yang membantu perkembangan cerita disebut apa?|Pak Udin menunjukkan jejak kucing kepada Dara. Apa perannya?|Pemberi petunjuk bagi tokoh utama
Narator|Orang yang menceritakan kejadian kepada penonton disebut apa?|Waktu harus meloncat dari pagi ke malam tanpa adegan tambahan.|Pencerita menjelaskan perubahan waktu
Tokoh pendukung tampil sebentar tetapi memberi petunjuk penting. Apakah ia otomatis tokoh utama?|Belum tentu, pusat masalah dan perjalanan cerita menentukan tokoh utama|Ya, semua pemberi petunjuk tokoh utama|Tokoh itu pasti narator|Lama tampil atau pentingnya satu tindakan saja tidak menentukan pusat cerita.

Dialog
Pertanyaan|“Di mana topiku?” adalah jenis ujaran apa?|Tokoh ingin tahu siapa yang mengetuk pintu.|Tanyakan “Siapa di luar?”
Jawaban|“Topimu di kursi” menanggapi pertanyaan letak. Ini apa?|Lawan main bertanya kapan kereta tiba.|Jawab dengan waktu kedatangan
Tanggapan lanjutan|“Kalau begitu, ayo kita ambil!” setelah mendapat jawaban adalah apa?|Agar percakapan bergerak maju setelah lokasi diketahui, bagaimana?|Usulkan tindakan berikut sesuai jawaban teman
Lawan main bertanya “Mengapa kamu pulang?” tetapi dijawab “Di meja.” Apa masalahnya?|Jawaban memberi tempat padahal pertanyaan meminta alasan|Jawaban terlalu singkat semata|Pertanyaan selalu harus diulang|Kata mengapa meminta sebab.

Improvisasi
Menerima gagasan|Mengakui peristiwa yang diberikan lawan main disebut apa?|Teman berkata “Perahunya bocor!” di tengah adegan.|Akui kebocoran lalu bereaksi
Mengembangkan|Menambah tindakan yang masih sesuai adegan disebut apa?|Situasi perahu bocor sudah diterima. Apa lanjutan berguna?|Cari cara menampung air dalam adegan
Menjaga peran|Tetap bertindak sesuai tokoh walau dialog spontan disebut apa?|Pemain lupa kalimat tetapi masih menjadi penjaga pintu.|Tanyakan keperluan tamu dengan gaya penjaga
Seorang pemain tiba-tiba menyangkal semua kejadian sebelumnya. Apa akibat bagi improvisasi?|Alur bersama dapat terputus|Adegan pasti lebih mudah diikuti|Semua peran makin jelas|Pemain membangun respons dari informasi yang disepakati.

Olah vokal
Artikulasi|Kejelasan pengucapan bunyi disebut apa?|Akhir kata sering tertelan. Latihan mana cocok?|Ucapkan kalimat perlahan dan perjelas akhir kata
Volume|Kuat atau lemahnya suara disebut apa?|Baris belakang tidak mendengar walau kata diucapkan jelas.|Naikkan kuat suara secukupnya tanpa berteriak
Intonasi|Naik turun nada bicara disebut apa?|Pertanyaan dan pernyataan terdengar persis sama.|Ubah lagu kalimat sesuai maksud
Suara sudah keras tetapi “batu” terdengar seperti “baju”. Apa prioritas?|Perjelas artikulasi bunyi tengah|Tambah volume sebanyak mungkin|Percepat dialog|Masalahnya perbedaan bunyi kata, bukan keras suara.

Watak tokoh
Teliti|Tokoh memeriksa daftar dua kali sebelum berangkat. Watak apa tampak?|Peragakan petugas yang memastikan semua barang tercatat.|Cocokkan benda satu per satu dengan daftar
Tergesa-gesa|Tokoh berlari pergi sebelum petunjuk selesai. Watak apa tampak?|Tunjukkan tokoh terburu-buru saat berkemas.|Masukkan barang cepat sambil melirik jam
Penyabar|Tokoh tenang menunggu temannya belajar. Watak apa tampak?|Beri contoh tindakan guru yang sabar.|Ulangi petunjuk dengan tenang saat murid belum paham
Naskah menyebut tokoh teliti tetapi ia selalu mengambil barang sembarang tanpa akibat. Apa perlu diperiksa?|Kesesuaian tindakan dengan watak yang hendak terlihat|Warna kursi penonton|Panjang judul saja|Penonton menyimpulkan watak dari tindakan dan dialog.

Gestur
Menunjuk|Jari diarahkan ke satu tempat untuk mengarahkan perhatian. Gestur apa?|Tunjukkan letak payung tanpa mengucapkan arahnya.|Arahkan jari dan pandangan ke payung
Mengangkat bahu|Kedua bahu dinaikkan ketika tidak tahu. Gestur apa ini?|Tokoh kebingungan menjawab pertanyaan.|Angkat bahu dengan mimik ragu
Mengulurkan tangan|Tangan digerakkan menjangkau orang lain. Gestur apa?|Tokoh hendak membantu teman bangkit.|Ulurkan tangan sebagai tawaran bantuan
Dialog “silakan masuk” disertai isyarat mengusir. Jika tokoh tulus, apa perbaikannya?|Buka arah lengan menuju pintu masuk|Ulangi isyarat mengusir lebih keras|Tutup jalan di depan tamu|Arah gestur perlu mendukung undangan masuk.

Adaptasi cerita
Pemadatan|Menggabungkan kejadian agar durasi lebih singkat disebut apa?|Pertunjukan hanya lima menit dengan tiga perjalanan serupa.|Gabungkan perjalanan sambil menjaga akibat penting
Perubahan latar|Memindahkan kisah dari hutan ke halaman sekolah mengubah apa?|Pertahankan konflik persahabatan di lingkungan sekolah.|Ganti tempat dan benda sekitar sesuai sekolah
Pengalihan narasi|Mengubah penjelasan pencerita menjadi percakapan tokoh termasuk apa?|Kalimat “Dina ingin pulang” perlu dipentaskan lewat ujaran.|Berikan tokoh dialog “Aku ingin pulang”
Versi pendek menghilangkan alasan dua sahabat bertengkar tetapi tetap menampilkan perdamaian. Apa yang perlu dikembalikan?|Penyebab pertengkaran agar perdamaian bermakna|Semua dialog kecil tanpa memilih|Nama setiap penonton|Hubungan sebab dan penyelesaian menjaga inti alur.

Naskah lakon
Petunjuk laku|Tulisan “(berjalan perlahan ke pintu)” termasuk apa?|Aktor harus berpindah tanpa mengucapkan perpindahannya.|Tuliskan tindakan dalam petunjuk panggung
Nama pembicara|Tulisan nama sebelum kalimat dialog menunjukkan apa?|Dua ujaran tertukar saat latihan. Apa yang diperjelas?|Cantumkan nama penutur tiap giliran
Adegan|Bagian lakon dengan satu rangkaian peristiwa disebut apa?|Cerita pindah dari rumah pagi ke halte malam.|Tandai pergantian adegan dan latarnya
Pemain mengucapkan “menatap lantai” padahal itu petunjuk dalam kurung. Apa koreksi yang tepat?|Lakukan tatapan tanpa melafalkan petunjuk|Hapus gerak dari pementasan|Pindahkan dialog ke penonton|Petunjuk laku memandu tindakan pemain.

Penataan panggung
Pencahayaan|Unsur panggung yang mengatur terang gelap disebut apa?|Wajah tokoh utama tidak terlihat walau dialog jelas.|Arahkan cahaya yang cukup ke area main
Tata suara|Unsur yang mengatur efek bunyi dan keterdengaran dialog disebut apa?|Bunyi hujan menutupi suara tokoh.|Kecilkan efek agar dialog terdengar
Tata letak|Penempatan kursi, meja, dan jalur gerak termasuk apa?|Kursi menghalangi pintu keluar pemeran.|Geser kursi dan uji jalur pergerakan
Satu perubahan memperindah dekorasi tetapi menghalangi jalan pemain. Apa keputusan paling masuk akal?|Sesuaikan dekorasi agar fungsi dan jalur aman tetap terjaga|Pertahankan penghalang demi warna|Hentikan latihan jalur|Dekorasi mendukung cerita dan perlu memberi ruang bergerak.
`);
workshop(`
Gerak lokomotor
Berjalan|Berpindah dengan kaki melangkah bergantian dan selalu ada tumpuan disebut apa?|Pindah ke ujung garis tanpa fase melayang.|Melangkah bergantian dengan tenang
Berlari|Melangkah cepat dengan sesaat kedua kaki terangkat dari tanah disebut apa?|Bergerak cepat menuju tanda sambil menjaga jalur sendiri.|Lakukan langkah lari terkendali
Melompat|Berpindah dengan menolak tubuh dari lantai disebut apa?|Lewati garis di lantai dengan tolakan dua kaki.|Tolak dan mendarat dengan kendali
Menoleh sambil berdiri disandingkan dengan berjalan tiga langkah. Mana termasuk lokomotor?|Berjalan karena tubuh berpindah tempat|Menoleh karena kepala berputar|Keduanya karena sama-sama bergerak|Lokomotor melibatkan perpindahan tempat.

Kebersihan tangan
Sabun|Bahan apa membantu melepaskan kotoran saat mencuci tangan?|Tangan berdebu setelah bermain. Gunakan apa bersama air bersih?|Gunakan sabun dan gosok permukaan tangan
Bilas|Tahap menghilangkan sisa sabun dengan air disebut apa?|Telapak dan sela jari sudah digosok. Apa selanjutnya?|Alirkan air bersih hingga sisa sabun terangkat
Keringkan|Tahap setelah tangan selesai dibilas disebut apa?|Tangan bersih masih menetes sebelum memegang buku.|Gunakan pengering atau lap bersih
Tangan sudah dicuci tetapi segera memegang sampah lagi sebelum makan. Apa langkah yang sesuai?|Cuci tangan kembali sebelum menyentuh makanan|Anggap tangan tetap bersih sepanjang hari|Hanya keringkan di baju kotor|Kontak baru dengan sampah dapat mengotori tangan kembali.

Gerak nonlokomotor
Menekuk|Membengkokkan lutut di tempat disebut gerak apa?|Turunkan tinggi badan tanpa memindahkan kedua kaki.|Tekuk lutut secukupnya
Memutar|Mengubah arah badan mengelilingi poros saat kaki tetap disebut apa?|Lihat ke samping saat kaki tetap di tanda.|Putar badan perlahan dalam batas nyaman
Meregang|Memanjangkan jangkauan anggota tubuh di tempat disebut apa?|Raih seolah menyentuh benda di atas tanpa meloncat.|Rentangkan lengan ke atas
Tari diawali mengayun lengan di tempat, lalu berjalan ke depan. Kapan gerak menjadi lokomotor?|Ketika mulai berjalan dan berpindah|Saat lengan baru diayun|Sejak namanya disebut tari|Kriteria pembeda ialah perpindahan tubuh.

Gerak manipulatif
Melempar|Melepas bola dengan tangan menuju sasaran disebut apa?|Kirim bola lunak ke pasangan menggunakan tangan.|Arahkan lalu lepaskan bola ke pasangan siap
Menangkap|Menguasai bola yang datang memakai tangan disebut apa?|Pasangan memberi bola perlahan ke depan dada. Apa tanggapanmu?|Amati bola dan terima dengan kedua tangan
Menendang|Mendorong bola dengan kaki disebut apa?|Kirim bola bergulir menyusuri lantai ke sasaran.|Sentuh bola dengan kaki secara terkendali
Anak berlari membawa bola lalu melemparnya. Apa beda dua bagian geraknya?|Berlari memindahkan tubuh, melempar mengendalikan benda|Keduanya hanya menekuk badan|Melempar tidak melibatkan benda|Gerak lokomotor dan manipulatif dapat digabung.

Keseimbangan
Statis|Menjaga posisi tanpa berpindah termasuk keseimbangan apa?|Tahan berdiri dengan satu kaki di tempat aman.|Pusatkan pandangan dan stabilkan tubuh
Dinamis|Menjaga kestabilan sambil berpindah termasuk keseimbangan apa?|Lewati garis lantai dengan langkah terkontrol.|Melangkah sambil menjaga tubuh tetap stabil
Bidang tumpu|Daerah penopang tubuh pada lantai disebut apa?|Posisi awal terasa goyah karena kedua kaki berhimpit.|Lebarkan jarak kaki secara wajar
Dua anak berdiri diam, satu bertumpu pada dua kaki berjauhan, satu pada satu kaki. Mengapa yang pertama cenderung stabil?|Bidang tumpunya lebih lebar|Tubuhnya pasti lebih tinggi|Lantai berubah lebih panjang|Tumpuan lebih lebar membantu mempertahankan posisi.

Pemanasan
Mulai ringan|Bagaimana intensitas awal pemanasan?|Kelas baru mulai berolahraga. Pilih kegiatan pembuka.|Awali dengan jalan ringan
Naik bertahap|Intensitas meningkat sedikit demi sedikit disebut bagaimana?|Setelah jalan ringan, siswa akan berlari dalam permainan.|Naikkan gerak bertahap sesuai kesiapan
Spesifik gerak|Latihan pembuka menyerupai gerak utama disebut apa?|Permainan akan memakai lemparan. Apa aktivitas persiapan yang sesuai?|Coba gerak lengan terkontrol dan operan ringan
Kelompok belum siap tetapi ingin langsung berlomba cepat. Apa penyesuaian yang tepat?|Lakukan pemanasan bertahap lebih dahulu|Lewati pemanasan karena waktunya sempit|Mulai dengan gerak tercepat|Tubuh perlu beralih secara bertahap menuju aktivitas utama.

Kombinasi gerak
Lari dan lompat|Bergerak cepat lalu melampaui garis dengan tolakan menggabungkan apa?|Sebuah lintasan berakhir pada garis yang harus dilompati.|Atur awalan lari lalu lakukan tolakan
Langkah dan lempar|Melangkah maju sebelum melepaskan bola menggabungkan apa?|Kirim bola setelah satu langkah terkontrol.|Langkahkan kaki lalu arahkan lemparan
Tangkap dan oper|Menerima bola lalu segera mengirimkannya kembali menggabungkan apa?|Teman lain siap menerima setelah bola sampai padamu.|Kuasai bola dahulu kemudian operkan
Bola sering terlepas karena pemain sudah mengoper sebelum menerima dengan mantap. Bagian mana dilatih?|Peralihan dari menangkap ke mengoper|Lari putaran lapangan saja|Memperkuat teriakan penonton|Penguasaan bola perlu terjadi sebelum bola dapat diarahkan lagi.

Sportivitas
Jujur|Mengakui sentuhan terakhir pada bola meski merugikan tim menunjukkan apa?|Bola keluar setelah menyentuh kakimu dan guru tidak melihat.|Sampaikan bahwa kamu menyentuh bola terakhir
Menghargai lawan|Menyalami tim lain setelah permainan menunjukkan sikap apa?|Teman lawan melakukan gerak baik saat pertandingan.|Berikan penghargaan tanpa mengejek
Menerima keputusan|Melanjutkan permainan setelah petugas menetapkan hasil sesuai aturan menunjukkan apa?|Tim tidak setuju tetapi penjelasan aturan telah diberikan.|Ikuti keputusan dan ajukan pertanyaan dengan santun
Poin salah dicatat untuk timmu dan pertandingan belum berakhir. Apa tindakan sportif?|Beritahu pencatat agar memeriksa kejadian|Diam supaya tim menang|Ubah semua angka tanpa menjelaskan|Kejujuran menjaga hasil sesuai permainan.

Daya tahan
Durasi|Lama kegiatan berlangsung disebut apa?|Pantau kemampuan berjalan santai makin lama. Apa yang dicatat?|Catat menit aktivitas tiap sesi
Intensitas|Tingkat berat-ringannya kegiatan disebut apa?|Dua anak sama-sama berjalan sepuluh menit, satu sangat cepat. Apa berbeda?|Bandingkan tingkat usaha saat bergerak
Pemulihan|Waktu tubuh beristirahat antarkegiatan disebut apa?|Dua sesi latihan dipisah jeda terencana.|Sisihkan waktu istirahat di antara sesi
Catatan 12 menit jalan dan 12 menit lari disebut setara hanya karena waktunya sama. Apa yang terlewat?|Jenis dan intensitas kegiatan dapat berbeda|Durasi pasti tidak bisa diukur|Keduanya pasti sama berat|Membandingkan beban memerlukan lebih dari durasi.

Keselamatan permainan
Pemeriksaan alat|Memeriksa kondisi bola atau tali sebelum bermain disebut apa?|Tali tampak hampir putus sebelum mulai. Apa tindakan tepat?|Ganti atau laporkan tali sebelum dipakai
Pemeriksaan area|Memastikan lantai dan ruang bebas hambatan termasuk apa?|Ada genangan tepat di jalur lari.|Hentikan penggunaan jalur dan beri tahu guru
Isyarat berhenti|Tanda bersama untuk segera menghentikan permainan disebut apa?|Guru harus dapat menghentikan semua kelompok bersamaan.|Sepakati peluit atau isyarat yang mudah dikenali
Alat baik tetapi ada anak memasuki jalur lempar. Mengapa permainan perlu dijeda?|Area lempar belum aman meski alatnya baik|Bola wajib diganti setiap lemparan|Semua peserta harus berlari ke sasaran|Keselamatan juga bergantung pada posisi orang di sekitar.

Strategi tim
Membuka ruang|Bergerak ke ruang kosong agar menjadi pilihan operan disebut apa?|Pembawa bola dikelilingi lawan. Apa yang bisa dilakukan rekan?|Bergerak ke ruang bebas dan beri isyarat
Memberi dukungan|Menyediakan pilihan dekat untuk membantu teman menguasai bola disebut apa?|Seorang rekan menerima bola tanpa pilihan dekat.|Dekati dari posisi aman sebagai pilihan operan
Menjaga area|Bertahan dengan mengawasi bagian lapangan tertentu disebut apa?|Sisi belakang kosong karena semua mengejar bola.|Atur seorang pemain untuk menjaga ruang belakang
Semua pemain berkerumun di bola. Apa kelemahan strategi itu?|Ruang lain kosong dan pilihan operan menyempit|Jumlah bola bertambah|Lapangan menjadi lebih sempit secara fisik|Pemain perlu menyebar agar punya jalur operan dan pertahanan.

Evaluasi kebugaran
Data awal|Catatan sebelum program dimulai disebut apa?|Mira ingin mengetahui perubahan setelah latihan sebulan.|Catat kemampuan awal menggunakan cara terukur
Pengukuran ulang|Tes sesudah latihan dengan cara sama disebut apa?|Bandingkan kemampuan setelah empat minggu.|Ulangi kegiatan dengan durasi dan kondisi serupa
Kemajuan pribadi|Perubahan hasil seseorang terhadap hasil dirinya sebelumnya disebut apa?|Angka dua siswa berbeda jauh sejak awal. Apa pembanding adil untuk kemajuan masing-masing?|Bandingkan hasil tiap anak dengan data awalnya
Dua pengukuran lari memakai lintasan berbeda panjang tanpa pencatatan. Apa kesulitan utamanya?|Perubahan hasil sulit dipisahkan dari perbedaan lintasan|Semua siswa pasti membaik|Angka pertama harus dibuang otomatis|Kondisi pengukuran perlu cukup sebanding.
`);
workshop(`
Pancaindra
Mata|Indra apa mengenali warna kain?|Mana cara membedakan pita merah dan biru tanpa menyentuh?|Amati warna dengan penglihatan
Hidung|Indra apa mengenali aroma jeruk?|Dua bunga bentuk serupa namun beraroma berbeda. Apa yang dibandingkan?|Amati aroma secara aman dari jarak wajar
Telinga|Indra apa mengenali nada lonceng?|Sumber bunyi tak terlihat di balik tirai. Apa petunjuk yang bisa dipakai?|Dengarkan arah dan sifat bunyinya
Kain terasa kasar tetapi warnanya tidak dapat diketahui lewat sentuhan. Apa kesimpulannya?|Indra mengumpulkan jenis informasi berbeda|Kain kasar selalu tanpa warna|Mata hanya bisa mengenali kasar|Sentuhan memberi informasi rabaan, sedangkan penglihatan memberi informasi warna.

Perubahan wujud
Mencair|Es batu berubah menjadi air cair. Nama prosesnya?|Es dibiarkan di dalam mangkuk dan menjadi genangan. Apa yang terjadi?|Padat menjadi cair
Membeku|Air dalam cetakan es menjadi padat. Nama prosesnya?|Air diletakkan di pembeku dan menjadi es. Arah perubahannya?|Cair menjadi padat
Mengembun|Uap air menjadi titik cair disebut apa?|Permukaan luar gelas dingin menjadi basah tanpa kebocoran. Dari mana titiknya?|Uap air di udara berubah menjadi cair
Air tampak di luar gelas es tertutup. Bagaimana menguji bahwa air bukan merembes dari dalam?|Gunakan gelas tidak bocor dan amati tetes pada sisi luarnya|Lubangi dasar gelas|Tuangkan air ke permukaan luar|Gelas utuh membantu memisahkan penjelasan kebocoran dari pengembunan.

Gaya
Dorong|Gaya menjauhkan benda dari tangan disebut apa?|Troli perlu bergerak menjauhi dirimu.|Berikan dorongan ke depan
Tarik|Gaya membawa benda mendekati penarik disebut apa?|Ember harus dinaikkan memakai tali.|Tarik tali ke arahmu
Gesekan|Gaya yang menghambat gerak dua permukaan bersentuhan disebut apa?|Mobil mainan pada kain lebih cepat berhenti daripada di ubin. Apa yang dibandingkan?|Bandingkan gesekan kedua permukaan
Dua mobil berbeda berat dan permukaan berbeda digunakan untuk menguji gesekan. Apa perbaikan percobaan?|Gunakan mobil dan dorongan sebanding, ubah permukaannya saja|Ganti semua mobil dan semua permukaan|Ukur warna mobil saja|Membatasi perubahan membuat pengaruh permukaan lebih mudah dinilai.

Kearifan lokal
Pengaturan panen|Kesepakatan warga tentang kapan boleh mengambil hasil alam termasuk praktik apa?|Daerah sepakat menunda pengambilan hasil hingga waktu tertentu. Tujuannya?|Beri kesempatan sumber daya pulih sebelum dipanen
Penyesuaian rumah|Rumah panggung setempat mengangkat lantai di atas tanah. Contoh apa?|Warga menjelaskan lantai tinggi membantu ketika air naik. Apa yang dicatat?|Hubungan bentuk rumah dengan kondisi lingkungan
Pembagian air|Warga bergiliran mengalirkan air ke lahan. Praktik apa ini?|Air terbatas dan semua petak perlu mendapat bagian. Apa tindakan bersama?|Susun giliran pengairan sesuai kesepakatan
Seorang murid menyimpulkan semua desa memiliki aturan musim yang sama. Bagaimana memeriksanya?|Tanyakan dan bandingkan aturan di desa yang dimaksud|Salin aturan satu desa untuk seluruh Indonesia|Anggap tidak ada pengetahuan lokal|Praktik dapat berbeda sesuai lingkungan dan kesepakatan setempat.

Ekosistem
Produsen|Makhluk yang membuat makanan melalui fotosintesis disebut apa?|Tentukan peran rumput dalam rantai rumput–belalang–katak.|Rumput menyediakan bahan makanan awal
Konsumen|Makhluk yang memperoleh makanan dengan memakan organisme lain disebut apa?|Seekor katak menangkap serangga. Apa perannya?|Katak memperoleh energi dengan memakan serangga
Pengurai|Organisme yang menguraikan sisa makhluk hidup disebut apa?|Mengapa ada jamur pada daun mati yang melapuk?|Pengurai membantu menguraikan sisa daun
Rumput berkurang tajam sementara kondisi lain sama. Dampak langsung paling masuk akal bagi belalang pemakan rumput?|Sumber makanannya berkurang|Belalang langsung menjadi produsen|Semua katak langsung hilang|Hubungan makan memberi dampak langsung pada pemakan rumput, sedangkan dampak selanjutnya bisa bervariasi.

Pemantulan cahaya
Cermin|Benda berpermukaan halus pembentuk bayangan pantul jelas disebut apa?|Lihat wajah sendiri melalui benda yang sesuai.|Arahkan cermin datar menghadap wajah
Pantulan baur|Cahaya dari permukaan kasar menyebar ke berbagai arah. Namanya?|Mengapa dinding cukup terang terlihat tetapi tidak memberi bayangan wajah jelas?|Permukaan menyebarkan pantulan
Arah pantul|Arah yang ditempuh cahaya setelah mengenai permukaan disebut apa?|Arahkan pantulan senter di cermin menuju kertas kosong.|Ubah kemiringan cermin sambil mengamati bercak cahaya
Senter tetap, tetapi bercak cahaya berpindah saat cermin dimiringkan. Apa yang ditunjukkan?|Arah pantulan berubah mengikuti posisi cermin|Senter pasti berganti warna|Cermin menghasilkan cahaya sendiri|Cermin mengubah arah cahaya dari senter.

Pernapasan
Hidung|Bagian masuk udara yang memiliki rambut halus dan lendir disebut apa?|Mengapa ada kotoran tertahan sebelum udara menuju saluran lebih dalam?|Rambut dan lendir hidung dapat menahan sebagian partikel
Paru-paru|Sepasang organ dalam rongga dada untuk pertukaran gas disebut apa?|Di mana oksigen dari udara dapat berpindah menuju darah?|Pada bagian pertukaran gas di paru-paru
Diafragma|Otot berbentuk kubah di bawah paru-paru disebut apa?|Saat menarik napas, otot ini berkontraksi dan bergerak ke arah bawah. Apa akibatnya?|Ruang rongga dada membesar
Model botol dan balon mengembang saat selaput dasar ditarik. Bagian apa yang ditiru oleh selaput dasar?|Diafragma yang mengubah volume rongga dada|Rambut hidung penyaring debu|Lidah yang mengecap|Perubahan volume memberi ruang bagi balon sebagai model paru-paru.

Energi terbarukan
Surya|Energi yang bersumber dari sinar Matahari disebut apa?|Atap sekolah terang sepanjang siang. Teknologi apa memanfaatkan cahayanya?|Pasang panel surya sesuai kondisi lokasi
Angin|Energi dari udara yang bergerak disebut apa?|Desa mempunyai angin cukup kuat dan teratur. Apa yang dapat digerakkan?|Turbin angin untuk memutar pembangkit
Aliran air|Sumber energi turbin pada saluran air yang mengalir disebut apa?|Aliran sungai cukup stabil di lokasi yang dikaji. Apa yang bisa dimanfaatkan?|Gerak air untuk memutar turbin
Panel surya memberi keluaran lebih kecil pada hari teduh. Apa penjelasan yang perlu diuji?|Intensitas cahaya yang sampai pada panel berkurang|Panel hanya dapat bekerja saat gelap|Sinar Matahari berubah menjadi angin|Perbandingan cahaya dan keluaran membantu menguji penyebab.

Algoritma
Urutan|Langkah yang harus dikerjakan sesuai susunan menunjukkan unsur apa?|Robot perlu mengambil buku sebelum membawanya. Bagaimana urutannya?|Dekati buku, ambil, lalu bawa
Pengulangan|Menjalankan instruksi sama beberapa kali disebut apa?|Robot harus maju satu petak sebanyak empat kali.|Ulangi instruksi maju empat kali
Pemeriksaan akhir|Memastikan hasil setelah rangkaian instruksi disebut apa?|Robot selesai bergerak tetapi belum tentu tiba di tujuan.|Periksa petak akhirnya dan cocokkan dengan sasaran
Robot maju satu petak lalu belok kanan, diulang empat kali pada persegi. Di mana robot berakhir jika tiap langkah sama dan putaran 90°?|Di petak awal menghadap arah semula|Empat petak lurus ke depan|Satu petak di belakang awal|Empat sisi dan empat belokan siku-siku menutup persegi.

Data latih
Contoh berlabel|Foto apel diberi tulisan “apel” untuk latihan model. Ini apa?|Sistem perlu belajar membedakan mangga dan jeruk dari contoh.|Pasangkan foto latihan dengan nama buah yang tepat
Keragaman contoh|Memakai buah dari berbagai arah dan pencahayaan memperkuat apa?|Model hanya mengenali jeruk yang difoto dari atas.|Tambahkan contoh bervariasi dari samping dan sudut lain
Data uji|Kumpulan yang disisihkan untuk mengecek kemampuan pada contoh baru disebut apa?|Nilai apakah pengenal daun bekerja pada foto yang belum pernah dipakai latihan.|Gunakan foto terpisah saat pengujian
Model dinilai dengan sepuluh foto yang sama persis dengan foto latihan. Mengapa nilainya belum cukup?|Belum menguji kemampuan pada contoh baru|Label benar tidak pernah berguna|Semua gambar harus dihapus|Kinerja pada data latihan dapat lebih tinggi daripada pada data baru.

Percabangan
Kondisi|Pernyataan yang diperiksa benar atau salah pada program disebut apa?|Lampu menyala jika ruangan gelap. Apa yang harus diperiksa?|Periksa apakah ruangan gelap
Cabang jika benar|Aksi saat syarat terpenuhi disebut apa?|Aturan “jika skor minimal 8, tampilkan bintang”. Skor 8 menjalankan apa?|Tampilkan bintang sesuai batas minimal
Cabang selain itu|Aksi ketika syarat tidak terpenuhi disebut apa?|Jika tidak hujan pilih halaman, selain itu pilih aula. Saat hujan ke mana?|Pilih aula karena syarat tidak hujan salah
Aturan diskon untuk jumlah lebih dari 5, bukan minimal 5. Pesanan mana pertama kali mendapat diskon?|6 barang|5 barang|4 barang|Lebih dari 5 tidak mencakup 5 sendiri.

Verifikasi keluaran AI
Cek sumber|Memeriksa asal klaim pada rujukan asli disebut apa?|Jawaban AI menyebut tanggal acara sekolah. Apa pemeriksaan paling langsung?|Bandingkan dengan pengumuman resmi panitia
Hitung ulang|Memeriksa jawaban bilangan lewat operasi mandiri disebut apa?|AI mengatakan 7 × 8 = 54. Apa langkah tepat?|Hitung 7 kelompok isi 8 dan dapatkan 56
Lindungi data|Menghindari memberikan identitas rahasia kepada layanan disebut apa?|Contoh tugas ingin memakai daftar nama dan alamat teman. Bagaimana menggantinya?|Gunakan data rekaan yang tidak mengidentifikasi teman
Dua layanan AI memberi jawaban sama tetapi tanpa rujukan. Apa simpulan yang wajar?|Kesamaan jawaban belum membuktikan benar, periksa sumber independen|Kedua jawaban pasti benar|Semua sumber lain tidak diperlukan|Sistem berbeda dapat mengulang kekeliruan yang sama.
`);
workshop(`
Kosakata daerah
Sapaan|Kata yang digunakan untuk menyapa disebut apa?|Di kelas tersedia kartu “sampurasun” dengan keterangan sapaan Sunda. Kapan contoh itu dipakai?|Saat menyapa sesuai kebiasaan penutur
Arti kata|Keterangan makna pada kartu kosakata disebut apa?|Kartu bertuliskan kata daerah yang belum kamu mengerti. Apa langkah yang tepat?|Tanyakan maknanya kepada penutur atau lihat kamus
Pelafalan|Cara mengucapkan sebuah kata disebut apa?|Arti sudah diketahui, tetapi bunyi katanya belum jelas.|Dengarkan contoh penutur lalu tirukan perlahan
Dua teman memakai kata berbeda untuk benda yang sama. Apa yang perlu diperiksa?|Bahasa atau ragam yang digunakan masing-masing|Pilih kata paling panjang sebagai satu-satunya benar|Hapus kata yang baru didengar|Kosakata dapat berbeda menurut daerah dan ragam tutur.

Permainan tradisional
Giliran|Kesempatan bermain secara bergantian disebut apa?|Empat anak ingin bermain dengan satu alat. Apa yang disepakati?|Atur urutan kesempatan bermain
Batas lapangan|Garis yang menentukan daerah bermain disebut apa?|Anak bingung apakah pijakannya keluar. Apa yang dibuat sebelum mulai?|Tandai tepi daerah permainan
Aturan lokal|Ketentuan permainan yang disepakati di suatu tempat disebut apa?|Dua kampung punya cara sedikit berbeda. Bagaimana bermain bersama?|Pilih aturan yang dipahami dan disepakati peserta
Seorang anak baru belum tahu aturan dan langsung dianggap kalah. Apa perbaikan awal?|Jelaskan aturan lalu beri kesempatan mencoba|Biarkan anak terus salah|Sembunyikan cara bermain|Kesepakatan perlu dimengerti semua pemain.

Ungkapan sopan
Permisi|Ucapan sebelum lewat di depan orang lain dalam bahasa Indonesia disebut apa?|Kamu ingin mencari padanan sopan saat melewati kerabat. Makna apa yang ditanyakan?|Cara meminta izin untuk melintas
Terima kasih|Ungkapan setelah menerima kebaikan menyatakan apa?|Tetangga membantu mengangkat barang. Tujuan ungkapan daerahmu apa?|Menyampaikan rasa terima kasih
Maaf|Ungkapan saat mengakui kesalahan disebut apa?|Kamu tak sengaja menyenggol teman. Apa maksud perkataanmu?|Meminta maaf atas tindakanmu
Ucapan kepada teman sebaya belum tentu tepat untuk orang tua dalam bahasa setempat. Apa langkah baik?|Tanyakan bentuk sapaan santun kepada penutur yang memahami ragamnya|Anggap semua bahasa mempunyai aturan usia sama|Gunakan kata apa pun tanpa memeriksa konteks|Pemilihan kata dapat dipengaruhi hubungan dan kebiasaan penutur.

Kerajinan setempat
Bahan|Daun, serat, atau tanah liat yang diolah menjadi karya disebut apa?|Pengrajin membuat wadah dari bilah bambu. Yang menjadi benda hasil akhirnya berasal dari apa?|Bambu yang diolah menjadi wadah
Alat|Benda yang membantu mengerjakan bahan disebut apa?|Untuk mengukur panjang bilah sama, apa yang diperlukan?|Gunakan alat ukur yang sesuai
Teknik|Cara mengolah bahan menjadi bentuk tertentu disebut apa?|Bilah disilangkan atas-bawah bergantian. Cara apa yang digunakan?|Gunakan teknik menganyam
Dua wadah dibuat dari bahan berbeda tetapi sama-sama dianyam. Bagian apa yang sama?|Teknik menyilang-nyilangkan bahan|Jenis bahan pastilah sama|Ukuran wadah pasti sama|Teknik pengerjaan dapat sama meskipun bahan berbeda.

Cerita lisan
Penutur|Orang yang menceritakan kisah secara lisan disebut apa?|Kamu ingin tahu dari siapa versi cerita diperoleh.|Catat nama penutur dengan izin
Versi cerita|Ragam penceritaan berbeda dari kisah yang berkaitan disebut apa?|Dua kakek mengenang akhir kisah berbeda. Apa yang dicatat?|Tulis kedua versi dan asal keterangannya
Pesan cerita|Nilai yang dapat dipelajari dari kisah disebut apa?|Tokoh berbagi air lalu tetangganya tertolong. Apa yang dapat dibahas?|Makna saling membantu berdasarkan peristiwa
Cerita menyebut hewan berbicara. Bagaimana memajangnya dalam pameran?|Jelaskan sebagai unsur cerita, bukan bukti semua hewan berbicara|Tulis sebagai hasil eksperimen|Ubah menjadi laporan cuaca|Cerita lisan dapat memakai unsur rekaan untuk menyampaikan pesan.

Pangan lokal
Bahan utama|Bahan yang menjadi dasar hidangan disebut apa?|Warga menjelaskan hidangan ini dibuat terutama dari singkong. Apa yang ditulis sebagai bahan dasarnya?|Tuliskan singkong
Cara olah|Mengukus atau memanggang menunjukkan bagian apa dari pembuatan pangan?|Uap air panas dipakai mematangkan pangan. Apa tekniknya?|Catat bahwa bahan dikukus
Penyajian|Cara menghidangkan hasil olahan disebut apa?|Kue sudah matang dan dibungkus daun saat diberikan. Apa yang dicatat?|Catat cara mengemas atau menyajikannya
Satu keluarga mengukus makanan yang keluarga lain panggang. Apa simpulan yang paling hati-hati?|Ada variasi cara olah pada contoh yang diamati|Satu cara pasti tidak termasuk budaya lokal|Semua keluarga wajib mengukus|Bukti dari beberapa keluarga menunjukkan variasi, bukan aturan bagi semua.

Peta lingkungan
Legenda|Keterangan arti simbol pada peta disebut apa?|Kotak biru menandai sumur menurut denah. Di bagian mana kamu memastikan maknanya?|Baca legenda peta
Arah mata angin|Utara, selatan, timur, barat merupakan apa?|Panah utara mengarah ke atas. Ke mana bergerak satu kotak ke timur?|Geser ke kanan pada denah
Penanda lokasi|Benda mencolok yang membantu menemukan tempat disebut apa?|Petunjuk “belok setelah jembatan merah” memakai apa?|Gunakan jembatan sebagai penanda
Satu denah menempatkan utara di kiri. Bisakah langsung menganggap kanan berarti timur?|Tidak, periksa panah arah pada denah itu|Ya, semua denah wajib utara di atas|Ya, karena jalan lurus|Orientasi denah dapat berbeda sehingga arah perlu dibaca dahulu.

Tradisi setempat
Pelaku|Orang atau kelompok yang menjalankan tradisi disebut apa?|Kamu ingin tahu peran pembawa acara dan pemain. Data apa diperlukan?|Catat siapa melakukan tugas tertentu
Waktu pelaksanaan|Kapan kegiatan diadakan merupakan informasi apa?|Tradisi dilaksanakan seusai panen menurut narasumber. Bagaimana menulis waktunya?|Sebutkan kaitannya dengan selesainya panen
Makna bagi warga|Alasan warga menganggap tradisi penting disebut apa?|Warga menyebut kegiatan sebagai ungkapan syukur. Apa yang dicatat?|Cantumkan penjelasan warga tentang maknanya
Anak melihat upacara sekali, lalu menyimpulkan dilakukan tiap pekan. Informasi apa masih diperlukan?|Keterangan jadwal dari penyelenggara atau warga|Warna pakaian penonton|Panjang jalan menuju tempat|Satu kali pengamatan tidak menunjukkan frekuensi.

Wawancara budaya
Pertanyaan terbuka|Pertanyaan yang mengundang jawaban panjang disebut apa?|Kamu ingin narasumber menjelaskan proses membuat anyaman.|Tanyakan “Bagaimana langkah membuatnya?”
Pertanyaan lanjutan|Pertanyaan untuk memperjelas jawaban sebelumnya disebut apa?|Narasumber menyebut tahap “pengeringan” tanpa menjelaskan lamanya.|Tanyakan berapa lama tahap itu dan apa tandanya selesai
Persetujuan narasumber|Izin sebelum merekam atau menerbitkan disebut apa?|Kamu ingin membagikan rekaman suara narasumber.|Jelaskan tujuannya dan minta persetujuan lebih dahulu
Catatanmu berbeda dari bagian suara yang kurang jelas. Apa tindakan paling akurat?|Konfirmasi kata yang diragukan kepada narasumber|Pilih kata yang terdengar menarik|Buat kutipan baru tanpa bertanya|Konfirmasi membantu menjaga isi pernyataan narasumber.

Pelestarian
Dokumentasi|Mencatat bentuk dan proses agar dapat dipelajari lagi disebut apa?|Sebuah lagu memiliki beberapa bait yang mudah lupa.|Rekam atau tulis dengan izin dan keterangan sumber
Pewarisan|Membantu generasi berikut belajar praktik budaya disebut apa?|Anak-anak belum tahu cara membuat simpul anyaman.|Adakan latihan bersama pengrajin
Pemeliharaan|Merawat benda atau tempat agar tetap baik disebut apa?|Peralatan tradisional perlu disimpan sesuai sifat bahannya.|Bersihkan dan simpan mengikuti petunjuk pemilik
Video proses sudah lengkap tetapi anak belum bisa mempraktikkannya. Langkah apa melengkapi dokumentasi?|Latihan langsung dengan pendamping yang menguasai praktik|Hapus video supaya cepat hafal|Ganti semua alat dengan gambar|Pewarisan keterampilan memerlukan kesempatan berlatih.

Verifikasi sumber lokal
Sumber langsung|Keterangan dari pelaku atau saksi tentang pengalaman sendiri disebut apa?|Cari tahu bagaimana pembuat mendirikan sanggar. Siapa sumber terdekat?|Wawancarai pendiri atau pelaku yang terlibat
Pembandingan|Memeriksa keterangan dengan sumber lain disebut apa?|Dua tulisan memberi tahun awal berbeda. Apa tindakannya?|Bandingkan arsip dan tanyakan dasar tiap keterangan
Batas bukti|Hal yang belum dapat disimpulkan dari data disebut apa?|Hanya satu keluarga yang diwawancarai. Bagaimana membatasi simpulan?|Nyatakan bahwa hasil menggambarkan keluarga tersebut
Tiga situs menyalin artikel yang sama. Apakah itu tiga bukti independen?|Belum, telusuri sumber asal dan cari bukti terpisah|Ya, karena alamat situs berbeda|Tidak perlu memeriksa asal|Salinan bisa mengulang kekeliruan dari satu sumber.

Penyajian warisan budaya
Keterangan foto|Teks singkat yang menjelaskan isi gambar disebut apa?|Pengunjung melihat foto alat tetapi tidak tahu fungsinya.|Tambahkan nama dan kegunaan alat sesuai sumber
Atribusi|Pencantuman nama pembuat atau sumber disebut apa?|Foto dipakai atas izin komunitas. Apa lagi yang perlu dicantumkan?|Berikan kredit sebagaimana disepakati
Konteks|Keterangan waktu, tempat, dan keadaan yang membantu memahami karya disebut apa?|Rekaman menunjukkan satu versi lagu desa. Bagaimana menghindari kesan semua versi sama?|Cantumkan lokasi, penutur, dan versi yang direkam
Materi untuk umum berisi bagian yang menurut pemilik tradisi hanya untuk lingkungan tertentu. Apa keputusan tepat?|Tampilkan bagian yang telah disetujui pemilik tradisi|Unggah semua karena sudah direkam|Hilangkan semua nama lalu terbitkan tanpa izin|Izin merekam tidak selalu berarti izin menayangkan seluruh isi.
`);
workshop(`
Aturan kelas
Menunggu giliran|Kebiasaan berbicara sesudah mendapat kesempatan disebut apa?|Teman masih menjelaskan hasil gambarnya. Apa yang kamu lakukan?|Dengarkan sampai giliranmu berbicara
Piket|Tugas terjadwal menjaga kelas disebut apa?|Hari ini kelompokmu bertugas setelah belajar. Apa yang perlu dilakukan?|Rapikan kelas sesuai pembagian tugas
Izin|Meminta persetujuan sebelum memakai barang orang lain disebut apa?|Kamu ingin memakai gunting milik kelas lain. Apa langkah awal?|Minta izin sebelum meminjam
Aturan berbicara bergiliran dibuat agar hanya ketua yang boleh berpendapat. Apakah alasan itu sesuai?|Tidak, aturan giliran memberi kesempatan kepada semua|Ya, ketua selalu satu-satunya pembicara|Semua boleh berteriak bersamaan|Giliran membuat setiap orang bisa didengar.

Bendera negara
Merah|Apa warna bagian atas bendera negara Indonesia?|Kamu mewarnai bidang atas contoh bendera Indonesia. Warna apa dipakai?|Warnai bidang atas merah
Putih|Apa warna bagian bawah bendera negara Indonesia?|Pilih bahan untuk bidang bawah bendera dari dua lembar kain.|Pasang kain putih di bawah
Dua bidang mendatar|Bagaimana susunan bidang warna bendera Merah Putih?|Seorang anak membagi gambar bendera dengan garis dari atas ke bawah. Bagaimana memperbaikinya?|Buat batas mendatar antara kedua warna
Poster menampilkan putih di atas merah dan menyebutnya bendera Indonesia. Bagian apa perlu diperbaiki?|Tukar posisi warna agar merah di atas|Ubah kedua warna menjadi merah|Ganti garis mendatar menjadi tegak|Urutan warna bendera negara ialah merah di atas putih.

Identitas diri
Nama|Sebutan untuk mengenali seseorang disebut apa?|Kamu baru bertemu teman di kelompok gambar. Apa cara memperkenalkan diri?|Sebutkan namamu dengan jelas
Hobi|Kegiatan yang disukai di waktu senggang disebut apa?|Kamu menyukai menanam saat libur. Informasi apa yang dapat dibagi?|Ceritakan kegemaran menanam
Panggilan yang disukai|Nama yang disepakati untuk menyapa seseorang disebut apa?|Teman memilih dipanggil Rara. Bagaimana menyapanya?|Gunakan panggilan Rara
Dua anak bernama Dini di kelas sama. Apakah mereka pasti memiliki hobi yang sama?|Tidak, nama sama tidak menentukan kegemaran|Ya, semua nama menentukan hobi|Harus ada satu yang mengganti nama|Identitas terdiri dari beberapa ciri yang dapat berbeda.

Keberagaman
Bahasa|Perbedaan cara tutur dalam beberapa daerah menunjukkan keragaman apa?|Teman memperkenalkan kata dari bahasa keluarganya.|Dengarkan dan tanyakan maknanya dengan hormat
Kegemaran|Dua anak menyukai menggambar dan berkebun. Apa yang beragam?|Pameran kelas ingin menampilkan berbagai hobi.|Sediakan tempat untuk hasil kegiatan yang berbeda
Kebiasaan keluarga|Waktu atau cara berkumpul yang berbeda antarkeluarga menunjukkan apa?|Teman bercerita keluarganya makan bersama pada hari lain.|Hargai kebiasaan itu dan hindari mengejek
Anak ingin menyimpulkan semua orang dari satu daerah pasti sama hobinya. Apa yang keliru?|Asal daerah tidak menentukan hobi tiap orang|Semua orang seharusnya satu hobi|Hobi hanya boleh dibicarakan di rumah|Perbedaan dapat ada bahkan dalam kelompok asal yang sama.

Gotong royong
Tujuan bersama|Hasil yang ingin dicapai bersama disebut apa?|Sebelum kerja bakti membersihkan taman, apa yang disepakati?|Tentukan taman mana yang perlu dibersihkan
Pembagian tugas|Mengatur siapa melakukan pekerjaan tertentu disebut apa?|Kelompok memiliki penyapu dan pengumpul daun. Bagaimana bekerja?|Bagi peran agar pekerjaan saling melengkapi
Saling membantu|Mendukung teman yang kesulitan menyelesaikan tugas disebut apa?|Kelompokmu selesai lebih dulu, kelompok lain masih mengemas alat.|Tawarkan bantuan pada bagian yang belum selesai
Lima orang menyapu titik sama dan bagian lain tetap kotor. Mengapa gotong royong belum efektif?|Pembagian lokasi belum sesuai tujuan bersama|Jumlah peserta harus selalu satu|Semua harus memakai alat yang sama|Kerja bersama perlu koordinasi supaya semua bagian tertangani.

Sila ketiga
Persatuan Indonesia|Apa bunyi sila ketiga Pancasila?|Dua kelompok ingin bekerja untuk tujuan kelas meski kegemarannya berbeda. Nilai apa ditekankan?|Bersatu untuk kepentingan bersama
Pohon beringin|Lambang sila ketiga pada perisai Garuda apa?|Pilih gambar lambang yang cocok untuk poster sila ketiga.|Gambar pohon beringin
Kerukunan|Hidup bersama dengan hubungan baik di tengah perbedaan disebut apa?|Dua kelompok saling ejek saat lomba. Bagaimana menjaga persatuan?|Hentikan ejekan dan ajak keduanya saling menghargai
Sebuah kelompok meminta semua anggota meninggalkan bahasa daerah agar bersatu. Apakah itu diperlukan?|Tidak, persatuan dapat dibangun sambil menghargai bahasa masing-masing|Ya, semua ciri daerah harus dihapus|Semua kelompok harus dipisahkan|Persatuan tidak mengharuskan budaya yang seragam.

Norma
Kesopanan|Kebiasaan bertutur santun dalam pergaulan berkaitan dengan norma apa?|Memasuki rumah tetangga saat diundang. Apa sikap santun yang sesuai?|Sapa tuan rumah dan ikuti kebiasaan yang wajar
Kesepakatan kelas|Aturan buatan anggota kelas untuk kegiatan bersama disebut apa?|Kelompok ingin menjaga ketenangan saat membaca. Apa langkah awal?|Sepakati batas suara dan praktikkan bersama
Ketertiban umum|Keadaan teratur sehingga ruang bersama dapat digunakan disebut apa?|Jalur pejalan kaki terhalang barang milik kelompok. Apa tindakan tepat?|Pindahkan barang agar jalur dapat digunakan
Ada murid belum mengetahui aturan baru karena tidak masuk. Tindakan apa paling mendidik?|Jelaskan alasan dan cara menjalankannya sebelum menilai pelanggaran|Langsung mempermalukannya|Sembunyikan pengumuman|Aturan lebih mudah dijalankan jika diketahui dan dipahami.

Musyawarah
Usul|Gagasan yang diajukan untuk dibahas disebut apa?|Kamu ingin jadwal piket adil. Bagaimana menyampaikan gagasan?|Ajukan jadwal disertai alasan yang dapat dibahas
Mufakat|Kesepakatan yang disetujui bersama disebut apa?|Semua sudah menerima satu pilihan setelah berdiskusi.|Catat hasil kesepakatan bersama
Pelaksanaan keputusan|Tahap menjalankan hasil yang sudah disepakati disebut apa?|Jadwal kerja sudah disetujui dan dibagi. Apa sesudahnya?|Kerjakan tugas sesuai jadwal yang disepakati
Ketua langsung menyatakan mufakat saat dua peserta belum diberi kesempatan bicara. Apa perlu diperbaiki?|Dengarkan kedua peserta dan periksa apakah kesepakatan benar tercapai|Tutup rapat tanpa membaca usul|Anggap diam selalu berarti setuju|Mufakat memerlukan pembahasan dan persetujuan, bukan sekadar pengumuman ketua.

Hak dan kewajiban
Hak|Sesuatu yang patut diterima seseorang disebut apa?|Perpustakaan terbuka bagi seluruh siswa sesuai aturan. Apa yang bisa dilakukan siswa?|Gunakan kesempatan membaca di perpustakaan
Kewajiban|Hal yang harus dikerjakan dengan tanggung jawab disebut apa?|Siswa meminjam satu buku dengan waktu kembali tertera. Apa yang harus dilakukan?|Kembalikan buku sesuai waktu atau hubungi petugas
Tanggung jawab|Kesediaan menjalankan tugas dan memperbaiki akibat tindakan disebut apa?|Sampul yang dipinjam tak sengaja rusak. Apa langkah tepat?|Laporkan kerusakan dan ikuti cara perbaikan yang disepakati
Seorang anak belum melaksanakan piket. Apakah itu alasan mencabut haknya untuk belajar?|Tidak, bantu ia menyelesaikan kewajiban sambil menjaga hak belajarnya|Ya, ia harus kehilangan kesempatan belajar seterusnya|Semua kewajibannya boleh diabaikan|Tugas perlu ditindaklanjuti secara mendidik dan hak dasar tetap dihormati.

Persatuan
Tujuan bersama|Sasaran yang menyatukan kerja beberapa kelompok disebut apa?|Dua kelas merawat satu kebun. Apa yang menyatukan upaya mereka?|Sepakati hasil kebun yang ingin dicapai bersama
Peran yang melengkapi|Penulis, pembaca, dan ilustrator menyumbang keahlian berbeda pada satu karya. Apa ini?|Kelompok punya murid dengan kemampuan berbeda. Bagaimana menentukan peran?|Susun tugas yang saling mendukung sesuai kemampuan
Penyelesaian damai|Cara menyelesaikan konflik tanpa permusuhan disebut apa?|Dua kelompok berebut tempat latihan. Apa jalan keluar yang menghormati keduanya?|Bicarakan jadwal bergantian yang disepakati
Pentas bersama hanya memberi ruang untuk satu kelompok meski kelompok lain siap. Bagaimana memperkuat persatuan?|Beri kesempatan berkontribusi pada kelompok berbeda sesuai kesepakatan|Suruh semua meniru satu kelompok|Hapus semua pertunjukan kelompok lain|Kesempatan dan tujuan bersama memperkuat rasa menjadi bagian kelompok.
`);
numericUnit('4/1',`
Nilai angka 5 dalam 5.218?|5000|5 ada di ribuan.|Tambahkan 3.675 dan 428.|4103|3675 + 400 + 28 = 4103.|Koleksi 4.200 buku bertambah 315 lalu 178 dipindah. Berapa sisa?|4337|4200 + 315 − 178 = 4337.
Angka ratusan 6.342?|3|6.342 = 6000 + 300 + 40 + 2.|Berapa selisih 4.001 dan 3.985?|16|Dari 3985 ke 4000 perlu 15 dan satu lagi ke 4001.|Bilangan 6.805 ditukar angka ratusan dan puluhannya. Berapa bilangan baru?|6085|Angka 8 berpindah ke puluhan dan 0 ke ratusan.
Berapakah 9 × 7?|63|Tujuh kelompok sembilan berjumlah 63.|Berapa pensil dalam 12 kotak isi 6?|72|12 × 6 = 72.|Tujuh kotak isi 12 dibagi rata ke empat kelompok. Berapa per kelompok?|21|7 × 12 ÷ 4 = 21.
Berapa pembilang 3/8?|3|Pembilang adalah angka di atas garis.|Berapa perdelapan yang setara 1/2?|4|1/2 × 4/4 = 4/8.|2/3 dari 24 kartu sama banyak dengan berapa perenam dari 24?|4|2/3 = 4/6, keduanya 16 kartu.
Berapa penyebut pecahan 5/12?|12|12 menunjukkan banyak bagian sama besar.|Pita dibagi 10, 6 bagian dipakai. Jika disederhanakan menjadi per lima, pembilangnya?|3|6/10 = 3/5.|Dalam 18 petak, sepertiga dipakai lalu tiga petak ditambah. Berapa petak yang terpakai?|9|18 ÷ 3 + 3 = 9.
Berapa hasil 80 ÷ 10?|8|Delapan puluhan sama dengan 80.|Ada 96 kelereng dibagi ke 8 anak. Berapa masing-masing?|12|96 ÷ 8 = 12.|120 bibit dibagi rata ke 10 kelas. Dua kelas menyatukan bagiannya dan menanam separuh. Berapa bibit ditanam?|12|Dua bagian berjumlah 24, separuhnya 12.
Berapa kali 4 untuk mendapat 36?|9|4 × 9 = 36.|Harga 4 kartu sama dengan 20 ribu. Berapa ribu harga satu kartu?|5|20 ÷ 4 = 5.|Paket isi 8 seharga 24 ribu dan paket isi 6 seharga 24 ribu. Selisih harga per item dalam ribu?|1|24 ÷ 6 − 24 ÷ 8 = 4 − 3.
`);
  numericUnit('4/2',`
Luas persegi sisi 4 cm dalam cm²?|16|4 × 4 = 16.|Persegi panjang 7 cm × 5 cm luasnya berapa cm²?|35|7 × 5 = 35.|Kebun 8 m × 6 m disisihkan 2 m × 3 m. Berapa m² tersisa?|42|48 − 6 = 42.
Berapa cm dalam 4 m?|400|4 × 100 = 400.|Tali 1 m 25 cm. Berapa cm panjangnya?|125|100 + 25 = 125.|Tali 3 m dibuat lima potongan masing-masing 45 cm. Berapa cm sisa?|75|300 − 225 = 75.
Berapa gram dalam 2 kg?|2000|2 × 1000 = 2000.|Berat dua paket 350 g dan 675 g. Berapa gram jumlahnya?|1025|350 + 675 = 1025.|Dua kilogram biji dikemas per 250 g. Berapa kemasan penuh?|8|2000 ÷ 250 = 8.
Diagram menunjukkan 6 titik, satu titik satu siswa. Jumlah siswa?|6|6 × 1 = 6.|Diagram sepeda 4 simbol dan jalan kaki 7 simbol. Tiap simbol 2 siswa. Berapa siswa berjalan kaki?|14|7 × 2 = 14.|Diagram buku: Senin 3 simbol, Selasa 5 simbol, setiap simbol 4 buku. Jika 4 buku Selasa salah masuk dan dipindah ke Senin, berapa buku Senin?|16|3 × 4 + 4 = 16.
Setengah liter berapa mililiter?|500|1000 ÷ 2 = 500.|Botol 750 mL ditambah 150 mL. Volume mL?|900|750 + 150 = 900.|Dari 2 liter dituangkan enam gelas isi 250 mL. Berapa mL masih di wadah?|500|2000 − 1500 = 500.
Luas petak 3 baris isi 2 persegi satuan?|6|3 × 2 = 6.|Lantai 6 baris, masing-masing 9 ubin. Berapa ubin?|54|6 × 9 = 54.|Papan 5 × 5 petak. Baris paling atas dan kolom paling kiri diberi warna. Berapa petak berbeda diwarnai?|9|5 + 5 − 1 karena sudutnya dihitung dua kali.
Dalam tabel: anggur 8, jeruk 13. Berapa jeruk?|13|Nilai pada baris jeruk adalah 13.|Tabel kunjungan: Senin 12, Selasa 16, Rabu 9. Selisih tertinggi-terendah?|7|16 − 9 = 7.|Data tiga kelas berjumlah 48. Dua kelas 17 dan 14. Berapa isi kelas ketiga?|17|48 − 17 − 14 = 17.
`);
  numericUnit('5/1',`
Berapa faktor positif terbesar dari 18?|18|Bilangan terbesar yang membagi 18 tepat ialah 18.|Berapa banyak faktor positif 12?|6|Faktornya 1, 2, 3, 4, 6, dan 12.|Ada 24 apel dan 36 jeruk dibagi menjadi paket identik tanpa sisa. Berapa paket terbanyak?|12|FPB 24 dan 36 adalah 12.
Kelipatan positif ketiga dari 6?|18|6, 12, 18.|KPK bilangan 4 dan 6?|12|12 adalah kelipatan bersama positif terkecil.|Dua lampu berkedip tiap 8 dan 12 detik. Jika baru bersamaan, berapa detik menuju pertemuan berikut?|24|KPK 8 dan 12 adalah 24.
Pembilang 2/5?|2|2 berada di atas garis.|Berapa bagian dari 40 yang merupakan 3/5?|24|40 ÷ 5 × 3 = 24.|Dari 40 bibit, 3/5 ditanam pagi dan seperempat dari sisanya sore. Berapa bibit ditanam sore?|4|Sesudah 24 ditanam, tersisa 16. Seperempatnya 4.
Penyebut 7/9?|9|Penyebut menyatakan banyak bagian sama besar.|1/3 + 1/6 ditulis dalam perenam. Pembilangnya?|3|2/6 + 1/6 = 3/6.|Dua pertiga pita 36 cm disambung dengan setengah pita 20 cm. Panjang gabungan cm?|34|24 + 10 = 34.
Berapa hasil 35 ÷ 7?|5|7 × 5 = 35.|Berapa kelompok isi 6 bisa terbentuk dari 42?|7|42 ÷ 6 = 7.|Tali 45 cm dan 60 cm dipotong sama panjang tanpa sisa. Berapa cm ukuran potong terbesar?|15|FPB 45 dan 60 adalah 15.
Dari 2, 4, dan 8, mana faktor terkecil 16 di antara tiga pilihan itu?|2|Ketiganya faktor, terkecil 2.|Kelipatan 7 terkecil yang lebih dari 30?|35|7 × 4 = 28 dan 7 × 5 = 35.|Kartu bernomor 1–20. Berapa kartu kelipatan 3 sekaligus 2?|3|Kelipatan 6 ialah 6, 12, 18.
Separuh dari 14?|7|14 ÷ 2 = 7.|3/4 dari satu jam berapa menit?|45|60 × 3/4 = 45.|Rani membaca 1/4 buku 80 halaman lalu 1/2 dari sisa. Berapa halaman belum dibaca?|30|Ia membaca 20 lalu 30 dari sisa 60, sehingga tersisa 30.
`);
  numericUnit('5/2',`
Besar sudut siku-siku dalam derajat?|90|Sudut siku-siku seperempat putaran penuh.|Besar setengah putaran dalam derajat?|180|360 dibagi 2.|Arah diputar seperempat putaran lalu 45 derajat ke arah yang sama. Total sudut?|135|90 + 45 = 135.
Keliling persegi sisi 7 cm dalam cm?|28|4 × 7 = 28.|Persegi panjang 12 × 5 m. Keliling dalam m?|34|2 × (12 + 5) = 34.|Kebun persegi panjang 12 × 5 m dipagari kecuali pintu 2 m. Berapa m pagar?|32|34 − 2 = 32.
Luas persegi sisi 8 cm dalam cm²?|64|8 × 8 = 64.|Luas segitiga alas 10 cm tinggi 6 cm dalam cm²?|30|10 × 6 ÷ 2 = 30.|Persegi 9 × 9 cm ditutup segitiga alas 6 tinggi 4 cm. Berapa cm² bagian belum ditutup?|69|81 − 12 = 69.
Busur derajat umumnya mengukur setengah lingkaran berapa derajat?|180|Setengah putaran = 180°.|Sudut pada garis lurus dibagi dua, satu bagian 65°. Besar bagian lain?|115|180 − 65 = 115.|Jumlah sudut segitiga 180°. Dua sudutnya 55° dan 65°. Sudut terakhir?|60|180 − 55 − 65 = 60.
Nilai terbesar data 7, 10, 9?|10|10 lebih besar dari 9 dan 7.|Rentang data 12, 18, 13, 20?|8|20 − 12 = 8.|Rata-rata tiga nilai 8. Dua nilai 6 dan 10. Nilai lainnya?|8|Total 24 dikurangi 16 sama dengan 8.
Modus dari 4, 4, 6, 7?|4|4 paling sering muncul.|Median data terurut 5, 7, 8, 11, 13?|8|Angka ketiga berada di tengah.|Data 3, 4, 4, 5 ditambah dua nilai 5. Berapa modus baru?|5|5 muncul tiga kali, 4 hanya dua kali.
Berapa cm dalam seperempat meter?|25|100 ÷ 4 = 25.|Taman luas 48 m² lebarnya 6 m. Panjang dalam m?|8|48 ÷ 6 = 8.|Persegi panjang berkeliling 30 m dengan panjang 9 m. Berapa m² luasnya?|54|Setengah keliling 15, lebar 6, luas 9 × 6.
`);
  numericUnit('6/1',`
Separuh ditulis desimal berapa?|0.5|1 ÷ 2 = 0,5.|0,25 dari 80 berapa?|20|Seperempat dari 80 adalah 20.|Seperempat dari 120 siswa naik bus, 0,5 dari sisa berjalan. Berapa berjalan?|45|Sisa 90, setengahnya 45.
3/4 ditulis dalam persen berapa?|75|3 ÷ 4 × 100 = 75.|15 persen dari 200 berapa?|30|0,15 × 200 = 30.|Harga 80 ribu didiskon 25 persen. Jika dibayar 100 ribu, kembalian dalam ribu?|40|Harga baru 60 ribu sehingga kembali 40 ribu.
Angka persepuluhan pada 2,74?|7|7 tepat sesudah koma.|Jumlah 2,35 dan 1,4?|3.75|2,35 + 1,40 = 3,75.|Tali 4,8 m dipotong 1,25 m dan 0,75 m. Berapa meter tersisa?|2.8|4,8 − 2 = 2,8.
Rasio 4:8 disederhanakan menjadi 1 banding berapa?|2|Bagi kedua bilangan dengan 4.|Merah:biru = 2:3. Jika merah 10, berapa biru?|15|Faktor pengalinya 5.|Rasio 3:5 dengan total 56. Berapa selisih kedua jumlah?|14|Satu bagian 7, selisih 2 bagian = 14.
Bentuk desimal 1/10?|0.1|Satu persepuluh sama dengan 0,1.|Hasil 0,6 × 5?|3|Enam persepuluh dikali lima = tiga.|Empat botol masing-masing 0,75 L dituangkan rata ke enam gelas. Isi per gelas dalam L?|0.5|Total 3 L, dibagi 6 = 0,5 L.
Pecahan 2/8 disederhanakan menjadi 1 per berapa?|4|Bagi pembilang dan penyebut dengan 2.|1/2 + 1/4 sama dengan berapa perempat?|3|2/4 + 1/4 = 3/4.|Kue 1,5 loyang dibagi ke dalam porsi seperempat loyang. Banyak porsi utuh?|6|1,5 ÷ 0,25 = 6.
Dalam campuran 2 bagian sirup dan 5 bagian air ada berapa bagian total?|7|2 + 5 = 7.|Campuran sirup:air = 1:4 dengan 80 mL sirup. Air dalam mL?|320|4 × 80 = 320.|Campuran 100 mL sirup dan 300 mL air diberi lagi 100 mL air. Rasio baru sirup : air = 1 : berapa?|4|100 : 400 = 1 : 4.
`);
  numericUnit('6/2',`
Berapa sisi datar pada kubus?|6|Kubus memiliki enam sisi persegi.|Luas satu sisi kubus rusuk 5 cm dalam cm²?|25|5 × 5 = 25.|Kubus rusuk 4 cm dicat semua sisi kecuali alas. Luas cat dalam cm²?|80|Lima sisi × 16 cm² = 80.
Berapa rusuk balok?|12|Ada tiga kelompok arah rusuk, masing-masing empat.|Volume balok 6 × 3 × 2 cm dalam cm³?|36|6 × 3 × 2 = 36.|Kotak 8 × 6 × 4 cm diisi kubus rusuk 2 cm. Berapa kubus muat pas?|24|4 × 3 × 2 = 24 kubus.
Berapa titik sudut kubus?|8|Empat sudut atas dan empat bawah.|Sebuah balok punya alas luas 20 cm² dan tinggi 7 cm. Volume cm³?|140|20 × 7 = 140.|Volume 144 cm³ dan alas 6 × 4 cm. Berapa cm tingginya?|6|144 ÷ 24 = 6.
Dadu bersisi enam punya berapa kemungkinan mata saat dilempar sekali?|6|Mata dapat bernilai 1 sampai 6.|Pada dadu biasa berapa hasil dengan mata lebih dari 4?|2|Hasilnya 5 atau 6.|Dadu adil: peluang mata ganjil ditulis perenam. Jika mata 1 tidak dihitung sebagai keberhasilan, pembilang peluang baru berapa?|2|Yang memenuhi hanya 3 dan 5, dua dari enam.
Peluang kejadian mustahil dalam persen?|0|Kejadian mustahil tidak memiliki hasil yang memenuhi.|Kantong berisi 3 biru dan 1 putih. Peluang biru dalam persen?|75|3 dari 4 = 75 persen.|Ada 3 merah dan 2 biru. Tambahkan berapa biru agar peluang dua warna sama?|1|Setelah ditambah satu, merah 3 dan biru 3.
Satu liter sama dengan berapa cm³?|1000|1 L = 1 dm³ = 1000 cm³.|Akuarium alas 10 × 20 cm, air setinggi 5 cm. Volume air dalam liter?|1|10 × 20 × 5 = 1000 cm³ = 1 L.|Wadah 20 × 10 × 10 cm berisi 0,5 L. Berapa liter lagi agar penuh?|1.5|Kapasitas 2 L dikurangi 0,5 L = 1,5 L.
Pada roda delapan sektor sama besar, semuanya kuning. Peluang kuning dalam persen?|100|Setiap hasil berwarna kuning.|Roda 8 petak sama. Dua petak hadiah. Berapa persen peluang hadiah?|25|2/8 = 1/4 = 25 persen.|Dari delapan petak dengan dua hadiah, berapa petak biasa perlu diubah jadi hadiah agar peluang menjadi setengah?|2|Setengah delapan adalah empat petak, jadi tambah dua.
`);
workshop(`
B2-1
Lega|Rara menemukan kembali kunci yang sempat hilang. Perasaan apa yang wajar muncul?|Sebelum kunci ditemukan Rara cemas. Bagaimana akhir kisah yang menunjukkan perubahan?|Rara mengembuskan napas dan tersenyum saat kunci terlihat
Kecewa|Pertunjukan yang ditunggu batal. Perasaan apa dapat muncul karena harapan tak terpenuhi?|Uli ingin menceritakan sebab kecewa dalam jurnal. Apa kalimat cocok?|Aku kecewa karena acara sore ini batal
Bangga|Anak berhasil mengikat tali sepatu sendiri setelah berlatih. Perasaan apa mungkin muncul?|Pilih tindakan yang menunjukkan bangga tanpa meremehkan teman.|Tunjukkan hasil latihan dan syukuri kemajuan sendiri
“senin lalu rafa senang.” Bagaimana menyunting catatan ini?|Senin lalu Rafa senang.|Senin Lalu rafa senang|senin lalu Rafa Senang!|Nama hari, nama orang, dan huruf pertama kalimat memakai kapital. Kalimat berita diakhiri titik.

B2-2
Subjek|Dalam “Nara membawa raket”, siapa pelakunya?|Lengkapi “… mengamati papan skor” dengan pelaku.|Sita mengamati papan skor
Predikat|Bagian “memantulkan” pada “Doni memantulkan bola” disebut apa?|Tunjukkan kegiatan pada “Sari menendang bola”.|Menendang adalah tindakan Sari
Objek|Dalam “Mia membaca tabel”, tabel berperan sebagai apa?|Lengkapi “Banu mengayuh …” dengan benda yang dikenai tindakan.|Banu mengayuh sepeda
Tabel latihan: Senin renang 3 anak dan lari 5; Selasa renang 6 dan lari 4. Perubahan mana benar?|Renang bertambah 3 dan lari berkurang 1|Keduanya bertambah 2|Renang berkurang 3 dan lari bertambah 1|Bandingkan tiap olahraga dari Senin ke Selasa: 6 − 3 = 3 dan 5 − 4 = 1.

B2-3
di halte|Manakah penulisan yang menunjukkan tempat menunggu bus?|Lengkapi “Ibu menunggu … sambil melihat jadwal bus”.|Tulis di halte dengan spasi
dibaca|Kata “baca” mendapat awalan di-. Bagaimana menulisnya?|Lengkapi “Pesan keselamatan itu … Ayu”.|Tulis dibaca sebagai satu kata
Larangan|Rambu dengan pesan “Jangan berlari di lantai licin” menyatakan apa?|Bagaimana menyampaikan agar adik tidak berlari dekat genangan?|Katakan “Jangan berlari di sini, lantainya licin.”
“Rambu itu di pasang dipintu.” Perbaikan kedua bentuk di yang benar?|Rambu itu dipasang di pintu.|Rambu itu di pasang di pintu.|Rambu itu dipasang dipintu.|Dipasang adalah kata kerja berawalan di-. Di pintu menyatakan tempat.

B2-4
Kalimat aktif|“Paman mengukir gagang sendok.” Kalimat ini menonjolkan pelaku. Jenis apa?|Tulis perbuatan nenek sebagai pelaku yang menganyam tikar.|Nenek menganyam tikar
Kalimat pasif|“Tikar dianyam oleh Nenek.” Kalimat ini menonjolkan benda yang dikenai tindakan. Jenis apa?|Ubah “Ayu menyapu teras” agar teras disebut di awal.|Teras disapu Ayu
Pendapat pribadi|“Menurutku, tikar ini paling cantik.” Pernyataan ini menunjukkan apa?|Mana komentar yang jelas menyatakan selera pribadi?|Aku paling suka corak tikar biru
Dalam tabel, keluarga Ana membuat sup Sabtu dan soto Minggu. Keluarga Dio membuat soto Sabtu dan bubur Minggu. Apa yang dapat dipastikan?|Keduanya membuat soto pada hari berbeda|Keduanya membuat soto pada Minggu|Semua anggota menyukai soto|Soto muncul Minggu untuk Ana dan Sabtu untuk Dio. Tabel tidak menyatakan selera.

B2-5
Permintaan maaf|Ungkapan untuk mengakui kesalahan ketika menyela teman disebut apa?|Dalam drama, Kancil menyadari ia menginjak kaki Kura-Kura. Apa ujarannya?|Maaf, aku tidak melihat kakimu
Rendah hati|Tokoh menang lomba tetapi tetap memuji usaha temannya. Sifat apa tampak?|Buat dialog pemenang yang tidak menyombongkan diri.|Terima kasih, kamu juga sudah berlatih keras
Lawan kata|Panjang dan pendek menunjukkan hubungan apa?|Ganti “jalan lebar” dengan kata yang berlawanan untuk lebar.|Tulis jalan sempit
“Kucing mengejek siput lambat. Saat hujan, Siput menunjukkan tempat berteduh.” Apa bukti bahwa ejekan Kucing tidak adil?|Siput tetap membantu dengan kemampuannya|Siput menjadi lebih cepat daripada Kucing|Kucing pasti lebih kuat|Kemampuan berbeda tidak menghalangi Siput memberi bantuan.

B2-6
Barang|Roti yang dibeli dan dibawa pulang termasuk apa?|Pembeli meminta sesuatu yang bisa dimakan. Apa contoh hasil pekerjaan penjual?|Sebungkus roti
Jasa|Memperbaiki jam milik pelanggan termasuk menjual apa?|Sepatu pelanggan dijahit kembali. Apa yang dibayar pelanggan?|Layanan memperbaiki sepatu
Hemat|Menggunakan uang dengan pertimbangan kebutuhan menunjukkan sikap apa?|Uang saku cukup untuk bekal atau hiasan baru, dan bekal diperlukan. Pilihan yang sesuai?|Sisihkan uang untuk bekal dahulu
Akhir baris pantun pertama “pagi”, kedua “taman”. Pasangan akhir isi untuk baris ketiga dan keempat yang berima a-b-a-b?|lagi dan nyaman|nyaman dan lagi|lagi dan pagi|Pagi berima dengan lagi, sedangkan taman berima pada bunyi akhir dengan nyaman.

B2-7
Kata ulang|“Daun-daun” adalah contoh bentuk apa?|Tulis bentuk ulang kata “pot” pada label kebun.|Tulis pot-pot dengan tanda hubung
Imbauan|“Mari membawa wadah sendiri.” Kalimat ini berfungsi sebagai apa?|Ajak teman mengurangi bungkus sekali pakai dengan santun.|Mari memakai kotak makan kembali
Daur ulang|Mengolah kertas bekas menjadi lembar kertas baru termasuk apa?|Kertas bekas diolah menjadi bubur dan dicetak lagi. Apa hasil yang dituju?|Kertas baru dari bahan kertas bekas
Puisi berbunyi “Daun menari disentuh angin. Halaman hijau menyambut pagi.” Gambar mana paling mendukung isi?|Daun bergerak di halaman saat pagi|Mobil melintas di jalan malam|Piring berjejer di kantin|Angin, daun, halaman hijau, dan pagi menjadi petunjuk suasana puisi.

B2-8
Ilustrator|Orang yang menggambar ilustrasi pada brosur disebut apa?|Brosur kelas origami memerlukan gambar cara melipat. Siapa yang menyiapkan gambarnya?|Pembuat ilustrasi untuk petunjuk lipatan
Kursus|Kegiatan belajar terarah untuk keterampilan tertentu di luar pelajaran biasa disebut apa?|Nia mendaftar pada pelatihan bermain biola tiap Sabtu. Jenis kegiatan itu?|Kursus bermain biola
Latihan rutin|Mengulang gerakan secara teratur untuk mengasah kemampuan disebut apa?|Ali baru bisa satu lipatan kertas. Bagaimana ia mencatat perkembangannya?|Catat lipatan yang sudah dapat dibuat setiap kali berlatih
“Lina suka bernyanyi … belum berani naik panggung.” Kata penghubung mana menjaga pertentangan dua hal?|tetapi|dan lalu kemudian|karena itu pasti|Kesukaan dan rasa belum berani dibuat berlawanan melalui kata tetapi.

B4-1
Kata kerja transitif|“Rudi menata rak.” Menata membutuhkan objek. Jenis kata kerja apa?|Lengkapi kalimat “Kakak meminjam …” dengan objeknya.|Kakak meminjam kamus
Kata kerja intransitif|“Bayi tertidur.” Predikat ini tidak menuntut objek. Jenis apa?|Pilih kalimat utuh yang tidak memerlukan objek.|Mira berlari
Alamat surat|Keterangan tujuan kiriman pada amplop disebut apa?|Dua teman bernama sama berada di kota berlainan. Apa yang perlu dipastikan?|Alamat lengkap penerima yang dituju
“Bima takut naik panggung. Ia mencoba membaca satu baris dan akhirnya mau berlatih lagi.” Apa bukti perubahan sikapnya?|Ia mau berlatih lagi setelah mencoba|Ia sudah pasti tidak pernah takut lagi|Ia langsung menjadi juara|Akhir bacaan menyebut kesediaan mencoba lagi, bukan jaminan takut hilang sepenuhnya.

B4-2
Homonim|Kata “bisa” pada “bisa ular” dan “bisa berenang” sama bentuk namun beda makna. Hubungannya?|Tafsirkan “Aku bisa menutup keran sendiri”.|Bisa berarti mampu
Konjungsi setara|Kata “sedangkan” yang menghubungkan dua klausa setara termasuk apa?|Gabungkan “Ibu membaca. Ayah menyiram.” sambil membandingkan dua kegiatan.|Ibu membaca, sedangkan Ayah menyiram
Deskripsi|“Lampu kecil itu bulat, kuning, dan hangat.” Kalimat menggambarkan ciri. Teks apa?|Gambarkan ruang keluarga lewat benda yang terlihat.|Dua kursi rotan mengapit meja rendah
“Me- + sapu” dan “me- + tulis” menjadi bentuk apa saat dipakai aktif?|menyapu dan menulis|mensapu dan mentulis|mesapu dan metulis|Bunyi awal s dan t pada bentuk dasar itu luluh setelah mendapat bentuk awalan yang sesuai.

B4-3
Argumen|Alasan yang mendukung pendapat disebut apa?|Dukung usul menambah penunjuk arah dengan bukti.|Tiga pengunjung kemarin salah masuk karena jalur belum ditandai
Petunjuk arah|Informasi untuk menemukan tujuan lewat langkah berurutan disebut apa?|Tujuan berada satu gang setelah jembatan di sebelah kiri. Apa kalimat paling membantu?|Lewati jembatan lalu belok kiri di gang pertama
Awalan ber-|Bagian awal kata yang membentuk “bersepeda” dari “sepeda” disebut apa?|Ganti “naik sepeda” dengan satu kata berawalan ber-.|Tulis bersepeda
Pada denah utara di atas, kantin tepat di timur aula dan taman di selatan kantin. Dari aula ke taman lewat kantin bagaimana?|Ke kanan lalu ke bawah|Ke bawah lalu ke kiri|Ke kiri lalu ke atas|Timur di kanan dan selatan di bawah pada denah itu.

B4-4
Narasumber|Orang yang menjawab pertanyaan berdasarkan pengalaman atau keahlian disebut apa?|Untuk mengetahui latihan penari, siapa yang tepat diajak berbicara?|Penari atau pelatih yang terlibat langsung
Personifikasi|“Daun melambai kepada penari.” Majas apa digunakan?|Pilih kalimat yang memberi sifat manusia pada benda.|Selendang itu menyapa angin
Persuasi|Kalimat yang berusaha mengajak atau memengaruhi pembaca disebut apa?|Ajak teman menonton pertunjukan dengan alasan jelas.|Mari menonton agar kita mengenal gerak tari daerah
Pewawancara menulis “latihan berlangsung di aula” sebagai jawaban atas “mengapa”. Apa yang perlu diperbaiki?|Masukkan informasi itu pada pertanyaan “di mana”|Ganti aula menjadi alasan|Hapus semua pertanyaan tempat|Aula menunjukkan tempat, sedangkan mengapa meminta alasan.

B4-5
Barter|Pertukaran barang dengan barang disebut apa?|Ari menukar dua pensilnya dengan penggaris tanpa uang. Apa yang dilakukan?|Ari dan temannya saling menukar barang
Nominal|Nilai angka yang tertera pada uang disebut apa?|Label menunjukkan Rp12.500,00. Bagaimana membacanya?|Dua belas ribu lima ratus rupiah
Tabungan|Uang yang sengaja disisihkan untuk kebutuhan mendatang disebut apa?|Dina ingin membeli kamus bulan depan. Apa rencana yang mendukung?|Sisihkan sebagian uang secara teratur
Dua barang bertukar hanya jika keduanya diinginkan pihak lain. Mengapa jual beli memakai uang dapat lebih mudah?|Penjual dapat menerima uang tanpa harus menginginkan barang milik pembeli|Semua barang berharga sama|Pembeli tidak perlu membandingkan harga|Uang menjadi perantara pertukaran.

B4-6
Metafora|“Dia bintang kelas” mengibaratkan murid berprestasi. Majas apa?|Tafsirkan “Adik adalah matahari kecil di rumah kami”.|Adik membawa keceriaan bagi keluarga
Kalimat efektif|Kalimat yang menyampaikan maksud jelas tanpa pengulangan mubazir disebut apa?|Perbaiki “Kami semua bersama-sama pergi bersama ke pantai”.|Kami pergi bersama ke pantai
Bentang alam|Gunung, lembah, dan pantai merupakan contoh apa?|Kelompok mendeskripsikan lekukan rendah di antara bukit. Apa istilahnya?|Lembah di antara bukit
Laporan perjalanan menulis “Indah sekali!” tanpa tempat dan waktu. Apa tambahan yang membuat laporan dapat ditelusuri?|Nama tempat dan waktu kunjungan yang sesuai catatan|Pujian yang lebih banyak|Dugaan tentang semua pengunjung|Tempat dan waktu menjawab di mana dan kapan kegiatan berlangsung.

B4-7
Bait|Kelompok beberapa baris dalam syair disebut apa?|Teks syair terdiri atas dua kelompok yang masing-masing empat baris. Berapa bait?|Dua bait yang dipisah kelompok baris
Rima|Kesamaan bunyi pada akhir baris disebut apa?|Apa yang dibandingkan untuk melihat pola a-a-a-a pada satu bait?|Bunyi akhir keempat baris
Migrasi|Perpindahan orang dari satu daerah ke daerah lain disebut apa?|Keluarga dalam cerita berpindah dan menetap di pulau lain. Proses apa terjadi?|Perpindahan tempat tinggal
“Banyak keluarga berpindah ke kota itu. Oleh karena itu, bahasa yang terdengar semakin beragam.” Apa hubungan antarkalimatnya?|Sebab dan akibat|Urutan angka|Pertentangan|Kedatangan keluarga beragam disajikan sebagai sebab bagi keberagaman bahasa.

B4-8
Deduktif|Paragraf dengan ide pokok di awal lalu rincian disebut apa?|Kalimat pertama menyatakan manfaat berjalan, tiga kalimat berikut menjelaskannya. Letak gagasan utama?|Di awal paragraf
Induktif|Paragraf yang mengakhiri rincian dengan gagasan umum disebut apa?|Tiga contoh permainan aktif diikuti simpulan manfaatnya. Letak gagasan umum?|Di akhir sesudah contoh
Swasunting|Memeriksa dan memperbaiki tulisan sendiri disebut apa?|Sesudah menulis cerita latihan, apa yang dilakukan sebelum dibagikan?|Baca ulang urutan peristiwa, kata, dan tanda baca
Brosur menyebut “12 anak ikut senam” dan “senam itu paling menyenangkan”. Uji apa yang membedakan kedua kalimat?|Hitung daftar peserta untuk yang pertama dan kenali penilaian selera pada yang kedua|Anggap semuanya fakta karena dicetak|Anggap semua angka selalu opini|Jumlah dapat diperiksa, sedangkan penilaian paling menyenangkan bergantung pada orang.
`);
workshop(`
P2-1
Aturan rumah|“Setelah makan, taruh piring di tempat cuci.” Kesepakatan ini berlaku di mana jika dibuat keluarga?|Keluarga meminta sepatu diletakkan di rak. Apa yang kamu lakukan saat pulang?|Letakkan sepatu pada rak yang disepakati
Aturan sekolah|“Kembalikan buku kelas setelah membaca.” Kesepakatan ini berlaku di mana?|Jam istirahat berakhir dan bel berbunyi. Apa yang sesuai aturan kegiatan kelas?|Kembali ke kelas sesuai petunjuk guru
Alasan aturan|Tujuan yang menjelaskan mengapa aturan diperlukan disebut apa?|Mengapa teman diminta tidak mendorong saat antre?|Agar semua mendapat giliran dengan aman
Aturan meminta mengembalikan alat setelah dipakai. Teman belum tahu letak penyimpanannya. Bagaimana membantunya patuh?|Tunjukkan tempat menyimpan alat itu|Sebut dia nakal tanpa memberi tahu|Sembunyikan alat setelah dipakai|Petunjuk konkret membantu teman menjalankan aturan.

P2-2
Bintang|Lambang sila pertama pada perisai Garuda adalah apa?|Poster tentang menghormati ibadah memerlukan lambang sila pertama.|Pilih gambar bintang
Rantai|Lambang sila kedua pada perisai Garuda adalah apa?|Pilih lambang yang berkaitan dengan kemanusiaan yang adil dan beradab.|Gunakan gambar rantai
Padi dan kapas|Lambang sila kelima pada perisai Garuda adalah apa?|Poster tentang pembagian yang adil memerlukan lambang sila kelima.|Pasang gambar padi dan kapas
Semua anak perlu alat gambar. Ada yang belum mendapat giliran. Tindakan apa mencerminkan keadilan?|Atur kesempatan agar setiap anak dapat menggunakan alat|Serahkan seluruh alat kepada anak tercepat|Pilih satu anak untuk semua giliran|Keadilan dapat diterapkan dengan memberi setiap anak kesempatan.

P2-3
Ciri fisik|Ciri yang tampak seperti bentuk rambut disebut apa?|Kamu diminta mendeskripsikan teman tanpa mengejek. Apa contoh yang santun?|Sebutkan ciri yang tampak dengan bahasa netral
Kegemaran|Kegiatan yang disukai seseorang disebut apa?|Teman lebih suka membaca daripada bermain bola. Apa yang dilakukan?|Hormati pilihannya dan ajak berbagi cerita
Keberagaman keyakinan|Perbedaan agama atau kepercayaan antarteman termasuk keragaman apa?|Teman perlu waktu untuk menjalankan ibadah. Apa tanggapanmu?|Beri kesempatan dan hormati caranya beribadah
Dua teman memakai pakaian mirip. Bolehkah menebak pasti agama mereka hanya dari pakaian?|Tidak, penampilan saja tidak cukup untuk memastikan keyakinan|Ya, pakaian selalu membuktikan agama|Mereka wajib menjawab pertanyaan pribadi|Hormati identitas teman dan hindari menyimpulkan dari rupa semata.

P2-4
Lingkungan rumah|Ruang dan bagian sekitar tempat tinggal keluarga disebut apa?|Ada sampah di halaman rumahmu. Apa tindakan yang sesuai?|Kumpulkan dan buang sesuai jenis serta tempatnya
Lingkungan sekolah|Kelas, lapangan, dan halaman belajar termasuk apa?|Daun berserakan di jalan menuju kelas. Apa yang bisa dilakukan bersama?|Bersihkan jalur sesuai tugas dan arahan guru
Pelestarian|Menjaga lingkungan agar tetap baik untuk masa berikutnya disebut apa?|Pohon muda di halaman mudah terinjak. Apa tindakan yang membantu?|Lindungi dan rawat pohon muda
Taman dibersihkan hari ini tetapi sampah bercampur terus datang. Apa yang perlu ditambahkan agar perubahan bertahan?|Sepakati pencegahan, pemilahan, dan jadwal perawatan|Hanya mengambil foto setelah bersih|Menyembunyikan sampah di balik pohon|Kebiasaan dan perawatan berkelanjutan membantu mencegah masalah berulang.

P4-1
Kepala desa|Siapa pemimpin pemerintahan sebuah desa?|Warga ingin membahas pelayanan di kantor desa. Pihak pemerintahan setempat yang dipimpin siapa?|Pemerintah desa yang dipimpin kepala desa
Lurah|Siapa yang memimpin kelurahan?|Pada kartu tertulis wilayahnya kelurahan, bukan desa. Siapa pemimpin kelurahannya?|Lurah pada kelurahan tersebut
Camat|Siapa pemimpin kecamatan?|Beberapa desa dan kelurahan berada dalam wilayah kecamatan. Siapa yang memimpin kecamatan?|Camat di wilayah kecamatan itu
Sungai alami dibangun berdampingan dengan saluran irigasi buatan. Bagaimana mengelompokkan keduanya?|Sungai contoh alam, saluran yang dibangun contoh buatan|Keduanya buatan karena berisi air|Keduanya alami karena berada di luar ruangan|Pengelompokan didasarkan pada asal terbentuknya, bukan isi air atau letaknya.

P4-2
Hak belajar|Kesempatan mendapat pembelajaran merupakan hak apa?|Teman sulit melihat papan karena tertutup pajangan. Apa yang perlu dijaga?|Atur ruang agar kegiatan belajarnya dapat diikuti
Kewajiban menjaga alat|Tugas merawat barang kelas yang dipakai disebut apa?|Kelompok selesai memakai penggaris besar milik sekolah. Apa yang dilakukan?|Kembalikan penggaris ke tempat yang ditentukan
Kesepakatan|Hasil keputusan yang disetujui pihak terkait disebut apa?|Aturan antre kadang menimbulkan kebingungan. Bagaimana memperjelasnya bersama?|Bahas contoh dan sepakati cara antre yang jelas
Papan aturan hanya memasang hukuman, tanpa menjelaskan tindakan yang diharapkan. Apa perbaikan yang mendidik?|Tuliskan tindakan jelas beserta alasan aturan|Tambah hukuman sebanyak mungkin|Hilangkan semua kesempatan bertanya|Anggota kelas perlu tahu cara menjalankan aturan dan manfaatnya.

P4-3
Bahasa persatuan|Kedudukan bahasa Indonesia untuk menghubungkan beragam kelompok disebut apa?|Anak dari beberapa daerah belum memahami bahasa teman lain. Apa pilihan untuk rapat bersama?|Gunakan bahasa Indonesia yang dapat dipahami bersama
Gotong royong|Kerja bersama untuk kepentingan bersama disebut apa?|Kegiatan menata perpustakaan memerlukan menulis label dan menyusun buku. Bagaimana bekerja?|Bagi tugas agar keterampilan anggota saling melengkapi
Kekompakan|Kemampuan kelompok bergerak sesuai kesepakatan disebut apa?|Tim permainan berjalan berbeda arah saat aba-aba. Apa yang dilatih?|Sepakati isyarat dan latih respons bersama
Satu teman tidak kuat mengangkat meja tetapi dapat membuat label. Bagaimana mengikutsertakannya secara adil?|Beri peran penting membuat label sesuai kemampuannya|Keluarkan karena tidak mengangkat meja|Paksa mengangkat meja yang terlalu berat|Kontribusi berbeda dapat mendukung tujuan yang sama.

P4-4
Musyawarah|Pembahasan bersama untuk mencari keputusan yang dapat diterima disebut apa?|Dua usul penggunaan dana kelas saling berbeda. Apa langkah awal?|Dengarkan alasan kedua usul sebelum memutuskan
Keadilan sosial|Nilai sila kelima yang berkaitan dengan perlakuan adil bagi masyarakat disebut apa?|Ada anak yang membutuhkan dukungan tambahan agar dapat mengikuti permainan. Apa pilihan adil?|Sediakan dukungan sesuai kebutuhan agar bisa ikut
Keteladanan perumus|Meniru sikap menghargai pendapat saat merumuskan keputusan merupakan bentuk apa?|Dalam diskusi, teman memberi kritik yang beralasan. Sikap apa patut ditiru?|Pertimbangkan alasan dan bersedia memperbaiki usul
Dua tanggal kerap tertukar. Apa perbedaan 1 Juni dan 18 Agustus 1945 terkait Pancasila?|1 Juni terkait pidato Sukarno tentang dasar negara, 18 Agustus terkait pengesahan UUD yang memuat rumusan Pancasila|Kedua tanggal adalah hari pengesahan UUD yang sama|18 Agustus terjadi sebelum sidang 1 Juni|Perumusan dasar negara berlangsung melalui beberapa peristiwa pada tanggal yang berbeda.
`);
const sequences = {
    'Bahasa Indonesia': [
      ['Kisah “Biji di Pot”','Rani menemukan biji kering.','Tunas muncul setelah ia menanam biji.','Tunas itu tumbuh menjadi tanaman berdaun.'],
      ['Menyusun petunjuk menempel label','Tentukan tulisan yang akan dipasang.','Tuliskan kata itu pada kertas label.','Tempelkan label bertulisan pada benda.'],
      ['Menerbitkan laporan pengamatan','Lakukan pengamatan dan catat hasilnya.','Susun laporan berdasarkan catatan hasil pengamatan.','Sunting draf laporan sebelum menerbitkannya.']],
    'Bahasa Inggris': [
      ['Percakapan saat mulai berkenalan','Nina: “Hello! What is your name?”','Tia: “My name is Tia. And you?”','Nina: “I am Nina. Nice to meet you, Tia!”'],
      ['Permintaan pensil hingga ditanggapi','Ayu: “Can I borrow a pencil?”','Bima: “Sure. Here is my pencil.”','Ayu: “Thank you for lending it to me.”'],
      ['Meminjam buku hingga mengembalikannya','First, I choose a book from the shelf.','Then I borrow it and read it at home.','Finally, I return the book to the library.']],
    'Seni Musik': [
      ['Mainkan pola yang diminta pelatih: jentik sebelum tepuk, dan hentak sesudah tepuk.','Jentik satu kali.','Tepuk satu kali.','Hentakkan kaki satu kali.'],
      ['Mulai dari suara lembut, buat satu puncak kuat, lalu kembali lembut.','Mainkan pembuka dengan lembut.','Perkuat bunyi sampai puncaknya.','Lembutkan bunyi sesudah puncak.'],
      ['Proses memperbaiki keseimbangan ansambel dari rekaman','Rekam bunyi kelompok pada percobaan pertama.','Dengarkan rekaman dan tandai bagian pengiring yang terlalu keras.','Mainkan ulang bagian bertanda dengan volume yang sudah diatur.']],
    'Seni Rupa': [
      ['Gunakan guntingan terpilih untuk membuat kolase.','Pilih guntingan yang akan dipakai.','Atur guntingan pilihan tanpa lem sampai letaknya sesuai.','Rekatkan susunan yang sudah disetujui.'],
      ['Mencetak pola dari daun berlapis cat','Oleskan cat pada permukaan daun.','Tekankan sisi bercat itu ke kertas.','Angkat daun untuk melihat hasil cetaknya.'],
      ['Memasang label pameran berdasarkan karya terpilih','Tentukan karya yang ditampilkan.','Cocokkan judul dan nama pembuat setiap karya terpilih.','Pasang label terverifikasi di dekat karya yang sesuai.']],
    'Seni Tari': [
      ['Gerak tumbuh: mulai sangat rendah, naik perlahan, lalu rentangkan lengan setelah tegak.','Mulai dengan tubuh rendah dan tangan rapat.','Naik perlahan sampai berdiri tegak.','Setelah tegak, rentangkan kedua lengan.'],
      ['Tiga posisi dalam tari: A mendahului B, C menutup setelah B.','A: mulai berbaris di belakang.','B: berpindah melalui garis diagonal.','C: akhiri membentuk lingkaran di depan.'],
      ['Menguji perbaikan transisi dari rekaman tari','Rekam transisi awal saat latihan.','Tandai perpindahan yang bertabrakan pada rekaman itu.','Ulangi bagian bertanda dengan jalur baru.']],
    'Seni Teater': [
      ['Pantomim membuka hadiah: tokoh membaca isinya hanya sesudah membuka kotak.','Angkat kotak imajiner yang masih tertutup.','Bukalah tutup kotak itu.','Keluarkan dan baca kartu yang ada di dalamnya.'],
      ['Percakapan tentang buku yang hilang','Dara: “Apakah kamu melihat bukuku?”','Pipit: “Ya, bukumu ada di meja depan.”','Dara: “Terima kasih, akan kuambil di sana.”'],
      ['Merevisi adegan menggunakan umpan balik penonton','Pentaskan draf adegan kepada penonton uji.','Catat bagian yang membingungkan para penonton itu.','Perbaiki bagian tersebut dan pentaskan kembali.']],
    'PJOK': [
      ['Oper berpasangan: pengirim menunggu pasangannya siap dan penerima baru mengoper sesudah menangkap.','Pengirim memeriksa kesiapan penerima.','Pengirim mengoper bola lunak dan penerima menangkapnya.','Penerima mengoper kembali setelah menguasai bola.'],
      ['Latihan aman dengan garis sebagai lintasan','Periksa lantai dan tandai jalur yang aman.','Bergerak mengikuti jalur yang sudah diperiksa.','Selesai latihan, rapikan tanda jalur itu.'],
      ['Membandingkan kemajuan diri dengan cara ukur tetap','Catat hasil awal sebelum program latihan.','Ikuti latihan sesuai program dan kemampuan.','Ulangi pengukuran yang sama dan bandingkan dengan hasil awal.']],
    'Muatan Lokal': [
      ['Mempelajari satu sapaan dari penutur setempat','Mintalah penutur memberi contoh sapaan.','Dengarkan contoh yang diberikan.','Coba tirukan lalu minta masukan penutur.'],
      ['Mencatat cerita setempat dari narasumber','Minta izin untuk mencatat cerita narasumber.','Dengarkan lalu catat cerita yang disampaikan.','Bacakan kembali catatan itu supaya dapat diperiksa.'],
      ['Menyusun pameran budaya dengan izin narasumber','Jelaskan tujuan dan minta izin untuk mengumpulkan bahan.','Kumpulkan dan periksa bahan yang diizinkan.','Tampilkan hasil terverifikasi sesuai kesepakatan.']],
    'Pendidikan Pancasila': [
      ['Mengembalikan pensil pinjaman sesudah dipakai','Minta izin kepada pemilik untuk memakai pensil.','Gunakan pensil setelah mendapat izin.','Kembalikan pensil kepada pemilik setelah selesai.'],
      ['Menjalankan kesepakatan setelah semua pendapat didengar','Dengarkan usulan anggota kelompok.','Putuskan pilihan yang dapat disepakati bersama.','Jalankan keputusan yang sudah disepakati itu.'],
      ['Memeriksa apakah kesepakatan kelas berhasil','Sepakati cara kerja dan tanda keberhasilannya.','Laksanakan cara kerja yang telah disepakati.','Bandingkan hasil pelaksanaan dengan tanda keberhasilan awal.']],
    'IPAS': [
      [],['Mengamati perubahan es menjadi air','Letakkan es padat ke wadah kosong.','Amati saat sebagian es mulai menjadi air.','Catat keadaan akhir ketika seluruh es telah mencair.'],
      ['Menguji pengaruh kemiringan cermin pada pantulan','Tandai posisi awal bercak pantulan pada kertas.','Ubah kemiringan cermin dengan senter tetap.','Bandingkan posisi bercak baru dengan tanda awal.']],
    'Koding dan Kecerdasan Artifisial': [[],[],['Menguji satu perbaikan program','Jalankan contoh awal dan temukan langkah yang keliru.','Perbaiki langkah yang menimbulkan kesalahan itu.','Jalankan ulang contoh yang sama dan bandingkan hasilnya.']]
  };
  const chapterSkills={
    'B2-1':[0,0,0,3,1], 'B2-2':[3,3,3,4,4], 'B2-3':[4,4,3,4,4], 'B2-4':[2,2,4,1,1],
    'B2-5':[0,1,4,1,1], 'B2-6':[1,1,0,3,0], 'B2-7':[3,2,0,4,2], 'B2-8':[2,2,0,3,4],
    'B4-1':[1,1,4,0,4], 'B4-2':[0,2,3,1,0], 'B4-3':[1,3,2,3,3], 'B4-4':[2,3,1,2,2],
    'B4-5':[0,1,5,0,1], 'B4-6':[2,0,3,5,2], 'B4-7':[0,0,1,2,0], 'B4-8':[1,1,4,0,5],
    'P2-1':[0,3,1,3,0], 'P2-2':[2,2,2,3,6], 'P2-3':[1,0,2,5,0], 'P2-4':[0,0,2,3,2],
    'P4-1':[2,2,2,3,2], 'P4-2':[2,2,1,0,2], 'P4-3':[3,1,2,1,3], 'P4-4':[1,0,3,2,3]
  };
  function physicsData(t,skill){
    const seed=t.grade*5+t.semester, base=t.grade<3?2:4;
    const words=({
      'Seni Musik':['Hasil latihan pola ketuk','Pola','Tepuk','Jentik','Hentak','ulangan tepat'],
      'Seni Tari':['Latihan menari tanpa bertabrakan','Formasi','Barisan','Lingkaran','Diagonal','percobaan berhasil'],
      'Seni Rupa':['Karya yang dikumpulkan kelompok','Karya','Gambar','Kolase','Cetak daun','karya'],
      'Seni Teater':['Catatan latihan berbicara jelas','Kelompok','Awan','Hujan','Pelangi','ujaran terdengar jelas'],
      'Bahasa Inggris':['Reading club record · each mark is one book','Day','Monday','Tuesday','Wednesday','buku dibaca'],
      'PJOK':['Hasil operan tepat ke sasaran','Regu','Merah','Hijau','Biru','operan tepat'],
      'Muatan Lokal':['Kartu permainan yang sudah didokumentasikan','Kelompok','Tim lumbung','Tim kebun','Tim sungai','kartu'],
      'Bahasa Indonesia':['Catatan bacaan tiga kelompok','Kelompok','Pagi','Siang','Sore','bacaan selesai'],
      'Matematika':['Hasil panen di kebun kelas','Baris','Baris A','Baris B','Baris C','buah'],
      'Pendidikan Pancasila':['Lembar bahan hasil kerja bersama','Kelompok','Melati','Kenanga','Mawar','lembar selesai'],
      'IPAS':['Daun baru yang diamati di kebun','Tanaman','Tanaman A','Tanaman B','Tanaman C','daun baru'],
      'Koding dan Kecerdasan Artifisial':['Catatan pengujian program','Versi','Versi awal','Perbaikan pertama','Perbaikan kedua','uji berhasil']
    })[t.subject];
    if(!words)return [];
    const [caption,header,...rest]=words, names=rest.slice(0,3), measure=rest[3];
    const n=base+seed%4,vals=[n,n+3,n+1],rows=names.map((v,i)=>[v,vals[i]]);
    const diagram={caption,headers:[header,measure],rows};
    const q=question(3,'single',skill,'Periksa tabel “'+caption+'”. Satu '+measure+' yang tercatat untuk '+names[1]+' sebenarnya milik '+names[0]+'. Setelah koreksi, mana yang memiliki jumlah terbanyak?',names,[1],'Jumlah baru ialah '+(n+1)+', '+(n+2)+', dan '+(n+1)+'. '+names[1]+' tetap terbanyak.');
    q.diagram=diagram;return [q];
  }
  globalThis.lengkapiBabSD = function(t) {
    if(!t || t.grade<1 || t.grade>6 || !Array.isArray(t.questions)) return [];
    const isOld=(t.grade===2||t.grade===4)&&(t.subject==='Bahasa Indonesia'||t.subject==='Pendidikan Pancasila');
    if(!(t.subject in sequences)&&t.subject!=='Matematika')return [];
    const existing=new Set(t.questions.map(q=>q.prompt)), additions=[];
    const need=[1,2,3].map(l=>Math.max(0,10-t.questions.filter(q=>q.level===l).length));
    if(!need.some(Boolean))return additions;
    const seed=t.grade*3+t.semester+t.chapter, groups=[], direct=[[],[],[]];
    const skill=t.skills?.[0]||t.title;
    if(t.subject==='Matematika'){
      for(const [level,prompt,key,w1,w2,why] of math.get(t.grade+'/'+t.semester)||[])
        direct[level-1].push(question(Number(level),'single',skill,prompt,[key,w1,w2],[0],why));
    }else if(isOld){
      const code=(t.subject==='Bahasa Indonesia'?'B':'P')+t.grade+'-'+t.chapter;
      const book=workshops.get(code);
      if(book){
        const parts=workshopQuestions(skill,book,seed,code), map=chapterSkills[code];
        parts.forEach((qs,l)=>qs.forEach((q,i)=>{
          const id=l<2?map[i]:i===0?map[3]:i===2?map[4]:map[0];
          q.skill=t.skills[id]||skill;
        }));
        groups.push(parts);
      }
    }else{
      for(const s of t.skills||[]){
        if(banks.has(s))groups.push(cardQuestions(s,banks.get(s),seed));
        if(workshops.has(s))groups.push(workshopQuestions(s,workshops.get(s),seed));
      }
    }
    const sequence=sequences[t.subject]?.[Math.floor((t.grade-1)/2)];
    if(sequence?.length && !isOld) {
      const [purpose,...parts]=sequence;
      direct[1].unshift(question(2,'order',skill,'Susun tiga tindakan sesuai alur. '+purpose+'.',parts,[0,1,2],parts.join(' → ')));
    }
    if(!isOld)direct[2].push(...physicsData(t,skill));
    for(let li=0;li<3;li++){
      let candidates=[...direct[li]];
      const max=Math.max(0,...groups.map(g=>g[li].length));
      for(let i=0;i<max;i++)for(const [j,g] of groups.entries()){
        const pool=g[li], shift=isOld?0:(seed+j+li)%pool.length;
        if(i<pool.length)candidates.push(pool[(i+shift)%pool.length]);
      }
      let count=0;
      for(const q of candidates) {
        if(count>=need[li])break;
        if(existing.has(q.prompt))continue;
        existing.add(q.prompt);additions.push(q);count++;
      }
    }
    return additions;
  };
reasoning(`
Ketukan|Guru mengetuk tetap sambil murid bernyanyi dengan nada panjang. Haruskah penyanyi mengucapkan kata baru pada setiap ketuk?|Tidak, satu bunyi dapat ditahan melewati beberapa ketuk|Ya, tiap ketuk harus berganti kata|Ketukan berhenti ketika nada ditahan|Ketukan adalah acuan waktu dan dapat terus berjalan di bawah bunyi panjang.
Bunyi tubuh|Dua siswa memainkan pola identik, satu bertepuk dan satu menghentak. Bagian apa yang sama dan berbeda?|Iramanya sama, sumber bunyinya berbeda|Sumbernya sama, iramanya pasti berbeda|Keduanya tidak menghasilkan musik|Susunan waktunya identik, sedangkan cara tubuh menghasilkan bunyi berbeda.
Tempo|Dua kelompok menyelesaikan 12 ketuk, A dalam 6 detik dan B dalam 4 detik. Mana lebih cepat?|B karena menyelesaikan jumlah ketuk sama dalam waktu lebih singkat|A karena 6 lebih besar daripada 4|Keduanya sama karena jumlah ketuk sama|Pada B ada lebih banyak ketuk setiap detik.
Dinamika|Pertama empat ketuk sama kuat, kemudian tiap ketuk berikutnya terdengar lebih keras. Gambar panah mana cocok untuk kuat bunyinya?|Datar lalu naik|Naik lalu langsung diam|Turun terus sejak awal|Garis datar menunjukkan kuat tetap, kemudian kenaikan menggambarkan bunyi yang menguat.
Tinggi nada|Pianika dan penyanyi membunyikan do yang sama, tetapi penyanyi berbisik setelahnya tanpa menyanyikan nada. Apa yang belum dapat disimpulkan?|Bahwa bisikan itu sudah pasti nada do yang lebih rendah|Bahwa pianika tadi memainkan do|Bahwa cara menghasilkan bunyinya berbeda|Bunyi lebih lemah tidak menetapkan tinggi nada tertentu.
Warna bunyi|Siswa menguji apakah bunyi kaleng berbeda dari botol kaca ketika diketuk. Bagaimana perbandingannya dibuat lebih adil?|Ketuk keduanya dengan alat dan kekuatan yang sebisa mungkin sama|Ketuk kaleng keras dan botol sangat pelan|Bandingkan warna cat saja|Menjaga cara mengetuk membantu membandingkan sifat sumber bunyi.
Pola irama|Pola A: satu bunyi panjang selama dua ketuk. Pola B: dua bunyi masing-masing satu ketuk. Persamaannya?|Kedua pola mengisi dua ketuk|Keduanya memiliki dua serangan bunyi|Setiap bunyinya sama panjang|Durasi totalnya sama walau jumlah bunyi berbeda.
Ansambel|Satu pemain kehilangan tempat dalam lagu dan segera bermain keras untuk menyusul. Apa pilihan yang mendukung kelompok?|Dengarkan ketukan dan kembali pada titik masuk yang disepakati|Terus bermain sekeras mungkin|Minta seluruh pemain mengubah nada acak|Ketukan dan isyarat bersama lebih membantu daripada menambah volume.
Melodi|Dua rangkaian dimulai di do, yang pertama do–re–mi, kedua do–mi–re. Apakah keduanya melodi identik?|Tidak, urutan nada dan bentuk geraknya berbeda|Ya, karena nada pertama sama|Ya, karena ketiga nama nada dipakai|Urutan nada menentukan alur yang terdengar.
Apresiasi musik|Pendengar berkata “musik ini tenang” dan temannya ingin memeriksa alasannya. Bukti mana relevan?|Bagian musik dengan tempo dan permainan lembut yang ia maksud|Jumlah kursi penonton|Warna kartu masuk|Ciri yang terdengar dapat mendukung penafsiran suasana.
Aransemen|Penyanyi kehabisan jangkauan pada nada atas, tetapi kelompok ingin mempertahankan bentuk melodi. Apa opsi yang masuk akal?|Pindahkan semua nada ke tingkat yang lebih sesuai dengan jarak relatif tetap|Hapus semua nada tinggi tanpa mencoba|Percepat tempo agar nada tinggi hilang|Pemindahan nada dasar dapat menyesuaikan jangkauan sambil mempertahankan hubungan nada.
Evaluasi pertunjukan|Penonton belakang tidak mendengar vokal, tetapi penonton depan mendengarnya. Apa data tambahan paling membantu?|Bandingkan rekaman atau catatan dari beberapa posisi|Tentukan satu penonton pasti bohong|Hitung penonton berkacamata|Lokasi pendengar dapat memengaruhi keseimbangan suara yang terdengar.
Garis|Pita pada gambar berbelok perlahan, bukan patah tajam. Mana cara menggambarnya?|Garis lengkung yang menyambung|Hanya titik tanpa hubungan|Garis zigzag bersudut tajam|Perubahan arah yang halus digambarkan oleh lengkung.
Warna|Dua siswa memakai sedikit cat biru yang sama, tetapi satu menambah lebih banyak kuning. Mengapa hijau keduanya bisa berbeda?|Perbandingan campuran berbeda|Cat kuning tidak memengaruhi campuran|Semua hijau harus persis sama|Proporsi pigmen memengaruhi hasil campuran.
Tekstur|Kamu harus mengenali permukaan timbul tanpa melihatnya. Uji mana tepat bila bendanya aman?|Raba perlahan dan bandingkan tonjolannya|Tebak dari nama warnanya|Ketahui dari harga benda|Rabaan memberi informasi tentang tekstur nyata.
Kolase|Potongan sudah ditempel tetapi menutup mata tokoh pada gambar. Bagaimana mencegah masalah serupa?|Coba susun tanpa lem dan periksa bagian penting sebelum merekatkan|Pakai lem paling banyak dahulu|Singkirkan alas sebelum menyusun|Uji susunan membuat perubahan masih mudah dilakukan.
Bidang|Dua segitiga berukuran sama diputar ke arah berbeda. Apakah jumlah sudutnya berubah?|Tidak, memutar bentuk tidak menambah sudut|Ya, sudut di atas hilang|Ya, arah selalu menentukan jumlah sudut|Rotasi mengubah arah hadap tetapi ciri jumlah sudut tetap.
Motif berulang|Pada pita tertulis A–B–B–A–B–A. Jika unit seharusnya A–B–B, posisi mana keliru?|Posisi keenam harus B|Posisi pertama harus B|Posisi ketiga harus A|Urutan lengkap dua unit ialah A–B–B–A–B–B.
Dua dimensi|Pada gambar, sepeda menutupi sebagian roda becak. Kendaraan mana tampak berada di depan?|Sepeda|Becak|Tidak ada yang terlihat di depan|Tumpang tindih dapat menimbulkan kesan letak depan dan belakang.
Tiga dimensi|Bola tanah liat dan gambar lingkaran tampak serupa dari depan. Pengamatan apa mengungkap perbedaannya?|Periksa dari samping apakah bentuk mempunyai ketebalan dan isi|Hitung jumlah warna|Baca nama pembuat|Volume bola nyata tampak saat sudut pandang berubah.
Komposisi|Ilustrasi acara memakai judul kecil dan 12 hiasan besar. Pesan tertukar karena penonton melihat hiasan dahulu. Mengapa memperbesar judul membantu?|Ukuran relatif dapat mengarahkan perhatian|Jumlah warna pasti berkurang|Kertas menjadi lebih panjang|Perbedaan ukuran memberi penekanan visual.
Kontras|Poster dibaca dari jarak dua meter. Huruf kuning muda di atas putih kabur, tetapi bentuk huruf sudah jelas. Apa yang diuji dahulu?|Warna tulisan yang jauh lebih gelap|Menghapus judul|Menambah garis kuning muda lain|Kontras terang-gelap membantu keterbacaan dari jarak tersebut.
Sketsa|Bentuk luar botol sudah cocok, tetapi mulutnya jauh lebih besar daripada yang diamati. Perbaikan apa paling tepat?|Bandingkan lebar mulut dengan lebar badan, lalu ubah bagian mulut|Ganti semua warna|Tebalkan garis yang salah|Masalah utamanya perbandingan ukuran bagian.
Kurasi pameran|Pameran proses membatik menaruh kain jadi sebelum penjelasan alat tanpa tanda arah. Bagaimana memudahkan pengunjung baru?|Beri urutan dan label dari persiapan sampai hasil|Hilangkan semua label|Urutkan menurut harga saja|Alur mengikuti proses membantu pengunjung menautkan tahap.
Gerak anggota tubuh|Pada hitungan satu bahu diangkat, pada dua diturunkan. Bagaimana memastikan kaki tetap diam?|Tandai tempat telapak dan periksa posisinya sesudah dua hitungan|Tutup mata sepanjang gerak|Percepat semua gerak|Penanda memberi patokan apakah kaki berpindah.
Ruang gerak|Dua penari tidak bersentuhan saat diam tetapi bertabrakan saat merentang. Apa yang keliru diukur?|Mereka hanya menghitung jarak saat diam|Jumlah lagu yang dibawa|Warna kostum|Gerak lengan memperluas ruang yang dipakai.
Level rendah|Tokoh benih tumbuh hingga tinggi. Urutan level paling mendukung perubahan itu?|Rendah lalu sedang lalu tinggi|Tinggi terus tanpa perubahan|Tinggi lalu rendah lalu berhenti|Kenaikan bertahap menggambarkan proses tumbuh.
Tempo gerak|Dua murid mendengar drum sama. A menyelesaikan pose dalam dua ketuk, B dalam empat. Siapa bergerak lebih lambat untuk gerakan itu?|B karena memakai lebih banyak ketuk untuk gerak yang sama|A karena selesai lebih dahulu|Keduanya pasti berbeda musik|Durasi satu gerak ditentukan banyaknya ketuk pada tempo itu.
Tenaga gerak|Rangkaian memakai empat gerak sama. Hanya gerak ketiga harus terasa menonjol. Apa yang diubah?|Beri aksen tenaga pada gerak ketiga|Perpanjang seluruh panggung|Hilangkan tiga gerak lain|Aksen membedakan satu gerak dalam rangkaian.
Gerak bermakna|Dalam adegan memetik buah, penari meraih ke atas lalu meletakkan di keranjang. Jika keranjang khayal berpindah tanpa alasan, apa yang perlu dijaga?|Arah dan letak keranjang agar makna tetap terbaca|Semua gerak harus lebih cepat|Musik harus berhenti selamanya|Letak objek khayal membantu penonton mengikuti tindakan.
Pola lantai|Tiga penari berada di depan-tengah-belakang satu garis. Semuanya berbalik arah tanpa berpindah. Apa yang terjadi pada pola lantai?|Tetap garis yang sama|Langsung menjadi lingkaran|Langsung menjadi diagonal lain|Arah hadap berubah tetapi posisi penari di lantai tetap.
Karakter tari|Tokoh mula-mula ragu kemudian berani. Perubahan gerak apa menonjolkan perkembangan?|Langkah tertahan beralih menjadi mantap|Senyum yang sama tanpa perubahan gerak|Mematikan semua lampu|Perubahan kualitas langkah mendukung perubahan watak.
Properti tari|Dua kipas harus terbuka serentak dan tidak beradu. Apa yang diuji saat gladi?|Waktu membuka dan jarak antarkipas|Harga semua kostum|Nama semua penonton|Keserempakan memerlukan hitungan dan ruang yang cukup.
Desain kelompok|Kelompok A masih bergerak saat B masuk satu ketuk kemudian dengan motif sama. Mengapa ini kanon, bukan pergantian penuh?|Motif bertumpuk karena waktu mulai berbeda|Semua berhenti sebelum pemain berikutnya|Semua memulai persis bersamaan|Kanon menggeser waktu masuk motif yang sama.
Koreografi|Akhir motif pertama menghadap kiri, tetapi motif kedua mulai menghadap kanan. Apa yang perlu dirancang?|Peralihan arah yang dapat dilakukan pada hitungan tersedia|Nama baru untuk semua penari|Menghapus musik tanpa meninjau gerak|Transisi perlu menyiapkan tubuh untuk motif berikutnya.
Apresiasi tari|Seorang murid hanya menulis “saya suka”. Tambahan mana membuat tanggapannya dapat dipahami?|Sebutkan perpindahan atau ekspresi tertentu dan alasannya|Ganti dengan “sangat suka sekali” saja|Tambahkan jumlah kursi|Contoh dan alasan menjelaskan dasar tanggapan.
`);
reasoning(`
Ekspresi wajah|Tokoh tersenyum saat menerima hadiah lalu melihat hadiah ternyata rusak. Perubahan mimik apa mendukung alur?|Dari gembira menuju kecewa|Dari muram menjadi riang tanpa sebab|Tetap tertawa lebar sepanjang adegan|Perubahan keadaan dapat tampak pada ekspresi tokoh.
Pantomim|Penonton keliru mengira pemain mengangkat buku kecil, padahal maksudnya koper berat. Apa petunjuk tubuh yang membantu?|Lebarkan genggaman dan tunjukkan usaha saat mulai mengangkat|Jentikkan satu jari tanpa beban|Menatap jam saja|Bentuk genggaman dan tenaga memberi kesan ukuran serta berat benda.
Imajinasi|Satu bangku berubah fungsi dari halte menjadi perahu pada adegan baru. Bagaimana membuat perpindahan dapat dipahami?|Tandai pergantian adegan dan gunakan bangku secara konsisten sebagai perahu sesudahnya|Ganti fungsi tiap detik tanpa petunjuk|Jangan izinkan pemain bergerak|Penanda dan tindakan membuat penonton mengetahui arti baru properti.
Tokoh|Cerita diceritakan oleh adik, tetapi masalah utamanya usaha kakak mengembalikan buku. Apakah pencerita dan tokoh utama harus sama?|Tidak, adik bisa bercerita tentang perjalanan kakaknya|Ya, setiap pencerita pasti pusat masalah|Kakak wajib menjadi narator|Peran menyampaikan cerita berbeda dari peran mengalami konflik utama.
Dialog|Dalam adegan mencari arah, jawaban “setelah jembatan” masih kurang jelas. Pertanyaan lanjutan mana membantu?|Sesudah jembatan belok ke arah mana?|Apa warna bajumu?|Mengapa pensilmu pendek?|Pertanyaan lanjutan memperjelas tujuan dialog.
Improvisasi|Kursi penanda loket tak tersedia saat tampil. Bagaimana mempertahankan latar tanpa memutus adegan?|Pertahankan posisi loket khayal dan layani pengunjung sesuai peran|Berhenti untuk mencari kursi tanpa berbicara|Ubah semua tokoh menjadi penonton seketika|Ruang imajiner dan tindakan yang konsisten dapat menggantikan properti.
Olah vokal|Kalimat panjang diucapkan sampai kehabisan napas sebelum makna selesai. Apa perbaikan yang cocok?|Tentukan jeda napas pada batas kelompok kata yang bermakna|Tarik napas di tengah setiap kata|Bacakan semuanya lebih keras tanpa berhenti|Jeda terencana menjaga suara dan kejelasan makna.
Watak tokoh|Awal cerita tokoh penakut lalu ia menolong temannya dengan berani. Bagaimana menjaga perubahan terasa masuk akal?|Tunjukkan sebab yang mendorongnya bertindak meski takut|Nyatakan ia selalu sama tanpa kejadian|Hapus semua tantangan|Motivasi menghubungkan watak awal dengan tindakannya kemudian.
Gestur|Penonton jauh tidak melihat gerak jari yang menunjukkan arah. Koreksi apa tetap sesuai maksud tokoh?|Perjelas arah lengan dan pandangan tanpa mengubah tujuan|Bergerak berlawanan arah sambil menutup mata|Berhenti memberi petunjuk|Gestur dapat diperbesar secukupnya agar terbaca.
Adaptasi cerita|Cerita asli memakai ponsel, tetapi adaptasi berlatar zaman sebelum ponsel. Bagaimana mempertahankan fungsi pesan?|Ganti cara berkabar dengan surat atau pembawa pesan yang sesuai latar|Pertahankan ponsel tanpa alasan apa pun|Hapus penerima dan alasan pesan sekaligus|Perubahan alat dapat mempertahankan hubungan sebab dalam cerita.
Naskah lakon|Dua aktor berbicara serentak padahal dialog dimaksud saling menanggapi. Apa petunjuk naskah yang membantu?|Tandai giliran dan beri jeda reaksi sebelum jawaban|Hapus nama kedua tokoh|Ulangi baris pertama lima kali|Giliran dan reaksi menjelaskan kapan ujaran harus masuk.
Penataan panggung|Lampu latar membentuk bayangan bagus tetapi wajah pembicara tak terlihat. Apa yang diuji?|Arah cahaya agar suasana tetap ada dan wajah dapat dibaca|Meniadakan semua cahaya|Memperkeras musik untuk menerangi wajah|Pencahayaan membantu suasana serta keterlihatan pemain.
Gerak lokomotor|Ayu berpindah ke garis B dengan melangkah ke samping. Apakah itu tetap gerak lokomotor?|Ya, tubuh berpindah walau arahnya menyamping|Tidak, lokomotor hanya maju|Tidak, tanpa bola semua gerak diam|Arah perpindahan tidak membatasi pengertian lokomotor.
Kebersihan tangan|Sabun sudah dipakai tetapi sela jari masih berlumpur. Apa yang perlu diulang?|Gosok bagian yang belum bersih lalu bilas|Langsung sentuh bekal|Tutup lumpur dengan kain kotor|Semua permukaan yang kotor perlu dibersihkan.
Gerak nonlokomotor|Beni berputar sambil berdiri pada tanda lalu melangkah ke tanda lain. Bagian mana nonlokomotor?|Putaran saat masih di tanda semula|Langkah ke tanda lain|Keduanya sebab menghadap arah baru|Pada bagian pertama tubuh tidak berpindah tempat.
Gerak manipulatif|Kelompok melempar tepat sasaran tetapi penerima belum menghadap. Apa perlu diperbaiki agar operan aman?|Berkomunikasi dan pastikan penerima siap sebelum melempar|Tambah kuat lemparan|Arahkan ke belakang penerima|Kesiapan penerima bagian penting dari keberhasilan operan.
Keseimbangan|Lantai licin ditemukan saat akan latihan berdiri satu kaki. Apa tindakan pertama?|Berpindah ke permukaan aman atau laporkan agar ditangani|Tetap mencoba tanpa alas apa pun|Tutup mata agar seimbang|Keamanan permukaan perlu dipastikan sebelum berlatih keseimbangan.
Pemanasan|Pemanasan dirancang untuk lomba lari, tetapi kegiatan hari itu berubah menjadi lempar tangkap. Apa yang dapat disesuaikan?|Tambahkan gerak persiapan yang melibatkan bahu dan lengan|Mulai dengan lemparan maksimal|Hapus semua kegiatan ringan|Pemanasan dapat menyiapkan bagian tubuh yang digunakan dalam kegiatan utama.
Kombinasi gerak|Lintasan diakhiri dengan lemparan ke target. Mengapa pemain perlu mengendalikan langkah terakhir?|Agar posisi tubuh stabil untuk mengarahkan lemparan|Agar sasaran berganti tempat|Agar bola menjadi lebih ringan|Peralihan dari lari ke lempar membutuhkan koordinasi.
Sportivitas|Lawan memberikan poin yang sebetulnya milik timnya sendiri. Apa pilihan jujur?|Ajak memeriksa kejadian dan catat poin menurut aturan|Terima karena menguntungkan|Tambahkan dua poin sendiri|Keadilan aturan berlaku meski koreksi menguntungkan lawan.
Daya tahan|Hasil latihan dicatat hanya sebagai “lebih bagus”. Catatan mana memudahkan melihat kemajuan?|Jenis kegiatan, durasi, dan tingkat usaha pada kondisi sebanding|Warna sepatu saja|Nama musik tanpa durasi|Data kegiatan memberi dasar perbandingan yang lebih jelas.
Keselamatan permainan|Saat tanda berhenti berbunyi, bola masih menggelinding. Apa yang harus didahulukan?|Hentikan gerak sesuai isyarat dan tunggu petunjuk|Semua berebut bola sebelum berhenti|Abaikan tanda karena bola bergerak|Kesepakatan berhenti melindungi semua peserta.
Strategi tim|Setelah kehilangan bola, dua pemain mengejar pembawa bola dan membiarkan penerima bebas. Perbaikan apa sesuai?|Koordinasikan satu menekan dan lainnya mengawasi ruang atau penerima|Semua selalu mengejar bersama|Semua meninggalkan area permainan|Pembagian peran menjaga lebih dari satu ancaman.
Evaluasi kebugaran|Tes kedua dilakukan ketika anak sedang kurang sehat. Apa batas kesimpulan dari hasil yang lebih rendah?|Belum cukup menyimpulkan kebugarannya menurun tanpa mempertimbangkan kondisinya|Pasti tidak pernah berlatih|Hasil itu membuktikan alat selalu rusak|Kondisi saat pengukuran dapat memengaruhi hasil perbandingan.
Pancaindra|Seorang anak mengatakan teh manis karena tampak cokelat. Apakah penglihatan cukup untuk klaim itu?|Tidak, warna saja tidak menentukan rasa dan benda tak dikenal tidak boleh dicicipi|Ya, semua minuman cokelat manis|Ya, semua rasa terlihat dari warna|Jenis informasi dan keamanan pemeriksaan perlu dibedakan.
Perubahan wujud|Cucian basah mengering tanpa diletakkan di lemari pembeku. Perubahan apa menjelaskan air berkurang?|Air cair menguap ke udara|Air membeku menjadi kain|Uap menjadi es seluruhnya|Penguapan mengubah air cair menjadi uap.
Gaya|Bola bergulir ke depan lalu dibelokkan dengan sentuhan dari samping. Apa yang dibuktikan?|Gaya dapat mengubah arah gerak|Gaya hanya membuat benda diam|Bola wajib berubah warna|Dorongan samping mengubah arah bola yang sudah bergerak.
Kearifan lokal|Aturan di suatu kampung melarang memetik buah muda. Apa yang perlu diketahui sebelum menjelaskan manfaatnya?|Alasan warga serta hasil pengamatan terhadap panen atau pohon|Perkiraan dari nama kampung saja|Harga buah di kota lain saja|Penjelasan yang baik menghubungkan praktik dengan sumber lokal dan bukti.
Ekosistem|Dalam kebun, sisa daun menumpuk dan pengurai berkurang. Apa perubahan yang masuk akal?|Penguraian sebagian bahan organik dapat melambat|Semua daun langsung menjadi air|Produsen langsung berhenti berfotosintesis seluruhnya|Pengurai membantu pengembalian bahan organik ke lingkungan.
Pemantulan cahaya|Anak melihat tulisan pada kaus terbaca terbalik melalui cermin datar. Apa yang diperiksa agar tahu urutan huruf pada kaus?|Amati tulisan asli langsung dan bandingkan dengan bayangannya|Tebak dari warna kaus|Tutup semua sumber cahaya|Perbandingan langsung membedakan tulisan asli dari penampilan bayangan cermin.
Pernapasan|Apa perbedaan antara udara masuk ke paru-paru dan pertukaran gas?|Yang pertama aliran udara, yang kedua perpindahan gas antara udara dan darah|Keduanya cuma nama lain untuk bersin|Pertukaran gas hanya terjadi di ujung hidung|Ventilasi dan pertukaran gas merupakan proses terkait tetapi berbeda.
Energi terbarukan|Sebuah lokasi ternaungi sepanjang hari tetapi berangin teratur. Apakah panel surya selalu pilihan terbaik?|Belum tentu, bandingkan kondisi cahaya, angin, kebutuhan, dan kelayakan lokasi|Selalu, semua lokasi mendapat cahaya sama|Selalu gunakan semua sumber sekaligus|Kecocokan teknologi bergantung pada ketersediaan sumber setempat dan syarat penerapan.
Algoritma|Instruksi “terus maju sampai garis” tidak menyebut tindakan bila garis sudah di bawah kaki saat mulai. Bagaimana memperjelas?|Periksa lebih dahulu dan bergerak hanya jika garis belum tercapai|Selalu maju satu langkah melewati garis|Hapus sasaran garis|Memeriksa syarat awal mencegah langkah yang tidak diperlukan.
Data latih|Semua foto kucing berlatar merah dan semua anjing berlatar biru. Apa risiko saat menguji hewan di halaman hijau?|Model mungkin belajar warna latar alih-alih ciri hewan|Model pasti memahami semua hewan|Warna tidak pernah menjadi petunjuk model|Contoh dengan latar bervariasi membantu mengurangi ketergantungan pada petunjuk yang salah.
Percabangan|Lampu kelas menyala jika gelap DAN ada orang. Kondisi mana membuat lampu tetap padam?|Gelap tetapi ruang kosong|Gelap dan siswa sudah hadir|Gelap dan guru berada di ruang|Kata DAN mengharuskan kedua syarat benar.
Verifikasi keluaran AI|Jawaban mesin menampilkan judul buku dan halaman. Apa langkah untuk memeriksa apakah kutipannya benar?|Buka buku dan halaman yang dimaksud lalu cocokkan isi|Anggap benar karena ada angka halaman|Hitung panjang judulnya saja|Sitasi yang tampak lengkap masih perlu dicocokkan dengan sumber asli.
`);
reasoning(`
Kosakata daerah|Kartu kata punya arti tetapi tak mencatat bahasa atau daerahnya. Mengapa hal itu perlu ditambah?|Agar pembaca tahu pada bahasa atau ragam mana makna itu dipakai|Agar katanya semakin panjang|Agar semua daerah diwajibkan sama|Bentuk serupa bisa memiliki penggunaan berbeda menurut bahasa dan daerah.
Permainan tradisional|Lapangan asli terlalu besar untuk halaman kelas. Apa yang bisa diubah sambil menjaga inti permainan?|Sepakati ukuran lapangan baru dan jelaskan pengaruhnya pada aturan|Ubah pemenang setelah selesai tanpa memberi tahu|Hilangkan semua giliran|Penyesuaian tempat perlu disepakati sebelum bermain.
Ungkapan sopan|Anak hafal kata terima kasih tetapi memakainya saat ingin izin lewat. Apa bagian yang perlu dilatih?|Mencocokkan ungkapan dengan tujuan dan situasi|Menghafal jumlah huruf saja|Meninggikan suara tanpa melihat situasi|Ungkapan santun digunakan sesuai maksud interaksi.
Kerajinan setempat|Pengrajin mengganti bilah rusak dengan bahan lain. Apa yang perlu diuji sebelum dipakai untuk wadah?|Kelenturan dan kekuatan bahan pengganti saat dianyam|Jumlah huruf nama bahan|Nama toko tanpa melihat bahannya|Bahan harus mendukung bentuk dan fungsi hasil karya.
Cerita lisan|Penutur mengizinkan pencatatan tetapi meminta namanya tidak dipajang. Apa cara yang menghormatinya?|Gunakan keterangan sumber sesuai izin tanpa membuka identitasnya|Tetap pasang nama lengkap karena sudah diwawancarai|Klaim ceritanya karangan penulis poster|Pencatatan dan publikasi identitas memerlukan kesepakatan yang sesuai.
Pangan lokal|Kue terlihat sama di dua desa tetapi pembuatnya menyebut bahan dasar berbeda. Bagaimana memeriksanya?|Catat dan bandingkan bahan menurut pembuat di tiap desa|Putuskan dari warna kue saja|Hapus salah satu desa dari laporan|Tampilan serupa tidak menjamin bahan atau resepnya identik.
Peta lingkungan|Jalur terpendek pada denah melewati jembatan yang sedang ditutup. Apa petunjuk yang paling berguna?|Sebut penutupan dan tunjukkan jalur lain yang dapat dipakai|Tetap sarankan jembatan karena garisnya paling pendek|Hapus semua penanda jalan|Petunjuk rute mempertimbangkan kondisi nyata, bukan jarak saja.
Tradisi setempat|Pengunjung baru melihat satu bagian persiapan dan menyebutnya seluruh tradisi. Apa kekurangan catatannya?|Belum membedakan persiapan dari rangkaian kegiatan lengkap|Jumlah foto kurang dari seratus|Nama pengunjung terlalu singkat|Batas pengamatan harus dijelaskan agar bagian tidak dikira keseluruhan.
Wawancara budaya|Pertanyaan “Tradisi itu membosankan, bukan?” dianggap kurang baik. Apa perbaikan netral?|Bagaimana pengalaman Anda saat mengikuti tradisi itu?|Mengapa semua orang pasti bosan?|Tidakkah tradisi itu selalu sulit?|Pertanyaan netral memberi ruang bagi pengalaman narasumber sendiri.
Pelestarian|Kegiatan hanya diadakan sekali tanpa ada yang belajar meneruskan. Bagaimana menguatkan pewarisan?|Rancang latihan berkala bersama pelaku dan calon penerus|Cetak lebih banyak poster tanpa kegiatan belajar|Ganti nama kegiatan saja|Keberlanjutan keterampilan memerlukan pembelajaran dan kesempatan praktik.
Verifikasi sumber lokal|Sebuah foto lama menunjukkan bangunan tetapi tidak mencantumkan tahun. Apa yang dapat disimpulkan dengan aman?|Bentuk yang tampak bisa dideskripsikan, sedangkan tahunnya masih perlu bukti|Tentukan tahunnya dari tebakan pertama|Pastikan foto diambil hari ini|Isi dan tanggal merupakan dua klaim yang membutuhkan petunjuk berbeda.
Penyajian warisan budaya|Pengunjung kecil kesulitan memahami istilah alat pada label. Perbaikan apa menjaga makna serta keterbacaan?|Pertahankan istilah asli dan tambahkan penjelasan pendek beserta fungsinya|Hapus nama alat dan tulis “barang” saja|Tambahkan istilah sulit tanpa penjelasan|Istilah lokal dapat dipelajari dengan penjelasan yang dapat dipahami.
Aturan kelas|Dua tugas piket diberi pada anak yang sama pada saat bersamaan. Apa yang perlu diperbaiki?|Atur kembali pembagian tugas agar dapat dijalankan|Salahkan anak sebelum memeriksa jadwal|Hapus semua aturan kebersihan|Aturan harus cukup jelas dan mungkin dilaksanakan.
Bendera negara|Sebuah gambar bendera memiliki dua bidang merah putih tegak. Apa yang salah meskipun warnanya benar?|Arah pembagian bidangnya harus mendatar|Jumlah warnanya harus tiga|Warna putih harus dihapus|Susunan bidang adalah salah satu ciri bendera Merah Putih.
Identitas diri|Formulir permainan rumah-rumahan meminta alamat asli untuk ditempel umum. Apa cara memperkenalkan diri yang cukup?|Gunakan nama panggilan dan identitas rekaan yang diperlukan untuk permainan|Tampilkan alamat rumah semua teman|Bagikan nomor telepon seluruh keluarga|Permainan dapat berjalan tanpa membuka data pribadi.
Keberagaman|Satu teman menggunakan alat bantu dengar saat bekerja kelompok. Cara apa membuat diskusi lebih mudah diikuti?|Bicara bergiliran dan tanyakan dukungan yang ia perlukan|Bicara serentak sekeras mungkin|Tidak mengajaknya berdiskusi|Kesempatan terlibat dapat ditingkatkan melalui penyesuaian cara berkomunikasi.
Gotong royong|Kerja bakti selesai cepat, tetapi semua alat tertinggal di halaman. Apakah tujuan kegiatan sudah lengkap?|Perlu membereskan alat supaya tempat dan perlengkapan terjaga|Ya, alat boleh hilang setelah menyapu|Semua pekerjaan harus diulang dari awal|Tanggung jawab bersama juga mencakup penutupan pekerjaan.
Sila ketiga|Tim dari dua kelas berlomba dan tetap saling menyapa sesudahnya. Apa tanda persatuan yang tampak?|Persaingan kegiatan tetap disertai hubungan yang rukun|Semua peserta harus jadi pemenang tunggal|Merayakan kegiatan berarti dilarang berlomba|Persatuan dapat hadir saat kelompok berbeda tetap menghormati satu sama lain.
Norma|Seorang murid mengikuti aturan antre saat ada guru tetapi menyerobot ketika guru pergi. Apa yang belum dipahami?|Tujuan antre melindungi giliran semua orang kapan pun|Antre hanya berlaku bagi guru|Aturan berubah tiap kali guru keluar|Norma bekerja sebagai pedoman perilaku, termasuk tanpa pengawasan.
Musyawarah|Kesepakatan dibuat bulan lalu, tetapi tempat yang dipilih kini ditutup. Bagaimana menyesuaikan keputusan?|Bahas perubahan keadaan lalu sepakati tempat pengganti|Ketua diam-diam mengganti semua jadwal|Datang saja ke tempat tertutup|Keadaan baru dapat dibahas kembali melalui proses bersama.
Hak dan kewajiban|Ada anak ingin meminjam semua buku cerita sekaligus sehingga tak tersedia untuk teman. Apa keseimbangan yang wajar?|Tetapkan batas peminjaman yang memberi kesempatan pembaca lain|Biarkan satu orang menguasai semua tanpa batas|Tutup perpustakaan untuk semua|Hak menggunakan fasilitas dijalankan dengan menghormati hak orang lain.
Persatuan|Satu kelompok tidak hadir saat jadwal kegiatan baru dibuat. Bagaimana menjaga keterlibatannya?|Sampaikan hasil dan dengarkan kendala agar mereka dapat berperan|Sembunyikan keputusan hingga kegiatan selesai|Anggap mereka selalu menolak|Komunikasi membantu semua kelompok memiliki akses pada kegiatan bersama.
`);
reasoning(`
B2-1|“Nina ingin ikut tetapi tangannya gemetar. Kakak menemaninya, lalu Nina berani maju.” Tindakan apa membantu Nina?|Kakak mendampingi ketika ia ragu|Kakak menggantikan Nina sepanjang acara|Nina dilarang maju|Kata lalu menghubungkan pendampingan dengan keberanian Nina mencoba.
B2-2|Keterangan grafik menyatakan satu gambar bola berarti dua anak. Baris senam memuat empat gambar. Berapa anak memilih senam?|8 anak|4 anak|6 anak|Empat gambar dengan masing-masing dua anak berarti 4 × 2 = 8.
B2-3|“Tolong tunggu di tepi.” Bagian mana menyatakan tempat, bukan tindakan atau permintaan?|di tepi|tolong|tunggu|Di tepi menjawab pertanyaan di mana.
B2-4|“Ayah menenun. Kakak memasak.” Jika laporan mengubahnya menjadi “Kakak menenun”, apa yang keliru?|Pelaku kegiatan menenun tertukar|Kata memasak harus selalu di awal|Huruf pertama Ayah menentukan semua kegiatan|Bacaan menyebut Ayah sebagai pelaku menenun.
B2-5|Dalam fabel, Rusa meminjam payung Ular dan mengembalikannya sebelum hujan. Apa bukti Rusa dapat dipercaya?|Ia mengembalikan barang pinjaman|Ia selalu membawa payung sendiri|Ia meminta Ular mengembalikan payung milik Rusa|Tindakan mengembalikan barang mendukung sifat dapat dipercaya.
B2-6|Ayu memiliki Rp7.000. Ia memerlukan penghapus Rp2.000 dan ingin hiasan Rp6.000. Jika membeli penghapus dulu, apa akibatnya?|Sisa Rp5.000 belum cukup untuk hiasan|Sisa Rp6.000 pas untuk hiasan|Ia bisa membeli keduanya tanpa uang tambahan|Rp7.000 dikurangi Rp2.000 tinggal Rp5.000.
B2-7|Tulisan “Mari buang sampah sembarangan agar halaman bersih” mengandung masalah apa?|Ajakan bertentangan dengan tujuan dan perlu diganti dengan membuang pada tempatnya|Kata mari selalu salah|Kalimat ini tidak punya tujuan apa pun|Tujuan kebersihan memerlukan tindakan yang mendukungnya.
B2-8|Brosur latihan menggambar menyebut “untuk kelas 2, Sabtu pukul 09.00”. Deni kelas 2 hanya bebas Minggu. Apakah waktunya cocok?|Belum cocok karena hari luang berbeda|Cocok karena kelas sudah sama|Cocok karena Sabtu dan Minggu hari yang sama|Syarat kelas terpenuhi, tetapi waktu latihan tidak cocok.
B4-1|Pada surat tertulis “Yth. Lila” di awal dan “Salam, Damar” di akhir. Siapa penulis dan penerimanya?|Damar menulis kepada Lila|Lila menulis kepada Damar|Keduanya menulis kepada orang ketiga|Sapaan mengarah pada penerima, sedangkan nama di penutup menunjukkan pengirim.
B4-2|Bacalah “Gelang yang dibawa Sita ringan. Ia ringan tangan membantu.” Apakah kedua kata ringan merujuk massa benda?|Tidak, yang pertama menyangkut bobot dan ungkapan kedua menggambarkan kesediaan membantu dalam konteks itu|Ya, keduanya hasil menimbang gelang|Keduanya pasti nama benda|Konteks kata berikut dan tindakan tokoh membatasi makna.
B4-3|Petunjuk memakai kata “di sana” tanpa tempat yang sudah disebut. Apa penyuntingan yang membantu pengunjung baru?|Sebut penanda atau nama tempat yang dirujuk|Tambahkan kata “sekali” setelah sana|Buang seluruh langkah sesudahnya|Rujukan perlu jelas agar arah dapat diikuti.
B4-4|Laporan menulis “semua murid suka tari itu”, tetapi wawancara hanya memuat pendapat seorang penari. Bagaimana memperbaikinya?|Hubungkan pendapat dengan penari yang mengatakannya|Pertahankan “semua” karena pendapatnya positif|Hilangkan nama tari dan biarkan klaim tetap|Satu pendapat tidak membuktikan sikap seluruh siswa.
B4-5|Label A berisi 3 pensil Rp6.000 dan B berisi 5 pensil Rp15.000. Berdasarkan harga satuan, mana lebih murah?|A karena satu pensil Rp2.000|B karena pensil lebih banyak|Sama karena sama-sama paket|Harga per pensil A Rp2.000 dan B Rp3.000.
B4-6|Kalimat “Selasa pagi kami sampai di kaki gunung.” Apakah “kaki” berarti tubuh seseorang di sini?|Tidak, yang dimaksud bagian bawah gunung|Ya, pembicara menginjak kaki orang|Ya, gunung memiliki kaki untuk berjalan|Pasangan kata kaki gunung merujuk lokasi di bagian bawah gunung.
B4-7|Satu syair empat baris memiliki akhir riang–terang–pulang–kenang. Bagaimana pola rimanya pada bunyi akhir?|a-a-a-a karena semua berakhir dengan bunyi ang|a-b-a-b karena terdiri empat baris|a-a-b-b karena semua kata berbeda|Rima didengar dari bunyi akhir dan tidak mensyaratkan kata yang sama persis.
B4-8|Ringkasan menyebut tokoh langsung menang. Teks asli berakhir saat tokoh baru selesai latihan pertamanya. Apa koreksinya?|Tulis bahwa latihan pertama selesai tanpa menambahkan kemenangan|Pertahankan kemenangan agar cerita lebih seru|Ganti tokoh dengan orang lain|Ringkasan perlu mempertahankan peristiwa yang benar-benar ada dalam teks.
P2-1|Keluarga sepakat mengembalikan buku ke rak. Saat rak sedang diperbaiki, apa yang tepat?|Tanyakan tempat sementara yang aman sampai rak siap|Buang buku karena rak rusak|Tinggalkan di tangga tanpa memberi tahu|Tujuan aturan menjaga buku tetap dapat dipenuhi dengan tempat aman sementara.
P2-2|Sekelompok anak bermusyawarah menentukan permainan. Lambang sila mana paling berkaitan dengan cara mengambil keputusan itu?|Kepala banteng|Bintang|Padi dan kapas|Musyawarah berkaitan dengan sila keempat yang berlambang kepala banteng.
P2-3|Dua anak berbeda kegemaran ingin mengenal satu sama lain. Apa cara yang memberi tempat pada keduanya?|Bergantian memperlihatkan kegiatan kesukaannya|Meminta satu anak menghapus hobinya|Bermain sendiri dan menolak berbicara|Giliran membuat kedua anak dapat saling mengenal tanpa memaksakan kesukaan.
P2-4|Satu kelompok selesai memungut daun tetapi meninggalkan keran terbuka. Apa yang masih perlu dilakukan?|Menutup keran setelah memastikan tidak dipakai|Membiarkan air terus mengalir agar halaman jernih|Memindahkan sampah ke bawah keran|Peduli lingkungan juga berarti menggunakan air secukupnya.
P4-1|Denah menandai pasar di samping balai kelurahan. Bisakah kedekatan lokasi membuktikan penjual pasar bekerja sebagai pegawai kelurahan?|Tidak, denah memberi lokasi dan tidak menjelaskan pekerjaan tiap orang|Ya, bangunan berdampingan berarti pekerjanya sama|Ya, semua penjual pasar adalah lurah|Jenis informasi denah dibatasi pada apa yang dipetakan.
P4-2|Kelas tidak dapat memakai ruang musik karena kunci belum dikembalikan petugas piket. Apa akibat yang menunjukkan hubungan kewajiban dan hak?|Kelalaian mengembalikan kunci menghambat hak kelompok lain memakai ruang|Kunci berubah menjadi milik petugas|Seluruh anak kehilangan hak belajar selamanya|Pelaksanaan tanggung jawab membantu orang lain menggunakan fasilitas.
P4-3|Dalam kerja kelompok, laporan memakai bahasa Indonesia dan menyertakan istilah daerah dengan arti. Mengapa pilihan itu membantu?|Peserta memahami laporan sekaligus mengenal istilah setempat|Semua istilah daerah harus dibuang|Laporan hanya boleh dibaca penutur daerah itu|Bahasa penghubung dan keterangan makna mendukung pemahaman bersama.
P4-4|Seorang anggota menyampaikan usul berbeda dengan ketua. Perilaku yang meneladani semangat perumusan keputusan apa?|Bandingkan alasan usul dan utamakan kepentingan bersama|Tolak usul karena berbeda dengan ketua|Tentukan hasil sebelum usul dijelaskan|Menghargai pendapat memungkinkan keputusan dipertimbangkan secara bersama.
`);
  // Kumpulan latihan
})();
