'use strict';
function recoveryCode(secret){
  const bytes=secret.match(/../g).map(x=>parseInt(x,16));
  return 'PP1.'+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function recoveryKey(code){
  const text=code.replace(/\s/g,'');
  if(!/^PP1\.[A-Za-z0-9_-]{43}$/.test(text))return null;
  try{
    const key=Array.from(atob(text.slice(4).replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
    return recoveryCode(key)===text?key:null;
  }catch{return null;}
}
function transferPanel(recovering=false){
  const restore='<form id="restore-player" class="player-form"><label for="restore-key">Kode dari HP lama</label><div><input id="restore-key" name="code" type="password" placeholder="PP1.…" aria-describedby="restore-message" autocapitalize="none" autocomplete="off" spellcheck="false" required><button type="submit" class="bigbtn">Pulihkan pemain</button></div><p role="status" id="restore-message" data-restore-status></p></form>';
  const oldSite=location.hostname==='quiz.imtiyaz.web.id'?'<p><a href="https://mohifanudin.github.io/pulau-pintar-sd/#pemain" target="_blank" rel="noopener noreferrer">Ambil kode pemain di alamat lama</a></p>':'';
  if(recovering)return '<p class="intro">Masukkan kode pemain dari HP lama untuk melanjutkan dengan bintang, nyawa, dan stage milikmu.</p>'+restore+'<details class="skill-list"><summary>Di mana kode pemainku?</summary><p>Di HP lama, buka Pemain, lalu pilih Tampilkan kode pemain. Simpan kode bersama pendamping.</p>'+oldSite+'</details>';
  return '<section class="profile-box transfer"><h2>Pindah HP</h2>'+lifeSummary(false)+'<p>Simpan kode ini bersama pendamping. Siapa pun yang memiliki kode bisa menggunakan profilmu.</p><div class="actions"><button class="bigbtn light" data-show-code>Tampilkan kode pemain</button>'+btn('Punya kode dari HP lama?','#pulihkan',true)+'</div><div data-code-output aria-live="polite"></div></section>';
}
document.addEventListener('click',async e=>{
  const button=e.target.closest('[data-show-code],[data-copy-code],[data-refresh-wallet]');if(!button)return;
  if(button.hasAttribute('data-refresh-wallet')){
    const area=button.parentElement.querySelector('[data-wallet-sync]');button.disabled=true;
    area.textContent='Memeriksa saldo di Turso…';
    try{await syncWallet({...walletUser(),seed:legacyStars()});}
    catch{area.textContent='Saldo belum diperbarui. Periksa koneksimu lalu coba lagi.';}
    finally{button.disabled=false;}
    return;
  }
  if(button.hasAttribute('data-copy-code')){
    const input=document.querySelector('[data-private-code]');if(!input)return;
    try{await navigator.clipboard.writeText(input.value);button.textContent='Kode tersalin';}
    catch{input.focus();input.select();button.textContent='Pilih Salin pada perangkat';}return;
  }
  const area=document.querySelector('[data-code-output]'),user={...walletUser(),seed:legacyStars()};button.disabled=true;
  area.textContent='Menyimpan dompet ke Turso…';
  try{
    const saldo=await syncWallet(user);
    if(saldo.unlocked||parkEntry()){importGameScores(user.profile);await syncGameProgress(user.profile,true);}
    if(!area.isConnected||user.profile.key!==walletUser().profile.key)return;
    area.innerHTML='<label>Kode pemulihan pribadi<input data-private-code readonly value="'+recoveryCode(user.profile.key)+'"></label> <button class="small-action" data-copy-code>Salin kode</button>';
  }catch{if(area.isConnected)area.textContent='Kode belum tersedia. Hubungkan internet lalu coba lagi.';}
  finally{if(button.isConnected)button.disabled=false;}
});
document.addEventListener('submit',async e=>{
  if(e.target.id!=='restore-player')return;e.preventDefault();
  const form=e.target,key=recoveryKey(form.elements.code.value),status=form.querySelector('[data-restore-status]');
  if(!key){form.elements.code.setAttribute('aria-invalid','true');form.elements.code.focus();status.textContent='Format kode belum cocok. Salin seluruh kode beserta PP1. dari HP lama.';return;}
  form.elements.code.removeAttribute('aria-invalid');
  const button=form.querySelector('button');button.disabled=true;status.textContent='Memeriksa kode di Turso…';
  try{
    const data=await remote({key},'/pulih',{});
    if(!form.isConnected)return;
    let p=players.find(x=>x.key===key);
    if(!p){p={key,name:data.name,remote:true};players.push(p);savePlayers();}
    const user={profile:p,owner:p.key,seed:0};
    await walletStore(user,(a,c)=>{if(data.revision>=c.revision){c.balance=data.balance;c.revision=data.revision;c.unlocked=data.unlocked;}c.synced=true;c.checked=Date.now();a.balance=c.balance;});
    walletCache.delete(key);selectPlayer(p);
    let progressReady=true;
    if(data.unlocked||parkEntry()){try{await syncGameProgress(p,true);}catch{progressReady=false;}}
    if(player?.key!==key)return;
    const notice=main.querySelector('[data-restore-status]');if(notice)notice.textContent='Pemain dipulihkan. Saldo '+data.balance+' bintang dan '+data.lives+' nyawa.'+((data.unlocked||parkEntry())?(progressReady?' Progres permainan sudah dipulihkan.':' Progres permainan akan dimuat saat membuka taman.'):'');
    if(notice&&location.hash==='#pulihkan'){
      const link=document.createElement('a');link.className='bigbtn';link.href='#belajar';link.textContent='Lanjut belajar';
      notice.after(link);link.focus();
    }
  }catch(error){if(form.isConnected)status.textContent=error.status===404?'Kode belum terdaftar. Periksa kode dari HP lama.':'Pemulihan belum berhasil. Periksa koneksi lalu coba lagi.';}
  finally{if(button.isConnected)button.disabled=false;}
});
