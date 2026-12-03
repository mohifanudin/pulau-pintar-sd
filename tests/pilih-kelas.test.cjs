const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const script=fs.readFileSync(path.resolve(__dirname,'..','pilih-kelas.js'),'utf8');
function tab(storage=new Map()){
  const ctx=vm.createContext({player:null,document:{addEventListener(){}},main:{innerHTML:''},
    sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},sprite:x=>x,clay:x=>x,save(){}});
  vm.runInContext("let grade=1,subjectSearch='',subjectFilter='Semua',chapterSubject='',bookSearch='',bookKind='Semua';"+script,ctx);
  return ctx;
}
test('pelajaran, kuis dan alamat tak dikenal meminta pilihan, sedangkan koleksi dan pemulihan tetap terbuka',()=>{
  const c=tab();for(const view of ['belajar','materi','kuis','hasil','tidak-ada'])assert.equal(c.kelasSesuaiRute(view,4),false);
  assert.equal((c.main.innerHTML.match(/data-pilih-kelas=/g)||[]).length,14);assert.match(c.main.innerHTML,/href="#pulihkan"/);
  for(const view of ['pemain','pulihkan','koleksi'])assert.equal(c.kelasSesuaiRute(view),true);
});
test('kelas pulih saat tab dimuat ulang, berganti per profil, dan tujuan kuis beda kelas perlu pilihan sadar',()=>{
  const session=new Map(),a=tab(session);a.catatPilihanKelas('4');
  assert.equal(a.kelasSesuaiRute('kuis',4),true);assert.equal(a.kelasSesuaiRute('kuis',2),false);
  assert.match(a.main.innerHTML,/Tetap di kelas 4/);assert.match(a.main.innerHTML,/Ganti ke kelas 2/);
  a.player={key:'siswa'};assert.equal(a.kelasAktif(),null);a.catatPilihanKelas('10');
  a.player=null;assert.equal(a.kelasAktif(),4);
  const reload=tab(session);assert.equal(reload.kelasAktif(),4);reload.player={key:'siswa'};assert.equal(reload.kelasAktif(),10);
  assert.equal(tab().kelasAktif(),null);
});
test('pemilihan kelas tetap berfungsi ketika penyimpanan tab dibatasi',()=>{
  const c=tab({get(){throw Error('storage');},set(){throw Error('storage');}});
  assert.equal(c.catatPilihanKelas(15),null);assert.equal(c.kelasAktif(),null);
  assert.equal(c.catatPilihanKelas(12),12);assert.equal(c.wajibPilihKelas(),true);
});
