/* 介護の資格取得助成の検索（兵庫県内）— 作成：乗京
   WordPressのページに <div id="kjs" data-kyujin="求人検索ページのURL" data-josei="このページのURL"></div> と、
   このファイルを読み込む <script> を置いて使います。データは josei.json（公開情報・暗号化なし）から読み込みます。 */
(function(){
const ROOT=document.getElementById('kjs');if(!ROOT)return;
const DATA_URL='https://ress26410r1026e.github.io/kaigo-kyujin-data/josei.json';
const ga=(name,params)=>{try{if(typeof window.gtag==='function')window.gtag('event',name,params||{});else (window.dataLayer=window.dataLayer||[]).push({event:name,...(params||{})})}catch(e){}};
/* 共通部品（戻るボタン・お気に入り・A4に8件の印刷）— 作成：乗京
   tools/build_js.py で josei.js と app-v2.js に埋め込みます。 */
const KIT=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const FONT='"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif';
const css=`
.kitr .kit-nav{display:flex;flex-wrap:wrap;gap:8px;padding:12px 0;align-items:center}
.kitr .kit-nav .lb{font-size:13px;color:var(--sub);font-weight:700;margin-right:2px}
.kitr .kit-nav a{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 16px;border-radius:999px;border:2px solid var(--band);font-weight:700;font-size:15px;text-decoration:none;background:#fff;color:var(--band);line-height:1.2}
.kitr .kit-nav a[aria-current=page]{background:var(--band);color:#fff}
.kitr .kit-nav a:hover{filter:brightness(.95)}
.kitr .kit-nav a:focus-visible,.kitr .fav:focus-visible,.kitr .kit-go:focus-visible,.kit-up:focus-visible{outline:3px solid #e8553e;outline-offset:2px}
.kitr .fav{appearance:none;display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:4px 12px;border-radius:999px;border:1.5px solid #e8553e;background:#fff;color:#e8553e;font:inherit;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}
.kitr .fav .h{font-size:18px;line-height:1}
.kitr .fav[aria-pressed=true]{background:#e8553e;color:#fff}
.kitr .kit-print{background:var(--chip);border-radius:14px;padding:14px 16px;margin:0 0 16px;display:grid;gap:10px}
.kitr .kit-print h2{font-size:17px;margin:0}
.kitr .kit-print .opts{display:flex;flex-wrap:wrap;gap:6px 18px}
.kitr .kit-print label{display:inline-flex;gap:8px;align-items:center;min-height:44px;font-size:15px;cursor:pointer}
.kitr .kit-print input{width:20px;height:20px;accent-color:#e8553e}
.kitr .kit-print .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.kitr .kit-go{font:inherit;font-weight:700;font-size:16px;min-height:48px;padding:8px 20px;border:0;border-radius:10px;background:#e8553e;color:#fff;cursor:pointer}
.kitr .kit-print small{color:var(--sub);font-size:13px}
.kitr .kit-ai{font-size:12px!important;opacity:.85;margin:8px 0 0!important;line-height:1.5}
.kitr .kit-dl{font:inherit;font-weight:700;font-size:16px;min-height:48px;padding:8px 20px;border:2px solid #e8553e;border-radius:10px;background:#fff;color:#e8553e;cursor:pointer}
.kitr .kit-dl:focus-visible{outline:3px solid #e8553e;outline-offset:2px}
.kitpv .bar .dl{background:#fff;color:#c0392b;border-color:#fff}
.kitpv .bar .dl:disabled{opacity:.6;cursor:default}
.kitpv .prog{font-size:14px;font-weight:700;color:#fff}
.kit-up{position:fixed;right:14px;bottom:14px;z-index:9000;min-height:48px;padding:10px 18px;border-radius:999px;border:0;background:#5b2650;color:#fff;font:700 15px/1.2 ${FONT};box-shadow:0 4px 16px rgb(0 0 0/.25);cursor:pointer}
.kit-up[hidden]{display:none}
.kitpv{position:fixed;inset:0;z-index:99999;background:#e9e6ec;overflow:auto;font-family:${FONT};color:#22182a;color-scheme:light}
.kitpv *{box-sizing:border-box}
.kitpv .bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:10px 16px;background:#5b2650;color:#fff}
.kitpv .bar button{min-height:46px;padding:8px 18px;border-radius:999px;font:inherit;font-weight:700;font-size:16px;cursor:pointer;border:2px solid #fff}
.kitpv .bar .back{background:#fff;color:#5b2650}
.kitpv .bar .go{background:#e8553e;color:#fff;border-color:#e8553e}
.kitpv .bar .go:disabled{opacity:.5;cursor:default}
.kitpv .bar .cnt{font-weight:700;font-size:15px}
.kitpv .bar p{margin:0;font-size:13px;flex-basis:100%;color:#f0dcec}
.kitpv .pages{padding:16px;display:grid;justify-content:center;gap:16px}
.kitpv .none{background:#fff;border-radius:12px;padding:24px;font-size:16px;max-width:560px}
.kitpv .pp{width:194mm;height:281mm;background:#fff;box-shadow:0 2px 10px rgb(0 0 0/.2);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,minmax(0,1fr)) 5mm;gap:2mm;overflow:hidden}
.kitpv .cell{border:.35mm solid #8a7d92;border-radius:2mm;padding:2.2mm 2.8mm;overflow:hidden;font-size:12pt;line-height:1.32;display:flex;flex-direction:column;gap:.6mm;position:relative;word-break:break-word}
.kitpv .cell.blank{border:.3mm dashed #ddd}
.kitpv .cell.cut::after{content:"…続きは掲載元で確認";position:absolute;right:0;bottom:0;background:#fff;padding:0 2mm;font-size:7pt;color:#8a5a00}
.kitpv .cell .tg{display:flex;flex-wrap:wrap;gap:1mm;font-size:.78em}
.kitpv .cell .tg span{border:.25mm solid #8a7d92;border-radius:1mm;padding:0 1.2mm;white-space:nowrap}
.kitpv .cell .tg .k{background:#fff0e3;border-color:#b4560f;color:#b4560f;font-weight:700}
.kitpv .cell .tg .s{background:#e1f4f6;border-color:#0d6e78;color:#0d6e78;font-weight:700}
.kitpv .cell .t{font-weight:700;font-size:1.04em;line-height:1.25}
.kitpv .cell .o{font-size:.82em;color:#5f5468}
.kitpv .cell .hl{font-weight:700;background:#fdeae6;border-radius:1mm;padding:.3mm 1.2mm}
.kitpv .cell .r{font-size:.9em}
.kitpv .cell .r b{color:#5b2650;margin-right:1mm}
.kitpv .cell .qq{display:inline-block;font-weight:700;border:.3mm solid;border-radius:3mm;padding:0 1.5mm;margin:0 .8mm .4mm 0;line-height:1.3}
.kitpv .cell .qq.c1{background:#ffe9d6;border-color:#e08a45;color:#8a3d0c}
.kitpv .cell .qq.c2{background:#e2efff;border-color:#5b8fd0;color:#1f4f8a}
.kitpv .cell .qq.c3{background:#dcf3ef;border-color:#3ea592;color:#11604f}
.kitpv .cell .qq.c4{background:#efedf2;border-color:#9a93a3;color:#4a4352}
.kitpv .cell .u{font-size:.7em;color:#5f5468;word-break:break-all;margin-top:auto;padding-top:.6mm;border-top:.25mm dashed #ccc}
.kitpv .pf{grid-column:1/-1;font-size:8pt;color:#5f5468;display:flex;justify-content:space-between;align-items:center}
@media print{
 html,body{background:#fff!important}
 body.kit-printing>*:not(.kitpv){display:none!important}
 .kitpv{position:static;overflow:visible;background:#fff;inset:auto}
 .kitpv .bar,.kit-up{display:none!important}
 .kitpv .pages{padding:0;display:block;zoom:1!important}
 .kitpv .pp{box-shadow:none;break-after:page;page-break-after:always;margin:0}
 .kitpv .pp:last-child{break-after:auto;page-break-after:auto}
 .kitpv *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;
let styled=false;
function style(){if(styled)return;styled=true;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}

/* 戻るボタン（研修サイトのトップ／求人検索のトップ／助成検索のトップ） */
function links(root){
  const d=root.dataset;
  const G='https://ress26410r1026e.github.io/kaigo-kyujin-data/';
  return [
    ['top','ホームページ（研修）',d.top||'https://link-style.net/kaigokensyu/'],
    ['kenshu','資格研修の検索',d.kenshu||G+'kenshu.html'],
    ['josei','資格取得助成の検索',d.josei||G+'josei.html'],
    ['kyujin','求人の検索',d.kyujin||G+'kyujin.html']];
}
function nav(root,here){
  return `<nav class="kit-nav" aria-label="ページの移動"><span class="lb">移動：</span>${links(root).map(([k,t,u])=>k===here
    ?`<a href="#" data-kit-top aria-current="page">↑ ${esc(t)}（このページの先頭へ）</a>`
    :`<a href="${esc(u)}">${k==='top'?'🏠':'→'} ${esc(t)}</a>`).join('')}</nav>`;
}
function wire(root,onTop){
  root.addEventListener('click',e=>{const a=e.target.closest('[data-kit-top]');if(!a)return;e.preventDefault();onTop&&onTop();root.scrollIntoView({behavior:'smooth',block:'start'})});
  if(document.querySelector('.kit-up'))return;
  const b=document.createElement('button');b.type='button';b.className='kit-up';b.hidden=true;b.textContent='↑ 検索のトップへ';
  b.addEventListener('click',()=>root.scrollIntoView({behavior:'smooth',block:'start'}));
  document.body.appendChild(b);
  const upd=()=>{b.hidden=!(window.scrollY>700)||!!document.querySelector('.kitpv')};
  window.addEventListener('scroll',upd,{passive:true});upd();
}

/* お気に入り（この端末のブラウザに保存） */
function favs(key){
  let s=new Set();try{s=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch(e){}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify([...s]))}catch(e){}};
  return{has:id=>s.has(id),toggle:id=>{s.has(id)?s.delete(id):s.add(id);save();return s.has(id)}};
}
const favBtn=(id,on)=>`<button type="button" class="fav" data-fav="${esc(id)}" aria-pressed="${on}"><span class="h" aria-hidden="true">${on?'♥':'♡'}</span><span class="w">${on?'お気に入り済み':'お気に入り'}</span></button>`;
function setFav(b,on){b.setAttribute('aria-pressed',on);b.querySelector('.h').textContent=on?'♥':'♡';b.querySelector('.w').textContent=on?'お気に入り済み':'お気に入り'}

/* 印刷パネル */
const printPanel=(what)=>`<section class="kit-print" aria-label="印刷・PDF">
<h2>印刷・PDFにする（A4の1枚に${what}8件）</h2>
<div class="opts" role="radiogroup" aria-label="印刷するもの">
<label><input type="radio" name="kitpm" value="all"> すべて（<b data-kc="all">0</b>件）</label>
<label><input type="radio" name="kitpm" value="fav"> お気に入りのみ ♥（<b data-kc="fav">0</b>件）</label>
<label><input type="radio" name="kitpm" value="shown" checked> いま条件で表示しているもの（<b data-kc="shown">0</b>件）</label>
</div>
<div class="row"><button type="button" class="kit-go">🖨 印刷画面をひらく</button><button type="button" class="kit-dl">⬇ PDFでダウンロード</button><small>「PDFでダウンロード」は、A4に8件ずつ並べたPDFファイルをそのまま保存します（少し時間がかかります）。</small></div>
</section>`;
function panelCounts(root,c){for(const k in c){const el=root.querySelector(`[data-kc="${k}"]`);if(el)el.textContent=c[k]}}

/* A4に8件の印刷画面 */
let pageStyle=null,openState=false;
function fit(cell){let s=12;cell.style.fontSize=s+'pt';while(cell.scrollHeight>cell.clientHeight+1&&s>6.5){s-=.5;cell.style.fontSize=s+'pt'}if(cell.scrollHeight>cell.clientHeight+1)cell.classList.add('cut')}
function closeUI(){const pv=document.querySelector('.kitpv');if(pv)pv.remove();if(pageStyle){pageStyle.remove();pageStyle=null}document.body.classList.remove('kit-printing');document.documentElement.style.overflow='';openState=false;window.dispatchEvent(new Event('scroll'))}
window.addEventListener('popstate',()=>{if(openState)closeUI()});
function openPrint(o){
  style();closeUI();
  const n=o.items.length,pages=Math.ceil(n/8);
  const d=new Date(),ds=`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`,ymd=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  let h=`<div class="bar"><button class="back" type="button">← 一覧に戻る</button><button class="go" type="button"${n?'':' disabled'}>🖨 印刷する</button><button class="dl" type="button"${n?'':' disabled'}>⬇ PDFでダウンロード</button><span class="prog" aria-live="polite"></span><span class="cnt">${esc(o.label)}：${n}件（A4 ${pages}枚）</span><p>「PDFでダウンロード」はPDFファイルをそのまま保存します。印刷画面から「PDFに保存」を選んでも作れます。文字は12ptを基本に、入りきらない枠だけ小さくしています。</p></div><div class="pages">`;
  if(!n)h+=`<p class="none">印刷するものがありません。${o.label.includes('お気に入り')?'一覧の「♡ お気に入り」を押して選んでから、もう一度ひらいてください。':'条件を変えてから、もう一度ひらいてください。'}</p>`;
  for(let p=0;p<pages;p++){
    h+='<section class="pp">';
    for(let i=0;i<8;i++){const it=o.items[p*8+i];h+=it?`<article class="cell">${o.cell(it)}</article>`:'<div class="cell blank"></div>'}
    h+=`<div class="pf"><span>${esc(o.title)}　印刷日：${ds}</span><span>作成：乗京　${p+1} / ${pages}</span></div></section>`;
  }
  h+='</div>';
  const pv=document.createElement('div');pv.className='kitpv';pv.setAttribute('role','dialog');pv.setAttribute('aria-modal','true');pv.setAttribute('aria-label','印刷の確認');pv.innerHTML=h;
  document.body.appendChild(pv);document.body.classList.add('kit-printing');document.documentElement.style.overflow='hidden';
  pageStyle=document.createElement('style');pageStyle.textContent='@page{size:A4 portrait;margin:8mm}';document.head.appendChild(pageStyle);
  pv.querySelectorAll('.cell:not(.blank)').forEach(fit);
  const pg=pv.querySelector('.pages'),pp=pv.querySelector('.pp');
  if(pp){const z=Math.min(1,(pv.clientWidth-32)/pp.offsetWidth);if(z<1)pg.style.zoom=z}
  try{history.pushState({kitpv:1},'')}catch(e){}
  openState=true;window.dispatchEvent(new Event('scroll'));
  const back=()=>{if(history.state&&history.state.kitpv)history.back();else closeUI()};
  pv.querySelector('.back').addEventListener('click',back);
  pv.addEventListener('keydown',e=>{if(e.key==='Escape')back()});
  pv.querySelector('.go').addEventListener('click',()=>{const t=document.title;document.title=o.file+'_'+ymd;const r=()=>{document.title=t;window.removeEventListener('afterprint',r)};window.addEventListener('afterprint',r);window.print();setTimeout(r,3000)});
  const dlb=pv.querySelector('.dl');
  dlb.addEventListener('click',()=>downloadPdf(pv,o,ymd));
  pv.querySelector('.back').focus();
  if(o.dl&&n)downloadPdf(pv,o,ymd);
}
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
function loadScript(u){return new Promise((ok,ng)=>{if(document.querySelector(`script[src="${u}"]`)){ok();return}const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>ng(new Error('load'));document.head.appendChild(s)})}
let busy=false;
async function downloadPdf(pv,o,ymd){
  if(busy)return;busy=true;
  const prog=pv.querySelector('.prog'),dlb=pv.querySelector('.dl'),pg=pv.querySelector('.pages');
  dlb.disabled=true;prog.textContent='PDFを作っています…';
  const z=pg.style.zoom;
  try{
    for(const u of LIBS)await loadScript(u);
    if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    pg.style.zoom='';
    const {jsPDF}=window.jspdf;
    const pdf=new jsPDF({unit:'mm',format:'a4',orientation:'portrait',compress:true});
    pdf.setProperties({title:o.title,author:'乗京',creator:'乗京',subject:o.label});
    const pages=[...pv.querySelectorAll('.pp')];
    for(let i=0;i<pages.length;i++){
      prog.textContent=`PDFを作っています…（${i+1} / ${pages.length} 枚目）`;
      const c=await window.html2canvas(pages[i],{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false});
      if(i)pdf.addPage();
      pdf.addImage(c.toDataURL('image/jpeg',0.85),'JPEG',8,8,194,281);
    }
    pdf.save(`${o.file}_${ymd}.pdf`);
    prog.textContent='✓ PDFを保存しました';
  }catch(e){prog.textContent='PDFを作れませんでした。「印刷する」から「PDFに保存」を選んでください。'}
  finally{pg.style.zoom=z;dlb.disabled=false;busy=false}
}
const ai='<p class="kit-ai">※ この検索の情報は、AI（Claude）を使って公開されている資料から集めて整理しています。内容は必ず掲載元で確かめてください。</p>';
function addAi(root){const h=root.querySelector('header .wrap');if(h&&!h.querySelector('.kit-ai'))h.insertAdjacentHTML('beforeend',ai)}
return{addAi,esc,style,nav,wire,favs,favBtn,setFav,printPanel,panelCounts,openPrint};
})();

const esc=KIT.esc;
if(!document.getElementById('kks-font')){const l=document.createElement('link');l.id='kks-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap';document.head.appendChild(l)}
const css=`#kjs{color-scheme:light;--bg:#fff;--ink:#1d2622;--sub:#56625c;--line:#dfe6e2;--card:#fff;--band:#1f5c4f;--coral:#e8553e;--coralbg:#fdeae6;--chip:#eff4f1;--ok:#0f7b5a;--okbg:#e3f5ee;--warn:#8a5a00;--warnbg:#fff3d6;--info:#2a5d8f;--infobg:#e6f0fa;margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;overflow-x:clip}
#kjs *,#kjs{box-sizing:border-box;min-width:0}#kjs a{color:inherit}#kjs h1,#kjs h2,#kjs h3{border:0;padding:0;background:none}#kjs button{text-transform:none;letter-spacing:normal}
#kjs .wrap{max-width:1240px;margin:0 auto;padding:0 max(4vw,14px)}
#kjs header{background:var(--band);color:#fff;padding:clamp(22px,4vw,44px) 0 34px;border-radius:16px 16px 0 0}
#kjs header h1{font-size:clamp(24px,4.4vw,40px);line-height:1.15;margin:0 0 8px;font-weight:900;text-wrap:balance}
#kjs header p{margin:0;max-width:64em;color:#d9efe8;font-size:15px}
#kjs .shelf{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:-20px 0 0;position:relative;box-shadow:0 6px 24px rgb(10 40 30/.12)}
#kjs .shelf h2{font-size:18px;margin:0 0 4px}#kjs .hint{font-size:14px;color:var(--sub);margin:0 0 10px}
#kjs .grp{display:grid;grid-template-columns:8.5em 1fr;gap:6px 10px;align-items:start;margin:0 0 10px}
#kjs .grp>span{font-weight:700;font-size:14px;color:var(--sub);padding-top:11px}
#kjs .chips{display:flex;flex-wrap:wrap;gap:8px}
#kjs .chip{appearance:none;border:1.5px solid var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:8px 14px;min-height:44px;font:inherit;font-size:15px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}
#kjs .chip small{font-size:12px;color:var(--sub)}
#kjs .chip[aria-pressed=true]{background:var(--band);color:#fff;border-color:var(--band)}#kjs .chip[aria-pressed=true] small{color:inherit;opacity:.85}
#kjs .chip.q[aria-pressed=true]{background:var(--coral);border-color:var(--coral)}
#kjs .chip:focus-visible,#kjs input:focus-visible,#kjs select:focus-visible,#kjs summary:focus-visible,#kjs .reset:focus-visible{outline:3px solid var(--coral);outline-offset:2px}
#kjs .filters{display:grid;gap:10px;margin-top:14px;padding-top:14px;border-top:1px dashed var(--line)}
#kjs input[type=search],#kjs select{font:inherit;font-size:16px;min-height:44px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink);width:100%;max-width:30em}
#kjs label.ck{display:inline-flex;gap:8px;align-items:center;min-height:44px;font-size:15px;cursor:pointer;margin-right:14px}
#kjs label.ck input{width:20px;height:20px;accent-color:var(--coral)}
#kjs .sum{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline;margin:22px 0 10px}#kjs .sum b{font-size:28px}#kjs .sum .what{color:var(--sub);font-size:14px}
#kjs .reset{background:none;border:0;color:var(--coral);font:inherit;font-weight:700;min-height:44px;cursor:pointer;text-decoration:underline}
#kjs .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr));gap:14px}
#kjs .sub{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px;animation:in .25s ease-out both}
@keyframes in{from{opacity:0;transform:translateY(4px)}}
#kjs .tags,#kjs .conds{display:flex;flex-wrap:wrap;gap:6px}
#kjs .tg{font-size:13px;padding:2px 10px;border-radius:999px;background:var(--chip);white-space:nowrap}
#kjs .tg.kd{background:var(--band);color:#fff;font-weight:700}
#kjs .sub h3{margin:0;font-size:18px;line-height:1.35}#kjs .org{color:var(--sub);font-size:14px;margin:-4px 0 0}
#kjs .qbox{border:2px solid #f0b48a;background:#fff8f1;border-radius:12px;padding:8px 12px;display:grid;gap:6px}
#kjs .qbox .ql{font-size:13px;font-weight:700;color:#8a3d0c}
#kjs .qbox small{font-size:13px;color:var(--sub);line-height:1.5}
#kjs .qp{display:flex;flex-wrap:wrap;gap:6px}
#kjs .qq{display:inline-flex;align-items:center;gap:4px;font-size:15px;font-weight:700;padding:4px 12px;border-radius:999px;border:1.5px solid;line-height:1.35}
#kjs .qq.c1{background:#ffe9d6;border-color:#e08a45;color:#8a3d0c}
#kjs .qq.c2{background:#e2efff;border-color:#5b8fd0;color:#1f4f8a}
#kjs .qq.c3{background:#dcf3ef;border-color:#3ea592;color:#11604f}
#kjs .qq.c4{background:#efedf2;border-color:#9a93a3;color:#4a4352}
#kjs .qq.hit{box-shadow:0 0 0 3px #e8553e;}
#kjs .qq.hit::before{content:"✓";font-weight:900}
#kjs .amt{border-radius:10px;padding:8px 12px;font-weight:700;font-size:15px;background:var(--coralbg);color:#8f2a17}
#kjs .amt small{display:block;font-weight:400;font-size:13px;margin-top:2px;color:var(--ink)}
#kjs .cd{font-size:13px;padding:3px 10px;border-radius:8px;font-weight:700}
#kjs .cd.ok{background:var(--okbg);color:var(--ok)}#kjs .cd.wa{background:var(--warnbg);color:var(--warn)}#kjs .cd.in{background:var(--infobg);color:var(--info)}
#kjs dl{margin:0;display:grid;grid-template-columns:5.5em 1fr;gap:4px 10px;font-size:15px}#kjs dt{color:var(--sub)}#kjs dd{margin:0}
#kjs details.more summary{cursor:pointer;font-weight:700;color:var(--band);min-height:40px;display:flex;align-items:center}
#kjs details.more dl{margin-top:4px}
#kjs .foot{margin-top:auto;padding-top:8px;border-top:1px dashed var(--line);font-size:13px;color:var(--sub);display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:space-between;align-items:center}
#kjs .foot a{color:var(--coral);font-weight:700;min-height:32px;display:inline-flex;align-items:center}
#kjs .old{color:var(--warn);font-weight:700}
#kjs .empty{padding:40px 16px;text-align:center;color:var(--sub);border:2px dashed var(--line);border-radius:14px}
#kjs details.info{background:var(--chip);border-radius:14px;padding:4px 16px;margin:18px 0}
#kjs details.info summary{font-weight:700;min-height:44px;display:flex;align-items:center;cursor:pointer}
#kjs details.info p,#kjs details.info li{font-size:14px}
#kjs .note{font-size:13px;color:var(--sub);margin:20px 0 10px;line-height:1.7}
#kjs .loading{padding:60px 16px;text-align:center;color:var(--sub)}
#kjs [hidden]{display:none!important}
@media(max-width:600px){#kjs .grp{grid-template-columns:1fr}#kjs .grp>span{padding-top:0}#kjs dl{grid-template-columns:1fr}#kjs dt{font-weight:700}}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
KIT.style();ROOT.classList.add('kitr');

const QL={intro:'入門的研修',kanwa:'緩和型ヘルパー・生活支援サポーター（市町の研修）',seikatsu:'生活援助従事者研修',sho:'初任者研修',jitsu:'実務者研修',kaifuku:'介護福祉士',cm:'ケアマネジャー（介護支援専門員）',kakutan:'喀痰吸引等研修',sg:'障害福祉の研修（重度訪問・同行援護・行動援護）',other:'その他の研修'};
const SG=['judo','dokou','kodo'];
const qOf=x=>{const s=new Set();for(const c of x.q){s.add(SG.includes(c)?'sg':(QL[c]?c:'other'))}return [...s]};
const KD={josei:'助成・補助',kashi:'返還免除つき貸付',muryo:'無料の研修',kenshu:'市町の研修（詳細は窓口へ）'};
const REGS=['神戸','阪神','東播磨','北播磨','中播磨','西播磨','但馬','丹波','淡路'];
const CONDS={before:'働く前（内定時など）でも使える',nowait:'就労後の継続勤務の条件なし',kojin:'本人が申請できる',jigyosha:'事業所が申請する制度',nojumin:'住所（在住）の条件なし'};
const NONE='多可町、市川町、神河町、相生市、太子町、丹波篠山市';
const fv=KIT.favs('kjs-fav');

ROOT.innerHTML=`<div class="wrap">${KIT.nav(ROOT,'josei')}</div>
<header><div class="wrap"><h1>介護の資格取得助成をさがす（兵庫県内）</h1>
<p>兵庫県と県内の市町が行っている、介護の資格を取るときの受講料などの助成・補助、返還免除つきの貸付、無料の研修をまとめました。受けたい研修や住んでいる地域を選ぶと、使える制度だけが残ります。<span id="upd"></span></p></div></header>
<div class="wrap">
<section class="shelf" aria-label="条件で絞り込む">
<h2>受けたい研修・資格を選ぶ（いくつでも）</h2>
<p class="hint">何も選ばなければ、すべての制度を表示します。</p>
<div class="chips" id="quals"></div>
<div class="filters">
<div class="grp"><span>地域</span><div class="chips" id="regs"></div></div>
<div class="grp"><span>市町</span><div><select id="city" aria-label="市町"><option value="">すべての市町</option></select>
<label class="ck"><input type="checkbox" id="pref" checked> 兵庫県の制度（県内どこでも）も表示</label></div></div>
<div class="grp"><span>条件</span><div class="chips" id="conds"></div></div>
<div class="grp"><span>制度の種類</span><div class="chips" id="kinds"></div></div>
<div class="grp"><span>そのほか</span><div><label class="ck"><input type="checkbox" id="favonly"> お気に入り ♥ だけ表示</label></div></div>
<div class="grp"><span>キーワード</span><input type="search" id="kw" placeholder="例：初任者、10万円、ケアマネ更新" aria-label="キーワード"></div>
</div>
</section>
<details class="info"><summary>この検索の見かた・注意</summary>
<p>「働く前（内定時など）でも使える」は、受講前や採用が決まった段階で申請・利用できる制度です。「就労後の継続勤務の条件なし」は、〇か月以上働いた後でないと申請できない、という条件がない制度です。</p>
<p>多くの制度は年度ごとの予算の範囲で行われ、予算に達すると早く締め切られることがあります。受講の前に必ず「掲載元を見る」から最新の内容を確かめ、担当の窓口に相談してください。</p>
<p>福祉用具専門相談員の指定講習の受講料を対象にした制度は、今回の調べでは見つかりませんでした。加西市・朝来市は「その他市長が認める資格」も対象になる場合があるため、担当課に問い合わせてください。</p>
<p>掲載元の資料が1年以上前のものは「〇〇年の資料」と表示しています。内容が変わっている可能性があります。</p>
<p>「緩和型ヘルパー・生活支援サポーター」は、要支援の方などのお宅で家事援助だけを行う担い手の、市町の研修です。市町によって「生活支援サポーター」「生活支援員」「生活支援ヘルパー」など名前が違います。</p>
<p>「市町の研修（詳細は窓口へ）」は、兵庫県の一覧（令和7年4月1日時点）に載っている市町の研修です。今年度の開催・受講料・日程が公式ページで確かめられなかったため、担当課の窓口を載せています。</p>
<p>次の市町では、今回の調べで該当する制度が見つかりませんでした（兵庫県の制度は使えます）：${NONE}。</p>
</details>
<div class="sum"><div><b id="cnt">0</b> 件 <span class="what" id="what"></span></div><button class="reset" id="reset" type="button">条件をすべて解除</button></div>
${KIT.printPanel('')}
<div class="grid" id="list"><p class="loading">読み込んでいます…</p></div>
<p class="note">【この検索について】兵庫県と県内41市町の公式ホームページなどを、<span id="chk"></span>に調べてまとめたものです。金額や条件は掲載元の表示を要約しています。予算に達して受付が終わっている場合や、年度が替わって内容が変わる場合があります。利用の前に必ず掲載元と担当窓口で確かめてください。作成：乗京</p>
${KIT.nav(ROOT,'josei')}
</div>`;
KIT.addAi(ROOT);
const $=s=>ROOT.querySelector(s);
const stt={q:new Set(),regs:new Set(),conds:new Set(),kinds:new Set()};
let D=[],shown=[];
const condsOf=x=>{const c=x.ct||[],r=[];
  if(c.includes('before'))r.push(['ok','働く前（内定時など）もOK']);
  if(c.includes('after'))r.push(['in','就労後に申請']);
  if(c.includes('wait'))r.push(['wa',x.wm?`就労後${x.wm}か月以上の勤務が必要`:'一定期間の勤務が必要']);
  const area=x.c==='兵庫県'?'県内':(x.c.endsWith('町')?'町内':'市内');
  if(c.includes('jumin'))r.push(['wa',area+'に住んでいることが必要']);
  if(c.includes('kinmu'))r.push(['wa',area+'の事業所で働くことが必要']);
  if(c.includes('kojin'))r.push(['in','本人が申請']);
  if(c.includes('jigyosha'))r.push(['in','事業所が申請']);
  if(c.includes('henkan'))r.push(['wa','条件により返還あり']);
  return r};
function chips(box,items,set,label,cls){
  const el=$(box);
  el.innerHTML=items.map(v=>`<button type="button" class="chip ${cls||''}" aria-pressed="false" data-v="${esc(v)}">${esc(label(v))}</button>`).join('');
  el.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const v=b.dataset.v;
    if(set.has(v)){set.delete(v);b.setAttribute('aria-pressed','false')}else{set.add(v);b.setAttribute('aria-pressed','true')}
    if(box==='#regs')cityOpts();render()});
}
function cityOpts(){const sel=$('#city'),cur=sel.value;const cs=[...new Set(D.filter(x=>x.c!=='兵庫県'&&(!stt.regs.size||stt.regs.has(x.r))).map(x=>x.c))];
  sel.innerHTML='<option value="">すべての市町</option>'+cs.map(c=>`<option${c===cur?' selected':''}>${esc(c)}</option>`).join('')}
function match(x){
  const pref=x.c==='兵庫県';
  if(pref){if(!$('#pref').checked)return false}
  else{if(stt.regs.size&&!stt.regs.has(x.r))return false;const c=$('#city').value;if(c&&x.c!==c)return false}
  if(stt.q.size&&!qOf(x).some(q=>stt.q.has(q)))return false;
  if(stt.kinds.size&&!stt.kinds.has(x.kind))return false;
  const ct=x.ct||[];
  for(const k of stt.conds){
    if(k==='before'&&!ct.includes('before'))return false;
    if(k==='nowait'&&ct.includes('wait'))return false;
    if(k==='kojin'&&!ct.includes('kojin'))return false;
    if(k==='jigyosha'&&!ct.includes('jigyosha'))return false;
    if(k==='nojumin'&&ct.includes('jumin'))return false;
  }
  if($('#favonly').checked&&!fv.has(x.id))return false;
  const kw=$('#kw').value.trim().toLowerCase();
  if(kw&&![qOf(x).map(q=>QL[q]).join(' '),x.c,x.r,x.name,x.org,x.qn,x.who,x.cond,x.amt,x.scope,x.apply,x.period,x.note,KD[x.kind]].join(' ').toLowerCase().includes(kw))return false;
  return true}
const links=x=>(x.links||[{u:x.u,src:x.src}]).map(l=>`<a href="${esc(l.u)}" target="_blank" rel="noopener">掲載元を見る（${esc(l.label?l.label+'：':'')}${esc(l.src)}）</a>`).join('');
const br=v=>esc(v).replace(/　【/g,'<br>【');
const qText=x=>qOf(x).map(q=>QL[q]).join('、');
const QC={intro:'c1',kanwa:'c1',seikatsu:'c1',sho:'c1',jitsu:'c1',kaifuku:'c1',cm:'c2',kakutan:'c3',sg:'c3',other:'c4'};
const QS={kanwa:'緩和型ヘルパー・生活支援サポーター',cm:'ケアマネジャー',sg:'障害福祉の研修',other:'その他の研修'};
const qPills=(x,hl)=>qOf(x).map(q=>`<span class="qq ${QC[q]}${hl&&stt.q.has(q)?' hit':''}">${esc(QS[q]||QL[q])}</span>`).join('');
const upText=x=>x.old?`<span class="old">${esc(x.old)}年の資料（要確認）</span>`:`資料：${br(x.up)}`;
function card(x){const on=fv.has(x.id);return `<article class="sub" data-id="${esc(x.id)}">
<div class="tags"><span class="tg kd">${esc(KD[x.kind]||x.kind)}</span><span class="tg">${esc(x.c)}</span>${x.c!=='兵庫県'?`<span class="tg">${esc(x.r)}</span>`:''}</div>
<h3>${esc(x.name)}</h3><p class="org">${br(x.org)}</p>
<div class="qbox"><span class="ql">対象の研修・資格</span><div class="qp">${qPills(x,true)}</div>${x.qn?`<small>${br(x.qn)}</small>`:''}</div>
<div class="amt">${(x.kind==='muryo'||x.kind==='kenshu')?'費用':x.kind==='kashi'?'貸付額':'助成額'}：${br(x.amt)}${x.scope?`<small>対象になる費用：${br(x.scope)}</small>`:''}</div>
<div class="conds">${condsOf(x).map(([c,t])=>`<span class="cd ${c}">${esc(t)}</span>`).join('')}</div>
<dl><dt>対象者</dt><dd>${br(x.who)}</dd><dt>条件</dt><dd>${br(x.cond)}</dd></dl>
<details class="more"><summary>申請方法・受付期間・注意を見る</summary><dl><dt>申請方法</dt><dd>${br(x.apply)}</dd><dt>受付期間</dt><dd>${br(x.period)}</dd>${x.note?`<dt>注意</dt><dd>${br(x.note)}</dd>`:''}</dl></details>
<div class="foot"><span>${upText(x)}</span>${KIT.favBtn(x.id,on)}${links(x)}</div>
</article>`}
function render(){
  shown=D.filter(match);
  $('#cnt').textContent=shown.length;
  const w=[];if(stt.q.size)w.push('研修：'+[...stt.q].map(q=>QL[q]).join('、'));if($('#city').value)w.push($('#city').value);else if(stt.regs.size)w.push([...stt.regs].join('・'));
  $('#what').textContent=w.length?'（'+w.join('／')+'）':'';
  $('#list').innerHTML=shown.length?shown.map(card).join(''):'<div class="empty">条件に合う制度がありません。条件を減らしてみてください。</div>';
  counts()}
function counts(){KIT.panelCounts(ROOT,{all:D.length,fav:D.filter(x=>fv.has(x.id)).length,shown:shown.length})}
function cell(x){return `<div class="tg"><span class="k">${esc(KD[x.kind]||'')}</span><span>${esc(x.c)}</span>${x.old?`<span>${esc(x.old)}年の資料</span>`:''}</div>
<div class="t">${esc(x.name)}</div><div class="o">${esc(x.org)}</div>
<div class="hl">${(x.kind==='muryo'||x.kind==='kenshu')?'費用':x.kind==='kashi'?'貸付額':'助成額'}：${esc(x.amt)}</div>
<div class="r"><b>対象の研修</b><span class="qps">${qPills(x,false)}</span></div>
<div class="r"><b>条件</b>${esc(condsOf(x).map(c=>c[1]).join('／'))}。${esc(x.cond)}</div>
<div class="r"><b>対象者</b>${esc(x.who)}</div>
${x.scope?`<div class="r"><b>範囲</b>${esc(x.scope)}</div>`:''}
<div class="r"><b>申請</b>${esc(x.apply)}</div>
<div class="r"><b>期間</b>${esc(x.period)}</div>
<div class="u">${(x.links||[{u:x.u,src:x.src}]).map(l=>esc((l.label?l.label+'：':'')+l.src+'：'+l.u)).join('<br>')}</div>`}

$('#list').addEventListener('click',e=>{
  const b=e.target.closest('[data-fav]');if(b){const on=fv.toggle(b.dataset.fav);KIT.setFav(b,on);ga('josei_fav',{on:on?1:0});if($('#favonly').checked&&!on)render();else counts();return}
  const a=e.target.closest('a');if(a){const x=D.find(y=>y.id===a.closest('.sub')?.dataset.id)||{};ga('josei_click',{name:(x.name||'').slice(0,100),city:x.c||''})}});
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(btn=>btn.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name=kitpm]:checked')||{}).value||'shown';
  const items=m==='all'?D:m==='fav'?D.filter(x=>fv.has(x.id)):shown;
  const label={all:'すべて',fav:'お気に入りのみ',shown:'いま表示している条件のもの'}[m];
  ga('josei_print',{mode:m,count:items.length});
  KIT.openPrint({dl:btn.classList.contains('kit-dl'),items,label,cell,title:'介護の資格取得助成（兵庫県内）',file:'介護の資格取得助成'});
}));
['#pref','#favonly','#city'].forEach(s=>$(s).addEventListener('change',render));
$('#kw').addEventListener('input',render);
$('#reset').addEventListener('click',()=>{for(const k in stt)stt[k].clear();ROOT.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed','false'));$('#pref').checked=true;$('#favonly').checked=false;$('#kw').value='';$('#city').value='';cityOpts();render()});
KIT.wire(ROOT,()=>{});

fetch(DATA_URL+'?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  D=d.items||[];
  $('#upd').textContent='情報の確認日：'+(d.at||'不明');$('#chk').textContent=d.at||'';
  const qn=q=>D.filter(x=>qOf(x).includes(q)).length;
  chips('#quals',Object.keys(QL).filter(q=>qn(q)),stt.q,q=>QL[q]+'　'+qn(q)+'件','q');
  chips('#regs',REGS.filter(r=>D.some(x=>x.r===r)),stt.regs,r=>r);
  chips('#conds',Object.keys(CONDS),stt.conds,k=>CONDS[k]);
  chips('#kinds',Object.keys(KD).filter(k=>D.some(x=>x.kind===k)),stt.kinds,k=>KD[k]);
  cityOpts();render();ga('josei_open',{count:D.length});
}).catch(()=>{$('#list').innerHTML='<div class="empty">データを読み込めませんでした。時間をおいて開き直してください。</div>'});
})();
