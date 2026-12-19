{
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const store = {
  get(k){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : null }catch(e){ return null } },
  set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)) }catch(e){} }
};
const TYPES = [
  ['mc','Quizfrage mit Antwortoptionen'],['open','Quizfrage offen'],['est','Schätzfrage'],
  ['hum','Melodie summen'],['panto','Pantomime'],['tabu','Umschreiben ohne verbotene Wörter'],
  ['call','Call & Response'],['wyr','Würdest du lieber … (Klasse stimmt ab)']
];
const TEAMS = [
  {name:'Team Blau', c:'#1f6feb', l:'#8ec5ff'},
  {name:'Team Orange', c:'#f76707', l:'#ffb37a'},
  {name:'Team Grün', c:'#2f9e44', l:'#8ce99a'},
  {name:'Team Lila', c:'#ae3ec9', l:'#e599f7'}
];
const kindOf = q => q.t === 'act' ? q.m : q.t;
const ACT = ['hum','panto','tabu'];
const BANK_V = 2;

/* ---------- Fragenbank ---------- */
function withIds(b){
  b.cats.forEach(c => { c.qs = c.qs || []; c.qs.forEach((q,i) => { if(!q.id) q.id = c.id + '-' + i + '-' + Math.random().toString(36).slice(2,6) }) });
  return b;
}
function defaultBank(){
  const cats = clone(DEFAULT_CATS);
  cats.forEach(c => c.qs.forEach((q,i) => q.id = c.id + '-' + i));
  return {v:BANK_V, cats};
}
const OLD_DEFAULT_IDS = ['abc','schaetz','wahr','damals','sozial','summ','panto','anders','call','wyr','politik','fake','verbraucher','geld'];
let bank = store.get('quizshow.bank.v1');
if(bank && Array.isArray(bank.cats)){
  if(bank.v !== BANK_V){ const own = bank.cats.filter(c => !OLD_DEFAULT_IDS.includes(c.id)); bank = defaultBank(); bank.cats.push(...own) }
  bank = withIds(bank);
} else bank = defaultBank();
const saveBank = () => store.set('quizshow.bank.v1', bank);
saveBank();
const cat = id => bank.cats.find(c => c.id === id);

/* ---------- Spielzustand ---------- */
const fresh = () => ({
  view:'setup', started:false, n:2, names:TEAMS.map(t => t.name), score:[0,0,0,0], jokers:[0,0,0,0],
  size:8, order:[[],[],[],[]], ptr:[0,0,0,0], front:null, turn:0, used:{},
  enabled:PRESETS[0].ids.slice(), specials:{luecke:true,doppelt:true,joker:true,umverteilung:true,wunsch:true},
  opts:{sound:true, mode:'steal', timer:30, act:60}, double:false, rot:0, segs:null, landed:null, m:null, edCat:null
});
let S = fresh();
function persist(){ store.set('quizshow.game.v1', S) }
window.claude?.hot?.snapshot?.(() => S);

const left = c => c.qs.filter(q => !S.used[q.id]).length;
const leftTier = (c,p) => c.qs.filter(q => !S.used[q.id] && +q.p === p).length;
const teams = () => [...Array(S.n).keys()];
const others = t => teams().filter(i => i !== t);
function nextFront(t){
  if(!S.size) return null;
  if(!S.order[t] || S.ptr[t] >= S.order[t].length || S.order[t].length !== S.size){
    S.order[t] = [...Array(S.size).keys()].map(i => i + 1).sort(() => Math.random() - .5); S.ptr[t] = 0;
  }
  return S.order[t][S.ptr[t]++];
}
function setTurn(t){ S.turn = t; S.front = nextFront(t) }
const nextTurn = () => setTurn((S.turn + 1) % S.n);
const tName = i => esc(S.names[i] || TEAMS[i].name);
const frontTxt = () => S.front ? `Nach vorne kommt: Nr. ${S.front}` : '';

/* ---------- Ton ---------- */
let ac = null;
function beep(freq, dur, type='sine', vol=.15, when=0){
  if(!S.opts.sound) return;
  try{
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
  }catch(e){}
}
const sfx = {
  tick: () => beep(660,.025,'sine',.03),
  ok: () => [523,659,784].forEach((f,i) => beep(f,.22,'sine',.09,i*.1)),
  bad: () => { beep(330,.25,'sine',.07); beep(262,.35,'sine',.07,.2) },
  boom: () => [392,330,262].forEach((f,i) => beep(f,.25,'sine',.08,i*.18)),
  win: () => [523,659,784,1047,784,1047].forEach((f,i) => beep(f,.25,'sine',.1,i*.15))
};

/* ---------- Rad ---------- */
function buildSegs(){
  const cats = S.enabled.map(cat).filter(c => c && left(c) > 0).map(c => ({k:'cat', id:c.id, label:c.short || c.name, color:c.color}));
  if(!cats.length) return [];
  const sp = SPECIALS.filter(x => S.specials[x.id] && !(x.id === 'wunsch' && cats.length < 2)).map(x => ({k:'sp', id:x.id, label:x.name, color:x.color}));
  let base = cats.slice();
  while(base.length + sp.length < 8) base = base.concat(cats);
  const out = [];
  base.forEach((b,i) => {
    out.push(b);
    sp.forEach((s,j) => { if(Math.max(0, Math.floor((j+1) * base.length / sp.length) - 1) === i) out.push(s) });
  });
  return out;
}
const P = (deg, r) => { const a = deg * Math.PI / 180; return [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)] };
function wheelSVG(segs, hub){
  const n = segs.length || 1, a = 360 / n;
  let s = `<circle r="108" fill="#1a1a1a"/>`;
  for(let i = 0; i < 24; i++){ const [x,y] = P(i*15, 104); s += `<circle cx="${x}" cy="${y}" r="2.2" fill="#ffd23f"/>` }
  s += `<g>`;
  if(!segs.length) s += `<circle r="100" fill="#495057"/><text y="4" text-anchor="middle" fill="#fff" font-size="10" font-family="Nunito" font-weight="900">Keine Fragen mehr</text>`;
  segs.forEach((g,i) => {
    const [x1,y1] = P(i*a,100), [x2,y2] = P((i+1)*a,100);
    s += n === 1 ? `<circle r="100" fill="${esc(g.color)}"/>` : `<path d="M0 0L${x1} ${y1}A100 100 0 ${a>180?1:0} 1 ${x2} ${y2}Z" fill="${esc(g.color)}" stroke="#1a1a1a" stroke-width=".8"/>`;
    const lab = g.label, fs = Math.min(10, 150 / n + 1.5, 70 / (lab.length * .56));
    s += `<g transform="rotate(${i*a + a/2 - 90})"><text x="93" y="0" text-anchor="end" dominant-baseline="central" font-family="Nunito,sans-serif" font-weight="900" font-size="${fs.toFixed(2)}" fill="#fff" stroke="rgba(0,0,0,.45)" stroke-width="1.6" paint-order="stroke">${esc(lab)}</text></g>`;
  });
  s += `</g>`;
  if(hub) s += `<circle r="17" fill="#ffd23f" stroke="#1a1a1a" stroke-width="3"/><text y="1" text-anchor="middle" dominant-baseline="central" font-family="Bungee,sans-serif" font-size="16" fill="#1a1a1a">?</text>`;
  return s;
}
let spinning = false;
function drawWheel(){
  if(spinning) return;
  if(!S.segs) S.segs = buildSegs();
  const w = $('wheel');
  w.innerHTML = wheelSVG(S.segs, false);
  w.style.transform = `rotate(${S.rot}deg)`;
}
const angleOf = el => { const m = getComputedStyle(el).transform; if(!m || m === 'none') return 0; const v = m.match(/-?[\d.e]+/g).map(Number); return Math.atan2(v[1], v[0]) * 180 / Math.PI };
function spin(){
  if(spinning || S.m || S.landed) return;
  S.segs = buildSegs();
  if(!S.segs.length){ endGame(); return }
  const w = $('wheel');
  w.innerHTML = wheelSVG(S.segs, false);
  const n = S.segs.length, a = 360 / n, idx = Math.floor(Math.random() * n);
  const theta = (idx + .5) * a + (Math.random() - .5) * a * .7;
  const r0 = S.rot, mod = x => ((x % 360) + 360) % 360;
  // Gemächlich: wenige Umdrehungen über 7 Sekunden, damit man die Felder vorbeiziehen sieht
  const r1 = r0 + 360 * 3 + mod(-theta - r0), D = 7000;
  spinning = true; $('btnSpin').disabled = true; $('btnSpin').textContent = 'Das Rad dreht …'; $('result').classList.add('hide');
  const done = () => {
    clearInterval(tickT); S.rot = mod(r1); w.style.transform = `rotate(${S.rot}deg)`;
    spinning = false; $('btnSpin').textContent = 'Rad drehen'; land(S.segs[idx]);
  };
  let acc = r0, lastA = mod(r0), lastSeg = Math.floor(r0 / a), tickT = null;
  const tick = () => {
    const ang = mod(angleOf(w)); let d = ang - lastA; if(d < -180) d += 360; if(d > 180) d -= 360;
    lastA = ang; acc += d; const seg = Math.floor(acc / a); if(seg !== lastSeg){ lastSeg = seg; sfx.tick() }
  };
  w.style.transform = `rotate(${r0}deg)`;
  if(w.animate){
    const anim = w.animate([{transform:`rotate(${r0}deg)`},{transform:`rotate(${r1}deg)`}], {duration:D, easing:'cubic-bezier(.3,.15,.2,1)', fill:'forwards'});
    tickT = setInterval(tick, 25);
    anim.onfinish = () => { w.style.transform = `rotate(${mod(r1)}deg)`; anim.cancel(); done() };
  } else {
    const t0 = performance.now();
    const step = now => {
      const t = Math.max(0, Math.min(1, (now - t0) / D)), e = 1 - (1 - t) ** 2;
      w.style.transform = `rotate(${r0 + (r1 - r0) * e}deg)`; tick();
      t < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  }
}

/* ---------- Landung und Sonderfelder ---------- */
function land(seg){
  S.landed = {k:seg.k, id:seg.id, wish:false};
  const T = S.turn;
  if(seg.k === 'sp'){
    if(seg.id === 'luecke'){ const lost = Math.ceil(Math.max(0,S.score[T]) / 2); S.score[T] -= lost; S.landed.msg = `${S.names[T]} verliert ${lost} Punkte.`; sfx.boom(); S.landed.next = 'pass' }
    if(seg.id === 'doppelt'){ S.double = true; sfx.ok(); S.landed.next = 'again' }
    if(seg.id === 'joker'){ S.jokers[T]++; sfx.ok(); S.landed.next = 'again' }
    if(seg.id === 'umverteilung'){
      const sc = teams().map(i => S.score[i]), max = Math.max(...sc), min = Math.min(...sc);
      const leaders = teams().filter(i => S.score[i] === max), lows = teams().filter(i => S.score[i] === min);
      if(max === min) S.landed.msg = 'Gleichstand: Hier muss niemand abgeben.';
      else if(leaders.length > 1) S.landed.msg = 'Mehrere Teams führen gemeinsam: Diesmal gibt niemand ab.';
      else {
        const L = leaders[0], each = Math.floor(Math.min(100, Math.max(0, S.score[L])) / lows.length / 10) * 10;
        lows.forEach(i => { S.score[i] += each; S.score[L] -= each });
        S.landed.msg = `${S.names[L]} gibt ${each * lows.length} Punkte an ${lows.map(i => S.names[i]).join(' und ')}.`;
      }
      S.landed.next = 'pass';
    }
    if(seg.id === 'wunsch'){ S.landed.wish = true }
  }
  render();
}
function afterSpecial(){
  const n = S.landed?.next;
  S.landed = null;
  if(n === 'pass') nextTurn();
  render();
}
function openQuestion(catId, p){
  const c = cat(catId); const pool = c.qs.filter(q => !S.used[q.id] && +q.p === p);
  if(!pool.length) return;
  const q = pool[Math.floor(Math.random() * pool.length)];
  const k = kindOf(q);
  S.m = {cat:catId, q:q.id, pts:p * (S.double ? 2 : 1), dbl:S.double, phase: ACT.includes(k) ? 'prep' : 'ask', stealing:false, hint:false, fifty:null, winners:[], marks:[], tips:[], votes:[0,0]};
  S.landed = null; tLeft = null;
  render();
  if(S.m.phase === 'ask' && k !== 'wyr') startTimer(S.opts.timer);
}

/* ---------- Timer ---------- */
let tmr = null, tLeft = null;
function startTimer(sec){
  stopTimer(); if(!sec){ tLeft = null; showTimer(); return }
  tLeft = sec; showTimer();
  tmr = setInterval(() => { tLeft--; showTimer(); if(tLeft <= 0){ stopTimer(); sfx.bad() } else if(tLeft <= 5) sfx.tick() }, 1000);
}
function stopTimer(){ clearInterval(tmr); tmr = null }
function showTimer(){ const el = $('tm'); if(el){ el.classList.toggle('hide', tLeft == null); el.textContent = tLeft > 0 ? tLeft : 'Zeit!'; el.classList.toggle('low', tLeft != null && tLeft <= 5) } }
const curQ = () => { const c = cat(S.m.cat); return {c, q:c && c.qs.find(x => x.id === S.m.q)} };

/* ---------- Frage-Ablauf ---------- */
function award(list){
  S.m.winners = list.filter(([t,p]) => p > 0);
  S.m.winners.forEach(([t,p]) => S.score[t] += p);
  S.m.winners.length ? sfx.ok() : sfx.bad();
}
function act(a, arg){
  const m = S.m, {q} = curQ(), k = kindOf(q), T = S.turn;
  if(a === 'reveal-card'){ m.phase = 'card' }
  else if(a === 'go'){ m.phase = 'ask'; render(); startTimer(S.opts.act); return }
  else if(a === 'joker'){ if(S.jokers[T] > 0){ S.jokers[T]--; if(k === 'mc' && !q.h && (q.c||[]).length >= 4){ m.fifty = q.c.map((_,i) => i).filter(i => i !== +q.k).sort(() => Math.random() - .5).slice(0,2) } else m.hint = true } }
  else if(a === 'right'){ stopTimer(); award([[T, m.pts]]); m.phase = 'reveal' }
  else if(a === 'wrong'){ stopTimer(); m.stealing = true; sfx.bad(); render(); startTimer(ACT.includes(k) ? 20 : (S.opts.timer ? 15 : 0)); return }
  else if(a === 'steal'){ stopTimer(); award(arg == null ? [] : [[+arg, m.pts]]); m.phase = 'reveal' }
  else if(a === 'show'){ stopTimer(); m.phase = k === 'est' ? 'judge' : 'mark' }
  else if(a === 'closest'){ award(arg == null ? [] : [[+arg, m.pts]]); m.phase = 'reveal' }
  else if(a === 'mark'){ const t = +arg; m.marks = m.marks.includes(t) ? m.marks.filter(x => x !== t) : [...m.marks, t] }
  else if(a === 'give'){ award(m.marks.map(t => [t, t === T ? m.pts : Math.round(m.pts / 2 / 10) * 10])); m.phase = 'reveal' }
  else if(a === 'tip'){ const [t, o] = String(arg).split(':').map(Number); m.tips[t] = m.tips[t] === o ? null : o }
  else if(a === 'vote'){ m.phase = 'vote' }
  else if(a === 'v+' || a === 'v-'){ const i = +arg; m.votes[i] = Math.max(0, (m.votes[i] || 0) + (a === 'v+' ? 1 : -1)) }
  else if(a === 'result'){
    const [x,y] = m.votes, maj = x === y ? null : (x > y ? 0 : 1); m.maj = maj;
    award(maj == null ? [] : teams().filter(t => m.tips[t] === maj).map(t => [t, m.pts])); m.phase = 'reveal';
  }
  else if(a === 'skip'){ stopTimer(); m.winners = []; m.phase = 'reveal' }
  else if(a === 'next'){ stopTimer(); S.used[m.q] = true; S.double = false; S.m = null; S.segs = null; nextTurn() }
  render();
}

function voteBars(votes, opts){
  const sum = (votes[0] || 0) + (votes[1] || 0) || 1;
  return `<div class="bars">${opts.map((o,i) => { const pct = Math.round((votes[i] || 0) / sum * 100); return `<div class="bar"><div class="bl"><b>${'AB'[i]}</b> ${esc(o)}</div><div class="bt"><div class="bf b${i}" style="width:${pct}%"></div></div><div class="bn">${votes[i] || 0} Stimmen · ${pct} %</div></div>` }).join('')}</div>`;
}
function voteCounters(votes, opts, scope){
  return `<div class="votes">${opts.map((o,i) => `<div class="vote v${i}"><div class="vo"><b>${'AB'[i]}</b> ${esc(o)}</div>
    <div class="vc"><button class="vbtn" data-${scope === 'a' ? 'a' : 'd'}="v-" data-arg="${i}" aria-label="eine Stimme weniger">−</button><input type="number" min="0" inputmode="numeric" id="${scope}-v${i}" data-vi="${i}" data-scope="${scope}" value="${votes[i] || 0}" aria-label="Stimmen für ${esc(o)}"><button class="vbtn" data-${scope === 'a' ? 'a' : 'd'}="v+" data-arg="${i}" aria-label="eine Stimme mehr">+</button></div></div>`).join('')}</div>`;
}

function qHTML(){
  const m = S.m, {c, q} = curQ();
  if(!q){ return `<p>Diese Frage gibt es nicht mehr.</p><button class="gold" data-a="next">Weiter</button>` }
  const k = kindOf(q), T = S.turn, N = i => tName(i);
  const isAct = ACT.includes(k);
  const tb = (i, a, label, extra='') => `<button class="tbtn" style="background:${TEAMS[i].c}" data-a="${a}" data-arg="${i}" ${extra}>${label}</button>`;
  let h = `<div class="qhead"><span class="cat">${esc(c.name)}${q.s ? `<small>${esc(q.s)}</small>` : ''}</span><span class="who">${k === 'wyr' ? 'Alle Teams tippen' : `${N(T)} ist dran${S.front ? ` · vorne: Nr. ${S.front}` : ''}`}</span><span class="pts">${m.pts} Punkte${m.dbl ? ' <span class="dbl">×2</span>' : ''}</span></div>`;
  const choiceList = (reveal) => `<div class="choices">${(q.c||[]).map((x,i) => `<div class="choice${reveal && k==='mc' && i === +q.k ? ' right' : ''}${reveal && k==='wyr' && i === m.maj ? ' right' : ''}${m.fifty && m.fifty.includes(i) ? ' gone' : ''}"><b>${'ABCDEFGH'[i]}</b>${esc(x)}</div>`).join('')}</div>`;
  const howto = {hum:'Summt die Melodie, ohne Text! Euer Team rät den Titel.', panto:'Stellt den Begriff dar, ohne ein Wort zu sagen. Euer Team rät.', tabu:'Erklärt den Begriff, ohne die verbotenen Wörter zu benutzen! Euer Team rät. Eine Person aus einem anderen Team schaut als Wächter:in mit auf die Karte.'}[k];
  const label = {hum:'Melodie', panto:'Begriff', tabu:'Begriff'}[k];

  if(m.phase === 'prep'){
    h += `<div class="howto">${S.front ? `<b>Nr. ${S.front}</b> aus <b>${N(T)}</b> kommt nach vorn.` : `Eine Person aus <b>${N(T)}</b> kommt nach vorn.`} Alle anderen: Augen zu oder wegschauen!</div>
      <div class="howto">${esc(howto)}</div>
      <div class="judge"><button class="gold" data-a="reveal-card">Karte aufdecken (nur für die Person vorne)</button></div>`;
    return h;
  }
  if(m.phase === 'card'){
    h += `<div class="secret"><div style="font-weight:800;margin-bottom:8px">${label}:</div><div class="term">${esc(q.q)}</div>
      ${k==='tabu' && q.f?.length ? `<div style="margin-top:14px;font-weight:800">Verboten:</div><div class="forbid" style="justify-content:center;margin-top:6px">${q.f.map(w => `<span>${esc(w)}</span>`).join('')}</div>` : ''}</div>
      <div class="judge"><button class="gold" data-a="go">Karte verdecken und los!</button></div>`;
    return h;
  }
  const reveal = m.phase === 'reveal';
  if(isAct){
    h += reveal ? `<div class="qtext">${esc(q.q)}</div>` : `<div class="howto">${esc(howto)}</div>`;
    if(reveal && k === 'tabu' && q.f?.length) h += `<div class="forbid">${q.f.map(w => `<span>${esc(w)}</span>`).join('')}</div>`;
  } else {
    h += `<div class="qtext">${esc(q.q)}</div>`;
    if(k === 'mc' || (k === 'wyr' && m.phase === 'ask')) h += choiceList(reveal || m.phase === 'mark');
  }
  if(m.hint && q.h && !reveal) h += `<div class="hint">Joker-Tipp: ${esc(q.h)}</div>`;

  /* Würdest du lieber: Tipp -> Abstimmung -> Ergebnis */
  if(k === 'wyr'){
    if(m.phase === 'ask'){
      h += `<div class="howto">Jedes Team tippt: Wofür stimmt die Mehrheit der Klasse? Zeigt A oder B. Trag die Tipps hier ein.</div>
        <div class="tips">${teams().map(t => `<div class="tiprow"><span style="color:${TEAMS[t].c}">${N(t)}</span>${(q.c||[]).map((o,i) => `<button class="tipb${m.tips[t] === i ? ' on' : ''}" data-a="tip" data-arg="${t}:${i}" aria-pressed="${m.tips[t] === i}">${'AB'[i]}</button>`).join('')}</div>`).join('')}</div>
        <div class="judge"><button class="gold" data-a="vote">Jetzt stimmt die ganze Klasse ab</button></div>`;
    }
    if(m.phase === 'vote'){
      h += `<div class="howto">Handzeichen oder Seite im Raum wählen! Zähl die Stimmen und trag sie ein.</div>${voteCounters(m.votes, q.c || [], 'a')}
        <div class="judge"><button class="gold" data-a="result">Ergebnis zeigen</button></div>`;
    }
    if(reveal){
      h += voteBars(m.votes, q.c || []);
      if(q.i) h += `<div class="info">${esc(q.i)}</div>`;
      const msg = m.maj == null ? 'Gleichstand! Diesmal gibt es keine Punkte.' : (m.winners.length ? `+${m.pts} Punkte für ${m.winners.map(([t]) => N(t)).join(', ')}!` : 'Kein Team hat richtig getippt.');
      h += `<div class="row" style="justify-content:space-between"><span class="toast">${msg}</span><button class="gold" data-a="next">Weiter</button></div>`;
    }
    return h;
  }

  if(m.phase === 'ask'){
    if(k === 'est'){
      h += `<div class="howto">Alle Teams schreiben ihre Schätzung auf. Das Team, das am nächsten dran ist, bekommt die Punkte.</div>
        <div class="judge"><span class="timer" id="tm"></span><button class="gold" data-a="show">Lösung zeigen</button></div>`;
    } else if(S.opts.mode === 'all' && !isAct){
      h += `<div class="howto">Alle Teams antworten gleichzeitig: Antwort aufschreiben oder Buchstaben zeigen. ${N(T)} bekommt bei richtiger Antwort die vollen Punkte, die anderen Teams die Hälfte.</div>
        <div class="judge"><span class="timer" id="tm"></span><button class="gold" data-a="show">Lösung zeigen</button></div>`;
    } else if(m.stealing){
      h += `<div class="steal">Daneben! Jetzt dürfen die anderen Teams klauen. Wer sich zuerst meldet, ${isAct ? 'darf raten' : 'antwortet'}.</div>
        <div class="judge"><span class="timer" id="tm"></span>${others(T).map(i => tb(i, 'steal', `${N(i)} richtig`)).join('')}<button class="no" data-a="steal">Keiner richtig</button></div>`;
    } else {
      const canJ = S.jokers[T] > 0 && !m.hint && !m.fifty && (q.h || (k === 'mc' && (q.c||[]).length >= 4));
      h += `${isAct ? '' : `<div class="howto">${N(T)} berät sich kurz. ${S.front ? `Nr. ${S.front} sagt die Antwort.` : 'Eine Person sagt die Antwort.'}</div>`}
        <div class="judge"><span class="timer" id="tm"></span>
        <button class="yes" data-a="right">${isAct ? 'Erraten' : 'Richtig'} (${N(T)})</button>
        <button class="no" data-a="wrong">${isAct ? 'Nicht erraten' : 'Falsch'}</button>
        ${canJ ? `<button class="gold" data-a="joker">Joker einsetzen (${S.jokers[T]})</button>` : ''}</div>
        <div><button class="small" style="background:#f1f3f5" data-a="skip">Auflösen ohne Punkte</button></div>`;
    }
  }
  if(m.phase === 'judge'){
    h += `<div class="answer">Lösung: ${esc(q.a)}</div>
      <div class="judge">${teams().map(i => tb(i, 'closest', `${N(i)} am nächsten`)).join('')}<button class="small" style="background:#f1f3f5" data-a="closest">Keiner</button></div>`;
  }
  if(m.phase === 'mark'){
    h += (k === 'mc' ? '' : `<div class="answer">${k === 'call' ? '' : 'Lösung: '}${esc(q.a)}</div>`)
      + `<div class="howto">Welche Teams lagen richtig? Antippen, dann Punkte vergeben.</div><div class="judge">${teams().map(i => tb(i, 'mark', `${m.marks.includes(i) ? '✓ ' : ''}${N(i)}`, `aria-pressed="${m.marks.includes(i)}"${m.marks.includes(i) ? '' : ' data-off="1"'}`)).join('')}</div>
      <div class="judge"><button class="gold" data-a="give">Punkte vergeben</button></div>`;
  }
  if(reveal){
    if(q.a && k !== 'mc' && !isAct) h += `<div class="answer">${k === 'call' ? '' : 'Lösung: '}${esc(q.a)}</div>`;
    if(q.i) h += `<div class="info">${esc(q.i)}</div>`;
    const msg = m.winners.length ? m.winners.map(([t,p]) => `+${p} für ${N(t)}`).join(', ') + '!' : 'Keine Punkte in dieser Runde.';
    h += `<div class="row" style="justify-content:space-between"><span class="toast">${msg}</span><button class="gold" data-a="next">Weiter</button></div>`;
  }
  return h;
}

/* ---------- Rendering ---------- */
function teamHTML(i){
  return `<span class="nm" style="color:${TEAMS[i].l}">${tName(i)}</span><span class="sc">${S.score[i]}</span>
    <span class="meta">${S.jokers[i] ? `Joker: ${S.jokers[i]}` : ''}<button class="adj" data-adj="${i}" data-v="-100" aria-label="100 Punkte abziehen">−100</button><button class="adj" data-adj="${i}" data-v="100" aria-label="100 Punkte dazu">+100</button></span>`;
}
function renderGame(){
  const top = $('teamsTop');
  top.style.gridTemplateColumns = `repeat(${S.n}, minmax(0,1fr))`;
  top.innerHTML = teams().map(i => `<div class="team${S.turn === i ? ' active' : ''}">${teamHTML(i)}</div>`).join('');
  $('turnText').innerHTML = `<span style="color:${TEAMS[S.turn].l}">${tName(S.turn)}</span> ist dran${S.double ? ' <span class="dbl">×2</span>' : ''}`;
  $('frontText').textContent = frontTxt();
  $('btnNewFront').classList.toggle('hide', !S.size);
  drawWheel();
  const total = S.enabled.map(cat).filter(Boolean).reduce((s,c) => s + left(c), 0);
  $('leftText').textContent = `Noch ${total} Fragen und Aufgaben im Rad. Die Person vorne dreht das Rad (Knopf oder Leertaste).`;
  const r = $('result'), L = S.landed;
  $('btnSpin').disabled = !!L || spinning;
  if(!L){ r.classList.add('hide'); return }
  r.classList.remove('hide');
  if(L.k === 'cat' || (L.wish && L.pick)){
    const c = cat(L.pick || L.id);
    r.innerHTML = `<h3 style="color:${esc(c.color)}">${esc(c.name)}</h3><div>${tName(S.turn)}: Wie viele Punkte wollt ihr riskieren?</div>
      <div class="tiers">${[100,200,300].map(p => `<button data-tier="${p}" data-cat="${esc(c.id)}" ${leftTier(c,p) ? '' : 'disabled'}>${p * (S.double ? 2 : 1)}<small>${leftTier(c,p)} übrig</small></button>`).join('')}</div>`;
  } else if(L.wish){
    const cs = S.enabled.map(cat).filter(c => c && left(c) > 0);
    r.innerHTML = `<h3>Wunschkategorie</h3><div>${esc(SPECIALS.find(x => x.id === 'wunsch').text)}</div>
      <div class="wishes">${cs.map(c => `<button data-wish="${esc(c.id)}" style="background:${esc(c.color)}">${esc(c.name)}</button>`).join('')}</div>`;
  } else {
    const sp = SPECIALS.find(x => x.id === L.id);
    r.innerHTML = `<h3 style="color:${esc(sp.color)}">${esc(sp.name)}</h3><div>${esc(sp.text)}</div>${L.msg ? `<p style="font-weight:900">${esc(L.msg)}</p>` : ''}
      <div class="row" style="margin-top:12px"><button class="gold" data-a2="ok">${L.next === 'again' ? 'Nochmal drehen' : 'Weiter'}</button></div>`;
  }
}
function renderSetup(){
  for(let i = 0; i < 4; i++){ $('name' + i).value = S.names[i]; $('nameBox' + i).classList.toggle('hide', i >= S.n) }
  $('optTeams').value = String(S.n); $('optSize').value = String(S.size);
  $('optSound').checked = S.opts.sound; $('optMode').value = S.opts.mode;
  $('optTimer').value = String(S.opts.timer); $('optActTimer').value = String(S.opts.act);
  $('btnResume').classList.toggle('hide', !S.started);
  $('btnStart').textContent = S.started ? 'Neues Spiel' : 'Spiel starten';
  $('specialList').innerHTML = SPECIALS.map(x => `<label><input type="checkbox" id="sp-${x.id}" data-sp="${x.id}" ${S.specials[x.id] ? 'checked' : ''}><span class="dot" style="background:${x.color}"></span>${esc(x.name)}</label>`).join('');
  const isOn = p => { const ids = (p.ids || bank.cats.map(c => c.id)).filter(id => cat(id)); return ids.length === S.enabled.length && ids.every(i => S.enabled.includes(i)) };
  $('presets').innerHTML = PRESETS.map((p,i) => `<button class="chip${isOn(p) ? ' on' : ''}" data-preset="${i}">${esc(p.name)}</button>`).join('');
  const groups = [...new Set(bank.cats.map(c => c.group || 'Eigene'))];
  $('catList').innerHTML = groups.map(g => `<div class="grp">${esc(g)}</div><div class="catlist">${bank.cats.filter(c => (c.group || 'Eigene') === g).map(c =>
    `<label class="catitem"><input type="checkbox" data-cat="${esc(c.id)}" ${S.enabled.includes(c.id) ? 'checked' : ''}><span class="dot" style="background:${esc(c.color)}"></span><span>${esc(c.name)}<small>${c.qs.length} Fragen${S.started ? `, ${left(c)} übrig` : ''}</small></span></label>`).join('')}</div>`).join('');
  $('miniWheel').innerHTML = wheelSVG(buildSegs(), true);
}
function render(){
  ['vSetup','vGame','vEditor','vWin'].forEach(v => $(v).classList.toggle('hide', 'v' + S.view[0].toUpperCase() + S.view.slice(1) !== v));
  if(S.view === 'setup') renderSetup();
  if(S.view === 'game') renderGame();
  if(S.view === 'editor') renderEditor();
  const show = S.view === 'game' && S.m;
  $('modal').classList.toggle('hide', !show);
  if(show){ const {c} = curQ(); $('qcard').style.setProperty('--c', c ? c.color : '#1a1a1a'); $('qcard').innerHTML = qHTML(); showTimer() }
  persist();
}

/* ---------- Ende ---------- */
function endGame(){
  stopTimer(); S.m = null; S.landed = null; S.view = 'win';
  const rank = teams().sort((a,b) => S.score[b] - S.score[a]);
  const best = S.score[rank[0]], top = rank.filter(i => S.score[i] === best);
  const head = top.length > 1 ? 'Unentschieden!' : `${tName(top[0])} gewinnt!`;
  $('winBox').innerHTML = `<h1>${head}</h1><div class="final">${rank.map((i,p) => `<span style="color:${TEAMS[i].l}">${p + 1}. ${tName(i)}: ${S.score[i]}</span>`).join('')}</div>
    <div class="row" style="justify-content:center"><button class="gold" id="btnBack">Zurück zum Spiel</button><button class="ghost" id="btnNew">Neues Spiel</button></div>`;
  render(); sfx.win(); confetti();
}
function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('confetti'), x = cv.getContext('2d'); cv.classList.remove('hide');
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#ffd23f','#1f6feb','#f76707','#2b8a3e','#d6336c','#fff'];
  const ps = Array.from({length:160}, () => ({x:Math.random()*cv.width, y:-Math.random()*cv.height, v:2+Math.random()*4, s:6+Math.random()*8, r:Math.random()*6, c:cols[Math.floor(Math.random()*cols.length)]}));
  const t0 = performance.now();
  const f = now => {
    x.clearRect(0,0,cv.width,cv.height);
    ps.forEach(p => { p.y += p.v; p.r += .1; x.save(); x.translate(p.x + Math.sin(p.r)*10, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); x.restore() });
    if(now - t0 < 6000) requestAnimationFrame(f); else cv.classList.add('hide');
  };
  requestAnimationFrame(f);
}

/* ---------- Dialoge und Frage des Tages ---------- */
let D = null, dailyLast = null;
function dialog(html, wide){ $('dlgBox').style.maxWidth = wide ? '980px' : '520px'; $('dlgBox').innerHTML = html; $('dlg').classList.remove('hide') }
function closeDlg(){ $('dlg').classList.add('hide'); D = null }
function dailyPool(){
  const t = cat('tages');
  const pool = t ? t.qs : bank.cats.flatMap(c => c.qs.filter(q => q.t === 'wyr'));
  return pool.filter(q => (q.q || '').trim());
}
function daily(newQ){
  const pool = dailyPool();
  if(!pool.length){ dialog(`<h2 class="dh">Frage des Tages</h2><p style="color:#1a1a1a">Noch keine Fragen eingetragen. Unter „Fragen bearbeiten“ in der Kategorie „Frage des Tages“ kannst du welche ergänzen.</p><button class="gold" data-d="close">Schließen</button>`); return }
  if(newQ || !D){ let q; do { q = pool[Math.floor(Math.random() * pool.length)] } while(pool.length > 1 && q.id === dailyLast); dailyLast = q.id; D = {q, votes:[0,0], shown:false} }
  const q = D.q, opts = q.c || [];
  dialog(`<h2 class="dh">Frage des Tages${q.s ? ` · ${esc(q.s)}` : ''}</h2><div class="dq">${esc(q.q)}</div>
    ${opts.length === 2 ? (D.shown ? voteBars(D.votes, opts) : `<div class="howto" style="color:#1a1a1a">Die ganze Klasse stimmt ab: Handzeichen oder Seite im Raum wählen. Zähl die Stimmen und trag sie ein.</div>${voteCounters(D.votes, opts, 'd')}`) : ''}
    ${D.shown && q.i ? `<div class="info">${esc(q.i)}</div>` : ''}
    <div class="row">${opts.length === 2 && !D.shown ? `<button class="gold" data-d="show">Ergebnis zeigen</button>` : ''}<button class="btn" style="background:#f1f3f5" data-d="again">Andere Frage</button><button class="btn" style="background:#f1f3f5" data-d="close">Schließen</button></div>`, true);
}

/* ---------- Editor ---------- */
function renderEditor(){
  if(!S.edCat || !cat(S.edCat)) S.edCat = bank.cats[0]?.id;
  $('edCats').innerHTML = bank.cats.map(c => `<button data-ed="${esc(c.id)}" class="${S.edCat === c.id ? 'on' : ''}"><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</button>`).join('');
  const M = $('edMain'), c = cat(S.edCat);
  if(!c){ M.innerHTML = '<p>Keine Kategorie vorhanden. Leg links eine neue an.</p>'; return }
  const f = (i,key,lab,val,tag='input') => tag === 'input'
    ? `<div><div class="lbl">${lab}</div><input type="text" id="e-${i}-${key}" data-qi="${i}" data-f="${key}" value="${esc(val)}"></div>`
    : `<div><div class="lbl">${lab}</div><textarea id="e-${i}-${key}" data-qi="${i}" data-f="${key}">${esc(val)}</textarea></div>`;
  M.innerHTML = `<h2>Kategorie</h2>
    <div class="qed"><div class="g"><div><div class="lbl">Farbe</div><input type="color" id="ec-color" data-cf="color" value="${esc(c.color)}" style="width:100%;height:44px;border:0;background:none"></div>
      <div><div class="lbl">Gruppe</div><input type="text" id="ec-group" data-cf="group" value="${esc(c.group || '')}"></div>
      <div><div class="lbl">Name</div><input type="text" id="ec-name" data-cf="name" value="${esc(c.name)}"></div>
      <button class="small" style="background:#ffe3e3;color:#c92a2a" data-delcat="1">Kategorie löschen</button></div>
      <div><div class="lbl">Kurzname auf dem Rad</div><input type="text" id="ec-short" data-cf="short" value="${esc(c.short || '')}"></div></div>
    ${c.id === 'tages' ? '<p class="note">Aus dieser Kategorie zieht auch der Knopf „Frage des Tages“ seine Fragen.</p>' : ''}
    <div class="row" style="justify-content:space-between;margin:16px 0 8px"><h2>Fragen (${c.qs.length})</h2><button class="small" style="background:#1a1a1a;color:#fff" data-addq="1">+ Frage</button></div>
    ${c.qs.map((q,i) => { const k = kindOf(q); return `<div class="qed">
      <div class="g"><div><div class="lbl">Punkte</div><select id="e-${i}-p" data-qi="${i}" data-f="p">${[100,200,300].map(p => `<option ${+q.p === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
        <div><div class="lbl">Art</div><select id="e-${i}-type" data-qi="${i}" data-f="type">${TYPES.map(([v,l]) => `<option value="${v}" ${k === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        ${k === 'wyr' ? f(i,'s','Thema (Unterzeile)',q.s) : '<div></div>'}<button class="small" style="background:#ffe3e3;color:#c92a2a" data-delq="${i}">Löschen</button></div>
      ${f(i,'q', {hum:'Lied (Titel, Interpret)',panto:'Begriff zum Darstellen',tabu:'Begriff',call:'Call (Anfang)'}[k] || 'Frage', q.q, 'textarea')}
      ${k === 'mc' || k === 'wyr' ? `<div class="g2">${f(i,'c', k === 'wyr' ? 'Die zwei Möglichkeiten, eine pro Zeile' : 'Antwortoptionen, eine pro Zeile',(q.c||[]).join('\n'),'textarea')}${k === 'mc' ? `<div><div class="lbl">Richtige Option (Nummer)</div><input type="number" min="1" id="e-${i}-k" data-qi="${i}" data-f="k" value="${(+q.k||0)+1}"></div>` : ''}</div>` : ''}
      ${['open','est','call'].includes(k) ? f(i,'a', k === 'call' ? 'Response (richtige Ergänzung)' : 'Lösung', q.a) : ''}
      ${k === 'tabu' ? f(i,'f','Verbotene Wörter, mit Komma getrennt',(q.f||[]).join(', ')) : ''}
      <div class="g2">${f(i,'i','Info nach der Auflösung',q.i,'textarea')}${k === 'wyr' ? '<div></div>' : f(i,'h','Tipp für den Joker',q.h)}</div></div>` }).join('')}`;
}
function edInput(e){
  const el = e.target;
  const c = cat(S.edCat); if(!c) return;
  if(el.dataset.cf){ c[el.dataset.cf] = el.value; saveBank(); if(el.dataset.cf === 'name' || el.dataset.cf === 'color'){ const b = document.querySelector(`[data-ed="${CSS.escape(c.id)}"]`); if(b) b.innerHTML = `<span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}` } return }
  const i = el.dataset.qi; if(i == null) return; const q = c.qs[+i], fld = el.dataset.f;
  if(fld === 'p') q.p = +el.value;
  else if(fld === 'type'){ const v = el.value; if(ACT.includes(v)){ q.t = 'act'; q.m = v } else { q.t = v; delete q.m } if((v === 'mc' || v === 'wyr') && !q.c) q.c = v === 'wyr' ? ['',''] : ['','','','']; if(v === 'mc' && q.k == null) q.k = 0; saveBank(); renderEditor(); return }
  else if(fld === 'c') q.c = el.value.split('\n');
  else if(fld === 'k') q.k = Math.max(0, (+el.value || 1) - 1);
  else if(fld === 'f') q.f = el.value.split(',').map(s => s.trim()).filter(Boolean);
  else q[fld] = el.value;
  saveBank();
}

/* ---------- Ereignisse ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  const d = b.dataset;
  if(b.id === 'btnStart'){ const keep = {n:S.n, size:S.size, names:S.names.map((x,i) => x || TEAMS[i].name), enabled:S.enabled, specials:S.specials, opts:S.opts, rot:S.rot};
    S = Object.assign(fresh(), keep, {view:'game', started:true}); setTurn(0); render(); return }
  if(b.id === 'btnResume'){ S.view = 'game'; S.segs = null; if(S.turn >= S.n) setTurn(0); render(); return }
  if(b.id === 'btnEdit'){ S.view = 'editor'; render(); return }
  if(b.id === 'btnEdBack'){ $('ioBox').classList.add('hide'); S.view = S.started ? 'game' : 'setup'; S.segs = null; render(); return }
  if(b.id === 'btnSpin'){ spin(); return }
  if(b.id === 'btnSwitch'){ if(!S.m && !spinning && !S.landed){ nextTurn(); render() } return }
  if(b.id === 'btnNewFront'){ if(S.size && !spinning){ S.front = nextFront(S.turn); render() } return }
  if(b.id === 'btnMenu'){ if(!spinning){ S.view = 'setup'; render() } return }
  if(b.id === 'btnEnd'){ if(spinning) return; dialog(`<h2 class="dh">Spiel beenden?</h2><p style="color:#1a1a1a">Der Punktestand wird ausgewertet. Du kannst danach zurück ins Spiel.</p><div class="row"><button class="gold" data-d="end">Ja, Sieger zeigen</button><button class="btn" style="background:#f1f3f5" data-d="close">Abbrechen</button></div>`); return }
  if(b.id === 'btnBack'){ S.view = 'game'; render(); return }
  if(b.id === 'btnNew'){ S.view = 'setup'; S.started = false; render(); return }
  if(b.id === 'btnDaily' || b.id === 'btnDaily2'){ daily(true); return }
  if(d.d === 'close'){ closeDlg(); return }
  if(d.d === 'again'){ daily(true); return }
  if(d.d === 'show'){ if(D){ D.shown = true; daily(false) } return }
  if(d.d === 'v+' || d.d === 'v-'){ if(D){ const i = +d.arg; D.votes[i] = Math.max(0, (D.votes[i] || 0) + (d.d === 'v+' ? 1 : -1)); const el = $('d-v' + i); if(el) el.value = D.votes[i] } return }
  if(d.d === 'end'){ closeDlg(); endGame(); return }
  if(d.d === 'reset'){ bank = defaultBank(); saveBank(); S.used = {}; S.enabled = PRESETS[0].ids.slice(); S.edCat = null; closeDlg(); render(); return }
  if(d.d === 'delcat'){ bank.cats = bank.cats.filter(c => c.id !== S.edCat); S.enabled = S.enabled.filter(i => i !== S.edCat); S.edCat = null; saveBank(); closeDlg(); render(); return }
  if(d.preset != null){ const p = PRESETS[+d.preset]; S.enabled = (p.ids || bank.cats.map(c => c.id)).filter(id => cat(id)); S.segs = null; render(); return }
  if(d.adj != null){ if(spinning) return; S.score[+d.adj] += +d.v; render(); return }
  if(d.tier){ openQuestion(d.cat, +d.tier); return }
  if(d.wish){ S.landed.pick = d.wish; render(); return }
  if(d.a2 === 'ok'){ afterSpecial(); return }
  if(d.a){ act(d.a, d.arg); return }
  if(d.ed){ S.edCat = d.ed; renderEditor(); persist(); return }
  if(d.addq){ const c = cat(S.edCat); c.qs.push({id:c.id + '-' + Date.now().toString(36), p:100, t:'open', q:'', a:'', i:'', h:''}); saveBank(); renderEditor(); const t = $(`e-${c.qs.length-1}-q`); t?.scrollIntoView({block:'center'}); t?.focus(); return }
  if(d.delq != null){ const c = cat(S.edCat); c.qs.splice(+d.delq, 1); saveBank(); renderEditor(); return }
  if(d.delcat){ dialog(`<h2 class="dh">Kategorie löschen?</h2><p style="color:#1a1a1a">„${esc(cat(S.edCat)?.name)}“ und alle Fragen darin werden entfernt.</p><div class="row"><button class="no" data-d="delcat">Löschen</button><button class="btn" style="background:#f1f3f5" data-d="close">Abbrechen</button></div>`); return }
  if(b.id === 'btnAddCat'){ const id = 'k' + Date.now().toString(36); bank.cats.push({id, name:'Neue Kategorie', short:'Neu', color:'#868e96', group:'Eigene', qs:[]}); S.enabled.push(id); S.edCat = id; saveBank(); render(); $('ec-name')?.select(); return }
  if(b.id === 'btnExport'){ $('ioBox').classList.remove('hide'); $('ioText').value = JSON.stringify(bank); $('ioMsg').textContent = ''; try{ navigator.clipboard.writeText($('ioText').value).then(() => $('ioMsg').textContent = 'In die Zwischenablage kopiert.', () => $('ioMsg').textContent = 'Bitte den Text oben markieren und kopieren.') }catch(err){ $('ioMsg').textContent = 'Bitte den Text oben markieren und kopieren.' } return }
  if(b.id === 'btnImport'){ $('ioBox').classList.remove('hide'); $('ioText').value = ''; $('ioText').focus(); $('ioMsg').textContent = 'Code einfügen und übernehmen.'; return }
  if(b.id === 'ioApply'){ try{ const nb = JSON.parse($('ioText').value); if(!Array.isArray(nb.cats)) throw 0; nb.v = BANK_V; bank = withIds(nb); saveBank(); S.edCat = null; S.enabled = S.enabled.filter(id => cat(id)); if(!S.enabled.length) S.enabled = bank.cats.map(c => c.id); $('ioMsg').textContent = 'Übernommen.'; renderEditor() }catch(err){ $('ioMsg').textContent = 'Das sieht nicht nach einem gültigen Fragen-Code aus.' } return }
  if(b.id === 'btnReset'){ dialog(`<h2 class="dh">Alles zurücksetzen?</h2><p style="color:#1a1a1a">Deine eigenen Änderungen gehen verloren, die Standardfragen kommen zurück.</p><div class="row"><button class="no" data-d="reset">Zurücksetzen</button><button class="btn" style="background:#f1f3f5" data-d="close">Abbrechen</button></div>`); return }
});
document.addEventListener('change', e => {
  const el = e.target, d = el.dataset;
  if(d.cat && el.type === 'checkbox'){ S.enabled = el.checked ? [...new Set([...S.enabled, d.cat])] : S.enabled.filter(i => i !== d.cat); S.segs = null; render(); return }
  if(d.sp){ S.specials[d.sp] = el.checked; S.segs = null; render(); return }
  if(el.id === 'optTeams'){ S.n = +el.value; if(S.turn >= S.n) setTurn(0); render(); return }
  if(el.id === 'optSize'){ S.size = +el.value; S.order = [[],[],[],[]]; S.ptr = [0,0,0,0]; S.front = S.started ? nextFront(S.turn) : null; persist(); return }
  if(el.id === 'optSound') S.opts.sound = el.checked;
  if(el.id === 'optMode') S.opts.mode = el.value;
  if(el.id === 'optTimer') S.opts.timer = +el.value;
  if(el.id === 'optActTimer') S.opts.act = +el.value;
  if(S.view === 'editor' && (el.dataset.f === 'type' || el.dataset.f === 'p')) edInput(e);
  persist();
});
document.addEventListener('input', e => {
  const el = e.target;
  const nm = /^name(\d)$/.exec(el.id);
  if(nm){ S.names[+nm[1]] = el.value; persist(); return }
  if(el.dataset.vi != null){ const v = Math.max(0, parseInt(el.value, 10) || 0); if(el.dataset.scope === 'd' && D) D.votes[+el.dataset.vi] = v; if(el.dataset.scope === 'a' && S.m){ S.m.votes[+el.dataset.vi] = v; persist() } return }
  if(S.view === 'editor' && el.dataset.f !== 'type' && el.dataset.f !== 'p') edInput(e);
});
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && !$('dlg').classList.contains('hide')){ closeDlg(); return }
  if(e.code === 'Space' && S.view === 'game' && !S.m && !S.landed && $('dlg').classList.contains('hide') && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement?.tagName)){ e.preventDefault(); spin() }
});

/* ---------- Start ---------- */
function start(d){
  const saved = d && d.view ? d : store.get('quizshow.game.v1');
  if(saved && saved.opts){
    S = Object.assign(fresh(), saved);
    S.opts = Object.assign(fresh().opts, saved.opts);
    ['names','score','jokers','ptr'].forEach(k => { const f = fresh()[k]; S[k] = f.map((v,i) => S[k]?.[i] ?? v) });
    if(!Array.isArray(S.order) || S.order.length < 4) S.order = [[],[],[],[]];
    if(!S.n) S.n = 2;
    S.enabled = S.enabled.filter(id => cat(id));
    if(S.m && !curQ().q) S.m = null;
    if(S.m && !S.m.votes) Object.assign(S.m, {winners:[], marks:[], tips:[], votes:[0,0]});
  }
  S.segs = null;
  if(S.view === 'win') S.view = 'game';
  if(S.started && S.front == null && S.size) S.front = nextFront(S.turn);
  render();
}
const hot = window.claude?.hot;
hot?.ready ? hot.ready(start) : start(hot?.data ?? null);
}
