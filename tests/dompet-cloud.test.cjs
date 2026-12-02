const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite');
const schema=fs.readFileSync(path.join(__dirname,'../api/dompet.sql'),'utf8');
test('Turso menjaga ambang 100, konversi 25, pemulihan, dan kuitansi transaksi',async()=>{
  const worker=(await import('../api/worker.mjs')).default,db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE players (player_key TEXT PRIMARY KEY,nickname TEXT NOT NULL);');db.exec(schema);
  const network=global.fetch;global.fetch=async(_url,init)=>{
    const {stmt}=JSON.parse(init.body).requests[0],params=stmt.args.map(x=>x.type==='integer'?Number(x.value):x.value);
    const q=db.prepare(stmt.sql);q.setReturnArrays(true);const read=!!q.columns().length;
    const data=read?q.all(...params):[];const changes=read?0:q.run(...params).changes;
    return Response.json({results:[{type:'ok',response:{result:{rows:data.map(r=>r.map(value=>({value:String(value)}))),affected_row_count:changes}}}]});
  };
  async function post(route,data,secret='1'.repeat(64)){
    const req=new Request('https://api.test/'+route,{method:'POST',headers:{Origin:'https://mohifanudin.github.io',Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(data)});
    const res=await worker.fetch(req,{TURSO_URL:'https://test.local',TURSO_TOKEN:'test'});return [res.status,await res.json()];
  }
  try{
    assert.equal((await post('pulih',{}))[0],404);
    await post('pemain',{name:'Anak Uji'});const start=await post('dompet',{seed:0});
    assert.equal(start[1].balance,0);const id=crypto.randomUUID(),debit=crypto.randomUUID();
    let w=(await post('dompet',{awards:[[id,99]],rescue:debit}))[1];assert.equal(w.unlocked,false);assert.equal(w.spent,false);
    w=(await post('dompet',{awards:[[id,100]]}))[1];assert.equal(w.lives,4);assert(w.unlocked);
    const rev=w.revision;w=(await post('dompet',{seed:50,awards:[[id,70],[id,100]]}))[1];assert.equal(w.revision,rev);
    await Promise.all([post('dompet',{rescue:debit}),post('dompet',{rescue:debit})]);
    w=(await post('pulih',{}))[1];assert.deepEqual([w.balance,w.lives,w.unlocked,w.name],[75,3,true,'Anak Uji']);
    await Promise.all(Array.from({length:4},()=>post('dompet',{rescue:crypto.randomUUID()})));
    w=(await post('pulih',{}))[1];assert.deepEqual([w.balance,w.lives,w.unlocked],[0,0,true]);
    assert((await post('dompet',{rescue:debit}))[1].spent);
    assert.equal((await post('pulih',{},'2'.repeat(64)))[0],404);
    assert.equal((await post('dompet',{awards:[[id,201]]}))[0],400);
  }finally{global.fetch=network;db.close();}
});
