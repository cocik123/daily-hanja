// 단어의 읽기를 글자별로 나눈다. 예: 日曜日 にちようび → にち|よう|び
// 방법: 글자마다 알려진 읽기(음독, 훈독)와 이어질 때 바뀐 꼴(か→が, がく→がっ)을 후보로 두고,
// 단어의 읽기를 남김없이 나누는 방법이 하나로 정해질 때만 색을 칠한다. 今日(きょう)처럼 못 나누는 단어는 읽기에 칠하지 않는다.
const READ={};
{const V1='かきくけこさしすせそたちつてとはひふへほ',V2='がぎぐげござじずぜぞだぢづでどばびぶべぼ',H='はひふへほ',P1='ぱぴぷぺぽ';
 for(const x of K){const base=new Set();for(const r of hira(x.on+(x.kun?'・'+x.kun:'')).split('・')){base.add(r.split('.')[0]);base.add(r.replace('.',''))}
  const out=new Set();for(const b of base){const s=[b];if(V1.includes(b[0]))s.push(V2[V1.indexOf(b[0])]+b.slice(1));if(H.includes(b[0]))s.push(P1[H.indexOf(b[0])]+b.slice(1));for(const y of s){out.add(y);if(y.length>1&&'つちくき'.includes(y.at(-1)))out.add(y.slice(0,-1)+'っ')}}
  for(const c of[x.k,x.jp])if(c)READ[c]=new Set([...(READ[c]||[]),...out])}}
// 규칙만으로 정할 수 없는 단어는 직접 나눈다
const FIX={夫婦:'ふう|ふ',入口:'いり|ぐち',作品:'さく|ひん',弟子:'で|し',今昔:'こん|じゃく',夏至:'げ|し',憤怒:'ふん|ぬ',番組:'ばん|ぐみ',馬鹿:'ば|か',貸出:'かし|だし'};
const splitBy=(cs,y,loose)=>{const res=[];const go=(i,p,a)=>{if(i==cs.length){if(p==y.length)res.push(a);return}const c=cs[i],kn=READ[c];
 for(let n=1;n<=5&&p+n<=y.length;n++){const t=y.slice(p,p+n);if(/^[ゃゅょっん]/.test(t)||/^[ゃゅょ]/.test(y[p+n]||''))continue;if(kn&&!loose(c)?!kn.has(t):n>4)continue;go(i+1,p+n,[...a,t])}};go(0,0,[]);return res};
// 글자별 읽기 배열. 통째로 읽는 말이면 null
const split=(w,x)=>{if(FIX[w.j])return FIX[w.j].split('|');const cs=[...w.j];
 for(const loose of[()=>false,c=>c!=x.k&&c!=x.jp]){const a=splitBy(cs,w.y,loose);if(a.length)return a.length==1?a[0]:null}return null};
// 색 번호: 배우는 글자는 0(빨강), 나머지는 나온 순서대로 1, 2, 3. 같은 글자는 같은 색
const tones=(w,x)=>{const seen=[];return[...w.j].map(c=>{if(c==x.k||c==x.jp)return 0;let i=seen.indexOf(c);if(i<0)i=seen.push(c)-1;return i%3+1})};
// css(색 번호)가 태그에 붙일 속성을 준다: 앱은 class, Anki는 style
const hue=(s,ns,css)=>{const runs=[];[...s].forEach((c,i)=>{const r=runs.at(-1);if(r&&r[0]==ns[i])r[1]+=c;else runs.push([ns[i],c])});return runs.map(([n,t])=>n==null?t:`<em ${css(n)}>${t}</em>`).join('')};
const wordHtml=(w,x,css)=>hue(w.j,tones(w,x),css);
const krHtml=(w,x,css)=>hue(w.kr,tones(w,x),css);
const eumHtml=(w,x,css)=>{const t=tones(w,x);return hue(w.h,[...w.h].length==t.length?t:[],css)};
// 가나를 소리 단위(きょ, っけ)로 끊어 바로 밑에 로마자를 놓는다. fn(가나 HTML, 로마자 HTML)이 한 칸을 만든다
const yomiHtml=(w,x,fn,css)=>{const t=tones(w,x),ns=(split(w,x)||[]).flatMap((s,i)=>[...s].map(()=>t[i]));let p=0;
 return w.y.match(/っ?.[ゃゅょ]?/g).map(u=>{const a=p;p+=u.length;const r=roma(u),sok=u.length>1&&u[0]=='っ';
 return fn(hue(u,ns.slice(a,p),css),hue(r,[...r].map((_,i)=>sok&&!i?ns[a]:ns[p-1]),css))}).join('')};
