"""助成制度の調査結果（JSON配列）から josei.json を作る。作成：乗京
使い方：python3 tools/build_josei.py 調査1.json 調査2.json ... （確認日 YYYY-MM-DD は環境変数 CHK）
"""
import hashlib, json, os, re, sys, datetime

REG = {
 "兵庫県": "県全域", "神戸市": "神戸",
 **{c: "阪神" for c in "尼崎市 西宮市 芦屋市 伊丹市 宝塚市 川西市 三田市 猪名川町".split()},
 **{c: "東播磨" for c in "明石市 加古川市 高砂市 稲美町 播磨町".split()},
 **{c: "北播磨" for c in "西脇市 三木市 小野市 加西市 加東市 多可町".split()},
 **{c: "中播磨" for c in "姫路市 市川町 福崎町 神河町".split()},
 **{c: "西播磨" for c in "相生市 たつの市 赤穂市 宍粟市 太子町 上郡町 佐用町".split()},
 **{c: "但馬" for c in "豊岡市 養父市 朝来市 香美町 新温泉町".split()},
 **{c: "丹波" for c in "丹波篠山市 丹波市".split()},
 **{c: "淡路" for c in "洲本市 南あわじ市 淡路市".split()},
}
ORDER = list(REG)

def old_year(up, chk):
    m = re.search(r"(20\d\d)年(\d{1,2})月(?:(\d{1,2})日)?", up or "")
    r = re.search(r"令和(\d+)年(\d{1,2})月(\d{1,2})日", up or "")
    if m:
        d = datetime.date(int(m[1]), int(m[2]), int(m[3] or 1))
    elif r:
        d = datetime.date(2018 + int(r[1]), int(r[2]), int(r[3]))
    else:
        m = re.search(r"令和(\d+)年度", up or "")
        if not m:
            m2 = re.search(r"(20\d\d)年度", up or "")
            if not m2:
                return ""
            y = int(m2[1])
        else:
            y = 2018 + int(m[1])
        d = datetime.date(y + 1, 3, 31)  # 年度末
    return str(d.year) if (chk - d).days > 365 else ""

def main():
    chk = datetime.date.fromisoformat(os.environ.get("CHK") or datetime.date.today().isoformat())
    rows = []
    for f in sys.argv[1:]:
        rows += json.load(open(f, encoding="utf-8"))
    out = []
    for r in rows:
        if r["c"] not in REG:
            sys.exit("兵庫県内でない市町：" + r["c"])
        if not str(r.get("u", "")).startswith("https://"):
            continue
        r["id"] = hashlib.sha1((r["c"] + "|" + r["name"]).encode()).hexdigest()[:10]
        r["r"] = REG[r["c"]]
        r["old"] = old_year(r.get("up", ""), chk)
        out.append(r)
    out.sort(key=lambda r: (ORDER.index(r["c"]), r["name"]))
    data = {"at": f"{chk.year}年{chk.month}月{chk.day}日", "items": out}
    json.dump(data, open("josei.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"{len(out)} 件で josei.json を作りました")

main()
