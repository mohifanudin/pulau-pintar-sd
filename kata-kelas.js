'use strict';

const kosakataPerKelas=new Map();
function kataMateriKelas(grade){
  if(kosakataPerKelas.has(grade))return kosakataPerKelas.get(grade);
  const words=new Map();
  for(const t of learningTopics){
    if(t.grade!==grade)continue;
    for(const q of t.questions){
      if(q.type!=='single'||q.audio||q.diagram||q.reading)continue;
      const word=q.options[q.answer[0]].toLocaleLowerCase('id').trim();
      if(!/^[a-z]{3,16}$/.test(word)||new Set(word).size<2||words.has(word))continue;
      if(q.prompt.toLowerCase().includes(word)||/huruf kapital|nama teman|pilihan berikut|di bawah ini|dengarkan|perhatikan gambar/i.test(q.prompt))continue;
      words.set(word,{word,subject:t.subject,prompt:q.prompt,level:q.level});
    }
  }
  const bank=Array.from(words.values()).sort((a,b)=>a.level-b.level||a.word.length-b.word.length);
  kosakataPerKelas.set(grade,bank);
  return bank;
}
function kataRondeKelas(grade,rule){
  if(!grade)return null;
  const bank=kataMateriKelas(grade);
  if(bank.length<rule.length)return null;
  const span=Math.min(bank.length,Math.max(rule.length*3,Math.ceil(bank.length/2)));
  const offset=Math.round((bank.length-span)*rule.bank/2);
  const byWord=new Map(bank.slice(offset,offset+span).map(row=>[row.word,row]));
  const chosen=ambilMisi('tebak-kelas-'+grade,Array.from(byWord.keys()),rule.length);
  return chosen.map(word=>{
    const {subject,prompt}=byWord.get(word);
    let letters=shuffle(Array.from(word)).join('');
    if(letters===word)letters=word.slice(1)+word[0];
    return [word,subject+' · '+prompt,'Susun huruf ini: '+Array.from(letters.toUpperCase()).join(' · '),
      'Kata dimulai dengan “'+word.slice(0,2)+'” dan berakhir dengan “'+word.at(-1)+'”.'];
  });
}
