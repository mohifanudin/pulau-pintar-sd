'use strict';

const progressJobs=new Map(),progressChecked=new Map(),progressMemory=new Map();
function progressKey(p,game,field){return 'pulau-level-v1-'+p.key+'-'+game+'-'+field;}
function readProgress(key){return Math.max(progressMemory.get(key)||0,Number(localRead(key,0))||0);}
function markProgress(key,n){
  if(readProgress(key)>=n)return;
  progressMemory.set(key,n);localWrite(key,n);
}
function completedGame(game,p=walletUser().profile){
  let n=Math.min(10,readProgress(progressKey(p,game,'cloud')));
  while(n<10&&readProgress(progressKey(p,game,n+1)))n++;
  return n;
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
    const confirmed=readProgress(progressKey(p,game,'cloud')),last=completedGame(game,p);
    for(let l=confirmed+1;l<=last;l++)pairs.push([game,l]);
  }
  return pairs;
}
function progressStatus(p){
  if(p.key!==walletUser().profile.key)return;
  const pending=pendingWins(p).length;
  document.querySelectorAll('[data-progress-status]').forEach(el=>el.textContent=pending
    ?'Kemenangan tersimpan di perangkat ini. Menunggu sinkronisasi ke Turso.'
    :progressChecked.get(p.key)?'Progres level tersimpan di Turso.':'Progres terakhir di perangkat ini.');
}
async function syncGameProgress(p,force=false){
  if(progressJobs.has(p.key))return progressJobs.get(p.key);
  if(!force&&!pendingWins(p).length&&Date.now()-(progressChecked.get(p.key)||0)<60000)return;
  const task=(async()=>{
    do{
      const wins=pendingWins(p),data=await remote(p,'/progres',{wins});
      if(!data.completed||typeof data.completed!=='object')throw Error('Progres belum tersedia.');
      for(const [game,n] of Object.entries(data.completed)){
        if(Object.hasOwn(tamanInfo,game)&&Number.isInteger(n)&&n>=1&&n<=10)markProgress(progressKey(p,game,'cloud'),n);
      }
      if(wins.some(([g,l])=>readProgress(progressKey(p,g,'cloud'))<l))throw Error('Progres menunggu sinkronisasi.');
      progressChecked.set(p.key,Date.now());
    }while(pendingWins(p).length);
  })();
  progressJobs.set(p.key,task);
  try{await task;}finally{progressJobs.delete(p.key);progressStatus(p);}
}
function recordVictory(game,level){
  const p=walletUser().profile;
  markProgress(progressKey(p,game,level),1);
  syncGameProgress(p).catch(()=>{});
}
globalThis.addEventListener?.('online',()=>{
  const p=walletUser().profile;
  if(pendingWins(p).length)syncGameProgress(p,true).catch(()=>{});
});
