/* 共通部品（戻るボタン・お気に入り・A4に8件の印刷）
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
.kitr .kit-src{display:grid;gap:8px;width:100%}
.kitr .kit-qr{display:flex;gap:10px;align-items:center}
.kitr .kit-qr img{width:76px;height:76px;flex:none;image-rendering:pixelated;border:1px solid #eee;border-radius:4px;background:#fff}
.kitr .kit-qr a{color:#e8553e;font-weight:700;font-size:14px}
.kitr .kit-url{display:block;font-size:12px;color:var(--sub);word-break:break-all;line-height:1.4;margin-top:2px}
.kitr .kit-ai{font-size:12px!important;opacity:.85;margin:8px 0 0!important;line-height:1.5}
.kitr .kit-dl{font:inherit;font-weight:700;font-size:16px;min-height:48px;padding:8px 20px;border:2px solid #e8553e;border-radius:10px;background:#fff;color:#e8553e;cursor:pointer}
.kitr .kit-dl:focus-visible{outline:3px solid #e8553e;outline-offset:2px}
.kitpv .bar .dl{background:#fff;color:#c0392b;border-color:#fff}
.kitpv .bar .dl:disabled{opacity:.6;cursor:default}
.kitpv .prog{font-size:14px;font-weight:700;color:#fff}
.kit-up{position:fixed;right:14px;bottom:14px;z-index:9000;min-height:48px;padding:10px 18px;border-radius:999px;border:0;background:#8c6d2c;color:#fff;font:700 15px/1.2 ${FONT};box-shadow:0 4px 16px rgb(0 0 0/.25);cursor:pointer}
.kit-up[hidden]{display:none}
.kitpv{position:fixed;inset:0;z-index:99999;background:#f3efe6;overflow:auto;font-family:${FONT};color:#22182a;color-scheme:light}
.kitpv *{box-sizing:border-box}
.kitpv .bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:10px 16px;background:#8c6d2c;color:#fff}
.kitpv .bar button{min-height:46px;padding:8px 18px;border-radius:999px;font:inherit;font-weight:700;font-size:16px;cursor:pointer;border:2px solid #fff}
.kitpv .bar .back{background:#fff;color:#8c6d2c}
.kitpv .bar .go{background:#e8553e;color:#fff;border-color:#e8553e}
.kitpv .bar .go:disabled{opacity:.5;cursor:default}
.kitpv .bar .cnt{font-weight:700;font-size:15px}
.kitpv .bar p{margin:0;font-size:13px;flex-basis:100%;color:#fdf6e6}
.kitpv .pages{padding:16px;display:grid;justify-content:center;gap:16px}
.kitpv .none{background:#fff;border-radius:12px;padding:24px;font-size:16px;max-width:560px}
.kitpv .pp{width:194mm;height:281mm;background:#fff;box-shadow:0 2px 10px rgb(0 0 0/.2);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,minmax(0,1fr)) 5mm;gap:2mm;overflow:hidden}
.kitpv .pp.p4{grid-template-rows:repeat(2,minmax(0,1fr)) 5mm}
.kitpv .cell{border:.35mm solid #8a7d92;border-radius:2mm;padding:2.2mm 2.8mm;overflow:hidden;font-size:12pt;line-height:1.32;display:flex;flex-direction:column;gap:.6mm;position:relative;word-break:break-word}
.kitpv .cell.blank{border:.3mm dashed #ddd}
.kitpv .cell .cb{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:.6mm;position:relative}
.kitpv .cell .cb.cut::after{content:"…続きは掲載元で確認";position:absolute;right:0;bottom:0;background:#fff;padding:0 1mm;font-size:7pt;color:#8a5a00}
.kitpv .cell .tg{display:flex;flex-wrap:wrap;gap:1mm;font-size:.78em}
.kitpv .cell .tg span{border:.25mm solid #8a7d92;border-radius:1mm;padding:0 1.2mm;white-space:nowrap}
.kitpv .cell .tg .k{background:#fff0e3;border-color:#b4560f;color:#b4560f;font-weight:700}
.kitpv .cell .tg .s{background:#e1f4f6;border-color:#0d6e78;color:#0d6e78;font-weight:700}
.kitpv .cell .t{font-weight:700;font-size:1.04em;line-height:1.25}
.kitpv .cell .o{font-size:.82em;color:#5f5468}
.kitpv .cell .hl{font-weight:700;background:#fdeae6;border-radius:1mm;padding:.3mm 1.2mm}
.kitpv .cell .r{font-size:.9em}
.kitpv .cell .r b{color:#8c6d2c;margin-right:1mm}
.kitpv .cell .qq{display:inline-block;font-weight:700;border:.3mm solid;border-radius:3mm;padding:0 1.5mm;margin:0 .8mm .4mm 0;line-height:1.3}
.kitpv .cell .qq.c1{background:#ffe9d6;border-color:#e08a45;color:#8a3d0c}
.kitpv .cell .qq.c2{background:#e2efff;border-color:#5b8fd0;color:#1f4f8a}
.kitpv .cell .qq.c3{background:#dcf3ef;border-color:#3ea592;color:#11604f}
.kitpv .cell .qq.c4{background:#efedf2;border-color:#9a93a3;color:#4a4352}
.kitpv .cell .u{flex:none;font-size:6.5pt;line-height:1.3;color:#5f5468;word-break:break-all;padding-top:.8mm;border-top:.25mm dashed #ccc}
.kitpv .cell .kq{display:flex;gap:2mm;align-items:flex-end;justify-content:space-between}
.kitpv .cell .kq+.kq{margin-top:1mm}
.kitpv .cell .kq span{flex:1;min-width:0;word-break:break-all}
.kitpv .cell img.q{width:17mm;height:17mm;flex:none;image-rendering:pixelated}
.kitpv .cell .qrow{display:flex;gap:4mm;margin-top:1mm}.kitpv .cell .qrow span{display:flex;flex-direction:column;align-items:center;font-size:8pt;color:#333}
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
const printPanel=(per)=>{per=per===4?4:8;const nm='kitpm'+(window.__kitpm=(window.__kitpm||0)+1);return `<section class="kit-print" aria-label="印刷・PDF">
<h2>印刷・PDFにする（A4の1枚に${per}件）</h2>
<div class="opts" role="radiogroup" aria-label="印刷するもの">
<label><input type="radio" name="${nm}" value="all"> すべて（<b data-kc="all">0</b>件）</label>
<label><input type="radio" name="${nm}" value="fav"> お気に入りのみ ♥（<b data-kc="fav">0</b>件）</label>
<label><input type="radio" name="${nm}" value="shown" checked> いま条件で表示しているもの（<b data-kc="shown">0</b>件）</label>
</div>
<div class="row"><button type="button" class="kit-go">🖨 印刷画面をひらく</button><button type="button" class="kit-dl">⬇ PDFでダウンロード</button><small>「PDFでダウンロード」は、A4に${per}件ずつ並べたPDFファイルをそのまま保存します（少し時間がかかります）。</small></div>
</section>`};
function panelCounts(root,c){for(const k in c){const el=root.querySelector(`[data-kc="${k}"]`);if(el)el.textContent=c[k]}}

/* A4に8件の印刷画面 */
let pageStyle=null,openState=false;
function fit(cell){const cb=cell.querySelector('.cb')||cell;const u=cb.querySelector(':scope>.u');if(u&&cb!==cell)cell.appendChild(u);
  let s=12;cb.style.fontSize=s+'pt';while(cb.scrollHeight>cb.clientHeight+1&&s>6.5){s-=.5;cb.style.fontSize=s+'pt'}if(cb.scrollHeight>cb.clientHeight+1)cb.classList.add('cut')}
function closeUI(){const pv=document.querySelector('.kitpv');if(pv)pv.remove();if(pageStyle){pageStyle.remove();pageStyle=null}document.body.classList.remove('kit-printing');document.documentElement.style.overflow='';openState=false;window.dispatchEvent(new Event('scroll'))}
window.addEventListener('popstate',()=>{if(openState)closeUI()});
function openPrint(o){
  style();closeUI();
  const per=o.per===4?4:8,n=o.items.length,pages=Math.ceil(n/per);
  const d=new Date(),ds=`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`,ymd=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  let h=`<div class="bar"><button class="back" type="button">← 一覧に戻る</button><button class="go" type="button"${n?'':' disabled'}>🖨 印刷する</button><button class="dl" type="button"${n?'':' disabled'}>⬇ PDFでダウンロード</button><span class="prog" aria-live="polite"></span><span class="cnt">${esc(o.label)}：${n}件（A4 ${pages}枚）</span><p>「PDFでダウンロード」はPDFファイルをそのまま保存します。印刷画面から「PDFに保存」を選んでも作れます。文字は12ptを基本に、入りきらない枠だけ小さくしています。</p></div><div class="pages">`;
  if(!n)h+=`<p class="none">印刷するものがありません。${o.label.includes('お気に入り')?'一覧の「♡ お気に入り」を押して選んでから、もう一度ひらいてください。':'条件を変えてから、もう一度ひらいてください。'}</p>`;
  for(let p=0;p<pages;p++){
    h+=`<section class="pp${per===4?' p4':''}">`;
    for(let i=0;i<per;i++){const it=o.items[p*per+i];h+=it?`<article class="cell"><div class="cb">${o.cell(it)}</div></article>`:'<div class="cell blank"></div>'}
    h+=`<div class="pf"><span>${esc(o.title)}　印刷日：${ds}${o.note?'　'+esc(o.note):''}</span><span>${p+1} / ${pages}</span></div></section>`;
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
    pdf.setProperties({title:o.title,subject:o.label});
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
/* QRコード（掲載元のURL） */
const qrCache={};
function qrSrc(u){
  if(qrCache[u])return qrCache[u];
  let s=u;try{s=encodeURI(decodeURI(u))}catch(e){}
  try{const q=qrcode(0,'M');q.addData(s);q.make();return qrCache[u]=q.createDataURL(4,2)}catch(e){return ''}
}
const qrImg=(u,cls)=>{const d=qrSrc(u);return d?`<img class="${cls||''}" src="${d}" alt="掲載元のQRコード" width="76" height="76">`:''};
function srcBox(list){return `<div class="kit-src">${list.map(l=>`<div class="kit-qr">${qrImg(l.u)}<div><a href="${esc(l.u)}" target="_blank" rel="noopener">掲載元を見る（${esc(l.label?l.label+'：':'')}${esc(l.src||'')}）</a><span class="kit-url">${esc(l.u)}</span></div></div>`).join('')}</div>`}
function cellSrc(list,pre){return `<div class="u">${pre?`<div>${pre}</div>`:''}${list.map(l=>`<div class="kq"><span>${esc(l.label?l.label+'：':'')}${esc(l.src||'')}<br>${esc(l.u)}</span>${qrImg(l.u,'q')}</div>`).join('')}</div>`}
/* 印刷の枠の下に、QRコードを横に並べる（l＝[名前,URL]の一覧、t＝その上の文字） */
function cellQrs(l,t){return `<div class="u"><div>${t}</div><div class="qrow">${l.map(([n,u])=>`<span>${qrImg(u,'q')}${esc(n)}</span>`).join('')}</div></div>`}
const ai='<p class="kit-ai">※ この検索の情報は、AIを使って公開されている資料から集めて整理しています。内容は必ず掲載元で確かめてください。</p>';
function addAi(root){const h=root.querySelector('header .wrap');if(h&&!h.querySelector('.kit-ai'))h.insertAdjacentHTML('beforeend',ai)}
return{srcBox,cellSrc,cellQrs,addAi,esc,style,nav,wire,favs,favBtn,setFav,printPanel,panelCounts,openPrint};
})();
