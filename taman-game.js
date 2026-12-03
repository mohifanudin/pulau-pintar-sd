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
const gameLevels=['Pemula','Pencoba','Penjelajah','Pengamat','Pemikir','Perencana','Ahli','Pakar','Juara','Bintang utama'];
// Each column describes one visible rule. Limits keep boards readable on phones
// and bound the number of states considered by the single-player solvers.
const gameTiers={
  puzzle:{n:[3,3,3,3,3,4,4,4,4,4],walk:[14,18,24,32,42,52,68,84,108,138],distance:[6,8,10,12,14,16,18,21,24,28]},
  labirin:{n:[6,7,8,8,9,10,10,11,12,13],keys:[0,0,1,2,2,2,3,3,3,4]},
  sandi:{n:[4,4,5,5,6,5,6,6,6,6],size:[3,3,3,3,3,4,4,4,5,5],given:[1,0,1,0,0,0,1,0,1,0],extra:[3,3,2,2,1,2,1,1,1,0]},
  sos:{n:[4,4,4,5,5,5,6,6,6,7],opening:[0,1,2,1,2,3,2,3,4,4]},
  tangga:{n:[6,6,6,7,7,7,8,8,8,9],up:[2,3,3,3,3,4,4,4,5,5],down:[1,1,2,2,3,3,3,4,4,5]},
  kata:{bank:[0,0,0,1,1,1,2,2,2,2],length:[3,4,5,4,5,6,4,5,6,7],lives:[5,5,4,5,4,3,4,3,3,2],hints:[2,1,1,2,1,1,2,1,1,1]},
  balap:{length:[24,28,32,36,40,44,48,54,60,66],delay:[1200,1140,1080,1000,940,880,820,760,700,640]}
};
function gameRule(id,level){
  return Object.fromEntries(Object.entries(gameTiers[id]).map(([key,values])=>[key,values[level-1]]));
}
function gameDetail(id,l){
  if(id==='catur')return ['Belajar menggerakkan bidak','Mulai menjaga pusat','Kenali ancaman','Lebih cermat menangkap','Periksa balasan lawan','Timbang beberapa balasan','Pertahankan bidakmu','Rencanakan pertukaran','Hindari jebakan taktis','Pencarian taktik terdalam'][l-1];
  const t=gameRule(id,l);
  switch(id){
    case 'puzzle':return t.n+' × '+t.n+' · acakan '+t.walk+'+ geser';
    case 'labirin':return t.n+' × '+t.n+' · '+t.keys+' kunci';
    case 'sandi':return t.size+' posisi · '+t.n+' bentuk'+(t.given?' · 1 posisi dibantu':'');
    case 'sos':return t.n+' × '+t.n+' · '+t.opening+' huruf awal';
    case 'tangga':return t.n*t.n+' petak · '+t.up+' tangga, '+t.down+' ular';
    case 'kata':return t.length+' kata dari pelajaranmu · '+t.lives+' kesempatan';
    case 'balap':return t.length+' ruas · '+(t.delay/1000).toLocaleString('id')+' detik/ruas';
  }
}
function stageDetails(id,l,stage){
  const n=(l-1)*10+stage;
  if(id==='catur')return 'Komputer makin teliti memilih langkah.';
  if(id==='sos')return 'Komputer makin cermat memilih letak huruf.';
  if(id==='tangga')return 'Peluang komputer mendapat pilihan dadu tambahan: '+(n-1)+'%.';
  const t=gameRule(id,l);
  if(id==='kata')return (t.length+stage-1)+' kata · '+t.lives+' kesempatan';
  if(id==='balap')return (t.length+n-1)+' ruas · '+((t.delay-4*(stage-1))/1000).toLocaleString('id')+' detik/ruas';
  if(id==='puzzle')return 'Acakan minimal '+(t.walk+n-1)+' geser.';
  if(id==='labirin')return 'Batas langkah: rute terpendek + '+(101-n)+'.';
  return (13-stage)+' kesempatan menebak kode.';
}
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
  start(l,stage=1){const t=gameRule('puzzle',l);t.walk+=(l-1)*10+stage-1;t.distance+=Math.floor((stage-1)/3);return {n:t.n,tiles:tileWalk(t.n,t.walk+2*randInt(4),t.distance),moves:0,goal:t.walk+6,peek:false,level:l};},
  act(s,action){
    if(action==='peek'){s.peek=!s.peek;return;}
    if(action==='labels'){s.hideNumbers=!s.hideNumbers;return;}
    const blank=s.tiles.indexOf(0);
    const dirs={left:blank+1,right:blank-1,up:blank+s.n,down:blank-s.n};
    const p=action in dirs?dirs[action]:Number(action);
    if(!Number.isInteger(p)||!adjacent(blank,s.n).includes(p))return {message:'Pilih keping yang bersisian dengan ruang kosong.'};
    [s.tiles[blank],s.tiles[p]]=[s.tiles[p],0];s.moves++;
  },
  won:s=>s.tiles.every((v,i)=>v===(i+1)%s.tiles.length),
  score:s=>Math.max(10,100-Math.max(0,s.moves-(s.goal??[14,40,86][s.level-1]))),
  view(s){
    const blank=s.tiles.indexOf(0);
    return '<p class="game-rule">Ketuk keping di sebelah ruang kosong. Susun angka dari kiri ke kanan dengan ruang kosong di kanan bawah. Tombol panah menggeser keping ke arah panah.</p><div class="game-status"><b>'+s.moves+(s.moveLimit?' / '+s.moveLimit:'')+' langkah</b><button data-board-act="labels" aria-pressed="'+!!s.hideNumbers+'">'+(s.hideNumbers?'Tampilkan angka':'Sembunyikan angka')+'</button><button data-board-act="peek">'+(s.peek?'Tutup contoh':'Lihat gambar utuh')+'</button></div>'+
      (s.peek?'<img class="puzzle-peek" src="puzzle-karang.webp" alt="Pola akhir terumbu karang dengan gurita mint.">':'')+
      '<div class="tile-board" style="--n:'+s.n+'">'+s.tiles.map((tile,i)=>{
        if(!tile)return '<span class="tile-hole" role="img" aria-label="Ruang kosong"></span>';
        const x=(tile-1)%s.n,y=Math.floor((tile-1)/s.n),near=adjacent(blank,s.n).includes(i);
        return '<button data-piece="keping-'+tile+'" data-board-act="'+i+'" aria-label="Keping '+tile+(near?', bisa digeser':'')+'" '+(near?'':'disabled')+' style="background-position:'+x*100/(s.n-1)+'% '+y*100/(s.n-1)+'%">'+(s.hideNumbers?'':'<span>'+tile+'</span>')+'</button>';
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
  start(l,stage=1){
    const t=gameRule('labirin',l),n=t.n,cells=Array(n*n).fill(0),seen=new Set([0]),stack=[0];
    while(stack.length){
      const at=stack.at(-1),x=at%n,y=Math.floor(at/n);
      const options=mazeDirs.filter(d=>x+d[1]>=0&&x+d[1]<n&&y+d[2]>=0&&y+d[2]<n&&!seen.has(at+d[1]+n*d[2]));
      if(!options.length){stack.pop();continue;}
      const d=options[randInt(options.length)],dest=at+d[1]+d[2]*n;
      cells[at]|=d[3];cells[dest]|=d[4];seen.add(dest);stack.push(dest);
    }
    const s={n,cells,pos:0,exit:n*n-1,keys:[],mask:0,moves:0,trail:[0]};
    let choices=Array.from({length:n*n-2},(_,i)=>i+1).filter(i=>mazeWays(s,i).length===1);
    if(choices.length<t.keys)choices=Array.from({length:n*n-2},(_,i)=>i+1);
    if(typeof tujuanLabirin==='function')tujuanLabirin(s,l);
    else{s.keys=shuffle(choices).slice(0,t.keys);s.optimum=mazeDistance(s,0);}
    s.moveLimit=s.optimum+101-((l-1)*10+stage);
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
  lost:s=>s.moves>=s.moveLimit,
  score:s=>Math.max(10,100-Math.max(0,s.moves-s.optimum)),
  view(s){
    const keys=s.keys.filter((_,i)=>s.mask&(1<<i)).length,dirs=mazeWays(s,s.pos).map(x=>x[0]);
    return '<p class="game-rule">Bawa bintang ke roket. Ikuti celah di antara dinding dengan tombol arah, papan ketik, atau usapan satu langkah.'+(s.keys.length?' Ambil semua kunci terlebih dahulu.':'')+'</p><div class="game-status"><b>'+s.moves+(s.moveLimit?' / '+s.moveLimit:'')+' langkah</b><b>'+(s.keys.length?'Kunci '+keys+'/'+s.keys.length:'Tujuan · roket')+'</b></div><div class="maze-board" role="img" aria-label="Peta labirin" style="--n:'+s.n+'">'+s.cells.map((bits,i)=>{
      const k=s.keys.indexOf(i);
      const token=i===s.pos?'⭐':k>=0&&!(s.mask&(1<<k))?'🔑':i===s.exit?'🚀':'';
      return '<span class="'+(s.trail.includes(i)?'visited':'')+'" style="border-width:'+[1,2,4,8].map(b=>(bits&b)?'0':'1.5px').join(' ')+'">'+(i===s.pos?'<i class="board-token" data-piece="maze-star">'+token+'</i>':token)+'</span>';
    }).join('')+'</div><p class="maze-reader">Baris '+(Math.floor(s.pos/s.n)+1)+', kolom '+(s.pos%s.n+1)+'. Jalan terbuka: '+dirs.map(d=>({up:'atas',down:'bawah',left:'kiri',right:'kanan'})[d]).join(', ')+'. Roket di baris '+(1+Math.floor(s.exit/s.n))+', kolom '+(1+s.exit%s.n)+'.'+(s.keys.length?' Kunci yang perlu diambil: '+s.keys.flatMap((v,i)=>s.mask&(1<<i)?[]:['baris '+(1+Math.floor(v/s.n))+' kolom '+(1+v%s.n)]).join(', ')+'.':'')+'</p><div class="dpad">'+[['up','↑','Atas'],['left','←','Kiri'],['down','↓','Bawah'],['right','→','Kanan']].map(([a,i,n])=>'<button data-board-act="'+a+'" aria-label="'+n+'">'+i+'</button>').join('')+'</div>';
  }
};
const gems=[['●','Bulat'],['▲','Segitiga'],['★','Bintang'],['◆','Wajik'],['♥','Hati'],['✚','Plus']];
const codeMasks=new WeakMap();
const formCounts=Array.from({length:64},(_,mask)=>mask.toString(2).replace(/0/g,'').length);
function codeMask(row){
  let mask=codeMasks.get(row);
  if(mask===undefined){mask=row.reduce((bits,v)=>bits|(1<<v),0);codeMasks.set(row,mask);}
  return mask;
}
function signal(a,b){
  let hit=0;for(let i=0;i<a.length;i++)if(a[i]===b[i])hit++;
  return [hit,formCounts[codeMask(a)&codeMask(b)]-hit];
}
function codes(n,size){
  let rows=[[]];for(let i=0;i<size;i++)rows=rows.flatMap(seq=>Array.from({length:n},(_,x)=>x).filter(x=>!seq.includes(x)).map(x=>seq.concat(x)));return rows;
}
function uniqueHints(answer,pool){
  let possible=pool.slice();const hints=[];
  while(possible.length>1){
    let best=null;
    for(const guess of shuffle(pool).slice(0,pool.length>120?24:40)){
      const [hit,near]=signal(guess,answer);if(hit===answer.length)continue;
      const kept=possible.filter(p=>{const a=signal(guess,p);return a[0]===hit&&a[1]===near;});
      if(kept.length<possible.length&&(!best||kept.length<best.kept.length))best={guess,hit,near,kept};
      if(kept.length===1)break;
    }
    if(!best){
      const guess=possible.find(p=>p.some((v,i)=>v!==answer[i]));
      const [hit,near]=signal(guess,answer);
      best={guess,hit,near,kept:possible.filter(p=>{const r=signal(guess,p);return r[0]===hit&&r[1]===near;})};
    }
    hints.push({guess:best.guess,hit:best.hit,near:best.near});possible=best.kept;
  }
  return hints;
}
function jewel(n){return '<span class="gem gem-'+n+'" aria-label="'+gems[n][1]+'">'+gems[n][0]+'</span>';}
const codeGame={
  start(l,stage=1){
    const {n,size,extra,given}=gameRule('sandi',l),pool=codes(n,size);
    const answer=typeof ambilMisi==='function'?pool[ambilMisi('kode-'+l,pool.map((_,i)=>i))[0]]:pool[randInt(pool.length)];
    const hints=uniqueHints(answer,pool);
    const reserve=shuffle(pool.filter(seq=>!hints.some(h=>h.guess===seq)&&seq!==answer)).slice(0,extra).map(guess=>{const [hit,near]=signal(guess,answer);return {guess,hit,near};});
    return {n,size,answer,hints,reserve,limit:13-stage,given:given?randInt(size):-1,draft:[],attempts:[],done:false};
  },
  act(s,a){
    if(a==='clue'&&s.reserve?.length){s.hints.push(s.reserve.shift());return {message:'Satu petunjuk baru terbuka.'};}
    if(a==='erase'){s.draft.pop();return;}
    if(a==='guess'){
      if(s.draft.length!==s.size)return;
      const guess=s.draft.slice(),[hit,near]=signal(guess,s.answer);
      if(s.attempts.some(r=>r.guess.every((v,i)=>v===guess[i]))){s.draft=[];return {message:'Tebakan ini sudah diperiksa. Coba susunan yang berbeda.'};}
      s.attempts.push({guess,hit,near});s.done=hit===s.size;s.draft=[];
      return {message:s.done?'Kode terbuka!':'Petunjuk dari tebakanmu sudah ditambahkan.'};
    }
    const n=Number(a);if(Number.isInteger(n)&&n>=0&&n<s.n&&s.draft.length<s.size&&!s.draft.includes(n))s.draft.push(n);
  },
  won:s=>s.done,lost:s=>s.attempts.length>=s.limit,score:s=>Math.max(10,100-12*(s.attempts.length-1)),
  view(s){
    const clues=s.hints.concat(s.attempts);return '<p class="game-rule">Temukan '+s.size+' bentuk berbeda.'+(s.limit?' Sisa tebakan: '+(s.limit-s.attempts.length)+'.':'')+' <b>Tepat</b> berarti bentuk dan posisi cocok. <b>Pindah</b> berarti bentuknya ada, tetapi tempatnya berbeda.</p>'+
      (Number.isInteger(s.given)&&s.given>=0?'<p class="game-label">Posisi '+(1+s.given)+' berisi '+gems[s.answer[s.given]][1].toLowerCase()+'.</p>':'')+'<table class="code-clues"><caption>Petunjuk kode</caption><thead><tr><th>Susunan</th><th>Tepat</th><th>Pindah</th></tr></thead><tbody>'+clues.map(r=>'<tr><td>'+r.guess.map(jewel).join('')+'</td><td>'+r.hit+'</td><td>'+r.near+'</td></tr>').join('')+'</tbody></table>'+
      (s.reserve?.length?'<div class="actions"><button class="small-action" data-board-act="clue">Buka petunjuk tambahan ('+s.reserve.length+')</button></div>':'')+'<p class="game-label">Susunanmu</p><div class="code-slots">'+Array.from({length:s.size},(_,i)=>s.draft[i]===undefined?'<span class="empty-slot">·</span>':jewel(s.draft[i])).join('')+'</div><div class="code-palette">'+gems.slice(0,s.n).map((g,n)=>'<button aria-label="'+g[1]+'" data-board-act="'+n+'" '+(s.draft.includes(n)||s.draft.length===s.size?'disabled':'')+'>'+jewel(n)+'</button>').join('')+'</div>'+
      '<div class="actions"><button class="bigbtn light" data-board-act="erase" '+(!s.draft.length?'disabled':'')+'>Hapus terakhir</button><button class="bigbtn" data-board-act="guess" '+(s.draft.length!==s.size?'disabled':'')+'>Periksa kode</button></div>';
  }
};
const sosPatterns=new Map();
function sosLines(board,n,pos){
  if(!sosPatterns.has(n)){
    const groups=Array.from({length:n*n},()=>[]);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
      const endX=x+2*dx,endY=y+2*dy;
      if(endX<0||endY<0||endX>=n||endY>=n)continue;
      const ids=[y*n+x,(y+dy)*n+x+dx,endY*n+endX];
      for(const i of ids)groups[i].push(ids);
    }
    sosPatterns.set(n,groups);
  }
  return sosPatterns.get(n)[pos].filter(([a,b,c])=>board[a]==='S'&&board[b]==='O'&&board[c]==='S');
}
function sosPut(s,i,char,who){
  s.board[i]=char;s.last=i;
  const lines=sosLines(s.board,s.n,i);s.scores[who]+=lines.length;s.lines.push(...lines.map(ids=>({ids,who})));return lines.length;
}
function sosBot(s){
  const strength=s.level+((s.stage||1)-1)/10;
  let best=-Infinity,picks=[];
  for(let i=0;i<s.board.length;i++)if(!s.board[i])for(const c of ['S','O']){
    s.board[i]=c;const gain=sosLines(s.board,s.n,i).length;let risk=0,chain=0,threats=0;
    if((!gain&&strength>=3)||(gain&&strength>=6)){
      for(let j=0;j<s.board.length;j++)if(!s.board[j])for(const v of ['S','O']){
        s.board[j]=v;const next=sosLines(s.board,s.n,j).length;if(gain)chain=Math.max(chain,next);else{risk=Math.max(risk,next);if(next)threats++;}s.board[j]='';
      }
    }
    s.board[i]='';const score=gain*(3+strength)+chain*(strength/2)-risk*(strength/2)-threats*(strength>=8?.12:0)+Math.random()*(5.4-strength*.46);
    if(score>best){best=score;picks=[i,c];}
  }
  return picks;
}
const sosGame={
  start(l,stage=1){const {n}=gameRule('sos',l),s={n,level:l,stage,board:Array(n*n).fill(''),letter:'S',scores:[0,0],lines:[],last:-1};if(typeof hurufAwalSos==='function')hurufAwalSos(s);return s;},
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
    return '<p class="game-rule">Pilih S atau O, lalu ketuk petak kosong. Setiap garis S–O–S lurus atau diagonal bernilai satu poin dan memberimu giliran tambahan. Papan penuh mengakhiri permainan.'+(s.preplaced?' Ada '+s.preplaced+' huruf awal bersama di papan.':'')+'</p><div class="game-status"><b>Kamu '+s.scores[0]+'</b><b>Komputer '+s.scores[1]+'</b></div><div class="letter-select">'+['S','O'].map(c=>'<button data-board-act="'+c+'" aria-pressed="'+(s.letter===c)+'">'+c+'</button>').join('')+'</div><div class="sos-board" style="--n:'+s.n+'">'+s.board.map((c,i)=>'<button class="'+(marked.has(i)?'linked ':'')+(s.last===i?'latest':'')+'" data-board-act="'+i+'" '+(c?'disabled':'')+' aria-label="Baris '+(1+Math.floor(i/s.n))+', kolom '+(1+i%s.n)+', '+(c||'kosong')+'">'+(c||'·')+'</button>').join('')+'</div>';
  }
};
function defaultJumps(l){
  const {n,up,down}=gameRule('tangga',l),end=n*n;
  return Array.from({length:up+down},(_,i)=>i<up?[2+2*i,end-2-2*i]:[end-2-2*i,2+2*i]);
}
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
  start(l,stage=1){const {n}=gameRule('tangga',l);return {n,level:l,stage,jumps:typeof papanTanggaBaru==='function'?papanTanggaBaru(l):defaultJumps(l),pos:[1,1],dice:[],moves:0,last:'Kamu mulai di petak 1.'};},
  act(s,a){
    if(a==='roll'){if(s.dice.length)return;s.dice=rollDice(s.level);return {message:'Hasil dadu '+s.dice.join(' dan ')+'.'};}
    const index=Number(a);if(!Number.isInteger(index)||!s.dice[index])return;
    const d=s.dice[index],old=s.pos[0];s.pos[0]=snakeFall(s,old,d);s.moves++;
    const tell=(who,from,die,to)=>{const next=from+die;return who+' melempar '+die+(next>s.n*s.n?', tetap di '+from:next===to?', tiba di '+to:next<to?', naik tangga '+next+' ke '+to:', turun lewat ular '+next+' ke '+to)+'.';};
    let msg=tell('Kamu',old,d,s.pos[0]);s.dice=[];
    if(!this.won(s)){
      const other=s.pos[1],choices=rollDice(s.level);
      if(Math.random()<((s.level-1)*10+(s.stage||1)-1)/100)choices.push(1+randInt(6));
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
function gameCards(locked=false){
  return '<div class="game-grid" aria-label="Daftar permainan">'+Object.entries(tamanInfo).map(([id,[name,art,description,color]])=>{
    const title=clay(art)+'<div><h2>'+name+'</h2><p>'+description+'</p>';
    if(locked)return '<article class="game-card game-preview tone-'+color+'" aria-disabled="true">'+title+'<small><span aria-hidden="true">🔒</span> Terkunci · 10 level × 10 stage</small></div></article>';
    const done=completedStages(id);
    return '<a class="game-card tone-'+color+'" href="#game/'+id+'">'+title+'<small>'+(done===100?'100/100 stage selesai':done+'/100 stage · '+stageLabel(done+1))+'</small></div></a>';
  }).join('')+'</div>';
}
function gameHero(description){
  return '<section class="game-hero">'+clay('game')+'<div><h1>Taman Game</h1><p>'+description+'</p></div></section>';
}
function gameMenu(){
  gameRound=null;gameMessage='';
  main.innerHTML=gameHero('Pilih permainan, lalu tentukan tingkat tantanganmu.')+lifeSummary()+gameCards();
}
let gateRequest=0;
async function gameRoute(id,level,stage){
  const entry=!!parkEntry();
  if(!wajibPilihKelas(true)){
    if(entry){clearTimeout(raceTick);gameRound=null;panelPilihanKelas();return;}
    clearTimeout(raceTick);gameRound=null;gameMessage='';
    const preview=gameHero('Intip delapan permainan. Pilih jenjangmu dan kumpulkan 100 bintang untuk mulai bermain.')+
      '<div class="park-choice"><button class="bigbtn" type="button" data-scroll-jenjang>Pilih jenjangku</button><a href="#pulihkan">Pulihkan pemain</a></div>'+gameCards(true);
    main.insertAdjacentHTML('afterbegin',preview);document.title='Taman Game · Pulau Pintar';return;
  }
  const request=++gateRequest,href=location.hash,user={...walletUser(),seed:legacyStars()};
  clearTimeout(raceTick);
  const current=()=>request===gateRequest&&location.hash===href&&walletUser().profile.key===user.profile.key;
  main.innerHTML='<div class="inner"><section class="sheet"><p role="status">Memeriksa kunci Taman Game…</p></section></div>';
  let state,failed=false;
  try{
    state=await wallet();
    if((entry&&!state.synced)||(!entry&&!state.unlocked&&(state.pending||state.balance||state.synced||player)))state=await syncWallet(user);
  }catch{failed=true;}
  if(!current())return;
  if(entry||state?.unlocked){
    importGameScores(user.profile);
    try{if(navigator.onLine!==false)await syncGameProgress(user.profile);}catch{/* Play the last available level offline. */}
    if(!current())return;
    openGameRoute(id,level,stage);document.title=(main.querySelector('h1')?.textContent||'Taman Game')+' · Pulau Pintar';return;}
  gameRound=null;gameMessage='';
  const balance=state?.balance||0,mixed=topics.find(t=>(t.mix||grade>12)&&t.grade===grade&&t.semester===semester);
  const info=failed?'Saldo terbaru belum bisa diperiksa. Hubungkan internet lalu periksa kembali.':'Kurang '+Math.max(0,100-balance)+' bintang lagi.';
  main.innerHTML=gameHero('Kumpulkan 100 bintang dari kuis '+namaJenjang(grade)+' untuk membuka semua permainan. Bintangmu tetap utuh.')+
    '<section class="park-gate" aria-label="Syarat membuka permainan"><div><b>'+balance+' / 100 bintang</b><progress class="park-progress" aria-label="Bintang untuk membuka taman" max="100" value="'+Math.min(100,balance)+'"></progress><small>'+info+'</small></div>'+
    '<div class="actions">'+btn('Main kuis '+namaJenjang(grade),mixed?route('bab',mixed):'#belajar')+'<button data-recheck-park class="bigbtn light">Periksa saldo</button></div></section>'+
    gameCards(true)+'<p class="player-note"><a href="#pulihkan">Pulihkan pemain dari HP lama</a></p>';
  if(state)paintWallet(state);document.title='Taman Game · Pulau Pintar';
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-recheck-park]'))render();
  if(e.target.closest('[data-scroll-jenjang]')){
    const heading=main.querySelector('#jenjang-taman');heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start'});
  }
});
function openGameRoute(id,level,stage){
  if(!Object.hasOwn(tamanInfo,id)){gameMenu();return;}
  const info=tamanInfo[id],engine=tamanEngine(id);
  if(!engine){main.innerHTML=back('#game','Taman Game')+'<p>Permainan belum selesai dimuat. Muat ulang halaman.</p>';return;}
  const l=Number(level),valid=/^(?:[1-9]|10)$/.test(String(level)),best=gameStorage('scores',{});
  const done=completedGame(id),next=Math.min(10,done+1);
  if(!valid||l>next){gameRound=null;gameMessage='';main.innerHTML='<div class="inner">'+back('#game','Taman Game')+'<section class="sheet game-setup">'+clay(info[1])+'<h1>'+info[0]+'</h1><p>'+info[2]+'</p><h2>Pilih level</h2><p>'+(l>next&&valid?'Level '+l+' masih terkunci. ':'')+(done===10?'Semua level sudah dimenangkan.':done+' dari 10 level selesai. Selesaikan 10 stage di level '+next+' untuk melanjutkan.')+'</p>'+(completedStages(id)>0&&completedStages(id)<100?btn('Lanjut '+stageLabel(completedStages(id)+1),stageHref(id,completedStages(id)+1)):'')+'<p data-progress-status role="status"></p><div class="game-levels">'+gameLevels.map((label,i)=>{
    const k=id+'/'+(i+1);
    if(i+1>next)return '<div class="level-option level-locked" aria-disabled="true"><b>Level '+(i+1)+' · '+label+'</b><small>Terkunci · menangkan level '+i+'</small></div>';
    return '<a href="#game/'+k+'" data-enter-game class="level-option">'+clay(['biologi','roket','bintang'][Math.min(2,Math.floor(i/3))])+'<b>Level '+(i+1)+' · '+label+'</b><small>'+((i<done?'Menang · ':'')+(Number.isFinite(best[k])?'Rekor '+best[k]+' poin':gameDetail(id,i+1)))+'</small></a>';
  }).join('')+'</div></section></div>';progressStatus(walletUser().profile);return;}
  const completed=completedStages(id),allowed=Math.min(10,Math.max(1,completed-(l-1)*10+1));
  const st=Number(stage);
  if(!/^(?:[1-9]|10)$/.test(String(stage))||st>allowed){
    gameRound=null;gameMessage='';
    const target=Math.min(completed+1,l*10,100);
    const cards=Array.from({length:10},(_,i)=>{
      const n=i+1,label='<b>Stage '+n+'</b>';
      return n>allowed?'<div class="level-option level-locked" aria-disabled="true">'+label+'<small>Terkunci · '+stageDetails(id,l,n)+'</small></div>':
        '<a class="level-option" data-enter-stage href="'+stageHref(id,stageNumber(l,n))+'">'+label+'<small>'+(stageNumber(l,n)<=completed?'Sudah menang':'Siap dimainkan')+' · '+stageDetails(id,l,n)+'</small></a>';
    }).join('');
    main.innerHTML='<div class="inner">'+back('#game/'+id,'Pilih level')+'<section class="sheet game-setup"><p class="context">'+info[0]+' · Level '+l+'</p><h1>Pilih stage</h1><p>'+(st>allowed?'Stage ini masih terkunci. ':'')+'Menangkan stage secara berurutan. '+gameDetail(id,l)+'.</p>'+btn('Mainkan '+stageLabel(target),stageHref(id,target))+'<div class="game-levels">'+cards+'</div></section></div>';
    return;
  }
  const key=id+'/'+l+'/'+st,who=player?.key||'tamu',school=gameClass(id),slot=gameSlot(key,school);
  const active=gameRound?.key===key&&gameRound.owner===who&&(!school||gameRound.schoolGrade===school);
  if(!active){
    let saved=gameStorage(slot,null,true);
    if(!saved&&st===1){
      const oldKey=id+'/'+l,old=gameStorage(gameSlot(oldKey,school),null,true)||gameStorage(oldKey,null,true);
      if(old?.key===oldKey&&old.owner===who&&old.id===id&&old.state&&!old.finished&&(!school||!old.schoolGrade||old.schoolGrade===school)){
        if(school&&!old.schoolGrade){old.schoolGrade=school;writeGame(oldKey,old,true);}
        saved={...old,stage:1,key,slot,schoolGrade:school};writeGame(slot,saved,true);
      }
    }
    gameRound=saved?.key===key&&saved.owner===who&&saved.id===id&&saved.stage===st&&saved.state?saved:newGame(id,l,st);
    if(gameRound.id==='balap')gameRound.state.running=false;
    gameMessage='';
  }
  showGame();
}
function gameClass(id){return id==='kata'&&typeof kelasAktif==='function'?kelasAktif():null;}
function gameSlot(key,school){return school?key+'/kelas-'+school:key;}
function newGame(id,l,stage=1){
  const key=id+'/'+l+'/'+stage,schoolGrade=gameClass(id),slot=gameSlot(key,schoolGrade);
  const r={v:1,id,l,stage,key,slot,schoolGrade,owner:player?.key||'tamu',state:tamanEngine(id).start(l,stage),finished:''};
  writeGame(slot,r,true);return r;
}
function showGame(){
  clearTimeout(raceTick);
  const r=gameRound,[name]=tamanInfo[r.id],engine=tamanEngine(r.id);
  let html='<div class="inner game-inner">'+back('#game/'+r.id+'/'+r.l,'Pilih stage')+'<section class="sheet game-sheet"><div class="game-heading">'+clay(tamanInfo[r.id][1])+'<div><p class="context">Taman Game · '+stageLabel(stageNumber(r.l,r.stage))+' · '+gameLevels[r.l-1]+'</p><h1>'+name+'</h1></div></div>';
  if(r.finished){
    const win=r.finished==='win',draw=r.finished==='draw',best=gameStorage('scores',{})[r.key];
    html+='<div class="game-finish">'+(win?confetti():'')+'<div class="prize-orbit">'+sprite(win?'cup':'planet')+'</div><h2>'+(win?'Tantangan selesai!':draw?'Permainan seri':r.id==='balap'?'Mobil menyentuh pembatas':['kata','sandi','labirin'].includes(r.id)?'Kesempatan habis':'Komputer menang')+'</h2><p>'+(r.id==='sos'?'Kamu '+r.state.scores[0]+' · Komputer '+r.state.scores[1]+'<br>':'')+(win?'Skormu <b>'+engine.score(r.state)+' poin</b>. ':'')+(Number.isFinite(best)?'Rekor di perangkat ini '+best+' poin.':'')+'</p><div class="actions">'+(win&&stageNumber(r.l,r.stage)<100?btn('Lanjut '+stageLabel(stageNumber(r.l,r.stage)+1),stageHref(r.id,stageNumber(r.l,r.stage)+1)):'')+'<button class="bigbtn '+(win?'light':'')+'" data-game-new>'+(win?'Ulangi stage':'Coba lagi')+'</button>'+btn('Game lain','#game',true)+'</div></div>';
  }else{
    html+=engine.view(r.state)+'<p class="game-live" role="status">'+esc(gameMessage)+'</p><details class="game-reset"><summary>Mulai ulang permainan</summary><button class="bigbtn light" data-game-new>Mulai dari awal</button></details>';
  }
  if(r.finished==='win')html+='<p data-progress-status role="status"></p>';
  if(r.finished!=='win')html+='<div class="rescue-area">'+lifeSummary()+(r.undo?'<button data-game-rescue class="bigbtn light">Pakai 1 nyawa · kembali satu langkah</button>':'')+'<small>Bintang dari kuis dapat dipakai untuk mengulang satu langkah. <a href="#belajar">Main kuis</a></small><p role="status" data-wallet-message></p></div>';
  main.innerHTML=html+'</section></div>';refreshWallet();if(r.finished==='win')progressStatus(walletUser().profile);
  if(r.id==='balap'&&!r.finished&&r.state.running&&!r.state.manual&&!document.hidden)raceTick=setTimeout(()=>gameAction('tick'),Math.max(0,r.state.tickAt-Date.now()));
}
function gameAction(value){
  if(rescuing||!gameRound||location.hash!=='#game/'+gameRound.key||gameRound.finished)return;
  const r=gameRound,engine=tamanEngine(r.id);
  const positions=piecePositions(),before=JSON.stringify(r.state),info=engine.act(r.state,value);
  if(JSON.stringify(r.state)!==before&&canUndo(r.id,value,before,r.state)){
    r.undo={id:crypto.randomUUID(),state:JSON.parse(before)};
    if(r.id==='balap')r.undo.state.running=false;
  }
  gameMessage=info?.message||'';const win=engine.won(r.state),lost=engine.lost?.(r.state),draw=engine.draw?.(r.state);
  if(win||lost||draw){r.finished=win?'win':draw?'draw':'loss';if(win){const b=gameStorage('scores',{});b[r.key]=Math.max(b[r.key]??0,engine.score(r.state));writeGame('scores',b);recordVictory(r.id,r.l,r.stage);}play(win?'finish':'try');}
  else if(r.id==='kata'&&value.startsWith('word:'))play(r.state.mistakes?'try':'good');
  else if(r.id==='balap'&&value==='drive'&&r.state.running)play('tap');
  else if(r.id!=='balap'&&before!==JSON.stringify(r.state))play('tap');
  writeGame(r.slot||r.key,r,true);showGame();movePieces(positions);
  if(r.finished){const heading=main.querySelector('.game-finish h2');if(heading){heading.tabIndex=-1;heading.focus();}return;}
  if(r.id==='balap'&&value==='tick')return;
  if(r.id==='catur')return;
  const buttons=[...main.querySelectorAll('[data-board-act]:not(:disabled)')];(buttons.find(b=>b.dataset.boardAct===value)||buttons[0]||main.querySelector('[data-game-new]'))?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#game/"]');
  if(link&&/^#game\/[^/]+\/(?:[1-9]|10)$/.test(link.hash))play('start');
  const b=e.target.closest('button');if(!b||!location.hash.startsWith('#game/'))return;
  if(b.hasAttribute('data-game-rescue')){rescueGame();return;}
  if(b.hasAttribute('data-game-new')&&gameRound&&!rescuing){gameRound=newGame(gameRound.id,gameRound.l,gameRound.stage);gameMessage='';play('start');showGame();return;}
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
    case 'puzzle':return !['peek','labels'].includes(value);
    case 'labirin':return true;
    case 'sandi':return value==='guess';
    case 'sos':return !['S','O'].includes(value);
    case 'tangga':return value!=='roll';
    case 'catur':return JSON.parse(before).fen!==after.fen;
    case 'kata':return value.startsWith('word:');
    case 'balap':return value==='tick'||value==='advance';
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
    r.state=undo.state;r.finished='';r.undo=null;save('sessionStorage','game-'+r.owner+'-'+(r.slot||r.key),r);
    if(gameRound===r&&location.hash==='#game/'+r.key){gameMessage='Satu nyawa dipakai. Langkah terakhir dikembalikan.';showGame();}
  }catch{const msg=main.querySelector('[data-wallet-message]');if(msg)msg.textContent='Penyelamatan perlu koneksi ke Turso. Hubungkan internet dan coba lagi dengan langkah yang sama.';}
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
