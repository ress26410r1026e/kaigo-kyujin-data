"""求人データを暗号化して data.enc.json を作る（毎週の自動更新で使用）。作成：乗京

使い方：
  KKS_PASSWORD=閲覧パスワード python3 tools/sync.py jobs.json
jobs.json は管理画面のデータベース「jobs」の中身。次のどちらの形でも読めます。
  - [{"id": "...", "data": {...}}, ...]（db_list の各行をそのまま並べたもの）
  - [{...求人...}, ...]
公開中（pub が true）で、掲載期限（exp）が過ぎていない求人だけを入れます。
"""
import base64, datetime, json, os, secrets, sys

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ITER = 210000
DROP = {"pub", "origin", "saved"}


def main():
    pw = os.environ.get("KKS_PASSWORD", "")
    if len(pw) < 6:
        sys.exit("KKS_PASSWORD（閲覧パスワード）がありません")
    src = sys.argv[1] if len(sys.argv) > 1 else "jobs.json"
    rows = json.load(open(src, encoding="utf-8"))
    jst = datetime.timezone(datetime.timedelta(hours=9))
    today = datetime.datetime.now(jst).date()
    jobs = []
    for r in rows:
        j = r.get("data", r) if isinstance(r, dict) else None
        if not isinstance(j, dict) or not j.get("pub") or not j.get("n"):
            continue
        if j.get("exp") and j["exp"] < today.isoformat():
            continue
        u = j.get("u", "")
        if u and not str(u).startswith("https://"):
            j["u"] = ""
        jobs.append({k: v for k, v in j.items() if k not in DROP})
    payload = json.dumps(
        {"at": f"{today.year}年{today.month}月{today.day}日", "jobs": jobs},
        ensure_ascii=False,
    ).encode()
    salt, iv = secrets.token_bytes(16), secrets.token_bytes(12)
    key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(pw.encode())
    ct = AESGCM(key).encrypt(iv, payload, None)
    b = lambda x: base64.b64encode(x).decode()
    out = {"v": 1, "iter": ITER, "salt": b(salt), "iv": b(iv), "ct": b(ct)}
    json.dump(out, open("data.enc.json", "w"))
    print(f"公開求人 {len(jobs)} 件で data.enc.json を作りました")


if __name__ == "__main__":
    main()
