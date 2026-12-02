const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({document:{addEventListener(){}}});
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const required = /^(simak-manusia|misi-dasar|misi-menengah|bahasa|pancasila|kurikulum|islam-|pai-|arab-|quran-|ruang-islam|kejuruan|matematika-|kasus-smk|latihan-smk|lengkap-|katalog|tantangan)/;
for(const [,file] of html.matchAll(/<script defer src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)){
  if(required.test(file))vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
const topics = vm.runInContext('materialList().filter(t=>islamSubjects.includes(t.subject))',context);
const subjects = vm.runInContext('islamSubjects',context);

test('Tiga pelajaran Islam tersedia untuk 12 kelas dan kedua semester',()=>{
  for(let grade=1;grade<=12;grade++)for(let semester=1;semester<=2;semester++)for(const subject of subjects){
    assert.ok(topics.some(t=>t.grade===grade&&t.semester===semester&&t.subject===subject),[grade,semester,subject].join(' / '));
  }
});

test('Setiap materi memiliki rute unik, sumber, dan minimal 10 soal berbeda per level',()=>{
  const routes=new Set();
  const normalize=text=>text.normalize('NFC').trim().replace(/\s+/g,' ');
  for(const t of topics){
    const id=[t.grade,t.semester,t.subject,t.chapter].join('/');
    assert.ok(!routes.has(id),id);routes.add(id);
    assert.match(t.sourceUrl,/^https:\/\//,id);
    const prompts=new Set();
    for(const lv of [1,2,3]){
      const questions=t.questions.filter(q=>q.level===lv);
      assert.ok(questions.length>=10,id+' level '+lv+' berisi '+questions.length);
      for(const q of questions){
        const prompt=normalize(q.prompt);
        assert.ok(prompt&&!prompts.has(prompt),id+' — '+prompt);prompts.add(prompt);
        assert.ok(q.why.trim()&&q.skill.trim(),prompt);
        assert.ok(q.options.length>=2&&new Set(q.options.map(normalize)).size===q.options.length,prompt);
        assert.ok(q.answer.length&&q.answer.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length),prompt);
        assert.equal(new Set(q.answer).size,q.answer.length,prompt);
        assert.ok(['single','multi','order'].includes(q.type),prompt);
        if(q.type==='single')assert.equal(q.answer.length,1,prompt);
        if(q.type==='multi')assert.ok(q.answer.length>=2&&q.answer.length<q.options.length,prompt);
        if(q.type==='order')assert.equal(q.answer.length,q.options.length,prompt);
      }
    }
  }
});
