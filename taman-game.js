'use strict';
const tamanInfo={
  kata:['Tebak Kata','kata','Cari kata dari petunjuk yang terbuka satu demi satu.','mint'],
  balap:['Balap Mobil','balap','Baca lintasan dan pindah lajur sebelum rintangan.','pink'],
  puzzle:['Puzzle Karang','puzzle','Geser keping sampai gambar terumbu karang tersusun.','pink'],
  labirin:['Labirin Bintang','labirin','Cari jalan ke roket dan kumpulkan kunci di perjalanan.','mint'],
  sandi:['Kode Rahasia','kode-rahasia','Pecahkan kode dari petunjuk bentuk dan posisi.','lilac'],
  catur:['Catur Planet','catur','Mainkan bidak putih melawan komputer.','sky'],
  sos:['SOS','sos','Susun huruf S–O–S dalam garis untuk mengambil poin.','peach'],
  tangga:['Ular Tangga','tangga','Berlomba menuju petak terakhir bersama komputer.','aqua']
};
const gameLevels=['Pemula','Penjelajah','Ahli'];
function adjacent(p,n){
  const x=p%n,y=Math.floor(p/n),a=[];
  if(x>0)a.push(p-1);if(x<n-1)a.push(p+1);if(y>0)a.push(p-n);if(y<n-1)a.push(p+n);
  return a;
}
function randInt(max){return Math.floor(Math.random()*max);}
function tileWalk(n,turns,minDistance){
  const solved=Array.from({length:n*n},(_,i)=>(i+1)%(n*n));let best=solved,bestDistance=-1;
  for(let attempt=0;attempt<45;attempt++){
    const a=solved.slice();let at=a.length-1,previous=-1;
    for(let i=0;i<turns;i++){
      const moves=adjacent(at,n).filter(p=>p!==previous),p=moves[randInt(moves.length)];
      [a[at],a[p]]=[a[p],a[at]];previous=at;at=p;
    }
    const dist=a.reduce((s,t,i)=>t?s+Math.abs((t-1)%n-i%n)+Math.abs(Math.floor((t-1)/n)-Math.floor(i/n)):s,0);
    if(dist>=minDistance)return a;if(dist>bestDistance){bestDistance=dist;best=a;}
  }
  return best;
}
const puzzleGame={
  start(l){const n=l===3?4:3;return {n,tiles:tileWalk(n,[12,38,84][l-1],[6,10,18][l-1]),moves:0,peek:false,level:l};},
  act(s,action){
    if(action==='peek'){s.peek=!s.peek;return;}
    const blank=s.tiles.indexOf(0);
    const dirs={left:blank+1,right:blank-1,up:blank+s.n,down:blank-s.n};
    const p=action in dirs?dirs[action]:Number(action);
    if(!Number.isInteger(p)||!adjacent(blank,s.n).includes(p))return {message:'Pilih keping yang bersisian dengan ruang kosong.'};
    [s.tiles[blank],s.tiles[p]]=[s.tiles[p],0];s.moves++;
  },
  won:s=>s.tiles.every((v,i)=>v===(i+1)%s.tiles.length),
  score:s=>Math.max(10,100-Math.max(0,s.moves-[14,40,86][s.level-1])),
  view(s){
    const blank=s.tiles.indexOf(0);
    return '<p class="game-rule">Ketuk keping di sebelah ruang kosong. Susun angka dari kiri ke kanan dengan ruang kosong di kanan bawah. Tombol panah menggeser keping ke arah panah.</p><div class="game-status"><b>'+s.moves+' langkah</b><button data-board-act="peek">'+(s.peek?'Tutup contoh':'Lihat gambar utuh')+'</button></div>'+
      (s.peek?'<img class="puzzle-peek" src="puzzle-karang.webp" alt="Pola akhir terumbu karang dengan gurita mint.">':'')+
      '<div class="tile-board" style="--n:'+s.n+'">'+s.tiles.map((tile,i)=>{
        if(!tile)return '<span class="tile-hole" aria-label="Ruang kosong"></span>';
        const x=(tile-1)%s.n,y=Math.floor((tile-1)/s.n),near=adjacent(blank,s.n).includes(i);
        return '<button data-piece="keping-'+tile+'" data-board-act="'+i+'" aria-label="Keping '+tile+(near?', bisa digeser':'')+'" '+(near?'':'disabled')+' style="background-position:'+x*100/(s.n-1)+'% '+y*100/(s.n-1)+'%"><span>'+tile+'</span></button>';
      }).join('')+'</div>';
  }
};
const mazeDirs=[['up',0,-1,1,4],['right',1,0,2,8],['down',0,1,4,1],['left',-1,0,8,2]];
function mazeWays(s,at){return mazeDirs.filter(d=>(s.cells[at]&d[3])!==0).map(d=>[d[0],at+d[1]+d[2]*s.n]);}
function mazeDistance(s,start,mask=0){
  const all=(1<<s.keys.length)-1,q=[[start,mask,0]],seen=new Set([start+':'+mask]);
  for(let i=0;i<q.length;i++){
    const [p,k,steps]=q[i];if(p===s.exit&&k===all)return steps;
    for(const [,v] of mazeWays(s,p)){
      const key=s.keys.indexOf(v),next=key<0?k:k|(1<<key),id=v+':'+next;
      if(!seen.has(id)){seen.add(id);q.push([v,next,steps+1]);}
    }
  }
}
const mazeGame={
  start(l){
    const n=[6,9,12][l-1],cells=Array(n*n).fill(0),seen=new Set([0]),stack=[0];
    while(stack.length){
      const at=stack.at(-1),x=at%n,y=Math.floor(at/n);
      const options=mazeDirs.filter(d=>x+d[1]>=0&&x+d[1]<n&&y+d[2]>=0&&y+d[2]<n&&!seen.has(at+d[1]+n*d[2]));
      if(!options.length){stack.pop();continue;}
      const d=options[randInt(options.length)],dest=at+d[1]+d[2]*n;
      cells[at]|=d[3];cells[dest]|=d[4];seen.add(dest);stack.push(dest);
    }
    const s={n,cells,pos:0,exit:n*n-1,keys:[],mask:0,moves:0,trail:[0]};
    let choices=Array.from({length:n*n-2},(_,i)=>i+1).filter(i=>mazeWays(s,i).length===1);
    if(choices.length<l-1)choices=Array.from({length:n*n-2},(_,i)=>i+1);
    s.keys=shuffle(choices).slice(0,l-1);s.optimum=mazeDistance(s,0);
    return s;
  },
  act(s,a){
    const target=mazeWays(s,s.pos).find(([dir])=>dir===a);
    if(!target)return {message:'Ada dinding di arah itu. Coba jalan lain.'};
    s.pos=target[1];s.moves++;if(!s.trail.includes(s.pos))s.trail.push(s.pos);
    const k=s.keys.indexOf(s.pos);const fresh=k>=0&&!(s.mask&(1<<k));if(fresh)s.mask|=1<<k;
    if(s.pos===s.exit&&!this.won(s))return {message:'Roket menunggu. Ambil semua kunci dahulu.'};
    if(fresh)return {message:'Satu kunci terkumpul!'};
  },
  won:s=>s.pos===s.exit&&s.mask===(1<<s.keys.length)-1,
  score:s=>Math.max(10,100-Math.max(0,s.moves-s.optimum)),
  view(s){
    const keys=s.keys.filter((_,i)=>s.mask&(1<<i)).length,dirs=mazeWays(s,s.pos).map(x=>x[0]);
    return '<p class="game-rule">Bawa bintang ke roket. Ikuti celah di antara dinding dengan tombol arah, papan ketik, atau usapan satu langkah.'+(s.keys.length?' Ambil semua kunci terlebih dahulu.':'')+'</p><div class="game-status"><b>'+s.moves+' langkah</b><b>'+(s.keys.length?'Kunci '+keys+'/'+s.keys.length:'Tujuan · roket')+'</b></div><div class="maze-board" role="img" aria-label="Peta labirin" style="--n:'+s.n+'">'+s.cells.map((bits,i)=>{
      const k=s.keys.indexOf(i);
      const token=i===s.pos?'⭐':k>=0&&!(s.mask&(1<<k))?'🔑':i===s.exit?'🚀':'';
      return '<span class="'+(s.trail.includes(i)?'visited':'')+'" style="border-width:'+[1,2,4,8].map(b=>(bits&b)?'0':'1.5px').join(' ')+'">'+(i===s.pos?'<i class="board-token" data-piece="maze-star">'+token+'</i>':token)+'</span>';
    }).join('')+'</div><p class="maze-reader">Baris '+(Math.floor(s.pos/s.n)+1)+', kolom '+(s.pos%s.n+1)+'. Jalan terbuka: '+dirs.map(d=>({up:'atas',down:'bawah',left:'kiri',right:'kanan'})[d]).join(', ')+'.</p><div class="dpad">'+[['up','↑','Atas'],['left','←','Kiri'],['down','↓','Bawah'],['right','→','Kanan']].map(([a,i,n])=>'<button data-board-act="'+a+'" aria-label="'+n+'">'+i+'</button>').join('')+'</div>';
  }
};
const gems=[['●','Bulat'],['▲','Segitiga'],['★','Bintang'],['◆','Wajik'],['♥','Hati'],['✚','Plus']];
function signal(a,b){return [a.reduce((n,c,i)=>n+Number(b[i]===c),0),a.filter(c=>b.includes(c)).length-a.reduce((n,c,i)=>n+Number(b[i]===c),0)];}
function codes(n,size){
  let rows=[[]];for(let i=0;i<size;i++)rows=rows.flatMap(seq=>Array.from({length:n},(_,x)=>x).filter(x=>!seq.includes(x)).map(x=>seq.concat(x)));return rows;
}
function uniqueHints(answer,pool){
  let possible=pool.slice();const hints=[];
  while(possible.length>1){
    let best=null;
    for(const guess of shuffle(pool).slice(0,80)){
      const [hit,near]=signal(guess,answer);if(hit===answer.length)continue;
      const kept=possible.filter(p=>{const a=signal(guess,p);return a[0]===hit&&a[1]===near;});
      if(kept.length<possible.length&&(!best||kept.length<best.kept.length))best={guess,hit,near,kept};
      if(kept.length===1)break;
    }
    if(!best)continue;
    hints.push({guess:best.guess,hit:best.hit,near:best.near});possible=best.kept;
  }
  return hints;
}
function jewel(n){return '<span class="gem gem-'+n+'" aria-label="'+gems[n][1]+'">'+gems[n][0]+'</span>';}
const codeGame={
  start(l){const n=3+l,size=l===3?4:3,pool=codes(n,size),answer=pool[randInt(pool.length)];return {n,size,answer,hints:uniqueHints(answer,pool),draft:[],attempts:[],done:false};},
  act(s,a){
    if(a==='erase'){s.draft.pop();return;}
    if(a==='guess'){
      if(s.draft.length!==s.size)return;
      const guess=s.draft.slice(),[hit,near]=signal(guess,s.answer);
      s.attempts.push({guess,hit,near});s.done=hit===s.size;s.draft=[];
      return {message:s.done?'Kode terbuka!':'Petunjuk dari tebakanmu sudah ditambahkan.'};
    }
    const n=Number(a);if(Number.isInteger(n)&&n>=0&&n<s.n&&s.draft.length<s.size&&!s.draft.includes(n))s.draft.push(n);
  },
  won:s=>s.done,score:s=>Math.max(10,100-12*(s.attempts.length-1)),
  view(s){
    const clues=s.hints.concat(s.attempts);return '<p class="game-rule">Temukan '+s.size+' bentuk berbeda. <b>Tepat</b> berarti bentuk dan posisi cocok. <b>Pindah</b> berarti bentuknya ada, tetapi tempatnya berbeda.</p>'+
      '<table class="code-clues"><caption>Petunjuk kode</caption><thead><tr><th>Susunan</th><th>Tepat</th><th>Pindah</th></tr></thead><tbody>'+clues.map(r=>'<tr><td>'+r.guess.map(jewel).join('')+'</td><td>'+r.hit+'</td><td>'+r.near+'</td></tr>').join('')+'</tbody></table>'+
      '<p class="game-label">Susunanmu</p><div class="code-slots">'+Array.from({length:s.size},(_,i)=>s.draft[i]===undefined?'<span class="empty-slot">·</span>':jewel(s.draft[i])).join('')+'</div><div class="code-palette">'+gems.slice(0,s.n).map((g,n)=>'<button aria-label="'+g[1]+'" data-board-act="'+n+'" '+(s.draft.includes(n)||s.draft.length===s.size?'disabled':'')+'>'+jewel(n)+'</button>').join('')+'</div>'+
      '<div class="actions"><button class="bigbtn light" data-board-act="erase" '+(!s.draft.length?'disabled':'')+'>Hapus terakhir</button><button class="bigbtn" data-board-act="guess" '+(s.draft.length!==s.size?'disabled':'')+'>Periksa kode</button></div>';
  }
};
function sosLines(board,n,pos){
  const lines=[];
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]])for(let offset=0;offset<3;offset++){
    const x=pos%n-offset*dx,y=Math.floor(pos/n)-offset*dy,endX=x+2*dx,endY=y+2*dy;
    if(Math.min(x,y,endX,endY)<0||Math.max(x,y,endX,endY)>=n)continue;
    const ids=[0,1,2].map(i=>(y+i*dy)*n+x+i*dx);
    if(ids.map(i=>board[i]).join('')==='SOS')lines.push(ids);
  }
  return lines;
}
function sosPut(s,i,char,who){
  s.board[i]=char;s.last=i;
  const lines=sosLines(s.board,s.n,i);s.scores[who]+=lines.length;s.lines.push(...lines.map(ids=>({ids,who})));return lines.length;
}
function sosBot(s){
  let best=-Infinity,picks=[];
  for(let i=0;i<s.board.length;i++)if(!s.board[i])for(const c of ['S','O']){
    s.board[i]=c;const gain=sosLines(s.board,s.n,i).length;let risk=0;
    if(!gain&&s.level>1){
      for(let j=0;j<s.board.length;j++)if(!s.board[j])for(const v of ['S','O']){
        s.board[j]=v;risk=Math.max(risk,sosLines(s.board,s.n,j).length);s.board[j]='';
      }
    }
    s.board[i]='';const score=gain*(s.level===1?2:10)-risk*(s.level===3?3:1)+(s.level===1?Math.random()*3:Math.random()*.2);
    if(score>best){best=score;picks=[i,c];}
  }
  return picks;
}
const sosGame={
  start(l){const n=l+3;return {n,level:l,board:Array(n*n).fill(''),letter:'S',scores:[0,0],lines:[],last:-1};},
  act(s,a){
    if(['S','O'].includes(a)){s.letter=a;return;}
    const i=Number(a);if(!Number.isInteger(i)||i<0||i>=s.board.length||s.board[i])return;
    const human=sosPut(s,i,s.letter,0);if(human)return {message:'Kamu mendapat '+human+' poin. Main lagi!'};
    let extra=true,turns=0;
    while(extra&&s.board.includes('')){const [j,c]=sosBot(s);extra=sosPut(s,j,c,1)>0;turns++;}
    return {message:turns?'Komputer mengisi '+turns+' petak. Giliranmu.':''};
  },
  won:s=>!s.board.includes('')&&s.scores[0]>s.scores[1],
  lost:s=>!s.board.includes('')&&s.scores[0]<s.scores[1],
  draw:s=>!s.board.includes('')&&s.scores[0]===s.scores[1],
  score:s=>s.scores[0],
  view(s){const marked=new Set(s.lines.flatMap(l=>l.ids));
    return '<p class="game-rule">Pilih S atau O, lalu ketuk petak kosong. Setiap garis S–O–S lurus atau diagonal bernilai satu poin dan memberimu giliran tambahan. Papan penuh mengakhiri permainan.</p><div class="game-status"><b>Kamu '+s.scores[0]+'</b><b>Komputer '+s.scores[1]+'</b></div><div class="letter-select">'+['S','O'].map(c=>'<button data-board-act="'+c+'" aria-pressed="'+(s.letter===c)+'">'+c+'</button>').join('')+'</div><div class="sos-board" style="--n:'+s.n+'">'+s.board.map((c,i)=>'<button class="'+(marked.has(i)?'linked ':'')+(s.last===i?'latest':'')+'" data-board-act="'+i+'" '+(c?'disabled':'')+' aria-label="Baris '+(1+Math.floor(i/s.n))+', kolom '+(1+i%s.n)+', '+(c||'kosong')+'">'+(c||'·')+'</button>').join('')+'</div>';
  }
};
const boards=[
 [[3,14],[9,20],[18,29],[16,7],[25,13],[34,23]],
 [[3,17],[8,20],[19,32],[27,40],[16,6],[28,15],[39,25],[47,34]],
 [[2,18],[10,24],[21,38],[36,53],[45,58],[17,7],[30,12],[43,29],[56,41],[62,49]]
];
function snakeFall(s,pos,die){
  const end=s.n*s.n,next=pos+die;
  if(next>end)return pos;
  return s.jumps.find(([a])=>a===next)?.[1]??next;
}
function rollDice(l){const a=1+randInt(6);if(l===1)return [a];const b=1+randInt(5);return [a,b>=a?b+1:b];}
function boardXY(cell,n){const row=Math.floor((cell-1)/n),col=(cell-1)%n;return [row%2?n-col-.5:col+.5,n-row-.5];}
function snakePaths(s){
  const shapes=s.jumps.map(([from,to])=>{
    const [x,y]=boardXY(from,s.n),[u,v]=boardXY(to,s.n),dx=u-x,dy=v-y,dist=Math.hypot(dx,dy),nx=-dy/dist,ny=dx/dist;
    if(to<from){
      const mx=(x+u)/2,my=(y+v)/2;
      return '<path d="M '+x+' '+y+' Q '+(x+dx*.25+nx*.46)+' '+(y+dy*.25+ny*.46)+' '+mx+' '+my+' T '+u+' '+v+'" fill="none" stroke="#cc6aa8" stroke-width=".11" stroke-linecap="round"/><circle cx="'+x+'" cy="'+y+'" r=".13" fill="#cb70ad"/>';
    }
    const line=(t1,t2,off1,off2)=>'<line x1="'+(x+t1*dx+off1*nx)+'" y1="'+(y+t1*dy+off1*ny)+'" x2="'+(x+t2*dx+off2*nx)+'" y2="'+(y+t2*dy+off2*ny)+'"/>';
    let rungs='';for(let t=.15;t<.94;t+=.6/dist)rungs+=line(t,t,-.09,.09);
    return '<g stroke="#339e8c" stroke-width=".055" stroke-linecap="round">'+line(.07,.93,-.1,-.1)+line(.07,.93,.1,.1)+rungs+'</g>';
  });
  return '<svg class="snake-paths" viewBox="0 0 '+s.n+' '+s.n+'" aria-hidden="true">'+shapes.join('')+'</svg>';
}
const snakeGame={
  start(l){const n=5+l;return {n,level:l,jumps:boards[l-1],pos:[1,1],dice:[],moves:0,last:'Kamu mulai di petak 1.'};},
  act(s,a){
    if(a==='roll'){if(s.dice.length)return;s.dice=rollDice(s.level);return {message:'Hasil dadu '+s.dice.join(' dan ')+'.'};}
    const index=Number(a);if(!Number.isInteger(index)||!s.dice[index])return;
    const d=s.dice[index],old=s.pos[0];s.pos[0]=snakeFall(s,old,d);s.moves++;
    const tell=(who,from,die,to)=>{const next=from+die;return who+' melempar '+die+(next>s.n*s.n?', tetap di '+from:next===to?', tiba di '+to:next<to?', naik tangga '+next+' ke '+to:', turun lewat ular '+next+' ke '+to)+'.';};
    let msg=tell('Kamu',old,d,s.pos[0]);s.dice=[];
    if(!this.won(s)){
      const other=s.pos[1],choices=rollDice(s.level);
      const die=choices.reduce((best,v)=>snakeFall(s,other,v)>snakeFall(s,other,best)?v:best);
      s.pos[1]=snakeFall(s,other,die);msg+=' '+tell('Komputer',other,die,s.pos[1]);
    }
    s.last=msg;return {message:msg};
  },
  won:s=>s.pos[0]===s.n*s.n,lost:s=>s.pos[1]===s.n*s.n,
  score:s=>Math.max(10,100-Math.max(0,s.moves-10)),
  view(s){
    const n=s.n,last=n*n,cells=Array(last);
    for(let c=1;c<=last;c++){
      const [x,y]=boardXY(c,n),p=Math.floor(y)*n+Math.floor(x),jump=s.jumps.find(([k])=>k===c);
      cells[p]='<span class="snake-cell '+(jump?(jump[1]>c?'ladder':'snake'):'')+'"><small>'+c+'</small>'+(jump?'<b>'+ (jump[1]>c?'↗':'↘')+jump[1]+'</b>':'')+'<i>'+(s.pos[0]===c?'<em class="board-token" data-piece="pion-anak">⭐</em>':'')+(s.pos[1]===c?'<em class="board-token" data-piece="pion-komputer">🚀</em>':'')+'</i></span>';
    }
    return '<p class="game-rule">Bintang milikmu, roket milik komputer. Capai petak '+last+' dengan angka pas. ↗ berarti naik, ↘ berarti turun. '+(s.level>1?'Pilih satu dari dua dadu yang berbeda.':'Lempar dadu, lalu jalankan pionmu.')+'</p><div class="game-status"><b>⭐ Kamu · '+s.pos[0]+'</b><b>🚀 Komputer · '+s.pos[1]+'</b></div><div class="snake-board" style="--n:'+n+'">'+cells.join('')+snakePaths(s)+'</div><p class="snake-log">'+s.last+'</p><div class="actions">'+(s.dice.length?s.dice.map((d,i)=>'<button class="bigbtn" data-board-act="'+i+'">Jalan '+d+' petak</button>').join(''):'<button class="bigbtn" data-board-act="roll">'+clay('tangga')+' Lempar dadu</button>')+'</div>';
  }
};
function tamanEngine(id){return {kata:wordGame,balap:raceGame,puzzle:puzzleGame,labirin:mazeGame,sandi:codeGame,sos:sosGame,tangga:snakeGame,catur:globalThis.caturPintar}[id];}
function gameStorage(key,def,session=false){return read(session?'sessionStorage':'localStorage','game-'+(player?.key||'tamu')+'-'+key,def);}
function writeGame(key,v,session=false){save(session?'sessionStorage':'localStorage','game-'+(player?.key||'tamu')+'-'+key,v);}
let gameRound=null,gameMessage='',rescuing=false,raceTick;
function gameMenu(){
  gameRound=null;gameMessage='';
  const best=gameStorage('scores',{});main.innerHTML='<section class="game-hero">'+clay('game')+'<div><h1>Taman Game</h1><p>Pilih permainan, lalu tentukan tingkat tantanganmu.</p></div></section>'+lifeSummary()+'<div class="game-grid">'+Object.entries(tamanInfo).map(([id,[name,art,description,color]])=>{
    const records=gameLevels.map((l,i)=>best[id+'/'+(i+1)]).filter(Number.isFinite);
    return '<a class="game-card tone-'+color+'" href="#game/'+id+'">'+clay(art)+'<div><h2>'+name+'</h2><p>'+description+'</p><small>'+(records.length?'Rekor '+Math.max(...records)+' poin':'3 level')+'</small></div></a>';
  }).join('')+'</div>';
}
function gameRoute(id,level){
  if(!Object.hasOwn(tamanInfo,id)){gameMenu();return;}
  const info=tamanInfo[id],engine=tamanEngine(id);
  if(!engine){main.innerHTML=back('#game','Taman Game')+'<p>Permainan belum selesai dimuat. Muat ulang halaman.</p>';return;}
  const l=Number(level),valid=[1,2,3].includes(l),best=gameStorage('scores',{});
  if(!valid){gameRound=null;gameMessage='';main.innerHTML='<div class="inner">'+back('#game','Taman Game')+'<section class="sheet game-setup">'+clay(info[1])+'<h1>'+info[0]+'</h1><p>'+info[2]+'</p><h2>Pilih level</h2><div class="game-levels">'+gameLevels.map((label,i)=>{
    const k=id+'/'+(i+1);return '<a href="#game/'+k+'" data-enter-game class="level-option">'+clay(['biologi','roket','bintang'][i])+'<b>'+label+'</b><small>'+(Number.isFinite(best[k])?'Rekor '+best[k]+' poin':gameDetails[id][i])+'</small></a>';
  }).join('')+'</div></section></div>';return;}
  const key=id+'/'+l,who=player?.key||'tamu';const active=gameRound?.key===key&&gameRound.owner===who;
  if(!active){gameRound=gameStorage(key,null,true);if(gameRound?.id==='balap')gameRound.state.running=false;if(gameRound?.owner!==who||gameRound?.v!==1||gameRound?.key!==key){gameRound=newGame(id,l);}gameMessage='';}
  showGame();
}
const gameDetails={
  kata:['Kata sehari-hari','Hubungkan dua petunjuk','Tantangan kata abstrak'],balap:['Lintasan santai','Lintasan berkelok','Lintasan cepat'],
  puzzle:['3 × 3 · acakan pendek','3 × 3 · acakan panjang','4 × 4 · acakan panjang'],
  labirin:['6 × 6 · cari roket','9 × 9 · satu kunci','12 × 12 · dua kunci'],
  sandi:['3 posisi · 4 bentuk','3 posisi · 5 bentuk','4 posisi · 6 bentuk'],
  catur:['Komputer pemula','Komputer menimbang balasan','Komputer berpikir lebih jauh'],
  sos:['Papan 4 × 4','Papan 5 × 5','Papan 6 × 6'],tangga:['36 petak · satu dadu','49 petak · pilih dadu','64 petak · pilih dadu']
};
function newGame(id,l){const r={v:1,id,l,key:id+'/'+l,owner:player?.key||'tamu',state:tamanEngine(id).start(l),finished:''};writeGame(r.key,r,true);return r;}
function showGame(){
  clearTimeout(raceTick);
  const r=gameRound,[name]=tamanInfo[r.id],engine=tamanEngine(r.id);
  let html='<div class="inner game-inner">'+back('#game/'+r.id,'Pilih level')+'<section class="sheet game-sheet"><div class="game-heading">'+clay(tamanInfo[r.id][1])+'<div><p class="context">Taman Game · '+gameLevels[r.l-1]+'</p><h1>'+name+'</h1></div></div>';
  if(r.finished){
    const win=r.finished==='win',draw=r.finished==='draw',best=gameStorage('scores',{})[r.key];
    html+='<div class="game-finish">'+(win?confetti():'')+'<div class="prize-orbit">'+sprite(win?'cup':'planet')+'</div><h2>'+(win?'Tantangan selesai!':draw?'Permainan seri':r.id==='balap'?'Mobil menyentuh pembatas':r.id==='kata'?'Kesempatan habis':'Komputer menang')+'</h2><p>'+(r.id==='sos'?'Kamu '+r.state.scores[0]+' · Komputer '+r.state.scores[1]+'<br>':'')+(win?'Skormu <b>'+engine.score(r.state)+' poin</b>. ':'')+(Number.isFinite(best)?'Rekor di perangkat ini '+best+' poin.':'')+'</p><div class="actions"><button class="bigbtn" data-game-new>Main lagi</button>'+(r.l<3?btn('Level berikutnya','#game/'+r.id+'/'+(r.l+1),true):btn('Game lain','#game',true))+'</div></div>';
  }else{
    html+=engine.view(r.state)+'<p class="game-live" role="status">'+esc(gameMessage)+'</p><details class="game-reset"><summary>Mulai ulang permainan</summary><button class="bigbtn light" data-game-new>Mulai dari awal</button></details>';
  }
  if(r.finished!=='win')html+='<div class="rescue-area">'+lifeSummary()+(r.undo?'<button data-game-rescue class="bigbtn light">Pakai 1 nyawa · kembali satu langkah</button>':'')+'<small>Bintang dari kuis dapat dipakai untuk mengulang satu langkah. <a href="#belajar">Main kuis</a></small><p role="status" data-wallet-message></p></div>';
  main.innerHTML=html+'</section></div>';refreshWallet();
  if(r.id==='balap'&&!r.finished&&r.state.running&&!document.hidden)raceTick=setTimeout(()=>gameAction('tick'),Math.max(0,r.state.tickAt-Date.now()));
}
function gameAction(value){
  if(rescuing||!location.hash.startsWith('#game/')||!gameRound||gameRound.finished)return;
  const r=gameRound,engine=tamanEngine(r.id);
  const positions=piecePositions(),before=JSON.stringify(r.state),info=engine.act(r.state,value);
  if(JSON.stringify(r.state)!==before&&canUndo(r.id,value,before,r.state)){
    r.undo={id:crypto.randomUUID(),state:JSON.parse(before)};
    if(r.id==='balap')r.undo.state.running=false;
  }
  gameMessage=info?.message||'';const win=engine.won(r.state),lost=engine.lost?.(r.state),draw=engine.draw?.(r.state);
  if(win||lost||draw){r.finished=win?'win':draw?'draw':'loss';if(win){const b=gameStorage('scores',{});b[r.key]=Math.max(b[r.key]??0,engine.score(r.state));writeGame('scores',b);}play(win?'finish':'try');}
  else if(r.id==='kata'&&value.startsWith('word:'))play(r.state.mistakes?'try':'good');
  else if(r.id==='balap'&&value==='drive'&&r.state.running)play('start');
  else if(r.id!=='balap'&&before!==JSON.stringify(r.state))play('tap');
  writeGame(r.key,r,true);showGame();movePieces(positions);
  if(r.id==='balap'&&value==='tick')return;
  if(r.id==='catur')return;
  const buttons=[...main.querySelectorAll('[data-board-act]:not(:disabled)')];(buttons.find(b=>b.dataset.boardAct===value)||buttons[0]||main.querySelector('[data-game-new]'))?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-enter-game]'))play('start');
  const b=e.target.closest('button');if(!b||!location.hash.startsWith('#game/'))return;
  if(b.hasAttribute('data-game-rescue')){rescueGame();return;}
  if(b.hasAttribute('data-game-new')&&gameRound&&!rescuing){gameRound=newGame(gameRound.id,gameRound.l);gameMessage='';play('start');showGame();return;}
  if(b.hasAttribute('data-board-act'))gameAction(b.dataset.boardAct);
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!gameRound||gameRound.finished||!location.hash.startsWith('#game/')||!['puzzle','labirin','balap'].includes(gameRound.id))return;
  const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];
  if(dir&&(gameRound.id!=='balap'||['left','right'].includes(dir))){e.preventDefault();gameAction(dir);}
});
let mazeTouch;
document.addEventListener('pointerdown',e=>{if(e.target.closest('.maze-board'))mazeTouch={x:e.clientX,y:e.clientY,id:e.pointerId};});
document.addEventListener('pointercancel',()=>{mazeTouch=null;});
document.addEventListener('pointerup',e=>{
  if(!mazeTouch||e.pointerId!==mazeTouch.id)return;
  const dx=e.clientX-mazeTouch.x,dy=e.clientY-mazeTouch.y;mazeTouch=null;
  if(gameRound?.id!=='labirin'||Math.max(Math.abs(dx),Math.abs(dy))<14)return;
  gameAction(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
});

function canUndo(id,value,before,after){
  switch(id){
    case 'puzzle':return value!=='peek';
    case 'labirin':return true;
    case 'sandi':return value==='guess';
    case 'sos':return !['S','O'].includes(value);
    case 'tangga':return value!=='roll';
    case 'catur':return JSON.parse(before).fen!==after.fen;
    case 'kata':return value.startsWith('word:');
    case 'balap':return value==='tick';
  }
  return false;
}
async function rescueGame(){
  const r=gameRound;if(!r?.undo||rescuing||r.finished==='win')return;
  rescuing=true;const undo=r.undo,btn=main.querySelector('[data-game-rescue]');if(btn)btn.disabled=true;
  try{
    const result=await wallet({rescue:undo.id});
    if(!result.ok){const msg=main.querySelector('[data-wallet-message]');if(msg)msg.textContent='Masih perlu '+(lifePrice-result.balance)+' bintang lagi untuk satu nyawa.';return;}
    // Save restored state even after navigation. A retry with the same rescue ID costs nothing extra.
    r.state=undo.state;r.finished='';r.undo=null;save('sessionStorage','game-'+r.owner+'-'+r.key,r);
    if(gameRound===r&&location.hash==='#game/'+r.key){gameMessage='Satu nyawa dipakai. Langkah terakhir dikembalikan.';showGame();}
  }catch{const msg=main.querySelector('[data-wallet-message]');if(msg)msg.textContent='Dompet belum bisa dibuka. Coba lagi.';}
  finally{rescuing=false;if(btn?.isConnected)btn.disabled=false;}
}
function stopRace(){
  clearTimeout(raceTick);
  if(gameRound?.id==='balap'&&gameRound.state.running){
    gameRound.state.running=false;writeGame(gameRound.key,gameRound,true);
    if(location.hash==='#game/'+gameRound.key)showGame();
  }
}
globalThis.addEventListener?.('hashchange',()=>{if(gameRound?.id==='balap'&&location.hash!=='#game/'+gameRound.key)stopRace();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRace();});

function piecePositions(){
  const positions=new Map();
  if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return positions;
  main.querySelectorAll('[data-piece]').forEach(piece=>positions.set(piece.dataset.piece,piece.getBoundingClientRect()));
  return positions;
}
function movePieces(positions){
  if(!positions.size)return;
  main.querySelectorAll('[data-piece]').forEach(piece=>{
    const from=positions.get(piece.dataset.piece);if(!from||!piece.animate)return;
    const to=piece.getBoundingClientRect(),dx=from.left-to.left,dy=from.top-to.top;
    if(Math.abs(dx)+Math.abs(dy)>2)piece.animate([{transform:'translate('+dx+'px,'+dy+'px)',zIndex:2},{transform:'translate(0,0)',zIndex:2}],{duration:200,easing:'ease-out'});
  });
}
