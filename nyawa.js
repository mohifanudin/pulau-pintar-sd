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
const parkThreshold=100;
let localWalletQueue=Promise.resolve(), guestProfile;
const walletWork=new Map(),walletTimers=new Map(),walletCache=new Map(),retryAfter=new Map();
function walletUser(){
  if(player)return {profile:player,owner:player.key};
  if(!guestProfile){
    let key=localRead('pulau-tamu-cloud-v1',null);
    if(!key){key=nameKey();localWrite('pulau-tamu-cloud-v1',key);}
    guestProfile={name:'Pemain Tamu',key,guest:true};
  }
  return {profile:guestProfile,owner:'tamu'};
}
async function walletStore(user,fn){
  const db=await openWallet(),owner=user.owner;
  const update=(saved)=>{
    const account=saved||{balance:user.seed||0,earned:{},used:{}};
    if(!account.cloud)account.cloud={seed:account.balance,pending:{},base:{...account.earned},synced:false,
      balance:account.balance,unlocked:false,revision:-1,checked:0};
    return {value:fn(account,account.cloud),account};
  };
  if(db)return new Promise((resolve,reject)=>{
    const tx=db.transaction('dompet','readwrite'),store=tx.objectStore('dompet'),req=store.get(owner);let value;
    req.onsuccess=()=>{const res=update(req.result);value=res.value;store.put(res.account,owner);};
    tx.oncomplete=()=>resolve(value);tx.onerror=tx.onabort=()=>reject(tx.error||Error('Penyimpanan tertunda.'));
  });
  const change=()=>{
    const k='pulau-v1-wallet-'+owner,res=update(JSON.parse(localStorage.getItem(k)||'null'));
    localStorage.setItem(k,JSON.stringify(res.account));return res.value;
  };
  if(globalThis.navigator?.locks)return navigator.locks.request('pulau-dompet-'+owner,change);
  const task=localWalletQueue.then(change);localWalletQueue=task.catch(()=>{});return task;
}
function walletState(c){
  return {ok:true,balance:c.balance,lives:Math.floor(c.balance/lifePrice),unlocked:c.unlocked,
    synced:c.synced,pending:Object.keys(c.pending).length,checked:c.checked};
}
function rememberWallet(user,state){
  walletCache.set(user.profile.key,state);
  if(user.profile.key===walletUser().profile.key)paintWallet(state);
  return state;
}
function scheduleWallet(user,delay){
  const key=user.profile.key;if(walletTimers.has(key)&&delay)return;
  delay=Math.max(delay,(retryAfter.get(key)||0)-Date.now());
  clearTimeout(walletTimers.get(key));
  walletTimers.set(key,setTimeout(()=>{walletTimers.delete(key);syncWallet(user).catch(()=>{});},delay));
}
async function syncWallet(user,rescue){
  // Serialize requests in this tab; database receipts also cover other tabs and devices.
  const k=user.profile.key,previous=walletWork.get(k)||Promise.resolve();
  const task=previous.catch(()=>{}).then(async()=>{
    let result;
    for(;;){
      const snapshot=await walletStore(user,(_,c)=>({init:!c.synced,seed:c.seed,awards:Object.entries(c.pending).slice(0,16)}));
      if(snapshot.init&&!user.profile.remote){
        await remote(user.profile,'/pemain',{name:user.profile.name});
        user.profile.remote=true;if(!user.profile.guest)savePlayers();
      }
      const last=snapshot.awards.length<16;
      const data={awards:snapshot.awards};
      if(snapshot.init)data.seed=snapshot.seed;
      if(rescue&&last)data.rescue=rescue;
      const receipt=await remote(user.profile,'/dompet',data);
      if(!Number.isSafeInteger(receipt.balance)||receipt.balance<0||!Number.isSafeInteger(receipt.revision))throw Error('Respons dompet belum tersedia.');
      result=await walletStore(user,(a,c)=>{
        for(const [id,n] of snapshot.awards)if(c.pending[id]<=n)delete c.pending[id];
        if(receipt.revision>=c.revision){c.balance=receipt.balance;c.unlocked=receipt.unlocked;c.revision=receipt.revision;}
        c.synced=true;c.checked=Date.now();a.balance=c.balance;
        return {...walletState(c),ok:!rescue||receipt.spent};
      });
      rememberWallet(user,result);
      if(last)return result;
    }
  });
  walletWork.set(k,task);
  try{const out=await task;retryAfter.delete(k);return out;}catch(error){retryAfter.set(k,Date.now()+120000);throw error;}finally{if(walletWork.get(k)===task)walletWork.delete(k);}
}
async function wallet(action){
  const user={...walletUser(),seed:legacyStars()};
  if(action?.rescue)return syncWallet(user,action.rescue);
  if(!action&&walletCache.has(user.profile.key))return walletCache.get(user.profile.key);
  const state=await walletStore(user,(a,c)=>{
    if(action?.attempt){
      const before=a.earned[action.attempt]||0;
      if(action.count>before){
        a.earned[action.attempt]=action.count;
        c.pending[action.attempt]=action.count-(c.base[action.attempt]||0);
      }
    }
    return walletState(c);
  });
  rememberWallet(user,state);
  if(action&&state.pending)scheduleWallet(user,run?.done?0:15000);
  return state;
}
function paintWallet(state){
  document.querySelectorAll('[data-star-balance]').forEach(e=>e.textContent=String(state.balance));
  document.querySelectorAll('[data-life-count]').forEach(e=>e.textContent=String(state.lives));
  document.querySelectorAll('[data-wallet-sync]').forEach(e=>e.textContent=state.pending?'Ada bintang menunggu sinkronisasi.':state.synced?'Saldo tersimpan di Turso.':state.balance?'Saldo menunggu sinkronisasi.':'Raih bintang dengan menjawab kuis.');
}
function refreshWallet(){
  const u=walletUser();wallet().then(state=>{
    if(u.profile.key!==walletUser().profile.key)return;paintWallet(state);
    if(!walletWork.has(u.profile.key)&&!walletTimers.has(u.profile.key)&&
      (state.pending||((player||state.balance||state.synced)&&Date.now()-state.checked>90000)))scheduleWallet({...u,seed:legacyStars()},900);
  }).catch(()=>{});
}
function creditAnswers(t){
  if(!run?.walletAttempt||run.key!==key(t))return;
  const count=run.answers.reduce((n,a,i)=>n+Number(i>=run.earnFrom&&answerMatches(questionForRound(t,i),a)),0);
  if(count)wallet({attempt:run.walletAttempt,count}).catch(()=>{});
}
function lifeSummary(showTransferLink=true){
  return '<div class="life-summary">'+clay('bintang')+'<b><span data-star-balance>…</span> bintang</b><span>·</span><b><span data-life-count>…</span> nyawa tersedia</b><small>25 bintang = 1 nyawa</small><small data-wallet-sync>Memeriksa saldo…</small>'+(showTransferLink?'<a href="#pulihkan">Pindah HP</a>':'<button type="button" class="small-action" data-refresh-wallet>Perbarui saldo</button>')+'</div>';
}
globalThis.addEventListener?.('online',()=>{const u=walletUser();if(player||walletCache.get(u.profile.key)?.pending)scheduleWallet({...u,seed:legacyStars()},0);});
