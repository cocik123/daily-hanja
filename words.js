// 단어 안에서 배운 글자가 맡은 소리를 찾는다. 예: 日曜日 にちようび 의 日 → [にち]よう[び]
// 방법: 글자마다 알려진 읽기(음독, 훈독)와 이어질 때 바뀐 꼴(か→が, がく→がっ)을 후보로 두고,
// 단어의 읽기를 남김없이 나누는 방법이 하나로 정해질 때만 색을 칠한다. 今日(きょう)처럼 못 나누는 단어는 읽기에 칠하지 않는다.
const READ={};
{const V1='かきくけこさしすせそたちつてとはひふへほ',V2='がぎぐげござじずぜぞだぢづでどばびぶべぼ',H='はひふへほ',P1='ぱぴぷぺぽ';
 for(const x of K){const base=new Set();for(const r of hira(x.on+(x.kun?'・'+x.kun:'')).split('・')){base.add(r.split('.')[0]);base.add(r.replace('.',''))}
  const out=new Set();for(const b of base){const s=[b];if(V1.includes(b[0]))s.push(V2[V1.indexOf(b[0])]+b.slice(1));if(H.includes(b[0]))s.push(P1[H.indexOf(b[0])]+b.slice(1));for(const y of s){out.add(y);if(y.length>1&&'つちくき'.includes(y.at(-1)))out.add(y.slice(0,-1)+'っ')}}
  for(const c of[x.k,x.jp])if(c)READ[c]=new Set([...(READ[c]||[]),...out])}}
// 규칙만으로 정할 수 없는 단어는 자리를 직접 적는다: 단어+배운 글자 → [시작, 끝]
const FIX={夫婦夫:[[0,2]],入口入:[[0,2]],作品作:[[0,2]],弟子弟:[[0,1]],今昔昔:[[2,5]],夏至夏:[[0,1]],憤怒怒:[[2,3]],番組組:[[2,4]],馬鹿鹿:[[1,2]]};
const splitBy=(cs,y,loose)=>{const res=[];const go=(i,p,a)=>{if(i==cs.length){if(p==y.length)res.push(a);return}const c=cs[i],kn=READ[c];
 for(let n=1;n<=5&&p+n<=y.length;n++){const t=y.slice(p,p+n);if(/^[ゃゅょっん]/.test(t)||/^[ゃゅょ]/.test(y[p+n]||''))continue;if(kn&&!loose(c)?!kn.has(t):n>4)continue;go(i+1,p+n,[...a,[p,p+n]])}};go(0,0,[]);return res};
// 결과: 읽기의 글자마다 배운 글자의 소리인지(true/false)
const mark=(w,x)=>{const y=w.y,cs=[...w.j],me=c=>c==x.k||c==x.jp,f=FIX[w.j+x.k];const paint=rs=>[...y].map((_,i)=>rs.some(([a,b])=>i>=a&&i<b));
 if(f)return paint(f);for(const loose of[()=>false,c=>!me(c)]){const all=splitBy(cs,y,loose),keys=new Map(all.map(s=>{const rs=s.filter((_,i)=>me(cs[i]));return[JSON.stringify(rs),rs]}));if(keys.size==1)return paint([...keys.values()][0]);if(keys.size>1)return null}return null};
// 단어의 한자와 한글 음에서 배운 글자 자리에 색을 칠한다
const hue=(s,on,st)=>[...s].map((c,i)=>on(c,i)?`<em${st}>${c}</em>`:c).join('');
const wordHtml=(w,x,st='')=>hue(w.j,c=>c==x.k||c==x.jp,st);
const krHtml=(w,x,st='')=>hue(w.kr,c=>c==x.k,st);
const eumHtml=(w,x,st='')=>{const k=[...w.kr],h=[...w.h];return h.length==k.length?hue(w.h,(c,i)=>k[i]==x.k,st):w.h};
// 가나를 소리 단위(きょ, っけ)로 끊어 바로 밑에 로마자를 놓는다. fn(가나 HTML, 로마자 HTML)이 한 칸을 만든다
const yomiHtml=(w,x,fn,st='')=>{const m=mark(w,x)||[];let p=0;return w.y.match(/っ?.[ゃゅょ]?/g).map(u=>{const a=p,sok=u.length>1&&u[0]=='っ';p+=u.length;let r=roma(u);
 r=sok&&m[a]!=m[a+1]?(m[a]?`<em${st}>${r[0]}</em>${r.slice(1)}`:`${r[0]}<em${st}>${r.slice(1)}</em>`):m[p-1]?`<em${st}>${r}</em>`:r;
 return fn(hue(u,(c,i)=>m[a+i],st),r)}).join('')};
