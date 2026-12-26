/* 介護士の求人検索（受講生用）お気に入り・印刷・戻るボタン付き
   WordPressのページに <div id="kks" data-kyujin="このページのURL" data-josei="助成検索ページのURL"></div> と、このファイルを読み込む <script> を置いて使います。
   求人データは data.enc.json（暗号化済み）から読み込みます。 */
(function(){
const ROOT=document.getElementById('kks');if(!ROOT)return;
const DATA_URL='https://ress26410r1026e.github.io/kaigo-kyujin-data/data.enc.json';
const ga=(name,params)=>{try{if(typeof window.gtag==='function')window.gtag('event',name,params||{});else (window.dataLayer=window.dataLayer||[]).push({event:name,...(params||{})})}catch(e){}};
/*KIT*/
if(!document.getElementById('kks-font')){const l=document.createElement('link');l.id='kks-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap';document.head.appendChild(l)}
const st=document.createElement('style');st.textContent="#kks{color-scheme:light;\n--bg:#ffffff;--ink:#22182a;--sub:#5f5468;\n--line:#e6e0ea;--card:#ffffff;--band:#5b2650;\n--coral:#e8553e;--coralbg:#fdeae6;--chip:#f4f0f6;\n--ok:#0f7b5a;--okbg:#e3f5ee;--warn:#8a5a00;--warnbg:#fff3d6;\n--kou:#b4560f;--koubg:#fff0e3;--sho:#0d6e78;--shobg:#e1f4f6}#kks *,#kks{box-sizing:border-box;min-width:0}#kks{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 \"Zen Kaku Gothic New\",\"Hiragino Sans\",\"Noto Sans JP\",sans-serif;overflow-x:clip}#kks a{color:inherit}#kks .wrap{max-width:1240px;margin:0 auto;padding:0 max(4vw,14px)}#kks header{background:var(--band);color:#fff;padding:clamp(22px,4vw,44px) 0 34px}#kks header h1{font-size:clamp(24px,4.4vw,40px);line-height:1.15;margin:0 0 8px;font-weight:900;text-wrap:balance}#kks header p{margin:0;max-width:64em;color:#f0dcec;font-size:15px}#kks .shelf{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:-20px 0 0;position:relative;box-shadow:0 6px 24px rgb(40 10 40/.12)}#kks .shelf h2{font-size:18px;margin:0 0 4px}#kks .shelf .hint{font-size:14px;color:var(--sub);margin:0 0 10px}#kks .grp{display:grid;grid-template-columns:7.5em 1fr;gap:6px 10px;align-items:start;margin:0 0 10px}#kks .grp>span{font-weight:700;font-size:14px;color:var(--sub);padding-top:11px}#kks .chips{display:flex;flex-wrap:wrap;gap:8px}#kks .chip{appearance:none;border:1.5px solid var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:8px 14px;min-height:44px;font:inherit;font-size:15px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}#kks .chip small{font-size:12px;color:var(--sub)}#kks .chip[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}#kks .chip[aria-pressed=true] small{color:inherit;opacity:.8}#kks .chip.q[aria-pressed=true]{background:var(--coral);border-color:var(--coral);color:#fff}#kks .chip:focus-visible,#kks input:focus-visible,#kks summary:focus-visible,#kks .reset:focus-visible{outline:3px solid var(--coral);outline-offset:2px}#kks .filters{display:grid;gap:10px;margin-top:14px;padding-top:14px;border-top:1px dashed var(--line)}#kks input[type=search]{font:inherit;font-size:16px;min-height:44px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink);width:100%}#kks label.ck{display:inline-flex;gap:8px;align-items:center;min-height:44px;font-size:15px;cursor:pointer;margin-right:14px}#kks label.ck input{width:20px;height:20px;accent-color:var(--coral)}#kks .sum{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline;margin:22px 0 10px}#kks .sum b{font-size:28px}#kks .sum .what{color:var(--sub);font-size:14px}#kks .reset{background:none;border:0;color:var(--coral);font:inherit;font-weight:700;min-height:44px;cursor:pointer;text-decoration:underline}#kks .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:14px}#kks .job{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px}#kks .tags{display:flex;flex-wrap:wrap;gap:6px}#kks .tg{font-size:13px;padding:2px 10px;border-radius:999px;background:var(--chip);white-space:nowrap}#kks .hint{font-size:14px;color:var(--sub);padding-top:11px}#kks .morebox{text-align:center;margin:20px 0}#kks #more{appearance:none;border:2px solid var(--coral);background:transparent;color:var(--coral);border-radius:12px;padding:12px 28px;min-height:48px;font:inherit;font-weight:700;cursor:pointer}#kks .recmark{display:flex;align-items:center}#kks .recmark svg{flex:none;position:relative;z-index:1}#kks .recmark span{background:#d9472f;color:#fff;font-weight:700;font-size:15px;line-height:1.3;letter-spacing:.06em;padding:4px 16px 4px 20px;margin:-5px 0 0 -14px;border-radius:0 999px 999px 0}#kks .tg.k{background:var(--koubg);color:var(--kou);font-weight:700}#kks .tg.s{background:var(--shobg);color:var(--sho);font-weight:700}#kks .job h3{margin:0;font-size:18px;line-height:1.35}#kks .org{color:var(--sub);font-size:14px;margin:-4px 0 0}#kks .qual{border-radius:10px;padding:8px 12px;font-weight:700;font-size:15px}#kks .qual small{display:block;font-weight:400;font-size:13px;margin-top:2px}#kks .q-ok{background:var(--okbg);color:var(--ok)}#kks .q-need{background:var(--coralbg);color:var(--coral)}#kks .q-unk{background:var(--warnbg);color:var(--warn)}#kks dl{margin:0;display:grid;grid-template-columns:4.5em 1fr;gap:4px 10px;font-size:15px}#kks dt{color:var(--sub)}#kks dd{margin:0}#kks .pay{font-weight:700}#kks .foot{margin-top:auto;padding-top:8px;border-top:1px dashed var(--line);font-size:13px;color:var(--sub);display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:space-between}#kks .foot a{color:var(--coral);font-weight:700;min-height:32px;display:inline-flex;align-items:center}#kks .old{color:var(--warn)}#kks .empty{padding:40px 16px;text-align:center;color:var(--sub);border:2px dashed var(--line);border-radius:14px}#kks details.info{background:var(--chip);border-radius:14px;padding:4px 16px;margin:18px 0}#kks details.info summary{font-weight:700;min-height:44px;display:flex;align-items:center;cursor:pointer}#kks details.info table{border-collapse:collapse;width:100%;font-size:14px;margin:0 0 12px}#kks details.info th,#kks details.info td{text-align:left;border-bottom:1px solid var(--line);padding:8px 6px;vertical-align:top}#kks .note{font-size:13px;color:var(--sub);margin:28px 0 40px;line-height:1.7}@media(max-width:600px){#kks .grp{grid-template-columns:1fr}#kks .grp>span{padding-top:0}#kks table{font-size:13px}#kks .stack thead{display:none}#kks .stack tr{display:grid;padding-block:10px}#kks .stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:7em;text-align:start}#kks .stack td::before{content:attr(data-l);float:inline-start;width:6.5em;margin-inline-start:-7em;font-weight:700}}#kks .job{animation:in .25s ease-out both}@keyframes in{from{opacity:0;transform:translateY(4px)}}#kks [hidden]{display:none!important}#kks #gate{min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:var(--band)}#kks .gbox{background:var(--card);color:var(--ink);border-radius:16px;padding:28px 22px;width:min(100%,420px);display:grid;gap:10px;box-shadow:0 10px 40px rgb(0 0 0/.25)}#kks .gbox h1{margin:0;font-size:26px;line-height:1.2}#kks .gbox p{margin:0;font-size:15px}#kks .gbox label{font-weight:700;font-size:14px}#kks .gbox input{font:inherit;font-size:18px;min-height:48px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink)}#kks .gbox button{font:inherit;font-weight:700;font-size:17px;min-height:48px;border:0;border-radius:10px;background:var(--coral);color:#fff;cursor:pointer}#kks .gbox button:disabled{opacity:.6}#kks #gmsg{color:var(--coral);font-weight:700;min-height:1.4em}#kks .gsmall{font-size:13px!important;color:var(--sub)}#kks{font-family:\"Zen Kaku Gothic New\",\"Hiragino Sans\",\"Noto Sans JP\",sans-serif;line-height:1.6}#kks h1,#kks h2,#kks h3{border:0;padding:0;background:none}#kks button{text-transform:none;letter-spacing:normal}#kks #gate{min-height:70vh;border-radius:16px}";document.head.appendChild(st);KIT.style();ROOT.classList.add('kitr');
ROOT.innerHTML="<div id=\"gate\"><form id=\"gform\" class=\"gbox\" autocomplete=\"off\">\n<h1>介護士の求人検索</h1>\n<p>研修受講生の方専用のページです。お知らせしたパスワードを入れてください。</p>\n<label for=\"gpw\">パスワード</label>\n<input id=\"gpw\" type=\"password\" required autocomplete=\"current-password\">\n<button type=\"submit\" id=\"gbtn\">ひらく</button>\n<p id=\"gmsg\" role=\"alert\"></p>\n<p class=\"gsmall\">このページでは、パスワードで開いた回数と求人の閲覧・クリック数を、個人を特定しない形で集計しています。</p>\n</form></div>\n<div id=\"app\" hidden>\n<header><div class=\"wrap\">\n<h1>介護士の求人検索（高齢者・障害者）</h1>\n<p>兵庫県内の介護の求人を集めた試作版です。<span id=\"areas\"></span>持っている資格の札を押すと、その資格で応募できる求人だけが残ります。<span id=\"upd\"></span></p>\n</div></header>\n\n<div class=\"wrap\">\n<section class=\"shelf\" aria-label=\"資格と絞り込み\">\n<h2>持っている資格を選ぶ（いくつでも）</h2>\n<p class=\"hint\">何も選ばなければ、すべての求人を表示します。上位の資格を選ぶと、下位の資格で応募できる求人も表示されます（例：介護福祉士 → 実務者研修・初任者研修の求人も対象）。</p>\n<div class=\"grp\"><span>はじめの一歩</span><div class=\"chips\" id=\"q1\"></div></div>\n<div class=\"grp\"><span>介護の資格</span><div class=\"chips\" id=\"q2\"></div></div>\n<div class=\"grp\"><span>障害福祉の研修</span><div class=\"chips\" id=\"q3\"></div></div>\n<div class=\"filters\">\n<div class=\"grp\"><span>分野</span><div class=\"chips\" id=\"fields\"></div></div>\n<div class=\"grp\"><span>地域</span><div class=\"chips\" id=\"regs\"></div></div>\n<div class=\"grp\"><span>市町</span><div class=\"chips\" id=\"cities\"></div></div>\n<div class=\"grp\"><span>仕事の種類</span><div class=\"chips\" id=\"types\"></div></div>\n<div class=\"grp\"><span>雇用形態</span><div class=\"chips\" id=\"emps\"></div></div>\n<div class=\"grp\"><span>そのほか</span><div>\n<label class=\"ck\"><input type=\"checkbox\" id=\"unk\" checked> 資格要件がはっきりしない求人も表示</label>\n<label class=\"ck\"><input type=\"checkbox\" id=\"fresh\"> 更新日が新しい求人だけ</label>\n</div></div>\n<div class=\"grp\"><span>キーワード</span><input type=\"search\" id=\"kw\" placeholder=\"例：夜勤なし、週1日、武庫之荘\" aria-label=\"キーワード\"></div>\n</div>\n</section>\n\n<details class=\"info\">\n<summary>資格の選択肢について</summary>\n<table class=\"stack\"><thead><tr><th>資格</th><th>この検索での扱い</th></tr></thead><tbody>\n<tr><td>介護に関する入門的研修</td><td>介護保険の上では無資格と同じ扱いです。「資格なしOK」の求人が表示されます。兵庫県が毎年実施しており、修了後は介護助手（ひょうごケア・アシスタントなど）として働く入口になります。</td></tr>\n<tr><td>緩和型ヘルパー（市の研修）</td><td>要支援の方などのお宅で家事援助だけを行う仕事の研修です。市ごとに名前が違います。尼崎市「生活支援サポーター養成研修」、伊丹市「基準緩和型サービス従事者研修」、西宮市「介護予防・生活支援員養成研修」、川西市「生活支援サポーター養成研修」、宝塚市「市認定生活支援ヘルパー養成研修」、芦屋市「生活支援型訪問サービス従事者研修」。原則として修了した市の事業所で働きます。</td></tr>\n<tr><td>生活援助従事者研修</td><td>訪問介護の生活援助だけに従事するための国の研修です。今回の検索では、この研修を条件にした求人は見つかりませんでした。</td></tr>\n<tr><td>重度訪問介護・同行援護・行動援護・喀痰吸引等研修</td><td>障害福祉サービスなどで必要になる研修です。今回見つかったのは、重度訪問介護と同行援護を条件にした求人です。行動援護と喀痰吸引等研修を条件にした求人は、今回は見つかりませんでした。</td></tr>\n</tbody></table>\n</details>\n\n<div class=\"sum\"><div><b id=\"cnt\">0</b> 件 <span class=\"what\" id=\"what\"></span></div><button class=\"reset\" id=\"reset\" type=\"button\">条件をすべて解除</button></div>\n<div class=\"grid\" id=\"list\"></div>\n\n<p class=\"note\">【この試作について】求人サイト、法人や社会福祉協議会のホームページ、ハローワークの公開情報で検索して集めた求人です。給与や条件は掲載元の表示を要約したもので、すでに募集が終わっている場合があります。応募の前に必ず「掲載元を見る」から最新の内容を確かめてください。「更新日が古い・不明」の求人は特に確認が必要です。掲載元の確認は、尼崎市・伊丹市・西宮市・川西市・宝塚市・芦屋市は2週間に1回、そのほかの地域は4週間に1回が目安です。</p>\n</div>\n</div>";
const document_=document;
ROOT.insertAdjacentHTML('afterbegin','<div class="wrap">'+KIT.nav(ROOT,'kyujin')+'</div>');
ROOT.querySelector('#fresh').closest('label').insertAdjacentHTML('afterend','<label class="ck"><input type="checkbox" id="favonly"> お気に入り ♥ だけ表示</label>');
ROOT.querySelector('#list').insertAdjacentHTML('beforebegin',KIT.printPanel(''));
ROOT.querySelector('#app .note').insertAdjacentHTML('afterend',KIT.nav(ROOT,'kyujin'));
ROOT.insertAdjacentHTML('beforeend','<style>#kks .foot{align-items:center}#kks .gbox{margin:0 auto}</style>');
KIT.wire(ROOT,()=>{});
KIT.addAi(ROOT);
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})

const __start=(J)=>{
// 優先順位（管理画面で設定。1が一番上、なしは0）
const prOf=j=>{const n=Math.floor(Number(j.pr));return n>0?n:0};
const REC='<div class="recmark"><svg viewBox="0 0 40 44" width="34" height="37" aria-hidden="true"><path fill="#5b2650" d="M12 25 7 41l6.500-2.500L17 43.500 21 29zM28 25l5 16-6.500-2.500L23 43.500 19 29z"/><path fill="#d9472f" d="M20.0 3.5Q24.8 -1.0 26.8 5.3Q33.2 3.8 31.7 10.2Q38.0 12.2 33.5 17.0Q38.0 21.8 31.7 23.7Q33.2 30.2 26.8 28.7Q24.8 35.0 20.0 30.5Q15.2 35.0 13.3 28.7Q6.8 30.2 8.3 23.8Q2.0 21.8 6.5 17.0Q2.0 12.2 8.3 10.2Q6.8 3.8 13.2 5.3Q15.2 -1.0 20.0 3.5Z"/><circle cx="20" cy="17" r="11" fill="#fff"/><path fill="#d9472f" d="M20.0 9.4L21.9 14.3L27.2 14.7L23.1 18.0L24.5 23.1L20.0 20.3L15.5 23.1L16.9 18.0L12.8 14.7L18.1 14.3Z"/></svg><span>おすすめ</span></div>';
const byPr=(a,b)=>(prOf(a)||1e9)-(prOf(b)||1e9);
J.sort(byPr);
if(J.some(prOf)){const n=[...ROOT.querySelectorAll('.note')].find(e=>e.textContent.startsWith('【この試作'));if(n)n.textContent+='「おすすめ」の印が付いた求人は、当社独自の判断により上位に表示しています。'}
const hid=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 'k'+(h>>>0).toString(36)};
J.forEach(j=>{j._id=hid([j.n,j.o,j.u].join('|'))});
const fv=KIT.favs('kks-fav');let shown=[];
const QL={none:'資格なしOK',intro:'入門的研修',kanwa:'緩和型ヘルパー（市の研修）',seikatsu:'生活援助従事者研修',sho:'初任者研修',jitsu:'実務者研修',kaifuku:'介護福祉士',judo:'重度訪問介護従業者',dokou:'同行援護従業者',kodo:'行動援護従業者',kakutan:'喀痰吸引等研修',nurse:'看護師',kiso:'介護職員基礎研修'};
const G1=['none','intro'],G2=['kanwa','seikatsu','sho','jitsu','kaifuku'],G3=['judo','dokou','kodo','kakutan'];
const IMP={kaifuku:['jitsu','sho','seikatsu','kiso'],jitsu:['sho','seikatsu','kiso'],sho:['seikatsu']};
const TT={kr:'施設・通所の介護',ks:'障害福祉',hv:'訪問介護',ca:'介護助手・周辺業務',kj:'家事援助のみ'};
const fieldOf=j=>j.g||(j.t==='ks'?'s':'k');
const FL={k:'高齢者',s:'障害者'};
const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const REGS={'阪神':'尼崎市 西宮市 芦屋市 伊丹市 宝塚市 川西市 三田市 猪名川町','神戸':'神戸市東灘区 神戸市灘区 神戸市中央区 神戸市兵庫区 神戸市長田区 神戸市須磨区 神戸市垂水区 神戸市北区 神戸市西区','東播磨':'明石市 加古川市 高砂市 稲美町 播磨町','北播磨':'西脇市 三木市 小野市 加西市 加東市 多可町','中播磨':'姫路市 市川町 福崎町 神河町','西播磨':'相生市 たつの市 赤穂市 宍粟市 太子町 上郡町 佐用町','但馬':'豊岡市 養父市 朝来市 香美町 新温泉町','丹波':'丹波篠山市 丹波市','淡路':'洲本市 南あわじ市 淡路市'};
for(const k in REGS)REGS[k]=REGS[k].split(' ');
const regOf=c=>Object.keys(REGS).find(k=>REGS[k].includes(c))||(/^神戸市/.test(c)?'神戸':'その他');
const cityN={},regN={};J.forEach(j=>{cityN[j.c]=(cityN[j.c]||0)+1;const r=regOf(j.c);regN[r]=(regN[r]||0)+1});
const REGL=[...Object.keys(REGS),'その他'].filter(r=>regN[r]);
const citiesOf=r=>[...(REGS[r]||[]).filter(c=>cityN[c]),...Object.keys(cityN).filter(c=>regOf(c)===r&&!(REGS[r]||[]).includes(c))];
let lim=30,keep=false,regKey=null;
const st={q:new Set(),fields:new Set(),regs:new Set(),cities:new Set(),types:new Set(),emps:new Set()};
const empOf=j=>{const r=[];if(/正社員/.test(j.e))r.push('正社員');if(/パート/.test(j.e))r.push('パート');if(/派遣/.test(j.e))r.push('派遣');if(!r.length)r.push('その他');return r};
function heldSet(){if(!st.q.size)return null;const h=new Set(['none']);for(const q of st.q){h.add(q);(IMP[q]||[]).forEach(x=>h.add(x))}return h}
const canApply=(j,h)=>j.q.some(x=>h.has(x));
function countFor(code){const h=new Set(['none',code,...(IMP[code]||[])]);return J.filter(j=>!j.q.includes('unk')&&canApply(j,h)).length}

function chips(box,items,set,label,cls,extra){
  const el=$(box);
  el.innerHTML=items.map(v=>`<button type="button" class="chip ${cls||''}" aria-pressed="false" data-v="${esc(v)}">${esc(label(v))}${extra?`<small>${esc(extra(v))}</small>`:''}</button>`).join('');
  el.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const v=b.dataset.v;
    if(set.has(v)){set.delete(v);b.setAttribute('aria-pressed','false')}else{set.add(v);b.setAttribute('aria-pressed','true')}render()});
}
const qlabel=v=>v==='none'?'資格なし':QL[v];
const qcount=v=>(v==='none'||v==='intro')?countFor('none')+'件':countFor(v)+'件';
chips('#q1',G1,st.q,qlabel,'q',qcount);
chips('#q2',G2,st.q,qlabel,'q',qcount);
chips('#q3',G3,st.q,qlabel,'q',qcount);
chips('#fields',['k','s'],st.fields,v=>FL[v]);
$('#areas').textContent=REGL.length?'いま載せている地域：'+REGL.join('・')+'。':'';
chips('#regs',REGL,st.regs,v=>v,'',v=>regN[v]+'件');
chips('#cities',[],st.cities,v=>v);
// 市町の札は、選んだ地域の分だけ出す（全部で10か所以下なら最初から出す）
function drawCities(){
  const key=[...st.regs].join();if(key===regKey)return;regKey=key;
  const list=st.regs.size?REGL.filter(r=>st.regs.has(r)).flatMap(citiesOf):Object.keys(cityN).length<=10?REGL.flatMap(citiesOf):[];
  for(const c of [...st.cities])if(!list.includes(c))st.cities.delete(c);
  $('#cities').innerHTML=list.length?list.map(c=>`<button type="button" class="chip" aria-pressed="${st.cities.has(c)}" data-v="${esc(c)}">${esc(c)}<small>${cityN[c]}件</small></button>`).join(''):'<span class="hint">上の「地域」を選ぶと、市町を選べます。</span>';
}
// 地域だけ選べばその地域全部、市町も選べばその地域は選んだ市町だけ
function areaOk(c){
  if(st.cities.has(c))return true;
  if(!st.regs.size)return !st.cities.size;
  const r=regOf(c);return st.regs.has(r)&&![...st.cities].some(x=>regOf(x)===r);
}
$('#list').insertAdjacentHTML('afterend','<div class="morebox" hidden><button type="button" id="more"></button></div>');
$('#more').addEventListener('click',()=>{const n=lim;lim+=30;keep=true;render();$('#list').children[n]?.querySelector('a,button')?.focus({preventScroll:true})});
const jd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?`${+m[1]}年${+m[2]}月${+m[3]}日`:''};
const chkTxt=j=>jd(j.chk)&&!/^確認日/.test(j.up||'')?'／掲載元の確認日：'+jd(j.chk):'';
chips('#types',Object.keys(TT),st.types,v=>TT[v]);
chips('#emps',['正社員','パート','派遣','その他'],st.emps,v=>v);

function qualBox(j){
  if(j.q.includes('unk'))return `<div class="qual q-unk">資格要件：はっきりしない<small>${esc(j.qn)}</small></div>`;
  if(j.q.includes('none'))return `<div class="qual q-ok">資格なしでも応募できます<small>${esc(j.qn)}</small></div>`;
  return `<div class="qual q-need">応募できる資格：${esc(j.q.map(x=>QL[x]||x).join(' / '))}<small>${esc(j.qn)}</small></div>`;
}
function render(){
  if(!keep)lim=30;keep=false;drawCities();
  const h=heldSet(),showU=$('#unk').checked,fr=$('#fresh').checked,kw=$('#kw').value.trim().toLowerCase();
  const out=J.filter(j=>{
    const f=fieldOf(j);
    if(st.fields.size&&!(st.fields.has(f)||(f==='b')))return false;
    if(!areaOk(j.c))return false;
    if(st.types.size&&!st.types.has(j.t))return false;
    if(st.emps.size&&!empOf(j).some(x=>st.emps.has(x)))return false;
    if(fr&&!j.f)return false;
    if(j.q.includes('unk')){if(!showU)return false}
    else if(h&&!canApply(j,h))return false;
    if(kw&&![j.c,j.a,j.o,j.n,j.d,j.p,j.qn,j.e,TT[j.t]].join(' ').toLowerCase().includes(kw))return false;
    if($('#favonly').checked&&!fv.has(j._id))return false;
    return true});
  out.sort((a,b)=>byPr(a,b)||(a.q.includes('unk')-b.q.includes('unk'))||(b.f-a.f));
  shown=out;$('#cnt').textContent=out.length;$('.morebox').hidden=out.length<=lim;$('#more').textContent=`もっと見る（残り${out.length-lim}件）`;
  $('#what').textContent=st.q.size?'（選んだ資格：'+[...st.q].map(qlabel).join('、')+'）':'';
  $('#list').innerHTML=out.length?out.slice(0,lim).map(j=>{const f=fieldOf(j);return `<article class="job" data-id="${esc(j._id)}">
${prOf(j)?REC:''}<div class="tags">${f!=='s'?'<span class="tg k">高齢者</span>':''}${f!=='k'?'<span class="tg s">障害者</span>':''}<span class="tg">${esc(j.c)}</span><span class="tg">${esc(TT[j.t])}</span><span class="tg">${esc(j.e)}</span></div>
<h3>${esc(j.n)}</h3><p class="org">${esc(j.o)}${j.a?'／'+esc(j.a):''}</p>
${qualBox(j)}
<dl><dt>給与</dt><dd class="pay">${esc(j.p)}</dd><dt>仕事</dt><dd>${esc(j.d)}</dd></dl>
<div class="foot"><span class="${j.f?'':'old'}">掲載元の更新日：${esc(j.up)}${j.f?'':'（要確認）'}${esc(chkTxt(j))}</span>${KIT.favBtn(j._id,fv.has(j._id))}${KIT.srcBox([{u:j.u,src:j.src}])}</div>
</article>`}).join(''):'<div class="empty">条件に合う求人がありません。条件を減らすか、「資格要件がはっきりしない求人も表示」にチェックを入れてください。</div>';
  counts();
}
function counts(){KIT.panelCounts(ROOT,{all:J.length,fav:J.filter(j=>fv.has(j._id)).length,shown:shown.length})}
const qtxt=j=>j.q.includes('unk')?'資格要件：はっきりしない':j.q.includes('none')?'資格なしでも応募できます':'応募できる資格：'+j.q.map(x=>QL[x]||x).join(' / ');
function cell(j){const f=fieldOf(j);return `<div class="tg">${prOf(j)?'<span style="background:#d9472f;color:#fff;font-weight:700">★ おすすめ</span>':''}${f!=='s'?'<span class="k">高齢者</span>':''}${f!=='k'?'<span class="s">障害者</span>':''}<span>${esc(j.c)}</span><span>${esc(TT[j.t])}</span><span>${esc(j.e)}</span></div>
<div class="t">${esc(j.n)}</div><div class="o">${esc(j.o)}${j.a?'／'+esc(j.a):''}</div>
<div class="hl">${esc(qtxt(j))}</div>${j.qn?`<div class="r">${esc(j.qn)}</div>`:''}
<div class="r"><b>給与</b>${esc(j.p)}</div>
<div class="r"><b>仕事</b>${esc(j.d)}</div>
${KIT.cellSrc([{u:j.u,src:j.src}],'掲載元の更新日：'+esc(j.up)+(j.f?'':'（要確認）')+esc(chkTxt(j)))}`}
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;const on=fv.toggle(b.dataset.fav);KIT.setFav(b,on);ga('kyujin_fav',{on:on?1:0});if($('#favonly').checked&&!on)render();else counts()});
$('#favonly').addEventListener('change',render);
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(btn=>btn.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name^=kitpm]:checked')||{}).value||'shown';
  const items=m==='all'?J:m==='fav'?J.filter(j=>fv.has(j._id)):shown;
  ga('kyujin_print',{mode:m,count:items.length});
  KIT.openPrint({dl:btn.classList.contains('kit-dl'),items,cell,label:{all:'すべて',fav:'お気に入りのみ',shown:'いま表示している条件のもの'}[m],title:'介護士の求人検索（受講生用）',file:'介護士の求人'});
}));
['#unk','#fresh'].forEach(s=>$(s).addEventListener('change',render));
$('#list').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const art=a.closest('.job');const n=art?.querySelector('h3')?.textContent||'';const j=J.find(x=>x.n===n)||{};ga('kyujin_job_click',{job_name:n.slice(0,100),job_city:j.c||'',job_type:TT[j.t]||'',job_org:(j.o||'').slice(0,100)})});
ROOT.querySelectorAll('#q1,#q2,#q3').forEach(el=>el.addEventListener('click',e=>{const b=e.target.closest('.chip');if(b&&b.getAttribute('aria-pressed')==='true')ga('kyujin_filter_qual',{qual:qlabel(b.dataset.v)})}));
$('#kw').addEventListener('input',render);
$('#reset').addEventListener('click',()=>{for(const k in st)st[k].clear();ROOT.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed','false'));$('#unk').checked=true;$('#fresh').checked=false;$('#favonly').checked=false;$('#kw').value='';render()});
render();
};


{
const b64d=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const msg=ROOT.querySelector('#'+'gmsg'),btn=ROOT.querySelector('#'+'gbtn'),pw=ROOT.querySelector('#'+'gpw');
const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const load=fetch(DATA_URL+'?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()});
async function unlock(pass){
  const p=await load;
  const enc=new TextEncoder();
  const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(p.salt),iterations:p.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(p.iv)},key,b64d(p.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
function open(data){
  const jobs=(data.jobs||[]).filter(j=>!j.exp||j.exp>=today);
  ROOT.querySelector('#'+'upd').textContent='情報の最終更新：'+(data.at||'不明');
  ROOT.querySelector('#'+'gate').hidden=true;ROOT.querySelector('#'+'app').hidden=false;
  __start(jobs);ga('kyujin_unlock',{job_count:jobs.length});
}
ROOT.querySelector('#'+'gform').addEventListener('submit',async e=>{
  e.preventDefault();btn.disabled=true;msg.textContent='確認しています…';
  try{const d=await unlock(pw.value);try{sessionStorage.setItem('kpw',pw.value)}catch(_){}open(d)}
  catch(err){msg.textContent=err===0?'データを読み込めませんでした。時間をおいて開き直してください。':'パスワードが違います。';if(err!==0)ga('kyujin_unlock_fail',{})}
  finally{btn.disabled=false}
});
let saved=null;try{saved=sessionStorage.getItem('kpw')}catch(_){}
if(saved)unlock(saved).then(open).catch(()=>{});
}

})();
