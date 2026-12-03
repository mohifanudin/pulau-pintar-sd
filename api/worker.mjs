const siteOrigins=new Set(['https://quiz.imtiyaz.web.id','https://mohifanudin.github.io']);
const SESSION_KEY = /^[a-f0-9]{64}$/;
const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const NICKNAME = /^[\p{L}\p{M}\p{N} .'’_-]{1,32}$/u;
const TOPIC = /^(?:[1-9]|1[0-4])\/[12]\/[a-z0-9-]{1,140}\/[1-9]\d{0,3}$/;
const games=new Set(['kata','balap','puzzle','labirin','sandi','catur','sos','tangga']);

async function execSql(env, sql, values) {
  const args = values.map(value => typeof value === 'number' ?
    {type:'integer',value:String(value)} : {type:'text',value});
  const res = await fetch(env.TURSO_URL+'/v2/pipeline',{
    method:'POST',headers:{Authorization:'Bearer '+env.TURSO_TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify({requests:[{type:'execute',stmt:{sql,args}},{type:'close'}]})
  });
  if (!res.ok) throw Error('Storage unavailable');
  const result=(await res.json()).results[0];
  if(result.type!=='ok')throw Error('Storage unavailable');
  return result.response.result;
}
// Monotonic award updates and unique rescue receipts are applied by Turso triggers
// in the same transaction as the ledger insertion (see dompet.sql).
async function validParkEntry(env,value){
  if(typeof value!=='string'||value.length!==43||!env.PARK_PASS_SHA256)return false;
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')===env.PARK_PASS_SHA256;
}
async function cloudWallet(env,id,data,restore) {
  const {seed,awards=[],rescue}=data;
  if(seed!==undefined&&(!Number.isSafeInteger(seed)||seed<0||seed>10000000)||
      !Array.isArray(awards)||awards.length>16||
      !awards.every(a=>Array.isArray(a)&&a.length===2&&typeof a[0]==='string'&&UUID.test(a[0])&&Number.isInteger(a[1])&&a[1]>=1&&a[1]<=200)||
      rescue!==undefined&&(typeof rescue!=='string'||!UUID.test(rescue)))return [400,{ok:false}];
  if(!restore){
    if(seed!==undefined){
      await execSql(env,`INSERT INTO quiz_wallets(player_key,stars,park_open)
        SELECT player_key,?,? FROM players WHERE player_key=?
        ON CONFLICT(player_key) DO NOTHING`,[seed,Number(seed>=100),id]);
    }
    if(awards.length){
      await execSql(env,`INSERT INTO quiz_wallet_awards(player_key,attempt,points)
        SELECT w.player_key,json_extract(j.value,'$[0]'),json_extract(j.value,'$[1]')
        FROM quiz_wallets w,json_each(?) j WHERE w.player_key=?
        ON CONFLICT(player_key,attempt) DO UPDATE SET points=excluded.points
        WHERE excluded.points>quiz_wallet_awards.points`,[JSON.stringify(awards),id]);
    }
    if(rescue){
      const permitted=await validParkEntry(env,data.parkEntry);
      await execSql(env,`INSERT INTO quiz_wallet_rescues(player_key,rescue)
        SELECT player_key,? FROM quiz_wallets WHERE player_key=? AND stars>=25 AND (park_open=1 OR ?=1)
        ON CONFLICT(player_key,rescue) DO NOTHING`,[rescue,id,Number(permitted)]);
    }
  }
  const result=await execSql(env,`SELECT p.nickname,w.stars,w.lives,w.park_open,w.revision,
    EXISTS(SELECT 1 FROM quiz_wallet_rescues r WHERE r.player_key=w.player_key AND r.rescue=?)
    FROM quiz_wallets w JOIN players p USING(player_key) WHERE w.player_key=?`,[rescue||'',id]);
  if(!result.rows.length)return [404,{ok:false}];
  const [name,stars,lives,unlocked,revision,used]=result.rows[0].map(x=>x.value);
  return [200,{ok:true,name,balance:Number(stars),lives:Number(lives),unlocked:Number(unlocked)===1,
    revision:Number(revision),spent:Number(used)===1}];
}
async function gameProgress(env,id,{wins=[],stages=[],parkEntry}){
  if(!Array.isArray(wins)||wins.length>80||!wins.every(pair=>Array.isArray(pair)&&pair.length===2&&
    games.has(pair[0])&&Number.isInteger(pair[1])&&pair[1]>=1&&pair[1]<=10))return [400,{ok:false}];
  if(!Array.isArray(stages)||stages.length>80||!stages.every(pair=>Array.isArray(pair)&&pair.length===2&&
    games.has(pair[0])&&Number.isInteger(pair[1])&&pair[1]>=1&&pair[1]<=100))return [400,{ok:false}];
  const permitted=Number(await validParkEntry(env,parkEntry));
  if(wins.length){
    // A single statement advances only across an unbroken chain of reported wins.
    await execSql(env,`WITH RECURSIVE won(game,lv) AS (
        SELECT DISTINCT json_extract(value,'$[0]'),json_extract(value,'$[1]') FROM json_each(?)
      ), available(game,lv) AS (
        SELECT names.game,COALESCE(p.completed,0) FROM (SELECT DISTINCT game FROM won) names
        LEFT JOIN game_progress p ON p.player_key=? AND p.game=names.game
        WHERE EXISTS(SELECT 1 FROM quiz_wallets WHERE player_key=? AND (park_open=1 OR ?=1))
        UNION ALL
        SELECT won.game,won.lv FROM won JOIN available a ON a.game=won.game AND won.lv=a.lv+1
      )
      INSERT INTO game_progress(player_key,game,completed)
      SELECT ?,game,MAX(lv) FROM available GROUP BY game HAVING MAX(lv)>0
      ON CONFLICT(player_key,game) DO UPDATE SET completed=excluded.completed
      WHERE excluded.completed>game_progress.completed`,[JSON.stringify(wins),id,id,permitted,id]);
  }
  // Existing whole-level wins and newer per-level stage counts share the same table.
  const progressRows=`SELECT CASE WHEN instr(game,'/')=0 THEN game ELSE substr(game,1,instr(game,'/')-1) END AS name,
    CASE WHEN instr(game,'/')=0 THEN completed*10 ELSE (CAST(substr(game,instr(game,'/')+1) AS INTEGER)-1)*10+completed END AS n
    FROM game_progress WHERE player_key=?`;
  if(stages.length){
    await execSql(env,`WITH RECURSIVE saved AS (${progressRows}), wins(name,n) AS (
      SELECT DISTINCT json_extract(value,'$[0]'),json_extract(value,'$[1]') FROM json_each(?)
    ), chain(name,n) AS (
      SELECT names.name,COALESCE(MAX(saved.n),0) FROM (SELECT DISTINCT name FROM wins) names
      LEFT JOIN saved USING(name) WHERE EXISTS(SELECT 1 FROM quiz_wallets WHERE player_key=? AND (park_open=1 OR ?=1))
      GROUP BY names.name UNION ALL SELECT w.name,w.n FROM wins w JOIN chain c ON c.name=w.name AND w.n=c.n+1
    ) INSERT INTO game_progress(player_key,game,completed)
    SELECT ?,name||'/'||((n-1)/10+1),MAX((n-1)%10+1) FROM chain WHERE n>0 GROUP BY name,(n-1)/10
    ON CONFLICT(player_key,game) DO UPDATE SET completed=MAX(game_progress.completed,excluded.completed)`,[id,JSON.stringify(stages),id,permitted,id]);
  }
  const result=await execSql(env,`WITH saved AS (${progressRows}), tops AS (SELECT name,MAX(n) n FROM saved GROUP BY name)
    SELECT park_open,(SELECT json_group_object(name,n) FROM tops) FROM quiz_wallets WHERE player_key=?`,[id,id]);
  if(!result.rows.length||(!permitted&&Number(result.rows[0][0].value)!==1))return [403,{ok:false}];
  const progress=JSON.parse(result.rows[0][1].value);
  const completed=Object.fromEntries(Object.entries(progress).map(([g,n])=>[g,Math.floor(n/10)]));
  return [200,{ok:true,completed,stages:progress}];
}
export default {
  async fetch(req, env) {
    const origin=req.headers.get('Origin'), route=new URL(req.url).pathname;
    const cors={'Access-Control-Allow-Methods':'POST, OPTIONS',
      'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'600',Vary:'Origin',
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
    const reply=(status,data)=>Response.json(data,{status,headers:cors});
    if(!siteOrigins.has(origin))return reply(403,{ok:false});
    cors['Access-Control-Allow-Origin']=origin;
    if(!['/pemain','/hasil','/riwayat','/dompet','/pulih','/progres'].includes(route))return reply(404,{ok:false});
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
    if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply(400,{ok:false});
    const secret=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
    if(!SESSION_KEY.test(secret))return reply(401,{ok:false});
    if(Number(req.headers.get('content-length'))>2048)return reply(413,{ok:false});
    let data;
    try {
      const reader=req.body?.getReader(); if(!reader)return reply(400,{ok:false});
      const chunks=[];let size=0;
      for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;
        if(size>2048){await reader.cancel();return reply(413,{ok:false});}chunks.push(value);}
      data=JSON.parse(await new Blob(chunks).text());
      if(!data||typeof data!=='object'||Array.isArray(data))return reply(400,{ok:false});
    } catch {return reply(400,{ok:false});}
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret));
    const id=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    try {
      if(route==='/progres'){
        const [status,body]=await gameProgress(env,id,data);return reply(status,body);
      }
      if(route==='/dompet'||route==='/pulih'){
        const [status,body]=await cloudWallet(env,id,data,route==='/pulih');return reply(status,body);
      }
      if(route==='/pemain'){
        const name=typeof data.name==='string'?data.name.normalize('NFC').trim():'';
        if(!NICKNAME.test(name))return reply(400,{ok:false});
        await execSql(env,'INSERT INTO players(player_key,nickname) VALUES (?,?) ON CONFLICT(player_key) DO NOTHING',[id,name]);
      } else if(route==='/hasil'){
        const {attempt,topic,level,correct,total}=data;
        if(!UUID.test(attempt)||!TOPIC.test(topic)||![1,2,3].includes(level)||
          !Number.isInteger(total)||total<1||total>200||!Number.isInteger(correct)||correct<0||correct>total)return reply(400,{ok:false});
        const result=await execSql(env,
          'INSERT INTO attempts(player_key,attempt_id,topic,level,correct,total) SELECT player_key,?,?,?,?,? FROM players WHERE player_key=? ON CONFLICT(player_key,attempt_id) DO NOTHING',
          [attempt,topic,level,correct,total,id]);
        // Distinguish a retried, already saved result from a missing profile.
        if(!result.affected_row_count){
          const saved=await execSql(env,'SELECT 1 FROM attempts WHERE player_key=? AND attempt_id=?',[id,attempt]);
          if(!saved.rows.length)return reply(409,{ok:false});
        }
      } else {
        const result=await execSql(env,'SELECT topic,level,correct,total,recorded_at FROM attempts WHERE player_key=? ORDER BY recorded_at DESC,attempt_id DESC LIMIT 15',[id]);
        return reply(200,{ok:true,history:result.rows.map(r=>r.map(c=>c.value))});
      }
      return reply(200,{ok:true});
    } catch {return reply(503,{ok:false});}
  }
};
