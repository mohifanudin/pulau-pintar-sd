const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({document:{addEventListener(){}},shuffle:a=>[...a].sort(()=>Math.random()-.5)});
for(const f of ['nyawa.js','game-kata-balap.js','taman-game.js'])vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',f),'utf8'),ctx,{filename:f});
const read=s=>vm.runInContext(s,ctx),{mazeGame,puzzleGame,codeGame,sosGame,snakeGame,wordGame,raceGame}=read('({mazeGame,puzzleGame,codeGame,sosGame,snakeGame,wordGame,raceGame})');
test('25 bintang membeli satu langkah ulang, hadiah dan pendebitan idempoten',()=>{
  const model={balance:0,earned:{},used:{}};
  assert.equal(read('lifePrice'),25);
  assert.equal(ctx.walletChange(model,{attempt:'ronde-a',count:24}).balance,24);
  assert.equal(ctx.walletChange(model,{rescue:'cek'}).ok,false);
  assert.equal(ctx.walletChange(model,{attempt:'ronde-a',count:24}).balance,24);
  assert.equal(ctx.walletChange(model,{attempt:'ronde-b',count:2}).balance,26);
  assert.equal(ctx.walletChange(model,{rescue:'cek'}).balance,1);
  assert.equal(ctx.walletChange(model,{rescue:'cek'}).balance,1);
  assert.equal(ctx.walletChange(model,{rescue:'baru'}).ok,false);
  assert.equal(ctx.walletChange(model,{attempt:'ronde-a',count:20}).balance,1);
});
test('acak puzzle selalu menghasilkan permutasi yang dapat diselesaikan',()=>{
  for(let l=1;l<=3;l++)for(let k=0;k<18;k++){
    const s=puzzleGame.start(l),tiles=s.tiles.filter(Boolean);let inversions=0;
    for(let i=0;i<tiles.length;i++)for(let j=i+1;j<tiles.length;j++)if(tiles[i]>tiles[j])inversions++;
    const bottom=s.n-Math.floor(s.tiles.indexOf(0)/s.n);
    assert.equal((inversions+(s.n%2===0?bottom-1:0))%2,0);
    assert.equal(new Set(s.tiles).size,s.n*s.n);assert(!puzzleGame.won(s));
    const old=s.tiles.indexOf(0);puzzleGame.act(s,String(ctx.adjacent(old,s.n)[0]));assert.notEqual(s.tiles.indexOf(0),old);
  }
});
test('labirin setiap level punya rute ke seluruh kunci dan garis akhir',()=>{
  for(let l=1;l<=3;l++)for(let k=0;k<6;k++){
    const s=mazeGame.start(l);assert(Number.isInteger(s.optimum));let steps=0;
    while(!mazeGame.won(s)&&steps++<=s.optimum){
      const current=ctx.mazeDistance(s,s.pos,s.mask);
      const next=ctx.mazeWays(s,s.pos).find(([,p])=>{const key=s.keys.indexOf(p),mask=key<0?s.mask:s.mask|(1<<key);return ctx.mazeDistance(s,p,mask)===current-1;});assert(next);
      mazeGame.act(s,next[0]);
    }assert(mazeGame.won(s));assert.equal(s.moves,s.optimum);assert.equal(mazeGame.score(s),100);
  }
});
test('kode selalu dapat disimpulkan dari petunjuk awal tanpa menebak',()=>{
  for(let l=1;l<=3;l++)for(let k=0;k<12;k++){
    const s=codeGame.start(l);
    const ev=ctx.codes(s.n,s.size).filter(p=>s.hints.every(h=>ctx.signal(p,h.guess).join(',')===[h.hit,h.near].join(',')));
    assert.equal(ev.length,1);for(const n of ev[0])codeGame.act(s,String(n));codeGame.act(s,'guess');assert(codeGame.won(s));
  }
});
test('SOS mendeteksi dua garis sekaligus dan mengakhiri papan penuh',()=>{
  const s=sosGame.start(1);s.board[0]='S';s.board[1]='O';s.board[6]='O';s.board[10]='S';
  sosGame.act(s,'2');assert.equal(s.scores[0],2);assert.equal(s.lines.length,2);
  while(s.board.includes(''))sosGame.act(s,String(s.board.indexOf('')));
  assert(sosGame.won(s)||sosGame.lost(s)||sosGame.draw(s));
});
test('ular tangga mematuhi panah, pendaratan pas, dan dua pilihan dadu',()=>{
  for(let l=1;l<=3;l++){
    const s=snakeGame.start(l),end=s.n*s.n;
    for(const [from,to] of s.jumps)assert.equal(ctx.snakeFall(s,from-1,1),to);
    assert.equal(ctx.snakeFall(s,end-1,2),end-1);
    snakeGame.act(s,'roll');assert.equal(new Set(s.dice).size,l===1?1:2);
    s.pos[0]=end-1;s.dice=[1];snakeGame.act(s,'0');assert(snakeGame.won(s));
  }
});
test('tebak kata, kesempatan, dan balap tiga tingkat bisa dituntaskan',()=>{
  for(let l=1;l<=3;l++){
    const w=wordGame.start(l);for(const idx of w.deck){const word=read('wordCards')[l-1][idx][0];wordGame.act(w,'word:'+word);}assert(wordGame.won(w));
    const lose=wordGame.start(l);for(const a of ['aa','bb','cc','dd'])wordGame.act(lose,'word:'+a);assert(wordGame.lost(lose));
    const r=raceGame.start(l);raceGame.act(r,'drive');let lane=1;
    for(let i=0;i<r.len;i++){const next=r.road[i].coin;assert(Math.abs(lane-next)<=1);if(next!==lane)raceGame.act(r,next<lane?'left':'right');raceGame.act(r,'tick');lane=next;}
    assert(raceGame.won(r));assert.equal(raceGame.score(r),100);
  }
});
