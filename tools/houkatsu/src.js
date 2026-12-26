/* 地域包括支援センターの担当検索（住所から探す）
   ページに <div id="hks"></div> と、このファイルを読み込む <script> を置いて使います。
   入力した住所は端末の中だけで使い、保存も送信もしません。 */
(function(){
const ROOT=document.getElementById('hks');if(!ROOT)return;
/*KIT*/
const D=/*DATA*/;
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
KIT.style();ROOT.classList.add('kitr');
const fv=KIT.favs('hks-fav'),fid=i=>D.c[i][0]+D.c[i][1];
ROOT.innerHTML=`<style>
#hks{color-scheme:light;--bg:#fff;--ink:#333;--sub:#666;--line:#e8dcc0;--band:#8c6d2c;--coral:#c9501f;--chip:#fbf6ea;--ok:#0f6b50;--okbg:#e3f5ee;--warn:#7a4f00;--warnbg:#fff3d6;background:var(--bg);color:var(--ink);font:17px/1.65 "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;overflow-x:clip}
#hks *{box-sizing:border-box;min-width:0}#hks [hidden]{display:none!important}
#hks :is(h1,h2,h3){border:0;padding:0;background:none;letter-spacing:normal;text-align:left;font-family:inherit}#hks :is(h1,h2,h3)::before,#hks :is(h1,h2,h3)::after{content:none}#hks :is(ul,dl,dt,dd,figure,p,li){background:none;border:0;box-shadow:none}#hks :is(li,dt,dd)::before{content:none}#hks button{appearance:none;letter-spacing:normal;text-transform:none;box-shadow:none}
#hks .w{max-width:960px;margin:0 auto;padding:0 max(4vw,16px)}
#hks .top{background:var(--band);color:#fff;padding:28px 0 34px}
#hks h1{font-weight:900;margin:0 0 6px;font-size:clamp(26px,4.6vw,38px);line-height:1.2;color:#fff}
#hks .top p{margin:0;color:#fdf6e6;max-width:44em}
#hks h2{color:var(--ink);font-size:21px;margin:28px 0 10px;line-height:1.35}
#hks .find{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;margin-top:-18px;box-shadow:0 8px 24px rgba(90,74,31,.10)}
#hks label[for]{font-weight:700;display:block}
#hks input[type=text]{width:100%;font:inherit;font-size:18px;min-height:54px;border:2px solid #b9a06a;border-radius:12px;padding:8px 14px;margin-top:6px;background:#fff;color:var(--ink)}
#hks .hint{font-size:14px;color:var(--sub);margin:6px 0 0}
#hks .or{display:flex;align-items:center;gap:12px;color:var(--sub);font-size:15px;margin:18px 0 10px}#hks .or::before,#hks .or::after{content:"";flex:1;border-top:1px solid var(--line)}
#hks .chips{display:flex;flex-wrap:wrap;gap:8px}
#hks button{font:inherit;cursor:pointer;color:var(--ink)}
#hks .chip{border:1.5px solid var(--line);background:var(--chip);border-radius:999px;padding:8px 16px;min-height:46px}
#hks .chip[aria-pressed=true]{background:var(--band);border-color:var(--band);color:#fff;font-weight:700}
#hks .step{margin-top:16px}#hks .step>b{display:block;margin-bottom:8px}
#hks .kana .chip{min-width:46px;padding:8px 12px;border-radius:10px}
#hks :is(button,input,a):focus-visible{outline:3px solid var(--coral);outline-offset:2px}
#hks .msg{border-radius:12px;padding:12px 16px;margin:16px 0 0}#hks .msg.ok{background:var(--okbg);color:var(--ok)}#hks .msg.am{background:var(--warnbg);color:var(--warn)}
#hks .card{border:2px solid var(--band);border-radius:16px;margin:14px 0 0;overflow:hidden;background:#fff}
#hks .card .cond{background:var(--band);color:#fff;padding:8px 18px;font-weight:700}
#hks .card .in{padding:18px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 24px}
#hks .card h3{margin:0;font-size:23px;line-height:1.3}
#hks .tel{font-size:30px;font-weight:700;color:var(--coral)!important;text-decoration:none;line-height:1.3;white-space:nowrap}
#hks dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;margin:10px 0 0}#hks dt{color:var(--sub)}#hks dd{margin:0}
#hks .qrs{display:flex;gap:14px}#hks .qrs figure{margin:0;text-align:center;font-size:14px;color:var(--sub);width:124px}#hks .qrs img{display:block;width:124px;height:124px;border:1px solid var(--line);border-radius:8px;padding:4px;background:#fff}
#hks .btn{display:inline-flex;align-items:center;border:2px solid var(--coral);color:var(--coral);background:#fff;border-radius:12px;padding:8px 18px;min-height:46px;font-weight:700;text-decoration:none}
#hks .win{background:var(--chip);border-radius:14px;padding:14px 18px;margin-top:16px}#hks .win p{margin:0}
#hks .note{font-size:14px;color:var(--sub);line-height:1.75}#hks .note li{margin:4px 0}#hks .note a{color:inherit;overflow-wrap:anywhere}
#hks .warn2{color:var(--warn);font-weight:700}
#hks .mb{margin:12px 0 0}#hks .call{display:none}#hks .wtel{font-weight:700;color:var(--coral)!important;font-size:20px;white-space:nowrap}
#hks .area{grid-column:1/-1;border-top:1px solid var(--line);padding-top:12px}#hks .area b{display:block;font-size:14px;color:var(--sub);margin-bottom:4px}#hks .area ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:2px 14px;font-size:13px;line-height:1.6}#hks .area li{margin:0;overflow-wrap:anywhere}
#hks .urls{grid-column:1/-1;border-top:1px solid var(--line);padding-top:12px;font-size:15px}#hks .urls p{margin:0 0 8px}#hks .urls b{display:block;font-size:14px;color:var(--sub)}#hks .urls a{color:#1a56b0;overflow-wrap:anywhere}
@media (hover:none) and (pointer:coarse){#hks .tel{display:block;background:var(--coral);color:#fff!important;border-radius:14px;padding:10px 18px 12px;margin:10px 0 0;text-align:center}#hks .call{display:block;font-size:15px;font-weight:400}#hks .wtel{display:inline-flex;align-items:center;min-height:48px}}
@media(max-width:640px){#hks .card .in{grid-template-columns:minmax(0,1fr)}#hks .qrs{justify-content:center}#hks .tel{font-size:28px}}
#hks .ck{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-weight:700;cursor:pointer;margin-top:12px}#hks .ck input,#hks .kit-print input{width:20px;height:20px;min-height:0;margin:0;padding:0;accent-color:var(--coral);flex:none}
#hks .kit-print{margin:18px 0 0}#hks .kit-print h2{margin:0;font-size:17px;color:#5a4a1f}#hks .kit-print label{font-weight:400}#hks .kit-print .kit-go{background:var(--coral);color:#fff}#hks .kit-print .kit-dl{border-color:var(--coral);color:var(--coral)}
#hks .fav{color:var(--coral);border-color:var(--coral);min-height:46px;border-width:2px;font-size:15px}#hks .fav[aria-pressed=true]{background:var(--coral);color:#fff}#hks .mb{display:flex;flex-wrap:wrap;gap:10px}#hks .fav .w{max-width:none;margin:0;padding:0}#hks :is(.fav,.kit-go,.kit-dl){font-weight:700}
</style>
<div class="top"><div class="w"><h1>担当の地域包括支援センターをさがす</h1><p>介護の相談や、要介護認定の申請の代行をお願いできる窓口です。担当は住所で決まっています。いまは${D.cities.join('・')}に対応しています。</p></div></div>
<div class="w"><div class="find">
<label for="hq">住所を入れてさがす</label><input id="hq" type="text" autocomplete="off" placeholder="例：尼崎市立花町3丁目12番">
<p class="hint">入れた住所は、この端末の中だけで使います。保存も送信もしません。</p>
<div class="or">または、えらんでさがす</div>
<div class="step"><b>市</b><div class="chips" id="hc"></div></div>
<div class="step" id="hs2" hidden><b>町名の最初の文字</b><div class="chips kana" id="hk"></div></div>
<div class="step" id="hs3" hidden><b>町名</b><div class="chips" id="ht"></div></div>
<div class="step" id="hs4" hidden><b>丁目</b><div class="chips" id="hh"></div></div>
<label class="ck"><input type="checkbox" id="hfav"> お気に入り ♥ だけ表示（<span id="hfn">0</span>件）</label>
</div>
<div id="hr" aria-live="polite"></div>
${KIT.printPanel(4)}
<h2>ご利用の前に</h2>
<ul class="note"><li>要介護認定の申請先は、お住まいの市の介護保険の担当課です。地域包括支援センターは、相談を受け、本人や家族に代わって申請の手続きをします。</li>
<li>この検索は、公開されている資料をもとにした目安です。担当の区域や電話番号は変わることがあります。訪ねる前に、必ず電話で確かめてください。</li>
<li>お気に入りは、この端末のブラウザにだけ保存します。送信はしません。ブラウザの閲覧データを消すと、お気に入りも消えます。</li>
<li>この検索の情報は、AIを使って公開されている資料から集めて整理しています。資料を確かめた日：${D.at}</li></ul>
<h2>もとにした資料</h2><ul class="note" id="hsrc"></ul></div>`;
const $=s=>ROOT.querySelector(s);
$('#hsrc').innerHTML='<li><a href="https://web.pref.hyogo.lg.jp/kf05/hw18_000000027.html" target="_blank" rel="noopener">兵庫県「地域包括支援センター一覧表」（2026年4月1日時点）</a></li>'+D.cities.map(c=>D.src[c].map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')).join('')+'<li>市の介護保険の窓口の電話番号：兵庫県「介護保険に関する相談の窓口」（2024年4月16日更新）と各市の資料</li><li>町名の一覧：<a href="https://github.com/geolonia/japanese-addresses" target="_blank" rel="noopener">Geolonia 住所データ</a>（CC BY 4.0）を加工して使用</li>';
const T=D.t.map(([c,n,g,ch])=>({c,n,g,ch:new Map(ch)}));
// ---------- 住所の読み取り ----------
const KJ='一二三四五六七八九十';
const kjn=s=>s.length===1?KJ.indexOf(s)+1:s[0]==='十'?11+KJ.indexOf(s[1]):0;
const nz=s=>String(s).normalize('NFKC').replace(/\s/g,'').replace(/[ヶヵ]/g,'ケ').replace(/が丘/g,'ガ丘').replace(/が滝/g,'ガ滝').replace(/鶯/g,'鴬').replace(/劔|劍/g,'剣').replace(/[‐‑‒–—―−ー](?=\d)/g,'-');
T.forEach(t=>t.k=nz(t.n));
function read(q){
  let s=nz(q).replace(/^〒?\d{3}-?\d{4}/,'').replace(/^兵庫県/,'');let city=-1;
  D.cities.forEach((c,i)=>{const p=s.indexOf(c);if(p>=0&&p<5){city=i;s=s.slice(p+c.length)}});
  const dai=/^大字/.test(s);s=s.replace(/^大字/,'');if(!s)return {city};
  const hit=T.filter(t=>(city<0||t.c===city)&&s.startsWith(t.k));
  const L=Math.max(0,...hit.map(t=>t.k.length)),best=hit.filter(t=>t.k.length===L);
  if(!best.length){const part=T.filter(t=>(city<0||t.c===city)&&t.k.startsWith(s));return {city,part}}
  if(best.length>1)return {city,part:best,rest:s.slice(L)};
  const a=tail(best[0],s.slice(L));if(dai&&a.ch==null&&best[0].ch.has(0))a.ch=0;return {city:best[0].c,t:best[0],...a};
}
function tail(t,r){
  r=r.replace(/([一二三四五六七八九十]{1,2})(?=丁目|番|-)/g,(m,a)=>kjn(a)||m);
  let ch=null,m;const has=[...t.ch.keys()].filter(x=>x>0);
  if(m=/^(\d+)丁目?/.exec(r)){ch=+m[1];r=r.slice(m[0].length)}
  else if(has.length&&(m=/^(\d+)(-|$)/.exec(r))&&t.ch.has(+m[1])){ch=+m[1];r=r.slice(m[0].length)}
  else if(t.ch.has(0)&&(!has.length||r))ch=0;
  const az=(/^字?([^\d\-]+)/.exec(r)||[])[1]||'';r=r.replace(/^-/,'').slice(az?r.indexOf(az)+az.length:0);
  const n=/^-?(\d+)(?:番地の?|番|-|の)?(\d+)?/.exec(r)||[];
  return {ch,az:az.replace(/^字/,''),ban:n[1]?+n[1]:null,go:n[2]?+n[2]:null};
}
// 分かれている所：番・号から決められれば1つ、決められなければ候補を全部返す
function judge(parts,a){
  if(!Array.isArray(parts))return {list:[{c:parts}],sure:true};
  const all={list:parts,sure:false},z=parts.some(p=>p.z);
  if(z&&!a.az)return all;
  let maybe=false;
  for(const p of parts){
    if(p.e&&!p.r)continue;
    if(p.z&&!p.z.some(x=>a.az.includes(x)))continue;
    if(p.z&&!p.r)return {list:[p],sure:true};
    if(a.ban==null)return all;
    for(const [f,l,gf,gl] of p.r||[]){if(a.ban<f||a.ban>l)continue;if(gf==null)return maybe?all:{list:[p],sure:true};if(a.go==null)maybe=true;else if(a.go>=gf&&a.go<=gl)return {list:[p],sure:true}}
  }
  if(maybe)return all;
  const e=parts.find(p=>p.e);if(!e)return all;
  if(a.ban==null&&!z)return all;
  // 号まで決まっている番なのに、どの範囲にも入らないときは決めつけない
  if(e.r&&e.r.some(([f,l,g])=>g!=null&&a.ban>=f&&a.ban<=l))return all;
  return {list:[e],sure:true};
}
// ---------- 表示 ----------
const qr=u=>{try{const q=qrcode(0,'M');q.addData(unescape(encodeURIComponent(u)));q.make();return q.createDataURL(6,2)}catch(e){return ''}};
const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
function center(i){let [city,name,zip,addr,tel,fax,hours,page,area]=D.c[i],extra='';
  if(name.endsWith('山口')&&city==='西宮市'){if(today>='2027-02-01'){zip='651-1412';addr='山口町下山口5丁目2-14 西宮山口JAセンター内'}else extra='2027年2月1日から、西宮市山口町下山口5丁目2-14（西宮山口JAセンター内）へ移ります。電話番号は変わりません。'}
  return {city,name,zip,addr,tel,fax,hours,page,area,extra}}
function card(p){const c=center(p.c),full='兵庫県'+c.city+c.addr,map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('兵庫県'+c.city+c.addr.split(' ')[0]),tl='tel:'+c.tel.replace(/-/g,'');
  return `<article class="card">${p.t?`<div class="cond">${esc(p.t)}</div>`:''}<div class="in"><div><h3>${esc(c.name)}</h3><a class="tel" href="${tl}" aria-label="${esc(c.name)}に電話をかける ${esc(c.tel)}"><span class="call">押すと電話をかけます</span>${esc(c.tel)}</a><dl><dt>場所</dt><dd>〒${esc(c.zip)} ${esc(full)}</dd>${c.hours?`<dt>受付</dt><dd>${esc(c.hours)}（祝日・年末年始は電話で確認）</dd>`:'<dt>受付</dt><dd>電話で確認してください</dd>'}${c.fax?`<dt>FAX</dt><dd>${esc(c.fax)}</dd>`:''}</dl>${c.extra?`<p class="warn2">${esc(c.extra)}</p>`:''}<p class="mb"><a class="btn" href="${esc(map)}" target="_blank" rel="noopener">地図をひらく</a>${KIT.favBtn(fid(p.c),fv.has(fid(p.c)))}</p></div><div class="qrs"><figure><img src="${qr(map)}" alt="地図のQRコード">地図</figure><figure><img src="${qr(tl)}" alt="電話をかけるQRコード">電話をかける</figure></div><div class="area"><b>このセンターが担当する地区</b><ul>${c.area.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="urls">${(c.page[0]==1?[['このセンターのページ',c.page[1]]]:c.page[0]==2?[[c.city+'の公式ページ（地域包括支援センターの案内）',c.page[2]],['運営法人の案内（ほかのセンターと同じページ）',c.page[1]]]:[[c.city+'の公式ページ（地域包括支援センターの案内）',c.page[1]]]).map(([t,u])=>`<p><b>${esc(t)}</b><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></p>`).join('')}<p><b>地図のURL</b><a href="${esc(map)}" target="_blank" rel="noopener">${esc(decodeURI(map))}</a></p></div></div></article>`}
const win=ci=>{const c=D.cities[ci],[t,n]=D.win[c];return `<div class="win"><p><b>要介護認定の申請先・区域の確認：${esc(c)}の介護保険の担当課</b><br>${esc(n)} <a class="wtel" href="tel:${t.replace(/-/g,'')}">${esc(t)}</a></p></div>`};
function show(t,a){
  const v=t.ch.get(a.ch),nm=D.cities[t.c]+t.n+(a.ch?a.ch+'丁目':'')+(a.az||'')+(a.ban!=null?a.ban+'番'+(a.go!=null?a.go+'号':''):'');
  if(v==null){$('#hr').innerHTML=`<h2>${esc(nm)}</h2><p class="msg am">公開されている資料では、担当を確かめられませんでした。下の窓口に電話で聞いてください。</p>${win(t.c)}`;return}
  const j=judge(v,a),n1=Array.isArray(v)&&v.some(p=>p.n);
  $('#hr').innerHTML=`<h2>${esc(nm)}の担当</h2>${j.sure?(Array.isArray(v)?`<p class="msg ok">番地から担当を選びました。住所が下の範囲に入っているか、確かめてください。</p>`:''):`<p class="msg am">ここは番地などによって担当が分かれます。住所に当てはまるほうをご覧ください。分からないときは、どちらかに電話で確かめてください。</p>`}${n1?'<p class="msg am">302番地と303番地は、県と市の資料で担当の書き方が違います。電話で確かめてください。</p>':''}${j.list.map(card).join('')}${win(t.c)}`;cur=j.list;counts();
}
// ---------- えらんでさがす ----------
const S={c:-1,g:'',t:null,h:null};
const press=(box,v)=>box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(v))));
const btns=(l,cur)=>l.map(([v,t])=>`<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${String(v)===String(cur)}">${esc(t)}</button>`).join('');
// ---------- お気に入り・印刷 ----------
let cur=[];
const favL=()=>D.c.map((c,i)=>({c:i})).filter(p=>fv.has(fid(p.c)));
function counts(){const n=favL().length;$('#hfn').textContent=n;KIT.panelCounts(ROOT,{all:D.c.length,fav:n,shown:cur.length})}
function favView(){cur=favL();$('#hr').innerHTML=`<h2>お気に入り ${cur.length}件</h2>${cur.length?cur.map(card).join(''):'<p class="msg am">まだありません。検索の結果で「♡ お気に入り」を押すと、ここに出ます。</p>'}`;counts()}
$('#hfav').addEventListener('change',e=>{if(e.target.checked)favView();else if($('#hq').value.trim())typed();else{draw();if(S.t&&S.h!=null)show(S.t,{ch:S.h,az:'',ban:null,go:null});else $('#hr').innerHTML=''}});
$('#hr').addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;const on=fv.toggle(b.dataset.fav);KIT.setFav(b,on);if($('#hfav').checked&&!on)favView();else counts()});
function cell(p){const c=center(p.c),a=c.city+c.addr,[t,n]=D.win[c.city],pg=c.page[0]==2?c.page[2]:c.page[1];
  return `<div class="tg"><span>${esc(c.city)}</span><span>地域包括支援センター</span></div><div class="t">${esc(c.name)}</div><div class="hl">電話 ${esc(c.tel)}</div>${p.t?`<div class="r"><b>範囲</b>${esc(p.t)}</div>`:''}<div class="r"><b>場所</b>〒${esc(c.zip)} 兵庫県${esc(a)}</div><div class="r"><b>受付</b>${c.hours?esc(c.hours)+'（祝日・年末年始は電話で確認）':'電話で確認してください'}</div>${c.fax?`<div class="r"><b>FAX</b>${esc(c.fax)}</div>`:''}${c.extra?`<div class="r"><b>移転</b>${esc(c.extra)}</div>`:''}<div class="r"><b>要介護認定の申請先</b>${esc(n)} ${esc(t)}</div><div class="o"><b>担当する地区</b> ${esc(c.area.join('、'))}</div>${KIT.cellQrs([['地図','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('兵庫県'+c.city+c.addr.split(' ')[0])],['電話をかける','tel:'+c.tel.replace(/-/g,'')],['公式ページ',pg]],esc(pg))}`}
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(b=>b.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name^=kitpm]:checked')||{}).value||'shown';
  KIT.openPrint({dl:b.classList.contains('kit-dl'),items:m==='all'?D.c.map((c,i)=>({c:i})):m==='fav'?favL():cur,cell,per:4,label:{all:'すべて',fav:'お気に入りのみ',shown:'いま表示しているもの'}[m],title:'地域包括支援センター',file:'地域包括支援センター',note:'訪ねる前に電話で確かめてください'})}));
function draw(){
  cur=[];$('#hfav').checked=false;counts();
  $('#hc').innerHTML=btns(D.cities.map((c,i)=>[i,c]),S.c);
  const tw=T.filter(t=>t.c===S.c);$('#hs2').hidden=S.c<0;
  $('#hk').innerHTML=btns([...'あかさたなはまやらわ'].filter(g=>tw.some(t=>t.g===g)).map(g=>[g,g]),S.g);
  const l=tw.filter(t=>t.g===S.g);$('#hs3').hidden=!S.g;$('#ht').innerHTML=btns(l.map(t=>[T.indexOf(t),t.n]),S.t?T.indexOf(S.t):'');
  const ch=S.t?[...S.t.ch.keys()]:[];$('#hs4').hidden=ch.length<2&&!(ch.length===1&&ch[0]>0);
  $('#hh').innerHTML=btns(ch.map(h=>[h,h?h+'丁目':'丁目なし（大字）']),S.h);
}
const pick=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('#hq').value='';const v=b.dataset.v;fn(v);draw();$(id).querySelector(`[data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true});if(S.t&&S.h!=null)show(S.t,{ch:S.h,az:'',ban:null,go:null});else $('#hr').innerHTML=''});
const setT=t=>{S.t=t;S.c=t.c;S.g=t.g;const k=[...t.ch.keys()];S.h=k.length===1?k[0]:null};
pick('#hc',v=>{Object.assign(S,{c:+v,g:'',t:null,h:null})});pick('#hk',v=>{Object.assign(S,{g:v,t:null,h:null})});pick('#ht',v=>setT(T[+v]));pick('#hh',v=>{S.h=+v});
function typed(){
  const q=$('#hq').value;if(!q.trim()){Object.assign(S,{c:-1,g:'',t:null,h:null});draw();$('#hr').innerHTML='';return}
  const a=read(q);
  if(a.t){setT(a.t);if(a.ch!=null)S.h=a.ch;draw();
    if(S.h!=null&&a.t.ch.has(S.h))show(a.t,{...a,ch:S.h});
    else $('#hr').innerHTML=`<p class="msg am">${esc(D.cities[a.t.c]+a.t.n)}の「丁目」を入れるか、上からえらんでください。</p>`;return}
  Object.assign(S,{c:a.city,g:'',t:null,h:null});draw();
  const l=(a.part||[]).slice(0,24);
  $('#hr').innerHTML=l.length?`<div class="step"><b>この町名ですか</b><div class="chips" id="hg">${btns(l.map(t=>[T.indexOf(t),D.cities[t.c]+t.n]),'')}</div></div>`:q.trim().length<2&&a.city<0||a.city>=0&&!a.part?'':`<p class="msg am">見つかりませんでした。市の名前から入れるか、上からえらんでください。いまは${esc(D.cities.join('・'))}だけに対応しています。</p>`;
  $('#hg')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=T[+b.dataset.v];$('#hq').value=D.cities[t.c]+t.n+(a.rest||'');typed()});
}
let comp=false;const hq=$('#hq');hq.addEventListener('compositionstart',()=>comp=true);hq.addEventListener('compositionend',()=>{comp=false;typed()});hq.addEventListener('input',()=>{if(!comp)typed()});
hq.addEventListener('keydown',e=>{if(e.key==='Enter'&&!comp)$('#hr').scrollIntoView({block:'start',behavior:'smooth'})});
draw();
})();
