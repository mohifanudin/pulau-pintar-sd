const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../progres-game.js'),'utf8');
function phone(key,remote,scores={}){
  const storage=new Map(),profile={key};
  const ctx=vm.createContext({walletUser:()=>({profile}),tamanInfo:{kata:{},puzzle:{}},
    document:{querySelectorAll:()=>[]},gameStorage:()=>scores,
    localRead:(k,v)=>storage.get(k)??v,localWrite:(k,v)=>storage.set(k,v),remote});
  vm.runInContext(code,ctx);return {ctx,profile};
}
test('kemenangan lama yang berurutan dan kemenangan luring disinkronkan sekali per pemain',async()=>{
  const cloud={};let offline=true,writes=0;
  const remote=async(p,_route,{wins})=>{
    if(offline)throw Error('offline');
    const state=cloud[p.key]||={};
    for(const [game,l] of wins)if((state[game]||0)+1===l){state[game]=l;writes++;}
    return {completed:{...state}};
  };
  const a=phone('lama',remote,{'kata/1':73,'kata/2':82,'kata/4':89});
  a.ctx.importGameScores(a.profile);assert.equal(a.ctx.completedGame('kata'),2);
  a.ctx.recordVictory('kata',3);
  await assert.rejects(a.ctx.syncGameProgress(a.profile,true));
  assert.equal(a.ctx.completedGame('kata'),3);assert.equal(a.ctx.completedGame('puzzle'),0);
  offline=false;await a.ctx.syncGameProgress(a.profile,true);assert.equal(writes,3);
  const b=phone('lama',remote);await b.ctx.syncGameProgress(b.profile,true);
  assert.equal(b.ctx.completedGame('kata'),3);assert.equal(b.ctx.completedGame('puzzle'),0);
  a.ctx.recordVictory('kata',2);await a.ctx.syncGameProgress(a.profile,true);assert.equal(writes,3);
  const other=phone('lain',remote);await other.ctx.syncGameProgress(other.profile,true);
  assert.equal(other.ctx.completedGame('kata'),0);
});
