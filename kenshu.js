/* 資格取得のための研修検索（兵庫県内・乗京さん専用）— 作成：乗京
   kenshu.html から読み込みます。データは kenshu.enc.json（パスワードで暗号化）。 */
(function(){
const ROOT=document.getElementById('kns');if(!ROOT)return;
const DATA_URL='https://ress26410r1026e.github.io/kaigo-kyujin-data/kenshu.enc.json';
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
const css=`#kns{color-scheme:light;--bg:#fff;--ink:#1c2230;--sub:#556070;--line:#dde3ec;--card:#fff;--band:#24456e;--coral:#e8553e;--chip:#eef2f7;--warn:#8a5a00;--warnbg:#fff3d6;margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;overflow-x:clip}
#kns *,#kns{box-sizing:border-box;min-width:0}#kns a{color:inherit}#kns h1,#kns h2,#kns h3{border:0;padding:0;background:none}#kns button{text-transform:none;letter-spacing:normal}
#kns .wrap{max-width:1240px;margin:0 auto;padding:0 max(4vw,14px)}
#kns header{background:var(--band);color:#fff;padding:clamp(22px,4vw,40px) 0 34px;border-radius:16px 16px 0 0}
#kns header h1{font-size:clamp(24px,4.2vw,38px);line-height:1.15;margin:0 0 8px;font-weight:900}
#kns header p{margin:0;max-width:64em;color:#dbe6f5;font-size:15px}
#kns .upd{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-top:12px}
#kns .upd button{font:inherit;font-weight:700;font-size:15px;min-height:44px;padding:6px 18px;border-radius:999px;border:2px solid #fff;background:#fff;color:var(--band);cursor:pointer}
#kns .upd span{font-size:14px;color:#dbe6f5}
#kns .shelf{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:-20px 0 0;position:relative;box-shadow:0 6px 24px rgb(10 30 60/.12)}
#kns .grp{display:grid;grid-template-columns:7.5em 1fr;gap:6px 10px;align-items:start;margin:0 0 12px}
#kns .grp>span{font-weight:700;font-size:14px;color:var(--sub);padding-top:11px}
#kns .chips{display:flex;flex-wrap:wrap;gap:8px}
#kns .chip{appearance:none;border:1.5px solid var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:8px 14px;min-height:44px;font:inherit;font-size:15px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}
#kns .chip small{font-size:12px;color:var(--sub)}
#kns .chip[aria-pressed=true]{background:var(--band);color:#fff;border-color:var(--band)}#kns .chip[aria-pressed=true] small{color:inherit;opacity:.85}
#kns .chip.k1[aria-pressed=true]{background:#c2571a;border-color:#c2571a}#kns .chip.k2[aria-pressed=true]{background:#1f6fb2;border-color:#1f6fb2}#kns .chip.k3[aria-pressed=true]{background:#1d8a6f;border-color:#1d8a6f}#kns .chip.k4[aria-pressed=true]{background:#7a3fa0;border-color:#7a3fa0}
#kns .chip:focus-visible,#kns input:focus-visible,#kns select:focus-visible,#kns .reset:focus-visible,#kns .upd button:focus-visible{outline:3px solid var(--coral);outline-offset:2px}
#kns input[type=search],#kns input[type=month],#kns select{font:inherit;font-size:16px;min-height:44px;border:1.5px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--bg);color:var(--ink)}
#kns input[type=search]{width:100%;max-width:30em}
#kns .months{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#kns .months .q{display:flex;flex-wrap:wrap;gap:6px;width:100%}
#kns .months .q button{font:inherit;font-size:14px;min-height:38px;padding:4px 12px;border-radius:999px;border:1.5px solid var(--line);background:#fff;cursor:pointer}
#kns label.ck{display:inline-flex;gap:8px;align-items:center;min-height:44px;font-size:15px;cursor:pointer;margin-right:14px}
#kns label.ck input{width:20px;height:20px;accent-color:var(--coral)}
#kns .sum{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline;margin:22px 0 10px}#kns .sum b{font-size:28px}#kns .sum .what{color:var(--sub);font-size:14px}
#kns .reset{background:none;border:0;color:var(--coral);font:inherit;font-weight:700;min-height:44px;cursor:pointer;text-decoration:underline}
#kns .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:14px}
#kns .crs{background:var(--card);border:1px solid var(--line);border-left:6px solid var(--line);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:6px}
#kns .crs.sho{border-left-color:#c2571a}#kns .crs.jitsu{border-left-color:#1f6fb2}#kns .crs.kanwa{border-left-color:#1d8a6f}#kns .crs.fuku{border-left-color:#7a3fa0}
#kns .tags{display:flex;flex-wrap:wrap;gap:6px}
#kns .tg{font-size:13px;padding:2px 10px;border-radius:999px;background:var(--chip);white-space:nowrap}
#kns .tg.sho{background:#ffe9d6;color:#8a3d0c;font-weight:700}#kns .tg.jitsu{background:#e2efff;color:#1f4f8a;font-weight:700}#kns .tg.kanwa{background:#dcf3ef;color:#11604f;font-weight:700}#kns .tg.fuku{background:#f0e6f7;color:#5c2a7e;font-weight:700}
#kns .when{font-size:20px;font-weight:900;line-height:1.3}#kns .when small{font-size:14px;font-weight:500;color:var(--sub)}
#kns .where{font-weight:700;font-size:16px}
#kns .crs h3{margin:0;font-size:16px;line-height:1.4}#kns .org{color:var(--sub);font-size:14px;margin:-2px 0 0}
#kns dl{margin:0;display:grid;grid-template-columns:4.5em 1fr;gap:3px 10px;font-size:14px}#kns dt{color:var(--sub)}#kns dd{margin:0}
#kns .past{opacity:.72}#kns .past .when::after{content:"（開講済み）";font-size:13px;font-weight:700;color:var(--sub)}
#kns .nt{font-size:12px;color:var(--warn);background:var(--warnbg);border-radius:8px;padding:4px 8px}
#kns .foot{margin-top:auto;padding-top:8px;border-top:1px dashed var(--line);font-size:13px;color:var(--sub);display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:space-between;align-items:center}
#kns .foot a{color:var(--coral);font-weight:700;min-height:32px;display:inline-flex;align-items:center}
#kns .empty{padding:40px 16px;text-align:center;color:var(--sub);border:2px dashed var(--line);border-radius:14px}
#kns details.info{background:var(--chip);border-radius:14px;padding:4px 16px;margin:18px 0}
#kns details.info summary{font-weight:700;min-height:44px;display:flex;align-items:center;cursor:pointer}#kns details.info p{font-size:14px}
#kns .note{font-size:13px;color:var(--sub);margin:20px 0 10px;line-height:1.7}
#kns [hidden]{display:none!important}
#kns #gate{min-height:70vh;display:grid;place-items:center;padding:24px 16px;background:var(--band);border-radius:16px}
#kns .gbox{background:#fff;color:var(--ink);border-radius:16px;padding:28px 22px;width:min(100%,420px);display:grid;gap:10px;box-shadow:0 10px 40px rgb(0 0 0/.25)}
#kns .gbox h1{margin:0;font-size:24px;line-height:1.25}#kns .gbox p{margin:0;font-size:15px}#kns .gbox label{font-weight:700;font-size:14px}
#kns .gbox input{font:inherit;font-size:18px;min-height:48px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px}
#kns .gbox button{font:inherit;font-weight:700;font-size:17px;min-height:48px;border:0;border-radius:10px;background:var(--coral);color:#fff;cursor:pointer}
#kns #gmsg{color:var(--coral);font-weight:700;min-height:1.4em}
@media(max-width:600px){#kns .grp{grid-template-columns:1fr}#kns .grp>span{padding-top:0}}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
KIT.style();ROOT.classList.add('kitr');
const KL={kanwa:'緩和型ヘルパー・生活支援サポーター',sho:'介護職員初任者研修',jitsu:'介護福祉士実務者研修',fuku:'福祉用具専門相談員'};
const KS={kanwa:'緩和型ヘルパー',sho:'初任者研修',jitsu:'実務者研修',fuku:'福祉用具専門相談員'};
const KC={kanwa:'k3',sho:'k1',jitsu:'k2',fuku:'k4'};
const REGS=['神戸','阪神','東播磨','北播磨','中播磨','西播磨','但馬','丹波','淡路'];
const fv=KIT.favs('kns-fav');
const pad=n=>String(n).padStart(2,'0');
const now=new Date(),THIS=now.getFullYear()+'-'+pad(now.getMonth()+1),TODAY=THIS+'-'+pad(now.getDate());
const fyStart=y=>y+'-04',fyEnd=y=>(y+1)+'-03';
const FY=now.getMonth()>=3?now.getFullYear():now.getFullYear()-1;
const addM=(m,n)=>{let[y,mm]=m.split('-').map(Number);mm+=n;while(mm>12){mm-=12;y++}while(mm<1){mm+=12;y--}return y+'-'+pad(mm)};
const jd=s=>{if(!s)return '';const p=s.split('-').map(Number);return p.length>=3?`${p[0]}年${p[1]}月${p[2]}日`:`${p[0]}年${p[1]}月`};

ROOT.innerHTML=`<div class="wrap">${KIT.nav(ROOT,'kenshu')}</div>
<div id="gate"><form id="gform" class="gbox" autocomplete="off"><h1>資格取得の研修検索（兵庫県内）</h1><p>乗京さん専用のページです。パスワードを入れてください。</p>
<label for="gpw">パスワード</label><input id="gpw" type="password" required autocomplete="current-password"><button type="submit" id="gbtn">ひらく</button><p id="gmsg" role="alert"></p></form></div>
<div id="app" hidden>
<header><div class="wrap"><h1>資格取得の研修をさがす（兵庫県内）</h1>
<p>緩和型ヘルパー（生活支援サポーターなど）・介護職員初任者研修・介護福祉士実務者研修・福祉用具専門相談員の開講日と開講場所をまとめました。開講月の範囲・地域・市町で絞り込めます。</p>
<div class="upd"><button type="button" id="upd">↻ 更新（最新のデータを読み込む）</button><span id="at"></span></div></div></header>
<div class="wrap">
<section class="shelf" aria-label="条件で絞り込む">
<div class="grp"><span>研修の種類</span><div class="chips" id="kinds"></div></div>
<div class="grp"><span>開講月</span><div class="months"><input type="month" id="mfrom" aria-label="開講月（から）"> 〜 <input type="month" id="mto" aria-label="開講月（まで）">
<div class="q"><button type="button" data-q="3">今月から3か月</button><button type="button" data-q="6">今月から半年</button><button type="button" data-q="fy">今年度</button><button type="button" data-q="lfy">昨年度</button><button type="button" data-q="all">すべての月</button></div></div></div>
<div class="grp"><span>地域</span><div class="chips" id="regs"></div></div>
<div class="grp"><span>市町</span><div><select id="city" aria-label="市町"><option value="">すべての市町</option></select></div></div>
<div class="grp"><span>受け方</span><div class="chips" id="styles"></div></div>
<div class="grp"><span>そのほか</span><div><label class="ck"><input type="checkbox" id="favonly"> お気に入り ♥ だけ表示</label><label class="ck"><input type="checkbox" id="outside"> 県外の事業者（通信など）も表示</label><label class="ck"><input type="checkbox" id="nodate" checked> 日程が載っていない施設・教室も表示</label></div></div>
<div class="grp"><span>キーワード</span><input type="search" id="kw" placeholder="例：ニチイ、土曜、夜間、三宮" aria-label="キーワード"></div>
</section>
<details class="info"><summary>このデータについて</summary>
<p>初任者研修は、兵庫県「介護員養成研修 一般募集状況」（毎月更新の一覧）を令和7年4月指定分から読み取ったものです。「実施地区」は会場ではなく事業者の所在地の場合があります（特に通信で学ぶ講座）。会場は事業者のホームページで確かめてください。通信で学ぶ講座は、主な事業所がある都道府県が指定するため、県の一覧に載らないことがあります。</p>
<p>実務者研修は、兵庫県「介護福祉士実務者養成施設一覧」の全施設と、県外で指定を受けて兵庫県内に教室がある大手スクール（ニチイ、土屋ケアカレッジ、カイゴジョブアカデミー、未来ケアカレッジなど）の教室を載せています。ホームページに日程が載っていた講座は開講日つきで、載っていない施設・教室は「開講日：施設に問い合わせ」として、所在地の市町で探せるようにしています。</p>
<p>緩和型ヘルパーは、各市町のホームページ・チラシ・広報から集めました。</p>
<p>福祉用具専門相談員は、兵庫県「福祉用具専門相談員指定講習会 一般募集状況」（令和7年2月現在の版が最新）から読み取ったものです。県の一覧は年間の予定で、会場と日程の対応が読み取れない講座があります。2026年4月以降の日程は事業者のホームページで確かめてください。</p>
</details>
<div class="sum"><div><b id="cnt">0</b> 件 <span class="what" id="what"></span></div><button class="reset" id="reset" type="button">条件をすべて解除</button></div>
${KIT.printPanel('')}
<div class="grid" id="list"></div>
<p class="note">【この検索について】公開されている資料から読み取った内容です。日程・会場・受講料は変わることがあります。申込や案内の前に、必ず「掲載元を見る」から確かめてください。作成：乗京</p>
${KIT.nav(ROOT,'kenshu')}
</div></div>`;
KIT.addAi(ROOT);
const $=s=>ROOT.querySelector(s);
const stt={kinds:new Set(),regs:new Set(),styles:new Set()};
let D=[],shown=[],started=false;
function chips(box,items,set,label,cls){
  const el=$(box);
  el.innerHTML=items.map(v=>`<button type="button" class="chip ${cls?cls(v):''}" aria-pressed="false" data-v="${esc(v)}">${label(v)}</button>`).join('');
  el.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const v=b.dataset.v;
    if(set.has(v)){set.delete(v);b.setAttribute('aria-pressed','false')}else{set.add(v);b.setAttribute('aria-pressed','true')}
    if(box==='#regs')cityOpts();render()};
}
function cityOpts(){const sel=$('#city'),cur=sel.value;const cs=[...new Set(D.filter(x=>x.r&&(!stt.regs.size||stt.regs.has(x.r))).map(x=>x.c))].sort((a,b)=>a.localeCompare(b,'ja'));
  sel.innerHTML='<option value="">すべての市町</option>'+cs.map(c=>`<option${c===cur?' selected':''}>${esc(c)}</option>`).join('')}
function setRange(q){const f=$('#mfrom'),t=$('#mto');
  if(q==='3'){f.value=THIS;t.value=addM(THIS,2)}else if(q==='6'){f.value=THIS;t.value=addM(THIS,5)}
  else if(q==='fy'){f.value=fyStart(FY);t.value=fyEnd(FY)}else if(q==='lfy'){f.value=fyStart(FY-1);t.value=fyEnd(FY-1)}else{f.value='';t.value=''}
  render()}
function match(x){
  const m=(x.start||'').slice(0,7),f=$('#mfrom').value,t=$('#mto').value;
  if(!x.start){if(!$('#nodate').checked)return false}
  else{if(f&&m<f)return false;if(t&&m>t)return false}
  if(stt.kinds.size&&!stt.kinds.has(x.k))return false;
  if(!x.r&&!$('#outside').checked)return false;
  if(stt.regs.size&&!stt.regs.has(x.r))return false;
  const c=$('#city').value;if(c&&x.c!==c)return false;
  if(stt.styles.size&&!stt.styles.has(x.tsushin?'t':'g'))return false;
  if($('#favonly').checked&&!fv.has(x.id))return false;
  const kw=$('#kw').value.trim().toLowerCase();
  if(kw&&![KL[x.k],x.org,x.name,x.area,x.venue,x.sched,x.qual,x.fee,x.c,x.r,x.note].join(' ').toLowerCase().includes(kw))return false;
  return true}
const whenText=x=>x.start?`${esc(jd(x.start))} 開講${x.end?`<small>〜${esc(jd(x.end))}</small>`:''}`:'開講日：施設に問い合わせ<small>（実務者養成施設・教室）</small>';
const whereText=x=>(x.venue?x.venue+'（'+x.area+'）':x.area||'会場は掲載元で確認');
function card(x){const on=fv.has(x.id),past=!!x.start&&x.start<TODAY.slice(0,x.start.length);
return `<article class="crs ${x.k}${past?' past':''}" data-id="${esc(x.id)}">
<div class="tags"><span class="tg ${x.k}">${esc(KS[x.k])}</span><span class="tg">${esc(x.r?x.c:'県外の事業者')}</span>${x.r?`<span class="tg">${esc(x.r)}</span>`:''}<span class="tg">${x.tsushin?'通信＋スクーリング':'通学'}</span></div>
<div class="when">${whenText(x)}</div>
<div class="where">📍 ${esc(whereText(x))}</div>
<h3>${esc(x.name)}</h3><p class="org">${esc(x.org)}</p>
<dl>${x.sched?`<dt>日程</dt><dd>${esc(x.sched)}</dd>`:''}${x.apply?`<dt>申込</dt><dd>${esc(x.apply)}</dd>`:''}${x.fee?`<dt>受講料</dt><dd>${esc(x.fee)}</dd>`:''}${x.cap?`<dt>定員</dt><dd>${esc(x.cap)}</dd>`:''}${x.qual?`<dt>対象</dt><dd>${esc(x.qual)}</dd>`:''}</dl>
${x.note?`<div class="nt">${esc(x.note)}</div>`:''}
<div class="foot"><span>${esc(x.src)}</span>${KIT.favBtn(x.id,on)}<a href="${esc(x.u)}" target="_blank" rel="noopener">掲載元を見る</a></div></article>`}
function cell(x){return `<div class="tg"><span class="k">${esc(KS[x.k])}</span><span>${esc(x.r?x.c:'県外の事業者')}</span><span>${x.tsushin?'通信＋スクーリング':'通学'}</span></div>
<div class="t">${x.start?esc(jd(x.start))+' 開講'+(x.end?'〜'+esc(jd(x.end)):''):'開講日：施設に問い合わせ'}</div>
<div class="hl">会場：${esc(whereText(x))}</div>
<div class="o">${esc(x.org)}／${esc(x.name)}</div>
${x.sched?`<div class="r"><b>日程</b>${esc(x.sched)}</div>`:''}${x.apply?`<div class="r"><b>申込</b>${esc(x.apply)}</div>`:''}
${x.fee?`<div class="r"><b>受講料</b>${esc(x.fee)}</div>`:''}${x.cap?`<div class="r"><b>定員</b>${esc(x.cap)}</div>`:''}${x.qual?`<div class="r"><b>対象</b>${esc(x.qual)}</div>`:''}
<div class="u">${esc(x.src)}：${esc(x.u)}</div>`}
function render(){
  if(!started)return;
  shown=D.filter(match);
  $('#cnt').textContent=shown.length;
  const f=$('#mfrom').value,t=$('#mto').value;
  $('#what').textContent=(f||t)?`（開講月：${f?jd(f):'はじめ'}〜${t?jd(t):'おわり'}）`:'（すべての月）';
  const lim=300;
  $('#list').innerHTML=shown.length?shown.slice(0,lim).map(card).join('')+(shown.length>lim?`<div class="empty">ほかに ${shown.length-lim} 件あります。条件を絞り込んでください（印刷にはすべて入ります）。</div>`:''):'<div class="empty">条件に合う講座がありません。開講月の範囲を広げるか、条件を減らしてください。</div>';
  counts()}
function counts(){KIT.panelCounts(ROOT,{all:D.length,fav:D.filter(x=>fv.has(x.id)).length,shown:shown.length})}
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;const on=fv.toggle(b.dataset.fav);KIT.setFav(b,on);if($('#favonly').checked&&!on)render();else counts()});
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(btn=>btn.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name=kitpm]:checked')||{}).value||'shown';
  const items=m==='all'?D:m==='fav'?D.filter(x=>fv.has(x.id)):shown;
  KIT.openPrint({dl:btn.classList.contains('kit-dl'),items,cell,label:{all:'すべて',fav:'お気に入りのみ',shown:'いま表示している条件のもの'}[m],title:'資格取得の研修（兵庫県内）',file:'研修日程'});
}));
ROOT.querySelectorAll('.months .q button').forEach(b=>b.addEventListener('click',()=>setRange(b.dataset.q)));
['#mfrom','#mto','#city','#favonly','#outside','#nodate'].forEach(s=>$(s).addEventListener('change',render));
$('#kw').addEventListener('input',render);
$('#reset').addEventListener('click',()=>{for(const k in stt)stt[k].clear();ROOT.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed','false'));$('#favonly').checked=false;$('#outside').checked=false;$('#nodate').checked=true;$('#kw').value='';$('#city').value='';cityOpts();setRange('3')});
KIT.wire(ROOT,()=>{});

const b64d=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const fetchData=()=>fetch(DATA_URL+'?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()});
async function unlock(pass,p){
  const enc=new TextEncoder();
  const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(p.salt),iterations:p.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(p.iv)},key,b64d(p.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
function open(d){
  D=d.items||[];$('#at').textContent='データの更新日：'+(d.at||'不明')+'（'+jd((d.from||'').slice(0,7))+'以降に始まる講座・全'+D.length+'件）';
  $('#gate').hidden=true;$('#app').hidden=false;
  const n=k=>D.filter(x=>x.k===k).length;
  chips('#kinds',['kanwa','sho','jitsu','fuku'].filter(k=>n(k)),stt.kinds,k=>`${esc(KL[k])}<small>${n(k)}件</small>`,k=>KC[k]);
  chips('#regs',REGS.filter(r=>D.some(x=>x.r===r)),stt.regs,r=>esc(r));
  chips('#styles',['g','t'],stt.styles,v=>v==='g'?'通学':'通信＋スクーリング');
  for(const k in stt)for(const v of stt[k])ROOT.querySelector(`.chip[data-v="${v}"]`)?.setAttribute('aria-pressed','true');
  cityOpts();
  if(!started){started=true;setRange('3')}else render();
}
let PW='';
$('#gform').addEventListener('submit',async e=>{
  e.preventDefault();const msg=$('#gmsg'),btn=$('#gbtn');btn.disabled=true;msg.textContent='確認しています…';
  try{const p=await fetchData();const d=await unlock($('#gpw').value,p);PW=$('#gpw').value;try{sessionStorage.setItem('knspw',PW)}catch(_){}open(d)}
  catch(err){msg.textContent=err===0?'データを読み込めませんでした。時間をおいて開き直してください。':'パスワードが違います。'}
  finally{btn.disabled=false}
});
$('#upd').addEventListener('click',async()=>{const b=$('#upd');b.disabled=true;b.textContent='読み込んでいます…';
  try{const d=await unlock(PW,await fetchData());open(d);b.textContent='✓ 最新のデータです'}catch(e){b.textContent='読み込めませんでした（もう一度押す）'}
  setTimeout(()=>{b.disabled=false;b.textContent='↻ 更新（最新のデータを読み込む）'},2500)});
let saved=null;try{saved=sessionStorage.getItem('knspw')}catch(_){}
if(saved)fetchData().then(p=>unlock(saved,p)).then(d=>{PW=saved;open(d)}).catch(()=>{});
})();
