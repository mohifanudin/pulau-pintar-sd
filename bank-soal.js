'use strict';

const bankRoundCount=10;
const bankDeckMemory=new Map();
let bankLoadSerial=0,bankCache;
function bankSlug(p){return 'bank-'+p.slug.replaceAll('_','-');}
function bankTopic(p){
  return {bank:p,grade:p.grade,semester:1,chapter:1,subject:p.title,title:'Bank soal '+p.title};
}
function bankResolve(g,sem,sub,num){
  if(sem!=='1'||num!=='1')return null;
  const p=globalThis.BANK_PACKS?.find(p=>String(p.grade)===g&&bankSlug(p)===sub);
  return p?bankTopic(p):null;
}
function bankLibrary(){
  const packs=BANK_PACKS.filter(p=>p.grade===grade);
  const tiles=packs.map(p=>{
    const [art,tint]=artFor(p.title);
    return '<a class="course tone-'+tint+'" href="'+route('bab',bankTopic(p))+'"><span class="course-icon">'+clay(art)+'</span><span><b>'+esc(p.title)+'</b><small>'+p.count.toLocaleString('id-ID')+' soal · 3 level</small></span>'+icon('right')+'</a>';
  }).join('');
  main.innerHTML='<div class="inner">'+back('#belajar','Ruang belajar')+'<section class="sheet bank-library"><div class="catalog-top"><div><p class="context">Kelas '+grade+' · Lintas semester</p><h1>Bank soal acak</h1></div>'+gradeSelect()+'</div><p>Pilih pelajaran dan levelmu. Setiap ronde berisi 10 soal dengan beberapa cara menjawab.</p><div class="course-grid">'+tiles+'</div></section></div>';
}
function bankRelated(title){
  const clean=s=>s.toLocaleLowerCase('id').replace(/\([^)]*\)|[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
  const p=BANK_PACKS.find(p=>p.grade===grade&&clean(p.title)===clean(title));
  return p?'<div class="actions">'+btn('Latihan acak '+esc(title),route('bab',bankTopic(p)),true)+'</div>':'';
}
function bankChapter(t){
  const scores=levelRecords(t);
  const descriptions=['Pilih jawaban, jodohkan pasangan, dan isi jawaban singkat.','Periksa beberapa pilihan dan tentukan pernyataan yang benar.','Hubungkan jawaban dengan alasan, uji klaim, dan jelaskan pemikiranmu.'];
  const resume=validRun(t)&&!run.done;
  main.innerHTML='<div class="inner">'+back('#bank-soal','Pilih pelajaran')+'<section class="sheet"><p class="context">Kelas '+t.grade+' · Lintas semester</p><h1>'+esc(t.subject)+'</h1><p>Bank soal acak · '+t.bank.count.toLocaleString('id-ID')+' soal</p><h2 class="choose-title">Pilih level tantangan</h2><div class="level-grid">'+levels.map((l,i)=>'<button class="level-option" data-level="'+(i+1)+'" aria-pressed="'+(selectedLevel===i+1)+'">'+clay(['biologi','roket','bintang'][i],'level-toy')+'<b>Level '+(i+1)+' · '+l.name+'</b><span>'+descriptions[i]+'</span><small>10 soal · '+roundMinutes(i+1,10)+' menit</small>'+(scores[i+1]?'<small>Rekor '+scores[i+1].points+'/100</small>':'')+'</button>').join('')+'</div><p class="round-info">Jawaban yang bisa diperiksa otomatis menghasilkan bintang. Untuk soal uraian terbuka, tulis jawabanmu lalu bandingkan dengan contoh dan pembahasannya.</p><div class="actions">'+(resume?btn('Lanjutkan kuis · '+levels[run.level-1].name,route('kuis',t),true):'')+'<button class="bigbtn" data-start="'+selectedLevel+'">Mulai kuis baru · '+levels[selectedLevel-1].name+'</button></div><p data-bank-status role="status"></p></section></div>';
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
function bankDraw(pack,data,level){
  const pool=data.rows.flatMap((row,i)=>bankLevel(data.strings[row[2]])===level?[i]:[]);
  if(pool.length<bankRoundCount)throw Error('Paket belum lengkap.');
  const storageKey='bank-deck-'+pack.url+'-'+level;
  const saved=read('localStorage',storageKey,bankDeckMemory.get(storageKey));
  const allowed=new Set(pool);
  let remaining=Array.isArray(saved?.remaining)&&saved.remaining.every(i=>allowed.has(i))&&new Set(saved.remaining).size===saved.remaining.length?saved.remaining.slice():[];
  const order=[];
  while(order.length<bankRoundCount){
    if(!remaining.length)remaining=bankCycle(data,pool,new Set([...(saved?.previous||[]),...order]));
    order.push(...remaining.splice(0,bankRoundCount-order.length));
  }
  const state={remaining,previous:order};
  bankDeckMemory.set(storageKey,state);save('localStorage',storageKey,state);
  return order;
}
async function bankStart(t,level){
  const serial=++bankLoadSerial,from=location.hash,owner=player?.key;
  const current=()=>serial===bankLoadSerial&&location.hash===from&&owner===player?.key;
  const button=main.querySelector('[data-start]');
  if(button){button.disabled=true;button.textContent='Menyiapkan soal…';}
  try{
    if(bankCache?.url!==t.bank.url){
      const response=await fetch(t.bank.url);
      if(!response.ok)throw Error('Paket belum termuat.');
      const data=await response.json();
      if(!current())return;
      if(data.rows?.length!==t.bank.count||!Array.isArray(data.strings))throw Error('Paket belum lengkap.');
      bankCache={url:t.bank.url,data};
    }
    const data=bankCache.data;
    const begin=()=>{
      if(!current()||!main.contains(button))return;
      const order=bankDraw(t.bank,data,level);
      const questions=order.map(i=>{
        const record=bankDecode(data,data.rows[i]), q=bankQuestion(record);
        const type=q.manual?'written':q.fields?'fields':q.correct.length===1?'single':'multi';
        return {id:record.id,level,type,prompt:q.prompt,skill:record.type,options:q.options||[],answer:q.correct||[],fields:q.fields,model:q.model,why:q.explanation};
      });
      beginRound(t,level,order,questions,crypto.randomUUID());
    };
    if(navigator.locks)await navigator.locks.request('bank-round-'+t.bank.url+'-'+level,begin);else begin();
  }catch(error){
    if(current()&&main.contains(button)){
      button.disabled=false;button.textContent='Coba muat lagi';
      let note=main.querySelector('[data-bank-status]');
      if(!note){note=document.createElement('p');note.setAttribute('role','status');button.after(note);}
      note.textContent='Soal belum bisa dibuka. Periksa koneksi, lalu coba lagi.';
      console.error('Paket soal gagal dibuka',error);
    }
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
  if(!e.target.matches?.('[data-bank-field]')||!activeTopic?.bank||!run||run.done||run.answers[run.index])return;
  const controls=Array.from(main.querySelectorAll('[data-bank-field]'));
  const q=run.questions[run.index];
  run.draft=Array(q.type==='written'?1:q.fields.length).fill('');
  for(const input of controls)if(input.type!=='radio'||input.checked)run.draft[Number(input.dataset.bankField)]=input.value;
  main.querySelector('[data-bank-send]').disabled=!run.draft.every(v=>v.trim());
  persistRun();
}
document.addEventListener('input',bankDraft);
document.addEventListener('change',bankDraft);
