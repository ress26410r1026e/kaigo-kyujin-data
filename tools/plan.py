"""求人の自動更新の当番表と下調べ（どの地域を確かめるか・保管庫に移す求人・重複さがし）。

使い方：
  python3 tools/plan.py today [YYYY-MM-DD]
  python3 tools/plan.py plan jobs.txt [YYYY-MM-DD]
  python3 tools/plan.py match jobs.txt archive.txt candidates.json block.txt
  python3 tools/plan.py blocked jobs.txt block.txt
jobs.txt / archive.txt は管理画面のデータベースを書き出したもの（1行1件の JSON、または JSON 配列）。
"""
import datetime, difflib, json, re, sys, unicodedata

ANCHOR = datetime.date(2026, 12, 28)  # 1週目の月曜
KOBE_E = ["神戸市" + k for k in "東灘区 灘区 中央区 兵庫区 長田区".split()]
KOBE_W = ["神戸市" + k for k in "須磨区 垂水区 西区 北区".split()]
A1 = ("阪神1", "尼崎市 伊丹市 川西市".split())
A2 = ("阪神2", "西宮市 芦屋市 宝塚市".split())
B1 = ("神戸東部・三田・丹波", KOBE_E + "三田市 猪名川町 丹波篠山市 丹波市".split())
B2 = ("神戸西部・淡路", KOBE_W + "洲本市 南あわじ市 淡路市".split())
B3 = ("東播磨・北播磨", "明石市 加古川市 高砂市 稲美町 播磨町 西脇市 三木市 小野市 加西市 加東市 多可町".split())
B4 = ("中播磨・西播磨・但馬", "姫路市 市川町 福崎町 神河町 相生市 たつの市 赤穂市 宍粟市 太子町 上郡町 佐用町 豊岡市 養父市 朝来市 香美町 新温泉町".split())
MON, THU = [A1, A2, A1, A2], [B1, B2, B3, B4]  # 月曜は阪神（2週間で一巡）、木曜はほかの地域（4週間で一巡）
CITIES = [c for s in (A1, A2, B1, B2, B3, B4) for c in s[1]]
SKIP_DAYS, LATE_DAYS, LATE_MAX, ARCHIVE_DAYS, ARCHIVE_MAX = 6, 35, 20, 183, 20


def section(d):
    w = ((d - ANCHOR).days // 7) % 4
    if d.weekday() == 0:
        return w + 1, MON[w]
    if d.weekday() == 3:
        return w + 1, THU[w]
    return w + 1, ("当番なし", [])


def load(path):
    t = open(path, encoding="utf-8").read().strip()
    rows = json.loads(t) if t.startswith("[") else [json.loads(x) for x in t.splitlines() if x.strip().startswith("{")]
    return [r for r in rows if isinstance(r.get("data"), dict) and r.get("id")]


def day(s):
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", s or "")
    return datetime.date(*map(int, m.groups())) if m else None


def plan(rows, d):
    week, (name, cities) = section(d)
    age = lambda j: (d - day(j.get("chk"))).days if day(j.get("chk")) else 9999
    pr = lambda j: str(j.get("pr") or 0).isdigit() and int(j.get("pr") or 0) > 0
    target, late, expired, arc = [], [], [], []
    for r in rows:
        j = r["data"]
        ref = {"id": r["id"], "version": r.get("version")}
        if j.get("pub"):
            if day(j.get("exp")) and day(j["exp"]) < d:
                expired.append(ref)
            elif not j.get("u") or age(j) < SKIP_DAYS:
                continue
            elif j.get("c") in cities or pr(j):
                target.append({**ref, **{k: j.get(k) for k in "c a o n t g e p d q qn nb kj src u up exp".split()}, "why": "当番の地域" if j.get("c") in cities else "優先順位あり"})
            elif age(j) > LATE_DAYS:
                late.append((age(j), {**ref, **{k: j.get(k) for k in "c a o n t g e p d q qn nb kj src u up exp".split()}, "why": "確認が遅れている"}))
        elif j.get("wait"):  # 掲載停止を解いたあとの再開待ち：地域に関係なく確かめる
            target.append({**ref, **{k: j.get(k) for k in "c a o n t g e p d q qn nb kj src u up exp".split()}, "why": "再開待ち"})
        else:
            off = day(j.get("off")) or day(j.get("chk")) or day(j.get("saved"))
            if off and (d - off).days >= ARCHIVE_DAYS:
                arc.append((off, {**ref, "off": off.isoformat()}))
    late = [x for _, x in sorted(late, key=lambda x: -x[0])][:LATE_MAX]
    arc.sort(key=lambda x: x[0])
    return {"date": d.isoformat(), "week": week, "section": name, "cities": cities, "check": target + late,
            "expired": expired, "archive": [x for _, x in arc][:ARCHIVE_MAX], "archive_total": len(arc),
            "counts": {"all": len(rows), "public": sum(1 for r in rows if r["data"].get("pub")), "check": len(target) + len(late)}}


def norm(s):
    s = unicodedata.normalize("NFKC", s or "").lower()
    return re.sub(r"株式会社|有限会社|合同会社|社会福祉法人|医療法人(社団|財団)?|一般社団法人|特定非営利活動法人|npo法人|[\s・／/（）()【】「」\-ー]", "", s)


def is_blocked(j, names):
    """掲載停止リストの名前が、法人名か事業所名に含まれていれば、その名前を返す"""
    for b in names:
        k = norm(b)
        if len(k) >= 2 and (k in norm(j.get("o")) or k in norm(j.get("n"))):
            return b
    return None


def block_names(path):
    return [r["data"].get("name", "") for r in load(path)]


def match(rows, arcs, cands, names):
    pool = [("jobs", r) for r in rows] + [("archive", r) for r in arcs]
    out = []
    for i, c in enumerate(cands):
        b = is_blocked(c, names)
        if b:
            out.append({"no": i, "n": c.get("n"), "blocked": b, "same": None})
            continue
        best = None
        for where, r in pool:
            j = r["data"]
            if c.get("u") and c["u"] == j.get("u"):
                score = 1.0
            elif c.get("c") == j.get("c") and norm(c.get("o")) and norm(c.get("o")) == norm(j.get("o")):
                score = difflib.SequenceMatcher(None, norm(c.get("n")), norm(j.get("n"))).ratio()
            else:
                continue
            if score >= 0.8 and (best is None or (score, bool(j.get("pub"))) > (best["score"], best["pub"])):
                best = {"where": where, "id": r["id"], "version": r.get("version"), "pub": bool(j.get("pub")), "score": round(score, 2), "n": j.get("n")}
        out.append({"no": i, "n": c.get("n"), "same": best})
    return out


if __name__ == "__main__":
    a = sys.argv[1:]
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date()
    if a and a[0] == "today":
        w, s = section(day(a[1]) if len(a) > 1 else today)
        res = {"week": w, "section": s[0], "cities": s[1]}
    elif a and a[0] == "plan":
        res = plan(load(a[1]), day(a[2]) if len(a) > 2 else today)
    elif a and a[0] == "match":
        res = match(load(a[1]), load(a[2]), json.load(open(a[3], encoding="utf-8")), block_names(a[4]))
    elif a and a[0] == "blocked":
        names = block_names(a[2])
        res = [{"id": r["id"], "version": r.get("version"), "n": r["data"].get("n"), "by": is_blocked(r["data"], names)}
               for r in load(a[1]) if (r["data"].get("pub") or r["data"].get("wait")) and is_blocked(r["data"], names)]
    else:
        sys.exit(__doc__)
    print(json.dumps(res, ensure_ascii=False, indent=1))
