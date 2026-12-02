'use strict';
const lifePrice=25;
let walletOpening;
function openWallet(){
  if(!globalThis.indexedDB)return Promise.resolve(null);
  if(!walletOpening)walletOpening=new Promise(resolve=>{
    const req=indexedDB.open('pulau-bintang',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('dompet');
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);
  });
  return walletOpening;
}
function legacyStars(){
  const keys=new Set([...Object.keys(records),...Object.keys(bookmarks)]);
  let total=0;
  for(const k of keys){
    const legacy=Number.isInteger(records[k])?Math.max(0,Math.min(5,records[k])):0;
    const lv=bookmarks[k]||{};
    total+=Math.max(legacy,Number(lv[1]?.earned)||0)+(Number(lv[2]?.earned)||0)+(Number(lv[3]?.earned)||0);
  }
  return total;
}
function walletChange(account,action){
  let ok=true;
  if(action?.attempt){
    const before=account.earned[action.attempt]||0;
    if(action.count>before){account.balance+=action.count-before;account.earned[action.attempt]=action.count;}
  }else if(action?.rescue&&!account.used[action.rescue]){
    if(account.balance<lifePrice)ok=false;
    else{account.balance-=lifePrice;account.used[action.rescue]=true;}
  }
  return {ok,balance:account.balance};
}
let localWalletQueue=Promise.resolve();
async function wallet(action){
  const owner=player?.key||'tamu',seed=legacyStars();
  const fresh=()=>({balance:seed,earned:{},used:{}});
  const db=await openWallet();
  if(db){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('dompet','readwrite'),store=tx.objectStore('dompet'),req=store.get(owner);
      let out;
      req.onsuccess=()=>{const a=req.result||fresh();out=walletChange(a,action);if(action||!req.result)store.put(a,owner);};
      tx.oncomplete=()=>resolve(out);
      tx.onerror=tx.onabort=()=>reject(tx.error||new Error('Penyimpanan bintang tertunda.'));
    });
  }
  const change=()=>{
    const k='pulau-v1-wallet-'+owner;
    const a=JSON.parse(localStorage.getItem(k)||'null')||fresh(),res=walletChange(a,action);
    localStorage.setItem(k,JSON.stringify(a));return res;
  };
  if(globalThis.navigator?.locks)return navigator.locks.request('pulau-dompet-'+owner,change);
  const task=localWalletQueue.then(change);localWalletQueue=task.catch(()=>{});return task;
}
function paintWallet(balance){
  document.querySelectorAll('[data-star-balance]').forEach(el=>el.textContent=String(balance));
  document.querySelectorAll('[data-life-count]').forEach(el=>el.textContent=String(Math.floor(balance/lifePrice)));
}
function refreshWallet(){
  const owner=player?.key;wallet().then(x=>{if(owner===player?.key)paintWallet(x.balance);}).catch(()=>{});
}
function creditAnswers(t){
  if(!run?.walletAttempt||run.key!==key(t))return;
  const count=run.answers.reduce((n,a,i)=>n+Number(i>=run.earnFrom&&answerMatches(t.questions[run.order[i]],a)),0);
  const owner=player?.key;wallet({attempt:run.walletAttempt,count}).then(x=>{if(owner===player?.key)paintWallet(x.balance);}).catch(()=>{});
}
function lifeSummary(){
  return '<div class="life-summary">'+clay('bintang')+'<b><span data-star-balance>…</span> bintang</b><span>·</span><b><span data-life-count>…</span> nyawa tersedia</b><small>'+lifePrice+' bintang = 1 nyawa</small><small>Dompet '+esc(player?.name||'tamu')+' di perangkat ini</small></div>';
}
