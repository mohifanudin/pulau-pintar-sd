const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite');
const schema=fs.readFileSync(path.join(__dirname,'../api/dompet.sql'),'utf8');
test('API menerima kedua alamat kuis dan membedakan respons cache menurut origin',async()=>{
  const worker=(await import('../api/worker.mjs')).default;
  for(const origin of ['https://quiz.imtiyaz.web.id','https://mohifanudin.github.io','https://example.org']){
    const res=await worker.fetch(new Request('https://api.test/dompet',{method:'OPTIONS',headers:{Origin:origin}}),{});
    const allowed=origin!=='https://example.org';
    assert.equal(res.status,allowed?204:403);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'),allowed?origin:null);
    assert.equal(res.headers.get('Vary'),'Origin');
  }
});
test('Turso menjaga ambang 100, konversi 25, pemulihan, dan kuitansi transaksi',async()=>{
  const worker=(await import('../api/worker.mjs')).default,db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE players (player_key TEXT PRIMARY KEY,nickname TEXT NOT NULL);');db.exec(schema);
  db.exec(fs.readFileSync(path.join(__dirname,'../api/progres.sql'),'utf8'));
  const network=global.fetch;global.fetch=async(_url,init)=>{
    const {stmt}=JSON.parse(init.body).requests[0],params=stmt.args.map(x=>x.type==='integer'?Number(x.value):x.value);
    const q=db.prepare(stmt.sql);q.setReturnArrays(true);const read=!!q.columns().length;
    const data=read?q.all(...params):[];const changes=read?0:q.run(...params).changes;
    return Response.json({results:[{type:'ok',response:{result:{rows:data.map(r=>r.map(value=>({value:String(value)}))),affected_row_count:changes}}}]});
  };
  const pass='T'.repeat(43),passHash=require('node:crypto').createHash('sha256').update(pass).digest('hex');
  async function post(route,data,secret='1'.repeat(64)){
    const req=new Request('https://api.test/'+route,{method:'POST',headers:{Origin:'https://mohifanudin.github.io',Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(data)});
    const res=await worker.fetch(req,{TURSO_URL:'https://test.local',TURSO_TOKEN:'test',PARK_PASS_SHA256:passHash});return [res.status,await res.json()];
  }
  try{
    assert.equal((await post('pulih',{}))[0],404);
    await post('pemain',{name:'Anak Uji'});const start=await post('dompet',{seed:0});
    assert.equal(start[1].balance,0);const id=crypto.randomUUID(),debit=crypto.randomUUID();
    let w=(await post('dompet',{awards:[[id,99]],rescue:debit}))[1];assert.equal(w.unlocked,false);assert.equal(w.spent,false);
    assert.equal((await post('progres',{wins:[['kata',1]]}))[0],403);
    w=(await post('dompet',{awards:[[id,100]]}))[1];assert.equal(w.lives,4);assert(w.unlocked);
    assert.deepEqual((await post('progres',{wins:[['kata',2]]}))[1].completed,{});
    await post('progres',{wins:[['kata',1],['kata',3],['puzzle',1]]});
    assert.deepEqual((await post('progres',{}))[1].completed,{kata:1,puzzle:1});
    await Promise.all([post('progres',{wins:[['kata',2]]}),post('progres',{wins:[['kata',1],['kata',2]]})]);
    assert.deepEqual((await post('progres',{}))[1].completed,{kata:2,puzzle:1});
    await post('progres',{wins:Array.from({length:8},(_,i)=>['kata',10-i])});
    assert.deepEqual((await post('progres',{}))[1].completed,{kata:10,puzzle:1});
    assert.equal((await post('progres',{wins:[['puzzle',11]]}))[0],400);
    assert.equal((await post('progres',{},'2'.repeat(64)))[0],403);
    assert.equal((await post('progres',{stages:[['sos',2],['puzzle',12]]}))[1].stages.puzzle,10);
    await post('progres',{stages:[['puzzle',12],['puzzle',11],['sos',1]]});
    let stageState=(await post('progres',{}))[1];assert.equal(stageState.stages.puzzle,12);assert.equal(stageState.completed.puzzle,1);
    assert.equal(stageState.stages.sos,1);assert.equal(stageState.completed.sos,0);
    for(let offset=13;offset<=100;offset+=30){
      await post('progres',{stages:Array.from({length:Math.min(30,101-offset)},(_,i)=>['puzzle',offset+i])});
    }
    stageState=(await post('progres',{}))[1];assert.equal(stageState.stages.puzzle,100);assert.equal(stageState.completed.puzzle,10);
    assert.equal((await post('progres',{stages:[['puzzle',101]]}))[0],400);
    const visitor='3'.repeat(64);
    const visit=(route,data)=>post(route,data,visitor);
    await visit('pemain',{name:'Pemain Undangan'});await visit('dompet',{seed:0});
    assert.equal((await visit('progres',{parkEntry:'Z'.repeat(43)}))[0],403);
    assert.equal((await visit('progres',{parkEntry:pass,stages:[['kata',2]]}))[1].stages.kata,undefined);
    assert.equal((await visit('progres',{parkEntry:pass,stages:[['kata',1]]}))[1].stages.kata,1);
    assert.equal((await visit('progres',{}))[0],403);
    const empty=(await visit('dompet',{rescue:crypto.randomUUID(),parkEntry:pass}))[1];
    assert.equal(empty.spent,false);assert.equal(empty.unlocked,false);assert.equal(empty.balance,0);
    await visit('dompet',{awards:[[crypto.randomUUID(),25]]});
    const paid=(await visit('dompet',{rescue:crypto.randomUUID(),parkEntry:pass}))[1];
    assert.equal(paid.spent,true);assert.equal(paid.balance,0);assert.equal(paid.unlocked,false);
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
