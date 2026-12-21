"""tools/kit.js を埋め込んで josei.js と app-v2.js を作る。作成：乗京"""
kit = open("tools/vendor/qrcode.js", encoding="utf-8").read() + "\n" + open("tools/kit.js", encoding="utf-8").read()  # QRコード：qrcode-generator (MIT, Kazuhiko Arase)
for src, out in [("tools/josei.src.js", "josei.js"), ("tools/app.src.js", "app-v2.js"), ("tools/kenshu.src.js", "kenshu.js")]:
    s = open(src, encoding="utf-8").read()
    assert s.count("/*KIT*/") == 1
    open(out, "w", encoding="utf-8").write(s.replace("/*KIT*/", kit))
    print(out)
