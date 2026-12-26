// 단어의 읽기를 글자별로 나눈다. 예: 日曜日 にちようび → にち|よう|び
// 방법: 글자마다 알려진 읽기(음독, 훈독)와 이어질 때 바뀐 꼴(か→が, がく→がっ)을 후보로 두고,
// 단어의 읽기를 남김없이 나누는 방법이 하나로 정해질 때만 색을 칠한다. 今日(きょう)처럼 못 나누는 단어는 읽기에 칠하지 않는다.
const READ={};
{const V1='かきくけこさしすせそたちつてとはひふへほ',V2='がぎぐげござじずぜぞだぢづでどばびぶべぼ',H='はひふへほ',P1='ぱぴぷぺぽ';
 for(const x of K){const base=new Set();for(const r of hira(x.on+(x.kun?'・'+x.kun:'')).split('・')){base.add(r.split('.')[0]);base.add(r.replace('.',''))}
  const out=new Set();for(const b of base){const s=[b];if(V1.includes(b[0]))s.push(V2[V1.indexOf(b[0])]+b.slice(1));if(H.includes(b[0]))s.push(P1[H.indexOf(b[0])]+b.slice(1));for(const y of s){out.add(y);if(y.length>1&&'つちくき'.includes(y.at(-1)))out.add(y.slice(0,-1)+'っ')}}
  for(const c of[x.k,x.jp])if(c)READ[c]=new Set([...(READ[c]||[]),...out])}}
// 규칙만으로 정할 수 없는 단어는 직접 나눈다
const FIX={夫婦:'ふう|ふ',入口:'いり|ぐち',作品:'さく|ひん',弟子:'で|し',今昔:'こん|じゃく',夏至:'げ|し',憤怒:'ふん|ぬ',番組:'ばん|ぐみ',馬鹿:'ば|か',貸出:'かし|だし',建物:'たて|もの',田畑:'た|はた'};
const splitBy=(cs,y,loose)=>{const res=[];const go=(i,p,a)=>{if(i==cs.length){if(p==y.length)res.push(a);return}const c=cs[i],kn=READ[c];
 for(let n=1;n<=5&&p+n<=y.length;n++){const t=y.slice(p,p+n);if(/^[ゃゅょっん]/.test(t)||/^[ゃゅょ]/.test(y[p+n]||''))continue;if(kn&&!loose(c)?!kn.has(t):n>4)continue;go(i+1,p+n,[...a,t])}};go(0,0,[]);return res};
// 글자별 읽기 배열. 통째로 읽는 말이면 null
const split=(w,x)=>{if(FIX[w.j])return FIX[w.j].split('|');const cs=[...w.j];
 for(const loose of[()=>false,c=>c!=x.k&&c!=x.jp]){const a=splitBy(cs,w.y,loose);if(a.length)return a.length==1?a[0]:null}return null};
// 색 번호: 배우는 글자는 0(빨강), 나머지는 나온 순서대로 1, 2, 3. 같은 글자는 같은 색
const tones=(w,x)=>{const seen=[];return[...w.j].map(c=>{if(c==x.k||c==x.jp)return 0;let i=seen.indexOf(c);if(i<0)i=seen.push(c)-1;return i%3+1})};
// css(색 번호)가 태그에 붙일 속성을 준다: 앱은 class, Anki는 style
const hue=(s,ns,css)=>{const runs=[];[...s].forEach((c,i)=>{const r=runs.at(-1);if(r&&r[0]==ns[i])r[1]+=c;else runs.push([ns[i],c])});return runs.map(([n,t])=>n==null?t:`<em ${css(n)}>${t}</em>`).join('')};
// 한자마다 바로 밑에 한글 음을 놓는다. fn(한자 HTML, 음 HTML)이 한 칸을 만든다. 글자 수가 다르면 통째로 한 칸
const wordHtml=(w,x,fn,css)=>{const t=tones(w,x),j=[...w.j],h=[...w.h];
 return j.length==h.length?j.map((c,i)=>fn(hue(c,[t[i]],css),hue(h[i],[t[i]],css))).join(''):fn(hue(w.j,t,css),w.h)};
// 작은 가나(っ, ょ)에 테두리를 둘러 큰 가나(つ, よ)와 구분한다
const small=(html,css)=>html.replace(/[っゃゅょッャュョ]/g,c=>`<span ${css}>${c}</span>`);
// 가나를 소리 나는 덩어리로 끊는다: [가나, 로마자, 표시, 시작 위치]. 예: がっこう → が ga | っ k 멈춤 | こう kō 길게
// cut: 글자가 바뀌는 위치. 장음은 한 글자의 읽기 안에서만 생긴다. 場合(ば|あい)는 baai, 思う(おも|う)는 omou로 끊어 읽는다.
const LONG={a:'あ',i:'い',u:'う',e:'いえ',o:'うお'},BAR={a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'};
const NOLONG=['みずうみ'];// 한 글자지만 みず+うみ(물+바다)로 된 말이라 이어지지 않는다
const sounds=(y,cut)=>{const o=[];let p=0;for(const u of hira(y).match(/.[ゃゅょ]?/g)){const l=o.at(-1),v=l&&l[1].at(-1);
  if(LONG[v]?.includes(u)&&!l[2]&&!cut.has(p)&&!NOLONG.includes(y)){l[0]+=y.slice(p,p+1);l[1]=l[1].slice(0,-1)+BAR[v];l[2]='길게'}
  else o.push([y.slice(p,p+u.length),u=='っ'?'':roma(u),'',p]);p+=u.length}
 o.forEach((a,i)=>{const n=o[i+1]?.[1]||'';if(a[0]=='っ'||a[0]=='ッ'){a[1]=n.startsWith('ch')?'t':n[0]||'';a[2]='멈춤'}
  // ん은 다음 소리를 낼 입 모양을 미리 만들면서 소리가 바뀐다
  if(a[0]=='ん'||a[0]=='ン')a[2]=/^[mbp]/.test(n)?'ㅁ받침':/^[kg]/.test(n)?'ㅇ받침':/^[tdnrzjc]/.test(n)?'ㄴ받침':'콧소리'});return o};
// 읽기 목록(ニチ・ジツ, おお.きい)을 소리 나는 로마자로. 점은 한자와 뒤에 붙는 가나의 경계
const pron=s=>!s?'':s.split('・').map(r=>sounds(r.replace('.',''),new Set([r.indexOf('.')])).map(a=>a[1]).join('')).join(' / ');
// 가나끼리는 이어 읽으므로(しい → shī) 한자가 끼는 곳만 경계다. 통째로 읽는 말은 경계가 없다
const cuts=(w,x)=>{const c=new Set(),j=[...w.j],kana=t=>/[ぁ-ん]/.test(t||'');let p=0;(split(w,x)||[]).forEach((t,i)=>{if(!(kana(j[i])&&kana(j[i-1])))c.add(p);p+=t.length});return c};
// 덩어리마다 바로 밑에 로마자와 표시를 놓는다. fn(가나 HTML, 로마자 HTML, 표시)이 한 칸을 만든다
const yomiHtml=(w,x,fn,css)=>{const t=tones(w,x),ns=(split(w,x)||[]).flatMap((s,i)=>[...s].map(()=>t[i]));
 return sounds(w.y,cuts(w,x)).map(([u,r,m,p])=>fn(hue(u,ns.slice(p,p+u.length),css),hue(r,[...r].map(()=>ns[p]),css),m)).join('')};
