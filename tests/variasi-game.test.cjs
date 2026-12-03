const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({document:{addEventListener(){}},performance});
const run=code=>vm.runInContext(code,context);
run(`let seed=73129;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  function shuffle(values){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  const esc=x=>String(x),clay=x=>x;`);
for(const f of ['chess/chess-engine.js','catur.js','game-kata-balap.js','taman-game.js','variasi-game.js']){
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',f),'utf8'),context,{filename:f});
}
const {snakeGame,puzzleGame,mazeGame,sosGame,codeGame,raceGame,wordGame,wordCards,caturPintar}=run('({snakeGame,puzzleGame,mazeGame,sosGame,codeGame,raceGame,wordGame,wordCards,caturPintar})');
const clone=obj=>JSON.parse(JSON.stringify(obj));

test('papan ular tangga beragam, tujuan dapat dicapai dari setiap petak',()=>{
  for(let l=1;l<=10;l++){
    const variants=new Set();
    for(let i=0;i<35;i++){
      const s=snakeGame.start(l),end=s.n*s.n,reverse=Array.from({length:end+1},()=>[]);
      variants.add(JSON.stringify(s.jumps));
      assert.equal(new Set(s.jumps.flat()).size,s.jumps.length*2);
      assert.equal(s.jumps.filter(([a,b])=>a<b).length,context.gameRule('tangga',l).up);
      for(const [a,b] of s.jumps)assert(a>1&&a<end&&b>1&&b<end&&Math.abs(a-b)>=s.n);
      for(let p=1;p<end;p++)for(let d=1;d<=6;d++)reverse[context.snakeFall(s,p,d)].push(p);
      const seen=new Set([end]);for(const p of seen)for(const v of reverse[p])seen.add(v);
      assert.equal(seen.size,end);
    }
    assert(variants.size>30);
  }
});
test('semua bintang balap dapat dijangkau dengan satu kemudi per ruas, termasuk tempo manual dan pemulihan',()=>{
  for(let l=1;l<=10;l++){
    const patterns=new Set();
    for(let k=0;k<18;k++){
      let s=raceGame.start(l);patterns.add(s.kind);raceGame.act(s,'pace');raceGame.act(s,'drive');
      for(let i=0;i<s.len;i++){
        const {coin,blocking,route}=s.road[i];assert(!blocking.includes(coin));assert(!blocking.includes(route));
        assert(Math.abs(s.lane-coin)<=1);
        if(s.lane!==coin)raceGame.act(s,s.lane<coin?'right':'left');
        raceGame.act(s,'advance');if(i===8)s=clone(s);
      }
      assert(raceGame.won(s));assert.equal(raceGame.score(s),100);
    }
    assert.equal(patterns.size,3);
  }
});
test('kode dapat disimpulkan sejak awal, ukuran setiap level sesuai aturan dan bantuan tambahan benar',()=>{
  for(let l=1;l<=10;l++){
    const rule=context.gameRule('sandi',l),seen=new Set();
    for(let i=0;i<5;i++){
      const s=codeGame.start(l);assert.equal(s.size,rule.size);assert.equal(s.reserve.length,rule.extra);const key=s.answer.join();assert(!seen.has(key));seen.add(key);
      const possibles=context.codes(s.n,s.size).filter(p=>s.hints.every(h=>context.signal(h.guess,p).join()===[h.hit,h.near].join()));
      assert.equal(possibles.length,1);assert.equal(possibles[0].join(),key);
      codeGame.act(s,'clue');const h=s.hints.at(-1);assert.equal(context.signal(h.guess,s.answer).join(),[h.hit,h.near].join());
      const recovered=clone(s);for(const x of s.answer)codeGame.act(recovered,String(x));codeGame.act(recovered,'guess');assert(codeGame.won(recovered));
    }
  }
});
test('labirin menyebarkan roket ke ujung, kunci semuanya terjangkau dan posisi tersedia bagi pembaca layar',()=>{
  for(let l=1;l<=10;l++){
    const exits=new Set();
    for(let i=0;i<12;i++){const s=mazeGame.start(l);exits.add(s.exit);assert.equal(s.keys.length,context.gameRule('labirin',l).keys);assert(!s.keys.includes(s.exit));assert(Number.isInteger(s.optimum)&&s.optimum>0);assert.equal(context.mazeWays(s,s.exit).length,1);assert.match(mazeGame.view(s),/Roket di baris/);}
    assert(exits.size>=4);
  }
});
test('puzzle tetap solvabel dari acakan menantang dan penomoran opsional mempertahankan label aksesibel',()=>{
  for(let l=1;l<=10;l++)for(let k=0;k<15;k++){
    const s=puzzleGame.start(l),values=s.tiles.filter(Boolean);
    let inv=0;values.forEach((v,i)=>values.slice(i+1).forEach(w=>{if(v>w)inv++;}));
    const holeRowFromBottom=s.n-Math.floor(s.tiles.indexOf(0)/s.n);
    assert.equal((inv+(s.n%2===0?holeRowFromBottom-1:0))%2,0);
    const distance=s.tiles.reduce((sum,v,i)=>v?sum+Math.abs((v-1)%s.n-i%s.n)+Math.abs(Math.floor((v-1)/s.n)-Math.floor(i/s.n)):sum,0);
    assert(distance>=context.gameRule('puzzle',l).distance);puzzleGame.act(s,'labels');assert.match(puzzleGame.view(s),/aria-label="Keping/);assert(!puzzleGame.view(s).includes('<span>1</span>'));
  }
});
test('tebak kata menghindari pengulangan ronde berurutan dan SOS tidak menghadiahkan garis langsung',()=>{
  for(let l=1;l<=10;l++){
    let prev=[];assert.equal(new Set(wordCards[context.gameRule('kata',l).bank].map(r=>r[0])).size,20);
    for(let i=0;i<10;i++){
      const w=wordGame.start(l);assert(w.deck.every(n=>!prev.includes(n)));prev=w.deck;
      for(const n of w.deck)wordGame.act(w,'word:'+wordCards[w.bank][n][0]);assert(wordGame.won(w));
      const s=sosGame.start(l);if(l>1)assert.equal(s.board.filter(Boolean).length,context.gameRule('sos',l).opening);
      for(let j=0;j<s.board.length;j++)if(!s.board[j]){for(const c of ['S','O']){s.board[j]=c;assert.equal(context.sosLines(s.board,s.n,j).length,0);}s.board[j]='';}
      const before=s.board.filter(Boolean).length;sosGame.act(s,String(s.board.indexOf('')));assert(s.board.filter(Boolean).length>before);
    }
  }
});
test('respon catur untuk e4 memakai beberapa pembukaan legal pada tiap tingkat',()=>{
  for(let l=1;l<=10;l++){
    const openings=new Set();for(let i=0;i<6;i++){
      const s=caturPintar.start(l);caturPintar.act(s,'sq:e2');caturPintar.act(s,'sq:e4');assert.equal(s.plies.length,2);
      openings.add(s.plies[1].san);const game=new context.PulauChess();s.plies.forEach(m=>game.move(m.san));assert.equal(game.fen(),s.fen);
    }
    assert(openings.size>=3);
  }
});
test('800 stage memuat aturan bertingkat; ronde kata tahan muat ulang dan pindah kelas termasuk migrasi sesi lawas',()=>{
  const c=vm.createContext({document:{addEventListener(){}},performance,player:null,main:{innerHTML:''},currentGrade:2,
    storage:new Map(),clay:()=>'',back:()=>'',btn:()=>'',lifeSummary:()=>'',shuffle:a=>Array.from(a),esc:String});
  for(const f of ['chess/chess-engine.js','catur.js','game-kata-balap.js','taman-game.js','variasi-game.js']){
    vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',f),'utf8'),c);
  }
  vm.runInContext(`const victories={};
    function completedStages(id){return victories[id]||0;}function completedGame(id){return Math.floor(completedStages(id)/10);} function stageNumber(l,s){return(l-1)*10+s;} function stageLabel(n){return String(n);} function stageHref(id,n){return '#game/'+id+'/'+n;} function walletUser(){return {profile:{key:'test'}};} function progressStatus(){}
    function kelasAktif(){return currentGrade;}function gameStorage(k,d){const s=storage.get(k);return s?JSON.parse(s):d;}
    function writeGame(k,v){storage.set(k,JSON.stringify(v));} function showGame(){main.current=gameRound;}`,c);
  const ids=vm.runInContext('Object.keys(tamanInfo)',c);
  for(const id of ids){
    const details=new Set();
    for(let l=1;l<=10;l++){
      c.openGameRoute(id,String(l));assert.match(c.main.innerHTML,/Pilih stage/);
      for(let st=1;st<=10;st++){
        if(st<10){c.openGameRoute(id,String(l),String(st+1));assert.match(c.main.innerHTML,/masih terkunci/);}
        if(l<10){c.openGameRoute(id,String(l+1),'1');assert.match(c.main.innerHTML,/masih terkunci/);}
        c.openGameRoute(id,String(l),String(st));const r=c.main.current;
        assert.equal(r.id,id);assert.equal(r.l,l);assert.equal(r.stage,st);assert(r.state);
        vm.runInContext('victories['+JSON.stringify(id)+']='+String((l-1)*10+st),c);
      }
      const detail=c.gameDetail(id,l);assert(!detail.includes('undefined'));details.add(id==='catur'?detail:JSON.stringify(c.gameRule(id,l)));
    }
    assert.equal(details.size,10,id);
    for(const invalid of ['0','11','1.5','01','1e1']){c.openGameRoute(id,invalid);assert.match(c.main.innerHTML,/Pilih level/);assert.equal((c.main.innerHTML.match(/data-enter-game/g)||[]).length,10);}
  }
  const old={v:1,id:'kata',l:3,key:'kata/3',owner:'tamu',state:{level:3,deck:[0,1,2,3,4],round:1,hints:1,mistakes:0,spent:0,tries:[],over:false},finished:''};
  c.storage.clear();vm.runInContext('gameRound=null',c);c.writeGame('kata/3',old);c.openGameRoute('kata','3','1');
  assert.equal(c.main.current.state.round,1);assert.equal(c.main.current.schoolGrade,2);
  const word=c.main.current.state;vm.runInContext('wordGame',c).act(word,'word:simetri');assert.equal(word.round,2);
  c.writeGame(c.main.current.slot,c.main.current);
  c.currentGrade=4;c.openGameRoute('kata','3','1');assert.equal(c.main.current.schoolGrade,4);assert.equal(c.main.current.state.round,0);
  c.currentGrade=2;c.openGameRoute('kata','3','1');assert.equal(c.main.current.state.round,2);
});
