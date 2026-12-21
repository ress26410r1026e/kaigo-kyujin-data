"""研修検索（初任者研修・実務者研修・緩和型ヘルパー）のデータを作る・読む。作成：乗京

使い方（パスワードは環境変数 KKS_KENSHU_PASSWORD）：
  python3 tools/kenshu_sync.py dump 出力.json
      kenshu.enc.json を復号して、講座の一覧を JSON で書き出す（毎月の更新で、前回分と突き合わせるため）
  python3 tools/kenshu_sync.py build 調査1.json 調査2.json ...
      今の kenshu.enc.json の講座に、調査結果の講座を足して（同じ講座は新しい内容で上書き）、
      昨年度の4月1日より前に始まった講座を外し、暗号化して kenshu.enc.json に書く。
調査結果の形：講座の配列、または {"items":[...]}。各講座のキーは
  k(sho=初任者研修/jitsu=実務者研修/kanwa=緩和型ヘルパー/fuku=福祉用具専門相談員) org name area venue tsushin apply start end
  sched qual fee cap no hp src srcu shitei note fac(日程なしの施設・教室なら true)
"""
import base64, datetime, hashlib, json, os, re, secrets, sys

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ITER = 210000
OUT = "kenshu.enc.json"
REG = {
 "神戸市": "神戸",
 **{c: "阪神" for c in "尼崎市 西宮市 芦屋市 伊丹市 宝塚市 川西市 三田市 猪名川町".split()},
 **{c: "東播磨" for c in "明石市 加古川市 高砂市 稲美町 播磨町".split()},
 **{c: "北播磨" for c in "西脇市 三木市 小野市 加西市 加東市 多可町".split()},
 **{c: "中播磨" for c in "姫路市 市川町 福崎町 神河町".split()},
 **{c: "西播磨" for c in "相生市 たつの市 赤穂市 宍粟市 太子町 上郡町 佐用町".split()},
 **{c: "但馬" for c in "豊岡市 養父市 朝来市 香美町 新温泉町".split()},
 **{c: "丹波" for c in "丹波篠山市 丹波市".split()},
 **{c: "淡路" for c in "洲本市 南あわじ市 淡路市".split()},
}
CITIES = sorted(REG, key=len, reverse=True)
JST = datetime.timezone(datetime.timedelta(hours=9))
_FIX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kenshu_urlfix.json")
URLFIX = json.load(open(_FIX, encoding="utf-8")) if os.path.exists(_FIX) else {}
NOURL = "事業者のホームページのアドレスが確かめられないため、リンク先は兵庫県の一覧です。"


def key(pw, salt):
    return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(pw.encode())


def load(pw):
    if not os.path.exists(OUT):
        return []
    p = json.load(open(OUT))
    d = lambda s: base64.b64decode(s)
    pt = AESGCM(key(pw, d(p["salt"]))).decrypt(d(p["iv"]), d(p["ct"]), None)
    return json.loads(pt)["items"]


def city(area):
    a = re.sub(r"^兵庫県", "", area or "")
    hits = [(a.find(c), c) for c in CITIES if c in a]
    if hits:
        return min(hits)[1]
    return "県外" if a else "不明"


def norm(x):
    x = dict(x)
    for k in ["org", "name", "area", "venue", "apply", "start", "end", "sched", "qual", "fee", "cap", "no", "hp", "src", "srcu", "shitei", "note"]:
        x[k] = str(x.get(k) or "").strip()
    x["tsushin"] = bool(x.get("tsushin"))
    x["fac"] = bool(x.get("fac"))
    x["c"] = city(x["area"])
    x["r"] = REG.get(x["c"], "")
    hp = re.sub(r"^http//", "http://", x["hp"].replace(" ", ""))
    x["u"] = hp if re.match(r"https?://", hp) else x["srcu"]
    # 県のPDFから読み取ったURLはハイフン抜けなどの誤りがあるため、確かめた正しいURLに置き換える
    fixed = URLFIX.get(x["u"], x["u"]) if x["u"] in URLFIX else x["u"]
    if fixed is None:
        x["u"] = x["srcu"]
        if NOURL not in x["note"]:
            x["note"] = (x["note"] + " " + NOURL).strip()
    else:
        x["u"] = fixed
    ident = x["no"] or "|".join([x["org"], x["name"], x["area"], x["start"]])
    x["id"] = hashlib.sha1((x["k"] + "|" + ident).encode()).hexdigest()[:10]
    return x


def main():
    pw = os.environ.get("KKS_KENSHU_PASSWORD", "")
    if len(pw) < 6:
        sys.exit("KKS_KENSHU_PASSWORD がありません")
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "dump":
        json.dump(load(pw), open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("書き出しました")
        return
    if cmd != "build":
        sys.exit(__doc__)
    items = {x["id"]: x for x in load(pw)}
    for f in sys.argv[2:]:
        d = json.load(open(f, encoding="utf-8"))
        for x in (d["items"] if isinstance(d, dict) else d):
            x = norm(x)
            items[x["id"]] = x
    today = datetime.datetime.now(JST).date()
    fy = today.year if today.month >= 4 else today.year - 1
    first = f"{fy - 1}-04-01"
    keep = sorted((x for x in items.values() if (x["start"] or "9999") >= first[: len(x["start"]) or 10]),
                  key=lambda x: (x["start"] or "9999", x["k"], x["c"], x["org"]))
    payload = json.dumps({"at": f"{today.year}年{today.month}月{today.day}日", "from": first, "items": keep}, ensure_ascii=False).encode()
    salt, iv = secrets.token_bytes(16), secrets.token_bytes(12)
    ct = AESGCM(key(pw, salt)).encrypt(iv, payload, None)
    b = lambda v: base64.b64encode(v).decode()
    json.dump({"v": 1, "iter": ITER, "salt": b(salt), "iv": b(iv), "ct": b(ct)}, open(OUT, "w"))
    n = {k: sum(1 for x in keep if x["k"] == k) for k in ["sho", "jitsu", "kanwa", "fuku"]}
    print(f"講座 {len(keep)} 件（初任者 {n['sho']}・実務者 {n['jitsu']}・緩和型 {n['kanwa']}・福祉用具 {n['fuku']}）で {OUT} を作りました（{first} 以降に始まる講座）")


if __name__ == "__main__":
    main()
