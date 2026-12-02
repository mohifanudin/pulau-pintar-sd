const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ctx=vm.createContext({document:{addEventListener(){}},localRead:(_,fallback)=>fallback});
for(const [,file] of html.matchAll(/<script defer src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)){
  if(['pemain.js','app.js'].includes(file))continue;
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
}
vm.runInContext('const learningTopics=materialList();const topics=learningTopics.concat(makeMixed(learningTopics));function shuffle(a){return a.slice().reverse();}',ctx);
function inspect(t){
  const id=[t.grade,t.semester,t.subject,t.chapter].join('/');
  const counts=[0,0,0], seen=new Set();
  assert.ok(t.questions.length>=45,id);
  for(const q of t.questions){
    const prompt=q.prompt.normalize('NFC').replace(/\s+/g,' ').trim();
    assert.ok(prompt&&!seen.has(prompt),id+' '+prompt);seen.add(prompt);
    assert.ok([1,2,3].includes(q.level),id);counts[q.level-1]++;
    assert.ok(q.why?.trim(),prompt);
    const choices=q.options.map(x=>x.normalize('NFC').trim());
    assert.ok(choices.length>=2&&choices.every(Boolean)&&new Set(choices).size===choices.length,prompt);
    assert.ok(q.answer.length>0&&q.answer.every(i=>Number.isInteger(i)&&i>=0&&i<choices.length),prompt);
    assert.equal(new Set(q.answer).size,q.answer.length,prompt);
    assert.ok(['single','multi','order'].includes(q.type),prompt);
    if(q.type==='single')assert.equal(q.answer.length,1,prompt);
    if(q.type==='multi')assert.ok(q.answer.length>=2&&q.answer.length<choices.length,prompt);
    if(q.type==='order')assert.equal(q.answer.length,choices.length,prompt);
    if(q.diagram)assert.ok(q.diagram.headers.length>0&&q.diagram.rows.every(r=>r.length===q.diagram.headers.length),prompt);
  }
  assert.ok(counts.every(n=>n>=15),id+' '+counts);
  return counts;
}
test('Semua bab di kedua semester memiliki minimal lima belas soal berbeda per level',()=>{
  const topics=vm.runInContext('learningTopics',ctx),routes=new Set();
  for(const t of topics){
    const counts=inspect(t),slug=ctx.subjectId(t.subject),id=[t.grade,t.semester,slug,t.chapter].join('/');
    assert.ok(!routes.has(id),id);routes.add(id);
    assert.equal(ctx.resolveTopic(id),t,id);
    for(const lv of [1,2,3]){
      const play=ctx.pickRound(t,lv);
      assert.equal(play.length,counts[lv-1],id);
      assert.ok(t.questions[play[0]].misi,id+" diawali soal penalaran");
      assert.equal(new Set(play).size,play.length,id);
      assert.ok(play.every(i=>t.questions[i].level===lv),id);
    }
  }
  for(let g=1;g<=12;g++)for(const s of [1,2])assert.ok(topics.some(t=>t.grade===g&&t.semester===s&&!vm.runInContext('islamSubjects',ctx).includes(t.subject)));
});
test('Setiap ronde campuran mengundi lima belas soal dari beberapa pelajaran',()=>{
  const mixed=vm.runInContext('topics.filter(t=>t.mix)',ctx);
  assert.equal(mixed.length,24);
  for(const t of mixed)for(const lv of [1,2,3]){
    const ids=ctx.pickRound(t,lv);
    assert.equal(ids.length,15);assert.equal(new Set(ids).size,15);
    assert.equal(new Set(ids.map(i=>t.questions[i].prompt)).size,15);
    assert.equal(ctx.roundSize(t,lv),15);
    assert.ok(new Set(ids.map(i=>t.questions[i].skill)).size>=2);
    assert.ok(ids.every(i=>t.questions[i].level===lv));
  }
});
test('Kuis provinsi dan kabupaten/kota memenuhi batas per level untuk setiap kelas dan semester',()=>{
  const regions=vm.runInContext('daerahIndonesia',ctx);
  for(const [p,r] of regions.entries())for(let g=1;g<=12;g++)for(const s of [1,2]){
    inspect(ctx.regionTopic(g,s,p+1));
    for(let i=0;i<r.districts.length;i++)inspect(ctx.districtTopic(g,s,(p+1)*100+i+1));
  }
});
