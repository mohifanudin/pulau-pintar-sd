/* Angka, kasus dan kunci dibuat bersamaan ketika percobaan dimulai.
   Katalog sumber tetap utuh; ronde menyimpan hasil generator, bukan rumusnya. */
(() => {
  'use strict';
  const formatter=new Intl.NumberFormat('id-ID',{maximumFractionDigits:4});
  const fmt=n=>formatter.format(n);
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function stream(id){
    let seed=2166136261;
    for(const ch of String(id))seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
    return ()=>{
      seed=(seed+0x6D2B79F5)>>>0;
      let n=Math.imul(seed^(seed>>>15),seed|1);
      n^=n+Math.imul(n^(n>>>7),n|61);
      return ((n^(n>>>14))>>>0)/4294967296;
    };
  }
  function shuffleWith(items,random){
    const out=items.slice();
    for(let i=out.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  function numeric(prompt,value,wrong,why,unit=''){
    const stringify=n=>fmt(n)+(unit?' '+unit:'');
    const choices=[value,...wrong.filter(Number.isFinite)];
    const step=Number.isInteger(value)?1:0.1;
    for(let i=1;i<=8;i++)choices.push(value+i*step);
    return {prompt,choices:[...new Set(choices.map(stringify))],why};
  }
  function fit(anchor,body,random){
    const n=anchor.options.length,correct=body.choices[0];
    const distractors=shuffleWith([...new Set(body.choices.slice(1))].filter(x=>x!==correct).slice(0,n-1),random);
    if(distractors.length!==n-1)return null;
    distractors.splice(anchor.answer[0],0,correct);
    return {level:anchor.level,type:'single',skill:anchor.skill||'Penalaran',misi:true,dynamic:true,
      ...(anchor.originTopic?{originTopic:anchor.originTopic}:{}),...(body.diagram?{diagram:body.diagram}:{}),
      prompt:body.prompt,options:distractors,answer:anchor.answer.slice(),why:body.why};
  }
  const programs={
    'Bilangan sampai 10':['count'], 'Bentuk, panjang, dan pola':['pattern','measure'], 'Puluhan, satuan, dan hitung':['place','count'],
    'Pengukuran, waktu, dan data':['clock','data'], 'Ratusan dan kelompok sama banyak':['place','pack'],
    'Pecahan, bangun, dan ukuran':['fraction','measure'], 'Bilangan, perkalian, dan pecahan senilai':['fraction','pack'],
    'Luas, satuan, dan diagram':['area','data'], 'Faktor, kelipatan, dan pecahan':['cycles','fraction'],
    'Keliling, luas, sudut, dan data':['area','angle','data'], 'Pecahan, desimal, dan rasio':['fraction','ratio'],
    'Bangun ruang dan peluang':['block','chance'], 'Pecahan dan Desimal':['fraction','decimal'], 'Rasio':['ratio','map'],
    'Kubus dan Balok':['block','silhouette'], 'Peluang':['chance'],
    'Bilangan dan operasi dalam situasi sehari-hari':['signed','pack'], 'Pecahan, desimal, dan belanja':['decimal','discount','fraction'],
    'Rasio, skala, dan perbandingan':['ratio','map'], 'Pola, tabel, dan bahasa aljabar':['series','linear'],
    'Aljabar dan hubungan linear':['linear'], 'Relasi, fungsi, dan pasangan nilai':['linear','inverseLinear'],
    'Sudut, segitiga, dan jarak':['angle','pythagoras'], 'Lingkaran dan ukuran bangun ruang':['circle','block'],
    'Perubahan bentuk dan ukuran':['transform','scaleArea'], 'Skala ruang, akar, dan pangkat':['power','scaleArea','pythagoras'],
    'Data dan peluang':['data','chance'], 'Dua persamaan dan data sampel':['system','data'],
    'Eksponen':['power'], 'Fungsi kuadrat':['quadratic'], 'Bunga majemuk':['interest'], 'Komposisi fungsi':['composition'],
    'Sudut keliling':['inscribed'], 'Peluang bersyarat':['conditional'], 'Barisan dan deret':['series'],
    'Sebaran data dan pencilan':['spread'], 'Model pertumbuhan dan penyusutan':['growth'],
    'Invers dan pembatasan domain':['inverse'], 'Busur dan juring lingkaran':['sector'],
    'Pencacahan dan pilihan tanpa pengembalian':['choices','conditional']
  };
  const mixedPrograms=[
    [],['count','pattern'],['place','clock'],['pack','fraction'],['area','data'],['cycles','fraction','angle'],
    ['ratio','chance','block'],['signed','ratio','discount'],['linear','angle','pythagoras'],
    ['scaleArea','system','chance'],['power','series','quadratic'],['growth','composition','inverse'],['sector','conditional','choices']
  ];
  function model(kind,grade,lv,rng){
    const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));
    const pick=a=>a[ri(0,a.length-1)];
    const a=ri(3,8),b=ri(2,6),c=ri(2,5),d=ri(2,5);
    const animal=pick(['kupu-kupu','burung','ikan','kelinci']),item=pick(['kancing','stiker','manik','kartu']);
    const name=pick(['Laras','Dio','Ayu','Rama','Nina','Fajar','Sena','Mita']);
    const N=numeric, f=fmt;
    if(kind==='count'){
      const total=grade===1?ri(5,10):ri(23,78), taken=ri(1,Math.min(grade===1?3:10,total-3)), given=ri(1,Math.min(grade===1?3:9,taken));
      if(lv===1)return N(name+' melihat '+total+' '+animal+'. Sebanyak '+taken+' pergi. Berapa yang masih ada?',total-taken,[total+taken,total,taken],'Dari '+total+' kurangi '+taken+' yang pergi: '+(total-taken)+'.');
      if(lv===2)return N('Kotak berisi '+total+' '+item+'. '+taken+' diberikan kepada teman, lalu '+given+' dikembalikan. Berapa isi akhirnya?',total-taken+given,[total-taken,total+given,total-taken-given],total+' − '+taken+' + '+given+' = '+(total-taken+given)+'.');
      return N(name+' menambah '+given+' '+item+' ke dalam kotak lalu mengambil '+taken+'. Akhirnya tersisa '+(total+given-taken)+'. Berapa isi kotak sebelum kedua tindakan?',total,[total-given,total-taken,total+given],'Balik urutannya: '+(total+given-taken)+' + '+taken+' − '+given+' = '+total+'.');
    }
    if(kind==='pattern'){
      const motif=pick([['daun','bunga','bunga'],['tepuk','diam','diam'],['bulat','bulat','kotak'],['merah','biru']]);
      const word=motif.join(' – '), motifCount=grade===1?ri(2,3):c, size=motif.length, target=motif.at(-1), per=motif.filter(x=>x===target).length;
      if(lv===1)return N('Pola '+word+' diulang '+motifCount+' kali. Berapa tanda seluruhnya?',size*motifCount,[size+motifCount,size,motifCount],motifCount+' kelompok × '+size+' tanda = '+size*motifCount+'.');
      if(lv===2)return N('Satu unit berbunyi “'+word+'”. Dari '+motifCount+' unit utuh, berapa tanda “'+target+'”?',per*motifCount,[size*motifCount,per,motifCount+1],'Tiap unit memuat '+per+' tanda '+target+', jadi totalnya '+per*motifCount+'.');
      const pos=size*(motifCount-1)+1;
      return N('Pita mengulang '+word+'. Setelah '+(motifCount-1)+' unit selesai, pada posisi nomor berapa tanda pertama unit berikutnya?',pos,[pos-1,pos+1,size],'Ada '+(pos-1)+' tanda sebelum unit baru. Posisi berikutnya '+pos+'.');
    }
    if(kind==='measure'){
      const start=ri(1,4), end=start+(grade===1?ri(3,6):ri(6,17)), len=end-start;
      if(lv===1)return N('Pada garis ukur, satu '+item+' membentang dari tanda '+start+' sampai '+end+'. Berapa jarak antartanda dalam satuan?',len,[end,start+end,len+1],end+' − '+start+' = '+len+' satuan.');
      if(lv===2)return N('Pita pertama panjangnya '+len+' klip. Pita kedua '+c+' klip. Keduanya diletakkan berjajar tanpa tumpang tindih. Panjang gabungan?',len+c,[len-c,len,c],len+' + '+c+' = '+(len+c)+' klip.','klip');
      const overlap=ri(1,Math.min(2,c-1));
      return N('Dua pita panjangnya '+len+' dan '+c+' klip. Ujung sepanjang '+overlap+' klip ditumpukkan. Berapa panjang yang tertutup dari ujung ke ujung?',len+c-overlap,[len+c,len+c+overlap,len],'Bagian tumpang tindih dihitung sekali: '+len+' + '+c+' − '+overlap+' = '+(len+c-overlap)+'.','klip');
    }
    if(kind==='place'){
      const digit=ri(2,8), ones=ri(1,8), hundreds=grade>=3?ri(2,8)*100:0, num=hundreds+10*digit+ones;
      if(lv===1)return N('Kartu bilangan menunjukkan '+num+'. Berapa nilai angka pada tempat puluhan?',digit*10,[digit,ones,hundreds+ones],num+' terdiri dari '+hundreds+' + '+digit*10+' + '+ones+'.');
      if(lv===2)return N('Ada '+(digit-1)+' ikat puluhan, '+(10+ones)+' benda lepas'+(hundreds?' dan '+hundreds+' benda dalam kotak ratusan':'')+'. Setelah ditata kembali, berapa benda semuanya?',num,[num-10,num+10,digit+ones],'Sepuluh benda lepas menjadi satu ikat. Jumlah tetap '+num+'.');
      return N('Seorang anak mencatat '+num+' benda, padahal melewatkan satu ikat isi 10 dan menghitung '+c+' benda lepas dua kali. Berapa jumlah sebenarnya?',num+10-c,[num+10+c,num-10+c,num-c],num+' + 10 − '+c+' = '+(num+10-c)+'.');
    }
    if(kind==='clock'){
      const h=ri(7,10),m=pick([10,15,20,25,35,40,45,50]),interval=pick([10,15,20,25,30]),rest=pick([5,10]);
      const time=n=>String(Math.floor(n/60)).padStart(2,'0')+'.'+String(n%60).padStart(2,'0');
      const start=h*60+m;
      if(lv===1)return N('Kelas mulai pukul '+time(start)+' dan selesai '+time(start+interval)+'. Berapa menit kegiatan berlangsung?',interval,[interval+5,interval-5,60-interval],'Selisih '+time(start)+' sampai '+time(start+interval)+' ialah '+interval+' menit.','menit');
      if(lv===2)return N('Latihan selesai '+time(start+interval+rest)+', setelah '+interval+' menit bergerak dan '+rest+' menit istirahat. Berapa menit sejak latihan dimulai?',interval+rest,[interval,interval-rest,rest],'Durasi gerak dan istirahat dijumlah: '+interval+' + '+rest+'.','menit');
      return N('Jam aula maju '+rest+' menit. Ketika jam itu menunjukkan '+time(start)+', acara sebenarnya baru dimulai. Bel selesai pada waktu sebenarnya '+time(start+interval)+'. Berapa menit acara sebenarnya?',interval+rest,[interval,interval-rest,interval+2*rest],'Waktu mulai sebenarnya '+time(start-rest)+', sehingga durasinya '+(interval+rest)+' menit.','menit');
    }
    if(kind==='data'){
      const x=ri(4,8)+grade,y=x+ri(2,5),z=y+ri(1,4),change=ri(1,3);
      const info='Tabel pinjaman buku: Senin '+x+', Selasa '+y+', Rabu '+z+'. ';
      if(lv===1)return N(info+'Berapa kenaikan dari Senin ke Rabu?',z-x,[z+x,z-y,y-x],'Nilai akhir dikurangi awal: '+z+' − '+x+' = '+(z-x)+'.','buku');
      if(lv===2)return N(info+change+' buku yang tercatat pada Rabu sebenarnya dipinjam pada Senin. Berapa jumlah untuk Senin sesudah koreksi?',x+change,[x-change,z-change,x+y],'Pindahkan '+change+' pencatatan ke Senin: '+x+' + '+change+'.','buku');
      const goal=x+y+z+3*change;
      return N(info+'Target tiga hari ialah '+goal+' buku. Jika tambahan dibagi sama banyak pada tiap hari, berapa tambahan per hari?',change,[3*change,change+1,goal-x-y],'Selisih target dan total '+(x+y+z)+' ialah '+3*change+', dibagi tiga hari.','buku');
    }
    if(kind==='pack'){
      const boxes=ri(4,grade+5), per=ri(3,grade+4), left=ri(1,per-1);
      if(lv===1)return N('Panitia mengisi '+boxes+' kotak, masing-masing '+per+' '+item+'. Berapa isi semua kotak?',boxes*per,[boxes+per,(boxes-1)*per,boxes*(per+1)],boxes+' × '+per+' = '+boxes*per+'.');
      if(lv===2)return N('Tersedia '+(boxes*per+left)+' '+item+'. Satu paket lengkap berisi '+per+'. Setelah paket lengkap sebanyak mungkin dibuat, berapa sisanya?',left,[boxes,per-left,per],'Sebanyak '+boxes+' paket memakai '+boxes*per+', sehingga tersisa '+left+'.');
      return N('Pesanan '+(boxes*per+left)+' '+item+' harus dikirim semua, dengan batas '+per+' per kotak. Berapa kotak paling sedikit?',boxes+1,[boxes,boxes+left+1,per],'Setelah '+boxes+' kotak penuh, sisa '+left+' masih membutuhkan satu kotak.');
    }
    if(kind==='fraction'){
      const den=pick(grade<=3?[2,3,4]:[3,4,5,6,8]), num=ri(1,den-1), group=ri(2,grade+3), total=den*group;
      if(lv===1)return N('Pita dibagi '+den+' bagian sama panjang. Seluruh pita '+total+' cm. Berapa panjang '+num+' bagian?',num*group,[group,total-num,den*num],total+' ÷ '+den+' × '+num+' = '+num*group+' cm.','cm');
      if(lv===2)return N('Sebanyak '+num+'/'+den+' dari '+total+' bibit sudah ditanam. Berapa bibit belum ditanam?',total-num*group,[num*group,total-num,group],'Yang ditanam '+num*group+', sisanya '+total+' − '+num*group+'.','bibit');
      return N('Sebanyak '+num*group+' keping merupakan '+num+'/'+den+' seluruh koleksi. Berapa keping dalam koleksi penuh?',total,[num*group,group,total+group],'Satu bagian bernilai '+num*group+' ÷ '+num+' = '+group+'. Seluruhnya '+den+' bagian.','keping');
    }
    if(kind==='area'){
      const w=ri(3,8),l=w+ri(2,6),cut=ri(1,w-1);
      if(lv===1)return N('Petak kebun terdiri atas '+l+' baris berisi '+w+' ubin satuan. Berapa luasnya?',l*w,[2*(l+w),l+w,(l-1)*w],'Luas = '+l+' × '+w+' = '+l*w+'.','petak');
      if(lv===2)return N('Kebun persegi panjang '+l+' m × '+w+' m diberi pagar kecuali pintu '+cut+' m. Berapa meter pagar diperlukan?',2*(l+w)-cut,[2*(l+w),l*w-cut,l+w-cut],'Keliling '+2*(l+w)+' m dikurangi lebar pintu '+cut+' m.','m');
      return N('Dua panel '+l+' cm × '+w+' cm ditempel sepanjang satu sisi '+w+' cm. Berapa keliling luar gabungannya?',4*l+2*w,[4*(l+w),2*(l+w),2*l+4*w],'Gabungan berukuran '+2*l+' × '+w+' cm. Sisi tempelan menjadi bagian dalam.','cm');
    }
    if(kind==='cycles'){
      const x=pick([4,6,8,9,10,12]),y=pick([6,8,10,12,15,18].filter(v=>v!==x)),div=gcd(x,y),period=x*y/div, times=ri(2,5);
      if(lv===1)return N('Lonceng berbunyi setiap '+x+' detik. Setelah bunyi pembuka, berapa detik sampai bunyi berikutnya yang ke-'+times+'?',times*x,[x*(times-1),x+times,x*(times+1)],times+' selang × '+x+' detik.','detik');
      if(lv===2)return N('Dua lampu berkedip tiap '+x+' dan '+y+' detik. Keduanya baru bersama. Berapa detik sampai keduanya bersama lagi?',period,[x+y,div,period*2],'Kelipatan persekutuan positif terkecil '+x+' dan '+y+' adalah '+period+'.','detik');
      return N('Ada '+x*times+' pita dan '+y*times+' kartu. Semua dibagi menjadi paket identik sebanyak mungkin tanpa sisa. Berapa kartu per paket?',y/div,[times*div,y*times,x/div],'FPB jumlah pita dan kartu ialah '+times*div+'. Kartu per paket '+y*times+' ÷ '+times*div+' = '+y/div+'.');
    }
    if(kind==='angle'){
      const p=ri(4,12)*5,q=ri(4,12)*5;
      if(lv===1)return N('Pada garis lurus, satu sudut berukuran '+p+'°. Berapa sudut yang bersebelahan hingga bersama-sama menjadi sudut lurus?',180-p,[90-p,180+p,p],'Sudut lurus 180°, jadi '+180+' − '+p+' = '+(180-p)+'°.','°');
      if(lv===2)return N('Dua sudut segitiga adalah '+p+'° dan '+q+'°. Berapa besar sudut ketiga?',180-p-q,[p+q,180-p,180-q],'Jumlah sudut segitiga 180°. Kurangi kedua sudut yang diketahui.','°');
      const each=ri(20,65);
      return N('Segitiga sama kaki memiliki dua sudut alas sama besar dan sudut puncak '+(180-2*each)+'°. Berapa sudut luar yang berpelurus dengan salah satu sudut alas?',180-each,[each,2*each,180-2*each],'Setiap sudut alas '+each+'°. Pelurusnya 180° − '+each+'°.','°');
    }
    if(kind==='ratio'||kind==='map'){
      const u=ri(2,5),v=u+ri(1,4),scale=ri(2,9),real=u*v*scale;
      if(kind==='map'){
        if(lv===1)return N('Pada peta latihan, 1 cm berarti '+u+' km. Jalan tergambar sepanjang '+v+' cm. Berapa jarak sebenarnya?',u*v,[u+v,v/u,u*v*10],'Panjang gambar dikali '+u+' km per cm.','km');
        if(lv===2)return N('Peta memakai skala 1 : '+f(u*100000)+'. Rute sebenarnya '+real+' km. Berapa cm panjangnya pada peta?',v*scale,[real,u*scale,real*10],'Setiap 1 cm peta mewakili '+u+' km. '+real+' ÷ '+u+' = '+v*scale+'.','cm');
        return N('Peta A memakai 1 cm untuk '+u+' km. Sebuah rute sepanjang '+v*scale+' cm di A digambar pada peta B yang memakai '+v+' km per cm. Berapa cm rute di B?',u*scale,[v*scale,real,scale],'Jarak tetap '+real+' km. Panjang pada B = '+real+' ÷ '+v+'.','cm');
      }
      if(lv===1)return N('Resep memakai '+u+' sendok sirup untuk '+v+' sendok air. Jika sirup '+u*scale+' sendok, berapa sendok air mempertahankan resep?',v*scale,[u*scale,v+scale,u*v],'Kedua bahan dikali '+scale+'.','sendok');
      if(lv===2)return N('Merah : biru = '+u+' : '+v+'. Semua '+(u+v)*scale+' keping. Berapa keping berwarna biru?',v*scale,[u*scale,(u+v)*scale,v+scale],'Satu bagian = '+scale+' keping, maka biru '+v+' bagian.','keping');
      return N('Campuran '+u*scale+' mL sirup dan '+v*scale+' mL air perlu menjadi sirup : air = 1 : '+v+'. Sirup tetap. Berapa mL air ditambah?',u*v*scale-v*scale,[u*v*scale,v*scale,u*scale],'Air akhir '+u*scale+' × '+v+' = '+u*v*scale+' mL. Kurangi air awal '+v*scale+' mL.','mL');
    }
    if(kind==='decimal'){
      const per=pick([0.25,0.4,0.5,0.75,1.25]), bottles=ri(3,9), total=per*bottles;
      if(lv===1)return N('Setiap botol berisi '+f(per)+' L. Berapa liter isi '+bottles+' botol yang sama?',total,[per+bottles,total+per,total-per],bottles+' × '+f(per)+' = '+f(total)+' L.','L');
      if(lv===2)return N('Sebuah gulung pita panjang '+f(total)+' m dibagi menjadi potongan '+f(per)+' m. Berapa potongan utuh?',bottles,[bottles-1,bottles+1,total+per],f(total)+' ÷ '+f(per)+' = '+bottles+'.');
      return N('Wadah berisi '+f(total+per/2)+' L. Gelas dapat menampung '+f(per)+' L. Setelah semua gelas yang bisa diisi penuh disiapkan, berapa liter sisa?',per/2,[per,total,per*1.5],bottles+' gelas menghabiskan '+f(total)+' L. Selisihnya '+f(per/2)+' L.','L');
    }
    if(kind==='block'||kind==='silhouette'){
      const x=ri(2,7),y=ri(2,7),z=ri(2,6);
      if(kind==='silhouette'){
        const heights=[x,y,z], top=Math.max(...heights), sum=x+y+z;
        if(lv===1)return N('Dari samping tampak tiga menara kubus, tinggi masing-masing '+heights.join(', ')+'. Berapa tinggi menara tertinggi?',top,[sum,top+1,top-1],'Bandingkan tiga tinggi; maksimum '+top+'.','kubus');
        if(lv===2)return N('Ada tiga kolom tanpa kubus tersembunyi. Tingginya '+heights.join(', ')+'. Berapa volume keseluruhan dalam kubus satuan?',sum,[top,x*y*z,sum+1],'Jumlahkan tinggi ketiga kolom.','kubus');
        return N('Tinggi tiga kolom kubus '+heights.join(', ')+'. Berapa kubus paling sedikit ditambahkan agar semua setinggi kolom tertinggi?',3*top-sum,[sum-top,top,3*top],'Isi yang diperlukan '+3*top+' kubus. Saat ini ada '+sum+'.','kubus');
      }
      if(lv===1)return N('Kotak tersusun atas '+z+' lapisan. Setiap lapisan '+x+' × '+y+' kubus satuan. Berapa banyak kubus di kotak penuh?',x*y*z,[x+y+z,x*y,x*y+z],x+' × '+y+' × '+z+' = '+x*y*z+'.','kubus');
      if(lv===2)return N('Balok memiliki volume '+x*y*z+' cm³ dan alas '+x+' × '+y+' cm. Berapa cm tinggi balok?',z,[x*y,z+1,x*y+z],'Tinggi = '+x*y*z+' ÷ '+x*y+' = '+z+' cm.','cm');
      return N('Kotak '+2*x+' × '+2*y+' × '+2*z+' cm diisi kubus rusuk 2 cm tanpa celah. Satu lapisan paling atas dikeluarkan. Berapa kubus masih di dalam?',x*y*(z-1),[x*y*z-1,x*y*z,x*y*(z+1)],'Isi awal '+x*y*z+' kubus. Satu lapisan berisi '+x*y+' kubus.','kubus');
    }
    if(kind==='chance'||kind==='conditional'){
      const one=ri(2,8),two=ri(2,7), sample=one+two,den=ri(2,5);
      if(kind==='chance'){
        if(lv===1)return N('Kotak berisi '+one+' keping kuning dan '+two+' hijau. Satu keping diambil acak. Berapa hasil berupa keping bukan kuning jika setiap keping dianggap berbeda?',two,[one,sample,Math.abs(one-two)],'Semua keping bukan kuning ialah '+two+' keping hijau.');
        if(lv===2)return N('Roda memiliki '+den*4+' sektor sama besar. Panitia ingin peluang hadiah tepat seperempat. Berapa sektor hadiah?',den,[den*4,den+4,den*2],'Seperempat × '+den*4+' = '+den+'.','sektor');
        const extra=ri(1,5);
        return N('Saat ini ada '+one+' tiket menang dan '+(one+extra)+' tiket kalah. Berapa tiket menang saja harus ditambah agar peluang kedua hasil sama?',extra,[one,one+extra,extra+one],'Jumlah tiket menang harus menyamai '+(one+extra)+' tiket kalah. Selisihnya '+extra+'.');
      }
      const subgroup=den*10, yes=ri(1,9)*den, other=ri(2,5)*10;
      if(lv===1)return N('Dari '+(subgroup+other)+' peserta, '+subgroup+' ikut klub seni; '+yes+' dari anggota klub itu juga ikut musik. Jika dipastikan peserta berasal dari klub seni, berapa orang dalam ruang sampel?',subgroup,[subgroup+other,yes,other],'Syarat keanggotaan membatasi penyebut pada anggota klub seni.','orang');
      if(lv===2)return N('Di antara '+subgroup+' anggota klub sains, '+yes+' aktif di klub musik. Sebanyak '+other+' siswa lain di luar klub sains. Jika dipilih acak dari klub sains, berapa persen peluang ia juga aktif di musik?',100*yes/subgroup,[100-100*yes/subgroup,100*yes/(subgroup+other),100*subgroup/(subgroup+other)],'Peluang bersyarat = '+yes+' / '+subgroup+' × 100%.','%');
      const g=gcd(one-1,sample-1);
      return N('Kantong memuat '+one+' merah dan '+two+' putih. Keping pertama diketahui merah dan tidak dikembalikan. Peluang merah kedua ditulis sebagai pecahan paling sederhana. Berapa penyebutnya?',(sample-1)/g,[sample,sample-1,(one-1)/g],'Sisa merah '+(one-1)+' dari '+(sample-1)+' keping. Setelah disederhanakan, penyebut '+((sample-1)/g)+'.');
    }
    if(kind==='signed'){
      const low=-ri(2,15),rise=ri(3,20),fall=ri(2,10);
      if(lv===1)return N('Suhu awal '+low+' °C naik '+rise+' °C. Berapa suhu baru?',low+rise,[low-rise,-low+rise,low+rise+1],low+' + '+rise+' = '+(low+rise)+'.','°C');
      if(lv===2)return N('Suhu '+low+' °C berubah menjadi '+(low+rise-fall)+' °C setelah naik '+rise+' °C lalu turun. Berapa besar penurunannya?',fall,[rise,Math.abs(rise-fall),rise+fall],'Setelah naik, suhu '+(low+rise)+' °C. Kurangi dengan suhu akhir.','°C');
      return N('Papan lift mencatat '+(low+rise-fall)+' sebagai lantai akhir. Lift bergerak naik '+rise+' lantai dan turun '+fall+' lantai. Berapa lantai awal (lantai bawah tanah bernomor negatif)?',low,[low+rise,low-fall,-low],'Balik urutannya: '+(low+rise-fall)+' + '+fall+' − '+rise+' = '+low+'.');
    }
    if(kind==='discount'){
      const price=ri(4,16)*10000, pct=pick([10,15,20,25,30]),disc=price*pct/100, ship=ri(2,8)*1000, after=price-disc;
      if(lv===1)return N('Tas contoh berharga Rp'+f(price)+'. Diskon '+pct+'%. Berapa rupiah potongannya?',disc,[after,price+disc,price*(pct+5)/100],pct+'% × '+f(price)+' = '+f(disc)+'.','rupiah');
      if(lv===2)return N('Tas Rp'+f(price)+' mendapat diskon '+pct+'%, lalu dikenai ongkos kirim Rp'+f(ship)+'. Berapa total bayar?',after+ship,[after,disc+ship,price+ship],'Bayar setelah diskon '+f(after)+' ditambah ongkir '+f(ship)+'.','rupiah');
      return N('Harga sesudah diskon '+pct+'% tercatat Rp'+f(after)+'. Berapa harga awal sebelum diskon?',price,[after+after*pct/100,after+ship,disc],'Harga akhir ialah '+(100-pct)+'% harga awal. '+f(after)+' ÷ '+f(1-pct/100)+' = '+f(price)+'.','rupiah');
    }
    if(kind==='linear'||kind==='inverseLinear'){
      const m=ri(2,8),base=ri(2,14),x=ri(2,10),y=m*x+base;
      if(lv===1)return N('Mesin angka mengalikan masukan dengan '+m+' lalu menambah '+base+'. Apa keluaran untuk masukan '+x+'?',y,[m+x+base,m*(x+base),m*x-base],m+' × '+x+' + '+base+' = '+y+'.');
      if(lv===2)return N('Tarif studio dalam ribu rupiah adalah biaya tetap '+base+' ditambah '+m+' per jam. Tagihan '+y+' ribu. Berapa lama pemakaian?',x,[x+1,y-base,m*x],'Kurangi biaya tetap dahulu, lalu bagi tarif per jam: ('+y+' − '+base+') ÷ '+m+'.','jam');
      const jump=ri(2,5);
      return N('Sebuah hubungan linear memiliki f('+x+') = '+y+' dan f('+(x+jump)+') = '+(y+m*jump)+'. Berapa f(0)?',base,[m,base+m,y],'Gradien = '+(m*jump)+' ÷ '+jump+' = '+m+'. Kurangi '+m+' × '+x+' dari '+y+' untuk memperoleh intersep.');
    }
    if(kind==='series'){
      const first=ri(3,14),diff=ri(2,7),n=ri(4,9),last=first+(n-1)*diff;
      if(lv===1)return N('Baris pertama memuat '+first+' kursi dan setiap baris berikut bertambah '+diff+'. Berapa kursi pada baris ke-'+n+'?',last,[first+n*diff,last-diff,n*first],'Dari baris 1 ke '+n+' terdapat '+(n-1)+' penambahan.','kursi');
      if(lv===2)return N('Dalam barisan aritmetika, suku pertama '+first+' dan suku ke-'+n+' ialah '+last+'. Berapa beda antar-suku?',diff,[last-first,diff+1,first],'Selisih nilai '+(last-first)+' dibagi '+(n-1)+' langkah.');
      return N('Tangga pajangan memuat '+n+' baris. Baris pertama '+first+' benda, terakhir '+last+', selisih antarbaris tetap. Berapa benda seluruhnya?',n*(first+last)/2,[n*last,n*first,first+last],'Jumlah deret = '+n+' × ('+first+' + '+last+') ÷ 2.');
    }
    if(kind==='pythagoras'){
      const triple=pick([[3,4,5],[5,12,13],[8,15,17]]),k=ri(1,5),[x,y,h]=triple.map(n=>n*k);
      if(lv===1)return N('Taman berbentuk segitiga siku-siku dengan kaki '+x+' m dan '+y+' m. Berapa panjang sisi miringnya?',h,[x+y,h+1,y-x],'Teorema Pythagoras: √('+x+'² + '+y+'²) = '+h+'.','m');
      if(lv===2)return N('Tangga '+h+' m bersandar pada dinding tegak. Kakinya '+x+' m dari dinding. Berapa tinggi yang dicapai?',y,[h-x,x+y,h+x],'Tinggi = √('+h+'² − '+x+'²) = '+y+'.','m');
      return N('Jalur biasa melewati dua sisi tegak lurus '+x+' m dan '+y+' m. Jalan pintas menghubungkan titik awal dan akhir secara lurus. Berapa meter dihemat?',x+y-h,[h,x+y,h-x],'Jalan pintas '+h+' m. Selisih terhadap '+(x+y)+' m ialah '+(x+y-h)+'.','m');
    }
    if(kind==='circle'){
      const r=7*ri(1,5),h=ri(2,9),area=22*r*r/7,per=44*r/7;
      if(lv===1)return N('Lingkaran berdiameter '+2*r+' cm. Pakai π = 22/7. Berapa kelilingnya?',per,[2*per,area,per/2],'Keliling = π × diameter = '+per+' cm.','cm');
      if(lv===2)return N('Pot silinder berjari-jari '+r+' cm dan tinggi '+h+' cm. Berapa volumenya jika π = 22/7?',area*h,[per*h,area,2*area*h],'Volume = πr²h = '+f(area*h)+' cm³.','cm³');
      return N('Kolam bundar berjari-jari '+r+' m. Seperempat permukaannya diberi pelampung. Berapa luas yang tetap bebas jika π = 22/7?',3*area/4,[area/4,area,per],'Luas bebas = ¾ × '+f(area)+' = '+f(3*area/4)+'.','m²');
    }
    if(kind==='transform'){
      const x=ri(-7,7),y=ri(2,9),dx=ri(2,7),dy=ri(1,6);
      if(lv===1)return N('Titik P('+x+', '+y+') ditranslasi '+dx+' ke kanan dan '+dy+' ke bawah. Berapa koordinat x barunya?',x+dx,[x-dx,y-dy,x+dy],'Gerak horizontal menambah x sebesar '+dx+'.');
      if(lv===2)return N('Titik P('+x+', '+y+') dipantulkan terhadap sumbu x, lalu digeser ke atas '+dy+' satuan. Berapa koordinat y akhirnya?',-y+dy,[y+dy,-y-dy,y-dy],'Refleksi memberi −'+y+' pada y, lalu tambahkan '+dy+'.');
      return N('Setelah dilatasi faktor '+dx+' berpusat di O lalu translasi ke atas '+dy+', ordinat akhir '+(y*dx+dy)+'. Berapa ordinat awal?',y,[y*dx,y+dy,(y*dx+dy)*dx],'Balik translasi lalu dilatasi: ('+(y*dx+dy)+' − '+dy+') ÷ '+dx+'.');
    }
    if(kind==='scaleArea'){
      const k=ri(2,5),x=ri(2,6),y=ri(3,8);
      if(lv===1)return N('Model dengan sisi '+x+' cm diperbesar dengan faktor '+k+'. Berapa panjang sisi barunya?',k*x,[k+x,k*k*x,x],'Panjang dikalikan '+k+'.','cm');
      if(lv===2)return N('Sebuah pola luasnya '+x*y+' cm². Semua panjang dikalikan '+k+'. Berapa luas pola baru?',x*y*k*k,[x*y*k,x*y+k*k,x*y*k*k*k],'Luas berubah menurut kuadrat faktor skala: '+x*y+' × '+k+'².','cm²');
      return N('Dua kubus sebangun memiliki volume '+x*x*x+' cm³ dan '+(x*k)**3+' cm³. Berapa kali luas satu sisi kubus besar dibanding kubus kecil?',k*k,[k,k**3,k+1],'Rasio volume '+k**3+' : 1 berarti skala panjang '+k+' : 1. Rasio luas '+k+'² : 1.','kali');
    }
    if(kind==='power'){
      const base=ri(2,5),p=ri(2,4),q=ri(1,3);
      if(lv===1)return N('Satu kotak kode memiliki '+base+' pilihan bebas di setiap '+p+' posisi. Berapa susunan yang mungkin?',base**p,[base*p,base**(p-1),base**(p+1)],'Aturan perkalian memberi '+base+'^'+p+' = '+base**p+'.');
      if(lv===2)return N('Tumpukan data memiliki '+base+'^'+p+' folder, setiap folder '+base+'^'+q+' berkas. Jika total ditulis '+base+'^n, berapa n?',p+q,[p*q,p-q,base+p],'Basis sama dikalikan, pangkat dijumlah: '+p+' + '+q+'.');
      return N('Mesin memperbanyak stok dengan faktor '+base+' tiap siklus. Awalnya '+base**q+' unit dan target '+base**(p+q)+' unit. Berapa siklus penuh diperlukan?',p,[q,p+q,base*p],'Stok berubah dari '+base+'^'+q+' menjadi '+base+'^'+(q+p)+', maka selisih pangkatnya '+p+'.','siklus');
    }
    if(kind==='system'){
      const u=ri(2,7),v=u+ri(2,5),n=ri(2,6);
      if(lv===1)return N('Harga satu buku dan satu pena '+(u+v)+' ribu rupiah. Harga buku '+v+' ribu. Berapa harga pena?',u,[v,u+v,v-u],(u+v)+' − '+v+' = '+u+' ribu.','ribu rupiah');
      if(lv===2)return N('Dua buku dan satu pena seharga '+(v*2+u)+' ribu; satu buku dan satu pena '+(v+u)+' ribu. Berapa harga satu buku?',v,[u,2*v,v-u],'Kurangi persamaan kedua dari pertama; satu buku tersisa seharga '+v+' ribu.','ribu rupiah');
      return N('Tiket biasa Rp'+f(u*1000)+', tiket khusus Rp'+f(v*1000)+'. Dari '+(n+d)+' tiket diperoleh Rp'+f((n*u+d*v)*1000)+'. Berapa tiket khusus?',d,[n,n+d,d+1],'Jika semua tiket biasa, hasil '+f((n+d)*u*1000)+'. Kelebihan dibagi selisih harga Rp'+f((v-u)*1000)+' menghasilkan '+d+'.','tiket');
    }
    if(kind==='quadratic'){
      const v=ri(2,8),h=ri(3,10),x=ri(1,5);
      if(lv===1)return N('Ketinggian model bola ditulis y = '+h+' − (x − '+v+')². Berapa tinggi ketika x = '+v+'?',h,[v,h-v,h+v],'Pada x = '+v+', suku kuadrat bernilai nol.');
      if(lv===2)return N('Luas petak dinyatakan A(x) = −x² + '+2*v+'x. Pada x berapa luas maksimum?',v,[2*v,v*v,v+1],'Puncak parabola berada pada x = −b/(2a) = '+v+'.');
      return N('Kurva y = (x − '+v+')² + '+h+' melalui titik dengan x = '+(v+x)+'. Berapa jumlah dua nilai x berbeda yang menghasilkan y yang sama?',2*v,[2*(v+x),v+x,v],'Dua nilai simetris terhadap x = '+v+', yaitu '+(v-x)+' dan '+(v+x)+'. Jumlahnya '+2*v+'.');
    }
    if(kind==='spread'){
      const x=ri(4,13),lo=x,mid=x+b,hi=x+b+c,out=hi+ri(8,21),list=[lo,mid,mid,hi,out];
      if(lv===1)return N('Durasi terurut (menit) adalah '+list.join(', ')+'. Berapa jangkauan durasinya?',out-lo,[hi-lo,out-mid,out+lo],'Jangkauan adalah nilai maksimum dikurangi minimum: '+out+' − '+lo+'.','menit');
      if(lv===2)return N('Durasi terurut '+list.join(', ')+' menit. Nilai terbesar dibetulkan menjadi '+(out+d)+'. Berapa median setelah koreksi?',mid,[hi,out,mid+d],'Lima data tetap terurut dan nilai posisi ketiga ialah '+mid+'.','menit');
      const replacement=out+5*d;
      return N('Dalam lima pengukuran, satu nilai '+out+' diganti '+replacement+' dan empat lainnya tetap. Berapa kenaikan rata-rata?',d,[5*d,d*5+1,1],'Jumlah pengukuran bertambah '+5*d+', dibagi lima pengamatan menghasilkan '+d+'.');
    }
    if(kind==='growth'||kind==='interest'){
      const initial=ri(3,12)*100000,pct=pick([5,10,20]), decay=kind==='growth'&&ri(0,1)===1,rate=decay?-pct:pct,ratio=1+rate/100,n=lv===1?1:ri(2,3);
      const final=Math.round(initial*ratio**n),simple=Math.round(initial*(1+n*rate/100));
      const rule=(decay?'menyusut ':'bertambah ')+pct+'% dari nilai terakhir tiap periode';
      if(lv===1)return N('Nilai awal '+(kind==='interest'?'tabungan':'aset')+' dalam simulasi Rp'+f(initial)+', lalu '+rule+'. Berapa nilai sesudah satu periode?',final,[initial,Math.abs(initial-final),initial*(1-rate/100)],'Nilai baru = '+f(initial)+' × '+f(ratio)+' = '+f(final)+'.','rupiah');
      if(lv===2)return N('Dalam simulasi, nilai Rp'+f(initial)+' '+rule+'. Berapa nilainya setelah '+n+' periode, dibulatkan ke rupiah terdekat?',final,[simple,initial,initial*ratio],'Faktor '+f(ratio)+' digunakan '+n+' kali: '+f(initial)+' × '+f(ratio)+'^'+n+'.','rupiah');
      const exactBase=ri(2,8)*1000000, known=Math.round(exactBase*ratio**n);
      return N('Nilai akhir Rp'+f(known)+' setelah '+n+' periode. Nilai '+rule+'. Berapa nilai awal dalam rupiah?',exactBase,[known,known*ratio,Math.round(known/(1+n*rate/100))],'Balik pertumbuhan majemuk: '+f(known)+' ÷ '+f(ratio)+'^'+n+' = '+f(exactBase)+'.','rupiah');
    }
    if(kind==='composition'){
      const m=ri(2,7),off=ri(1,9),x=ri(2,9),y=m*(x+off);
      if(lv===1)return N('Mesin A menambah '+off+' dan B mengalikan '+m+'. Jika masukan '+x+' melewati A lalu B, berapa hasilnya?',y,[m*x+off,x+off+m,m*x-off],'B(A(x)) = ('+x+' + '+off+') × '+m+'.');
      if(lv===2)return N('Mesin A menambah '+off+' dan B mengalikan '+m+'. Untuk masukan '+x+', berapa selisih hasil A-lalu-B dikurangi B-lalu-A?',off*(m-1),[m*x+off,m*(x+off),off],'Selisih m(x + k) − (mx + k) = k(m − 1) = '+off*(m-1)+'.');
      return N('Keluaran '+y+' diperoleh setelah nilai awal ditambah '+off+' lalu dikali '+m+'. Berapa masukan awal?',x,[y/m,x+off,(y-off)/m],'Balik mesin terakhir lebih dulu: '+y+' ÷ '+m+' − '+off+' = '+x+'.');
    }
    if(kind==='inverse'){
      const shift=ri(2,8),offset=ri(1,8),delta=ri(2,9),val=delta**2+offset;
      if(lv===1)return N('Fungsi f(x) = (x − '+shift+')² + '+offset+' dibatasi pada x ≥ '+shift+'. Untuk x = '+(shift+delta)+', berapa f(x)?',val,[delta+offset,delta**2-offset,(shift+delta)**2+offset],'Selisih x dari '+shift+' ialah '+delta+'; kuadratkan lalu tambah '+offset+'.');
      const plus=lv===2,root=plus?shift+delta:shift-delta;
      return N('Untuk f(x) = (x − '+shift+')² + '+offset+' dengan domain x '+(plus?'≥':'≤')+' '+shift+', berapa f⁻¹('+val+')?',root,[plus?shift-delta:shift+delta,delta,shift+val],'Diperoleh (x − '+shift+')² = '+delta**2+'. Batas domain memilih x = '+root+'.');
    }
    if(kind==='inscribed'){
      const alpha=ri(14,68),central=2*alpha;
      if(lv===1)return N('Sudut pusat '+central+'° dan sudut keliling menghadap busur kecil yang sama. Berapa sudut keliling?',alpha,[central,180-alpha,central*2],'Sudut keliling = setengah sudut pusat yang menghadap busur sama.','°');
      if(lv===2)return N('Sudut keliling '+alpha+'° menghadap busur kecil AB. Berapa ukuran busur besar AB?',360-central,[central,360-alpha,180-alpha],'Busur kecil berukuran '+central+'°. Sisanya dari 360° merupakan busur besar.','°');
      return N('Pada segi empat tali busur, sudut A '+(180-alpha)+'°. Sudut C yang berhadapan menghadap busur BD yang tidak memuat C. Berapa ukuran busur itu?',central,[alpha,360-central,180-alpha],'Sudut C = 180° − '+(180-alpha)+'° = '+alpha+'°. Busurnya dua kali sudut C.','°');
    }
    if(kind==='sector'){
      const r=7*ri(1,4),part=pick([2,3,4,6]),theta=360/part,per=44*r/7, ar=22*r*r/7;
      if(lv===1)return N('Juring bersudut pusat '+theta+'°. Berapa pecahan lingkaran yang ditempati jika ditulis 1/n? Tentukan n.',part,[theta,part*2,part+1],'Bagian lingkaran '+theta+'/360 = 1/'+part+'.');
      if(lv===2)return N('Keliling lingkaran '+per+' cm. Berapa panjang busur yang menghadap sudut pusat '+theta+'°? Bulatkan bila perlu sampai dua desimal.',Math.round(per/part*100)/100,[per/2,per,per*part],'Panjang busur = ('+theta+'/360) × '+per+' = '+f(Math.round(per/part*100)/100)+' cm.','cm');
      return N('Lingkaran berjari-jari '+r+' cm dipotong satu juring '+theta+'°. Dengan π = 22/7, berapa luas sisa jika dibulatkan hingga dua desimal?',Math.round(ar*(part-1)/part*100)/100,[ar/part,ar,per/part],'Luas lingkaran '+ar+' cm². Sisanya '+(part-1)+'/'+part+' dari luas tersebut.','cm²');
    }
    if(kind==='choices'){
      const n=ri(5,12);
      if(lv===1)return N('Ada '+n+' siswa. Dipilih satu ketua lalu satu wakil berbeda. Berapa susunan pasangan jabatan?',n*(n-1),[n*n,n*(n-1)/2,2*n],n+' pilihan ketua × '+(n-1)+' pilihan wakil.');
      if(lv===2)return N('Dua dari '+n+' siswa dipilih sebagai tim tanpa pembagian jabatan. Berapa tim berbeda?',n*(n-1)/2,[n*(n-1),n*n,2*n],'Urutan tidak membedakan tim. Hitung '+n+' × '+(n-1)+' ÷ 2.');
      return N('Tiga dari '+n+' siswa dipilih sebagai tim tanpa jabatan. Satu siswa tertentu wajib masuk. Berapa tim yang mungkin?',(n-1)*(n-2)/2,[n*(n-1)/2,(n-1)*(n-2),n*(n-1)*(n-2)/6],'Tetapkan satu anggota itu lalu pilih dua dari '+(n-1)+' siswa tersisa tanpa memperhatikan urutan.');
    }
    throw new Error('Model numerasi belum dipetakan: '+kind);
  }
  function usable(q){
    return q?.type==='single'&&q.answer.length===1&&q.options.length>=2&&q.options.length<=5&&!q.audio&&!q.diagram&&!q.reading;
  }
  // Keep genuine source-based answers tied to the two exact questions that supply their evidence.
  function paired(first,second,rng){
    const other=q=>shuffleWith(q.options.filter((_,i)=>i!==q.answer[0]),rng)[0];
    const a=first.options[first.answer[0]],b=second.options[second.answer[0]],x=other(first),y=other(second);
    const pair=(v,w)=>'① '+v+'  ② '+w;
    return {prompt:'① '+first.prompt+'\n② '+second.prompt+'\nPasangan jawaban mana yang tepat untuk kedua pertanyaan?',
      choices:[pair(a,b),pair(x,b),pair(a,y),pair(x,y)],why:'① '+first.why+'  ② '+second.why};
  }
  function eligibleForPair(q,grade){
    return usable(q)&&q.options.length<=4&&q.prompt.length<=(grade<=3?105:180)&&q.options.every(o=>o.length<=(grade<=3?45:75))
      &&!/gambar (ini|berikut|tersebut)|audio|dengarkan|bacaan (di atas|berikut)|diagram (ini|berikut)|pilih dua|opsi [A-E]|jawaban [A-E] /i.test(q.prompt);
  }
  function partialTask(q,need,random){
    if(q.type==='order'){
      const index=Math.floor(random()*(q.answer.length-1)),after=random()<0.5;
      const given=q.options[q.answer[index+(after?0:1)]],good=q.options[q.answer[index+(after?1:0)]];
      const wrong=[...shuffleWith(q.options.filter(s=>s!==good&&s!==given),random),given];
      if(wrong.length<need-1)return null;
      return {prompt:q.prompt+'\nDalam urutan lengkap, bagian apa yang tepat '+(after?'sesudah':'sebelum')+' “'+given+'”?',
        choices:[good,...wrong],diagram:q.diagram,why:'“'+q.options[q.answer[index]]+'” langsung diikuti “'+q.options[q.answer[index+1]]+'”. '+q.why};
    }
    const missed=q.answer[Math.floor(random()*q.answer.length)],good=q.options[missed];
    const shown=q.answer.filter(i=>i!==missed).map(i=>'“'+q.options[i]+'”');
    const wrong=[...shuffleWith(q.options.filter((s,i)=>!q.answer.includes(i)),random),...q.answer.filter(i=>i!==missed).map(i=>q.options[i])];
    if(wrong.length<need-1)return null;
    return {prompt:q.prompt+'\nJawaban yang sudah tepat ialah '+shown.join(' dan ')+'. Mana satu jawaban lagi yang melengkapinya?',
      choices:[good,...wrong],diagram:q.diagram,why:q.why};
  }
  function related(t,q,level,rng){
    const subject=t.mix?q.skill:t.subject,title=t.mix?q.originTopic:t.title;
    const scope=title+' '+(!t.mix?q.skill:'');
    const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));
    if(subject==='Matematika Tingkat Lanjut'){
      const a=ri(2,7),b=ri(2,6),x=ri(1,5);
      if(title==='Faktor polinomial'){
        if(level===1)return numeric('P(x) = (x − '+a+')(x + '+b+'). Berapa akar positif P?',a,[-b,b,-a],'Faktor pertama menjadi nol ketika x = '+a+'.');
        if(level===2)return numeric('P(x) = (x − '+a+')(x + '+b+'). Berapa sisa pembagian P(x) oleh (x − '+(a+x)+')?',x*(a+x+b),[x,a+x+b,x*(a+x-b)],'Teorema sisa memberi P('+(a+x)+') = '+x+' × '+(a+x+b)+'.');
        return numeric('Agar (x − '+a+') menjadi faktor P(x) = x² + '+b+'x + k, berapa nilai k?',-a*(a+b),[a*(a+b),-a*a+b,a*b],'Syarat P('+a+') = 0 memberikan k = −('+a+'² + '+b+' × '+a+').');
      }
      if(title==='Matriks transformasi'){
        if(level===1)return numeric('Matriks diagonal diag('+a+', '+b+') diterapkan pada vektor ('+x+', 1). Berapa komponen pertama hasilnya?',a*x,[b*x,a+x,x],'Baris pertama mengalikan absis '+x+' dengan '+a+'.');
        if(level===2)return numeric('Luas awal bidang '+x+' satuan persegi. Transformasi memakai matriks diagonal diag('+a+', '+b+'). Berapa luas citranya?',x*a*b,[x*(a+b),x*a,x*b],'Faktor luas adalah nilai mutlak determinan '+a+' × '+b+'.');
        return numeric('Transformasi x′ = x + '+a+'y dan y′ = y memetakan sebuah titik ke ('+(x+a*b)+', '+b+'). Berapa absis titik sebelum transformasi?',x,[x+a*b,x+2*a*b,a*b],'Karena y tetap '+b+', kurangi absis hasil dengan '+a+' × '+b+'.');
      }
      if(title==='Turunan fungsi'){
        if(level===1)return numeric('Jika f(x) = '+a+'x², berapa gradien garis singgung pada x = '+x+'?',2*a*x,[a*x*x,2*a,a*x],'Turunan f′(x) = '+(2*a)+'x. Masukkan x = '+x+'.');
        if(level===2)return numeric('Posisi s(t) = '+a+'t² + '+b+'t meter. Berapa kecepatan sesaat pada t = '+x+' detik?',2*a*x+b,[a*x*x+b*x,a*x+b,2*a*x],'Kecepatan adalah turunan posisi, v(t) = '+(2*a)+'t + '+b+'.','m/s');
        return numeric('Biaya model C(x) = x² − '+2*a+'x + '+(a*a+b)+'. Untuk x ≥ 0, berapa nilai biaya minimum?',b,[a,a*a+b,a+b],'Turunan nol pada x = '+a+'. Bentuk C(x) = (x − '+a+')² + '+b+' menunjukkan minimum '+b+'.');
      }
      if(title==='Distribusi binomial'){
        const n=ri(3,7);
        if(level===1)return numeric('Koin adil dilempar '+n+' kali secara independen. Berapa banyak urutan sisi yang mungkin?',2**n,[2*n,n*n,2**(n-1)],'Setiap lemparan memberi dua pilihan. Kalikan dua sebanyak '+n+' kali.');
        if(level===2)return numeric('Koin adil dilempar '+n+' kali. Dari semua urutan hasil, berapa urutan memuat tepat dua sisi gambar?',n*(n-1)/2,[n*(n-1),2**n,n],'Pilih dua posisi gambar dari '+n+' posisi. Urutan pemilihan kedua posisi tidak membedakan hasil.');
        return numeric('Peluang berhasil dalam tiap percobaan independen adalah 1/'+a+'. Dari '+a*x+' percobaan, berapa nilai harapan banyak keberhasilan?',x,[a*x,a*x*x,a+x],'Untuk X binomial, E(X) = np = '+(a*x)+' × 1/'+a+'.');
      }
    }
    if(/Ilmu Pengetahuan Alam|Fisika/.test(subject)&&title==='Pengukuran energi'){
      const p=ri(2,12)*5,time=ri(2,12),loss=ri(1,4);
      if(level===1)return numeric('Lampu berdaya tetap '+p+' watt menyala '+time+' detik. Berapa energi yang masuk?',p*time,[p+time,p,time],'Energi dalam joule = daya dalam watt × waktu dalam detik.','J');
      if(level===2)return numeric('Alat menggunakan '+p*time+' J selama '+time+' detik. Berapa daya rata-ratanya?',p,[p*time,p*time*time,p+time],'Bagi energi '+p*time+' J dengan waktu '+time+' s.','W');
      return numeric('Energi masuk '+p*time+' J. Alat mengubah '+(100-loss*10)+'% menjadi kerja berguna. Berapa joule energi yang tidak menjadi kerja berguna?',p*time*loss/10,[p*time*(1-loss/10),p*time,p*loss],'Bagian yang tidak menjadi kerja berguna adalah '+loss*10+'% dari '+p*time+' J.','J');
    }
    if(/Seni Musik/i.test(subject)&&/irama|ketuk|ritm|birama|tempo/i.test(scope)){
      const beats=ri(2,4),bars=ri(2,5),extra=ri(1,beats-1);
      if(level===1)return numeric('Setiap birama lagu memuat '+beats+' ketukan. Berapa ketukan dalam '+bars+' birama?',beats*bars,[beats+bars,beats,bars],'Hitung '+bars+' kelompok, masing-masing '+beats+' ketukan.','ketukan');
      if(level===2)return numeric('Pemain drum menghitung '+(beats*bars+extra)+' ketukan. Satu birama memuat '+beats+' ketukan. Berapa birama lengkap yang telah lewat?',bars,[bars+1,bars-1,beats*bars],bars+' birama memuat '+beats*bars+' ketukan, sisanya '+extra+'.','birama');
      return numeric('Satu pola terdiri atas '+bars+' birama, masing-masing '+beats+' ketukan. Pemain sudah memainkan '+extra+' ketukan. Berapa ketukan lagi sampai pola selesai?',beats*bars-extra,[beats*bars,beats*bars+extra,bars+beats-extra],'Pola lengkap '+beats*bars+' ketukan. Kurangi '+extra+' ketukan yang sudah dimainkan.','ketukan');
    }
    if(/Koding|Informatika/i.test(subject)&&/algoritm|pengulangan|perulangan|program/i.test(scope)){
      const n=ri(2,8),m=ri(2,5),k=ri(1,6);
      if(level===1)return numeric('Robot menjalankan perintah “maju '+m+' petak” sebanyak '+n+' kali di jalur lurus. Berapa petak ditempuh?',n*m,[n+m,n,m],n+' kali maju '+m+' petak menghasilkan '+n*m+' petak.','petak');
      if(level===2)return numeric('Nilai penghitung mula-mula '+k+'. Perintah “tambah '+m+'” diulang '+n+' kali. Berapa nilai akhirnya?',k+n*m,[n*m,k+n+m,k*n+m],'Mulai dari '+k+', lalu tambahkan '+n+' × '+m+'.');
      return numeric('Program dimulai dengan nilai '+k+'. Setiap putaran menambahkan '+m+' dan berhenti tepat pada '+(k+n*m)+'. Berapa putaran dijalankan?',n,[n+1,n-1,m],'Selisih '+n*m+' dibagi kenaikan '+m+' per putaran.','putaran');
    }
    if(/Geografi/i.test(subject)&&/skala|peta/i.test(scope))return model('map',t.grade,level,rng);
    if(/Ekonomi/i.test(subject)&&/bunga|majemuk/i.test(scope))return model('interest',t.grade,level,rng);
    return null;
  }
  function ensureMathSlots(t,order,pool){
    const math=i=>t.questions[i].skill==='Matematika'&&usable(t.questions[i]);
    const out=order.slice(), used=new Set(out.map(i=>t.questions[i].prompt));
    const occupied=out.filter(math);
    if(occupied.length>=2)return out;
    const chapters=new Set(occupied.map(i=>t.questions[i].originTopic));
    const candidates=pool.filter(i=>math(i)&&!used.has(t.questions[i].prompt));
    for(let wanted=occupied.length;wanted<2;wanted++){
      const at=candidates.findIndex(i=>!chapters.has(t.questions[i].originTopic)&&!used.has(t.questions[i].prompt));
      const fallback=candidates.findIndex(i=>!used.has(t.questions[i].prompt));
      if(fallback<0)break;
      const [next]=candidates.splice(at>=0?at:fallback,1),counts=new Map();
      out.forEach(i=>counts.set(t.questions[i].skill,(counts.get(t.questions[i].skill)||0)+1));
      const spots=out.map((i,k)=>({i,k})).filter(({i,k})=>k>0&&!math(i));
      spots.sort((a,b)=>Number(t.questions[b.i].skill==='Matematika')-Number(t.questions[a.i].skill==='Matematika')||
        counts.get(t.questions[b.i].skill)-counts.get(t.questions[a.i].skill)||Number(usable(t.questions[b.i]))-Number(usable(t.questions[a.i])));
      if(!spots.length)break;
      out[spots[0].k]=next;used.add(t.questions[next].prompt);chapters.add(t.questions[next].originTopic);
    }
    return out;
  }
  function prepare(t,order,level,id,previous=[]){
    const random=stream(id),qs=order.map(i=>t.questions[i]),sizes=qs.length;
    const subject=q=>t.mix?q.skill:t.subject;
    const candidates=shuffleWith(qs.map((_,i)=>i).filter(i=>usable(qs[i])),random);
    // Preserve most authored activities, including audio, charts, multiple selection and sequencing.
    const math=candidates.filter(i=>subject(qs[i])==='Matematika');
    const other=candidates.filter(i=>subject(qs[i])!=='Matematika');
    const mathLimit=t.mix?3:Math.max(2,Math.min(5,Math.ceil(sizes/4)));
    const otherLimit=t.mix?2:Math.max(1,Math.min(3,Math.floor(sizes/5)));
    const seen=new Set([...qs.map(q=>q.prompt),...previous.filter(q=>q?.dynamic).map(q=>q.prompt)]);
    const usedPartners=new Set();
    for(const i of math.slice(0,mathLimit)){
      const q=qs[i],families=programs[t.mix?q.originTopic:t.title]||mixedPrograms[t.grade];
      if(!families?.length)continue;
      for(let tries=0;tries<12;tries++){
        const body=model(families[Math.floor(random()*families.length)],t.grade,level,random);
        if(seen.has(body.prompt))continue;
        const generated=fit(q,body,random);
        if(generated){qs[i]=generated;seen.add(body.prompt);}
        break;
      }
    }
    let built=0;
    for(const i of other){
      if(built>=otherLimit)break;
      const q=qs[i],specific=related(t,q,level,random);
      let body=specific;
      if(!body&&(!built||random()<0.65)){
        const exercises=t.questions.filter(p=>p.level===level&&['order','multi'].includes(p.type)&&!p.audio&&!p.reading&&
          p.prompt.length<=(t.grade<=3?300:420)&&!usedPartners.has(p.prompt)&&(!t.mix||(p.skill===q.skill&&p.originTopic===q.originTopic)));
        for(const p of shuffleWith(exercises,random)){
          const partial=partialTask(p,q.options.length,random);
          if(partial&&!seen.has(partial.prompt)){body=partial;usedPartners.add(p.prompt);break;}
        }
      }
      if(!body&&eligibleForPair(q,t.grade)&&!usedPartners.has(q.prompt)){
        const choices=t.questions.filter(p=>p.level===level&&p.prompt!==q.prompt&&!usedPartners.has(p.prompt)&&eligibleForPair(p,t.grade)
          &&(!t.mix||(p.skill===q.skill&&p.originTopic===q.originTopic))&&p.options[p.answer[0]]!==q.options[q.answer[0]]);
        if(choices.length){
          const outside=choices.filter(p=>!seen.has(p.prompt)),pool=outside.length?outside:choices;
          const partner=pool[Math.floor(random()*pool.length)];
          body=paired(q,partner,random);
          if(seen.has(body.prompt))continue;
          usedPartners.add(partner.prompt);usedPartners.add(q.prompt);
        }
      }
      if(!body||seen.has(body.prompt))continue;
      const generated=fit(q,body,random);
      if(generated){qs[i]=generated;seen.add(body.prompt);built++;}
    }
    return qs;
  }
  globalThis.soalDinamis={prepare,ensureMathSlots};
})();
