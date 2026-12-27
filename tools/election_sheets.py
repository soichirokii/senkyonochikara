#!/usr/bin/env python3
"""
選挙のデータを、スプレッドシート（CSV）で書けるようにするツール。
先生や選挙管理委員会の人が、Excel や Google スプレッドシートで公約を入れられます。

  CSV → アプリ用のJS:  python3 tools/election_sheets.py build elections/sheets/<選挙ID>
  JS → CSV（見本づくり）: python3 tools/election_sheets.py export <選挙ID>

フォルダの中身（どれも UTF-8 の CSV。1行目は見出し）
  選挙.csv          項目,値   … ID / 市町村コード / 選挙名 / 投票日 / 説明 / 投票率 / 公報の出典名 / 公報のURL / 注意書き
  候補者.csv        候補者ID,名前,短い名前,頭文字,色,プロフィール,得票数,当選
  公約.csv          候補者ID,公約ID,公報の言葉,やさしい言葉,生活がどう変わるか,ぴったり効く悩み,少し関係する悩み
                    悩みは「バスが少ない、津波がこわい」のように「、」で区切る（下の一覧の言葉か、市ぜんたいの悩みの言葉）
  市ぜんたいの悩み.csv（なくてもよい） 悩みID,名前,悩み,説明,絵
  年代別投票率.csv（なくてもよい）    年代,投票率   … 1行目の上に「#選挙名」を書くと、何の選挙の数字か出せます
候補者の順番は、選挙公報に載っている順にしてください。
"""
import csv, json, os, subprocess, sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
AREA_WORRIES = {"バスが少ない": "issue_bus", "津波がこわい": "issue_tsunami", "避難所が遠い": "issue_shelter",
                "小学校が遠い": "issue_school", "保育所が遠い": "issue_childcare", "病院が遠い": "issue_medical", "通学路の事故が心配": "issue_traffic"}
PALETTE = ["#1D5FD1", "#C2410C", "#6D28D9", "#BE185D", "#0F5C6E", "#7C4A03"]
SOFT = {"#1D5FD1": "#E3ECFC", "#C2410C": "#FDEBDD", "#6D28D9": "#EDE7FB", "#BE185D": "#FBE4EF", "#0F5C6E": "#E0F0F3", "#7C4A03": "#F5EADB"}


def read(path, required=True):
    if not os.path.exists(path):
        if required: sys.exit(f"見つかりません: {path}")
        return [], None
    with open(path, encoding="utf-8-sig", newline="") as f:
        lines = f.read().splitlines()
    title = None
    if lines and lines[0].startswith("#"):
        title = lines.pop(0)[1:].strip()
    return list(csv.DictReader(lines)), title


def split(s):
    return [x.strip() for x in (s or "").replace("，", "、").replace(",", "、").split("、") if x.strip()]


def build(folder):
    meta = {r["項目"]: r["値"] for r in read(os.path.join(folder, "選挙.csv"))[0]}
    eid = meta["ID"]
    cands, _ = read(os.path.join(folder, "候補者.csv"))
    pledges, _ = read(os.path.join(folder, "公約.csv"))
    bosses, _ = read(os.path.join(folder, "市ぜんたいの悩み.csv"), required=False)
    ages, age_title = read(os.path.join(folder, "年代別投票率.csv"), required=False)
    worry_id = dict(AREA_WORRIES)
    for b in bosses: worry_id[b["悩み"]] = b["悩みID"]
    answers = {v: [] for v in worry_id.values()}
    out_c = []
    for i, c in enumerate(cands):
        color = c.get("色") or PALETTE[i % len(PALETTE)]
        ps = []
        for p in [p for p in pledges if p["候補者ID"] == c["候補者ID"]]:
            ps.append({"id": p["公約ID"], "title": p["公報の言葉"], "plain": p["やさしい言葉"] or p["公報の言葉"],
                       "effect": p["生活がどう変わるか"] or None, "src": "koho"})
            for rel, col in (("direct", "ぴったり効く悩み"), ("related", "少し関係する悩み")):
                for w in split(p.get(col)):
                    if w not in worry_id: sys.exit(f"知らない悩みの言葉です: 「{w}」（{p['公約ID']}）。使える言葉: {'、'.join(worry_id)}")
                    answers[worry_id[w]].append({"pledge": p["公約ID"], "relation": rel})
        for lst in answers.values(): lst.sort(key=lambda x: x["relation"] != "direct")
        out_c.append({"id": c["候補者ID"], "name": c["名前"], "short": c["短い名前"] or c["名前"], "initial": c["頭文字"] or c["名前"][0],
                      "color": color, "soft": SOFT.get(color, "#F3F1EC"), "profile": c.get("プロフィール", ""),
                      "votes": int(c["得票数"]) if c.get("得票数") else None, "elected": c.get("当選", "").strip() in ("○", "1", "当選", "TRUE", "true"),
                      "pledges": ps})
    el = {"id": eid, "cityCode": meta["市町村コード"], "title": meta["選挙名"], "date": meta.get("投票日", ""),
          "note": meta.get("説明", ""), "noteSrc": "koho", "turnout": float(meta["投票率"]) if meta.get("投票率") else None,
          "sources": {"koho": {"kind": "選挙公報", "label": meta.get("公報の出典名", ""), "url": meta.get("公報のURL", "")}},
          "candidates": out_c, "infoNote": meta.get("注意書き") or None,
          "bosses": [{"id": b["悩みID"], "sprite": b.get("絵") or "golem_stone", "name": b["名前"], "worry": b["悩み"], "fact": b.get("説明", "")} for b in bosses],
          "answers": answers, "afterward": None}
    if ages:
        el["sources"]["age"] = {"label": age_title or "年代別投票率", "url": meta.get("年代別投票率のURL", "")}
        el["turnoutByAge"] = {"election": age_title or el["title"], "src": "age", "total": el["turnout"], "rows": [[r["年代"], float(r["投票率"])] for r in ages]}
    path = os.path.join(ROOT, "elections", f"{eid}.js")
    with open(path, "w", encoding="utf-8") as f:
        f.write(f"// 自動生成: tools/election_sheets.py build {os.path.relpath(folder, ROOT)}（もとは CSV。直すときは CSV を直して作り直してください）\n")
        f.write("const ELECTION = " + json.dumps(el, ensure_ascii=False, indent=1) + ";\n")
    print("できました:", os.path.relpath(path, ROOT), f"（候補者{len(out_c)}人・公約{sum(len(c['pledges']) for c in out_c)}個）")
    print(f"cities.js のその市に election: \"{eid}\" を書くと、アプリで戦えます。")


def export(eid):
    code = open(os.path.join(ROOT, "elections", f"{eid}.js"), encoding="utf-8").read() + "\nprocess.stdout.write(JSON.stringify(ELECTION));"
    el = json.loads(subprocess.run(["node"], input=code, capture_output=True, text=True, check=True).stdout)
    folder = os.path.join(ROOT, "elections", "sheets", eid); os.makedirs(folder, exist_ok=True)
    def write(name, head, rows, title=None):
        with open(os.path.join(folder, name), "w", encoding="utf-8-sig", newline="") as f:
            if title: f.write(f"#{title}\n")
            w = csv.writer(f); w.writerow(head); w.writerows(rows)
    koho = el["sources"].get(next((p["src"] for c in el["candidates"] for p in c["pledges"]), "koho"), {})
    write("選挙.csv", ["項目", "値"], [["ID", el["id"]], ["市町村コード", el["cityCode"]], ["選挙名", el["title"]], ["投票日", el["date"]],
          ["説明", el.get("note", "")], ["投票率", el.get("turnout", "")], ["公報の出典名", koho.get("label", "")], ["公報のURL", koho.get("url", "")],
          ["注意書き", el.get("infoNote") or ""], ["年代別投票率のURL", el["sources"].get((el.get("turnoutByAge") or {}).get("src", ""), {}).get("url", "")]])
    write("候補者.csv", ["候補者ID", "名前", "短い名前", "頭文字", "色", "プロフィール", "得票数", "当選"],
          [[c["id"], c["name"], c["short"], c["initial"], c["color"], c.get("profile", ""), c.get("votes") or "", "○" if c.get("elected") else ""] for c in el["candidates"]])
    name_of = {v: k for k, v in AREA_WORRIES.items()} | {b["id"]: b["worry"] for b in el.get("bosses", [])}
    rows = []
    for c in el["candidates"]:
        for p in c["pledges"]:
            hit = lambda rel: "、".join(name_of[m] for m, lst in el["answers"].items() for x in lst if x["pledge"] == p["id"] and x["relation"] == rel and m in name_of)
            rows.append([c["id"], p["id"], p["title"], p["plain"], p.get("effect") or "", hit("direct"), hit("related")])
    write("公約.csv", ["候補者ID", "公約ID", "公報の言葉", "やさしい言葉", "生活がどう変わるか", "ぴったり効く悩み", "少し関係する悩み"], rows)
    if el.get("bosses"):
        write("市ぜんたいの悩み.csv", ["悩みID", "名前", "悩み", "説明", "絵"], [[b["id"], b["name"], b["worry"], b.get("fact", ""), b.get("sprite", "")] for b in el["bosses"]])
    if el.get("turnoutByAge"):
        write("年代別投票率.csv", ["年代", "投票率"], el["turnoutByAge"]["rows"], title=el["turnoutByAge"]["election"])
    print("書き出しました:", os.path.relpath(folder, ROOT))


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("build", "export"): sys.exit(__doc__)
    (build if sys.argv[1] == "build" else export)(sys.argv[2])
