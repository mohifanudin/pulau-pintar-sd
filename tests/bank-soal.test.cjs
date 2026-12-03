const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

const root=path.join(__dirname,'..');
const storage=new Map();
function browser(){
  const ctx=vm.createContext({document:{addEventListener(){}},read:(_,k,f)=>storage.get(k)??f,save:(_,k,v)=>storage.set(k,structuredClone(v))});
  for(const file of ['bank-manifest.js','bank-format.js','bank-soal.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
  vm.runInContext('function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}',ctx);
  return ctx;
}
test('Undian lintas kunjungan menghabiskan satu level sebelum mengulang soal',()=>{
  let ctx=browser();
  const p=ctx.BANK_PACKS.find(p=>p.grade===2&&p.slug==='math'),data=JSON.parse(fs.readFileSync(path.join(root,p.url)));
  for(const [level,count] of [[1,300],[2,200],[3,500]]){
    const seen=new Set();
    let previous=[];
    for(let round=0;round<count/10+2;round++){
      if(round===1)ctx=browser();
      const ids=Array.from(ctx.bankDraw(p,data,level));
      assert.equal(new Set(ids).size,10);
      assert(ids.every(i=>!previous.includes(i)));
      if(round<count/10)for(const i of ids){assert(!seen.has(i));seen.add(i);}
      assert(ids.every(i=>ctx.bankLevel(ctx.bankDecode(data,data.rows[i]).difficulty)===level));
      previous=ids;
    }
    assert.equal(seen.size,count);
  }
});
test('Semua paket memiliki rute yang unik dan setiap format dapat dimainkan',()=>{
  const ctx=browser(),routes=new Set(),types=new Set();
  for(const p of ctx.BANK_PACKS){
    const slug=ctx.bankSlug(p),key=p.grade+'/'+slug;
    assert(!routes.has(key));routes.add(key);
    assert.equal(ctx.bankResolve(String(p.grade),'1',slug,'1').bank,p);
    const data=JSON.parse(fs.readFileSync(path.join(root,p.url)));
    assert.equal(data.rows.length,1000);
    for(let i=0;i<data.rows.length;i+=100){
      const r=ctx.bankDecode(data,data.rows[i]),q=ctx.bankQuestion(r);
      types.add(r.type);assert(q.prompt&&q.model&&q.explanation);
      assert(q.manual||q.correct?.length||q.fields?.length);
    }
  }
  assert.equal(routes.size,219);assert.equal(types.size,10);
});
