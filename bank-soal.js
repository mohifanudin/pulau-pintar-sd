'use strict';

const bankRoundCount=10;
const bankDeckMemory=new Map();
let bankLoadSerial=0;
function bankSlug(p){return 'bank-'+p.slug.replaceAll('_','-');}
function bankTopic(p){
  return {bank:p,grade:p.grade,semester:1,chapter:1,subject:p.title,title:'Bank soal '+p.title};
}
function bankResolve(g,sem,sub,num){
  if(sem!=='1'||num!=='1')return null;
  const p=globalThis.BANK_PACKS?.find(p=>String(p.grade)===g&&bankSlug(p)===sub);
  return p?bankTopic(p):null;
}
const uploadSubjects=new Map();
function uploadTitles(pack){
  const plain=pack.title.replace(/\s*\([^)]*\)\s*$/,'').trim();
  if(pack.slug==='pjok')return [pack.grade<=6?'PJOK':plain];
  if(pack.slug==='sunda'&&pack.grade<=6)return ['Muatan Lokal'];
  if(pack.slug==='ipas')return ['IPAS'];
  if(pack.grade===10){
    if(['physics','chem','bio'].includes(pack.slug))return ['Ilmu Pengetahuan Alam'];
    if(['econ','socio','geo','history'].includes(pack.slug))return ['Ilmu Pengetahuan Sosial'];
    if(pack.slug.startsWith('prak_'))return [plain.replace('Prakarya ','Prakarya · ')];
  }
  if(pack.slug==='pkwu')return ['Budi Daya','Kerajinan','Pengolahan','Rekayasa'].map(s=>'Prakarya dan Kewirausahaan · '+s);
  return [plain];
}
function integrateUploads(catalog){
  const result=[...catalog];
  for(const pack of BANK_PACKS){
    for(const subject of uploadTitles(pack)){
      const id=pack.grade+'/'+subject;
      if(!uploadSubjects.has(id))uploadSubjects.set(id,[]);
      uploadSubjects.get(id).push(pack);
      for(const semester of [1,2]){
        if(result.some(t=>t.grade===pack.grade&&t.semester===semester&&t.subject===subject))continue;
        result.push({grade:pack.grade,subject,semester,chapter:1,title:'Latihan '+subject,optional:true,uploadOnly:true,
          summary:'Latihan '+subject+' kelas '+pack.grade+' mencakup topik lintas semester.',skills:['Memahami kasus','Menjelaskan alasan'],questions:[]});
      }
    }
  }
  for(const t of result){
    if(!t.mix)t.uploads=uploadSubjects.get(t.grade+'/'+t.subject);
    else t.uploads=[...new Set(t.skills.flatMap(s=>uploadSubjects.get(t.grade+'/'+s)||[]))];
  }
  return result;
}
function subjectQuestionCount(items){
  const packs=new Set(items.flatMap(t=>t.uploads||[]));
  return items.reduce((n,t)=>n+t.questions.length,0)+[...packs].reduce((n,p)=>n+p.count,0);
}
function legacySubjectLink(pack){
  return '#materi/'+pack.grade+'/'+semester+'/'+subjectId(uploadTitles(pack)[0]);
}
function chapterQuestionText(t){
  if(!t.uploads?.length)return t.questions.length+' soal';
  const total=t.uploads.reduce((n,p)=>n+p.count,0).toLocaleString('id-ID');
  return (t.uploadOnly?'':t.questions.length+' soal materi · ')+total+' soal pengayaan lintas semester';
}
const topicNoise=new Set(['dan','atau','yang','dalam','dengan','untuk','dari','pada','soal','kasus','materi','secara','memahami','menjelaskan','sederhana','membaca','informasi','mengenal','tepat','menganalisis','kalimat','tingkat']);
function topicTerms(text){
  return text.toLowerCase().normalize('NFKC').split(/[^\p{L}\p{N}]+/u).filter(s=>s.length>=3&&!topicNoise.has(s));
}
function topicScore(label,terms){
  return topicTerms(label).reduce((n,word)=>n+Number(terms.has(word)),0);
}

function bankDecode(data,row){
  const names=['id','type','difficulty','topic','prompt','key','explanation'];
  return Object.fromEntries(row.map((value,i)=>[names[i],Array.isArray(value)?value.map(n=>data.strings[n]).join('\n'):data.strings[value]]));
}
function bankLevel(label){
  return /^Dasar/i.test(label)?1:/^Menengah$/i.test(label)?2:3;
}
function bankCycle(data,pool,avoid){
  const groups=new Map();
  for(const i of pool){
    const type=data.rows[i][1];
    if(!groups.has(type))groups.set(type,[]);
    groups.get(type).push(i);
  }
  const buckets=Array.from(groups.values(),group=>shuffle(group));
  const order=[];
  while(buckets.some(b=>b.length)){
    for(const bucket of shuffle(buckets))if(bucket.length)order.push(bucket.pop());
  }
  // Keep the last round out of the first draw when a new cycle begins.
  const first=order.filter(i=>!avoid.has(i)).slice(0,bankRoundCount);
  const leading=new Set(first);
  return first.concat(order.filter(i=>!leading.has(i)));
}
function bankDraw(pack,data,level,count=bankRoundCount,terms=null){
  const pool=data.rows.flatMap((row,i)=>bankLevel(data.strings[row[2]])===level?[i]:[]);
  if(pool.length<bankRoundCount)throw Error('Paket belum lengkap.');
  const storageKey='bank-deck-'+pack.url+'-'+level;
  const saved=read('localStorage',storageKey,bankDeckMemory.get(storageKey));
  const allowed=new Set(pool);
  let remaining=Array.isArray(saved?.remaining)&&saved.remaining.every(i=>allowed.has(i))&&new Set(saved.remaining).size===saved.remaining.length?saved.remaining.slice():[];
  const order=[];
  while(order.length<count){
    if(!remaining.length)remaining=bankCycle(data,pool,new Set([...(saved?.previous||[]),...order]));
    const take=Math.min(remaining.length,count-order.length);
    // Draw a general review question as well as cases sharing the chapter's vocabulary.
    const avoided=new Set([...(saved?.previous||[]),...order]);
    for(let k=0;k<take;k++){
      let best=-1,at=0;
      for(let i=0;i<remaining.length;i++){
        const row=remaining[i];
        if(avoided.has(row))continue;
        const score=terms&&order.length%3!==2?topicScore(data.strings[data.rows[row][3]],terms):0;
        if(score>best){at=i;best=score;}
        if(!terms||order.length%3===2||score>=3)break;
      }
      order.push(remaining.splice(at,1)[0]);
    }
  }
  const state={remaining,previous:order};
  bankDeckMemory.set(storageKey,state);save('localStorage',storageKey,state);
  return order;
}
const packCache=new Map();
async function loadQuestionPack(p){
  if(packCache.has(p.url))return packCache.get(p.url);
  const response=await fetch(p.url);
  if(!response.ok)throw Error('Paket belum termuat.');
  const data=await response.json();
  if(data.rows?.length!==p.count||!Array.isArray(data.strings))throw Error('Paket belum lengkap.');
  if(packCache.size>=8)packCache.delete(packCache.keys().next().value);
  packCache.set(p.url,data);
  return data;
}
function prepareImported(record,level){
  const q=bankQuestion(record);
  const type=q.manual?'written':q.fields?'fields':q.correct.length===1?'single':'multi';
  return {id:record.id,imported:true,level,type,prompt:q.prompt,skill:record.type,options:q.options||[],answer:q.correct||[],fields:q.fields,model:q.model,why:q.explanation};
}
function planImported(t,questions){
  const groups=new Map(),slots=[];
  if(t.uploadOnly){
    for(let i=0;i<bankRoundCount;i++)slots.push(i);
  }else{
    // Keep the opening reasoning problem and preserve listening and visual activities.
    const eligible=questions.map((q,i)=>({q,i})).filter(({q,i})=>i>0&&!q.audio&&!q.reading&&!q.diagram&&
      (!t.mix||uploadSubjects.has(t.grade+'/'+q.skill)));
    const count=Math.min(eligible.length,Math.max(1,Math.floor(questions.length/3)));
    for(let n=0;n<count;n++){
      const lo=Math.floor(n*eligible.length/count),hi=Math.floor((n+1)*eligible.length/count);
      slots.push(eligible[lo+Math.floor(Math.random()*(hi-lo))].i);
    }
  }
  const decks=new Map();
  for(const i of slots){
    const subject=t.mix?questions[i].skill:t.subject;
    let deck=decks.get(subject);
    if(!deck?.length){deck=shuffle(uploadSubjects.get(t.grade+'/'+subject));decks.set(subject,deck);}
    const pack=deck.pop();
    if(!groups.has(pack))groups.set(pack,[]);
    groups.get(pack).push(i);
  }
  return groups;
}
async function integratedStart(t,level,order,questions,attemptId){
  const groups=planImported(t,questions);
  if(!groups.size){beginRound(t,level,order,questions,attemptId);return;}
  const serial=++bankLoadSerial,from=location.hash,owner=player?.key;
  const button=main.querySelector('[data-start]');
  const current=()=>serial===bankLoadSerial&&location.hash===from&&owner===player?.key&&main.contains(button);
  button.disabled=true;button.textContent='Menyiapkan soal…';
  try{
    const job=await Promise.all(Array.from(groups,async([pack,slots])=>({pack,slots,data:await loadQuestionPack(pack)})));
    const begin=()=>{
      if(!current())return;
      const terms=new Set(topicTerms([t.title,...t.skills,...(t.submaterials||[]).map(m=>m.title)].join(' ')));
      for(const {pack,slots,data} of job){
        const ids=bankDraw(pack,data,level,slots.length,t.mix||t.uploadOnly?null:terms);
        slots.forEach((slot,j)=>{
          const r=bankDecode(data,data.rows[ids[j]]);
          questions[slot]={...prepareImported(r,level),enrichment:pack.title+' · '+r.topic.split(';').join(' dan')};
        });
      }
      beginRound(t,level,order,questions,attemptId);
    };
    if(navigator.locks)await navigator.locks.request('pulau-undian-soal',begin);else begin();
  }catch(error){
    if(!current())return;
    button.disabled=false;button.textContent='Coba muat lagi';
    let note=main.querySelector('[data-bank-status]');
    if(!note){note=document.createElement('p');note.dataset.bankStatus='';note.setAttribute('role','status');button.after(note);}
    note.textContent='Sebagian soal belum termuat. Periksa koneksi dan coba lagi.';
  }
}

function bankNormalize(value){
  return String(value).normalize('NFKC').toLocaleLowerCase('id').trim().replace(/\s+/g,' ');
}
function bankFieldMatches(field,value){
  if(field.options)return value===String(field.correct);
  return field.accepted.some(a=>bankNormalize(a)===bankNormalize(value));
}
function bankFieldValues(q,answers){
  if(!answers)return 'Belum dijawab';
  if(q.type==='written')return answers[0];
  return q.fields.map((f,i)=>f.label+' — '+(f.options?f.options[Number(answers[i])]:answers[i])).join('\n');
}
function bankFieldKey(q){return q.fields.map(f=>f.label+' — '+(f.options?f.options[f.correct]:f.accepted[0])).join('\n');}
function bankResponse(t,q){
  const answered=run.answers[run.index],values=answered||run.draft,manual=q.type==='written';
  const fields=manual?[{label:'Jawaban dan alasanmu'}]:q.fields;
  const disabled=answered?' disabled':'';
  const inputs=fields.map((f,i)=>{
    const text=values[i]??'',id='bank-isian-'+i;
    const attrs=' id="'+id+'" data-bank-field="'+i+'" '+disabled;
    let control;
    if(f.options?.some(o=>o.length>40)){
      const choices=f.options.map((o,n)=>'<label class="bank-radio"><input type="radio" data-bank-field="'+i+'" name="'+id+'" value="'+n+'" '+(text===String(n)?'checked':'')+disabled+'><span>'+quizText(o)+'</span></label>').join('');
      return '<fieldset class="bank-field bank-choices"><legend>'+quizText(f.label)+'</legend>'+choices+'</fieldset>';
    }
    if(f.options)control='<select'+attrs+'><option value="">Pilih jawaban</option>'+f.options.map((o,n)=>'<option value="'+n+'" '+(text===String(n)?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>';
    else if(manual)control='<textarea'+attrs+' rows="4" maxlength="3000">'+esc(text)+'</textarea>';
    else control='<input'+attrs+' type="text" autocomplete="off" maxlength="500" value="'+esc(text)+'">';
    return '<label class="bank-field" for="'+id+'"><b>'+quizText(f.label)+'</b>'+control+'</label>';
  }).join('');
  const ready=fields.every((_,i)=>String(values[i]??'').trim());
  if(!answered)return inputs+'<div class="actions"><button class="bigbtn" data-bank-send '+(ready?'':'disabled')+'>'+(manual?'Bandingkan dengan contoh':'Kirim jawaban')+'</button></div>';
  const correct=!manual&&answerMatches(q,answered);
  return inputs+'<div class="feedback '+(correct?'':'try')+'" role="status"><strong>'+(manual?'Bandingkan dengan jawabanmu':correct?'Betul! Satu bintang untukmu.':'Pelajari jawaban berikut')+'</strong><p class="bank-lines">'+quizText(manual?q.model:bankFieldKey(q))+'</p><p class="bank-lines">'+quizText(q.why)+'</p></div><div class="actions"><button class="bigbtn" data-next>'+(run.index===run.order.length-1?'Lihat hasil akhir':'Soal berikutnya')+'</button></div>';
}
function bankDraft(e){
  if(!e.target.matches?.('[data-bank-field]')||!activeTopic||!run||run.done||run.answers[run.index])return;
  const controls=Array.from(main.querySelectorAll('[data-bank-field]'));
  const q=run.questions[run.index];
  run.draft=Array(q.type==='written'?1:q.fields.length).fill('');
  for(const input of controls)if(input.type!=='radio'||input.checked)run.draft[Number(input.dataset.bankField)]=input.value;
  main.querySelector('[data-bank-send]').disabled=!run.draft.every(v=>v.trim());
  persistRun();
}
document.addEventListener('input',bankDraft);
document.addEventListener('change',bankDraft);
