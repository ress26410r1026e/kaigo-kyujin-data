/* 仕事の相談窓口・就職フェアの検索
   ページに <div id="sds"></div> と、このファイルを読み込む <script> を置いて使います。
   入力した住所は端末の中だけで使い、保存も送信もしません。 */
(function(){
const ROOT=document.getElementById('sds');if(!ROOT)return;
/*QR*/
/*KIT*/
const D=/*DATA*/;
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
KIT.style();ROOT.classList.add('kitr');
const fv=KIT.favs('sds-fav'),oid=i=>'o:'+D.o[i][0],eid=e=>'e:'+e[0]+e[3];
const RG=[...new Set(D.z.map(z=>z[0]))];
const TG=[['','すべて'],['k','介護・福祉の仕事'],['y','若い人'],['w','女性・子育て中'],['l','生活の困りごとも']];
const ET=[['','すべて'],['k','介護・福祉'],['h','保育'],['g','いろいろな仕事'],['s','学生・若い人'],['d','障害のある人']];
const EN={k:'介護・福祉',h:'保育',g:'いろいろな仕事',s:'学生・若い人',d:'障害のある人'};
ROOT.innerHTML=`<style>/*CSS*/</style>
<div class="top"><div class="w"><h1>仕事の相談窓口・就職フェアをさがす</h1><p>ハローワーク、兵庫県福祉人材センター、市の相談窓口と、これから開かれる就職フェアや面接会をさがせます。</p></div></div>
<div class="w"><div class="find">
<div class="mode" role="group" aria-label="さがすもの"><button type="button" data-m="o" aria-pressed="true">相談窓口</button><button type="button" data-m="e" aria-pressed="false">就職フェア・<wbr>面接会</button></div>
<div id="so"><label for="sq">住所か市町の名前を入れる</label><input id="sq" type="text" autocomplete="off" placeholder="例：尼崎市立花町">
<p class="hint">入れた住所は、この端末の中だけで使います。保存も送信もしません。</p>
<div class="or">または、えらんでさがす</div>
<div class="step"><b>地域</b><div class="chips" id="sr"></div></div>
<div class="step" id="sc2" hidden><b>市町</b><div class="chips" id="sc"></div></div></div>
<div id="se" hidden><div class="step"><b>種類</b><div class="chips" id="st"></div></div><div class="step"><b>地域</b><div class="chips" id="sg"></div></div></div>
<label class="ck"><input type="checkbox" id="sfav"> お気に入り ♥ だけ表示（<span id="sfn">0</span>件）</label>
</div>
${KIT.printPanel(4)}
<div id="sres" aria-live="polite"></div>
<h2>ご利用の前に</h2>
<ul class="note"><li>受付の時間や催しの日時は変わることがあります。出かける前に、必ず電話か公式ページで確かめてください。</li>
<li>各市の窓口は、いまは尼崎市・伊丹市・西宮市・川西市・宝塚市・芦屋市だけをのせています。ほかの市町は、ハローワークと兵庫県福祉人材センターなどを表示します。</li>
<li>就職フェア・面接会は、公的機関が案内しているもののうち、公式ページで確かめたものだけをのせています。すべての催しではありません。終わった催しは自動で消えます。</li>
<li>チラシは、公的機関が公開しているPDFをそのまま開きます。差しかえや掲載の終わりで、開けなくなることがあります。</li>
<li>お気に入りは、この端末のブラウザにだけ保存します。送信はしません。ブラウザの閲覧データを消すと、お気に入りも消えます。</li>
<li>この検索の情報は、AIを使って公開されている資料から集めて整理しています。資料を確かめた日：相談窓口は${D.at}、就職フェア・面接会は${D.ea}</li></ul></div>`;
const $=s=>ROOT.querySelector(s);
const qr=u=>{try{const q=qrcode(0,'M');q.addData(unescape(encodeURIComponent(u)));q.make();return q.createDataURL(6,2)}catch(e){return ''}};
const gm=a=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('兵庫県'+a);
const tl=t=>'tel:'+t.replace(/-/g,'');
const nz=s=>String(s).normalize('NFKC').replace(/\s/g,'').replace(/[ヶヵケ]/g,'が').replace(/ガ/g,'が').replace(/二(?=ツ)/g,'ニ');
const btns=(l,cur)=>l.map(([v,t])=>`<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${String(v)===String(cur)}">${esc(t)}</button>`).join('');
// 電話・地図・QR・元データの部分は、窓口と催しで同じ
const parts=(name,tel,map,sn,url,fl,id)=>({
 fl:fl?`<div class="fl"><p><b>チラシ：${esc(fl[0])}</b></p><p><a class="btn" href="${esc(fl[1])}" target="_blank" rel="noopener" aria-label="${esc(fl[0])}をPDFで開く">チラシを見る・保存する（PDF）</a></p><p class="hint">開いた画面の保存ボタン（スマホは共有ボタン）で保存できます。</p></div>`:'',
 tel:`<a class="tel" href="${tl(tel)}" aria-label="${esc(name)}に電話をかける ${esc(tel)}"><span class="call">押すと電話をかけます</span>${esc(tel)}</a>`,
 btn:`<p class="mb">${map?`<a class="btn" href="${esc(map)}" target="_blank" rel="noopener">地図をひらく</a>`:''}${KIT.favBtn(id,fv.has(id))}</p>`,
 qrs:`<div class="qrs">${map?`<figure><img src="${qr(map)}" alt="地図のQRコード">地図</figure>`:''}<figure><img src="${qr(tl(tel))}" alt="電話をかけるQRコード">電話をかける</figure><figure><img src="${qr(url)}" alt="元データのページのQRコード">元データ</figure></div>`,
 urls:`<div class="urls"><p><b>元データ：${esc(sn)}</b><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a></p>${map?`<p><b>地図のURL</b><a href="${esc(map)}" target="_blank" rel="noopener">${esc(decodeURIComponent(map))}</a></p>`:''}</div>`});
function office(i,main){const [n,z,a,t,f,h,d,g,sn,u,fl]=D.o[i],p=parts(n,t,gm(a.split(' ')[0]),sn,u,fl,oid(i));
  return `<article class="card">${main?`<div class="cond">${esc(main)}</div>`:''}<div class="in"><div><h3>${esc(n)}</h3><p class="desc">${esc(d)}</p>${p.tel}<dl><dt>場所</dt><dd>${z?'〒'+esc(z)+' ':''}兵庫県${esc(a)}</dd><dt>受付</dt><dd>${h?esc(h)+(/祝日/.test(h)?'':'（祝日・年末年始は休み）'):'電話で確認してください'}</dd>${f?`<dt>FAX</dt><dd>${esc(f)}</dd>`:''}</dl>${p.btn}</div>${p.qrs}${p.fl}${p.urls}</div></article>`}
const wd=s=>{const [y,m,d]=s.split('-').map(Number);return `${y}年${m}月${d}日（${'日月火水木金土'[new Date(y,m-1,d).getDay()]}）`};
const nb=t=>`<span class="nb">${t}</span>`;
const days=(s,x)=>nb(wd(s)+(x?'～':''))+(x?nb(x.slice(0,4)===s.slice(0,4)?wd(x).replace(/^\d+年/,''):wd(x)):'');
const NOFAV='まだありません。「♡ お気に入り」を押したものが、ここに出ます。';
function event(e){const [s,x,tm,n,k,r,v,a,who,rsv,by,t,sn,u,fl]=e,dy=days(s,x),p=parts(by,t,a?gm(a.split(' ')[0]):'',sn,u,fl,eid(e));
  return `<article class="card"><div class="cond day"><small>開催日</small>${dy}</div><div class="in"><div><h3>${esc(n)}</h3><p class="tags">${[...k].map(c=>`<span>${EN[c]}</span>`).join('')}<span>${esc(r)}</span></p><dl><dt>開催日</dt><dd><b>${dy}</b></dd><dt>時間</dt><dd>${esc(tm)}</dd><dt>会場</dt><dd>${esc(v)}${a?'<br>兵庫県'+esc(a):''}</dd><dt>対象</dt><dd>${esc(who)}</dd><dt>予約</dt><dd>${esc(rsv)}</dd><dt>問合せ</dt><dd>${esc(by)}</dd></dl>${p.tel}${p.btn}</div>${p.qrs}${p.fl}${p.urls}</div></article>`}
const S={m:'o',r:'',c:-1,t:'',k:'',g:'',sp:-1,f:false};
let cur=[];
const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const live=D.e.filter(e=>(e[1]||e[0])>=today).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
const favL=()=>S.m==='e'?live.filter(e=>fv.has(eid(e))):D.o.map((o,i)=>i).filter(i=>fv.has(oid(i)));
function counts(){const n=favL().length;$('#sfn').textContent=n;KIT.panelCounts(ROOT,{all:S.m==='e'?live.length:D.o.length,fav:n,shown:cur.length})}
function draw(){paint();$('#sres')[S.m==='e'?'before':'after']($('.kit-print'));$('#sfav').checked=S.f;counts()}
function paint(){
  cur=[];
  ROOT.querySelectorAll('.mode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===S.m)));
  $('#so').hidden=S.m!=='o';$('#se').hidden=S.m!=='e';
  $('#sr').innerHTML=btns(RG.map(r=>[r,r]),S.r);$('#sc2').hidden=!S.r;
  $('#sc').innerHTML=btns(D.z.map((z,i)=>[i,z]).filter(([i,z])=>z[0]===S.r).map(([i,z])=>[i,z[1]]),S.c);
  $('#st').innerHTML=btns(ET.filter(([k])=>!k||live.some(e=>e[4].includes(k))),S.k);
  $('#sg').innerHTML=btns([['','すべて'],...[...new Set(live.map(e=>e[5]))].map(r=>[r,r])],S.g);
  if(S.m==='e'){const l=live.filter(e=>(!S.k||e[4].includes(S.k))&&(!S.g||e[5]===S.g)&&(!S.f||fv.has(eid(e))));cur=l;
    $('#sres').innerHTML=`<h2>${S.f?'お気に入りの催し':'これから開かれる催し'} ${l.length}件</h2>${l.length?l.map(event).join(''):`<p class="msg am">${S.f?NOFAV:'当てはまる催しは、いまはありません。'}</p>`}`;return}
  if(S.f){cur=favL();$('#sres').innerHTML=`<h2>お気に入りの相談窓口 ${cur.length}件</h2>${cur.length?cur.map(i=>office(i,'')).join(''):`<p class="msg am">${NOFAV}</p>`}`;return}
  if(S.c<0){$('#sres').innerHTML='';return}
  const z=D.z[S.c],sp=z[4][0];let hw=z[2],ex=z[3];
  const swap=()=>{hw=sp[1];ex=[...sp[2],...ex.filter(i=>!D.o[i][7].includes('gk'))]};
  if(sp&&S.sp===1)swap();
  // 介護・福祉の専門窓口 → 市の窓口 → 担当のハローワーク → ほか
  const fu=D.o.findIndex(o=>o[0]==='兵庫県福祉人材センター'),rank=i=>i===hw?0:D.o[i][7].includes('k')?1:D.o[i][7].includes('c')?2:3;
  let l=[hw,...ex,fu].filter((i,n,a)=>a.indexOf(i)===n).sort((a,b)=>rank(a)-rank(b));
  const has=TG.filter(([k])=>!k||l.some(i=>D.o[i][7].includes(k)));if(!has.some(([k])=>k===S.t))S.t='';
  const m=l.filter(i=>!S.t||D.o[i][7].includes(S.t));cur=m;
  $('#sres').innerHTML=`<h2>${esc(z[1])}の相談窓口</h2>${sp?`<div class="split"><p class="msg am">${esc(z[1])}は、町によって担当のハローワークが分かれます。</p><div class="chips" id="sx">${btns([[0,D.o[z[2]][0]+'の区域'],[1,D.o[sp[1]][0]+'の区域']],S.sp===1?1:0)}</div><details><summary>${esc(D.o[sp[1]][0])}の区域になる町</summary><p>${esc(sp[0].join('、'))}</p></details></div>`:''}<div class="step"><b>しぼりこむ</b><div class="chips" id="sf">${btns(has,S.t)}</div></div>${m.map(i=>office(i,i===hw?'担当のハローワーク':D.o[i][7].includes('k')?'介護・福祉の仕事の相談':'')).join('')}`;
}
const on=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v,box=e.currentTarget.id;fn(v);draw();$('#'+box+` [data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})});
ROOT.querySelector('.mode').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.m=b.dataset.m;draw()}});
on('#sr',v=>{$('#sq').value='';Object.assign(S,{r:v,c:-1,t:'',sp:-1,f:false})});on('#sc',v=>{$('#sq').value='';Object.assign(S,{c:+v,t:'',sp:-1,f:false})});
on('#st',v=>S.k=v);on('#sg',v=>S.g=v);
$('#sfav').addEventListener('change',e=>{S.f=e.target.checked;draw()});
$('#sres').addEventListener('click',e=>{const h=e.target.closest('[data-fav]');if(h){const on=fv.toggle(h.dataset.fav);KIT.setFav(h,on);if(S.f&&!on)draw();else counts();return}const b=e.target.closest('.chip');if(!b)return;const box=b.parentElement.id,v=b.dataset.v;if(box==='sf')S.t=v;else if(box==='sx')S.sp=+v;else return;draw();$('#'+box+` [data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})});
// ---------- 印刷・PDF（A4に4件） ----------
const row=(t,v)=>v?`<div class="r"><b>${t}</b>${esc(v)}</div>`:'';
const qrl=(a,t,u,fl)=>[...(a?[['地図',gm(a.split(' ')[0])]]:[]),['電話をかける',tl(t)],['元データ',u],...(fl?[['チラシ',fl[1]]]:[])];
function cellO({i}){const [n,z,a,t,f,h,d,g,sn,u,fl]=D.o[i];
  return `<div class="t">${esc(n)}</div><div class="hl">電話 ${esc(t)}</div>${row('場所',(z?'〒'+z+' ':'')+'兵庫県'+a)}${row('受付',h||'電話で確認してください')}${row('FAX',f)}${row('内容',d)}${KIT.cellQrs(qrl(a,t,u,fl),esc(sn)+'<br>'+esc(u))}`}
function cellE(e){const [s,x,tm,n,k,r,v,a,who,rsv,by,t,sn,u,fl]=e;
  return `<div class="tg">${[...k].map(c=>`<span>${EN[c]}</span>`).join('')}<span>${esc(r)}</span></div><div class="t">${esc(n)}</div><div class="hl">開催日 ${days(s,x)}</div>${row('時間',tm)}${row('会場',v+(a?'　兵庫県'+a:''))}${row('対象',who)}${row('予約',rsv)}${row('問合せ',by+'　'+t)}${KIT.cellQrs(qrl(a,t,u,fl),esc(sn)+'<br>'+esc(u))}`}
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(b=>b.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name^=kitpm]:checked')||{}).value||'shown',E=S.m==='e',t=E?'就職フェア・面接会':'仕事の相談窓口';
  KIT.openPrint({dl:b.classList.contains('kit-dl'),items:m==='all'?(E?live:D.o.map((o,i)=>({i}))):(l=>E?l:l.map(i=>({i})))(m==='fav'?favL():cur),cell:E?cellE:cellO,per:4,label:t+'・'+{all:'すべて',fav:'お気に入りのみ',shown:'いま表示しているもの'}[m],title:t+'（兵庫県内）',file:E?'就職フェア・面接会':'仕事の相談窓口',note:'出かける前に電話か公式ページで確かめてください'})}));
function typed(){
  let q=nz($('#sq').value).replace(/^〒?\d{3}-?\d{4}/,'').replace(/^兵庫県/,'');S.t='';S.sp=-1;S.f=false;
  if(!q){S.r='';S.c=-1;draw();return}
  let c=-1,rest='';
  // 長い名前から順に。「神戸市」を省いた区の名前、「市・町」を省いた名前でもよい
  const L=D.z.map((z,i)=>[i,nz(z[1])]).flatMap(([i,n])=>[[i,n],...(n.startsWith('神戸市')?[[i,n.slice(3)]]:[])]).sort((a,b)=>b[1].length-a[1].length);
  for(const [i,n] of L){const p=q.indexOf(n);if(p===0||p>0&&/^.{1,3}郡$/.test(q.slice(0,p))){c=i;rest=q.slice(p+n.length);break}}
  if(c<0){const m=L.filter(([i,n])=>q.length>=2&&n.replace(/[市町]$/,'')===q);if(m.length===1)c=m[0][0]}
  S.c=c;S.r=c<0?'':D.z[c][0];
  if(c>=0&&D.z[c][4][0]&&rest)S.sp=D.z[c][4][0][0].some(t=>rest.replace(/^大字/,'').startsWith(nz(t)))?1:0;
  if(c<0&&q.startsWith('神戸市'))S.r='神戸';
  draw();if(c<0&&q.length>=2)$('#sres').innerHTML=q.startsWith('神戸市')?'<p class="msg am">神戸市は、区の名前まで入れるか、上からえらんでください。</p>':'<p class="msg am">見つかりませんでした。市町の名前から入れるか、上からえらんでください。兵庫県内だけに対応しています。</p>';
}
let comp=false;const sq=$('#sq');sq.addEventListener('compositionstart',()=>comp=true);sq.addEventListener('compositionend',()=>{comp=false;typed()});sq.addEventListener('input',()=>{if(!comp)typed()});
draw();
})();
