/* 各種検索（求人検索・資格取得助成・各種資格研修検索・地域包括支援センター・仕事の相談窓口と就職フェアをまとめたページ）
   WordPressのページに次の2行を置いて使います。
   <div id="kensaku"></div>
   <script src="https://ress26410r1026e.github.io/kaigo-kyujin-data/kensaku.js"></script>
   ページの #kyujin / #josei / #kenshu / #houkatsu / #madoguchi で、はじめに開く窓を選べます（なければ求人検索）。 */
(function(){
const HUB=document.getElementById('kensaku');if(!HUB)return;
const BASE='https://ress26410r1026e.github.io/kaigo-kyujin-data/';
const TOP=HUB.dataset.top||'https://link-style.net/kaigokensyu/';
const TABS=[
  {k:'kyujin',t:'求人検索',s:'介護の求人',i:'💼',root:'kks',js:'app-v2.js?v=20261226-5'},
  {k:'josei',t:'資格取得助成',s:'受講料の助成・貸付',i:'💴',root:'kjs',js:'josei.js?v=20261226-5'},
  {k:'kenshu',t:'各種資格研修検索',s:'研修の日程・会場',i:'📚',root:'kns',js:'kenshu.js?v=20261226-5'},
  {k:'houkatsu',t:'地域包括支援センター',s:'（住所から担当をさがす）',i:'🏢',root:'hks',js:'houkatsu.js?v=20261226-2'},
  {k:'madoguchi',t:'仕事の相談窓口・就職フェア',s:'（ハローワーク・面接会など）',i:'🤝',root:'sds',js:'shigoto.js?v=20261227-0011'}];
if(!document.getElementById('kks-font')){const l=document.createElement('link');l.id='kks-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap';document.head.appendChild(l)}
const css=`#kensaku{--band:#5b2650;--ink:#22182a;--sub:#5f5468;--line:#e6e0ea;color-scheme:light;font:16px/1.6 "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;color:var(--ink);background:#fff}
#kensaku *{box-sizing:border-box;min-width:0}
#kensaku .hub{max-width:1240px;margin:0 auto;padding:16px max(4vw,14px) 8px}
#kensaku .hub h1{font-size:clamp(22px,4vw,32px);margin:0 0 4px;font-weight:900;border:0;padding:0;background:none;color:var(--ink)}
#kensaku .hub p{margin:0 0 12px;font-size:14px;color:var(--sub)}
#kensaku .tabs{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}
#kensaku .tab{grid-column:span 2}#kensaku .tab:nth-child(n+4){grid-column:span 3}
#kensaku .tab{appearance:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:76px;padding:10px 8px;border:2px solid var(--band);border-radius:14px;background:#fff;color:var(--band);font:inherit;cursor:pointer;text-align:center;line-height:1.25;text-transform:none;letter-spacing:normal}
#kensaku .tab .i{font-size:24px;line-height:1}
#kensaku .tab b{font-size:17px;font-weight:900}
#kensaku .tab small{font-size:12px;color:var(--sub)}
#kensaku .tab[aria-selected=true]{background:var(--band);color:#fff}
#kensaku .tab[aria-selected=true] small{color:#f0dcec}
#kensaku .tab:focus-visible{outline:3px solid #e8553e;outline-offset:2px}
#kensaku .home{display:inline-flex;align-items:center;gap:6px;min-height:44px;font-weight:700;font-size:15px;color:var(--band);text-decoration:none;margin:0 0 8px}
#kensaku .pane[hidden]{display:none!important}
#kensaku .pane .kit-nav{display:none}
#kensaku .loading{padding:40px 16px;text-align:center;color:var(--sub)}
@media(max-width:600px){#kensaku .tabs{grid-template-columns:repeat(2,1fr);gap:6px}#kensaku .tab,#kensaku .tab:nth-child(n+4){grid-column:auto}#kensaku .tab:last-child{grid-column:1/-1}#kensaku .tab{min-height:68px;padding:8px 4px;border-radius:12px}#kensaku .tab b{font-size:14px}#kensaku .tab small{display:none}#kensaku .tab .i{font-size:20px}}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
HUB.innerHTML=`<div class="hub"><a class="home" href="${TOP}">🏠 ホームページ（研修）に戻る</a>
<h1>各種検索</h1><p>見たい検索を選んでください。</p>
<div class="tabs" role="tablist" aria-label="検索の種類">${TABS.map(x=>`<button type="button" class="tab" role="tab" id="tab-${x.k}" aria-controls="pane-${x.k}" aria-selected="false" data-k="${x.k}"><span class="i" aria-hidden="true">${x.i}</span><b>${x.t}</b><small>${x.s}</small></button>`).join('')}</div></div>
${TABS.map(x=>`<section class="pane" id="pane-${x.k}" role="tabpanel" aria-labelledby="tab-${x.k}" hidden><div id="${x.root}" data-top="${TOP}" data-kyujin="#kyujin" data-josei="#josei" data-kenshu="#kenshu"><p class="loading">読み込んでいます…</p></div></section>`).join('')}`;
// 右下の「↑」ボタン：各種検索の先頭（窓の切り替えボタン）に戻る
const up=document.createElement('button');up.type='button';up.className='kit-up';up.hidden=true;up.textContent='↑ 各種検索の先頭へ';
up.addEventListener('click',()=>HUB.scrollIntoView({behavior:'smooth',block:'start'}));
document.body.appendChild(up);
const upd=()=>{up.hidden=!(window.scrollY>700)||!!document.querySelector('.kitpv')};window.addEventListener('scroll',upd,{passive:true});
const loaded={};
function show(k,scroll){
  const x=TABS.find(t=>t.k===k)||TABS[0];
  for(const t of TABS){const on=t.k===x.k;HUB.querySelector('#tab-'+t.k).setAttribute('aria-selected',on);HUB.querySelector('#pane-'+t.k).hidden=!on}
  if(!loaded[x.k]){loaded[x.k]=1;const r=document.getElementById(x.root);r.innerHTML='';const s=document.createElement('script');s.src=BASE+x.js;document.body.appendChild(s)}
  if(location.hash!=='#'+x.k)try{history.replaceState(null,'','#'+x.k)}catch(e){}
  if(scroll)HUB.scrollIntoView({behavior:'smooth',block:'start'});
  try{if(typeof window.gtag==='function')window.gtag('event','kensaku_tab',{tab:x.k})}catch(e){}
}
HUB.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(b)show(b.dataset.k,false)});
HUB.querySelector('.tabs').addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const i=TABS.findIndex(t=>HUB.querySelector('#tab-'+t.k).getAttribute('aria-selected')==='true');const n=(i+(e.key==='ArrowRight'?1:TABS.length-1))%TABS.length;show(TABS[n].k,false);HUB.querySelector('#tab-'+TABS[n].k).focus()});
window.addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(TABS.some(t=>t.k===k))show(k,true)});
show(location.hash.slice(1),false);
})();
