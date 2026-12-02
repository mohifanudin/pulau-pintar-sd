'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./chess-engine.js');
require('../catur.js');
const app=globalThis.caturPintar, Chess=globalThis.PulauChess;

function position(fen, level=3) {
  const state=app.start(level);
  state.initialFen=fen;
  state.fen=new Chess(fen).fen();
  return state;
}
function move(state,from,to) {
  app.act(state,'sq:'+from);
  return app.act(state,'sq:'+to);
}

test('posisi awal standar, papan berkoordinat, dan sepuluh tingkat bot legal',()=>{
  assert.equal(new Chess().perft(3),8902);
  for(const level of [1,2,3,4,5,6,7,8,9,10]){
    const s=app.start(level), before=app.view(s);
    assert.equal((before.match(/data-board-act="sq:/g)||[]).length,64);
    assert.equal((before.match(/tabindex="0"/g)||[]).length,1);
    app.act(s,'sq:e2');
    const html=app.view(s);
    assert.match(html,/aria-label="e4, kosong, tujuan legal"/);
    assert.match(html,/aria-label="e3, kosong, tujuan legal"/);
    app.act(s,'sq:e4');assert.equal(s.plies.length,2);
    assert.equal(s.plies[0].san,'e4');assert.equal(s.plies[1].color,'b');
    const replay=new Chess();s.plies.forEach(m=>replay.move(m));assert.equal(s.fen,replay.fen());assert.equal(replay.turn(),'w');
    const saved=JSON.parse(JSON.stringify(s));
    assert.match(app.view(saved),/Giliranmu|skak/i);
    app.act(saved,'hint');assert.ok(replay.moves({square:saved.hint.from,verbose:true}).some(m=>m.to===saved.hint.to));
    app.act(saved,'sq:'+saved.hint.to);
    assert.equal(saved.plies.length,4);
    assert.equal(s.level,level);
  }
});

test('petunjuk bisa langsung dimainkan dan masukan ilegal tidak mengubah posisi',()=>{
  const s=app.start(2),fen=s.fen;
  app.act(s,'sq:a7');app.act(s,'sq:e2');app.act(s,'sq:e5');
  assert.equal(s.plies.length,0);assert.equal(s.fen,fen);
  app.act(s,'cancel');app.act(s,'hint');
  const {from,to}=s.hint;
  app.act(s,'sq:'+to);
  assert.equal(s.plies[0].from,from);assert.equal(s.plies[0].to,to);
});

test('bidak terpaku dan en passant yang membuka skak tidak boleh dijalankan',()=>{
  for(const [fen,from,to] of [
    ['k3r3/8/8/8/8/8/4R3/4K3 w - - 0 1','e2','d2'],
    ['k7/8/8/r4pPK/8/8/8/8 w - f6 0 1','g5','f6']
  ]){
    const s=position(fen);move(s,from,to);assert.equal(s.plies.length,0);
  }
});

test('rokade memindahkan raja dan benteng; dilarang melalui serangan',()=>{
  const valid=position('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  move(valid,'e1','g1');assert.equal(valid.plies[0].san,'O-O');
  const after=new Chess(valid.initialFen);after.move(valid.plies[0]);assert.equal(after.get('f1').type,'r');
  const attacked=position('k4r2/8/8/8/8/8/8/4K2R w K - 0 1');
  move(attacked,'e1','g1');assert.equal(attacked.plies.length,0);
});

test('en passant yang legal menangkap pion yang dilewati',()=>{
  const s=position('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 26');
  move(s,'e5','d6');assert.equal(s.plies[0].captured,'p');
  const g=new Chess(s.initialFen);g.move(s.plies[0]);assert.equal(g.get('d5'),undefined);assert.equal(g.get('d6').type,'p');
});

test('semua empat promosi dapat dipilih; komputer menunggu pilihan pemain',()=>{
  for(const piece of ['q','r','b','n']){
    const s=position('7k/P7/8/8/8/8/8/4K3 w - - 0 1');
    move(s,'a7','a8');assert.deepEqual(s.promotion,{from:'a7',to:'a8'});
    assert.equal((app.view(s).match(/data-board-act="promotion:/g)||[]).length,4);
    app.act(s,'promotion:k');assert.equal(s.plies.length,0);
    app.act(s,'promotion:'+piece);assert.equal(s.plies[0].promotion,piece);
    if(piece==='b'||piece==='n'){assert.ok(app.draw(s));assert.match(s.reason,/cukup/);}
  }
  const s=position('7k/P7/8/8/8/8/8/4K3 w - - 0 1');
  move(s,'a7','a8');app.act(s,'cancel');assert.equal(s.promotion,null);assert.equal(s.plies.length,0);
});

test('skakmat putih, skakmat komputer, dan pat menghasilkan skor berbeda',()=>{
  const win=position('7k/5K2/6Q1/8/8/8/8/8 w - - 0 1');
  move(win,'g6','g7');assert.ok(app.won(win));assert.equal(app.score(win),100);
  const before=JSON.stringify(win);app.act(win,'sq:a1');assert.equal(before,JSON.stringify(win));
  const opening=new Chess();opening.move('f3');opening.move('e5');
  const loss=position(opening.fen());
  move(loss,'g2','g4');assert.ok(app.lost(loss));assert.equal(loss.plies.at(-1).san,'Qh4#');assert.equal(app.score(loss),0);
  const stalemate=position('7k/5K2/8/6Q1/8/8/8/8 w - - 0 1');
  move(stalemate,'g5','g6');assert.ok(app.draw(stalemate));assert.match(stalemate.reason,/pat/);assert.equal(app.score(stalemate),50);
});

test('pengulangan posisi bertahan setelah serialisasi, dan hitungan lima puluh langkah dipatuhi',()=>{
  const fen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1';
  const rep=position(fen),g=new Chess(fen);
  for(const san of ['Nf6','Nf3','Ng8','Ng1','Nf6','Nf3','Ng8']){
    const m=g.move(san);rep.plies.push({from:m.from,to:m.to,san:m.san,piece:m.piece,color:m.color});
  }
  rep.fen=g.fen();const restored=JSON.parse(JSON.stringify(rep));
  move(restored,'f3','g1');assert.ok(app.draw(restored));assert.match(restored.reason,/tiga kali/);
  const fifty=position('7k/8/8/8/8/8/R7/K7 w - - 99 81');
  move(fifty,'a2','b2');assert.ok(app.draw(fifty));assert.match(fifty.reason,/puluh/);
});
