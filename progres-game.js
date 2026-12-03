'use strict';

const progressJobs=new Map(),progressChecked=new Map(),progressMemory=new Map();
function progressKey(p,game,field){return 'pulau-level-v1-'+p.key+'-'+game+'-'+field;}
function readProgress(key){return Math.max(progressMemory.get(key)||0,Number(localRead(key,0))||0);}
function markProgress(key,n){
  if(readProgress(key)>=n)return;
  progressMemory.set(key,n);localWrite(key,n);
}
function legacyCompleted(game,p){
  let n=Math.min(10,readProgress(progressKey(p,game,'cloud')));
  while(n<10&&readProgress(progressKey(p,game,n+1)))n++;
  return n;
}
function completedStages(game,p=walletUser().profile){
  let n=Math.max(legacyCompleted(game,p)*10,Math.min(100,readProgress(progressKey(p,game,'stages-cloud'))));
  while(n<100&&readProgress(progressKey(p,game,'stage-'+(n+1))))n++;
  return n;
}
function completedGame(game,p=walletUser().profile){return Math.floor(completedStages(game,p)/10);}
function stageNumber(level,stage){return (level-1)*10+stage;}
function stageLabel(n){return 'Level '+(Math.floor((n-1)/10)+1)+' · Stage '+((n-1)%10+1);}
function stageHref(id,n){return '#game/'+id+'/'+(Math.floor((n-1)/10)+1)+'/'+((n-1)%10+1);}
function pendingStages(p){
  const pairs=[];
  for(const g of Object.keys(tamanInfo)){
    const start=Math.max(legacyCompleted(g,p)*10,readProgress(progressKey(p,g,'stages-cloud')));
    const end=completedStages(g,p);
    for(let n=start+1;n<=end&&pairs.length<80;n++)pairs.push([g,n]);
  }
  return pairs;
}
function importGameScores(p){
  if(readProgress(progressKey(p,'semua','import')))return;
  const best=gameStorage('scores',{});
  for(const game of Object.keys(tamanInfo)){
    for(let l=1;l<=10&&Number.isFinite(best[game+'/'+l]);l++)markProgress(progressKey(p,game,l),1);
  }
  markProgress(progressKey(p,'semua','import'),1);
}
function pendingWins(p){
  const pairs=[];
  for(const game of Object.keys(tamanInfo)){
    const confirmed=readProgress(progressKey(p,game,'cloud')),last=legacyCompleted(game,p);
    for(let l=confirmed+1;l<=last;l++)pairs.push([game,l]);
  }
  return pairs;
}
function progressStatus(p){
  if(p.key!==walletUser().profile.key)return;
  const pending=pendingWins(p).length+pendingStages(p).length;
  document.querySelectorAll('[data-progress-status]').forEach(el=>el.textContent=pending
    ?'Kemenangan tersimpan di perangkat ini. Menunggu sinkronisasi ke Turso.'
    :progressChecked.get(p.key)?'Progres level tersimpan di Turso.':'Progres terakhir di perangkat ini.');
}
async function syncGameProgress(p,force=false){
  if(progressJobs.has(p.key))return progressJobs.get(p.key);
  if(!force&&!pendingWins(p).length&&!pendingStages(p).length&&Date.now()-(progressChecked.get(p.key)||0)<60000)return;
  const task=(async()=>{
    do{
      const wins=pendingWins(p),stages=wins.length?[]:pendingStages(p),data=await remote(p,'/progres',{wins,stages});
      if(!data.completed||typeof data.completed!=='object')throw Error('Progres belum tersedia.');
      for(const [game,n] of Object.entries(data.completed)){
        if(Object.hasOwn(tamanInfo,game)&&Number.isInteger(n)&&n>=1&&n<=10)markProgress(progressKey(p,game,'cloud'),n);
      }
      for(const [g,n] of Object.entries(data.stages||{})){
        if(Object.hasOwn(tamanInfo,g)&&Number.isInteger(n)&&n>0&&n<=100)markProgress(progressKey(p,g,'stages-cloud'),n);
      }
      if(stages.some(([g,n])=>readProgress(progressKey(p,g,'stages-cloud'))<n))throw Error('Stage menunggu sinkronisasi.');
      if(wins.some(([g,l])=>readProgress(progressKey(p,g,'cloud'))<l))throw Error('Progres menunggu sinkronisasi.');
      progressChecked.set(p.key,Date.now());
    }while(pendingWins(p).length||pendingStages(p).length);
  })();
  progressJobs.set(p.key,task);
  try{await task;}finally{progressJobs.delete(p.key);progressStatus(p);}
}
function recordVictory(game,level,stage){
  const p=walletUser().profile;
  if(stage===undefined)markProgress(progressKey(p,game,level),1);
  else if(stageNumber(level,stage)===completedStages(game,p)+1)markProgress(progressKey(p,game,'stage-'+stageNumber(level,stage)),1);
  syncGameProgress(p).catch(()=>{});
}
globalThis.addEventListener?.('online',()=>{
  const p=walletUser().profile;
  if(pendingWins(p).length||pendingStages(p).length)syncGameProgress(p,true).catch(()=>{});
});
