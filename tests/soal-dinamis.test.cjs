const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const ctx=vm.createContext({document:{addEventListener(){}},localRead:(_,v)=>v});
for(const [,file] of read('index.html').matchAll(/<script defer src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)){
  if(!['app.js','pemain.js'].includes(file))vm.runInContext(read(file),ctx,{filename:file});
}
vm.runInContext(`
  const materials=materialList(), mixed=makeMixed(materials);
  let run=null,player=null,selectedLevel=1,nextId=0,saved='';
  const crypto={randomUUID:()=>String(++nextId)},location={};
  function shuffle(a){return a.slice().reverse();}
  function key(t){return [t.grade,t.semester,t.subject,t.chapter].join('/');}
  function save(store,id,value){saved=JSON.stringify(value);}
  function play(){} function route(r,t){return '#'+r+'/'+key(t);}
`,ctx);
const topics=vm.runInContext('materials',ctx),mixed=vm.runInContext('mixed',ctx);
test('Tebak Kata mengambil petunjuk dan jawaban dari kelas aktif untuk 120 kombinasi kelas dan level',()=>{
  vm.runInContext('const learningTopics=materials;',ctx);
  const pick=vm.runInContext('(g,l)=>kataRondeKelas(g,gameRule("kata",l))',ctx);
  for(let g=1;g<=12;g++){
    const clues=new Set(topics.filter(t=>t.grade===g).flatMap(t=>t.questions.map(q=>t.subject+' · '+q.prompt)));
    for(let l=1;l<=10;l++){
      const cards=pick(g,l);assert(cards.length>=3);
      assert.equal(new Set(cards.map(row=>row[0])).size,cards.length);
      for(const [word,clue,scramble] of cards){
        assert(clues.has(clue));
        const letters=scramble.split(': ')[1].toLowerCase().split(' · ');
        assert.equal(letters.sort().join(''),[...word].sort().join(''));
      }
    }
  }
});
function validate(t,ids,items,lv){
  const seen=new Set();
  items.forEach((q,i)=>{
    const base=t.questions[ids[i]];
    assert.equal(q.level,lv);
    assert.equal(q.type,base.type);
    assert.equal(q.options.length,base.options.length);
    assert.deepEqual(Array.from(q.answer),Array.from(base.answer));
    assert.equal(new Set(q.options).size,q.options.length);
    assert.ok(q.why&&q.prompt&&!seen.has(q.prompt));seen.add(q.prompt);
    if(base.audio||base.reading||base.diagram)assert.equal(q,base);
  });
}
test('24 kelas-semester: 15 soal campuran, termasuk numerasi yang berubah pada tiga level',()=>{
  assert.equal(mixed.length,24);
  for(const t of mixed)for(const lv of [1,2,3]){
    const order=ctx.pickRound(t,lv);
    const first=ctx.soalDinamis.prepare(t,order,lv,'first');
    const replay=ctx.soalDinamis.prepare(t,order,lv,'first');
    const next=ctx.soalDinamis.prepare(t,order,lv,'second',first);
    assert.equal(first.length,15);validate(t,order,first,lv);validate(t,order,next,lv);
    assert.equal(JSON.stringify(first),JSON.stringify(replay));
    const math=qs=>qs.filter(q=>q.dynamic&&q.skill==='Matematika').map(q=>q.prompt);
    assert.ok(math(first).length>=2,t.grade+'/'+t.semester+' level '+lv);
    assert.ok(math(next).every(p=>!math(first).includes(p)));
  }
});
test('Bab asli, media, tipe, dan kunci sumber terjaga setelah pembuatan ronde',()=>{
  let math=0,other=0,generatedOther=0;
  for(const t of topics)for(const lv of [1,2,3]){
    const order=ctx.pickRound(t,lv),orig=t.questions.map(q=>q.prompt),items=ctx.soalDinamis.prepare(t,order,lv,'coverage');
    validate(t,order,items,lv);
    assert.deepEqual(t.questions.map(q=>q.prompt),orig);
    if(t.subject==='Matematika'){
      math++;
      assert.ok(items.filter(q=>q.dynamic).length>=2,t.title);
    }else{
      other++;
      if(items.some(q=>q.dynamic))generatedOther++;
    }
  }
  assert.ok(math>=40*3);assert.equal(generatedOther,other);
});
test('Perhitungan numerasi SD dan SMA memberi hasil tepat pada 40 percobaan',()=>{
  for(const [title,grade,lv,solve] of [
    ['Bilangan sampai 10',1,1,([n,t])=>n-t],
    ['Fungsi kuadrat',10,2,([b])=>b/2],
    ['Komposisi fungsi',11,3,([y,k,m])=>y/m-k]
  ]){
    const anchor={type:'single',level:lv,prompt:'Uji',skill:'Numerasi',options:['A','B','C'],answer:[2],why:'Uji'};
    const topic={subject:'Matematika',grade,title,questions:[anchor]};
    for(let i=0;i<40;i++){
      const [q]=ctx.soalDinamis.prepare(topic,[0],lv,'formula'+i);
      const nums=Array.from(q.prompt.matchAll(/\d+/g),m=>Number(m[0]));
      assert.equal(Number(q.options[q.answer[0]]),solve(nums),q.prompt);
    }
  }
});
test('Snapshot bertahan setelah muat ulang dan perubahan bank; sesi v2 tetap dapat dinilai',()=>{
  const t=topics.find(t=>t.subject==='Matematika'&&t.grade===3);ctx.t=t;
  ctx.start(t,2);
  assert.ok(ctx.validRun(t));
  const oldSaved=vm.runInContext('saved',ctx),first=vm.runInContext('run.questions',ctx);
  vm.runInContext('run=JSON.parse(saved);run.answers=run.questions.map(q=>q.answer.slice())',ctx);
  const reordered={...t,questions:[]};
  assert.ok(ctx.validRun(reordered));assert.equal(ctx.performanceFor(reordered).points,100);
  for(let i=0;i<first.length;i++)assert.equal(ctx.questionForRound(reordered,i).prompt,first[i].prompt);
  vm.runInContext('run.questions[0].answer=[999]',ctx);assert.equal(ctx.validRun(t),false);
  ctx.original=oldSaved;
  vm.runInContext('run=JSON.parse(original);run.version=2;delete run.questions;run.answers=run.order.map(i=>t.questions[i].answer.slice())',ctx);
  assert.ok(ctx.validRun(t));assert.equal(ctx.performanceFor(t).points,100);
  assert.equal(ctx.questionForRound(t,0),t.questions[vm.runInContext('run.order[0]',ctx)]);
});
