"""仕事の相談窓口・就職フェア（shigoto.js）を作る。
使い方（リポジトリの先頭で）：
  python3 tools/shigoto/build.py check   … events.json を点検するだけ
  python3 tools/shigoto/build.py build   … 点検して、終わった催しを外し、shigoto.js を作り、kensaku.js の版番号を上げる
events.json の1件：start,end(1日だけなら空) YYYY-MM-DD / time 時刻 / name 名称 / kind k=介護・福祉 h=保育 g=いろいろな仕事 s=学生・若い人 d=障害のある人（複数は続けて書く）
 / area 地域 / venue 会場 / addr 市町からの住所（兵庫県は書かない。不明は空） / who 対象 / reserve 予約 / by 問合せ先 / tel 電話 / src 元データの名前 / url 元データ / flyer_name,flyer チラシ（なければ空）
madoguchi.json：相談窓口と、市町ごとの担当。"""
import json,re,sys,os,datetime as T
H=os.path.dirname(os.path.abspath(__file__));RT=os.path.dirname(os.path.dirname(H))
AREA=['阪神','神戸','東播磨・北播磨','中播磨・西播磨','但馬','丹波・淡路']
# 公的機関のサイトだけを認める
OK=re.compile(r'^https://([\w-]+\.)*(mhlw\.go\.jp|hyogo\.lg\.jp|lg\.jp|hyogo\.jp|nishi\.or\.jp|hyogo-fukushijob\.com|hyogo-wel\.or\.jp)/')
KEYS=['start','end','time','name','kind','area','venue','addr','who','reserve','by','tel','src','url','flyer_name','flyer']
rd=lambda f:json.load(open(os.path.join(H,f),encoding='utf8'))
today=(T.datetime.now(T.timezone.utc)+T.timedelta(hours=9)).date()
def check(d):
    er=[];seen=set()
    for i,e in enumerate(d['events']):
        p=lambda m:er.append(f"{i} {e.get('name','')[:24]}：{m}")
        if set(e)!=set(KEYS): p('項目が違う '+str(set(e)^set(KEYS)));continue
        try:
            s=T.date.fromisoformat(e['start']);x=T.date.fromisoformat(e['end'] or e['start'])
            if x<s: p('終わりの日が前')
            if (s-today).days>400: p('1年以上先')
        except ValueError: p('日付の形');continue
        if not e['kind'] or set(e['kind'])-set('khgsd'): p('kind')
        if e['area'] not in AREA: p('area')
        if not re.fullmatch(r'0\d{1,3}-\d{2,4}-\d{4}',e['tel']): p('電話の形')
        if not OK.match(e['url']): p('元データが公的機関のURLでない')
        if e['flyer'] and not (OK.match(e['flyer']) and e['flyer'].lower().endswith('.pdf')): p('チラシのURL')
        if bool(e['flyer'])!=bool(e['flyer_name']): p('チラシの名前')
        if any(not e[k] for k in ('time','name','venue','who','reserve','by','src')): p('空の項目')
        if e['addr'].startswith('兵庫県'): p('住所に兵庫県は不要')
        k=(e['start'],re.sub(r'\W','',e['name']),e['venue'])
        if k in seen: p('重なり')
        seen.add(k)
    return er
def main(m):
    d=rd('events.json');er=check(d)
    live=[e for e in d['events'] if (e.get('end') or e.get('start',''))>=today.isoformat()]
    print('催し',len(d['events']),'これから',len(live))
    if er: print('\n'.join(er));sys.exit(1)
    if not live: print('これからの催しが0件です。作らずに止めます');sys.exit(1)
    if m!='build': return
    live.sort(key=lambda e:(e['start'],e['name']));d['events']=live
    json.dump(d,open(os.path.join(H,'events.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
    w=rd('madoguchi.json')
    D={'at':w['at'],'ea':d['at'],'o':w['o'],'z':w['z'],'e':[[e[k] for k in KEYS[:14]]+[[e['flyer_name'],e['flyer']] if e['flyer'] else ''] for e in live]}
    r=lambda f:open(f,encoding='utf8').read()
    j=r(H+'/body.js').replace('/*CSS*/',r(H+'/style.css')).replace('/*QR*/',r(RT+'/tools/vendor/qrcode.js')).replace('/*KIT*/',r(RT+'/tools/kit.js')).replace('/*DATA*/',json.dumps(D,ensure_ascii=False,separators=(',',':')))
    open(RT+'/shigoto.js','w',encoding='utf8').write(j)
    k=r(RT+'/kensaku.js');v=today.strftime('%Y%m%d')+T.datetime.now().strftime('-%H%M');k,n=re.subn(r'shigoto\.js\?v=[\w-]+','shigoto.js?v='+v,k)
    if n!=1: print('kensaku.js の版番号が見つかりません');sys.exit(1)
    open(RT+'/kensaku.js','w',encoding='utf8').write(k);print('作成',len(j.encode())//1024,'KB 版',v)
if __name__=='__main__': main(sys.argv[1] if len(sys.argv)>1 else 'check')
