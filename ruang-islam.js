'use strict';

const islamSubjects = ['Pendidikan Agama Islam dan Budi Pekerti','Bahasa Arab','Al-Qur’an dan Hadis'];
const sdStudyTitles = [
  ['Basmalah, rukun iman, dan rukun Islam','Kasih sayang, hidup bersih, dan kisah Nabi Adam'],
  ['Salat, perilaku terpuji, dan kisah Nabi Nuh','Kejujuran, iman kepada malaikat, dan zikir'],
  ['Puasa Ramadan, Asmaulhusna, dan keteladanan Nabi','Hadis, kitab-kitab Allah, dan salat sunah'],
  ['Ta’aruf, usia balig, dan perjalanan hijrah','Silaturahmi, sifat rasul, dan persaudaraan di Madinah'],
  ['Amanah, kepedulian, dan keteladanan Rasulullah','Sedekah, persaudaraan, haji, dan kurban'],
  ['Memaafkan, halal dan haram, serta kepemimpinan','Khalifah di bumi, ketetapan Allah, dan puasa sunah']
];

function extendIslamTopic(topic){
  const key = topic.grade+'/'+topic.semester;
  let addition, study = {};
  if(topic.subject===islamSubjects[0]){
    const sd = globalThis.bahanPaiSD?.[key];
    if(sd){
      addition=sd.questions;
      study={title:sdStudyTitles[topic.grade-1][topic.semester-1],
        submaterials:[...(topic.submaterials||[]),...sd.concepts.filter(c=>!(topic.submaterials||[]).some(old=>old.title===c.title))]};
    }else {
      const id=key+'/'+topic.chapter;
      addition=globalThis.tambahanPaiMenengah?.[id];
      study=globalThis.rujukanPaiMenengah?.[id]||{};
    }
  }else if(topic.subject==='Bahasa Arab') addition=globalThis.tambahanArabLama?.[key];
  if(!addition?.length)return topic;
  return {...topic,...study,questions:[...topic.questions,...addition],
    skills:[...new Set([...topic.skills,...addition.map(q=>q.skill)])]};
}

function islamPage(){
  const chapters=learningTopics.filter(t=>t.grade===grade&&t.semester===semester);
  const groups=islamSubjects.map(subject=>{
    const rows=chapters.filter(t=>t.subject===subject).sort((a,b)=>a.chapter-b.chapter);
    return '<section class="islam-course"><h2>'+esc(subject)+'</h2>'+rows.map(t=>{
      return '<a class="book-row" href="'+route('bab',t)+'"><span><b>'+quizText(t.title)+'</b></span><span aria-hidden="true">›</span></a>';
    }).join('')+'</section>';
  });
  main.innerHTML='<div class="inner">'+back('#belajar','Semua pelajaran')+'<section class="sheet"><h1>Ruang belajar Islam</h1><p class="intro">Pilih kelas dan semester.</p>'+
    '<div class="library-controls">'+gradeSelect()+switcher('semester',[1,2],semester,'Semester')+'</div>'+groups.join('')+
    '<p class="source-links"><a href="https://quran.kemenag.go.id/" target="_blank" rel="noopener">Qur’an Kemenag</a></p></section></div>';
}

// Keep runs of Arabic together inside Indonesian sentences, including vowel marks.
function quizText(value){
  return esc(value).replace(/[\p{Script=Arabic}\u064b-\u065f\u0670\u06d6-\u06ed]+(?:[ \u00a0]+[\p{Script=Arabic}\u064b-\u065f\u0670\u06d6-\u06ed]+)*/gu,
    run=>'<bdi lang="ar" dir="rtl">'+run+'</bdi>');
}
