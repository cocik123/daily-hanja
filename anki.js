// Anki 덱 파일(.apkg) 만들기. .apkg는 카드가 든 SQLite 데이터베이스를 zip으로 묶은 것이다.
// 글자마다 guid가 고정이라 다시 가져와도 카드가 늘지 않는다. 아래 번호를 바꾸면 Anki에 다른 덱과 카드 종류로 생긴다.
const ankiStroke=c=>{const p=V[c];if(!p)return'';const T=.7;
 return `<svg viewBox="0 0 109 109" width="260" height="260" style="max-width:80vw;fill:none;stroke:currentColor;stroke-width:4;stroke-linecap:round;stroke-linejoin:round">`+p.map((d,i)=>{const[x,y]=d.match(/-?[\d.]+/g);return `<path d="${d}" stroke-opacity=".15"/><path class="hj" pathLength="100" style="animation-delay:${(i*T).toFixed(1)}s" d="${d}"/><text x="${Math.max(1,x-6)}" y="${Math.max(7,y-1)}" style="font:7px sans-serif;fill:#d33;stroke:none">${i+1}</text>`}).join('')+'</svg>'};
const ankiFront=x=>`<div style="font-size:150px;line-height:1.2;text-align:center;font-family:'Noto Serif KR','Noto Serif CJK KR',serif">${x.k}</div>`;
// 밝은 화면과 어두운 화면에서 모두 읽히는 중간 밝기 색
const TINT=n=>`style="font-style:normal;font-weight:700;color:${['#d9382c','#3b82d6','#1f9a63','#a35fd0'][n]}"`;
const SMALL='style="display:inline-block;font-size:.8em;line-height:1.05;border:1px solid;border-radius:4px;padding:0 1px;margin:0 1px"';
const ankiBack=x=>{const li=(a,b)=>b?`<div><small style="opacity:.7">${a}</small> ${b}</div>`:'';
 return `<style>.hj{stroke-dasharray:100 200;animation:hj .6s linear backwards}@keyframes hj{from{stroke-dashoffset:101}to{stroke-dashoffset:0}}</style><div style="text-align:center;font-size:20px;line-height:1.6"><div style="font-size:32px"><b>${x.n}</b></div>`
 +(x.on?li('음독',`<b lang="ja">${small(x.on,SMALL)}</b> (${pron(x.on)})`):'')+(x.kun?li('훈독',`<b lang="ja">${small(x.kun.replaceAll('.','·').replaceAll('・',', '),SMALL)}</b> (${pron(x.kun)})`):'')+(x.jp?li('일본 글자체',`<b lang="ja" style="font-size:36px">${x.jp}</b>`):'')
 +ankiStroke(x.k)+(x.parts.length?`<div>${x.parts.map(([a,b])=>`<b>${a}</b> ${b}`).join(' + ')}</div>`:'')
 +`<div style="text-align:left;margin:12px auto;max-width:560px"><b>${x.ty}</b> ${x.st}</div>`
 +x.w.map(w=>`<div style="margin:14px 0"><div>${wordHtml(w,x,(a,b)=>`<span style="display:inline-block;text-align:center;margin:0 1px;line-height:1.25"><span lang="ja" style="font-size:30px">${a}</span><br><span style="font-size:16px">${b}</span></span>`,TINT)}</div><div>${yomiHtml(w,x,(a,b,m)=>`<span lang="ja" style="display:inline-block;vertical-align:top;text-align:center;line-height:1.25;margin:0 2px">${small(a,SMALL)}<br><span lang="en" style="font:13px/1.2 sans-serif">${b}</span>${m?`<br><span lang="ko" style="font:12px/1.2 sans-serif;opacity:.75">${m}</span>`:''}</span>`,TINT)}</div>${w.kr!=w.j?`<div style="font-size:18px;opacity:.7"><small>한국</small> ${w.kr}</div>`:''}${w.m?`<div style="font-size:16px">${w.m}</div>`:''}</div>`).join('')+'</div>'};
const ANKI_MODEL = 1798071246226, ANKI_DECK = 1798071246225;
const ANKI_FIELDS = ["한자", "뒷면"], ANKI_FRONT = "{{한자}}", ANKI_BACK = "{{FrontSide}}<hr id=answer>{{뒷면}}";
const ANKI_CSS = ".card{font-family:sans-serif;font-size:20px;line-height:1.5;text-align:center;color:black;background-color:white}.nightMode.card,.night_mode.card{color:#eee;background-color:#222}";
async function makeApkg(list, SQL, JSZip){
  const now = Date.now(), sec = Math.floor(now / 1000);
  const zip = new JSZip();
  const db = new SQL.Database();
  db.run(`CREATE TABLE col(id integer primary key,crt integer not null,mod integer not null,scm integer not null,ver integer not null,dty integer not null,usn integer not null,ls integer not null,conf text not null,models text not null,decks text not null,dconf text not null,tags text not null);
CREATE TABLE notes(id integer primary key,guid text not null,mid integer not null,mod integer not null,usn integer not null,tags text not null,flds text not null,sfld integer not null,csum integer not null,flags integer not null,data text not null);
CREATE TABLE cards(id integer primary key,nid integer not null,did integer not null,ord integer not null,mod integer not null,usn integer not null,type integer not null,queue integer not null,due integer not null,ivl integer not null,factor integer not null,reps integer not null,lapses integer not null,left integer not null,odue integer not null,odid integer not null,flags integer not null,data text not null);
CREATE TABLE revlog(id integer primary key,cid integer not null,usn integer not null,ease integer not null,ivl integer not null,lastIvl integer not null,factor integer not null,time integer not null,type integer not null);
CREATE TABLE graves(usn integer not null,oid integer not null,type integer not null);
CREATE INDEX ix_notes_usn on notes(usn);CREATE INDEX ix_cards_usn on cards(usn);CREATE INDEX ix_revlog_usn on revlog(usn);
CREATE INDEX ix_cards_nid on cards(nid);CREATE INDEX ix_cards_sched on cards(did,queue,due);CREATE INDEX ix_revlog_cid on revlog(cid);CREATE INDEX ix_notes_csum on notes(csum);`);
  const deck = (id, name) => ({id, name, mod: sec, usn: -1, desc: "", dyn: 0, conf: 1, collapsed: false, browserCollapsed: false,
    extendNew: 10, extendRev: 50, newToday: [0, 0], revToday: [0, 0], lrnToday: [0, 0], timeToday: [0, 0]});
  const model = {id: ANKI_MODEL, name: "매일 한자", type: 0, mod: sec, usn: -1, sortf: 0, did: ANKI_DECK, css: ANKI_CSS,
    latexPre: "\\documentclass[12pt]{article}\n\\begin{document}\n", latexPost: "\\end{document}", tags: [], vers: [], req: [[0, "any", [0]]],
    flds: ANKI_FIELDS.map((name, ord) => ({name, ord, sticky: false, rtl: false, font: "Arial", size: 20, media: []})),
    tmpls: [{name: "한자 → 뜻과 읽기", ord: 0, qfmt: ANKI_FRONT, afmt: ANKI_BACK, bqfmt: "", bafmt: "", did: null}]};
  const dconf = {id: 1, name: "Default", mod: 0, usn: 0, maxTaken: 60, autoplay: true, timer: 0, replayq: true, dyn: false,
    new: {bury: false, delays: [1, 10], initialFactor: 2500, ints: [1, 4, 0], order: 1, perDay: 20},
    rev: {bury: false, ease4: 1.3, ivlFct: 1, maxIvl: 36500, perDay: 200, hardFactor: 1.2},
    lapse: {delays: [10], leechAction: 1, leechFails: 8, minInt: 1, mult: 0}};
  const conf = {nextPos: 1, estTimes: true, activeDecks: [1], sortType: "noteFld", timeLim: 0, sortBackwards: false, addToCur: true,
    curDeck: 1, newBury: true, newSpread: 0, dueCounts: true, curModel: String(ANKI_MODEL), collapseTime: 1200};
  db.run("INSERT INTO col VALUES(1,?,?,?,11,0,0,0,?,?,?,?,'{}')", [sec, now, now, JSON.stringify(conf),
    JSON.stringify({[ANKI_MODEL]: model}), JSON.stringify({1: deck(1, "Default"), [ANKI_DECK]: deck(ANKI_DECK, "매일 한자")}), JSON.stringify({1: dconf})]);

  list.forEach((x, i) => {
    const code = x.k.codePointAt(0), id = ANKI_DECK + code;       // 노트 번호도 글자마다 고정
    db.run("INSERT INTO notes VALUES(?,?,?,?,-1,'',?,?,0,0,'')", [id, "hanja-" + code.toString(16), ANKI_MODEL, sec, ankiFront(x) + "\x1f" + ankiBack(x), x.k]);
    db.run("INSERT INTO cards VALUES(?,?,?,0,?,-1,0,0,?,0,0,0,0,0,0,0,0,'')", [id, id, ANKI_DECK, sec, i + 1]);
  });
  zip.file("collection.anki2", db.export()); db.close();
  zip.file("media", "{}");
  return zip.generateAsync({type: "uint8array", compression: "DEFLATE"});
}
