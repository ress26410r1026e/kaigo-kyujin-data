/* 介護士の求人検索（受講生用）お気に入り・印刷・戻るボタン付き — 作成：乗京
   WordPressのページに <div id="kks" data-kyujin="このページのURL" data-josei="助成検索ページのURL"></div> と、このファイルを読み込む <script> を置いて使います。
   求人データは data.enc.json（暗号化済み）から読み込みます。 */
(function(){
const ROOT=document.getElementById('kks');if(!ROOT)return;
const DATA_URL='https://ress26410r1026e.github.io/kaigo-kyujin-data/data.enc.json';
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

if(!document.getElementById('kks-font')){const l=document.createElement('link');l.id='kks-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap';document.head.appendChild(l)}
const st=document.createElement('style');st.textContent="#kks{color-scheme:light;\n--bg:#ffffff;--ink:#22182a;--sub:#5f5468;\n--line:#e6e0ea;--card:#ffffff;--band:#5b2650;\n--coral:#e8553e;--coralbg:#fdeae6;--chip:#f4f0f6;\n--ok:#0f7b5a;--okbg:#e3f5ee;--warn:#8a5a00;--warnbg:#fff3d6;\n--kou:#b4560f;--koubg:#fff0e3;--sho:#0d6e78;--shobg:#e1f4f6}#kks *,#kks{box-sizing:border-box;min-width:0}#kks{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 \"Zen Kaku Gothic New\",\"Hiragino Sans\",\"Noto Sans JP\",sans-serif;overflow-x:clip}#kks a{color:inherit}#kks .wrap{max-width:1240px;margin:0 auto;padding:0 max(4vw,14px)}#kks header{background:var(--band);color:#fff;padding:clamp(22px,4vw,44px) 0 34px}#kks header h1{font-size:clamp(24px,4.4vw,40px);line-height:1.15;margin:0 0 8px;font-weight:900;text-wrap:balance}#kks header p{margin:0;max-width:64em;color:#f0dcec;font-size:15px}#kks .shelf{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:-20px 0 0;position:relative;box-shadow:0 6px 24px rgb(40 10 40/.12)}#kks .shelf h2{font-size:18px;margin:0 0 4px}#kks .shelf .hint{font-size:14px;color:var(--sub);margin:0 0 10px}#kks .grp{display:grid;grid-template-columns:7.5em 1fr;gap:6px 10px;align-items:start;margin:0 0 10px}#kks .grp>span{font-weight:700;font-size:14px;color:var(--sub);padding-top:11px}#kks .chips{display:flex;flex-wrap:wrap;gap:8px}#kks .chip{appearance:none;border:1.5px solid var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:8px 14px;min-height:44px;font:inherit;font-size:15px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}#kks .chip small{font-size:12px;color:var(--sub)}#kks .chip[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}#kks .chip[aria-pressed=true] small{color:inherit;opacity:.8}#kks .chip.q[aria-pressed=true]{background:var(--coral);border-color:var(--coral);color:#fff}#kks .chip:focus-visible,#kks input:focus-visible,#kks summary:focus-visible,#kks .reset:focus-visible{outline:3px solid var(--coral);outline-offset:2px}#kks .filters{display:grid;gap:10px;margin-top:14px;padding-top:14px;border-top:1px dashed var(--line)}#kks input[type=search]{font:inherit;font-size:16px;min-height:44px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink);width:100%}#kks label.ck{display:inline-flex;gap:8px;align-items:center;min-height:44px;font-size:15px;cursor:pointer;margin-right:14px}#kks label.ck input{width:20px;height:20px;accent-color:var(--coral)}#kks .sum{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline;margin:22px 0 10px}#kks .sum b{font-size:28px}#kks .sum .what{color:var(--sub);font-size:14px}#kks .reset{background:none;border:0;color:var(--coral);font:inherit;font-weight:700;min-height:44px;cursor:pointer;text-decoration:underline}#kks .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:14px}#kks .job{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px}#kks .tags{display:flex;flex-wrap:wrap;gap:6px}#kks .tg{font-size:13px;padding:2px 10px;border-radius:999px;background:var(--chip);white-space:nowrap}#kks .tg.k{background:var(--koubg);color:var(--kou);font-weight:700}#kks .tg.s{background:var(--shobg);color:var(--sho);font-weight:700}#kks .job h3{margin:0;font-size:18px;line-height:1.35}#kks .org{color:var(--sub);font-size:14px;margin:-4px 0 0}#kks .qual{border-radius:10px;padding:8px 12px;font-weight:700;font-size:15px}#kks .qual small{display:block;font-weight:400;font-size:13px;margin-top:2px}#kks .q-ok{background:var(--okbg);color:var(--ok)}#kks .q-need{background:var(--coralbg);color:var(--coral)}#kks .q-unk{background:var(--warnbg);color:var(--warn)}#kks dl{margin:0;display:grid;grid-template-columns:4.5em 1fr;gap:4px 10px;font-size:15px}#kks dt{color:var(--sub)}#kks dd{margin:0}#kks .pay{font-weight:700}#kks .foot{margin-top:auto;padding-top:8px;border-top:1px dashed var(--line);font-size:13px;color:var(--sub);display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:space-between}#kks .foot a{color:var(--coral);font-weight:700;min-height:32px;display:inline-flex;align-items:center}#kks .old{color:var(--warn)}#kks .empty{padding:40px 16px;text-align:center;color:var(--sub);border:2px dashed var(--line);border-radius:14px}#kks details.info{background:var(--chip);border-radius:14px;padding:4px 16px;margin:18px 0}#kks details.info summary{font-weight:700;min-height:44px;display:flex;align-items:center;cursor:pointer}#kks details.info table{border-collapse:collapse;width:100%;font-size:14px;margin:0 0 12px}#kks details.info th,#kks details.info td{text-align:left;border-bottom:1px solid var(--line);padding:8px 6px;vertical-align:top}#kks .note{font-size:13px;color:var(--sub);margin:28px 0 40px;line-height:1.7}@media(max-width:600px){#kks .grp{grid-template-columns:1fr}#kks .grp>span{padding-top:0}#kks table{font-size:13px}#kks .stack thead{display:none}#kks .stack tr{display:grid;padding-block:10px}#kks .stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:7em;text-align:start}#kks .stack td::before{content:attr(data-l);float:inline-start;width:6.5em;margin-inline-start:-7em;font-weight:700}}#kks .job{animation:in .25s ease-out both}@keyframes in{from{opacity:0;transform:translateY(4px)}}#kks [hidden]{display:none!important}#kks #gate{min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:var(--band)}#kks .gbox{background:var(--card);color:var(--ink);border-radius:16px;padding:28px 22px;width:min(100%,420px);display:grid;gap:10px;box-shadow:0 10px 40px rgb(0 0 0/.25)}#kks .gbox h1{margin:0;font-size:26px;line-height:1.2}#kks .gbox p{margin:0;font-size:15px}#kks .gbox label{font-weight:700;font-size:14px}#kks .gbox input{font:inherit;font-size:18px;min-height:48px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink)}#kks .gbox button{font:inherit;font-weight:700;font-size:17px;min-height:48px;border:0;border-radius:10px;background:var(--coral);color:#fff;cursor:pointer}#kks .gbox button:disabled{opacity:.6}#kks #gmsg{color:var(--coral);font-weight:700;min-height:1.4em}#kks .gsmall{font-size:13px!important;color:var(--sub)}#kks{font-family:\"Zen Kaku Gothic New\",\"Hiragino Sans\",\"Noto Sans JP\",sans-serif;line-height:1.6}#kks h1,#kks h2,#kks h3{border:0;padding:0;background:none}#kks button{text-transform:none;letter-spacing:normal}#kks #gate{min-height:70vh;border-radius:16px}";document.head.appendChild(st);KIT.style();ROOT.classList.add('kitr');
ROOT.innerHTML="<div id=\"gate\"><form id=\"gform\" class=\"gbox\" autocomplete=\"off\">\n<h1>介護士の求人検索</h1>\n<p>研修受講生の方専用のページです。お知らせしたパスワードを入れてください。</p>\n<label for=\"gpw\">パスワード</label>\n<input id=\"gpw\" type=\"password\" required autocomplete=\"current-password\">\n<button type=\"submit\" id=\"gbtn\">ひらく</button>\n<p id=\"gmsg\" role=\"alert\"></p>\n<p class=\"gsmall\">このページでは、パスワードで開いた回数と求人の閲覧・クリック数を、個人を特定しない形で集計しています。</p>\n</form></div>\n<div id=\"app\" hidden>\n<header><div class=\"wrap\">\n<h1>介護士の求人検索（高齢者・障害者）</h1>\n<p>尼崎市・伊丹市・西宮市・川西市・宝塚市・芦屋市の介護の求人を集めた試作版です。持っている資格の札を押すと、その資格で応募できる求人だけが残ります。<span id=\"upd\"></span></p>\n</div></header>\n\n<div class=\"wrap\">\n<section class=\"shelf\" aria-label=\"資格と絞り込み\">\n<h2>持っている資格を選ぶ（いくつでも）</h2>\n<p class=\"hint\">何も選ばなければ、すべての求人を表示します。上位の資格を選ぶと、下位の資格で応募できる求人も表示されます（例：介護福祉士 → 実務者研修・初任者研修の求人も対象）。</p>\n<div class=\"grp\"><span>はじめの一歩</span><div class=\"chips\" id=\"q1\"></div></div>\n<div class=\"grp\"><span>介護の資格</span><div class=\"chips\" id=\"q2\"></div></div>\n<div class=\"grp\"><span>障害福祉の研修</span><div class=\"chips\" id=\"q3\"></div></div>\n<div class=\"filters\">\n<div class=\"grp\"><span>分野</span><div class=\"chips\" id=\"fields\"></div></div>\n<div class=\"grp\"><span>市</span><div class=\"chips\" id=\"cities\"></div></div>\n<div class=\"grp\"><span>仕事の種類</span><div class=\"chips\" id=\"types\"></div></div>\n<div class=\"grp\"><span>雇用形態</span><div class=\"chips\" id=\"emps\"></div></div>\n<div class=\"grp\"><span>そのほか</span><div>\n<label class=\"ck\"><input type=\"checkbox\" id=\"unk\" checked> 資格要件がはっきりしない求人も表示</label>\n<label class=\"ck\"><input type=\"checkbox\" id=\"fresh\"> 更新日が新しい求人だけ</label>\n</div></div>\n<div class=\"grp\"><span>キーワード</span><input type=\"search\" id=\"kw\" placeholder=\"例：夜勤なし、週1日、武庫之荘\" aria-label=\"キーワード\"></div>\n</div>\n</section>\n\n<details class=\"info\">\n<summary>資格の選択肢について</summary>\n<table class=\"stack\"><thead><tr><th>資格</th><th>この検索での扱い</th></tr></thead><tbody>\n<tr><td>介護に関する入門的研修</td><td>介護保険の上では無資格と同じ扱いです。「資格なしOK」の求人が表示されます。兵庫県が毎年実施しており、修了後は介護助手（ひょうごケア・アシスタントなど）として働く入口になります。</td></tr>\n<tr><td>緩和型ヘルパー（市の研修）</td><td>要支援の方などのお宅で家事援助だけを行う仕事の研修です。市ごとに名前が違います。尼崎市「生活支援サポーター養成研修」、伊丹市「基準緩和型サービス従事者研修」、西宮市「介護予防・生活支援員養成研修」、川西市「生活支援サポーター養成研修」、宝塚市「市認定生活支援ヘルパー養成研修」、芦屋市「生活支援型訪問サービス従事者研修」。原則として修了した市の事業所で働きます。</td></tr>\n<tr><td>生活援助従事者研修</td><td>訪問介護の生活援助だけに従事するための国の研修です。今回の検索では、この研修を条件にした求人は見つかりませんでした。</td></tr>\n<tr><td>重度訪問介護・同行援護・行動援護・喀痰吸引等研修</td><td>障害福祉サービスなどで必要になる研修です。今回見つかったのは、重度訪問介護と同行援護を条件にした求人です。行動援護と喀痰吸引等研修を条件にした求人は、今回は見つかりませんでした。</td></tr>\n</tbody></table>\n</details>\n\n<div class=\"sum\"><div><b id=\"cnt\">0</b> 件 <span class=\"what\" id=\"what\"></span></div><button class=\"reset\" id=\"reset\" type=\"button\">条件をすべて解除</button></div>\n<div class=\"grid\" id=\"list\"></div>\n\n<p class=\"note\">【この試作について】求人サイト、法人や社会福祉協議会のホームページ、ハローワークの公開情報で2026年12月3日に検索して集めた求人です。給与や条件は掲載元の表示を要約したもので、すでに募集が終わっている場合があります。応募の前に必ず「掲載元を見る」から最新の内容を確かめてください。「更新日が古い・不明」の求人は特に確認が必要です。作成：乗京</p>\n</div>\n</div>";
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
const st={q:new Set(),fields:new Set(),cities:new Set(),types:new Set(),emps:new Set()};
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
chips('#cities',['尼崎市','伊丹市','西宮市','川西市','宝塚市','芦屋市'],st.cities,v=>v);
chips('#types',Object.keys(TT),st.types,v=>TT[v]);
chips('#emps',['正社員','パート','派遣','その他'],st.emps,v=>v);

function qualBox(j){
  if(j.q.includes('unk'))return `<div class="qual q-unk">資格要件：はっきりしない<small>${esc(j.qn)}</small></div>`;
  if(j.q.includes('none'))return `<div class="qual q-ok">資格なしでも応募できます<small>${esc(j.qn)}</small></div>`;
  return `<div class="qual q-need">応募できる資格：${esc(j.q.map(x=>QL[x]||x).join(' / '))}<small>${esc(j.qn)}</small></div>`;
}
function render(){
  const h=heldSet(),showU=$('#unk').checked,fr=$('#fresh').checked,kw=$('#kw').value.trim().toLowerCase();
  const out=J.filter(j=>{
    const f=fieldOf(j);
    if(st.fields.size&&!(st.fields.has(f)||(f==='b')))return false;
    if(st.cities.size&&!st.cities.has(j.c))return false;
    if(st.types.size&&!st.types.has(j.t))return false;
    if(st.emps.size&&!empOf(j).some(x=>st.emps.has(x)))return false;
    if(fr&&!j.f)return false;
    if(j.q.includes('unk')){if(!showU)return false}
    else if(h&&!canApply(j,h))return false;
    if(kw&&![j.c,j.a,j.o,j.n,j.d,j.p,j.qn,j.e,TT[j.t]].join(' ').toLowerCase().includes(kw))return false;
    if($('#favonly').checked&&!fv.has(j._id))return false;
    return true});
  out.sort((a,b)=>(a.q.includes('unk')-b.q.includes('unk'))||(b.f-a.f));
  shown=out;$('#cnt').textContent=out.length;
  $('#what').textContent=st.q.size?'（選んだ資格：'+[...st.q].map(qlabel).join('、')+'）':'';
  $('#list').innerHTML=out.length?out.map(j=>{const f=fieldOf(j);return `<article class="job" data-id="${esc(j._id)}">
<div class="tags">${f!=='s'?'<span class="tg k">高齢者</span>':''}${f!=='k'?'<span class="tg s">障害者</span>':''}<span class="tg">${esc(j.c)}</span><span class="tg">${esc(TT[j.t])}</span><span class="tg">${esc(j.e)}</span></div>
<h3>${esc(j.n)}</h3><p class="org">${esc(j.o)}${j.a?'／'+esc(j.a):''}</p>
${qualBox(j)}
<dl><dt>給与</dt><dd class="pay">${esc(j.p)}</dd><dt>仕事</dt><dd>${esc(j.d)}</dd></dl>
<div class="foot"><span class="${j.f?'':'old'}">掲載元の更新日：${esc(j.up)}${j.f?'':'（要確認）'}</span>${KIT.favBtn(j._id,fv.has(j._id))}<a href="${esc(j.u)}" target="_blank" rel="noopener">掲載元を見る（${esc(j.src)}）</a></div>
</article>`}).join(''):'<div class="empty">条件に合う求人がありません。条件を減らすか、「資格要件がはっきりしない求人も表示」にチェックを入れてください。</div>';
  counts();
}
function counts(){KIT.panelCounts(ROOT,{all:J.length,fav:J.filter(j=>fv.has(j._id)).length,shown:shown.length})}
const qtxt=j=>j.q.includes('unk')?'資格要件：はっきりしない':j.q.includes('none')?'資格なしでも応募できます':'応募できる資格：'+j.q.map(x=>QL[x]||x).join(' / ');
function cell(j){const f=fieldOf(j);return `<div class="tg">${f!=='s'?'<span class="k">高齢者</span>':''}${f!=='k'?'<span class="s">障害者</span>':''}<span>${esc(j.c)}</span><span>${esc(TT[j.t])}</span><span>${esc(j.e)}</span></div>
<div class="t">${esc(j.n)}</div><div class="o">${esc(j.o)}${j.a?'／'+esc(j.a):''}</div>
<div class="hl">${esc(qtxt(j))}</div>${j.qn?`<div class="r">${esc(j.qn)}</div>`:''}
<div class="r"><b>給与</b>${esc(j.p)}</div>
<div class="r"><b>仕事</b>${esc(j.d)}</div>
<div class="u">掲載元の更新日：${esc(j.up)}${j.f?'':'（要確認）'}　${esc(j.src)}：${esc(j.u)}</div>`}
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;const on=fv.toggle(b.dataset.fav);KIT.setFav(b,on);ga('kyujin_fav',{on:on?1:0});if($('#favonly').checked&&!on)render();else counts()});
$('#favonly').addEventListener('change',render);
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(btn=>btn.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name=kitpm]:checked')||{}).value||'shown';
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
