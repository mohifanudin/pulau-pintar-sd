/* Pulau Pintar — catur lokal melawan komputer. Papan selalu dilihat dari sisi putih. */
(() => {
  'use strict';
  const files = 'abcdefgh';
  const names = {p:'pion', n:'kuda', b:'gajah', r:'benteng', q:'menteri', k:'raja'};
  const icons = {w:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}, b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};
  const worth = {p:100, n:320, b:335, r:505, q:900, k:0};
  const labels = ['Pemula','Pencoba','Penjelajah','Pengamat','Pemikir','Perencana','Ahli','Pakar','Juara','Bintang utama'];
  const startPosition = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const cache = new WeakMap();
  const painted = new WeakMap();
  const escapeText = text => String(text).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const now = () => globalThis.performance?.now() ?? Date.now();

  function start(level=1,stage=1) {
    const named = {mudah:1,pemula:1,easy:1,sedang:5,menengah:5,medium:5,sulit:10,mahir:10,hard:10};
    const difficulty = Math.min(10,Math.max(1,Math.round(Number(level) || named[String(level).toLowerCase()] || 1)));
    return {level:difficulty,stage,initialFen:startPosition,fen:startPosition,plies:[],selected:null,hint:null,promotion:null,focus:'e2',outcome:null,reason:'',notice:''};
  }

  function gameFor(state) {
    const stored=cache.get(state);
    if (stored && stored.fen===state.fen && stored.count===state.plies.length && stored.initial===state.initialFen) return stored.game;
    const game=new globalThis.PulauChess(state.initialFen);
    for (const m of state.plies) game.move({from:m.from,to:m.to,promotion:m.promotion});
    cache.set(state,{game,fen:game.fen(),count:state.plies.length,initial:state.initialFen});
    return game;
  }

  function status(game) {
    if (game.isCheckmate()) return game.turn()==='w' ? ['lost','Komputer memberi skakmat.'] : ['won','Kamu memberi skakmat!'];
    if (game.isStalemate()) return ['draw','Remis pat. Raja tidak sedang skak, tetapi tidak ada langkah legal.'];
    if (game.isInsufficientMaterial()) return ['draw','Remis. Bidak yang tersisa tidak cukup untuk membuat skakmat.'];
    if (game.isThreefoldRepetition()) return ['draw','Remis. Posisi yang sama telah muncul tiga kali.'];
    if (game.isDrawByFiftyMoves()) return ['draw','Remis. Lima puluh langkah tiap pihak berlalu tanpa gerak pion atau penangkapan.'];
    return [null,''];
  }

  function commit(s,game,move) {
    const m=game.move({from:move.from,to:move.to,promotion:move.promotion});
    const record={from:m.from,to:m.to,san:m.san,piece:m.piece,color:m.color};
    if (m.promotion) record.promotion=m.promotion;
    if (m.captured) record.captured=m.captured;
    s.plies.push(record);
    s.fen=game.fen();
    [s.outcome,s.reason]=status(game);
    cache.set(s,{game,fen:s.fen,count:s.plies.length,initial:s.initialFen});
    return record;
  }

  // White-positive material and piece activity. Always evaluate the actual board
  // after a legal move, including captures en passant and underpromotion.
  function evaluate(fen) {
    let value=0;
    let row=0, column=0;
    for (const ch of fen.split(' ')[0]) {
      if (ch==='/') {row++;column=0;continue;}
      if (ch>='1' && ch<='8') {column+=Number(ch);continue;}
      const type=ch.toLowerCase(), white=type!==ch;
      const forward=white ? 7-row : row;
      const near=3.5-Math.abs(3.5-column);
      const center=near+3.5-Math.abs(3.5-row);
      let activity=0;
      if (type==='p') activity=4*forward+2*near+(column>=2&&column<=5&&forward>=3?7:0);
      if (type==='n') activity=8*center+(forward>0?12:0);
      if (type==='b') activity=4*center+(forward>0?10:0);
      if (type==='r') activity=forward===6?16:2*forward;
      if (type==='q') activity=2*center;
      if (type==='k') activity=forward===0 && (column===6||column===2) ? 22 : 0;
      value+=(white?1:-1)*(worth[type]+activity);
      column++;
    }
    return value;
  }

  function choose(game,level,stage=1) {
    const moves=game.moves({verbose:true});
    if (!moves.length) return null;
    const mate=moves.find(m=>m.san.endsWith('#'));
    if (mate) return mate;
    const sign=game.turn()==='w'?1:-1;
    const fraction=(stage-1)/10,noiseLevels=[28,23,17,12,9,6,5,4,3,2,.5];
    const noise=noiseLevels[level-1]*(1-fraction)+noiseLevels[level]*fraction;
    const ranked=moves.map(m=>({m,score:sign*evaluate(m.after)+(m.san.endsWith('+')?5:0)+Math.random()*noise})).sort((a,b)=>b.score-a.score);
    if(level<=4){
      const chance=[.58,.38,.20,.06,0];
      if(Math.random()<chance[level-1]*(1-fraction)+chance[level]*fraction)return moves[Math.floor(Math.random()*moves.length)];
      const count=Math.min([5,4,3,2][level-1],ranked.length);
      return ranked[Math.floor(Math.random()*count)].m;
    }
    const width=[3,5,7,9,12,16][level-5]+Math.floor(fraction*3);
    const deadline=now()+[45,58,73,88,105,125][level-5]+Math.round(fraction*14);
    let best=ranked[0].m, bestScore=-Infinity;
    // Examine at most 16 candidate moves and use a short budget for touch devices.
    // Finish the current reply list so partially evaluated candidates cannot win unfairly.
    for (let i=0;i<Math.min(ranked.length,width);i++) {
      if (i>0 && now()>=deadline) break;
      const {m}=ranked[i];
      const child=new globalThis.PulauChess(m.after);
      const replies=child.moves({verbose:true});
      let floor=Infinity;
      if (!replies.length || child.isInsufficientMaterial() || child.isDrawByFiftyMoves()) floor=0;
      else for (const reply of replies) {
        const v=reply.san.endsWith('#')?-100000:sign*evaluate(reply.after);
        floor=Math.min(floor,v);
        if (floor<=bestScore) break;
      }
      if (floor>bestScore) {bestScore=floor;best=m;}
    }
    return best;
  }

  function say(s,message) {s.notice=message;return {message};}

  function play(s,game,m) {
    s.selected=null;s.promotion=null;s.hint=null;s.focus=m.to;
    const human=commit(s,game,m);
    if (s.outcome) return say(s,s.reason);
    let response=null;
    if(s.initialFen===startPosition&&s.plies.length===1){
      const books={e4:['e5','c5','e6','c6'],d4:['d5','Nf6','e6','c5'],c4:['e5','Nf6','c5','e6'],Nf3:['d5','Nf6','c5','g6']};
      const legal=game.moves({verbose:true}),choices=(books[human.san]||['d5','Nf6','e5','c5']).filter(san=>legal.some(m=>m.san===san));
      if(choices.length){
        const selected=typeof ambilMisi==='function'?ambilMisi('pembukaan-'+human.san+'-'+s.level,choices)[0]:choices[Math.floor(Math.random()*choices.length)];
        response=legal.find(m=>m.san===selected);
      }
    }
    response??=choose(game,s.level,s.stage||1);
    if (!response) return say(s,s.reason);
    const bot=commit(s,game,response);
    if (s.outcome) return say(s,s.reason);
    const label='Kamu '+human.from+'–'+human.to+'. Komputer '+bot.from+'–'+bot.to+'.';
    return say(s,label+(game.isCheck()?' Rajamu skak. Lindungi raja.':' Giliranmu.'));
  }

  function act(s,action) {
    if (!s || typeof action!=='string') return {};
    const game=gameFor(s);
    if (s.outcome) return {message:s.reason};
    if (game.turn()!=='w') return {message:'Tunggu giliran putih.'};
    if (action==='hint' && !s.promotion) {
      const m=choose(game,10);
      if (!m) return {};
      s.hint={from:m.from,to:m.to};s.selected=m.from;s.focus=m.to;
      return say(s,'Petunjuk: '+names[m.piece]+' dari '+m.from+' dapat menuju '+m.to+'.');
    }
    if (action==='cancel') {
      s.focus=s.selected || 'e2';s.promotion=null;s.selected=null;s.hint=null;
      return say(s,'Pilihan dibatalkan. Pilih bidak putih.');
    }
    if (s.promotion) {
      const requested=/^promotion:([qrbn])$/.exec(action);
      if (!requested) return say(s,'Pilih bidak pengganti pion atau batalkan pilihan.');
      const proposed=game.moves({square:s.promotion.from,verbose:true}).find(m=>m.to===s.promotion.to && m.promotion===requested[1]);
      return proposed ? play(s,game,proposed) : say(s,'Pilihan promosi tidak tersedia.');
    }
    const square=/^sq:([a-h][1-8])$/.exec(action)?.[1];
    if (!square) return {};
    s.focus=square;
    const piece=game.get(square);
    if (square===s.selected) {
      s.selected=null;s.hint=null;
      return say(s,'Pilihan dilepas. Pilih bidak putih.');
    }
    if (piece?.color==='w') {
      const legal=game.moves({square,verbose:true});
      s.selected=legal.length?square:null;s.hint=null;
      return say(s,legal.length?'Pilih tujuan untuk '+names[piece.type]+' di '+square+'.':'Belum ada langkah legal untuk '+names[piece.type]+' di '+square+'.');
    }
    if (!s.selected) return say(s,'Pilih salah satu bidak putih terlebih dahulu.');
    const legal=game.moves({square:s.selected,verbose:true}).filter(m=>m.to===square);
    if (!legal.length) return say(s,'Langkah itu belum legal. Pilih petak bertanda atau bidak putih lain.');
    if (legal.some(m=>m.promotion)) {
      s.promotion={from:s.selected,to:square};
      return say(s,'Pion mencapai baris terakhir. Pilih bidak penggantinya.');
    }
    return play(s,game,legal[0]);
  }

  function fig(color,type,extra='') {
    return '<span aria-hidden="true" class="catur-piece catur-'+color+' '+extra+'">'+icons[color][type]+'</span>';
  }

  function endOrNotice(s,game) {
    if (s.outcome) return s.reason;
    if (s.promotion) return 'Pilih bidak pengganti pion.';
    if (s.notice) return s.notice;
    if (game.isCheck()) return 'Rajamu sedang skak. Pilih langkah yang melindunginya.';
    return 'Pilih bidak putih, lalu pilih petak tujuan.';
  }

  function view(s) {
    const game=gameFor(s);
    const moves=s.selected&&!s.outcome?game.moves({square:s.selected,verbose:true}):[];
    const legal=new Map(moves.map(m=>[m.to,m]));
    const last=s.plies.at(-1);
    const previous=s.plies.at(-2);
    const newTurn=painted.has(s) && painted.get(s)!==s.plies.length;
    painted.set(s,s.plies.length);
    const checked=game.isCheck()?game.turn():null;
    const selected=s.selected;
    let cells='';
    for (let rank=8;rank>0;rank--) for (let file=0;file<8;file++) {
      const pos=files[file]+rank, piece=game.get(pos), move=legal.get(pos);
      const isChecked=piece?.type==='k'&&piece.color===checked;
      const isLast=last?.to===pos||last?.from===pos;
      const targeted=move?move.captured?'catur-capture':'catur-reachable':'';
      const cls=['catur-square',(rank+file)%2===0?'catur-light':'catur-dark',selected===pos?'catur-selected':'',targeted,isChecked?'catur-check':'',isLast?'catur-last':'',s.hint?.to===pos?'catur-suggest':''].filter(Boolean).join(' ');
      const word=piece?names[piece.type]+' '+(piece.color==='w'?'putih':'hitam'):'kosong';
      const aria=[pos,word,selected===pos?'dipilih':'',move?'tujuan legal':'',isChecked?'skak':'',s.hint?.to===pos?'tujuan petunjuk':''].filter(Boolean).join(', ');
      const arrival=newTurn && [last,previous].find(m=>m?.to===pos && piece?.color===m.color && (m.promotion||m.piece)===piece.type);
      const isMoving=Boolean(arrival);
      const dx=isMoving?files.indexOf(arrival.from[0])-file:0,dy=isMoving?rank-Number(arrival.from[1]):0;
      const coords=(file===0?'<i aria-hidden="true" class="catur-rank">'+rank+'</i>':'')+(rank===1?'<i aria-hidden="true" class="catur-file">'+files[file]+'</i>':'');
      cells+='<button type="button" class="'+cls+'" data-board-act="sq:'+pos+'" tabindex="'+(pos===s.focus?'0':'-1')+'" aria-pressed="'+(selected===pos)+'" aria-label="'+aria+'"'+(isMoving?' style="--catur-dx:'+dx+';--catur-dy:'+dy+'"':'')+'>'+coords+(piece?fig(piece.color,piece.type,isMoving?'catur-arrival':''):'')+'</button>';
    }
    const colorTag='<span class="catur-teamdot" aria-hidden="true"></span>';
    const notice=escapeText(endOrNotice(s,game));
    const promotion=s.promotion?'<div class="catur-promotion" role="group" aria-label="Promosi pion"><strong>Pilih promosi</strong>'+['q','r','b','n'].map(t=>'<button type="button" data-board-act="promotion:'+t+'" aria-label="Promosi menjadi '+names[t]+'">'+fig('w',t)+names[t]+'</button>').join('')+'<button type="button" data-board-act="cancel">Batal</button></div>':'';
    return '<section class="catur" aria-label="Permainan catur"><div class="catur-meta"><span class="catur-team catur-op">'+colorTag+'Komputer · Hitam</span><span>'+labels[s.level-1]+'</span></div><div class="catur-grid" role="group" aria-label="Papan catur, gunakan tombol panah untuk berpindah petak">'+cells+'</div><div class="catur-meta"><span class="catur-team catur-me">'+colorTag+'Kamu · Putih</span><span>Langkah '+(Math.floor(s.plies.length/2)+1)+'</span></div>'+promotion+'<p class="catur-notice" role="status" aria-live="polite">'+notice+'</p><div class="catur-controls">'+(!s.outcome&&!s.promotion?'<button type="button" data-board-act="hint">Petunjuk langkah</button>':'')+'<details><summary>Cara bermain</summary><p>Pilih bidak, lalu petak bertitik. Lingkaran pada bidak lawan berarti ia bisa ditangkap. Menanglah dengan skakmat, yaitu ketika raja lawan sedang skak dan tak punya cara untuk lolos.</p><p>Gunakan tombol panah untuk menjelajahi papan dan Enter atau Spasi untuk memilih petak. Untuk rokade, gerakkan raja dua petak. Pion yang tiba di ujung papan boleh dipromosikan.</p></details></div></section>';
  }

  // Roving keyboard focus keeps all 64 squares accessible with one Tab stop.
  if (typeof document!=='undefined') {
    document.addEventListener('keydown',event=>{
      const el=event.target.closest?.('.catur .catur-square');
      if (!el) return;
      const sq=el.dataset.boardAct.slice(3);
      let f=files.indexOf(sq[0]),r=Number(sq[1]);
      switch(event.key) {
        case 'ArrowLeft': f--;break;
        case 'ArrowRight': f++;break;
        case 'ArrowUp': r++;break;
        case 'ArrowDown': r--;break;
        case 'Home': f=0;break;
        case 'End': f=7;break;
        default:return;
      }
      event.preventDefault();
      if(f<0||f>7||r<1||r>8)return;
      const next=el.closest('.catur-grid').querySelector('[data-board-act="sq:'+files[f]+r+'"]');
      if(next){el.tabIndex=-1;next.tabIndex=0;next.focus({preventScroll:true});}
    });
    // The host replaces the card's HTML after dispatching actions. Restore keyboard
    // focus only for keyboard-generated clicks; mouse/touch should keep normal behavior.
    document.addEventListener('click',event=>{
      const button=event.target.closest?.('.catur button[data-board-act]');
      if(!button||event.detail!==0)return;
      requestAnimationFrame(()=>{
        const root=document.querySelector('.catur');
        const target=root?.querySelector('.catur-promotion button')||root?.querySelector('.catur-square[tabindex="0"]');
        target?.focus({preventScroll:true});
      });
    },true);
  }

  globalThis.caturPintar={start,view,act,won:s=>s.outcome==='won',lost:s=>s.outcome==='lost',draw:s=>s.outcome==='draw',score:s=>s.outcome==='won'?100:s.outcome==='draw'?50:0};
})();
