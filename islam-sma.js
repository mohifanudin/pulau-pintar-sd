'use strict';

(() => {
  const units = [
  [
    10,
    "Cabang iman dalam kegiatan sehari-hari",
    "Iman melibatkan hati, ucapan, dan perbuatan. Dalam kehidupan sekolah, kejujuran terlihat saat ucapan sesuai fakta dan tindakan menjaga amanah.",
    "Panduan guru PAI SMA/SMK kelas X · Cabang iman",
    "https://repositori.kemendikdasmen.go.id/36305/1/Islam-BG-KLS-X.pdf#page=42",
    [
      [
        1,
        "single",
        "Apa arti syu’abul iman?",
        [
          "Cabang-cabang iman",
          "Urutan waktu salat",
          "Nama-nama bulan Hijriah"
        ],
        [
          0
        ],
        "Istilah ini dipakai untuk membahas beragam cabang iman."
      ],
      [
        1,
        "single",
        "Manakah contoh kejujuran melalui ucapan?",
        [
          "Menata kursi setelah rapat",
          "Mengakui bahwa laporanmu belum selesai",
          "Menuliskan jadwal pelajaran"
        ],
        [
          1
        ],
        "Mengakui keadaan sebenarnya menunjukkan kejujuran lisan."
      ],
      [
        2,
        "multi",
        "Faris dipercaya menjaga kotak infak. Pilih dua tindakan yang memperlihatkan amanah.",
        [
          "Mencatat jumlah yang benar",
          "Mengambil sebagian lalu menggantinya diam-diam",
          "Menyerahkan uang sesuai jumlah catatan",
          "Menulis perkiraan meski sempat menghitung"
        ],
        [
          0,
          2
        ],
        "Catatan yang benar dan penyerahan yang sesuai membantu menjaga titipan."
      ],
      [
        2,
        "single",
        "Siti melihat penghapus pinjaman masih di tasnya setelah pulang. Apa yang sebaiknya ia lakukan?",
        [
          "Menganggapnya hadiah karena terbawa",
          "Menyimpan sampai pemilik menyerah mencarinya",
          "Memberi tahu pemilik dan mengatur pengembalian"
        ],
        [
          2
        ],
        "Tanggung jawab atas barang pinjaman berlanjut sampai barang dikembalikan."
      ],
      [
        3,
        "single",
        "Laporan kelas menyebut seluruh dana sudah diserahkan. Tanda terima menunjukkan sebagian masih ada di laci. Tindakan yang menyelaraskan ucapan dan perbuatan ialah …",
        [
          "Membiarkan laporan karena niat panitia baik",
          "Mencocokkan bukti, mengoreksi laporan, lalu menuntaskan penyerahan",
          "Menuduh petugas sebelum memeriksa jumlah"
        ],
        [
          1
        ],
        "Koreksi terbuka memulihkan keakuratan laporan sekaligus menuntaskan amanah."
      ],
      [
        3,
        "multi",
        "Guru menilai presentasi tentang cabang iman. Pilih dua hal yang bisa diperiksa berdasarkan bukti.",
        [
          "Kesesuaian catatan dengan barang yang dikembalikan",
          "Kadar iman yang tersembunyi dalam hati semua anggota",
          "Kesesuaian janji lisan dengan tindakan kelompok",
          "Siapa yang paling ikhlas hanya dari panjang pidato"
        ],
        [
          0,
          2
        ],
        "Ucapan, catatan, dan tindakan dapat diperiksa. Penilaian tidak perlu menerka isi hati."
      ]
    ]
  ],
  [
    11,
    "Menepati janji dan memelihara lisan",
    "Janji memberi orang lain alasan untuk mengandalkan kita. Saat ada hambatan, kita dapat memberi kabar dengan jujur dan menyepakati penyelesaian.",
    "SMK PP Negeri Sembawa · PAI kelas XI, bab 2",
    "https://repository.pertanian.go.id/items/7b9a8764-5f2a-4795-bef3-d21eeef6c5ad",
    [
      [
        1,
        "single",
        "Ucapan mana yang memuat janji dengan waktu yang jelas?",
        [
          "Perpustakaan buka pagi ini.",
          "Aku akan mengembalikan buku itu kepadamu Jumat pagi.",
          "Rak bukunya cukup tinggi."
        ],
        [
          1
        ],
        "Ucapan itu menyatakan tindakan dan kapan tindakan akan dilakukan."
      ],
      [
        1,
        "single",
        "Apa contoh memelihara lisan saat berbeda pendapat?",
        [
          "Mengulangi ejekan agar ramai",
          "Menceritakan rahasia teman sebagai bukti",
          "Menyampaikan alasan dengan kata yang santun"
        ],
        [
          2
        ],
        "Pendapat dapat dibahas tanpa melukai atau mempermalukan lawan bicara."
      ],
      [
        2,
        "order",
        "Mesin cetak rusak sebelum batas waktu yang sudah kamu janjikan. Susun langkah penyelesaiannya.",
        [
          "Memastikan berkas mana yang tertunda",
          "Memberi tahu penerima dan menyepakati cara pengganti",
          "Menyelesaikan pengiriman sesuai kesepakatan baru"
        ],
        [
          0,
          1,
          2
        ],
        "Periksa keadaan, komunikasikan hambatan, kemudian penuhi kesepakatan."
      ],
      [
        2,
        "multi",
        "Di grup kelas beredar cerita pribadi yang belum jelas. Pilih dua tindakan yang menjaga lisan.",
        [
          "Menahan diri dari meneruskan cerita",
          "Menambahkan dugaan supaya cerita lengkap",
          "Mengarahkan percakapan kembali ke urusan kelas",
          "Membagikannya ke grup lain dengan inisial"
        ],
        [
          0,
          2
        ],
        "Berhenti menyebarkan dan mengubah arah percakapan membantu menjaga martabat teman."
      ],
      [
        3,
        "single",
        "Dua jadwal piket yang sama-sama kamu sanggupi ternyata bertabrakan. Keputusan apa yang paling bertanggung jawab?",
        [
          "Menghilang dari kedua jadwal",
          "Menjelaskan benturan lebih awal dan mencari kesepakatan dengan pihak terkait",
          "Memilih diam-diam lalu menyalahkan teman"
        ],
        [
          1
        ],
        "Keterbukaan memberi kedua kelompok kesempatan menyusun pengganti dan mengurangi kerugian."
      ],
      [
        3,
        "single",
        "Rara mengira menjaga rahasia berarti ia harus diam ketika temannya terus dirundung. Langkah mana menjaga martabat sekaligus membantu korban?",
        [
          "Menceritakan kebutuhan bantuan secara terbatas kepada guru tepercaya",
          "Mengunggah identitas korban agar cepat ramai",
          "Membiarkan perundungan berulang"
        ],
        [
          0
        ],
        "Bantuan dapat diminta kepada orang yang tepat dengan menyampaikan informasi seperlunya."
      ]
    ]
  ],
  [
    12,
    "Sabar, syukur, dan ikhtiar menghadapi ujian",
    "Sabar membantu seseorang bertahan dan memilih tindakan yang baik saat menghadapi kesulitan. Syukur dapat diwujudkan dengan memakai nikmat untuk kebaikan.",
    "Kementerian Agama · Al-Qur’an Hadis kelas XII MA, Sabar dalam Menghadapi Cobaan",
    "https://cms2025.kemenag.go.id/storage/files/Alquran%20Hadis%20Kelas%2012.pdf#page=51",
    [
      [
        1,
        "single",
        "Apa contoh syukur atas keterampilan membaca yang dimiliki Laila?",
        [
          "Meremehkan anak yang baru belajar",
          "Memakai keterampilannya membantu adik membaca",
          "Menyimpan semua buku agar hanya ia yang bisa belajar"
        ],
        [
          1
        ],
        "Ia menggunakan kemampuan yang dimiliki untuk memberi manfaat."
      ],
      [
        1,
        "single",
        "Kata ikhtiar dalam contoh belajar berarti …",
        [
          "Usaha yang sungguh-sungguh",
          "Hasil yang selalu sempurna",
          "Menunggu tanpa bertindak"
        ],
        [
          0
        ],
        "Ikhtiar tampak pada usaha yang dapat dilakukan seseorang."
      ],
      [
        2,
        "multi",
        "Hujan merusak sebagian kebun sekolah. Pilih dua tanggapan yang menggabungkan sabar dan ikhtiar.",
        [
          "Mencari siapa yang dapat diejek",
          "Memeriksa tanaman yang masih bisa dirawat",
          "Menyusun jadwal menanam kembali dengan tenang",
          "Berhenti merawat semua tanaman"
        ],
        [
          1,
          2
        ],
        "Menerima keadaan dapat berjalan bersama tindakan pemulihan yang nyata."
      ],
      [
        2,
        "single",
        "Temanmu kecewa setelah gagal seleksi. Dukungan yang paling sesuai ialah …",
        [
          "Menyuruhnya segera berhenti sedih",
          "Menganggap gagal sebagai bukti ia kurang beriman",
          "Mendengarkan lalu menawarkan bantuan berlatih jika ia bersedia"
        ],
        [
          2
        ],
        "Mendengarkan menghargai perasaan teman. Bantuan berlatih membuka kesempatan berusaha."
      ],
      [
        3,
        "single",
        "Dalam refleksi, seorang siswa menulis bahwa ia sudah bersabar karena menunggu nilainya berubah sendiri. Revisi mana menunjukkan pemahaman yang lebih utuh?",
        [
          "Saya menerima nilai itu, memeriksa kesalahan, lalu mencoba cara belajar baru.",
          "Saya akan menunggu sampai tugas lama hilang.",
          "Saya hanya akan belajar jika sudah dijanjikan nilai tinggi."
        ],
        [
          0
        ],
        "Revisi itu menghubungkan penerimaan terhadap hasil dengan perbaikan yang dapat dilakukan."
      ],
      [
        3,
        "multi",
        "Kelas menerima bantuan buku setelah banjir. Pilih dua keputusan yang menyatukan syukur dan tanggung jawab.",
        [
          "Mencatat penerimaan dan mendahulukan kebutuhan siswa terdampak",
          "Menyembunyikan sisa buku agar tidak perlu dilaporkan",
          "Berterima kasih dan menjaga buku supaya dapat dipakai bersama",
          "Menjanjikan jumlah buku yang sebenarnya belum tersedia"
        ],
        [
          0,
          2
        ],
        "Terima kasih, pembagian berdasarkan kebutuhan, dan perawatan buku mewujudkan syukur dalam tindakan."
      ]
    ]
  ]
];
  globalThis.pendalamanIslam = units.map(([grade,title,summary,sourceTitle,sourceUrl,rows]) => {
    const skills = ['Memahami makna','Menerapkan dalam keseharian','Menimbang alasan dan akibat'];
    return {grade,semester:1,subject:'Pendidikan Agama Islam dan Budi Pekerti',chapter:2,title,summary,sourceTitle,sourceUrl,skills,
      questions:rows.map(([level,type,prompt,options,answer,why]) => ({level,type,skill:skills[level-1],prompt,options,answer,why}))};
  });
})();
